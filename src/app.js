/* ===================== YARDIMCILAR ===================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const NOW=new Date(),CM=NOW.getMonth()+1;
const P=id=>PLANTS.find(p=>p.id===id);
const PE=id=>PESTS.find(p=>p.id===id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
let REGION=LS.get("cd_region","marmara");
const today=()=>new Date().toISOString().slice(0,10);
const fmtD=d=>{try{const x=new Date(d);return x.getDate()+" "+AY[x.getMonth()]+" "+x.getFullYear()}catch(e){return d}};
const daysSince=d=>Math.floor((Date.now()-new Date(d).getTime())/864e5);
function toast(t){const e=document.createElement("div");e.className="toast";e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2400)}
function shiftM(arr,p,kind){
  const k=locK();if(!k||!arr)return arr||[];
  const isVeg=p.c==="sebze"||p.c==="ot";
  return [...new Set(arr.map(m=>{
    if(kind==="hv"){if(m>=4&&m<=8)m+=k;}
    else if(isVeg){if(m>=2&&m<=7)m+=k;else if(m>=8&&m<=11)m-=k;}
    return Math.max(1,Math.min(12,m));
  }))].sort((a,b)=>a-b);
}
function monthBar(arr,cls){return `<div class="bar">${AY.map((_,i)=>`<i class="${arr.includes(i+1)?cls:""} ${i+1===CM?"now":""}"></i>`).join("")}</div>`}
function plantMonths(p){
  const s=shiftM(p.sow,p,"sow"),l=shiftM(p.pl,p,"pl"),h=shiftM(p.hv,p,"hv"),tree=TREES.includes(p.sh);
  return `<div class="months" style="margin-left:68px">${AYK.map(m=>`<div>${m}</div>`).join("")}</div>
  ${s.length?`<div class="mrow"><span class="lab">🌰 Tohum</span>${monthBar(s,"s")}</div>`:""}
  ${l.length?`<div class="mrow"><span class="lab">${tree?"🌳 Fidan":"🪴 Dikim"}</span>${monthBar(l,"p")}</div>`:""}
  ${h.length?`<div class="mrow"><span class="lab">🧺 Hasat</span>${monthBar(h,p.c==="agac"?"f":"h")}</div>`:""}
  <div class="legend" style="margin-top:6px"><span><i style="background:#7fb6e3"></i>Tohum ekimi</span><span><i style="background:var(--g5)"></i>Dikim</span><span><i style="background:#f0a23c"></i>Hasat</span><span><i style="outline:2px solid #222;background:#fff"></i>Bu ay</span></div>
  <p class="xs mut">📍 ${esc(locShort())} için ${locK()?"yaklaşık kaydırıldı; ":""}kesin tarihler yukarıdaki konum kartında.</p>`;
}
const canSowNow=p=>shiftM(p.sow,p,"sow").includes(CM)||shiftM(p.pl,p,"pl").includes(CM);
const canHarvestNow=p=>shiftM(p.hv,p,"hv").includes(CM);
function md(t){
  const lines=esc(t).split("\n");let h="",list=null;
  const inl=s=>s.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/(^|[^*])\*(?!\s)(.+?)\*/g,"$1<i>$2</i>").replace(/`(.+?)`/g,"<code>$1</code>");
  const close=()=>{if(list){h+=`</${list}>`;list=null}};
  for(let l of lines){
    if(/^\s*#{3,}\s/.test(l)){close();h+=`<h4>${inl(l.replace(/^\s*#+\s/,""))}</h4>`}
    else if(/^\s*#{1,2}\s/.test(l)){close();h+=`<h3>${inl(l.replace(/^\s*#+\s/,""))}</h3>`}
    else if(/^\s*[-*•]\s+/.test(l)){if(list!=="ul"){close();h+="<ul>";list="ul"}h+=`<li>${inl(l.replace(/^\s*[-*•]\s+/,""))}</li>`}
    else if(/^\s*\d+[.)]\s+/.test(l)){if(list!=="ol"){close();h+="<ol>";list="ol"}h+=`<li>${inl(l.replace(/^\s*\d+[.)]\s+/,""))}</li>`}
    else if(!l.trim()){close()}
    else{close();h+=`<p>${inl(l)}</p>`}
  }
  close();return h;
}
async function resizeImage(file,max,q){
  max=max||1280;q=q||.85;
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
    let w=img.naturalWidth,h=img.naturalHeight;const s=Math.min(1,max/Math.max(w,h));w=Math.round(w*s);h=Math.round(h*s);
    const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h);
    const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",q));
    return {blob,dataURL:c.toDataURL("image/jpeg",q)};
  }finally{URL.revokeObjectURL(url)}
}

/* ===================== YETENEKLER ===================== */
const CAP={sample:null,imgOK:false,db:null,col:null,assets:null,uid:null,dict:null,tts:null,dl:null};
async function initCaps(){
  if(!window.claude||!claude.use){updateCapUI();return}
  try{CAP.sample=await claude.use("sample");if(CAP.sample){try{const l=await CAP.sample.limits();CAP.imgOK=!!(l&&l.images)}catch(e){CAP.imgOK=true}}}catch(e){}
  try{CAP.assets=await claude.use("assets")}catch(e){}
  try{CAP.dict=await claude.use("dictation")}catch(e){}
  try{CAP.tts=await claude.use("tts")}catch(e){}
  try{CAP.dl=await claude.use("downloads")}catch(e){}
  try{if(CAP.db===null){} }catch(e){}
  try{
    const db=await claude.use("db"),user=await claude.use("user");
    if(db&&user){const uid=await user.id();if(uid){CAP.db=db;CAP.uid=uid;CAP.col=db.collection("data/users/"+uid);startSync();startBulletin()}}
  }catch(e){}
  micInit();updateCapUI();
}
function updateCapUI(){if(["ask","garden","home","konum","bulten","gplant","toprakanaliz","plant"].includes(curView().v)&&!document.activeElement.matches("input,textarea,select"))render()}

/* ===================== BAHÇE DEPOSU ===================== */
const G={plants:LS.get("cd_garden_v1",[]),mode:"local",loading:false,note:""};
let writeQ=Promise.resolve();
function startSync(){
  G.loading=true;let first=true;const timer=setTimeout(()=>{G.note="Bahçe verilerine şu an ulaşılamıyor; cihazdaki kopya gösteriliyor.";if(curView().v.startsWith("g"))render()},10000);
  CAP.col.onSnapshot(snap=>{
    const docs=snap.docs.filter(d=>d.exists&&d.data()&&d.data().kind==="plant").map(d=>JSON.parse(JSON.stringify(d.data())));
    snap.docs.forEach(d=>{const x=d.exists&&d.data();if(x&&x.kind==="ud")UD[d.id]=JSON.parse(JSON.stringify(x.v))});
    if(!snap.metadata.fromCache){clearTimeout(timer);G.note="";G.loading=false;
      if(first){first=false;udMigrate();const local=LS.get("cd_garden_v1",[]);
        if(!docs.length&&local.length&&!LS.get("cd_migrated",false)){local.forEach(p=>queueWrite(p));LS.set("cd_migrated",true);G.mode="db";G.plants=local;render();return}}
    }
    G.mode="db";G.plants=docs.sort((a,b)=>(b.created||0)-(a.created||0));
    if(["garden","gplant","home","plan","defter","tohum","toprakanaliz","araclar","fotoplan"].includes(curView().v)&&!document.activeElement.matches("input,textarea,select"))render();
  },err=>{clearTimeout(timer);G.loading=false;G.mode="local";G.note="Bulut kaydı kullanılamıyor; veriler bu cihazda saklanıyor.";CAP.col=null;render()});
}
function queueWrite(p,del){
  writeQ=writeQ.then(async()=>{
    try{if(del)await CAP.col.doc(p.id).delete();else await CAP.col.doc(p.id).set(p)}
    catch(e){if(e&&e.code==="quota_exceeded")toast("Depolama dolu: bazı fotoğrafları silin.");else if(e&&e.code==="invalid_argument")toast("Kaydedilemedi (kayıt çok büyük olabilir).");else toast("Kaydedilemedi, tekrar deneyin.")}
  });return writeQ;
}
function savePlant(p){
  const i=G.plants.findIndex(x=>x.id===p.id);if(i>=0)G.plants[i]=p;else G.plants.unshift(p);
  if(CAP.col&&G.mode==="db")queueWrite(p);
  else if(!LS.set("cd_garden_v1",G.plants))toast("Cihaz hafızası dolu; fotoğraf sayısını azaltın.");
}
function deletePlant(id){
  const p=G.plants.find(x=>x.id===id);G.plants=G.plants.filter(x=>x.id!==id);
  if(CAP.col&&G.mode==="db"&&p)queueWrite(p,true);else LS.set("cd_garden_v1",G.plants);
}
async function storePhoto(file){
  const big=await resizeImage(file,1280,.85);
  if(CAP.assets){try{const r=await CAP.assets.upload(big.blob);if(r&&r.url)return r.url}catch(e){}}
  const th=await resizeImage(file,480,.7);return th.dataURL;
}
function nextWater(gp){
  const p=P(gp.pid);if(!p)return null;
  let wd=p.wd;if([11,12,1,2].includes(CM))wd=gp.place==="Saksı (iç mekân)"?wd*2:wd*3;else if([3,4,10].includes(CM))wd=Math.round(wd*1.5);
  const last=(gp.logs||[]).filter(l=>l.t==="su").map(l=>l.d).sort().pop()||gp.date;
  const due=wd-daysSince(last);return {wd,due,last};
}
const LOGT={su:["💧","Sulama"],gubre:["🌿","Gübreleme"],budama:["✂️","Budama"],ilac:["🧪","İlaçlama"],foto:["📸","Fotoğraf"],not:["📝","Not"],hasat:["🧺","Hasat"],sorun:["🩺","Sorun"]};

