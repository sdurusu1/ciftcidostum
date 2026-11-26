/* ===================== PLATFORM (yalnızca web uygulaması / PWA sürümü) =====================
   Claude ortamındaki window.claude.use(...) yeteneklerini Supabase ve tarayıcı API'leriyle sağlar:
   sample → /functions/v1/ai · db → user_data tablosu (çevrimdışı kuyruklu) · assets → Storage
   dictation → Web Speech API · tts → speechSynthesis · downloads → paylaş/indir                      */
(function(){
const C=window.CD_CFG||{},APP=C.APP_ID||"ciftci";
if(C.SUPABASE_URL)C.SUPABASE_URL=String(C.SUPABASE_URL).trim().replace(/\/(rest|auth|storage|functions)\/v1.*$/i,"").replace(/\/+$/,"");if(C.SUPABASE_ANON_KEY)C.SUPABASE_ANON_KEY=String(C.SUPABASE_ANON_KEY).trim();
const BASE=new URL(".",location.href).href;
const P=window.PLATFORM={app:APP,cfg:C,acc:null,sb:null,user:null};
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
P.isIOS=isIOS;P.isStandalone=()=>window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const ld=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* ---------- Giriş ekranı ---------- */
const GATE_CSS=`#gate{position:fixed;inset:0;z-index:100;background:linear-gradient(160deg,#1f5130,#3a8a52 55%,#a9d8a8);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto}
#gate .box{background:#fff;border-radius:22px;max-width:400px;width:100%;padding:22px;box-shadow:0 10px 40px rgba(0,0,0,.25)}
#gate h1{margin:0 0 4px;font-size:24px;font-weight:900;color:#1f5130}#gate .seg{margin:14px 0}
#gate input{width:100%;padding:13px;border:1.5px solid #dfe8dc;border-radius:13px;margin:5px 0;font-size:16px}
#gate .msg{font-size:14px;margin-top:10px;padding:10px;border-radius:12px;display:none}#gate .msg.on{display:block}
#gate .msg.e{background:#fdecea;color:#7c2316}#gate .msg.ok{background:#eef7ec;color:#173d22}
#gate a{color:#2a6a3f;font-weight:800;cursor:pointer}`;
let gateMode="in";
function gateHTML(){
  return `<div class="box"><div style="font-size:46px">🌱</div><h1>Çiftçi Dostum</h1><div class="sm mut">Bahçenizin akıllı yardımcısı</div>
  ${gateMode==="newpw"?`<h3>Yeni şifre belirleyin</h3><input id="gP" type="password" placeholder="Yeni şifre (en az 8 karakter)" autocomplete="new-password"><button class="btn full" id="gGo" style="margin-top:8px">Şifreyi kaydet</button>`:
  `<div class="seg"><button class="${gateMode==="in"?"on":""}" data-g="in">Giriş</button><button class="${gateMode==="up"?"on":""}" data-g="up">Kayıt ol</button></div>
  ${gateMode==="up"?`<input id="gN" placeholder="Adınız soyadınız" autocomplete="name">`:""}
  <input id="gE" type="email" placeholder="E-posta" autocomplete="email" inputmode="email">
  ${gateMode!=="forgot"?`<input id="gP" type="password" placeholder="Şifre${gateMode==="up"?" (en az 8 karakter)":""}" autocomplete="${gateMode==="up"?"new-password":"current-password"}">`:""}
  <button class="btn full" id="gGo" style="margin-top:8px">${gateMode==="in"?"Giriş yap":gateMode==="up"?"Hesap oluştur":"Sıfırlama bağlantısı gönder"}</button>
  <p class="xs" style="text-align:center;margin-top:10px">${gateMode==="forgot"?`<a data-g="in">← Girişe dön</a>`:`<a data-g="forgot">Şifremi unuttum</a>`}</p>`}
  <div class="msg" id="gM"></div>
  ${isIOS&&!P.isStandalone()?`<div class="alert b" style="margin-top:12px"><span class="ic">📲</span><div class="xs"><b>iPhone'a uygulama olarak ekleyin:</b> Safari'de alttaki <b>Paylaş</b> (□↑) düğmesine, sonra <b>Ana Ekrana Ekle</b>'ye dokunun. Ana ekrandaki simgeden açıp orada giriş yapın.</div></div>`:""}</div>`;
}
function gateMsg(t,ok){const m=document.getElementById("gM");if(!m)return;m.className="msg on "+(ok?"ok":"e");m.textContent=t}
function trErr(e){const m=String(e&&e.message||e||"");
  if(/Invalid login/i.test(m))return "E-posta veya şifre hatalı.";if(/Email not confirmed/i.test(m))return "E-posta adresiniz henüz onaylanmadı. Gelen kutunuzdaki bağlantıya tıklayın, sonra buradan giriş yapın.";
  if(/already registered|already been registered/i.test(m))return "Bu e-posta ile zaten bir hesap var. Giriş yapın.";if(/Password should be/i.test(m))return "Şifre en az 8 karakter olmalı.";
  if(/rate limit|too many/i.test(m))return "Çok fazla deneme yapıldı; birkaç dakika sonra tekrar deneyin.";if(/Invalid path/i.test(m))return "Supabase adresi hatalı: config.js içindeki SUPABASE_URL yalnızca https://xxxx.supabase.co olmalı.";if(/Invalid API key|No API key/i.test(m))return "Supabase anahtarı hatalı: config.js içindeki SUPABASE_ANON_KEY değerini kontrol edin.";if(/fetch|network/i.test(m))return "İnternet bağlantısı yok gibi görünüyor.";return m||"Bir hata oluştu."}
function showGate(){let g=document.getElementById("gate");if(!g){const st=document.createElement("style");st.textContent=GATE_CSS;document.head.appendChild(st);g=document.createElement("div");g.id="gate";document.body.appendChild(g)}
  g.innerHTML=gateHTML();
  g.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{gateMode=b.dataset.g;showGate()});
  const go=g.querySelector("#gGo");g.querySelectorAll("input").forEach(i=>i.onkeydown=e=>{if(e.key==="Enter")go.click()});
  go.onclick=async()=>{const v=id=>{const x=g.querySelector(id);return x?x.value.trim():""};go.disabled=true;
    try{
      if(gateMode==="in"){const {error}=await P.sb.auth.signInWithPassword({email:v("#gE"),password:v("#gP")});if(error)throw error}
      else if(gateMode==="up"){if(v("#gP").length<8)throw new Error("Password should be at least 8");if(!v("#gN"))throw new Error("Adınızı yazın.");
        const {data,error}=await P.sb.auth.signUp({email:v("#gE"),password:v("#gP"),options:{data:{full_name:v("#gN")},emailRedirectTo:BASE}});if(error)throw error;
        if(!data.session){gateMode="in";showGate();gateMsg("Hesabınız oluşturuldu. E-postanıza gelen onay bağlantısına tıklayın, ardından buradan giriş yapın.",true)}}
      else if(gateMode==="forgot"){const {error}=await P.sb.auth.resetPasswordForEmail(v("#gE"),{redirectTo:BASE});if(error)throw error;gateMsg("Şifre sıfırlama bağlantısı e-postanıza gönderildi.",true)}
      else if(gateMode==="newpw"){if(v("#gP").length<8)throw new Error("Password should be at least 8");const {error}=await P.sb.auth.updateUser({password:v("#gP")});if(error)throw error;gateMode="in";hideGate();start()}
    }catch(e){gateMsg(trErr(e))}go.disabled=false};
}
function hideGate(){const g=document.getElementById("gate");if(g)g.remove()}

/* ---------- Yapay zekâ ---------- */
async function b64(blob){const u=new Uint8Array(await blob.arrayBuffer());let s="";for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
async function token(){const {data}=await P.sb.auth.getSession();return data&&data.session?data.session.access_token:""}
const sample=async(input,opts)=>{opts=opts||{};
  const messages=typeof input==="string"?[{role:"user",content:input}]:input.map(m=>({role:m.role,content:String(m.content||"")}));
  const images=[];for(const b of (opts.images||[]))images.push({data:await b64(b),type:b.type||"image/jpeg"});
  const stream=typeof opts.onText==="function";
  const r=await fetch(C.SUPABASE_URL+"/functions/v1/ai",{method:"POST",signal:opts.signal,headers:{"content-type":"application/json",apikey:C.SUPABASE_ANON_KEY,Authorization:"Bearer "+await token()},body:JSON.stringify({app:APP,messages,images,stream,tier:opts.modelTier==="complex"?"complex":"default",kind:curKind()})});
  if(!r.ok){let j={};try{j=await r.json()}catch(e){}const e=new Error(j.message||"Hata");e.code=j.error==="rate_limited"?"rate_limited":j.error||"error";e.text=j.message||"Yapay zekâ yanıt veremedi.";refreshAccess();throw e}
  let text="",trunc=false;
  if(!stream){const j=await r.json();text=j.text||"";trunc=!!j.truncated}
  else{const rd=r.body.getReader(),dec=new TextDecoder();let buf="";
    for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;
      while((i=buf.indexOf("\n"))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!line.startsWith("data:"))continue;let j;try{j=JSON.parse(line.slice(5))}catch(e){continue}
        if(j.type==="content_block_delta"&&j.delta&&j.delta.type==="text_delta"){text+=j.delta.text;try{opts.onText({text,delta:j.delta.text})}catch(e){}}
        else if(j.type==="message_delta"&&j.delta&&j.delta.stop_reason==="max_tokens")trunc=true;
        else if(j.type==="error"){const e=new Error("stream");e.code="rate_limited";e.text="Yapay zekâ yanıtı yarıda kesildi; tekrar deneyin.";throw e}}}}
  setTimeout(refreshAccess,800);return {text,truncated:trunc};
};
sample.limits=async()=>({images:true});
function curKind(){try{return (typeof curView==="function"&&curView().v)||""}catch(e){return ""}}

