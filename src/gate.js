/* ===================== ÖZELLİK KİLİDİ (yalnızca web sürümü) =====================
   Yönetici panelindeki "Özellikler" ayarına göre demo / süresi bitmiş / abone kullanıcıya özellik açar-kapatır.
   Claude içindeki sürümde (PLATFORM yok) her şey açıktır. Yapay zekâ ayrıca sunucuda da kontrol edilir. */
const FEATS=[
 ["rehber","📚 Bitki rehberi","guide plant atlas pest"],
 ["konum","📍 Konum ve uygunluk","konum"],
 ["takvim","📅 Ekim takvimi","cal"],
 ["tahmin","🌦️ Hava tahmini ve bülten","tahmin bulten"],
 ["bahcem","🌱 Bahçem (günlük)","garden gplant bugun karne"],
 ["planlayici","🗺️ Bahçe planlayıcı","plan"],
 ["araclar","🧮 Araçlar (hesap, defter, tohum, toprak, alışveriş)","hesap defter tohum toprakanaliz alisveris evtest"],
 ["ogren","🎓 Öğren (dersler, budama, toprak, sözlük, nasıl yapılır)","learn lesson prune soil safety sozluk nasil wizard"],
 ["acemi","🌱 Acemi araçları (ilk bahçem, hasat, kurtarma, mutfak, tohum, balkon)","ilkbahce hasat kurtar mutfak tohumal balkon"],
 ["takvimaktar","📆 Takvime aktarma (.ics)","takvimaktar"],
 ["ai","🤖 Yapay zekâ (ana anahtar)",""],
 ["ai_sor","🤖 Fotoğrafla sor / sohbet","ask"],
 ["ai_fotoplan","🤖 Fotoğrafla bahçe planı","fotoplan"],
 ["ai_usta","🤖 Usta yanımda (sesli)","usta"],
 ["ai_kontrol","🤖 Fotoğraflı kontroller (hasat, kurtarma, haftalık)",""],
];
const TIERN={demo:"Deneme sürümünde",expired:"Deneme süreniz bittiği için",abone:"Planınızda"};
function feat(k){const P=window.PLATFORM;if(!P||!P.acc||!P.acc.features)return true;if(P.acc.role==="admin")return true;
  const f=P.acc.features;if(k.startsWith("ai_")&&f.ai===false)return false;return f[k]!==false}
function featLimit(k){const P=window.PLATFORM;if(!P||!P.acc||P.acc.role==="admin")return null;const l=(P.acc.features||{}).limits||{};return l[k]==null||l[k]===""?null:+l[k]}
function lockHtml(name){const P=window.PLATFORM,a=(P&&P.acc)||{};
  return `<div class="hero" style="background:linear-gradient(140deg,#3b4a3f,#6c8a72)"><div class="big">🔒</div><h2>${esc(name)}</h2><p>${TIERN[a.tier]||"Bu sürümde"} bu özellik kapalı.${a.tier==="demo"&&a.demo_ends_at?` Deneme süreniz ${fmtD(a.demo_ends_at)} tarihinde bitiyor.`:""}</p></div>
  <button class="btn full" data-go="hesabim">✨ Tam sürüme geç</button>
  <p class="xs mut" style="text-align:center;margin-top:8px">Verileriniz silinmez; abone olduğunuzda kaldığınız yerden devam edersiniz.</p>`}
const VIEW_FEAT={};FEATS.forEach(([k,n,vs])=>vs.split(" ").filter(Boolean).forEach(v=>VIEW_FEAT[v]=[k,n]));
Object.keys(VIEW_FEAT).forEach(v=>{const o=VIEWS[v];if(!o)return;VIEWS[v]=a=>{const [k,n]=VIEW_FEAT[v];return feat(k)?o(a):lockHtml(n)};
  if(AFTER[v]){const af=AFTER[v];AFTER[v]=a=>{if(feat(VIEW_FEAT[v][0]))af(a)}}});
/* Yapay zekâ: kapalıysa CAP.sample gizlenir, yapay zekâ bölümleri kendiliğinden saklanır */
function applyGate(){if(!window.PLATFORM)return;if(CAP.sample)CAP._sample=CAP.sample;
  const on=feat("ai")&&feat("ai_kontrol");CAP.sample=on?CAP._sample||null:null;
  if(CAP._sample&&!feat("ai"))CAP.sample=null}
/* Bitki sayısı sınırı */
{const _o=openAddPlant;openAddPlant=function(pid,c){const L=featLimit("plants");
  if(window.PLATFORM&&!feat("bahcem")){modal("🔒 Bahçem",lockHtml("Bahçem"));return}
  if(L!=null&&G.plants.length>=L){modal("🔒 Bitki sınırı",`<p>${TIERN[(window.PLATFORM.acc||{}).tier]||"Bu sürümde"} en fazla <b>${L}</b> bitki ekleyebilirsiniz.</p><button class="btn full" data-x data-go="hesabim">✨ Tam sürüme geç</button>`);return}
  return _o(pid,c)}}
/* Deneme şeridi (ana sayfa) */
function demoBanner(){const P=window.PLATFORM;if(!P||!P.acc)return "";const a=P.acc;
  if(a.tier==="demo"){const d=Math.max(0,Math.ceil((new Date(a.demo_ends_at)-Date.now())/864e5));
    return `<button class="alert a" data-go="hesabim" style="width:100%;text-align:left;border:0"><span class="ic">⏳</span><div class="sm"><b>Deneme sürümü: ${d} gün kaldı.</b> Yapay zekâ ve bazı özellikler tam sürümde açılır. Tam sürüme geç →</div></button>`}
  if(a.tier==="expired")return `<button class="alert r" data-go="hesabim" style="width:100%;text-align:left;border:0"><span class="ic">🔒</span><div class="sm"><b>Deneme süreniz bitti.</b> Verileriniz duruyor; devam etmek için tam sürüme geçin →</div></button>`;
  return ""}