/* ===================== NAVİGASYON ===================== */
const NAV={tab:"home",stack:[]};
const curView=()=>NAV.stack.length?NAV.stack[NAV.stack.length-1]:{v:NAV.tab};
function go(v,a){NAV.stack.push({v,a});render();window.scrollTo(0,0)}
function back(){NAV.stack.pop();render();window.scrollTo(0,0)}
function setTab(t){NAV.tab=t;NAV.stack=[];document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.tab===t));render();window.scrollTo(0,0)}
const TITLES={home:"🌱 Çiftçi Dostum",guide:"📚 Bitki Rehberi",cal:"📅 Bahçe Takvimi",ask:"📷 Fotoğrafla Sor",garden:"🌻 Bahçem",atlas:"🩺 Hastalık & Zararlı Atlası",prune:"✂️ Budama & Aşı",soil:"🪱 Toprak, Gübre, Sulama",learn:"🎓 Bahçecilik 101",safety:"🦺 Güvenlik & Uyarılar",wizard:"🔍 Belirtiden Teşhis"};
function render(){
  const v=curView();const m=$("#main");
  $("#backBtn").classList.toggle("on",NAV.stack.length>0);
  $("#regBtn").textContent="📍 "+locShort();
  let t=TITLES[v.v]||"🌱 Çiftçi Dostum";
  if(v.v==="plant")t=P(v.a).e+" "+P(v.a).n;
  if(v.v==="pest")t=PE(v.a).e+" "+PE(v.a).n;
  if(v.v==="lesson")t=LESSONS[v.a].e+" "+LESSONS[v.a].t;
  if(v.v==="gplant"){const g=G.plants.find(x=>x.id===v.a);t=g?"🌻 "+(g.nick||g.name):"Bahçem"}
  $("#title").textContent=t;
  const fn=VIEWS[v.v];m.innerHTML=fn?fn(v.a):"";
  if(AFTER[v.v])AFTER[v.v](v.a);
  if(typeof glossDOM==="function"&&GL_VIEWS.has(v.v))try{glossDOM(m)}catch(e){}
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-go],[data-tab],[data-act]");if(!b)return;
  if(b.dataset.tab){setTab(b.dataset.tab);return}
  if(b.dataset.go){const [v,a]=b.dataset.go.split(":");if(["guide","cal","ask","garden","home"].includes(v)&&a==null){setTab(v);return}go(v,a==null?undefined:(v==="lesson"?+a:a));return}
  const fn=ACTS[b.dataset.act];if(fn)fn(b.dataset.arg,b,e);
});
$("#backBtn").onclick=back;
$("#regBtn").onclick=()=>{if(curView().v!=="konum")go("konum")};

/* ===================== MODAL ===================== */
function modal(title,html,mount){
  const w=document.createElement("div");w.className="modal";
  w.innerHTML=`<div class="in"><div class="hd"><b>${title}</b><button class="btn sm ghost" data-x>✕</button></div>${html}</div>`;
  w.addEventListener("click",e=>{if(e.target===w||e.target.closest("[data-x]"))w.remove()});
  document.body.appendChild(w);if(mount)mount(w,()=>w.remove());return w;
}
function confirmBox(msg,yes,onYes){modal("Emin misiniz?",`<p>${msg}</p><div class="row" style="margin-top:14px"><button class="btn ghost" data-x style="flex:1">Vazgeç</button><button class="btn warn" id="cfY" style="flex:1">${yes}</button></div>`,(w,close)=>{w.querySelector("#cfY").onclick=()=>{close();onYes()}})}
function openRegion(){
  modal("📍 Bölgenizi seçin",`<p class="sm mut">Ekim-dikim zamanları ve uyarılar bölgenize göre ayarlanır.</p>${Object.entries(BOLGE).map(([k,b])=>`<button class="pl" data-r="${k}" style="${k===REGION?"outline:2.5px solid var(--g6)":""}"><span style="font-size:30px">${k===REGION?"✅":"📍"}</span><span class="t"><b>${esc(b.n)}</b><span>${esc(b.d)}</span></span></button>`).join("")}`,(w,close)=>{
    w.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{REGION=b.dataset.r;LS.set("cd_region",REGION);close();render();toast("Bölge: "+BOLGE[REGION].n)})});
}

/* ===================== GÖRÜNÜMLER ===================== */
const VIEWS={},AFTER={},ACTS={};
const plRow=(p,sub)=>`<button class="pl" data-go="plant:${p.id}">${plantSVG(p)}<span class="t"><b>${p.e} ${esc(p.n)}</b><span>${sub||esc(p.lat)}</span></span><span class="go">›</span></button>`;

VIEWS.home=()=>{
  const c=CAL[CM],sowNow=PLANTS.filter(canSowNow),hv=PLANTS.filter(canHarvestNow);
  const CL=climate();const frost=CL.rare?false:([11,12,1,2,3].includes(CM)||doy2m(CL.lastF)>=CM||doy2m(CL.firstF)<=CM);
  const best=PLANTS.map(p=>({p,s:suit(p)})).filter(x=>x.s.lv===3);
  const due=G.plants.map(g=>({g,w:nextWater(g)})).filter(x=>x.w&&x.w.due<=0);
  const tip=TIPS[(NOW.getDate()+NOW.getMonth())%TIPS.length];
  return `
  <div class="hero"><div class="big">🧑‍🌾</div><h2>Merhaba bahçıvan!</h2>
   <div style="opacity:.95;font-weight:700">${NOW.getDate()} ${AY[CM-1]} · ${esc(locName())}</div>
   <p style="margin-top:10px;max-width:80%">Bu ay ${sowNow.length} bitki ekilip dikilebilir, ${hv.length} üründe hasat zamanı.</p>
   <button class="btn" data-tab="ask" style="background:#fff;color:var(--g8);margin-top:8px">📷 Bitkimin fotoğrafını çek, sor</button></div>
  ${typeof accountBanner==="function"?accountBanner():""}
  ${!LOC.set?`<button class="alert b" data-go="konum" style="width:100%;text-align:left;border:0"><span class="ic">📍</span><div><b>İlinizi, ilçenizi, köyünüzü ve rakımınızı girin.</b> Hangi bitkinin sizin yerinizde iyi olup olmayacağını ve size özel ekim tarihlerini hesaplayalım. →</div></button>`:`<button class="card" data-go="konum" style="width:100%;text-align:left"><b>📍 ${esc(locShort())} için en uygunlar</b><div class="chips" style="margin-top:8px;padding:0">${best.slice(0,10).map(x=>`<span class="chip">${x.p.e} ${esc(x.p.n)}</span>`).join("")}</div><span class="sm mut">${CL.type} · son don ${CL.rare?"nadir":doy2date(CL.lastF)} · ${best.length} bitki çok uygun →</span></button>`}
  ${typeof todayCard==="function"?todayCard():""}
  ${BUL&&bulAge()<9?alarmHtml():""}
  ${bulletinCard()}
  ${frost&&!(BUL&&bulAge()<9)?`<div class="alert r"><span class="ic">❄️</span><div><b>Don uyarısı dönemi.</b> Genç fidanları, saksıdaki limon ve hassas bitkileri gece örtüyle koruyun; saksıları duvar dibine çekin.</div></div>`:""}
  ${due.length?`<div class="card"><h3 style="margin-top:0">💧 Bugün sulanacaklar</h3>${due.map(x=>`<button class="pl" data-go="gplant:${x.g.id}">${x.g.photo?`<img src="${esc(x.g.photo)}" alt="">`:plantSVG(P(x.g.pid))}<span class="t"><b>${esc(x.g.nick||x.g.name)}</b><span>Son sulama ${daysSince(x.w.last)} gün önce · her ~${x.w.wd} günde</span></span><span class="go">›</span></button>`).join("")}<p class="xs mut">Önce parmak testi yapın: toprak 3-5 cm derinlikte nemliyse bekleyin.</p></div>`:""}
  <h2>⚠️ ${AY[CM-1]} uyarıları</h2>
  ${c.w.map(w=>`<div class="alert a"><span class="ic">⚠️</span><div>${esc(w)}</div></div>`).join("")}
  <h2>✅ Bu ay yapılacaklar</h2>
  <div class="card"><ul class="clean okl">${c.t.slice(0,5).map(t=>`<li>${esc(t)}</li>`).join("")}</ul><button class="btn ghost full sm" data-tab="cal">Tüm takvimi gör →</button></div>
  <h2>🌱 Şimdi ekip dikebilirsiniz</h2>
  <div class="chips">${sowNow.map(p=>`<button class="chip" data-go="plant:${p.id}">${p.e} ${esc(p.n)}</button>`).join("")||`<span class="mut sm">Bu ay ekim için sakin bir dönem.</span>`}</div>
  ${hv.length?`<h3>🧺 Hasat zamanı</h3><div class="chips">${hv.map(p=>`<button class="chip" data-go="plant:${p.id}">${p.e} ${esc(p.n)}</button>`).join("")}</div>`:""}
  <h2>🌱 Acemi dostu</h2>
  <div class="grid2">
   <button class="tile" data-go="ilkbahce"><span class="e">🌱</span><b>İlk Bahçem</b><span>3 soru: size kesin tutacak bitkiler</span></button>
   <button class="tile" data-go="kurtar"><span class="e">🚑</span><b>Bitkim ölüyor!</b><span>Adım adım acil kurtarma</span></button>
   <button class="tile" data-go="hasat"><span class="e">🧺</span><b>Hasat zamanı mı?</b><span>Olgunluk işaretleri + fotoğraf</span></button>
   <button class="tile" data-go="usta"><span class="e">🧑‍🌾</span><b>Usta yanımda</b><span>Sesle sor, sesle dinle</span></button>
   <button class="tile" data-go="nasil"><span class="e">🎬</span><b>Nasıl yapılır</b><span>Şaşırtma, sırık, koltuk, malç…</span></button>
   <button class="tile" data-go="karne"><span class="e">🏆</span><b>Hasat karnesi</b><span>Kilo, tasarruf, rozetler</span></button>
  </div>
  <h2>🧭 Öğren & Uygula</h2>
  <div class="grid2">
   <button class="tile" data-go="learn"><span class="e">🎓</span><b>Bahçecilik 101</b><span>12 resimli ders, sıfırdan başlayın</span></button>
   <button class="tile" data-go="wizard"><span class="e">🔍</span><b>Belirtiden Teşhis</b><span>Yaprakta ne görüyorsunuz?</span></button>
   <button class="tile" data-go="atlas"><span class="e">🩺</span><b>Hastalık Atlası</b><span>${PESTS.length} hastalık, zararlı, eksiklik</span></button>
   <button class="tile" data-go="prune"><span class="e">✂️</span><b>Budama & Aşı</b><span>Şemalarla adım adım</span></button>
   <button class="tile" data-go="soil"><span class="e">🪱</span><b>Toprak & Gübre</b><span>pH, kompost, sulama</span></button>
   <button class="tile" data-go="safety"><span class="e">🦺</span><b>Güvenlik</b><span>İlaç, alet, zehirli bitkiler</span></button>
  </div>
  <h2>🧰 Bahçe araçları</h2>
  <div class="grid3">${TOOLS.map(t=>`<button class="tile" style="min-height:auto;align-items:center;text-align:center" data-go="${t[0]}"><span class="e" style="font-size:26px">${t[1]}</span><b style="font-size:13px">${t[2]}</b></button>`).join("")}</div>
  <div class="alert g" style="margin-top:14px"><span class="ic">💡</span><div><b>Günün ipucu:</b> ${esc(tip)}</div></div>`;
};