/* ---------- Veri: user_data + çevrimdışı kuyruk ---------- */
let UID=null,mirror={},outbox=[],started=false;const L={col:[],doc:{}};
const mk=()=>"cd_mirror_"+UID,ok=()=>"cd_outbox_"+UID;
const snapCol=fc=>({docs:Object.keys(mirror).filter(k=>k.startsWith("doc:")).map(k=>({id:k.slice(4),exists:true,data:()=>mirror[k]})),metadata:{fromCache:fc}});
const snapDoc=k=>({id:k,exists:k in mirror,data:()=>mirror[k],metadata:{}});
function emit(fc){L.col.forEach(f=>{try{f(snapCol(fc))}catch(e){console.error(e)}});Object.keys(L.doc).forEach(k=>L.doc[k].forEach(f=>{try{f(snapDoc(k))}catch(e){console.error(e)}}))}
function persist(){sv(mk(),mirror);sv(ok(),outbox)}
async function pull(){const {data,error}=await P.sb.from("user_data").select("key,value").eq("app_id",APP);if(error)throw error;
  const pend=new Set(outbox.map(o=>o.key)),next={};data.forEach(r=>{next[r.key]=r.value});pend.forEach(k=>{if(k in mirror)next[k]=mirror[k];else delete next[k]});mirror=next;persist();emit(false)}
