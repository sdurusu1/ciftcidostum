// Yapay zekâ aracı: kullanıcıyı doğrular, abonelik/limit kontrol eder, Claude API'yi çağırır, kullanımı ve maliyeti kaydeder.
// Gizli değişken: ANTHROPIC_API_KEY  (Supabase → Edge Functions → Secrets)
import { createClient } from "npm:@supabase/supabase-js@2";

const SB_URL = Deno.env.get("SUPABASE_URL");
const SB_ANON = Deno.env.get("SUPABASE_ANON_KEY");
const SB_SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
const ORIGIN = Deno.env.get("ALLOWED_ORIGIN") || "*";
const CORS = {
  "Access-Control-Allow-Origin": ORIGIN,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (!API_KEY) return json({ error: "config", message: "Sunucuda ANTHROPIC_API_KEY tanımlı değil." }, 500);

  // 1) Kullanıcı
  const auth = req.headers.get("Authorization") || "";
  const userClient = createClient(SB_URL, SB_ANON, { global: { headers: { Authorization: auth } } });
  const { data: ud, error: ue } = await userClient.auth.getUser();
  if (ue || !ud?.user) return json({ error: "auth", message: "Oturum süresi doldu, tekrar giriş yapın." }, 401);
  const user = ud.user;
  const db = createClient(SB_URL, SB_SERVICE);

  // 2) İstek
  let body;
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const app = String(body.app || "ciftci").slice(0, 40);
  const msgs = Array.isArray(body.messages) ? body.messages.slice(-40) : [];
  const images = Array.isArray(body.images) ? body.images.slice(0, 5) : [];
  if (!msgs.length) return json({ error: "bad_request", message: "Mesaj yok." }, 400);
  const totalChars = msgs.reduce((s, m) => s + String(m.content || "").length, 0);
  if (totalChars > 200000) return json({ error: "too_large", message: "İstek çok uzun." }, 413);
  for (const im of images) if (!im || typeof im.data !== "string" || im.data.length > 7_000_000) return json({ error: "too_large", message: "Fotoğraf çok büyük." }, 413);

  // 3) Erişim ve limit (yönetici panelindeki Özellikler ayarı)
  const [{ data: acc }, { data: setRows }] = await Promise.all([
    db.rpc("access_for", { p_user: user.id, p_app: app }),
    db.from("settings").select("key,value").in("key", ["ai"]),
  ]);
  if (!acc || !acc.ok || acc.banned) return json({ error: "forbidden", message: "Hesabınız askıya alınmış." }, 403);
  const S = Object.fromEntries((setRows || []).map((r) => [r.key, r.value]));
  const ai = S.ai || {};
  const isAdmin = acc.tier === "admin";
  const F = acc.features || {};
  const KIND_FEAT = { ask: "ai_sor", fotoplan: "ai_fotoplan", usta: "ai_usta" };
  const sub = KIND_FEAT[String(body.kind || "")] || "ai_kontrol";
  if (!isAdmin && (F.ai !== true || F[sub] === false)) {
    const m = acc.tier === "demo" ? "Yapay zekâ özellikleri deneme sürümünde kapalı. Tam sürüme geçerek kullanabilirsiniz."
      : acc.tier === "expired" ? "Deneme süreniz bitti. Yapay zekâ için tam sürüme geçin."
      : "Bu yapay zekâ özelliği planınızda kapalı.";
    return json({ error: "not_subscribed", message: m }, 402);
  }
  const limit = isAdmin ? 1e9 : Number(acc.ai_limit || 0);
  const { data: dayStart } = await db.rpc("tr_today");
  if (!isAdmin) {
    if (limit <= 0) return json({ error: "not_subscribed", message: "Yapay zekâ hakkınız bulunmuyor. Hesabım bölümünden tam sürüme geçebilirsiniz." }, 402);
    if (Number(acc.ai_used || 0) >= limit) return json({ error: "limit", message: `Bugünkü yapay zekâ hakkınız (${limit}) doldu. Yarın yenilenir.` }, 429);
  }
  const cap = Number(ai.daily_usd_cap || 0);
  if (cap > 0) {
    const { data: cs } = await db.from("ai_usage").select("cost_usd").gte("created_at", dayStart);
    const spent = (cs || []).reduce((s, r) => s + Number(r.cost_usd || 0), 0);
    if (spent >= cap) return json({ error: "busy", message: "Günlük yapay zekâ kotası doldu; lütfen yarın tekrar deneyin." }, 503);
  }

  // 4) Claude isteği
  const models = ai.models || {};
  const model = body.tier === "complex" || images.length ? (models.complex || "claude-sonnet-5-5") : (models.default || "claude-haiku-5-5");
  const maxTokens = Math.min(Number(body.max_tokens) || Number(ai.max_tokens) || 4000, 8000);
  const messages = [];
  for (const m of msgs) {
    const role = m.role === "assistant" ? "assistant" : "user";
    const text = String(m.content || "").trim() || "…";
    if (messages.length && messages[messages.length - 1].role === role) {
      messages[messages.length - 1].content[0].text += "\n\n" + text;
    } else messages.push({ role, content: [{ type: "text", text }] });
  }
  if (messages[0].role !== "user") messages.unshift({ role: "user", content: [{ type: "text", text: "Merhaba" }] });
  if (images.length) {
    const last = [...messages].reverse().find((m) => m.role === "user");
    last.content = [...images.map((im) => ({ type: "image", source: { type: "base64", media_type: im.type || "image/jpeg", data: im.data } })), ...last.content];
  }
  const price = (ai.prices || {})[model] || [0, 0];
  const log = async (tin, tout, ok) => {
    const cost = (tin * price[0] + tout * price[1]) / 1e6;
    await db.from("ai_usage").insert({ user_id: user.id, app_id: app, model, kind: String(body.kind || "").slice(0, 40), input_tokens: tin, output_tokens: tout, cost_usd: cost, ok });
  };
  const stream = !!body.stream;
  let up;
  try {
    up = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: maxTokens, messages, stream }),
    });
  } catch (e) {
    return json({ error: "upstream", message: "Yapay zekâ servisine ulaşılamadı." }, 502);
  }
  if (!up.ok) {
    const t = await up.text();
    await log(0, 0, false);
    const code = up.status === 429 || up.status === 529 ? "rate_limited" : "upstream";
    return json({ error: code, message: code === "rate_limited" ? "Yoğunluk var, biraz sonra deneyin." : "Yapay zekâ yanıt veremedi.", detail: t.slice(0, 300) }, up.status === 429 || up.status === 529 ? 429 : 502);
  }
  if (!stream) {
    const j = await up.json();
    const text = (j.content || []).filter((c) => c.type === "text").map((c) => c.text).join("");
    await log(j.usage?.input_tokens || 0, j.usage?.output_tokens || 0, true);
    return json({ text, truncated: j.stop_reason === "max_tokens", model });
  }
  // Akış: olayları olduğu gibi aktar, kullanım bilgisini topla
  let tin = 0, tout = 0, buf = "";
  const dec = new TextDecoder();
  const ts = new TransformStream({
    transform(chunk, ctrl) {
      ctrl.enqueue(chunk);
      buf += dec.decode(chunk, { stream: true });
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        try {
          const j = JSON.parse(line.slice(5));
          if (j.type === "message_start") tin = (j.message?.usage?.input_tokens || 0) + (j.message?.usage?.cache_read_input_tokens || 0);
          if (j.type === "message_delta" && j.usage) tout = j.usage.output_tokens || tout;
        } catch { /* parça eksik olabilir */ }
      }
    },
    async flush() { try { await log(tin, tout, true); } catch { /* kayıt hatası yanıtı bozmasın */ } },
  });
  return new Response(up.body.pipeThrough(ts), { headers: { ...CORS, "content-type": "text/event-stream", "cache-control": "no-cache" } });
});
