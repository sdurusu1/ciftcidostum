// Uygulama içi bildirimler: yeni havale bildirimi → yöneticilere; onay/ret → kullanıcıya; test bildirimi.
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

const CORS = { "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const uc = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_ANON_KEY"), { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
  const { data: ud } = await uc.auth.getUser();
  if (!ud?.user) return json({ error: "auth" }, 401);
  const me = ud.user;
  const db = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
  const body = await req.json().catch(() => ({}));
  const { data: prof } = await db.from("profiles").select("role,email,full_name").eq("id", me.id).single();
  const isAdmin = prof?.role === "admin";

  if (body.type === "test") {
    const { data: subs } = await db.from("push_subs").select("*").eq("user_id", me.id);
    return json(await sendPush(db, subs, { title: "Çiftçi Dostum", body: "Bildirimler çalışıyor 🌱", url: "./", tag: "test" }));
  }
  if (body.type === "payment") {
    const { data: p } = await db.from("payments").select("id,amount,ref_code,status,sender_name,user_id").eq("id", body.id).single();
    if (!p || p.user_id !== me.id || p.status !== "pending") return json({ error: "not_found" }, 404);
    const { data: admins } = await db.from("profiles").select("id").eq("role", "admin");
    const { data: subs } = await db.from("push_subs").select("*").in("user_id", (admins || []).map((a) => a.id));
    return json(await sendPush(db, (subs || []).filter((s) => s.prefs?.admin !== false), { title: "💰 Yeni havale bildirimi", body: `${p.sender_name || prof?.email}: ${p.amount} ₺ · ${p.ref_code}`, url: "admin/#odemeler", tag: "payment" }));
  }
  if ((body.type === "approved" || body.type === "rejected") && isAdmin) {
    const { data: subs } = await db.from("push_subs").select("*").eq("user_id", body.user_id);
    return json(await sendPush(db, subs, body.type === "approved"
      ? { title: "✅ Aboneliğiniz etkin", body: "Ödemeniz onaylandı. İyi bahçecilikler!", url: "./?v=hesabim", tag: "sub" }
      : { title: "Ödeme bildiriminiz", body: "Havale bildiriminiz onaylanamadı. Ayrıntı için Hesabım'a bakın.", url: "./?v=hesabim", tag: "sub" }));
  }
  return json({ error: "bad_request" }, 400);
});