let flushing=false,retryT=null;
async function flush(){if(flushing||!outbox.length)return;flushing=true;
  try{while(outbox.length){const op=outbox[0];
    const q=op.del?P.sb.from("user_data").delete().eq("app_id",APP).eq("key",op.key):P.sb.from("user_data").upsert({user_id:UID,app_id:APP,key:op.key,value:op.value,updated_at:new Date().toISOString()});
    const {error}=await q;
    if(error){if(!navigator.onLine||/fetch|network|Failed/i.test(error.message||"")){clearTimeout(retryT);retryT=setTimeout(flush,15000);break}
      console.error("Kayıt hatası",error);outbox.shift();if(window.toast)toast("Bir kayıt sunucuya yazılamadı.")}
    else outbox.shift();persist()}}finally{flushing=false}}
function write(k,v,del){if(del)delete mirror[k];else mirror[k]=v;outbox=outbox.filter(o=>o.key!==k);outbox.push(del?{key:k,del:true}:{key:k,value:v});persist();emit(true);return flush()}
function startSync(){if(started)return;started=true;
  pull().catch(()=>{});
  try{P.sb.channel("ud-"+UID).on("postgres_changes",{event:"*",schema:"public",table:"user_data",filter:"user_id=eq."+UID},pl=>{
    const r=pl.eventType==="DELETE"?pl.old:pl.new;if(!r||!r.key||(r.app_id&&r.app_id!==APP)||outbox.some(o=>o.key===r.key))return;
    if(pl.eventType==="DELETE")delete mirror[r.key];else mirror[r.key]=r.value;persist();emit(false)}).subscribe()}catch(e){}
  window.addEventListener("online",()=>{flush();pull().catch(()=>{})});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){flush();pull().catch(()=>{});refreshAccess()}});
}
const keyOf=p=>p==="shared/location"?"location":p==="shared/bulletin"?"bulletin":p.replace(/\//g,":");
function docApi(k){return {set:v=>write(k,JSON.parse(JSON.stringify(v))),delete:()=>write(k,null,true),get:async()=>snapDoc(k),
  onSnapshot(cb){(L.doc[k]=L.doc[k]||[]).push(cb);cb(snapDoc(k));startSync();return ()=>{L.doc[k]=L.doc[k].filter(f=>f!==cb)}}}}
const db={collection(){return {onSnapshot(cb){L.col.push(cb);cb(snapCol(true));startSync();return ()=>{L.col=L.col.filter(f=>f!==cb)}},doc:id=>docApi("doc:"+id)}},doc:p=>docApi(keyOf(p))};

/* ---------- Fotoğraflar ---------- */
const assets={async upload(blob){const ext=((blob.type||"image/jpeg").split("/")[1]||"jpg").replace("jpeg","jpg");
  const path=UID+"/"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+"."+ext;
  const {error}=await P.sb.storage.from("photos").upload(path,blob,{contentType:blob.type||"image/jpeg"});if(error)throw error;
  const {data,error:e2}=await P.sb.storage.from("photos").createSignedUrl(path,60*60*24*365*10);if(e2)throw e2;return {url:data.signedUrl,path}}};

/* ---------- Ses ---------- */
function dictation(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;let rec=null;const F=[],S=[];
  return {onFinal:f=>F.push(f),onState:f=>S.push(f),
    start:()=>new Promise((res,rej)=>{try{rec=new SR();rec.lang="tr-TR";rec.interimResults=false;rec.continuous=!isIOS;
      rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)F.forEach(f=>f({text:e.results[i][0].transcript}))};
      rec.onstart=()=>{S.forEach(f=>f({state:"listening"}));res()};rec.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed"){const x=new Error("mic");x.code="not_granted";rej(x)}};
      rec.onend=()=>S.forEach(f=>f({state:"idle"}));rec.start()}catch(e){rej(e)}}),
    stop:()=>{try{rec&&rec.stop()}catch(e){}return Promise.resolve()}}}
