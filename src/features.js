/* ===================== KULLANICI BELGELERİ (bulut / cihaz) ===================== */
const UD={};
const UD_KEYS=["plan","ledger","seeds","soil","aiplan"];
function udGet(k,def){if(UD[k]!==undefined)return UD[k];const v=LS.get("cd_ud_"+k,undefined);return v===undefined?def:v}
const udTimers={};
function udSet(k,v){UD[k]=v;LS.set("cd_ud_"+k,v);
  if(CAP.col&&G.mode==="db"){clearTimeout(udTimers[k]);udTimers[k]=setTimeout(()=>queueWrite({id:k,kind:"ud",v}),700)}}
function udMigrate(){UD_KEYS.forEach(k=>{if(UD[k]===undefined){const v=LS.get("cd_ud_"+k,undefined);if(v!==undefined)queueWrite({id:k,kind:"ud",v})}})}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const SAYS={};let sayN=0;
function ttsBtn(text){if(!CAP.tts||!text)return "";const k="s"+(++sayN);SAYS[k]=text;return `<div style="margin-top:8px"><button class="btn sm ghost" data-act="say" data-arg="${k}" type="button">🔊 Sesli dinle</button></div>`}
const plainText=t=>String(t).replace(/[#*_`>|]/g,"").replace(/\n{2,}/g,"\n").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,"").trim();
ACTS.say=async(k,b)=>{if(!CAP.tts)return;const t=plainText(SAYS[k]||"").slice(0,2000);
  if(b.dataset.on){CAP.tts.stop();b.dataset.on="";b.textContent="🔊 Sesli dinle";return}
  b.dataset.on="1";b.textContent="⏹️ Durdur";
  try{await CAP.tts.speak(t,{language:"tr"})}catch(e){if(e&&e.code==="not_granted")toast("Sesli okuma kapalı");else if(e&&e.code==="busy")toast("Önce dikteyi durdurun");else if(e&&e.code==="rate_limited")toast("Biraz sonra tekrar deneyin")}
  b.dataset.on="";b.textContent="🔊 Sesli dinle"};
const MIC={target:null,btn:null,on:false,init:false};
function micBtn(id){return CAP.dict?`<button class="btn sm ghost" data-act="mic" data-arg="${id}" type="button" style="margin-top:6px">🎤 Konuşarak yaz</button>`:""}
function micInit(){if(MIC.init||!CAP.dict)return;MIC.init=true;
  CAP.dict.onFinal(({text})=>{const t=MIC.target&&document.getElementById(MIC.target);if(t){t.value=(t.value?t.value.trimEnd()+" ":"")+text;t.dispatchEvent(new Event("input"))}});
  CAP.dict.onState(({state})=>{MIC.on=state==="listening";const ub=document.querySelector('[data-act="usMic"]');if(ub)ub.textContent=MIC.on?"⏹️ Dinliyorum… bitince dokunun":"🎤 Basın ve konuşun";if(!MIC.on&&MIC.after){const f=MIC.after;MIC.after=null;setTimeout(f,400)}document.querySelectorAll('[data-act="mic"]').forEach(b=>b.textContent=MIC.on&&b.dataset.arg===MIC.target?"⏹️ Dinliyorum… (bitirmek için dokunun)":"🎤 Konuşarak yaz")})}
ACTS.mic=(id)=>{const d=CAP.dict;if(!d)return;micInit();
  if(MIC.on){d.stop().catch(()=>{});return}
  MIC.target=id;MIC.after=null;d.start().catch(e=>{if(e&&e.code==="not_granted")toast("Mikrofon izni verilmedi; yazarak devam edebilirsiniz.")})};

/* ===================== PAYLAŞILAN KONUM & BÜLTEN ===================== */
let BUL=null;
function pushSharedLoc(){if(!CAP.db||!LOC.set)return;const c=climate();
  CAP.db.doc("shared/location").set({lat:LOC.coords?LOC.coords[0]:c.il.lat,lon:LOC.coords?LOC.coords[1]:c.il.lon,il:c.il.n,plaka:c.il.pl,ilce:LOC.ilce||"",koy:LOC.koy||"",alt:c.alt,coords:LOC.coords||null,mikro:LOC.mikro||[],lastFrost:doy2date(c.lastF),firstFrost:c.firstF>=380?"nadir":doy2date(c.firstF),updated:new Date().toISOString()}).catch(()=>{})}
function startBulletin(){if(!CAP.db)return;
  try{CAP.db.doc("shared/bulletin").onSnapshot(s=>{BUL=s.exists?JSON.parse(JSON.stringify(s.data())):null;if(["home","bulten"].includes(curView().v))render()},()=>{})}catch(e){}
  if(LOC.set)pushSharedLoc();}
const bulAge=()=>BUL&&BUL.updated?Math.floor((Date.now()-new Date(BUL.updated).getTime())/864e5):999;
function bulletinCard(){
  if(BUL&&bulAge()<9){const fr=(BUL.frost||[]);const d=(BUL.days||[]).slice(0,5);const hot=d.filter(x=>x.max>=35);
    return `<button class="card" data-go="bulten" style="width:100%;text-align:left;${fr.length||hot.length?"border:2px solid var(--warn)":""}"><div class="row"><b style="flex:1">📰 Haftalık bülten · ${esc(BUL.il||"")}</b><span class="xs mut">${fmtD(BUL.updated)}</span></div>
      ${fr.length?`<div class="alert r" style="margin:8px 0 4px"><span class="ic">❄️</span><div><b>Don bekleniyor:</b> ${fr.map(x=>esc(fmtD(x))).join(", ")}</div></div>`:""}
      <div class="row" style="gap:6px;margin-top:8px">${d.map(x=>`<div style="flex:1;text-align:center;background:var(--g1);border-radius:10px;padding:5px 2px"><div class="xs mut">${esc(new Date(x.d).toLocaleDateString("tr-TR",{weekday:"short"}))}</div><div style="font-weight:900;color:${x.min<=0?"var(--warn)":"var(--ink)"}">${Math.round(x.min)}°</div><div class="xs" style="${x.max>=35?"color:var(--warn);font-weight:900":""}">${Math.round(x.max)}°</div></div>`).join("")}</div></button>`}
  return "";
}
TITLES.bulten="📰 Haftalık Bülten";
VIEWS.bulten=()=>{
  const c=climate(),due=G.plants.map(g=>({g,w:nextWater(g)})).filter(x=>x.w&&x.w.due<=2);
  const ai=LS.get("cd_weekai",null);
  return `${BUL?`<div class="card"><div class="row"><b style="flex:1">${esc(BUL.il||"")}${BUL.ilce?" / "+esc(BUL.ilce):""} · ${esc(BUL.source||"MGM")}</b><span class="xs mut">${fmtD(BUL.updated)}</span></div>
     ${bulAge()>8?`<div class="alert a"><span class="ic">⏳</span><div>Bu bülten ${bulAge()} gün önce hazırlandı; güncel olmayabilir.</div></div>`:""}
     ${typeof alarmHtml==="function"?alarmHtml():""}
     ${(BUL.frost||[]).length&&!bulDays(7).some(x=>x.min<=0)?`<div class="alert r"><span class="ic">❄️</span><div><b>Don gecesi bekleniyor:</b> ${(BUL.frost||[]).map(x=>esc(fmtD(x))).join(", ")}.<br>Genç fidanları, fideleri ve saksıları örtün; akşamüstü toprağı sulamak (nemli toprak ısıyı daha iyi tutar) ve sabah güneşinden önce örtüyü kaldırmamak zararı azaltır.</div></div>`:""}
     <table class="t" style="margin-top:8px">${(BUL.days||[]).map(x=>`<tr><td><b>${esc(new Date(x.d).toLocaleDateString("tr-TR",{weekday:"long",day:"numeric",month:"short"}))}</b></td><td style="color:${x.min<=0?"var(--warn)":"inherit"};font-weight:800">${Math.round(x.min)}° / ${Math.round(x.max)}°</td><td class="sm">${esc(x.sky||"")}</td></tr>`).join("")}</table>
     ${(BUL.alerts||[]).map(a=>`<div class="alert a"><span class="ic">⚠️</span><div>${esc(a)}</div></div>`).join("")}
     ${BUL.text?`<div class="msg a" style="display:block"><div class="bb" style="max-width:100%">${md(BUL.text)}${ttsBtn(BUL.text)}</div></div>`:""}</div>`
   :`<div class="alert b"><span class="ic">📰</span><div>Hava tahmini bülteni <b>her pazartesi ve perşembe sabahı</b> MGM tahminlerinden otomatik hazırlanıp buraya gelir. ${LOC.set?"Konumunuz kayıtlı; ilk bülten bir sonraki çalışmada gelecek.":"Önce <a data-go=\"konum\">konumunuzu kaydedin</a> ki bülten sizin iliniz için hazırlansın."}</div></div>`}
  <h2>🗓️ Bu hafta bahçenizde</h2>
  <div class="card"><ul class="clean okl">${CAL[CM].t.slice(0,4).map(t=>`<li>${esc(t)}</li>`).join("")}
   ${due.map(x=>`<li>💧 <b>${esc(x.g.nick||x.g.name)}</b>: ${x.w.due<=0?"sulama zamanı":x.w.due+" gün içinde sulayın"}</li>`).join("")}
   ${SEEDSnow().slice(0,3).map(s=>`<li>🌰 Elinizdeki <b>${esc(s.name)}</b> tohumu bu ay ekilebilir.</li>`).join("")}</ul></div>
  ${CAL[CM].w.map(w=>`<div class="alert a"><span class="ic">⚠️</span><div>${esc(w)}</div></div>`).join("")}
  ${CAP.sample?`<h2>🤖 Size özel haftalık plan</h2><div class="card"><p class="sm">Bülten, konumunuz, bahçenizdeki bitkiler ve tohumlarınızdan bu haftanın yapılacaklar listesini hazırlar.</p><button class="btn full" data-act="weekai" id="weekAiB">🧑‍🌾 Haftalık planımı hazırla</button><div id="weekAiO">${ai&&(Date.now()-ai.t)<6*864e5?`<div class="msg a" style="display:block"><div class="bb" style="max-width:100%">${md(ai.text)}${ttsBtn(ai.text)}</div></div>`:""}</div></div>`:""}`;
};
function SEEDSnow(){return udGet("seeds",[]).filter(s=>{const p=P(s.pid);return p&&canSowNow(p)&&!(s.exp&&+s.exp<NOW.getFullYear())})}
ACTS.weekai=async()=>{const b=$("#weekAiB"),o=$("#weekAiO");b.disabled=true;b.textContent="Hazırlanıyor…";o.innerHTML=`<div class="msg a" style="display:block"><div class="bb"><span class="dots">Plan hazırlanıyor</span></div></div>`;
  const garden=G.plants.map(g=>`${g.nick||g.name} (${g.name}, ${g.place}, ${daysSince(g.date)} günlük; son kayıtlar: ${(g.logs||[]).slice(-3).map(l=>LOGT[l.t][1]+" "+fmtD(l.d)).join(", ")||"yok"})`).join("; ")||"bahçe günlüğü boş";
  const seeds=udGet("seeds",[]).map(s=>s.name+(s.cesit?" ("+s.cesit+")":"")).join(", ")||"yok";
  const bul=BUL?`MGM tahmini (${fmtD(BUL.updated)}): ${(BUL.days||[]).map(x=>`${x.d}: ${x.min}/${x.max}°C ${x.sky||""}`).join("; ")}. Don beklenen günler: ${(BUL.frost||[]).join(", ")||"yok"}.`:"Güncel hava tahmini yok; mevsim normallerine göre planla ve bunu belirt.";
  const prompt=`Sen Türkiye'de ev bahçeleri için deneyimli bir ziraat mühendisisin. Türkçe yaz.\n${locPromptText()}\nBugün ${NOW.getDate()} ${AY[CM-1]} ${NOW.getFullYear()}.\n${bul}\nBahçedeki bitkiler: ${garden}.\nElimdeki tohumlar: ${seeds}.\nBu ayın genel işleri: ${CAL[CM].t.join("; ")}.\nBu hafta için gün gün kısa bir yapılacaklar planı yaz:\n## ⚠️ Bu haftanın riskleri (don, sıcak, yağış)\n## 📅 Gün gün yapılacaklar (her gün 1-3 madde, hava tahminine göre)\n## 🌱 Ekim-dikim önerileri (tohumlarımdan bu hafta ekilebilecekler)\n## 💡 Haftanın ipucu\nKısa ve uygulanabilir ol.`;
  try{const r=await CAP.sample(prompt,{modelTier:"default",cache:false,onText:({text})=>{o.innerHTML=`<div class="msg a" style="display:block"><div class="bb" style="max-width:100%">${md(text)}</div></div>`}});
    LS.set("cd_weekai",{t:Date.now(),text:r.text});o.innerHTML=`<div class="msg a" style="display:block"><div class="bb" style="max-width:100%">${md(r.text)}${ttsBtn(r.text)}</div></div>`}
  catch(e){o.innerHTML=`<div class="alert a"><span class="ic">ℹ️</span><div>${e&&e.code==="rate_limited"?"Yoğunluk var, biraz sonra deneyin.":"Plan hazırlanamadı."}</div></div>`}
  b.disabled=false;b.textContent="🔄 Yeniden hazırla"};

/* ===================== ARAÇLAR ===================== */
const TOOLS=[["alisveris","🛒","Alışveriş listesi"],["evtest","🫙","Evde toprak testi"],["mutfak","🍳","Hasattan mutfağa"],["tohumal","🌰","Tohumunu kendin al"],["balkon","🪴","Balkon & saksı"],["sozluk","📖","Bahçe sözlüğü"],["bugun","☀️","Bugün yapılacaklar"],["bulten","📰","Haftalık bülten"],["plan","🗺️","Bahçe planı"],["hesap","🧮","Hesaplayıcı"],["defter","📒","Hasat defteri"],["tohum","🌰","Tohumlarım"],["toprakanaliz","🧪","Toprak analizi"],["takvimaktar","📆","Takvime aktar"],["konum","📍","Konumum"],["wizard","🔍","Belirtiden teşhis"]];

/* ===================== TAKVİME AKTAR (.ics) ===================== */
function plantEvents(p){
  const r=REQ[p.id]||{},c=climate(),L=Math.round(c.lastF),F=Math.round(c.firstF),cv=c.cover?28:0,E=[];
  const add=(t,a,b,desc)=>E.push({t:p.e+" "+t+" – "+p.n,a:Math.round(a),b:Math.round(b==null?a:b),desc:desc||""});
  if(r.t==="warm"){const T=L+(r.late||10)-cv;
    if(r.pre){add("İçeride tohum ekimi",T-r.pre-7,T-r.pre+7,"Viyole 0,5-1 cm derinliğe ekin, sıcak ve aydınlık yerde tutun.");add("Fideyi dışarı dikme",T,T+21,"Dikimden 7-10 gün önce fideleri dışarıya alıştırın. Gece sıcaklığı 10°C üzerinde olmalı.")}
    else add("Doğrudan ekim",T+4,Math.min(F-r.days-10,T+45),"Toprak ısınınca ocaklara ekin.");
    add("İlk hasat (yaklaşık)",T+(r.pre?0:4)+r.days,null,"Hasat başlangıcı; düzenli toplayın.");}
  else if(r.t==="cool"){add("İlkbahar "+(r.fide?"fide dikimi":"ekimi"),L+r.sp,L+r.sp+30);if(r.au!=null)add("Sonbahar "+(r.fide?"fide dikimi":"ekimi"),F<380?F+r.au:274,F<380?F+r.au+21:320);}
  else if(r.t==="bulb"){if(p.id==="sarimsak"){c.jan<-7?add("Dikim",L-20,L):add("Dikim",Math.min(F,330)-25,Math.min(F,330)+10);add("Hasat (yaklaşık)",L+70,L+85)}
    else{if(c.jan>=-3)add("Arpacık dikimi (sonbahar)",Math.min(F,330)-20,Math.min(F,330)-6);add("Arpacık dikimi (ilkbahar)",L-25,L);add("Hasat (yaklaşık)",L+95,L+110)}}
  else if(r.t==="per"){
    if(r.berry){add("Fide dikimi (sonbahar)",F<380?F-50:280,F<380?F-25:310);add("Fide dikimi (ilkbahar)",L-20,L+10)}
    else if(r.herb)add("Dikim",L,L+40);
    else if(c.jan<-6)add("Fidan dikimi",L-25,L,"Toprak çözülünce, tomurcuklar patlamadan.");
    else if(c.jan<0)add("Fidan dikimi",F-5,F+25,"Yaprak dökümünden sonra.");
    else add("Fidan dikimi",319,355,"Yaprak dökümünden sonra; Mart sonuna kadar da dikilebilir.");
    if(["elma","armut","ayva","erik","uzum","incir","nar"].includes(p.id))add("Kış budaması",20,59,"Don olmayan, kuru günlerde.");
    if(p.id==="seftali")add("Budama + bakırlı ilaç (tomurcuk kabarması)",40,70);
    if(["seftali","kayisi","kiraz","badem","erik"].includes(p.id))add("Yaprak dökümünde bakırlı ilaç",305,330,"Yaprak kıvırcıklığı ve monilyaya karşı koruyucu.");
    if(["kiraz","kayisi"].includes(p.id)){const h=shiftM(p.hv,p,"hv");const m=h[h.length-1]||6;add("Hasat sonrası yaz budaması",new Date(2026,m,1).getTime()/864e5-new Date(2026,0,0).getTime()/864e5,null)}
    if(p.id==="zeytin")add("Budama (hasattan sonra)",40,80);
    if(r.lf&&!c.rare)add("Geç don riski sonu – don gecelerine dikkat",L-14,L,"Çiçekteyken don uyarılarını takip edin.");}
  return E;
}
const dstr=d=>d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0");
function evDates(ev){const y=NOW.getFullYear(),today=Math.floor((NOW-new Date(y,0,0))/864e5);let yy=y;if(ev.b<today-1)yy=y+1;
  const s=new Date(yy,0,Math.max(1,ev.a)),e=new Date(yy,0,Math.max(ev.a,ev.b)+1);return {s,e}}
function buildICS(evs){
  const esc2=t=>String(t).replace(/[\\,;]/g,m=>"\\"+m).replace(/\n/g,"\\n");
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Ciftci Dostum//TR","CALSCALE:GREGORIAN","X-WR-CALNAME:Çiftçi Dostum"];
  evs.forEach(ev=>{const {s,e}=evDates(ev);L.push("BEGIN:VEVENT","UID:"+uid()+"@ciftcidostum","DTSTAMP:"+dstr(new Date())+"T000000Z","DTSTART;VALUE=DATE:"+dstr(s),"DTEND;VALUE=DATE:"+dstr(e),"SUMMARY:"+esc2(ev.t),"DESCRIPTION:"+esc2((ev.desc?ev.desc+" ":"")+"("+locShort()+", Çiftçi Dostum)"),"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+esc2(ev.t),"TRIGGER:-P1D","END:VALARM","END:VEVENT")});
  L.push("END:VCALENDAR");return L.join("\r\n");
}
async function deliverICS(evs,name){
  if(!evs.length){toast("Aktarılacak tarih yok");return}
  const ics=buildICS(evs);
  if(CAP.dl){try{await CAP.dl.save({filename:(name||"ciftci-dostum")+".ics",data:ics});toast("Takvim dosyası hazır: açınca telefon takviminize eklenir");return}catch(e){}}
  modal("📆 Takvim dosyası",`<p class="sm">Bu görünümde dosya indirilemiyor. Aşağıdaki metni kopyalayıp <b>ciftci-dostum.ics</b> adıyla kaydedin ve açın; tüm tarihler takviminize eklenir.</p><textarea id="icsT" style="width:100%;min-height:200px;font-size:11px">${esc(ics)}</textarea><button class="btn full" id="icsC" style="margin-top:8px">📋 Kopyala</button>`,(w)=>{w.querySelector("#icsC").onclick=async()=>{try{await navigator.clipboard.writeText(ics);toast("Kopyalandı")}catch(e){w.querySelector("#icsT").select()}}});
}
ACTS.ics1=id=>{const p=P(id);deliverICS(plantEvents(p),"ciftci-dostum-"+p.id)};
TITLES.takvimaktar="📆 Takvime Aktar";
let TKSEL=null;
VIEWS.takvimaktar=()=>{
  if(!TKSEL){TKSEL=new Set(G.plants.map(g=>g.pid).filter(Boolean));const pl=udGet("plan",{beds:[]});(pl.beds||[]).forEach(b=>Object.values((b.years||{})[NOW.getFullYear()]||{}).forEach(x=>TKSEL.add(x)));if(!TKSEL.size)PLANTS.filter(p=>suit(p).lv===3&&p.c==="sebze").slice(0,6).forEach(p=>TKSEL.add(p.id))}
  const evs=[...TKSEL].flatMap(id=>P(id)?plantEvents(P(id)):[]);
  return `<div class="alert b"><span class="ic">📆</span><div>Seçtiğiniz bitkilerin <b>${esc(locShort())}</b> için hesaplanmış ekim, dikim, budama ve hasat tarihleri tek bir takvim dosyasında toplanır. Dosyayı açtığınızda telefonunuzun veya bilgisayarınızın takvimine eklenir; her etkinlikten 1 gün önce hatırlatma gelir.</div></div>
  <div class="row" style="margin:8px 0"><button class="btn sm ghost" data-act="tkall" data-arg="garden">🌻 Bahçemdekiler</button><button class="btn sm ghost" data-act="tkall" data-arg="best">🌟 Çok uygunlar</button><button class="btn sm ghost" data-act="tkall" data-arg="none">Temizle</button></div>
  ${Object.keys(KAT).map(k=>`<h4>${KAT[k].e} ${KAT[k].n}</h4><div class="chips" style="flex-wrap:wrap">${PLANTS.filter(p=>p.c===k).map(p=>`<button class="chip ${TKSEL.has(p.id)?"on":""}" data-act="tk" data-arg="${p.id}">${p.e} ${esc(p.n)}</button>`).join("")}</div>`).join("")}
  <h2>📋 ${evs.length} etkinlik</h2>
  <div class="card">${evs.sort((a,b)=>evDates(a).s-evDates(b).s).map(ev=>{const {s,e}=evDates(ev);const e2=new Date(e-864e5);return `<div class="row" style="padding:6px 0;border-bottom:1px dashed var(--line)"><span class="tag">${s.getDate()} ${AYK[s.getMonth()]}${+e2!==+s?" – "+e2.getDate()+" "+AYK[e2.getMonth()]:""}</span><span class="sm" style="flex:1">${esc(ev.t)}</span></div>`}).join("")||"<span class='mut'>Bitki seçin.</span>"}</div>
  <button class="btn full" data-act="tkdl" ${evs.length?"":"disabled"}>📥 Takvim dosyasını (.ics) indir</button>
  <p class="xs mut" style="margin-top:8px">İpucu: Bu sohbette Claude'a "ekim tarihlerimi telefon takvimime ekle" diyerek de doğrudan ekletebilirsiniz.</p>`;
};
ACTS.tk=id=>{TKSEL.has(id)?TKSEL.delete(id):TKSEL.add(id);const y=scrollY;render();scrollTo(0,y)};
ACTS.tkall=a=>{TKSEL=new Set(a==="garden"?G.plants.map(g=>g.pid).filter(Boolean):a==="best"?PLANTS.filter(p=>suit(p).lv===3).map(p=>p.id):[]);render()};
ACTS.tkdl=()=>deliverICS([...TKSEL].flatMap(id=>P(id)?plantEvents(P(id)):[]),"ciftci-dostum-takvim");

/* ===================== FOTOĞRAF KARŞILAŞTIRMA ===================== */
ACTS.gcmp=()=>{
  const id=curView().a,g=G.plants.find(x=>x.id===id);if(!g)return;const ph=(g.logs||[]).filter(l=>l.img);
  const opt=(sel)=>ph.map((l,i)=>`<option value="${i}" ${i===sel?"selected":""}>${fmtD(l.d)} (${daysSince(g.date)-daysSince(l.d)}. gün)</option>`).join("");
  modal("📊 Fotoğrafları karşılaştır",`<p class="sm">İki fotoğrafı yapay zekâ ile karşılaştırıp gelişmeyi, hastalık yayılımını ve yapılması gerekenleri değerlendirin.</p>
   <div class="grid2"><div class="fld"><label>Önceki</label><select id="cA">${opt(Math.max(0,ph.length-2))}</select></div><div class="fld"><label>Sonraki</label><select id="cB">${opt(ph.length-1)}</select></div></div>
   <div class="row" id="cPrev" style="gap:8px"></div>
   <button class="btn full" id="cGo" style="margin-top:8px">🔍 Karşılaştır</button><div id="cOut"></div>`,(w)=>{
    const prev=()=>{const a=ph[+w.querySelector("#cA").value],b=ph[+w.querySelector("#cB").value];w.querySelector("#cPrev").innerHTML=[a,b].map(x=>`<img src="${esc(x.img)}" style="flex:1;width:48%;border-radius:12px;max-height:160px;object-fit:cover">`).join("")};
    w.querySelector("#cA").onchange=prev;w.querySelector("#cB").onchange=prev;prev();
    w.querySelector("#cGo").onclick=async()=>{const a=ph[+w.querySelector("#cA").value],b=ph[+w.querySelector("#cB").value],o=w.querySelector("#cOut"),btn=w.querySelector("#cGo");
      if(a===b){toast("İki farklı fotoğraf seçin");return}btn.disabled=true;o.innerHTML=`<div class="msg a" style="display:block"><div class="bb"><span class="dots">Karşılaştırıyorum</span></div></div>`;
      try{const blobs=[];for(const x of [a,b]){const r=await fetch(x.img);blobs.push(await r.blob())}
        const p=P(g.pid);const gap=daysSince(a.d)-daysSince(b.d);
        const prompt=`Sen deneyimli bir ziraat mühendisisin. Türkçe yaz. ${locPromptText()}\nBitki: ${g.nick||g.name}${p?" ("+p.n+", "+p.lat+")":""}, ${g.place}. Dikim: ${fmtD(g.date)}.\n1. fotoğraf: ${fmtD(a.d)} (${daysSince(g.date)-daysSince(a.d)}. gün). 2. fotoğraf: ${fmtD(b.d)} (${daysSince(g.date)-daysSince(b.d)}. gün). Aradaki süre ${gap} gün.\nSon kayıtlar: ${(g.logs||[]).slice(-6).map(l=>LOGT[l.t][1]+" "+fmtD(l.d)+(l.txt?" ("+l.txt+")":"")).join("; ")}.\nİki fotoğrafı karşılaştır:\n## 📈 Gelişme (bu sürede beklenene göre iyi/normal/geri)\n## 🔍 Değişenler (yaprak rengi, leke, böcek, meyve, büyüklük)\n## 🩺 Sağlık durumu (sorun varsa yayılıyor mu, geriliyor mu)\n## ✅ Önümüzdeki 1-2 hafta yapılacaklar\nEmin olmadığın yerde bunu söyle.`;
        const r=await CAP.sample(prompt,{images:blobs,modelTier:"complex",cache:false,onText:({text})=>{o.innerHTML=`<div class="msg a" style="display:block"><div class="bb" style="max-width:100%">${md(text)}</div></div>`}});
        o.innerHTML=`<div class="msg a" style="display:block"><div class="bb" style="max-width:100%">${md(r.text)}${ttsBtn(r.text)}</div></div><button class="btn ghost full" id="cSave">📝 Özeti günlüğe kaydet</button>`;
        w.querySelector("#cSave").onclick=()=>{const sum=plainText(r.text).replace(/\s+/g," ").slice(0,400);g.logs.push({t:"not",d:new Date().toISOString(),txt:"Foto karşılaştırma: "+sum});savePlant(g);toast("Günlüğe eklendi");w.remove();render()};
      }catch(e){o.innerHTML=`<div class="alert a"><span class="ic">ℹ️</span><div>${e&&e.code==="rate_limited"?"Yoğunluk var, biraz sonra deneyin.":"Karşılaştırma yapılamadı."}</div></div>`}
      btn.disabled=false;}});
};

/* ===================== BAHÇE PLANLAYICI ===================== */
const FAM={misir:"G",pancar:"Y",pazi:"Y",kereviz:"K",dereotu:"K",roka:"L",bakla:"B",nohut:"B",borulce:"B",semizotu:"Y",tatlipatates:"O",domates:"P",biber:"P",patlican:"P",patates:"P",fasulye:"B",bezelye:"B",lahana:"L",brokoli:"L",turp:"L",marul:"Y",ispanak:"Y",sogan:"S",sarimsak:"S",pirasa:"S",havuc:"K",maydanoz:"K",salatalik:"C",kabak:"C",karpuz:"C",kavun:"C",bamya:"O",feslegen:"H",nane:"H",biberiye:"H",lavanta:"H",cilek:"R"};
const FAMN={G:["Buğdaygiller","#f2ecb0"],P:["Patlıcangiller","#f7d0c6"],B:["Baklagiller","#d3ecc8"],L:["Lahanagiller","#d3e3f2"],Y:["Yapraklılar","#e3f2c8"],S:["Soğangiller","#f2e3c8"],K:["Maydanozgiller","#fbe1c8"],C:["Kabakgiller","#e8f0b8"],O:["Ebegümecigiller","#f0d8e8"],H:["Aromatik otlar","#dde8dd"],R:["Çilek","#f8d0d8"]};
const ROT_NEXT={P:"B (baklagil) veya Y",C:"B (baklagil)",B:"L (lahanagil) veya Y",L:"K/S (kök-soğan)",Y:"K/S (kök-soğan)",K:"P/C (patlıcangil-kabakgil)",S:"P/C (patlıcangil-kabakgil)",O:"B (baklagil)"};
const PL_PLAN=PLANTS.filter(p=>FAM[p.id]);
const lc=s=>s.toLocaleLowerCase("tr");
const BADN={};
PL_PLAN.forEach(p=>{BADN[p.id]=new Set(PL_PLAN.filter(q=>q!==p&&p.dusman.filter(d=>!/aynı yer/i.test(d)).some(d=>lc(d).includes(lc(q.n.split(/[ &]/)[0])))).map(q=>q.id))});
PL_PLAN.forEach(p=>BADN[p.id].forEach(q=>BADN[q]&&BADN[q].add(p.id)));
const GOODN={};PL_PLAN.forEach(p=>{GOODN[p.id]=new Set(PL_PLAN.filter(q=>q!==p&&p.dost.some(d=>lc(d).includes(lc(q.n.split(/[ &]/)[0])))).map(q=>q.id))});
function spacingCm(p){const s=p.ar.replace(/,/g,".");const m=/(\d+(?:\.\d+)?)\s*m\b/.test(s)&&!/cm/.test(s);const n=(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);if(!n.length)return [50,50];let a=n[0],b=n.length>1?n[n.length>2?2:1]:n[0];if(/sıra üzeri|x/i.test(s)){a=n[0];b=n[1]||n[0]}if(m){a*=100;b=(n.length>1?n[1]:n[0])*100}return [a,b]}
let PS={bed:0,year:NOW.getFullYear(),tool:"domates"};
TITLES.plan="🗺️ Bahçe Planlayıcı";
VIEWS.plan=()=>{
  const PL=udGet("plan",{beds:[]});
  if(!PL.beds.length)return `<div class="alert b"><span class="ic">🗺️</span><div>Bahçenizi kareli bir alan olarak çizin, bitkileri yerleştirin. Planlayıcı <b>kötü komşuları</b>, <b>ekim nöbeti</b> hatalarını (geçen yıl aynı yere aynı aile) ve <b>konumunuza uymayan</b> bitkileri uyarır.</div></div>${bedForm()}`;
  if(PS.bed>=PL.beds.length)PS.bed=0;const B=PL.beds[PS.bed];B.years=B.years||{};
  const Y=PS.year,cells=B.years[Y]||{},prev=B.years[Y-1]||{};
  const years=[...new Set([...Object.keys(B.years).map(Number),NOW.getFullYear(),NOW.getFullYear()+1])].sort();
  // uyarılar
  const W=[],bad=new Set(),seen=new Set(),cnt={};
  Object.entries(cells).forEach(([k,id])=>{cnt[id]=(cnt[id]||0)+1;const [r,c]=k.split(",").map(Number);
    [[r+1,c],[r,c+1],[r-1,c],[r,c-1]].forEach(([rr,cc])=>{const o=cells[rr+","+cc];if(o&&BADN[id]&&BADN[id].has(o)){const key=[id,o].sort().join("-");bad.add(k);if(!seen.has(key)){seen.add(key);W.push(`⛔ <b>${P(id).n}</b> ile <b>${P(o).n}</b> yan yana: kötü komşular.`)}}});
    const pv=prev[k];if(pv&&FAM[pv]===FAM[id]&&FAM[id]!=="H"&&FAM[id]!=="R"){bad.add(k);seen.has("rot"+k)||W.push(`🔄 ${r+1}. sıra ${c+1}. hücre: geçen yıl da ${FAMN[FAM[id]][0].toLowerCase()} vardı (${P(pv).n}). Ekim nöbeti: ${ROT_NEXT[FAM[pv]]||"farklı aile"} önerilir.`);seen.add("rot"+k)}});
  Object.keys(cnt).forEach(id=>{const p=P(id),s=suit(p);if(s.lv<=1)W.push(`📍 <b>${p.n}</b> konumunuzda "${LV[s.lv].n}": ${esc((s.why.find(w=>w.startsWith("⚠️"))||"").replace("⚠️ ",""))}`);
    const [a,b]=spacingCm(p);const need=Math.max(1,Math.round(a*b/(B.cell*B.cell)));if(need>=2)W.push(`📏 <b>${p.n}</b> bitki başına ~${(a*b/1e4).toFixed(2)} m² ister: her bitkiye yaklaşık ${need} hücre ayırın.`)});
  const good=[];Object.entries(cells).forEach(([k,id])=>{const [r,c]=k.split(",").map(Number);[[r,c+1],[r+1,c]].forEach(([rr,cc])=>{const o=cells[rr+","+cc];if(o&&GOODN[id]&&GOODN[id].has(o)){const key=[id,o].sort().join("-");if(!good.includes(key))good.push(key)}})});
  const cs=Math.max(26,Math.min(44,Math.floor(330/B.cols)));
  return `<div class="chips">${PL.beds.map((b,i)=>`<button class="chip ${i===PS.bed?"on":""}" data-act="pbed" data-arg="${i}">🟫 ${esc(b.name)}</button>`).join("")}<button class="chip" data-act="pnew">＋ Parsel</button></div>
  <div class="row"><b>${esc(B.name)}</b><span class="xs mut" style="flex:1">${(B.cols*B.cell/100).toFixed(1)} × ${(B.rows*B.cell/100).toFixed(1)} m · hücre ${B.cell} cm</span><button class="btn sm ghost" data-act="pdel">🗑️</button></div>
  <div class="chips" style="margin-top:6px">${years.map(y=>`<button class="chip ${y===Y?"on":""}" data-act="pyear" data-arg="${y}">${y}</button>`).join("")}</div>
  <div class="card" style="padding:10px;overflow-x:auto">
   <div style="display:grid;grid-template-columns:repeat(${B.cols},${cs}px);gap:2px;justify-content:center">
   ${Array.from({length:B.rows*B.cols},(_,i)=>{const r=Math.floor(i/B.cols),c=i%B.cols,k=r+","+c,id=cells[k],pv=prev[k];const p=id&&P(id);
     return `<button data-act="pcell" data-arg="${k}" style="width:${cs}px;height:${cs}px;border-radius:7px;font-size:${cs*.5}px;line-height:1;background:${p?FAMN[FAM[id]][1]:"#f1ede4"};border:2px solid ${bad.has(k)?"var(--warn)":"transparent"};position:relative">${p?p.e:(pv&&P(pv)?`<span style="opacity:.25">${P(pv).e}</span>`:"")}</button>`}).join("")}
   </div>
   <p class="xs mut" style="text-align:center;margin:6px 0 0">Soluk simgeler: ${Y-1} yılında o hücrede olan bitki</p>
  </div>
  <div class="row wrap" style="gap:6px"><span class="sm"><b>Yerleştir:</b></span>${PS.tool==="erase"?`<span class="tag r">🧽 Silgi</span>`:`<span class="tag">${P(PS.tool).e} ${P(PS.tool).n}</span>`}</div>
  <div class="chips" style="flex-wrap:wrap;margin-top:6px"><button class="chip ${PS.tool==="erase"?"on":""}" data-act="ptool" data-arg="erase">🧽 Sil</button>${PL_PLAN.map(p=>{const s=suit(p).lv;return `<button class="chip ${PS.tool===p.id?"on":""}" data-act="ptool" data-arg="${p.id}" style="${s<=1?"opacity:.6":""}">${p.e} ${esc(p.n.split(" ")[0])}${s===3?" 🌟":s===0?" ⛔":""}</button>`}).join("")}</div>
  <h3>🚦 Kontrol</h3>
  ${W.length?W.map(w=>`<div class="alert ${w.startsWith("⛔")||w.startsWith("🔄")?"r":"a"}"><div class="sm">${w}</div></div>`).join(""):`<div class="alert g"><span class="ic">✅</span><div>Sorun görünmüyor.</div></div>`}
  ${good.length?`<div class="alert g"><span class="ic">🤝</span><div class="sm">İyi komşular: ${good.map(k=>k.split("-").map(i=>P(i).n).join(" + ")).join(", ")}</div></div>`:""}
  <h3>📋 Özet</h3><div class="card">${Object.keys(cnt).length?Object.entries(cnt).map(([id,n])=>{const p=P(id);const [a,b]=spacingCm(p);const plants=Math.max(1,Math.floor(n*B.cell*B.cell/(a*b)));return `<div class="row" style="padding:4px 0"><span style="flex:1">${p.e} ${esc(p.n)}</span><span class="sm mut">${n} hücre · ${(n*B.cell*B.cell/1e4).toFixed(2)} m² · ~${plants} bitki</span></div>`}).join(""):"<span class='mut'>Henüz bitki yerleştirilmedi.</span>"}</div>
  <div class="row" style="margin-top:10px"><button class="btn ghost" style="flex:1" data-act="pcopy">🔄 ${Y+1} yılını ekim nöbetiyle başlat</button><button class="btn ghost" data-act="pclear">Temizle</button></div>
  <div class="card sm" style="margin-top:10px"><b>Ekim nöbeti sırası:</b> Patlıcangiller/Kabakgiller → Baklagiller → Lahanagiller/Yapraklılar → Kök ve soğanlılar → baştan. Renkler aileleri gösterir: ${Object.entries(FAMN).slice(0,8).map(([k,v])=>`<span class="tag" style="background:${v[1]};color:#333">${v[0]}</span>`).join("")}</div>`;
};
function bedForm(){return `<div class="card"><h3 style="margin-top:0">🟫 Yeni parsel</h3><div class="fld"><label>Ad</label><input id="bN" value="Sebze bahçesi"></div><div class="grid2"><div class="fld"><label>En (m)</label><input id="bW" type="number" step="0.5" value="4"></div><div class="fld"><label>Boy (m)</label><input id="bH" type="number" step="0.5" value="3"></div></div><div class="fld"><label>Hücre boyu</label><select id="bC"><option value="30">30 cm (yoğun, saksı/yükseltilmiş yatak)</option><option value="50" selected>50 cm (önerilen)</option><option value="100">1 m (geniş tarla)</option></select></div><button class="btn full" data-act="pmake">Oluştur</button></div>`}
ACTS.pnew=()=>modal("🟫 Yeni parsel",bedForm().replace('<div class="card"><h3 style="margin-top:0">🟫 Yeni parsel</h3>','<div>'));
ACTS.pmake=(a,btn)=>{const w=btn.closest(".modal")||document;const cell=+w.querySelector("#bC").value,W=+w.querySelector("#bW").value||4,H=+w.querySelector("#bH").value||3;
  const PL=udGet("plan",{beds:[]});PL.beds.push({id:uid(),name:w.querySelector("#bN").value||"Parsel",cell,cols:Math.max(1,Math.min(24,Math.round(W*100/cell))),rows:Math.max(1,Math.min(30,Math.round(H*100/cell))),years:{}});
  udSet("plan",PL);PS.bed=PL.beds.length-1;const m=btn.closest(".modal");if(m)m.remove();render()};
ACTS.pbed=i=>{PS.bed=+i;render()};ACTS.pyear=y=>{PS.year=+y;render()};ACTS.ptool=t=>{PS.tool=t;const y=scrollY;render();scrollTo(0,y)};
ACTS.pcell=k=>{const PL=udGet("plan",{beds:[]}),B=PL.beds[PS.bed];B.years=B.years||{};const c=B.years[PS.year]=B.years[PS.year]||{};
  if(PS.tool==="erase"||c[k]===PS.tool)delete c[k];else c[k]=PS.tool;udSet("plan",PL);const y=scrollY;render();scrollTo(0,y)};
ACTS.pdel=()=>confirmBox("Bu parsel ve tüm yılların planı silinecek.","Sil",()=>{const PL=udGet("plan",{beds:[]});PL.beds.splice(PS.bed,1);PS.bed=0;udSet("plan",PL);render()});
ACTS.pclear=()=>confirmBox(PS.year+" planı temizlensin mi?","Temizle",()=>{const PL=udGet("plan",{beds:[]});delete PL.beds[PS.bed].years[PS.year];udSet("plan",PL);render()});
ACTS.pcopy=()=>{const PL=udGet("plan",{beds:[]}),B=PL.beds[PS.bed],cur=(B.years||{})[PS.year]||{};const nx={};
  const pick={P:"fasulye",C:"fasulye",B:"lahana",L:"havuc",Y:"sogan",K:"domates",S:"domates",O:"bezelye"};
  Object.entries(cur).forEach(([k,id])=>{const f=FAM[id];nx[k]=f==="H"||f==="R"?id:(pick[f]||id)});
  B.years[PS.year+1]=nx;udSet("plan",PL);PS.year=PS.year+1;render();toast("Ekim nöbetine göre öneri yerleştirildi; dilediğiniz gibi değiştirin")};

/* ===================== HESAPLAYICILAR ===================== */
TITLES.hesap="🧮 Hesaplayıcılar";
const plOpts=(sel,filter)=>PLANTS.filter(filter||(()=>true)).map(p=>`<option value="${p.id}" ${p.id===sel?"selected":""}>${p.e} ${esc(p.n)}</option>`).join("");
VIEWS.hesap=()=>`
  <h2>🪱 Gübre & kompost</h2><div class="card">
   <div class="grid2"><div class="fld"><label>Alan (m²)</label><input id="hA" type="number" value="10" inputmode="decimal"></div><div class="fld"><label>Toprak durumu</label><select id="hS"><option value="6">Fakir / yeni bahçe</option><option value="4" selected>Orta</option><option value="2">Zengin / her yıl gübrelenen</option></select></div></div>
   <div id="hOut1"></div></div>
  <h2>🌱 Fide & tohum sayısı</h2><div class="card">
   <div class="fld"><label>Bitki</label><select id="fP">${plOpts("domates")}</select></div>
   <div class="seg" id="fMode"><button class="on" data-m="alan" type="button">Alana göre</button><button data-m="sira" type="button">Sıraya göre</button></div>
   <div class="grid2" id="fIn"></div><div id="hOut2"></div></div>
  <h2>💧 Damla sulama süresi</h2><div class="card">
   <div class="fld"><label>Bitki</label><select id="sP">${plOpts("domates")}</select></div>
   <div class="grid3"><div class="fld"><label>Bitki sayısı</label><input id="sN" type="number" value="10"></div><div class="fld"><label>Damlatıcı (L/saat)</label><input id="sQ" type="number" step="0.5" value="2"></div><div class="fld"><label>Bitki başına damlatıcı</label><input id="sE" type="number" value="1"></div></div>
   <div class="fld"><label>Ay</label><select id="sM">${AY.map((a,i)=>`<option value="${i+1}" ${i+1===CM?"selected":""}>${a}</option>`).join("")}</select></div>
   <div id="hOut3"></div></div>
  <p class="xs mut">Hesaplar genel rehberlik içindir; gübre ürünlerinde etiketteki doz esastır. Sulama, ${esc(locShort())} için ayın ortalama sıcaklığından tahmin edilen buharlaşmaya göre yapılır; yağışlı günlerde atlayın, toprağı parmak testiyle kontrol edin.</p>`;
let FMODE="alan";
AFTER.hesap=()=>{
  const v=id=>parseFloat(($("#"+id)||{}).value)||0;
  const calc1=()=>{const A=v("hA"),f=+$("#hS").value;const comp=A*f,man=A*f*0.7,npk=A*f*9;
    $("#hOut1").innerHTML=`<table class="t" style="box-shadow:none;margin-top:6px"><tr><td>♻️ Kompost</td><td><b>${Math.round(comp)} kg</b> <span class="xs mut">(~${Math.ceil(comp/6)} kova)</span></td></tr><tr><td>💩 Yanmış ahır gübresi</td><td><b>${Math.round(man)} kg</b> <span class="xs mut">(kompost yerine)</span></td></tr><tr><td>🧪 Kompoze gübre (15-15-15)</td><td><b>${Math.round(npk)} g</b> <span class="xs mut">sezon toplamı; 2-3'e bölün</span></td></tr></table><p class="xs mut">Organik gübreyi kış sonu/ilkbahar başında toprağa karıştırın. Kimyasal gübreyi bitkiye değdirmeden verip hemen sulayın.</p>`};
  const fin=()=>{$("#fIn").innerHTML=FMODE==="alan"?`<div class="fld"><label>Alan (m²)</label><input id="fA" type="number" value="10"></div><div class="fld"><label>Fire payı (%)</label><input id="fF" type="number" value="20"></div>`:`<div class="fld"><label>Sıra uzunluğu (m)</label><input id="fL" type="number" value="5"></div><div class="fld"><label>Sıra sayısı</label><input id="fR" type="number" value="2"></div>`;$("#fIn").querySelectorAll("input").forEach(i=>i.oninput=calc2)};
  const calc2=()=>{const p=P($("#fP").value),[a,b]=spacingCm(p),r=REQ[p.id]||{};let n;
    if(FMODE==="alan")n=Math.floor(v("fA")*1e4/(a*b));else n=(Math.floor(v("fL")*100/a)+1)*Math.max(1,v("fR"));
    const fire=FMODE==="alan"?1+v("fF")/100:1.2;const direct=r.direct||["havuc","turp","marul","ispanak","bezelye","fasulye","maydanoz"].includes(p.id);
    const tree=TREES.includes(p.sh);
    $("#hOut2").innerHTML=`<div class="stats" style="margin-top:6px"><div class="stat"><div class="k">Aralık</div><div class="v">${a>=100?(a/100)+" m":a+" cm"} × ${b>=100?(b/100)+" m":b+" cm"}</div></div><div class="stat"><div class="k">${tree?"Fidan":"Bitki"} sayısı</div><div class="v">${n}</div></div><div class="stat"><div class="k">${tree?"Alınacak fidan":direct?"Tohum (ocak başı 2-3)":"Yetiştirilecek fide"}</div><div class="v">${tree?n:direct?Math.ceil(n*2.5):Math.ceil(n*fire)}</div></div></div><p class="xs mut">Aralık bilgisi: ${esc(p.ar)}</p>`};
  const calc3=()=>{const p=P($("#sP").value),m=+$("#sM").value,c=climate();const mean=(c.jan+c.jul)/2,amp=(c.jul-c.jan)/2;const T=mean-amp*Math.cos(2*Math.PI*((m-1)*30.4)/365);
    let et0=Math.max(0.4,Math.min(8,0.25*T-0.8+(c.humid?-0.4:0.4)));const r=REQ[p.id]||{};
    const kc=TREES.includes(p.sh)?0.7:r.herb||p.c==="ot"?(r.dry?0.4:0.8):p.id==="cilek"?0.85:r.t==="warm"?1.05:0.95;
    const [a,b]=spacingCm(p);let area=a*b/1e4;if(TREES.includes(p.sh))area*=0.6;
    const daily=et0*kc*area/0.9;let wd=p.wd;if([11,12,1,2].includes(m))wd*=3;else if([3,4,10].includes(m))wd=Math.round(wd*1.5);
    const per=daily*wd,flow=v("sQ")*Math.max(1,v("sE"));const min=flow?per/flow*60:0;
    $("#hOut3").innerHTML=T<5&&!TREES.includes(p.sh)?`<div class="alert b" style="margin-top:6px"><span class="ic">❄️</span><div>${AY[m-1]} ayında ${esc(locShort())} için ortalama ${T.toFixed(1)}°C: bitki büyük ölçüde dinlenmede, düzenli sulama gerekmez. Kuru dönemlerde ayda 1-2 kez can suyu yeterli.</div></div>`:
    `<div class="stats" style="margin-top:6px"><div class="stat"><div class="k">Günlük ihtiyaç</div><div class="v">${daily.toFixed(1)} L/bitki</div></div><div class="stat"><div class="k">Sulama aralığı</div><div class="v">${wd} günde bir</div></div><div class="stat"><div class="k">Her sulamada</div><div class="v">${per.toFixed(0)} L/bitki</div></div></div>
     <div class="alert g" style="margin-top:8px"><span class="ic">⏱️</span><div><b>Damla sistemini ${min<1?"1 dakikadan az":Math.round(min)+" dakika"} çalıştırın</b> (${Math.round(per*v("sN"))} L toplam). Uzun süreler için ikiye bölüp sabah erken saatlerde çalıştırın.</div></div><p class="xs mut">Tahmini buharlaşma (ET₀) ~${et0.toFixed(1)} mm/gün, bitki katsayısı ${kc}, bitki alanı ${area.toFixed(2)} m².</p>`};
  ["hA","hS"].forEach(i=>$("#"+i).oninput=calc1);$("#hS").onchange=calc1;
  $("#fP").onchange=calc2;$("#fMode").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;FMODE=b.dataset.m;$("#fMode").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));fin();calc2()};
  ["sP","sM"].forEach(i=>$("#"+i).onchange=calc3);["sN","sQ","sE"].forEach(i=>$("#"+i).oninput=calc3);
  fin();calc1();calc2();calc3();
};

/* ===================== HASAT & MALİYET DEFTERİ ===================== */
TITLES.defter="📒 Hasat & Maliyet Defteri";
const GCAT={tohum:"🌰 Tohum/fide",gubre:"🪱 Gübre/kompost",ilac:"🧪 İlaç",su:"💧 Su/sulama",alet:"🧰 Alet/malzeme",iscilik:"👷 İşçilik",diger:"📦 Diğer"};
function ledgerAdd(e){const L=udGet("ledger",[]).slice();L.push(Object.assign({id:uid()},e));udSet("ledger",L)}
let LY=NOW.getFullYear();
const tl=n=>(Math.round(n*100)/100).toLocaleString("tr-TR")+" ₺";
VIEWS.defter=()=>{
  const L=udGet("ledger",[]),years=[...new Set([NOW.getFullYear(),...L.map(e=>+e.d.slice(0,4))])].sort((a,b)=>b-a);
  const Y=L.filter(e=>+e.d.slice(0,4)===LY);
  const kg=Y.filter(e=>e.t==="hasat").reduce((s,e)=>s+(e.kg||0),0),val=Y.filter(e=>e.t==="hasat"&&e.price).reduce((s,e)=>s+e.kg*e.price,0),sale=Y.filter(e=>e.t==="satis").reduce((s,e)=>s+(e.amount||0),0),cost=Y.filter(e=>e.t==="gider").reduce((s,e)=>s+(e.amount||0),0);
  const byP={};Y.filter(e=>e.t==="hasat").forEach(e=>{const k=e.name||(P(e.pid)||{}).n||"Diğer";byP[k]=byP[k]||{kg:0,v:0,e:(P(e.pid)||{}).e||"🧺"};byP[k].kg+=e.kg||0;byP[k].v+=(e.kg||0)*(e.price||0)});
  const maxKg=Math.max(1,...Object.values(byP).map(x=>x.kg));
  const byC={};Y.filter(e=>e.t==="gider").forEach(e=>byC[e.cat]=(byC[e.cat]||0)+(e.amount||0));
  const yrs=years.map(y=>{const Z=L.filter(e=>+e.d.slice(0,4)===y);return {y,kg:Z.filter(e=>e.t==="hasat").reduce((s,e)=>s+(e.kg||0),0),c:Z.filter(e=>e.t==="gider").reduce((s,e)=>s+(e.amount||0),0),v:Z.filter(e=>e.t==="hasat"&&e.price).reduce((s,e)=>s+e.kg*e.price,0)+Z.filter(e=>e.t==="satis").reduce((s,e)=>s+(e.amount||0),0)}});
  return `<div class="row"><button class="btn" style="flex:1" data-act="ladd" data-arg="hasat">🧺 Hasat</button><button class="btn ghost" style="flex:1" data-act="ladd" data-arg="gider">💸 Gider</button><button class="btn ghost" style="flex:1" data-act="ladd" data-arg="satis">💰 Satış</button></div>
  <div class="chips" style="margin-top:10px">${years.map(y=>`<button class="chip ${y===LY?"on":""}" data-act="lyear" data-arg="${y}">${y}</button>`).join("")}</div>
  <div class="stats"><div class="stat"><div class="k">🧺 Hasat</div><div class="v">${kg.toFixed(1)} kg</div></div><div class="stat"><div class="k">💚 Değer + satış</div><div class="v">${tl(val+sale)}</div></div><div class="stat"><div class="k">💸 Gider</div><div class="v">${tl(cost)}</div></div></div>
  <div class="alert ${val+sale-cost>=0?"g":"a"}" style="margin-top:8px"><span class="ic">${val+sale-cost>=0?"📈":"📉"}</span><div><b>Net: ${tl(val+sale-cost)}</b> <span class="xs">(hasat değeri yalnızca fiyat girilen kayıtlardan)</span></div></div>
  ${Object.keys(byP).length?`<h3>🥇 Bitkilere göre hasat</h3><div class="card">${Object.entries(byP).sort((a,b)=>b[1].kg-a[1].kg).map(([n,x])=>`<div style="margin:6px 0"><div class="row sm"><span style="flex:1">${x.e} ${esc(n)}</span><b>${x.kg.toFixed(1)} kg</b>${x.v?`<span class="xs mut">&nbsp;${tl(x.v)}</span>`:""}</div><div class="prog"><i style="width:${x.kg/maxKg*100}%"></i></div></div>`).join("")}</div>`:""}
  ${Object.keys(byC).length?`<h3>💸 Gider dağılımı</h3><div class="card">${Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([c,a])=>`<div class="row sm" style="padding:4px 0"><span style="flex:1">${GCAT[c]||c}</span><b>${tl(a)}</b><span class="xs mut">&nbsp;%${Math.round(a/cost*100)}</span></div>`).join("")}</div>`:""}
  ${yrs.length>1?`<h3>📊 Yıllar arası</h3><table class="t"><tr><th>Yıl</th><th>Hasat</th><th>Gider</th><th>Değer</th></tr>${yrs.map(r=>`<tr><td><b>${r.y}</b></td><td>${r.kg.toFixed(1)} kg</td><td>${tl(r.c)}</td><td>${tl(r.v)}</td></tr>`).join("")}</table>`:""}
  <h3>🗒️ Kayıtlar</h3>
  ${Y.slice().sort((a,b)=>a.d<b.d?1:-1).map(e=>`<div class="pl" style="padding:10px"><span style="font-size:24px">${e.t==="hasat"?"🧺":e.t==="satis"?"💰":"💸"}</span><span class="t"><b>${e.t==="hasat"?esc(e.name||"")+" · "+e.kg+" kg":e.t==="satis"?"Satış "+tl(e.amount):(GCAT[e.cat]||"Gider")+" · "+tl(e.amount)}</b><span>${fmtD(e.d)}${e.price?" · "+e.price+" ₺/kg":""}${e.note?" · "+esc(e.note):""}</span></span><button class="btn sm ghost" data-act="ldel" data-arg="${e.id}">✕</button></div>`).join("")||`<div class="card mut">Bu yıl kayıt yok. Bahçem'deki "Hasat" kaydı da buraya otomatik eklenir.</div>`}`;
};
ACTS.lyear=y=>{LY=+y;render()};
ACTS.ldel=id=>confirmBox("Bu kayıt silinsin mi?","Sil",()=>{udSet("ledger",udGet("ledger",[]).filter(e=>e.id!==id));render()});
ACTS.ladd=t=>{
  modal({hasat:"🧺 Hasat kaydı",gider:"💸 Gider kaydı",satis:"💰 Satış kaydı"}[t],`
   <div class="fld"><label>Tarih</label><input id="lD" type="date" value="${today()}"></div>
   ${t!=="gider"?`<div class="fld"><label>Ürün</label><select id="lP"><option value="">Seçin…</option>${G.plants.map(g=>`<option value="g:${g.id}">🌻 ${esc(g.nick||g.name)}</option>`).join("")}${plOpts("")}</select></div>`:`<div class="fld"><label>Kategori</label><select id="lC">${Object.entries(GCAT).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></div>`}
   ${t==="hasat"?`<div class="grid2"><div class="fld"><label>Miktar (kg)</label><input id="lK" type="number" step="0.1" inputmode="decimal"></div><div class="fld"><label>Piyasa fiyatı ₺/kg</label><input id="lPr" type="number" step="0.5" inputmode="decimal"></div></div>`:`<div class="fld"><label>Tutar (₺)</label><input id="lA" type="number" step="1" inputmode="decimal"></div>`}
   <div class="fld"><label>Not</label><input id="lN"></div><button class="btn full" id="lS">Kaydet</button>`,(w,close)=>{
    w.querySelector("#lS").onclick=()=>{const e={t,d:w.querySelector("#lD").value||today(),note:w.querySelector("#lN").value.trim()};
      if(t!=="gider"){const v=w.querySelector("#lP").value;if(v.startsWith("g:")){const g=G.plants.find(x=>x.id===v.slice(2));e.pid=g.pid;e.name=g.nick||g.name}else if(v){e.pid=v;e.name=P(v).n}}
      if(t==="hasat"){e.kg=parseFloat(w.querySelector("#lK").value)||0;e.price=parseFloat(w.querySelector("#lPr").value)||null;if(!e.kg){toast("Miktar girin");return}}
      else{e.amount=parseFloat(w.querySelector("#lA").value)||0;if(!e.amount){toast("Tutar girin");return}if(t==="gider")e.cat=w.querySelector("#lC").value}
      ledgerAdd(e);LY=+e.d.slice(0,4);close();render();toast("Kaydedildi")}});
};

/* ===================== TOHUM ENVANTERİ ===================== */
TITLES.tohum="🌰 Tohumlarım";
const VIA={domates:4,biber:2,patlican:4,salatalik:5,kabak:5,fasulye:3,bezelye:3,marul:4,ispanak:3,sogan:1,pirasa:2,havuc:3,turp:4,lahana:4,brokoli:4,karpuz:5,kavun:5,bamya:3,feslegen:5,maydanoz:2,nane:3};
VIEWS.tohum=()=>{
  const S=udGet("seeds",[]),y=NOW.getFullYear();
  const st=s=>!s.exp?["",""]:+s.exp<y?["r","⛔ Süresi geçmiş"]:+s.exp===y?["a","⚠️ Bu yıl kullanın"]:["","✅ "+s.exp+"'e kadar"];
  return `<button class="btn full" data-act="sadd">➕ Tohum ekle</button>
  ${S.length?"":`<div class="card" style="text-align:center;margin-top:10px"><div style="font-size:42px">🌰</div><p><b>Tohum kutunuzu dijitalleştirin.</b></p><p class="sm mut">Hangi tohumunuz var, ne zamana kadar çimlenir, bu ay hangilerini ekebilirsiniz; hepsi burada.</p></div>`}
  ${S.map(s=>{const p=P(s.pid),[c,t]=st(s),lt=(s.tests||[]).slice(-1)[0],now=p&&canSowNow(p);return `<div class="card"><div class="row"><span style="font-size:30px">${p?p.e:"🌰"}</span><div style="flex:1"><b>${esc(s.name)}</b>${s.cesit?` <span class="sm mut">· ${esc(s.cesit)}</span>`:""}<div class="sm mut">${s.qty?esc(s.qty)+" · ":""}${s.year?s.year+" tohumu":""}</div></div><button class="btn sm ghost" data-act="sdel" data-arg="${s.id}">✕</button></div>
   <div class="row wrap" style="margin-top:6px">${t?`<span class="tag ${c}">${t}</span>`:""}${now?`<span class="tag">📅 Bu ay ekilir</span>`:""}${lt?`<span class="tag ${lt.ok/lt.n<0.6?"r":lt.ok/lt.n<0.8?"a":""}">🧪 Çimlenme %${Math.round(lt.ok/lt.n*100)} (${fmtD(lt.d)})</span>`:""}</div>
   <div class="row" style="margin-top:8px"><button class="btn sm ghost" data-act="stest" data-arg="${s.id}">🧪 Çimlenme testi gir</button>${p?`<button class="btn sm ghost" data-go="plant:${p.id}">📚 Rehber</button>`:""}</div>
   ${lt&&lt.ok/lt.n<0.8?`<p class="xs mut">Çimlenme düşük: ocak başına ${lt.ok/lt.n<0.5?"3-4":"2-3"} tohum ekin.</p>`:""}</div>`}).join("")}
  <h3>🧪 Çimlenme testi nasıl yapılır?</h3><div class="card sm"><ol style="padding-left:20px;margin:4px 0"><li>10 tohumu nemli kâğıt havlunun arasına dizin.</li><li>Havluyu katlayıp ağzı hafif açık bir poşete koyun, ılık yerde (20-25°C) tutun.</li><li>Her gün nemini kontrol edin; 5-14 gün sonra çimlenenleri sayın.</li><li>7/10 çimlendiyse %70: normal ekin, %50 altıysa sık ekin veya yenileyin.</li></ol></div>
  <h3>📦 Saklama</h3><div class="card sm">Tohumları kâğıt zarfta, etiketli olarak, <b>serin (5-10°C), kuru ve karanlık</b> yerde saklayın. Hava geçirmez kavanoz + bir paket silika jel ömrü uzatır. Buzdolabı uygundur; dondurucuya koymadan önce tamamen kurumuş olmalılar.</div>`;
};
ACTS.sadd=()=>modal("🌰 Tohum ekle",`
  <div class="fld"><label>Bitki</label><select id="sP2"><option value="">Diğer…</option>${plOpts("domates",p=>p.c==="sebze"||p.c==="ot")}</select></div>
  <div class="fld hidden" id="sOW"><label>Ad</label><input id="sO"></div>
  <div class="grid2"><div class="fld"><label>Çeşit</label><input id="sC" placeholder="Örn: Kumato, Sivri biber"></div><div class="fld"><label>Miktar</label><input id="sQ2" placeholder="1 paket / 5 g / 30 adet"></div></div>
  <div class="grid2"><div class="fld"><label>Tohum yılı</label><input id="sY" type="number" value="${NOW.getFullYear()}"></div><div class="fld"><label>Son kullanma yılı</label><input id="sX" type="number" placeholder="otomatik"></div></div>
  <button class="btn full" id="sS">Kaydet</button>`,(w,close)=>{const sel=w.querySelector("#sP2");sel.onchange=()=>w.querySelector("#sOW").classList.toggle("hidden",!!sel.value);
   w.querySelector("#sS").onclick=()=>{const pid=sel.value,yr=+w.querySelector("#sY").value||NOW.getFullYear();const S=udGet("seeds",[]).slice();
     S.push({id:uid(),pid,name:pid?P(pid).n:(w.querySelector("#sO").value||"Tohum"),cesit:w.querySelector("#sC").value.trim(),qty:w.querySelector("#sQ2").value.trim(),year:yr,exp:+w.querySelector("#sX").value||(yr+(VIA[pid]||3)),tests:[]});
     udSet("seeds",S);close();render();toast("Eklendi")}});
ACTS.sdel=id=>confirmBox("Bu tohum kaydı silinsin mi?","Sil",()=>{udSet("seeds",udGet("seeds",[]).filter(s=>s.id!==id));render()});
ACTS.stest=id=>modal("🧪 Çimlenme testi",`<div class="grid2"><div class="fld"><label>Denenen tohum</label><input id="tN" type="number" value="10"></div><div class="fld"><label>Çimlenen</label><input id="tO" type="number"></div></div><button class="btn full" id="tS">Kaydet</button>`,(w,close)=>{
  w.querySelector("#tS").onclick=()=>{const n=+w.querySelector("#tN").value,o=+w.querySelector("#tO").value;if(!n||o>n||o<0){toast("Sayıları kontrol edin");return}
    const S=udGet("seeds",[]).map(s=>s.id===id?Object.assign({},s,{tests:[...(s.tests||[]),{d:today(),n,ok:o}]}):s);udSet("seeds",S);close();render()}});

/* ===================== TOPRAK ANALİZİ ===================== */
TITLES.toprakanaliz="🧪 Toprak Analizi";
const SOILF=[["ph","pH","",[[5.5,"r","Kuvvetli asidik: kireç ihtiyacı olabilir; birçok besin bağlanır."],[6.5,"a","Hafif asidik: çoğu sebze için iyi; patates, çilek, ahududu sever."],[7.5,"g","Nötr: çoğu bitki için ideal."],[8.5,"a","Hafif alkali (kireçli): demir-çinko eksikliği görülebilir; organik madde ekleyin, asit seven bitkilerde kükürt kullanın."],[99,"r","Kuvvetli alkali: ciddi besin bağlanması; uzman önerisi alın."]]],
 ["ec","Tuzluluk (EC)","dS/m",[[2,"g","Tuzsuz."],[4,"a","Hafif tuzlu: hassas bitkilerde (fasulye, çilek, havuç) verim düşer; bol suyla yıkayın, drenajı iyileştirin."],[8,"r","Orta tuzlu: yalnız dayanıklı bitkiler (pancar, ıspanak, nar, zeytin) iyi yetişir."],[99,"r","Çok tuzlu: ıslah gerekir."]]],
 ["lime","Kireç","% CaCO₃",[[1,"g","Az kireçli."],[5,"g","Orta kireçli: sorun yok."],[15,"a","Fazla kireçli: demir eksikliği (genç yaprak sararması) riski; şelatlı demir ve organik madde."],[99,"r","Çok fazla kireçli: asit seven bitkiler (turunçgil, çilek, ahududu) zorlanır."]]],
 ["om","Organik madde","%",[[1,"r","Çok az: her yıl bol kompost/yanmış gübre (m²'ye 5-6 kg) ekleyin."],[2,"a","Az: m²'ye 3-4 kg kompost ekleyin, malç yapın."],[3,"g","Orta: yıllık 2-3 kg/m² kompost ile koruyun."],[99,"g","İyi/yüksek: toprak canlı ve verimli."]]],
 ["p","Fosfor (P, Olsen)","ppm",[[8,"r","Düşük: köklenme ve çiçeklenme zayıf olur; fosforlu gübre (DAP, TSP) veya kemik unu."],[20,"g","Yeterli."],[999,"a","Yüksek: fosforlu gübre vermeyin; çinko alımını engelleyebilir."]]],
 ["k","Potasyum (K)","ppm",[[100,"r","Düşük: meyve kalitesi düşer; potasyum sülfat veya odun külü (az)."],[300,"g","Yeterli."],[9999,"a","Yüksek: potasyumlu gübreye gerek yok."]]]];
VIEWS.toprakanaliz=()=>{const H=udGet("soil",[]),last=H[H.length-1]||{};
  return `<div class="alert b"><span class="ic">🧪</span><div>İl/ilçe tarım müdürlükleri ve ziraat odalarının laboratuvarlarında toprak analizi yaptırabilirsiniz. Sonuçları aşağıya girin veya raporun fotoğrafını yükleyin; ne anlama geldiğini ve ne yapmanız gerektiğini açıklayalım.</div></div>
  <div class="card"><h3 style="margin-top:0">📝 Değerleri girin</h3>
   <div class="grid2">${SOILF.map(f=>`<div class="fld"><label>${f[1]}${f[2]?" ("+f[2]+")":""}</label><input id="so_${f[0]}" type="number" step="0.01" inputmode="decimal" value="${last[f[0]]??""}"></div>`).join("")}</div>
   <div class="fld"><label>Bünye (tekstür)</label><select id="so_tex">${["","Kumlu","Tınlı","Killi-tınlı","Killi"].map(t=>`<option ${last.tex===t?"selected":""}>${t}</option>`).join("")}</select></div>
   <button class="btn full" data-act="soEval">🔍 Yorumla ve kaydet</button></div>
  <div id="soOut">${last.d?soilEval(last):""}</div>
  ${CAP.sample?`<div class="card"><h3 style="margin-top:0">📷 Rapor fotoğrafından yorum</h3><p class="sm">Laboratuvar raporunun net bir fotoğrafını yükleyin (PDF ise ekran görüntüsü alın).</p><input type="file" id="soF" accept="image/*" multiple><button class="btn full" id="soAI" style="margin-top:8px">🤖 Raporu yorumla</button><div id="soAIo"></div></div>`:""}
  ${H.length>1?`<h3>🕓 Geçmiş analizler</h3><table class="t"><tr><th>Tarih</th><th>pH</th><th>OM%</th><th>Kireç%</th><th>P</th><th>K</th></tr>${H.slice().reverse().map(h=>`<tr><td>${fmtD(h.d)}</td><td>${h.ph??"-"}</td><td>${h.om??"-"}</td><td>${h.lime??"-"}</td><td>${h.p??"-"}</td><td>${h.k??"-"}</td></tr>`).join("")}</table>`:""}`;
};
function soilEval(h){
  const rows=SOILF.filter(f=>h[f[0]]!=null&&h[f[0]]!=="").map(f=>{const v=+h[f[0]];const r=f[3].find(x=>v<x[0]);return `<div class="alert ${r[1]==="g"?"g":r[1]}"><span class="ic">${r[1]==="g"?"✅":r[1]==="a"?"⚠️":"⛔"}</span><div><b>${f[1]}: ${v}${f[2]?" "+f[2]:""}</b><br><span class="sm">${r[2]}</span></div></div>`}).join("");
  let soilT=null;if(h.ph!=null&&h.ph!==""){soilT=+h.ph>7.5||(+h.lime||0)>5?"kireçli":+h.ph<6.3?"asidik":"nötr"}
  const fit=soilT?PLANTS.filter(p=>{const r=REQ[p.id]||{};return soilT==="kireçli"?r.soil==="asit":soilT==="asidik"?r.soil==="kirec":false}).map(p=>p.n):[];
  return `<h3>📋 Yorum (${fmtD(h.d)})</h3>${rows}${h.tex?`<div class="alert b"><span class="ic">🪱</span><div class="sm"><b>${esc(h.tex)} toprak:</b> ${h.tex==="Kumlu"?"suyu ve besini tutmaz; sık ve az sulama, bol kompost.":h.tex==="Killi"?"ağır ve su tutar; ıslakken işlemeyin, kompost ve yükseltilmiş yatak.":"dengeli; organik maddeyi koruyun."}</div></div>`:""}
  ${soilT?`<div class="card sm">Toprak sınıfı: <b>${soilT}</b>. ${fit.length?"Dikkat isteyen bitkiler: "+fit.join(", ")+".":""} ${LOC.soil!==soilT?`<button class="btn sm" data-act="soApply" data-arg="${soilT}" style="margin-top:6px">📍 Konum profilime "${soilT}" olarak kaydet</button>`:"✅ Konum profilinize işli."}</div>`:""}`;
}
ACTS.soEval=()=>{const h={d:today()};SOILF.forEach(f=>{const v=$("#so_"+f[0]).value;if(v!=="")h[f[0]]=+v});h.tex=$("#so_tex").value;
  if(Object.keys(h).length<3&&!h.tex){toast("En az bir değer girin");return}
  const H=udGet("soil",[]).slice();if(H.length&&H[H.length-1].d===h.d)H[H.length-1]=h;else H.push(h);udSet("soil",H);$("#soOut").innerHTML=soilEval(h)};
ACTS.soApply=t=>{LOC.soil=t;saveLoc();toast("Toprak türü kaydedildi; uygunluk listesi güncellendi");render()};
AFTER.toprakanaliz=()=>{const b=$("#soAI");if(!b)return;b.onclick=async()=>{const fs=[...($("#soF").files||[])].slice(0,3);if(!fs.length){toast("Rapor fotoğrafı seçin");return}
  const o=$("#soAIo");b.disabled=true;o.innerHTML=`<div class="msg a" style="display:block"><div class="bb"><span class="dots">Rapor okunuyor</span></div></div>`;
  try{const imgs=[];for(const f of fs)imgs.push((await resizeImage(f,1600,.9)).blob);
    const prompt=`Sen toprak bilimi ve bitki besleme uzmanı bir ziraat mühendisisin. Türkçe yaz. ${locPromptText()}\nEkteki toprak analiz raporunu oku. Okuyamadığın değerleri uydurma, "okunamadı" de.\n## 📋 Okunan değerler (tablo: parametre | değer | birim | değerlendirme)\n## 🩺 Genel durum\n## ✅ Yapılacaklar (gübreleme önerisi m² başına; organik seçenekler önce; kimyasal için yalnızca gübre türü)\n## 🌱 Bu toprağa uygun / zorlanacak bitkiler\n## ⚠️ Dikkat\nKısa ve uygulanabilir ol.`;
    const r=await CAP.sample(prompt,{images:imgs,modelTier:"complex",cache:false,onText:({text})=>{o.innerHTML=`<div class="msg a" style="display:block"><div class="bb" style="max-width:100%">${md(text)}</div></div>`}});
    o.innerHTML=`<div class="msg a" style="display:block"><div class="bb" style="max-width:100%">${md(r.text)}${ttsBtn(r.text)}</div></div>`;
    const H=udGet("soil",[]).slice();H.push({d:today(),ai:plainText(r.text).slice(0,1500)});udSet("soil",H);
  }catch(e){o.innerHTML=`<div class="alert a"><span class="ic">ℹ️</span><div>${e&&e.code==="rate_limited"?"Yoğunluk var, biraz sonra deneyin.":"Rapor yorumlanamadı."}</div></div>`}
  b.disabled=false}};
