/* ===================== HESABIM: abonelik, havale/EFT, bildirimler (yalnızca web uygulaması sürümünde etkin) ===================== */
TITLES.hesabim="👤 Hesabım";
if(window.CD_CFG)TOOLS.unshift(["hesabim","👤","Hesabım"]);
const HS2={plans:null,set:null,pays:null,push:null,loading:false};
function fmtTL(n){return Number(n||0).toLocaleString("tr-TR",{minimumFractionDigits:0,maximumFractionDigits:2})+" ₺"}
function accountBanner(){const P=window.PLATFORM;if(!P||!P.acc)return "";const a=P.acc;
  if(a.active||a.role==="admin")return "";if(a.tier&&typeof demoBanner==="function"&&!a.pending)return demoBanner();
  return `<button class="alert b" data-go="hesabim" style="width:100%;text-align:left;border:0"><span class="ic">✨</span><div class="sm">${a.pending?"<b>Ödeme bildiriminiz onay bekliyor.</b> Onaylanınca yapay zekâ özellikleri açılır.":"<b>Yapay zekâ özellikleri</b> (fotoğrafla teşhis, Usta, fotoğrafla plan) abonelikle açılır. Rehber, takvim ve tüm araçlar ücretsiz. →"}</div></button>`}
async function loadAccount(force){const P=window.PLATFORM;if(!P||HS2.loading)return;if(HS2.plans&&!force)return;HS2.loading=true;
  try{const [pl,st,py,ps]=await Promise.all([P.plans(),P.settings(),P.myPayments(),P.push.state().catch(()=>"unsupported")]);HS2.plans=pl;HS2.set=st;HS2.pays=py;HS2.push=ps}catch(e){HS2.err=String(e.message||e)}
  HS2.loading=false;if(curView().v==="hesabim")render()}