function tts(){if(!window.speechSynthesis)return null;
  return {speak:(t)=>new Promise(res=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="tr-TR";const v=speechSynthesis.getVoices().find(v=>/^tr/i.test(v.lang));if(v)u.voice=v;u.onend=u.onerror=()=>res();speechSynthesis.speak(u)}),stop:()=>speechSynthesis.cancel()}}
const downloads={async save({filename,data}){const type=/\.ics$/.test(filename)?"text/calendar":/\.json$/.test(filename)?"application/json":"application/octet-stream";
  const f=new File([data],filename,{type});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:filename});return}catch(e){if(e.name==="AbortError")return}}
  const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}};

window.claude={use:async n=>({sample,db,assets,downloads,user:{id:async()=>UID},dictation:dictation(),tts:tts()})[n]||null};

/* ---------- Hesap, abonelik, ödeme ---------- */
async function refreshAccess(){try{const {data,error}=await P.sb.rpc("my_access",{p_app:APP});if(!error&&data){const was=JSON.stringify(P.acc&&[P.acc.tier,P.acc.features,P.acc.active]);P.acc=data;sv("cd_acc_"+UID,data);try{applyGate()}catch(e){}
    const chg=was!==JSON.stringify([data.tier,data.features,data.active]);if(window.render&&typeof curView==="function"&&(chg||["hesabim","home"].includes(curView().v))&&!document.activeElement.matches("input,textarea,select"))render()}}catch(e){}}
P.refreshAccess=refreshAccess;
P.plans=async()=>{const {data}=await P.sb.from("plans").select("*").eq("active",true).eq("public",true).order("sort");return (data||[]).filter(p=>(!p.app_id||p.app_id===APP)&&+p.price_try>0)};
P.settings=async()=>{const {data}=await P.sb.from("settings").select("key,value");const o={};(data||[]).forEach(r=>o[r.key]=r.value);return o};
P.createPayment=async plan=>{const {data,error}=await P.sb.rpc("create_payment",{p_plan:plan});if(error)throw error;return data};
P.myPayments=async()=>{const {data}=await P.sb.from("payments").select("*,plans(name,period_days)").order("created_at",{ascending:false}).limit(20);return data||[]};
P.submitNotice=async(id,sender,date,file,note)=>{let path="";
  if(file){const ext=(file.name.split(".").pop()||"jpg").toLowerCase().slice(0,5);path=UID+"/"+id+"."+ext;const {error}=await P.sb.storage.from("receipts").upload(path,file,{upsert:true,contentType:file.type||"image/jpeg"});if(error)throw error}
  const {data,error}=await P.sb.rpc("submit_payment_notice",{p_id:id,p_sender:sender,p_date:date||null,p_receipt:path,p_note:note||""});if(error)throw error;
  P.sb.functions.invoke("notify",{body:{type:"payment",id}}).catch(()=>{});refreshAccess();return data};
