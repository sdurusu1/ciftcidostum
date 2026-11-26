// Hava bülteni: her kullanıcının kayıtlı konumu için 16 günlük tahmini alır, user_data'ya 'bulletin' olarak yazar,
// don / sıcak dalgası varsa bildirim gönderir. Zamanlanmış görevle (cron.sql) günde iki kez çağrılır.
// Gizli değişken: CRON_SECRET. Bu işlevde "Enforce JWT verification" KAPALI olmalı.
// Veri: Open-Meteo (ECMWF, DWD ICON vb. sayısal hava modelleri). Ticari kullanımda Open-Meteo'nun ücretli planı gerekir.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

let ready = false;
function init() {
  if (ready) return true;
  const pub = Deno.env.get("VAPID_PUBLIC_KEY"), priv = Deno.env.get("VAPID_PRIVATE_KEY");
  if (!pub || !priv) return false;
  webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT") || "mailto:admin@example.com", pub, priv);
  ready = true;
  return true;
}

// subs: push_subs satırları; payload: {title, body, url, tag}
async function sendPush(db, subs, payload) {
  if (!init() || !subs?.length) return { sent: 0 };
  let sent = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(payload), { TTL: 60 * 60 * 12 });
      sent++;
    } catch (e) {
      const code = e?.statusCode;
      if (code === 404 || code === 410) await db.from("push_subs").delete().eq("endpoint", s.endpoint); // abonelik geçersiz
    }
  }
  return { sent };
}
/* ---- işlev ---- */

const db = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
const SKY = (c) => c === 0 ? "Açık" : c <= 2 ? "Parçalı bulutlu" : c === 3 ? "Kapalı" : c <= 48 ? "Sisli" : c <= 57 ? "Çisenti" : c <= 65 ? "Yağmurlu" : c <= 67 ? "Dondurucu yağmur" : c <= 77 ? "Karlı" : c <= 82 ? "Sağanak yağışlı" : c <= 86 ? "Kar sağanağı" : "Gök gürültülü sağanak";
const fmt = (d) => new Date(d + "T12:00:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== Deno.env.get("CRON_SECRET")) return new Response("forbidden", { status: 403 });
  const { data: locs, error } = await db.from("user_data").select("user_id,app_id,value").eq("key", "location");
  if (error) return new Response(error.message, { status: 500 });
  const cache = new Map();
  let done = 0, pushed = 0;
  for (const row of locs || []) {
    const L = row.value || {};
    const lat = Number(L.lat ?? L.coords?.lat), lon = Number(L.lon ?? L.coords?.lon);
    if (!isFinite(lat) || !isFinite(lon)) continue;
    const alt = isFinite(Number(L.alt)) ? Math.round(Number(L.alt)) : null;
    const key = `${lat.toFixed(2)},${lon.toFixed(2)},${alt}`;
    let F = cache.get(key);
    if (!F) {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}${alt != null ? `&elevation=${alt}` : ""}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=Europe%2FIstanbul&forecast_days=16`;
      try { const r = await fetch(u); if (!r.ok) continue; F = await r.json(); cache.set(key, F); } catch { continue; }
    }
    const D = F.daily || {};
    const days = (D.time || []).map((d, i) => ({ d, min: D.temperature_2m_min[i], max: D.temperature_2m_max[i], rain: D.precipitation_sum[i], pop: D.precipitation_probability_max?.[i] ?? null, wind: D.wind_speed_10m_max?.[i] ?? null, sky: SKY(D.weather_code[i]) }));
    const frost = days.filter((x) => x.min <= 0).map((x) => x.d);
    const alerts = [];
    days.forEach((x) => {
      if (x.max >= 38) alerts.push(`${fmt(x.d)}: ${Math.round(x.max)}°C sıcak dalgası`);
      if (x.rain >= 20) alerts.push(`${fmt(x.d)}: ${Math.round(x.rain)} mm kuvvetli yağış`);
      if (x.wind != null && x.wind >= 50) alerts.push(`${fmt(x.d)}: ${Math.round(x.wind)} km/sa kuvvetli rüzgâr`);
    });
    const { data: prev } = await db.from("user_data").select("value").eq("user_id", row.user_id).eq("app_id", row.app_id).eq("key", "bulletin").maybeSingle();
    const pushedBefore = new Set(prev?.value?.pushed || []);
    const value = { il: L.il || "", ilce: L.ilce || "", source: "Open-Meteo sayısal tahmin modelleri", updated: new Date().toISOString(), days, frost, alerts, pushed: [...pushedBefore].slice(-20) };
    // Önümüzdeki 2 gün için don / 38°C uyarısı (aynı uyarı bir kez)
    const soon = days.slice(0, 2);
    const msgs = [];
    soon.forEach((x) => {
      if (x.min <= 0 && !pushedBefore.has("f" + x.d)) { msgs.push(`❄️ ${fmt(x.d)} gecesi ${Math.round(x.min)}°C bekleniyor. Hassas fideleri örtün.`); value.pushed.push("f" + x.d); }
      if (x.max >= 38 && !pushedBefore.has("h" + x.d)) { msgs.push(`🔥 ${fmt(x.d)} ${Math.round(x.max)}°C bekleniyor. Sabah erken sulayın, gölgeleyin.`); value.pushed.push("h" + x.d); }
    });
    await db.from("user_data").upsert({ user_id: row.user_id, app_id: row.app_id, key: "bulletin", value, updated_at: new Date().toISOString() });
    done++;
    if (msgs.length) {
      const { data: subs } = await db.from("push_subs").select("*").eq("user_id", row.user_id);
      const r = await sendPush(db, (subs || []).filter((s) => s.prefs?.weather !== false), { title: "Çiftçi Dostum hava uyarısı", body: msgs.join(" "), url: "./?v=bulten", tag: "weather" });
      pushed += r.sent;
    }
  }
  return new Response(JSON.stringify({ users: done, pushed }), { headers: { "content-type": "application/json" } });
});