const PST={awaiting:["⏳","Havale bekleniyor","a"],pending:["🔎","Onay bekliyor","b"],approved:["✅","Onaylandı",""],rejected:["❌","Onaylanmadı","r"],cancelled:["🚫","İptal edildi","r"]};
VIEWS.hesabim=()=>{const P=window.PLATFORM;
  if(!P)return `<div class="alert b"><span class="ic">ℹ️</span><div class="sm">Hesap ve abonelik, uygulamanın web sürümünde (telefon ana ekranı) kullanılabilir.</div></div>`;
  loadAccount();const a=P.acc||{},S=HS2.set||{},bank=S.bank||{},sup=S.support||{};
  const left=a.ends_at?Math.ceil((new Date(a.ends_at)-Date.now())/864e5):0;
  return `<div class="card"><div class="row"><div style="width:52px;height:52px;border-radius:16px;background:var(--g1);display:flex;align-items:center;justify-content:center;font-size:28px">👤</div><div style="flex:1"><b>${esc(a.full_name||"İsimsiz")}</b> <a class="xs" data-act="acName">düzenle</a><div class="xs mut">${esc(a.email||(P.user&&P.user.email)||"")}</div></div>${a.role==="admin"?`<a class="btn sm" href="admin/">🛠️ Yönetim</a>`:""}</div></div>
  <div class="card" style="border:2px solid ${a.active?"var(--g5)":"var(--amber)"}"><b>${a.role==="admin"?"🛠️ Yönetici hesabı (tüm özellikler açık)":a.active?"✅ Aboneliğiniz etkin":a.tier==="demo"?"⏳ Deneme sürümü":a.tier==="expired"?"🔒 Deneme süresi bitti":"Ücretsiz kullanım"}</b>
   ${a.active?`<div class="sm" style="margin-top:4px">Plan: <b>${esc(a.plan||"")}</b>${a.source==="aile"?" (aile)":""}${a.source!=="aile"&&a.ends_at?` · bitiş ${fmtD(a.ends_at)} (${left} gün)`:""}</div>`:`<p class="sm">${a.tier==="demo"&&a.demo_ends_at?`Deneme süreniz <b>${fmtD(a.demo_ends_at)}</b> tarihinde bitiyor. `:a.tier==="expired"?"Verileriniz silinmedi; abone olduğunuzda kaldığınız yerden devam edersiniz. ":""}Yapay zekâ ve tüm özellikler yıllık abonelikle açılır.</p>`}
   ${a.ai_limit!=null?`<div class="sm" style="margin-top:8px">🤖 Bugünkü yapay zekâ hakkı: <b>${a.ai_used||0} / ${a.role==="admin"?"sınırsız":a.ai_limit}</b></div>${a.role!=="admin"&&a.ai_limit>0?`<div class="prog" style="margin-top:6px"><i style="width:${Math.min(100,(a.ai_used||0)/a.ai_limit*100)}%"></i></div>`:""}`:""}</div>
  ${(HS2.pays||[]).filter(p=>["awaiting","pending"].includes(p.status)).map(p=>payCard(p,bank)).join("")}
  ${a.source!=="aile"?`<h2>${a.active?"⏩ Süreyi uzat":"✨ Abone ol"}</h2>
  ${HS2.plans==null?`<p class="mut sm">Yükleniyor…</p>`:HS2.plans.length?HS2.plans.map(p=>`<div class="card"><div class="row"><b style="flex:1">${esc(p.name)}</b><b style="font-size:20px;color:var(--g7)">${fmtTL(p.price_try)}</b></div><div class="xs mut">${p.period_days>=365?Math.round(p.period_days/365)+" yıl":p.period_days+" gün"} · günde ${p.ai_daily_limit} yapay zekâ isteği</div>${p.description?`<p class="sm">${esc(p.description)}</p>`:""}${(p.features||[]).length?`<ul class="clean okl">${p.features.map(f=>`<li class="sm">${esc(f)}</li>`).join("")}</ul>`:""}<button class="btn full" data-act="acBuy" data-arg="${p.id}">Havale/EFT ile öde</button></div>`).join(""):`<div class="alert b"><span class="ic">ℹ️</span><div class="sm">Şu an satışta plan yok.</div></div>`}`:""}
  <h2>🔔 Bildirimler</h2><div class="card sm">${pushBlock()}</div>
  ${!P.isStandalone()?`<h2>📲 Ana ekrana ekle</h2><div class="card sm">${P.isIOS?`<ol style="padding-left:18px;margin:0"><li>Bu sayfayı <b>Safari</b>'de açın.</li><li>Alttaki <b>Paylaş</b> düğmesine (□↑) dokunun.</li><li><b>Ana Ekrana Ekle</b>'yi seçin, <b>Ekle</b>'ye basın.</li><li>Ana ekrandaki 🌱 simgeden açıp bir kez giriş yapın.</li></ol>`:`Tarayıcı menüsünden <b>Ana ekrana ekle / Uygulamayı yükle</b>'yi seçin.`}</div>`:""}
  ${(HS2.pays||[]).filter(p=>!["awaiting","pending"].includes(p.status)).length?`<h2>🧾 Ödeme geçmişi</h2><div class="card">${HS2.pays.filter(p=>!["awaiting","pending"].includes(p.status)).map(p=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="flex:1" class="sm">${fmtD(p.created_at)} · ${esc(p.plans?p.plans.name:"")}<div class="xs mut">${p.ref_code}${p.admin_note?" · "+esc(p.admin_note):""}</div></span><span class="tag ${PST[p.status][2]}">${PST[p.status][0]} ${PST[p.status][1]}</span><b class="sm" style="margin-left:6px">${fmtTL(p.amount)}</b></div>`).join("")}</div>`:""}
  ${sup.email||sup.whatsapp?`<h2>💬 Destek</h2><div class="card sm">${sup.whatsapp?`<a class="btn ghost sm" href="https://wa.me/${esc(String(sup.whatsapp).replace(/\D/g,""))}" target="_blank" rel="noopener">WhatsApp</a> `:""}${sup.email?`<a class="btn ghost sm" href="mailto:${esc(sup.email)}">E-posta</a>`:""}</div>`:""}
  <div class="row" style="gap:6px;margin-top:14px"><button class="btn ghost" style="flex:1" data-act="acExport">⬇️ Verilerimi indir</button><button class="btn ghost" style="flex:1" data-act="acOut">Çıkış yap</button></div>
  <p class="xs mut" style="margin-top:8px">Hesabınızın ve verilerinizin silinmesini istiyorsanız destek adresine yazın.</p><p class="xs mut" style="text-align:center">Sürüm ${esc(window.CD_BUILD||"-")}</p>`};
function payCard(p,bank){const st=PST[p.status];
  return `<div class="card" style="border:2px solid var(--${p.status==="pending"?"blue":"amber"})"><div class="row"><b style="flex:1">${st[0]} ${st[1]}</b><span class="tag">${esc(p.plans?p.plans.name:"")}</span></div>
  ${p.status==="awaiting"?`<p class="sm">Aşağıdaki hesaba <b>${fmtTL(p.amount)}</b> gönderin. <b>Açıklama</b> kısmına yalnızca referans kodunu yazın:</p>
   <table class="t" style="box-shadow:none;border:1px solid var(--line)">
   <tr><td class="sm">Banka</td><td class="sm"><b>${esc(bank.bank||"—")}</b></td></tr>
   <tr><td class="sm">Alıcı</td><td class="sm"><b>${esc(bank.holder||"—")}</b></td></tr>
   <tr><td class="sm">IBAN</td><td class="sm"><b style="word-break:break-all">${esc(bank.iban||"—")}</b> <button class="chip" style="padding:2px 8px;font-size:11px" data-act="acCopy" data-arg="${esc((bank.iban||"").replace(/\s/g,""))}">Kopyala</button></td></tr>
   <tr><td class="sm">Tutar</td><td class="sm"><b>${fmtTL(p.amount)}</b></td></tr>
   <tr><td class="sm">Açıklama</td><td class="sm"><b style="font-size:17px;letter-spacing:1px">${esc(p.ref_code)}</b> <button class="chip" style="padding:2px 8px;font-size:11px" data-act="acCopy" data-arg="${esc(p.ref_code)}">Kopyala</button></td></tr></table>
   ${bank.note?`<p class="xs mut">${esc(bank.note)}</p>`:""}
   <button class="btn full" data-act="acPaid" data-arg="${p.id}">✅ Havaleyi yaptım, bildir</button>`
  :`<p class="sm">${fmtTL(p.amount)} · ${esc(p.ref_code)} · gönderen: ${esc(p.sender_name||"")}<br>Bildiriminiz alındı. Hesaba geçtiği görülünce aboneliğiniz açılır; genellikle aynı gün.</p>`}
  <button class="btn ghost sm" style="margin-top:6px" data-act="acCancel" data-arg="${p.id}">Vazgeç</button></div>`}
function pushBlock(){const s=HS2.push,P=window.PLATFORM;
  if(s==null)return "Kontrol ediliyor…";
  if(s==="install")return "iPhone'da bildirimler için uygulamayı önce <b>ana ekrana ekleyip</b> oradan açmanız gerekir (iOS 16.4 ve üzeri).";
  if(s==="unsupported")return "Bu cihaz veya tarayıcı bildirimleri desteklemiyor.";
  if(s==="denied")return "Bildirim izni reddedilmiş. iPhone Ayarlar → Bildirimler → Çiftçi Dostum bölümünden açabilirsiniz.";
  return `<p style="margin-top:0">Don, sıcak dalgası uyarıları ve abonelik bildirimleri telefonunuza gelsin.</p>${s==="on"?`<div class="row" style="gap:6px"><span class="tag">🔔 Açık</span><button class="btn ghost sm" data-act="acPushTest">Deneme bildirimi</button><button class="btn ghost sm" data-act="acPushOff">Kapat</button></div>`:`<button class="btn full" data-act="acPushOn">🔔 Bildirimleri aç</button>`}`}
ACTS.acBuy=async id=>{try{await window.PLATFORM.createPayment(id);await loadAccount(true);scrollTo(0,0)}catch(e){toast(e.message||"Hata")}};
ACTS.acCopy=t=>{(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Kopyalandı: "+t)).catch(()=>prompt("Kopyalayın:",t))};
ACTS.acCancel=id=>confirmBox("Bu ödeme bildirimi iptal edilsin mi?","İptal et",async()=>{await window.PLATFORM.cancelPayment(id);loadAccount(true)});
ACTS.acPaid=id=>{const a=window.PLATFORM.acc||{};modal("✅ Havale bildirimi",`<div class="fld"><label>Gönderen adı soyadı (dekonttaki gibi)</label><input id="pyN" value="${esc(a.full_name||"")}"></div>
  <div class="fld"><label>Gönderim tarihi</label><input id="pyD" type="date" value="${today()}"></div>
  <div class="fld"><label>Dekont (isteğe bağlı: ekran görüntüsü veya PDF)</label><input id="pyF" type="file" accept="image/*,application/pdf"></div>
  <div class="fld"><label>Not (isteğe bağlı)</label><input id="pyT"></div><button class="btn full" id="pyGo">Bildir</button>`,(w,close)=>{
  w.querySelector("#pyGo").onclick=async()=>{const b=w.querySelector("#pyGo");b.disabled=true;b.textContent="Gönderiliyor…";
    try{await window.PLATFORM.submitNotice(id,w.querySelector("#pyN").value,w.querySelector("#pyD").value,w.querySelector("#pyF").files[0],w.querySelector("#pyT").value);close();toast("Bildiriminiz alındı 🙏");loadAccount(true)}
    catch(e){toast(e.message||"Gönderilemedi");b.disabled=false;b.textContent="Bildir"}}})};
ACTS.acName=()=>{const a=window.PLATFORM.acc||{};const n=prompt("Adınız soyadınız",a.full_name||"");if(n!=null&&n.trim())window.PLATFORM.updateName(n.trim()).then(()=>toast("Kaydedildi"))};
ACTS.acOut=()=>confirmBox("Çıkış yapılsın mı? Bulutta kayıtlı verileriniz silinmez.","Çıkış yap",()=>window.PLATFORM.signOut());
ACTS.acExport=()=>{const d=window.PLATFORM.exportData();if(CAP.dl)CAP.dl.save({filename:"ciftci-dostum-verilerim.json",data:d})};
ACTS.acPushOn=async()=>{try{await window.PLATFORM.push.enable();HS2.push="on";toast("Bildirimler açıldı");render()}catch(e){toast(e.message||"Açılamadı")}};
ACTS.acPushOff=async()=>{await window.PLATFORM.push.disable();HS2.push="off";render()};
ACTS.acPushTest=async()=>{const r=await window.PLATFORM.push.test();toast(r&&r.data&&r.data.sent?"Bildirim gönderildi":"Gönderilemedi; sunucu ayarlarını kontrol edin")};