/* ---------- REHBER ---------- */
let GQ={q:"",c:"all"};
VIEWS.guide=()=>`
  <input class="search" id="gq" placeholder="Bitki ara: domates, elma, lavanta…" value="${esc(GQ.q)}">
  <div class="chips" style="margin-top:10px"><button class="chip ${GQ.c==="all"?"on":""}" data-act="gcat" data-arg="all">🌍 Tümü (${PLANTS.length})</button>${Object.entries(KAT).map(([k,c])=>`<button class="chip ${GQ.c===k?"on":""}" data-act="gcat" data-arg="${k}">${c.e} ${c.n}</button>`).join("")}<button class="chip ${GQ.c==="now"?"on":""}" data-act="gcat" data-arg="now">📅 Bu ay ekilir</button></div>
  <div id="glist"></div>`;
function guideList(){
  const q=GQ.q.toLocaleLowerCase("tr");
  let L=PLANTS.filter(p=>(GQ.c==="all"||p.c===GQ.c||(GQ.c==="now"&&canSowNow(p)))&&(!q||(p.n+" "+p.lat+" "+(p.vk||"")).toLocaleLowerCase("tr").includes(q)));
  const html=Object.keys(KAT).map(k=>{const l=L.filter(p=>p.c===k);return l.length?`<h3>${KAT[k].e} ${KAT[k].n}</h3>${l.map(p=>plRow(p,`${"⭐".repeat(p.d)} · ${esc(p.sun)}${VARS[p.id]?" · 🧬 "+VARS[p.id].length+" çeşit":""}${q&&p.vk&&lc(p.vk).includes(q)?" · <b>"+esc((VARS[p.id].find(v=>lc(v.n).includes(q))||{}).n||"")+"</b>":""}`)).join("")}`:""}).join("");
  $("#glist").innerHTML=html||`<div class="card mut">Sonuç bulunamadı. Fotoğrafını çekip <a data-tab="ask">Sor</a> bölümünden tanımlatabilirsiniz.</div>`;
}
AFTER.guide=()=>{guideList();$("#gq").oninput=e=>{GQ.q=e.target.value;guideList()}};
ACTS.gcat=a=>{GQ.c=a;render()};

/* ---------- BİTKİ DETAY ---------- */
VIEWS.plant=id=>{
  const p=P(id),tree=TREES.includes(p.sh),ST=tree?STAGE_T.tree:STAGE_T.veg;
  const sn=canSowNow(p),hn=canHarvestNow(p);
  return `
  <div class="ph">${plantSVG(p)}</div>
  <div class="row wrap" style="margin-top:10px"><span class="tag">${KAT[p.c].e} ${KAT[p.c].n}</span><span class="tag b"><i>${esc(p.lat)}</i></span><span class="tag a">Zorluk ${"⭐".repeat(p.d)}</span>${sn?`<span class="tag">🌱 Bu ay ekilir/dikilir</span>`:""}${hn?`<span class="tag a">🧺 Hasat zamanı</span>`:""}</div>
  <div class="stats">
   <div class="stat"><div class="k">☀️ Işık</div><div class="v">${esc(p.sun)}</div></div>
   <div class="stat"><div class="k">💧 Su</div><div class="v">${esc(p.su)}</div></div>
   <div class="stat"><div class="k">🪱 Toprak</div><div class="v">${esc(p.soil)}</div></div>
   <div class="stat"><div class="k">⚗️ pH</div><div class="v">${esc(p.ph)}</div></div>
   <div class="stat"><div class="k">📏 Aralık</div><div class="v">${esc(p.ar)}</div></div>
   <div class="stat"><div class="k">⏱️ Süre</div><div class="v">${esc(p.sure)}</div></div>
  </div>
  <div class="row" style="margin-top:12px"><button class="btn" style="flex:1" data-act="addFrom" data-arg="${p.id}">➕ Bahçeme ekle</button><button class="btn ghost" style="flex:1" data-act="askAbout" data-arg="${p.id}">📷 Fotoğrafla sor</button></div>
  ${locPlantCard(p)}
  ${varietySection(p)}
  <h2>📅 Genel takvim</h2><div class="card">${plantMonths(p)}</div>
  <h2>🪜 Adım adım yetiştirme</h2>
  <div class="steps">${p.st.map((s,i)=>`<div class="step"><div class="sv">${stageSVG(p,i)}</div><div class="tx"><span class="n">${i+1}. ${ST[i]}</span><p>${esc(s)}</p></div></div>`).join("")}</div>
  <h2>🧤 Bakım</h2><div class="card"><ul class="clean">${p.bk.map(b=>`<li>${esc(b)}</li>`).join("")}</ul></div>
  <h2>✂️ Budama</h2><div class="card"><p>${esc(p.bu)}</p>${tree||p.id==="domates"?`<button class="btn ghost sm" data-go="prune">Budama şemalarını aç →</button>`:""}</div>
  <h2>⚠️ Uyarılar</h2>${p.uy.map(u=>`<div class="alert r"><span class="ic">⚠️</span><div>${esc(u)}</div></div>`).join("")}
  <h2>🩺 Sık görülen sorunlar</h2>
  ${p.hz.map(h=>{const x=PE(h);return x?`<button class="sym" data-go="pest:${x.id}">${symSVG(x.sv)}<span class="t" style="flex:1"><b>${x.e} ${esc(x.n)}</b><br><span class="xs mut">${esc(x.b.slice(0,90))}…</span></span><span class="go" style="color:var(--g6);font-size:22px">›</span></button>`:""}).join("")}
  <h2>🤝 Komşuluk</h2>
  <div class="card"><p><b>✅ İyi komşular:</b> ${p.dost.length?p.dost.map(d=>`<span class="tag">${esc(d)}</span>`).join(""):"<span class='mut'>Belirgin değil</span>"}</p><p><b>⛔ Uzak tutun:</b> ${p.dusman.length?p.dusman.map(d=>`<span class="tag r">${esc(d)}</span>`).join(""):"<span class='mut'>Belirgin değil</span>"}</p></div>
  <div class="alert g"><span class="ic">💡</span><div><b>Usta ipucu:</b> ${esc(p.ip)}</div></div>`;
};
ACTS.addFrom=id=>openAddPlant(id);
ACTS.askAbout=id=>{ASK.ctx={pid:id,name:P(id).n};setTab("ask")};