P.cancelPayment=async id=>{await P.sb.rpc("cancel_my_payment",{p_id:id});refreshAccess()};
P.updateName=async n=>{await P.sb.from("profiles").update({full_name:n}).eq("id",UID);refreshAccess()};
P.signOut=async()=>{try{await P.sb.auth.signOut()}catch(e){}location.reload()};
P.exportData=()=>JSON.stringify({app:APP,exported:new Date().toISOString(),data:mirror},null,1);

/* ---------- Bildirimler ---------- */
const urlB64=s=>{const p="=".repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from([...b].map(c=>c.charCodeAt(0)))};
P.push={
  supported:()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window&&!!C.VAPID_PUBLIC_KEY,
  async state(){if(!P.push.supported())return isIOS&&!P.isStandalone()?"install":"unsupported";if(Notification.permission==="denied")return "denied";
    const reg=await navigator.serviceWorker.ready;const s=await reg.pushManager.getSubscription();return s?"on":"off"},
  async enable(){const perm=await Notification.requestPermission();if(perm!=="granted")throw new Error("İzin verilmedi");
    const reg=await navigator.serviceWorker.ready;let s=await reg.pushManager.getSubscription();
    if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64(C.VAPID_PUBLIC_KEY)});
    const j=s.toJSON();const {error}=await P.sb.from("push_subs").upsert({endpoint:j.endpoint,user_id:UID,app_id:APP,keys:j.keys});if(error)throw error},
  async disable(){const reg=await navigator.serviceWorker.ready;const s=await reg.pushManager.getSubscription();if(s){await P.sb.from("push_subs").delete().eq("endpoint",s.endpoint);await s.unsubscribe()}},
  test:()=>P.sb.functions.invoke("notify",{body:{type:"test"}}),
};

/* ---------- Açılış ---------- */
let booted=false;
function start(){if(booted)return;booted=true;hideGate();
  if(!document.getElementById("accBtn")){const b=document.createElement("button");b.id="accBtn";b.className="reg";b.setAttribute("aria-label","Hesabım");b.textContent="👤";b.style.marginLeft="6px";b.style.padding="6px 10px";b.onclick=()=>{if(curView().v!=="hesabim")go("hesabim")};const r=document.getElementById("regBtn");r.parentNode.insertBefore(b,r.nextSibling)}
  P.acc=ld("cd_acc_"+UID,null);mirror=ld(mk(),{});outbox=ld(ok(),[]);
  render();initCaps().then(()=>{try{applyGate()}catch(e){}render()});refreshAccess();P.sb.rpc("touch").then(()=>{},()=>{});
  const v=new URLSearchParams(location.search).get("v");if(v&&VIEWS[v]){history.replaceState(null,"",location.pathname);if(["guide","cal","ask","garden","home"].includes(v))setTab(v);else go(v)}
}
P.boot=async function(){
  if(!C.SUPABASE_URL||!C.SUPABASE_ANON_KEY||!window.supabase){document.getElementById("main").innerHTML=`<div class="alert r" style="margin:20px"><span class="ic">⚙️</span><div><b>Kurulum tamamlanmamış.</b> config.js dosyasına Supabase adresini ve anahtarını yazın${window.supabase?"":" (veya internet bağlantısını kontrol edin)"}.</div></div>`;return}
  P.sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  if("serviceWorker" in navigator){const hadCtl=!!navigator.serviceWorker.controller;let rl=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(hadCtl&&!rl){rl=true;location.reload()}});
  navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(reg=>{try{reg.update()}catch(e){}document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")try{reg.update()}catch(e){}});reg.addEventListener("updatefound",()=>{const n=reg.installing;n&&n.addEventListener("statechange",()=>{if(n.state==="installed"&&navigator.serviceWorker.controller&&window.toast)toast("Yeni sürüm yükleniyor…")})})}).catch(()=>{})};
  P.sb.auth.onAuthStateChange((ev,s)=>{
    if(ev==="PASSWORD_RECOVERY"){gateMode="newpw";showGate();return}
    if(s&&s.user&&!booted&&gateMode!=="newpw"){UID=s.user.id;P.user=s.user;start()}
    if(ev==="SIGNED_OUT"&&booted)location.reload();
  });
  const {data}=await P.sb.auth.getSession();
  if(data&&data.session&&gateMode!=="newpw"){UID=data.session.user.id;P.user=data.session.user;start()}
  else if(!booted){
    // çevrimdışı ve daha önce giriş yapılmışsa yerel kopyayla aç
    const last=ld("cd_last_uid",null);if(!navigator.onLine&&last){UID=last;start();return}
    showGate()}
};
const _start=start;start=function(){if(UID)sv("cd_last_uid",UID);_start()};
})();