/* ---------- TAKVİM ---------- */
let CALM=CM;
VIEWS.cal=()=>{
  const c=CAL[CALM],done=LS.get("cd_cal_"+NOW.getFullYear()+"_"+CALM,{});
  const s=PLANTS.filter(p=>shiftM(p.sow,p,"sow").includes(CALM)),l=PLANTS.filter(p=>shiftM(p.pl,p,"pl").includes(CALM)),h=PLANTS.filter(p=>shiftM(p.hv,p,"hv").includes(CALM));
  const pr={1:"Kış budaması: elma, armut, ayva, erik, asma (don olmayan günler).",2:"Kış budamasını bitirin; şeftali, kayısıda tomurcuk kabarırken hafif budama. Zeytin budaması.",3:"Turunçgil budaması, gül budaması. Lavanta-biberiye hafif şekillendirme.",4:"Çiçekteki ağaçları budamayın. Domates koltuk almaya hazırlanın.",5:"Domates koltuk alma, asmada sürgün seyreltme, meyve seyreltme.",6:"Kiraz ve kayısıda hasat sonrası yaz budaması. Asmada uç alma.",7:"Su sürgünleri ve dipten sürgünleri alma. Göz aşısı zamanı.",8:"Ceviz ve dut budaması. Göz aşısına devam. Çit kırpma.",9:"Ahudududa meyve vermiş sürgünleri kesme. Hafif çit düzeltme.",10:"Ağır budama yapmayın; hastalıklı dalları temizleyin.",11:"Yaprak dökümünde kuru ve hastalıklı dalları temizleyin; şekil budaması ocakta.",12:"Dinlenme dönemi: kuru dal temizliği, budama planı."};
  return `<div class="chips">${AY.map((a,i)=>`<button class="chip ${CALM===i+1?"on":""}" data-act="calm" data-arg="${i+1}">${i+1===CM?"📍 ":""}${a}</button>`).join("")}</div>
  <div class="hero" style="background:linear-gradient(140deg,#2a6a3f,#3a8a52 50%,#d7a23c)"><div class="big">${["❄️","🌨️","🌱","🌷","🌼","☀️","🍅","🍉","🍇","🍂","🍁","⛄"][CALM-1]}</div><h2>${AY[CALM-1]}</h2><p>${c.t.length} görev · ${s.length+l.length} ekim/dikim · ${h.length} hasat</p></div>
  <h2>✅ Yapılacaklar</h2>
  <div class="card">${c.t.map((t,i)=>`<label class="row" style="padding:8px 0;border-bottom:1px dashed var(--line);align-items:flex-start"><input type="checkbox" data-ck="${i}" ${done[i]?"checked":""} style="width:22px;height:22px;flex:none;margin-top:1px;accent-color:var(--g6)"><span style="${done[i]?"text-decoration:line-through;opacity:.55":""}">${esc(t)}</span></label>`).join("")}</div>
  <h2>⚠️ Uyarılar</h2>${c.w.map(w=>`<div class="alert a"><span class="ic">⚠️</span><div>${esc(w)}</div></div>`).join("")}
  <h2>✂️ Budama & aşı</h2><div class="alert b"><span class="ic">✂️</span><div>${esc(pr[CALM])}</div></div>
  ${s.length?`<h2>🌰 Tohum ekimi</h2><div class="chips wrap" style="flex-wrap:wrap">${s.map(p=>`<button class="chip" data-go="plant:${p.id}">${p.e} ${esc(p.n)}</button>`).join("")}</div>`:""}
  ${l.length?`<h2>🪴 Fide & fidan dikimi</h2><div class="chips" style="flex-wrap:wrap">${l.map(p=>`<button class="chip" data-go="plant:${p.id}">${p.e} ${esc(p.n)}</button>`).join("")}</div>`:""}
  ${h.length?`<h2>🧺 Hasat</h2><div class="chips" style="flex-wrap:wrap">${h.map(p=>`<button class="chip" data-go="plant:${p.id}">${p.e} ${esc(p.n)}</button>`).join("")}</div>`:""}
  <p class="xs mut" style="margin-top:14px">📍 ${esc(locName())}: Ekim/dikim ve hasat listeleri konumunuza göre ${locK()?"yaklaşık "+(locK()>0?"+":"")+locK()+" ay kaydırıldı":"ayarlandı"}. <a data-go="konum">Konumu düzenle</a></p>`;
};
AFTER.cal=()=>{document.querySelectorAll("[data-ck]").forEach(c=>c.onchange=()=>{const k="cd_cal_"+NOW.getFullYear()+"_"+CALM,d=LS.get(k,{});d[c.dataset.ck]=c.checked;LS.set(k,d);render()})};
ACTS.calm=a=>{CALM=+a;render()};

/* ---------- ATLAS ---------- */
let AQ={t:"all"};
VIEWS.atlas=()=>{
  const types=[...new Set(PESTS.map(p=>p.t))];
  const L=PESTS.filter(p=>AQ.t==="all"||p.t===AQ.t);
  return `<button class="btn full" data-go="wizard">🔍 Belirtiden teşhis sihirbazı</button>
  <div class="chips" style="margin-top:10px"><button class="chip ${AQ.t==="all"?"on":""}" data-act="aty" data-arg="all">Tümü</button>${types.map(t=>`<button class="chip ${AQ.t===t?"on":""}" data-act="aty" data-arg="${t}">${t}</button>`).join("")}</div>
  ${L.map(x=>`<button class="sym" data-go="pest:${x.id}">${symSVG(x.sv)}<span style="flex:1"><b>${x.e} ${esc(x.n)}</b><br><span class="tag">${x.t}</span></span><span style="color:var(--g6);font-size:22px">›</span></button>`).join("")}`;
};
ACTS.aty=a=>{AQ.t=a;render()};
VIEWS.pest=id=>{
  const x=PE(id),pl=PLANTS.filter(p=>p.hz.includes(id));
  return `<div class="row" style="align-items:flex-start"><div style="width:120px;flex:none" class="ph">${symSVG(x.sv)}</div><div><span class="tag">${x.t}</span><p>${esc(x.b)}</p></div></div>
  <div class="alert b"><span class="ic">🌦️</span><div><b>Ne zaman/neden çıkar?</b> ${esc(x.k)}</div></div>
  <h2>🌿 Organik & kültürel mücadele</h2><div class="card"><ul class="clean okl">${x.org.map(o=>`<li>${esc(o)}</li>`).join("")}</ul></div>
  <h2>🧪 Kimyasal (son çare)</h2><div class="alert a"><span class="ic">🧪</span><div>${esc(x.kim)}<br><span class="xs">Ruhsatlı ürünü etiketine uygun kullanın, hasat öncesi bekleme süresine uyun, arıların uçmadığı akşam saatlerini seçin.</span></div></div>
  <h2>🛡️ Önleme</h2><div class="card"><ul class="clean">${x.on.map(o=>`<li>${esc(o)}</li>`).join("")}</ul></div>
  ${pl.length?`<h2>🌱 Etkilenen bitkiler</h2><div class="chips" style="flex-wrap:wrap">${pl.map(p=>`<button class="chip" data-go="plant:${p.id}">${p.e} ${esc(p.n)}</button>`).join("")}</div>`:""}
  <button class="btn ghost full" style="margin-top:14px" data-tab="ask">📷 Emin değil misiniz? Fotoğrafla sorun</button>`;
};

/* ---------- BELİRTİ SİHİRBAZI ---------- */
let WZ=new Set();
VIEWS.wizard=()=>{
  const score={};WZ.forEach(i=>SYMPTOMS[i].p.forEach(p=>score[p]=(score[p]||0)+1));
  const res=Object.entries(score).sort((a,b)=>b[1]-a[1]);
  return `<p class="mut sm">Bitkinizde gördüğünüz belirtileri seçin (birden fazla seçebilirsiniz). Olası nedenler aşağıda sıralanır.</p>
  ${res.length?`<div class="card" style="border:2px solid var(--g5)"><h3 style="margin-top:0">🎯 Olası nedenler</h3>${res.map(([id,s])=>{const x=PE(id);return `<button class="pl" data-go="pest:${id}" style="box-shadow:none;border:1px solid var(--line)">${symSVG(x.sv)}<span class="t"><b>${x.e} ${esc(x.n)}</b><span>${x.t} · ${s} belirti eşleşti</span></span><span class="go">›</span></button>`}).join("")}<button class="btn sm ghost" data-act="wzclr">Seçimi temizle</button></div>`:""}
  ${SYMPTOMS.map((s,i)=>`<button class="sym ${WZ.has(i)?"on":""}" data-act="wz" data-arg="${i}">${symSVG(s.sv)}<span style="flex:1;font-weight:700">${esc(s.s)}</span><span style="font-size:22px">${WZ.has(i)?"✅":"⬜"}</span></button>`).join("")}
  <div class="alert b"><span class="ic">📷</span><div>Hiçbiri uymuyor mu? <a data-tab="ask">Fotoğraf yükleyip sorun</a>.</div></div>`;
};
ACTS.wz=a=>{a=+a;WZ.has(a)?WZ.delete(a):WZ.add(a);const y=window.scrollY;render();window.scrollTo(0,y)};
ACTS.wzclr=()=>{WZ.clear();render()};

/* ---------- BUDAMA ---------- */
VIEWS.prune=()=>`
  <div class="alert g"><span class="ic">✂️</span><div><b>Altın kurallar:</b> Keskin ve temiz alet kullanın · Önce 4K (kuru, kırık, kurtlu, kesişen) · Bir yılda tacın en fazla %25-30'unu alın · Kalın kesimlere aşı macunu · Don ve yağmurlu günlerde budamayın.</div></div>
  ${PRUNE.map((d,i)=>`<h3>${i+1}. ${esc(d.t)}</h3><div class="diag">${d.svg}<div class="cap">${esc(d.c)}</div></div>`).join("")}
  <h2>📅 Hangi ağaç ne zaman budanır?</h2>
  <table class="t"><tr><th>Bitki</th><th>Zaman</th><th>Not</th></tr>
  ${[["Elma, Armut, Ayva","Ocak-Şubat","Kış budaması, merkezi lider"],["Şeftali, Nektarin","Şubat-Mart","Her yıl düzenli, kase formu"],["Kiraz, Kayısı","Hasat sonrası (Haz-Ağu)","Kışın ağır kesim zamklanma yapar"],["Erik, Badem","Şubat / yaz","Hafif"],["Zeytin","Şubat-Mart","Hasattan sonra, kase"],["Ceviz, Dut","Ağustos-Eylül","Kışın kanar"],["İncir, Nar","Şubat","Az budama, kök sürgünlerini al"],["Asma","Ocak-Şubat","Kısa veya uzun budama"],["Turunçgiller","Mart-Nisan","Hasattan sonra hafif"],["Ahududu, Böğürtlen","Hasat sonrası","Meyve vermiş sürgünleri dipten"],["Lavanta, Biberiye","Çiçek sonrası","Yaşlı oduna inme"],["Mazı çit","Mayıs & Ağustos","Alt geniş, üst dar"]].map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td class="sm">${r[2]}</td></tr>`).join("")}</table>
  <h2>🧰 Alet seti</h2><div class="card"><ul class="clean"><li><b>Bağ makası:</b> 2 cm'ye kadar dallar (by-pass tip temiz keser).</li><li><b>Dal makası (uzun saplı):</b> 2-4 cm dallar.</li><li><b>Budama testeresi:</b> 4 cm üzeri.</li><li><b>Aşı bıçağı ve aşı bandı:</b> aşılama için.</li><li><b>Dezenfektan:</b> %70 alkol; hastalıklı ağaçlar arasında mutlaka silin.</li><li><b>Aşı macunu:</b> 3 cm'den kalın kesim yüzeylerine.</li></ul></div>
  <div class="alert r"><span class="ic">🪜</span><div>Merdivenle çalışırken merdiveni sağlam zemine kurun, yanınızda biri bulunsun; elektrik hatlarına yakın dallara kesinlikle dokunmayın.</div></div>`;

/* ---------- TOPRAK & GÜBRE ---------- */
VIEWS.soil=()=>`
  <div class="diag">${lessonSVG("soil")}<div class="cap">Kavanoz testiyle toprak türünüzü 24 saatte öğrenin.</div></div>
  <h2>🧪 pH: Toprak asitliği</h2>
  <table class="t"><tr><th>pH</th><th>Durum</th><th>Bitkiler</th></tr>
  <tr><td>4,5-5,5</td><td>Asidik</td><td class="sm">Yaban mersini, ortanca (mavi), açelya</td></tr>
  <tr><td>5,5-6,5</td><td>Hafif asidik</td><td class="sm">Patates, çilek, ahududu, turunçgil</td></tr>
  <tr><td>6,0-7,0</td><td>İdeal</td><td class="sm">Sebzelerin çoğu, elma, armut</td></tr>
  <tr><td>7,0-8,5</td><td>Kireçli (Türkiye'de yaygın)</td><td class="sm">Zeytin, badem, lavanta, biberiye, incir, asma</td></tr></table>
  <div class="alert a"><span class="ic">⚗️</span><div>pH'yı düşürmek için kükürt ve bol organik madde, yükseltmek için tarım kireci kullanılır. Değişim yavaştır (aylar). Önce test edin, sonra uygulayın.</div></div>
  <h2>🌿 Besin elementleri</h2>
  <table class="t"><tr><th>Element</th><th>Görevi</th><th>Eksiklik belirtisi</th></tr>
  <tr><td><b>N</b> Azot</td><td class="sm">Yaprak, sürgün</td><td class="sm">Yaşlı yapraklar eşit sararır</td></tr>
  <tr><td><b>P</b> Fosfor</td><td class="sm">Kök, çiçek</td><td class="sm">Yapraklarda morumsu renk, yavaş gelişme</td></tr>
  <tr><td><b>K</b> Potasyum</td><td class="sm">Meyve kalitesi, dayanıklılık</td><td class="sm">Yaprak kenarları yanık gibi kurur</td></tr>
  <tr><td><b>Ca</b> Kalsiyum</td><td class="sm">Hücre duvarı</td><td class="sm">Çiçek burnu çürüklüğü, uç yanıklığı</td></tr>
  <tr><td><b>Mg</b> Magnezyum</td><td class="sm">Klorofil</td><td class="sm">Yaşlı yapraklarda damar arası sararma</td></tr>
  <tr><td><b>Fe</b> Demir</td><td class="sm">Klorofil yapımı</td><td class="sm">Genç yapraklar sarı, damarlar yeşil</td></tr></table>
  <h2>♻️ Kompost yapımı</h2><div class="diag">${lessonSVG("compost")}</div>
  <div class="card"><ol style="padding-left:20px;margin:4px 0"><li>Gölge-yarı gölge bir köşede 1 m³ kasa veya yığın kurun.</li><li>Dibe dal parçaları (havalandırma) koyun.</li><li>Yeşil ve kahverengi malzemeleri katman katman (1:2-3) ekleyin.</li><li>Sünger nemliliğinde tutun; çok kuruysa sulayın, çok ıslaksa kuru yaprak ekleyin.</li><li>2-3 haftada bir çatalla karıştırın.</li><li>3-6 ayda koyu renkli, orman toprağı kokulu kompost hazır.</li></ol></div>
  <div class="alert r"><span class="ic">⛔</span><div>Komposta et, balık, süt ürünleri, yağ, hastalıklı bitkiler, tohuma kalkmış yabancı otlar ve evcil hayvan dışkısı koymayın.</div></div>
  <h2>💩 Gübre türleri</h2><div class="card"><ul class="clean">
   <li><b>Yanmış ahır gübresi:</b> En az 6 ay fermente; kış sonunda toprağa karıştırın. Taze gübre kök yakar ve hastalık taşır.</li>
   <li><b>Solucan gübresi (vermikompost):</b> Fide ve saksılar için hafif ve güvenli.</li>
   <li><b>Yeşil gübre:</b> Fiğ, bakla gibi baklagilleri ekip çiçeklenmede toprağa karıştırmak.</li>
   <li><b>Odun külü:</b> Potasyum kaynağı; kireçli toprakta az kullanın.</li>
   <li><b>Kimyasal (NPK) gübreler:</b> Etiketteki dozun altında kalın; az ve sık uygulayın, sonrasında sulayın.</li></ul></div>
  <h2>💧 Sulama rehberi</h2><div class="diag">${lessonSVG("water")}</div>
  <table class="t"><tr><th>Durum</th><th>Sıklık (yaz)</th></tr>
  <tr><td>Yeni dikilen fide</td><td>Her gün / 2 günde bir, az</td></tr>
  <tr><td>Yerleşmiş sebze</td><td>2-4 günde bir, derin</td></tr>
  <tr><td>Saksı bitkileri</td><td>Her gün kontrol (parmak testi)</td></tr>
  <tr><td>Yeni fidan (1-2. yıl)</td><td>Haftada 1, 20-40 litre</td></tr>
  <tr><td>Yerleşmiş meyve ağacı</td><td>10-15 günde bir, derin</td></tr>
  <tr><td>Zeytin, badem, lavanta</td><td>Çok seyrek; kurağa dayanıklı</td></tr></table>
  <div class="alert b"><span class="ic">🌧️</span><div>Kışın ve yağışlı dönemlerde sulamayı azaltın veya kesin. Aşırı sulama, susuzluktan daha çok bitki öldürür.</div></div>`;

/* ---------- DERSLER ---------- */
VIEWS.learn=()=>{const done=LS.get("cd_lessons",{});const n=Object.keys(done).length;
  return `<div class="card"><b>İlerlemeniz: ${n}/${LESSONS.length} ders</b><div class="prog" style="margin-top:8px"><i style="width:${n/LESSONS.length*100}%"></i></div></div>
  ${LESSONS.map((l,i)=>`<button class="pl" data-go="lesson:${i}"><span style="width:62px;height:62px;border-radius:13px;background:var(--g1);display:flex;align-items:center;justify-content:center;font-size:30px;flex:none">${l.e}</span><span class="t"><b>${i+1}. ${esc(l.t)}</b><span>${esc(l.d)}</span></span><span class="go">${done[i]?"✅":"›"}</span></button>`).join("")}`};
VIEWS.lesson=i=>{const l=LESSONS[i];return `
  <div class="diag">${lessonSVG(l.sv)}</div>
  <p style="font-size:17px;font-weight:800;color:var(--g8)">${esc(l.d)}</p>
  <div class="steps">${l.p.map((p,k)=>`<div class="card" style="display:flex;gap:10px;margin:8px 0"><span class="n" style="background:var(--g7);color:#fff;border-radius:99px;min-width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-weight:900">${k+1}</span><p style="margin:2px 0">${esc(p)}</p></div>`).join("")}</div>
  ${l.ok.map(o=>`<div class="alert g"><span class="ic">✅</span><div>${esc(o)}</div></div>`).join("")}
  ${l.no.map(o=>`<div class="alert r"><span class="ic">⛔</span><div>${esc(o)}</div></div>`).join("")}
  <div class="row" style="margin-top:14px">${i>0?`<button class="btn ghost" style="flex:1" data-act="les" data-arg="${i-1}">← Önceki</button>`:""}<button class="btn" style="flex:2" data-act="lesdone" data-arg="${i}">${i<LESSONS.length-1?"Öğrendim, sonraki →":"Kursu tamamla 🎉"}</button></div>`};
ACTS.les=a=>{NAV.stack[NAV.stack.length-1]={v:"lesson",a:+a};render();window.scrollTo(0,0)};
ACTS.lesdone=a=>{a=+a;const d=LS.get("cd_lessons",{});d[a]=1;LS.set("cd_lessons",d);if(a<LESSONS.length-1)ACTS.les(a+1);else{back();toast("Tebrikler! Bahçecilik 101 tamamlandı 🎉")}};

/* ---------- GÜVENLİK ---------- */
VIEWS.safety=()=>`
  <h2>🧪 Zirai ilaç kullanırken</h2>
  <div class="card"><ul class="clean warnl">
   <li>Sadece o bitki ve o zararlı için <b>ruhsatlı</b> ürünü, bayiden ziraat mühendisi önerisiyle alın.</li>
   <li>Etiketteki dozu artırmayın; fazla ilaç daha etkili değildir, bitkiyi yakar ve kalıntı bırakır.</li>
   <li><b>Hasat öncesi bekleme süresine (PHI)</b> mutlaka uyun; süre dolmadan ürünü yemeyin, satmayın.</li>
   <li>Eldiven, maske, gözlük ve uzun kollu giysi kullanın; ilaçlarken yemek, içmek, sigara içmek yok.</li>
   <li>Rüzgârlı, yağmur beklenen ve çok sıcak saatlerde ilaçlamayın.</li>
   <li><b>Arılar için:</b> Çiçeklenme döneminde insektisit kullanmayın; zorunluysa arıların uçmadığı akşam saatlerinde ve arıya düşük riskli ürünle.</li>
   <li>Boş ambalajları ev çöpüne veya dereye atmayın; üç kez çalkalayıp toplama noktalarına verin.</li>
   <li>İlaçları çocukların ulaşamayacağı, kilitli bir yerde ve orijinal kutusunda saklayın.</li></ul></div>
  <div class="alert r"><span class="ic">☎️</span><div><b>Zehirlenme şüphesinde</b> vakit kaybetmeden <b>114 Ulusal Zehir Danışma Merkezi</b>'ni veya <b>112</b>'yi arayın; ilacın ambalajını yanınızda bulundurun.</div></div>
  <h2>☠️ Zehirli bitki ve kısımlar</h2>
  <div class="card"><ul class="clean nol">
   <li><b>Yeşillenmiş patates</b>, patates yaprak ve meyvesi (solanin).</li>
   <li><b>Domates ve patlıcan</b> yaprakları ve sapları.</li>
   <li><b>Acı badem</b> ve kayısı/şeftali çekirdek içi (fazla miktarda).</li>
   <li><b>Çiğ kuru fasulye</b> (iyice pişirilmeli).</li>
   <li><b>Aşırı acı kabak</b> (kukurbitasin).</li>
   <li><b>Zakkum, şimşir, mazı (thuja), porsuk</b> gibi süs bitkileri.</li>
   <li><b>Yabani baldıran</b> – maydanoz ve havuç yaprağına benzer.</li>
   <li><b>Ravent yaprakları</b> (sapları yenir, yaprak zehirli).</li></ul></div>
  <h2>🧰 Alet ve beden güvenliği</h2>
  <div class="card"><ul class="clean">
   <li>Kalın eldiven: diken, kesik ve tetanoza karşı. Tetanoz aşınızın güncel olduğundan emin olun.</li>
   <li>Ağır torbaları dizlerinizi bükerek kaldırın; belinizi koruyun.</li>
   <li>Yazın sabah erken veya akşamüstü çalışın; şapka, su ve güneş kremi.</li>
   <li>Çapa ve tırmıkları dişleri yere bakacak şekilde bırakın.</li>
   <li>Motorlu aletlerde gözlük ve kulaklık kullanın.</li>
   <li>Kene bölgelerinde açık renkli uzun kıyafet giyin, çalıştıktan sonra vücudunuzu kontrol edin.</li></ul></div>
  <h2>👶 Çocuk ve evcil hayvanlar</h2>
  <div class="card"><ul class="clean warnl"><li>Salyangoz yemleri (özellikle metaldehitli) köpek ve kediler için ölümcüldür.</li><li>Kompost ve gübre torbalarını kapalı tutun.</li><li>Kakao kabuğu malçı köpekler için zehirlidir.</li><li>Yağmur suyu varillerinin kapağı mutlaka kapalı olsun.</li></ul></div>`;

/* ---------- FOTOĞRAFLA SOR ---------- */
const ASK={mode:"teshis",imgs:[],msgs:[],busy:false,ctx:null,abort:null};
const MODES={teshis:["🩺","Hastalık teşhisi"],tanimla:["🔎","Bitki tanımla"],budama:["✂️","Budama/bakım"],dogal:["🐞","Ot & böcek"],serbest:["💬","Serbest soru"]};
const MODE_FMT={
 teshis:"Yanıt biçimi:\n## 🔍 Fotoğrafta gördüklerim\n## 🩺 Olası teşhis (her biri için güven: yüksek/orta/düşük)\n## ❓ Neden oldu?\n## ✅ Hemen yapılacaklar (numaralı adımlar)\n## 🌿 Organik ve kültürel çözümler\n## 🧪 Gerekirse kimyasal (yalnızca etken madde grubu)\n## ⚠️ Uyarılar\n## 🛡️ Önleme",
 tanimla:"Yanıt biçimi:\n## 🌱 Bu bitki ne? (Türkçe adı, Latince adı, güven düzeyi; benzer türlerden nasıl ayırt edilir)\n## 📋 Kısa tanıtım\n## ☀️ Yetiştirme koşulları (ışık, su, toprak, pH)\n## 📅 Ekim-dikim ve hasat zamanı (Türkiye)\n## ✂️ Budama ve bakım\n## ⚠️ Dikkat (zehirlilik, istilacılık vb.)",
 budama:"Yanıt biçimi:\n## 🌳 Bitkinin durumu (fotoğrafa göre)\n## ✂️ Nereden ve nasıl kesmeli (fotoğraftaki konumları sol/sağ/üst/alt gibi tarif ederek, numaralı adımlarla)\n## 📅 En uygun zaman\n## ⛔ Yapmamanız gerekenler\n## 🧰 Alet ve hijyen",
 dogal:"Fotoğraftaki yabancı otu, böceği, larvayı veya canlıyı tanımla. Yanıt biçimi:\n## 🔎 Bu ne? (Türkçe adı, Latince adı, güven düzeyi; benzerlerinden nasıl ayırt edilir)\n## ⚖️ Faydalı mı, zararlı mı? (açık bir hüküm: 🟢 Faydalı / 🔴 Zararlı / 🟡 Duruma göre)\n## 🌱 Bahçeye etkisi (hangi bitkilere, hangi dönemde)\n## ✅ Ne yapmalı? (faydalıysa nasıl korunur ve çoğaltılır; zararlıysa önce elle, mekanik ve organik yöntemler)\n## ⚠️ Dikkat (zehirli, sokan, alerjen, istilacı mı)\n## 💡 İlginç bilgi (1 cümle)",
 serbest:"Soruyu doğrudan, pratik ve kısa yanıtla; gerektiğinde ## başlıklar ve maddeler kullan."
};
function sysPrompt(){
  let s=`Sen "Çiftçi Dostum" adlı bir bahçe asistanısın; deneyimli bir ziraat mühendisi ve usta bahçıvan gibi sıcak, net ve öğretici konuşursun. Yanıtı Türkçe yaz. ${locPromptText()} Bugün ${NOW.getDate()} ${AY[CM-1]} ${NOW.getFullYear()}. Mevsimi ve bölgeyi dikkate al.
Kurallar:
- Fotoğraf varsa önce gördüğünü kısaca tarif et. Görüntü net değilse veya emin değilsen bunu açıkça söyle, 2-3 olasılığı sırala ve teşhisi netleştirecek ek fotoğrafı (yaprak altı, gövde, kök boğazı, meyve kesiti, yakın çekim, bitkinin tamamı) iste.
- Önce kültürel ve organik çözümleri öner. Kimyasal ilaç gerekiyorsa ticari marka ve doz VERME; sadece etken madde grubunu söyle ve "ruhsatlı ürünü etiketine uygun kullanın, hasat öncesi bekleme süresine uyun, gerekirse il/ilçe tarım müdürlüğüne veya bir ziraat mühendisine danışın" uyarısını ekle. Çiçeklenmede arıları koruma uyarısı yap.
- Zehirli bitki, insan sağlığı riski veya güvenlik konusu varsa belirgin uyarı ver.
- Markdown kullan (## başlık, - madde, **kalın**). Gereksiz uzatma; uygulanabilir ol.`;
  if(ASK.ctx){const p=ASK.ctx.pid&&P(ASK.ctx.pid);s+=`\nKullanıcının bahsettiği bitki: ${ASK.ctx.name}${p?" ("+p.lat+")":""}.`;
    if(ASK.ctx.g){const g=ASK.ctx.g;s+=` Bahçe günlüğü: ${g.place||""}, dikim ${fmtD(g.date)} (${daysSince(g.date)} gün önce). Son kayıtlar: ${(g.logs||[]).slice(-6).map(l=>LOGT[l.t][1]+" "+fmtD(l.d)+(l.txt?" ("+l.txt+")":"")).join("; ")||"yok"}.`}}
  return s+"\n\n"+MODE_FMT[ASK.mode];
}
VIEWS.ask=()=>{
  const can=!!CAP.sample;
  return `
  <div class="seg">${Object.entries(MODES).map(([k,m])=>`<button class="${ASK.mode===k?"on":""}" data-act="amode" data-arg="${k}">${m[0]}<br>${m[1]}</button>`).join("")}</div>
  ${ASK.ctx?`<div class="alert g"><span class="ic">🌱</span><div>Konu: <b>${esc(ASK.ctx.name)}</b> <button class="btn sm ghost" data-act="actx" style="padding:3px 8px;margin-left:6px">✕</button></div></div>`:""}
  ${!can?`<div class="alert a"><span class="ic">ℹ️</span><div>Yapay zekâ asistanı bu görünümde şu an kullanılamıyor (giriş yapılmamış ya da izin verilmemiş olabilir). Bu sırada <a data-go="wizard">belirtiden teşhis sihirbazını</a> ve <a data-go="atlas">hastalık atlasını</a> kullanabilirsiniz.</div></div>`:""}
  <div id="chat">${ASK.msgs.length?"":`<div class="card" style="text-align:center"><div style="font-size:46px">🧑‍🌾</div><b>Bitkinizin fotoğrafını yükleyin, ne olduğunu, neyi olduğunu ve ne yapmanız gerektiğini birlikte bulalım.</b><p class="sm mut">İpucu: Hastalıkta hem yakın çekim (yaprak üstü ve altı) hem de bitkinin tamamını gösteren 2-3 fotoğraf en iyi sonucu verir.</p></div>`}
  ${ASK.msgs.map(m=>`<div class="msg ${m.role==="user"?"u":"a"}"><div class="bb">${m.role==="user"?esc(m.content).replace(/\n/g,"<br>")+(m.imgs||[]).map(u=>`<img src="${u}" alt="">`).join(""):(m.content?md(m.content)+(ASK.busy?"":ttsBtn(m.content)):`<span class="dots">Fotoğrafı inceliyorum</span>`)}</div></div>`).join("")}</div>
  <div class="card">
   <label class="drop ${ASK.imgs.length?"hidden":""}" for="askFile"><div class="e">📷</div><b>Fotoğraf çek veya seç</b><div class="xs mut">En fazla 3 fotoğraf</div></label>
   <input type="file" id="askFile" accept="image/*" multiple class="hidden">
   <div class="thumbs">${ASK.imgs.map((im,i)=>`<div class="th"><img src="${im.url}" alt=""><button class="x" data-act="arm" data-arg="${i}">✕</button></div>`).join("")}${ASK.imgs.length&&ASK.imgs.length<3?`<label for="askFile" class="th" style="width:78px;height:78px;border-radius:12px;border:2px dashed var(--g3);display:flex;align-items:center;justify-content:center;font-size:26px;cursor:pointer">＋</label>`:""}</div>
   <div class="fld" style="margin-bottom:6px"><textarea id="askTxt" placeholder="${ASK.mode==="teshis"?"Örn: Domatesimin alt yaprakları sararıp lekelendi, ne yapmalıyım?":ASK.mode==="tanimla"?"Örn: Bu bahçede kendiliğinden çıkan bitki ne?":ASK.mode==="budama"?"Örn: Bu şeftali ağacını nereden budamalıyım?":ASK.mode==="dogal"?"Örn: Domatesin dibinde bu böcek var, faydalı mı?":"Sorunuzu yazın…"}"></textarea>${micBtn("askTxt")}</div>
   <div class="row"><button class="btn" id="askSend" style="flex:1" ${!can||ASK.busy?"disabled":""}>${ASK.busy?"Düşünüyor…":"🌿 Çiftçi Dostu'na sor"}</button>${ASK.msgs.length?`<button class="btn ghost" data-act="anew">Yeni</button>`:""}${ASK.busy?`<button class="btn warn" data-act="astop">Durdur</button>`:""}</div>
   ${can&&!CAP.imgOK?`<p class="xs mut">Not: Bu görünümde fotoğraf gönderimi desteklenmiyor olabilir; yazılı soru sorabilirsiniz.</p>`:""}
  </div>`;
};
AFTER.ask=()=>{
  $("#askFile").onchange=async e=>{const fs=[...e.target.files].slice(0,3-ASK.imgs.length);for(const f of fs){try{const r=await resizeImage(f,1280,.85);ASK.imgs.push({blob:r.blob,url:r.dataURL})}catch(err){toast("Fotoğraf okunamadı")}}render()};
  $("#askSend").onclick=sendAsk;
  const t=$("#askTxt");if(ASK.draft)t.value=ASK.draft;t.oninput=()=>ASK.draft=t.value;
};
ACTS.amode=a=>{ASK.mode=a;render()};
ACTS.arm=a=>{ASK.imgs.splice(+a,1);render()};
ACTS.actx=()=>{ASK.ctx=null;render()};
ACTS.anew=()=>{ASK.msgs=[];ASK.imgs=[];ASK.lastImgs=[];ASK.draft="";render()};
ACTS.astop=()=>{if(ASK.abort)ASK.abort.abort()};
async function sendAsk(){
  if(!CAP.sample||ASK.busy)return;
  let q=($("#askTxt").value||"").trim();
  if(!q&&!ASK.imgs.length){toast("Bir fotoğraf ekleyin veya soru yazın");return}
  if(!q)q=ASK.mode==="teshis"?"Bu bitkide ne sorun var, ne yapmalıyım?":ASK.mode==="tanimla"?"Bu bitki nedir, nasıl yetiştirilir?":ASK.mode==="budama"?"Bunu nasıl budamalıyım?":ASK.mode==="dogal"?"Bu ot/böcek nedir, faydalı mı zararlı mı?":"Bu fotoğraf hakkında ne söyleyebilirsin?";
  const newImgs=ASK.imgs.splice(0);
  if(newImgs.length)ASK.lastImgs=newImgs;
  ASK.msgs.push({role:"user",content:q,imgs:newImgs.map(i=>i.url)});
  const a={role:"assistant",content:""};ASK.msgs.push(a);ASK.busy=true;ASK.draft="";render();
  setTimeout(()=>window.scrollTo(0,document.body.scrollHeight),50);
  const hist=ASK.msgs.slice(0,-1).map(m=>({role:m.role,content:m.content+(m.imgs&&m.imgs.length?`\n[${m.imgs.length} fotoğraf eklendi]`:"")}));
  hist[0].content=sysPrompt()+"\n\n---\nKullanıcının sorusu: "+hist[0].content;
  if(hist.length>1)hist[hist.length-1].content="(Takip sorusu. Fotoğraflar hâlâ ekli; önceki konuşmayı dikkate al, gerekirse yukarıdaki biçimi kullan.)\n"+hist[hist.length-1].content;
  const imgs=(ASK.lastImgs||[]).map(i=>i.blob);
  ASK.abort=new AbortController();
  try{
    const opts={signal:ASK.abort.signal,modelTier:imgs.length?"complex":"default",cache:false,onText:({text})=>{a.content=text;const b=document.querySelectorAll("#chat .msg.a .bb");const last=b[b.length-1];if(last)last.innerHTML=md(text)}};
    if(imgs.length&&CAP.imgOK)opts.images=imgs;
    const r=await CAP.sample(hist,opts);a.content=r.text||a.content;
    if(r.truncated)a.content+="\n\n_(Yanıt kısaltıldı.)_";
  }catch(e){
    if(e&&e.code==="not_granted"){a.content="Asistana erişim izni verilmedi. İzin verdikten sonra tekrar deneyebilirsiniz.";CAP.sample=null}
    else if(e&&e.code==="rate_limited")a.content="Şu an çok fazla istek var; lütfen bir dakika sonra tekrar deneyin.";
    else if(e&&e.name==="AbortError"||ASK.abort.signal.aborted)a.content=(a.content||"")+"\n\n_(Durduruldu.)_";
    else a.content=(e&&e.text)||"Bir sorun oluştu, lütfen tekrar deneyin.";
  }
  ASK.busy=false;ASK.abort=null;render();setTimeout(()=>{const m=document.querySelectorAll("#chat .msg.a");const l=m[m.length-1];if(l)l.scrollIntoView({block:"start",behavior:"smooth"})},60);
  if(ASK.ctx&&ASK.ctx.g&&a.content&&ASK.mode==="teshis"){ASK.lastAnswerFor=ASK.ctx.g.id}
}

/* ---------- BAHÇEM ---------- */
VIEWS.garden=()=>{
  const L=G.plants;
  return `
  <div class="hero" style="background:linear-gradient(140deg,#6a8a2a,#9bbf4a 60%,#f0c94a)"><div class="big">🌻</div><h2>Bahçem</h2><p>${L.length?L.length+" bitki takip ediliyor":"Bitkilerinizi ekleyin; sulama, gübre, budama ve fotoğraflarla gelişimini baştan sona takip edin."}</p><button class="btn" data-act="addP" style="background:#fff;color:var(--g8)">➕ Bitki ekle</button></div>
  ${G.note?`<div class="alert a"><span class="ic">☁️</span><div>${esc(G.note)}</div></div>`:""}
  ${G.mode==="local"&&!CAP.col?`<p class="xs mut">💾 Kayıtlar bu cihazın tarayıcısında saklanıyor.</p>`:`<p class="xs mut">☁️ Kayıtlar hesabınıza özel olarak saklanıyor.</p>`}
  ${L.map(g=>{const p=P(g.pid),w=nextWater(g),lp=[...(g.logs||[])].reverse().find(l=>l.img);const img=(lp&&lp.img)||g.photo;
    return `<button class="pl" data-go="gplant:${g.id}">${img?`<img src="${esc(img)}" alt="">`:(p?plantSVG(p):`<span style="width:62px;height:62px;font-size:34px;display:flex;align-items:center;justify-content:center;background:var(--g1);border-radius:13px">🌱</span>`)}<span class="t"><b>${esc(g.nick||g.name)}</b><span>${esc(g.name)}${g.cesit?" ("+esc(g.cesit)+")":""} · ${esc(g.place||"")} · ${daysSince(g.date)} gün</span>${w?`<span style="display:block;color:${w.due<=0?"var(--warn)":"var(--g7)"};font-weight:800">${w.due<=0?"💧 Sulama zamanı":"💧 "+w.due+" gün sonra sula"}</span>`:""}</span><span class="go">›</span></button>`}).join("")}
  ${!L.length?`<div class="card" style="text-align:center"><div style="font-size:48px">🪴</div><p><b>Henüz bitki eklemediniz.</b></p><p class="sm mut">Rehberden bir bitki seçip "Bahçeme ekle"ye dokunabilir veya yukarıdaki düğmeyi kullanabilirsiniz.</p></div>`:""}`;
};
ACTS.addP=()=>openAddPlant();
function openAddPlant(pid,cesit){
  modal("➕ Bahçeme bitki ekle",`
   <div class="fld"><label>Bitki</label><select id="apP">${Object.keys(KAT).map(k=>`<optgroup label="${KAT[k].n}">${PLANTS.filter(p=>p.c===k).map(p=>`<option value="${p.id}" ${p.id===pid?"selected":""}>${p.e} ${esc(p.n)}</option>`).join("")}</optgroup>`).join("")}<option value="">🌱 Diğer (listede yok)</option></select></div>
   <div class="fld hidden" id="apOW"><label>Bitki adı</label><input id="apO" placeholder="Örn: Kivi"></div>
   <div class="fld" id="apVW"><label>Çeşit (isteğe bağlı)</label><select id="apV"></select></div>
   <div class="fld"><label>Takma ad (isteğe bağlı)</label><input id="apN" placeholder="Örn: Balkon domatesi, Dedemin elması"></div>
   <div class="grid2"><div class="fld"><label>Yer</label><select id="apL"><option>Bahçe</option><option>Saksı (dış mekân)</option><option>Saksı (iç mekân)</option><option>Sera</option><option>Balkon</option></select></div>
   <div class="fld"><label>Ekim/dikim tarihi</label><input type="date" id="apD" value="${today()}"></div></div>
   <div class="fld"><label>İlk fotoğraf (isteğe bağlı)</label><input type="file" id="apF" accept="image/*"></div>
   <button class="btn full" id="apS">Kaydet</button>`,(w,close)=>{
    const sel=w.querySelector("#apP");const fillV=()=>{const V=VARS[sel.value]||[];w.querySelector("#apVW").classList.toggle("hidden",!V.length);w.querySelector("#apV").innerHTML=`<option value="">Bilmiyorum / belirtmeyeceğim</option>`+V.map(v=>`<option ${v.n===cesit?"selected":""}>${esc(v.n)}</option>`).join("")};fillV();
    sel.onchange=()=>{w.querySelector("#apOW").classList.toggle("hidden",!!sel.value);fillV()};
    w.querySelector("#apS").onclick=async()=>{
      const b=w.querySelector("#apS");b.disabled=true;b.textContent="Kaydediliyor…";
      const id="p"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);const pv=sel.value,pp=P(pv);
      const g={kind:"plant",id,pid:pv,name:pp?pp.n:(w.querySelector("#apO").value.trim()||"Bitkim"),nick:w.querySelector("#apN").value.trim(),cesit:w.querySelector("#apV").value||"",place:w.querySelector("#apL").value,date:w.querySelector("#apD").value||today(),created:Date.now(),logs:[]};
      const W=typeof addWarnings==="function"?addWarnings(g):[];
      if(W.length&&!b.dataset.ok){b.disabled=false;b.textContent="Kaydet";warnThen(W,()=>{b.dataset.ok="1";b.click()});return}
      const f=w.querySelector("#apF").files[0];
      if(f){try{const u=await storePhoto(f);g.photo=u;g.logs.push({t:"foto",d:new Date().toISOString(),txt:"İlk fotoğraf",img:u})}catch(e){}}
      g.logs.push({t:"not",d:new Date().toISOString(),txt:"Bahçeye eklendi"});
      savePlant(g);close();toast("Bahçenize eklendi 🌱");NAV.tab="garden";NAV.stack=[{v:"gplant",a:id}];document.querySelectorAll("#nav button").forEach(x=>x.classList.toggle("on",x.dataset.tab==="garden"));render();window.scrollTo(0,0);
    }});
}
VIEWS.gplant=id=>{
  const g=G.plants.find(x=>x.id===id);if(!g)return `<div class="card">Bitki bulunamadı.</div>`;
  const p=P(g.pid),w=nextWater(g),age=daysSince(g.date);
  const photos=(g.logs||[]).filter(l=>l.img);
  const m=p&&p.sure.match(/(\d+)\D+(\d+)?/);const tot=m?(+m[1]+(+m[2]||+m[1]))/2:0;
  const tree=p&&TREES.includes(p.sh);
  const stage=typeof stageCard==="function"?stageCard(g)+scoreChart(g):"";
  return `
  <div class="ph">${g.photo||photos.length?`<img src="${esc((photos[photos.length-1]||{}).img||g.photo)}" style="width:100%;display:block;max-height:340px;object-fit:cover" alt="">`:(p?plantSVG(p):"")}</div>
  <div class="row wrap" style="margin-top:8px"><span class="tag">${esc(g.name)}</span>${g.cesit?`<span class="tag b">🧬 ${esc(g.cesit)}</span>`:""}<span class="tag b">${esc(g.place)}</span><span class="tag a">📅 ${fmtD(g.date)} · ${age} gün</span></div>
  ${w?`<div class="alert ${w.due<=0?"r":"b"}"><span class="ic">💧</span><div>${w.due<=0?"<b>Sulama zamanı.</b> ":"Sonraki sulama ~"+w.due+" gün sonra. "}Bu mevsimde yaklaşık her ${w.wd} günde bir. Önce parmak testi yapın.</div></div>`:""}
  ${stage}
  <h3>Hızlı kayıt</h3>
  <div class="grid3">${Object.entries(LOGT).map(([k,v])=>`<button class="tile" style="min-height:auto;align-items:center;text-align:center" data-act="glog" data-arg="${k}"><span class="e" style="font-size:24px">${v[0]}</span><b style="font-size:13px">${v[1]}</b></button>`).join("")}</div>
  <div class="row" style="margin-top:12px"><button class="btn" style="flex:1" data-act="gask">📷 Çiftçi Dostu'na sor</button>${CAP.sample?`<button class="btn ghost" data-act="gcheck">🩺 Haftalık kontrol</button>`:""}${photos.length>=2&&CAP.sample?`<button class="btn ghost" data-act="gcmp">📊 Karşılaştır</button>`:""}${p?`<button class="btn ghost" data-go="plant:${p.id}">📚 Rehber</button>`:""}</div>
  ${photos.length?`<h2>📸 Fotoğraflarla gelişim</h2><div class="gal">${photos.map(l=>`<figure><img src="${esc(l.img)}" alt=""><figcaption>${daysSince(g.date)-daysSince(l.d)}. gün</figcaption></figure>`).join("")}</div>`:`<div class="alert g"><span class="ic">📸</span><div>Her hafta bir fotoğraf ekleyin; tohumdan hasada tüm gelişimi resimlerle izleyin.</div></div>`}
  <h2>🗒️ Günlük</h2>
  <div class="tl">${[...(g.logs||[])].reverse().map((l,i)=>`<div class="it"><b>${LOGT[l.t][0]} ${LOGT[l.t][1]}</b> <span class="xs mut">${fmtD(l.d)}</span>${l.txt?`<div class="sm">${esc(l.txt)}</div>`:""}${l.img?`<img src="${esc(l.img)}" alt="">`:""}</div>`).join("")}</div>
  <button class="btn ghost full" data-act="gdel" style="color:var(--warn);margin-top:10px">🗑️ Bu bitkiyi bahçemden sil</button>`;
};
ACTS.glog=t=>{
  const id=curView().a,g=G.plants.find(x=>x.id===id);if(!g)return;
  if(t==="su"){g.logs=g.logs||[];g.logs.push({t:"su",d:new Date().toISOString()});savePlant(g);toast("💧 Sulama kaydedildi");render();return}
  const ph={gubre:"Örn: Yanmış gübre, 1 avuç",budama:"Örn: Su sürgünlerini aldım",ilac:"Ürün/etken madde ve bekleme süresi",foto:"Kısa not (isteğe bağlı)",not:"Gözlemleriniz…",hasat:"Örn: 2 kg domates",sorun:"Ne gördünüz?"}[t];
  modal(LOGT[t][0]+" "+LOGT[t][1],`
   ${t==="hasat"?`<div class="grid2"><div class="fld"><label>Miktar (kg)</label><input id="lgKg" type="number" step="0.1" inputmode="decimal"></div><div class="fld"><label>Piyasa fiyatı (₺/kg, isteğe bağlı)</label><input id="lgPr" type="number" step="0.5" inputmode="decimal"></div></div>`:""}
   <div class="fld"><label>Not</label><textarea id="lgT" placeholder="${ph}"></textarea>${micBtn("lgT")}</div>
   <div class="fld"><label>Fotoğraf ${t==="foto"?"":"(isteğe bağlı)"}</label><input type="file" id="lgF" accept="image/*"></div>
   <div class="fld"><label>Tarih</label><input type="date" id="lgD" value="${today()}"></div>
   ${t==="ilac"?`<div class="alert a"><span class="ic">⏳</span><div>Etiketteki hasat öncesi bekleme süresini nota yazın; o süre dolmadan hasat etmeyin.</div></div>`:""}
   <button class="btn full" id="lgS">Kaydet</button>`,(w,close)=>{
    w.querySelector("#lgS").onclick=async()=>{const b=w.querySelector("#lgS");b.disabled=true;b.textContent="Kaydediliyor…";
      const f=w.querySelector("#lgF").files[0];if(t==="foto"&&!f){toast("Fotoğraf seçin");b.disabled=false;b.textContent="Kaydet";return}
      const d=w.querySelector("#lgD").value;const L={t,d:d&&d!==today()?new Date(d+"T12:00:00").toISOString():new Date().toISOString(),txt:w.querySelector("#lgT").value.trim()};
      if(f){try{L.img=await storePhoto(f)}catch(e){toast("Fotoğraf kaydedilemedi")}}
      if(t==="hasat"){const kg=parseFloat(w.querySelector("#lgKg").value),pr=parseFloat(w.querySelector("#lgPr").value);if(kg>0){L.txt=(kg+" kg "+(L.txt||"")).trim();ledgerAdd({t:"hasat",d:L.d.slice(0,10),pid:g.pid,name:g.nick||g.name,kg,price:pr>0?pr:null,note:"Bahçem günlüğünden"})}}
      g.logs=g.logs||[];g.logs.push(L);g.logs.sort((a,b)=>a.d<b.d?-1:1);if(g.logs.length>200)g.logs=g.logs.slice(-200);
      savePlant(g);close();toast("Kaydedildi");render();
      if(t==="sorun"&&L.img)setTimeout(()=>confirmBox("Bu sorunun fotoğrafını Çiftçi Dostu'na sormak ister misiniz?","Evet, sor",()=>ACTS.gask()),300);
    }});
};
ACTS.gask=async()=>{
  const id=curView().a,g=G.plants.find(x=>x.id===id);if(!g)return;
  ASK.ctx={pid:g.pid,name:(g.nick?g.nick+" ("+g.name+")":g.name)+(g.cesit?", çeşit: "+g.cesit:""),g};ASK.mode="teshis";ASK.msgs=[];ASK.imgs=[];
  const lp=[...(g.logs||[])].reverse().find(l=>l.img);const src=(lp&&lp.img)||g.photo;
  if(src){try{const r=await fetch(src);const bl=await r.blob();ASK.imgs=[{blob:bl,url:src}]}catch(e){}}
  setTab("ask");
};
ACTS.gdel=()=>{const id=curView().a;confirmBox("Bu bitki ve tüm günlük kayıtları silinecek. Bu işlem geri alınamaz.","Sil",()=>{deletePlant(id);back();toast("Silindi")})};

