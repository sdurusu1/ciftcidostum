/* ===================== ACEMİ DOSTU: günlük işler, evre, uyarılar, ilk bahçe, karne ===================== */
const lcT=s=>String(s||"").toLocaleLowerCase("tr");
const doyOf=d=>{const x=new Date(d);return Math.floor((x-new Date(x.getFullYear(),0,0))/864e5)};
const logsOf=(g,t)=>(g.logs||[]).filter(l=>!t||l.t===t);
const lastLog=(g,f)=>{const L=(g.logs||[]).filter(f).map(l=>l.d).sort();return L.length?L[L.length-1]:null};
const hasTxt=(g,re)=>(g.logs||[]).some(l=>re.test(lcT(l.txt)));
const STAKE=new Set(["domates","salatalik","fasulye","bezelye","borulce","kivi","kavun"]);
const TENDER=id=>{const r=REQ[id]||{};return r.t==="warm"||(r.hard!=null&&r.hard>-3)};
function isBodur(g){return /bodur|çeri|cherry|determinate/i.test(g.cesit||"")||(VARS.domates||[]).some(v=>v.n===g.cesit&&/bodur|çeri/i.test((v.t||"")+" "+(v.d||"")))}

/* ---- Evre ---- */
function stageOf(g){
  const p=P(g.pid);if(!p)return null;const age=daysSince(g.date),tree=TREES.includes(p.sh)||["herb2"].includes(p.sh)||/yıl/.test(p.sure);
  if(g.stage!=null&&g.stageD&&daysSince(g.stageD)<30)return {si:g.stage,tree,age,manual:true,pr:g.stage/4};
  if(!tree){const m=p.sure.match(/(\d+)\D+(\d+)?/);if(!m||/ay\b/.test(p.sure))return {si:Math.min(4,Math.floor(age/30)+1),tree:false,age,pr:Math.min(1,age/120)};
    const lo=+m[1],hi=+m[2]||lo;const pr=Math.min(1,age/lo);const tp=/^dikimden|arpacık/i.test(p.sure)||g.fide;const si=age>=lo?4:tp?(age<lo*0.4?2:3):age<7?1:Math.min(3,1+Math.floor(age/lo*3));
    return {si,tree:false,age,lo,hi,pr,left:Math.max(0,lo-age)}}
  let si;const hv=shiftM(p.hv,p,"hv");
  if(age<45)si=age<14?0:1;else if(hv.includes(CM))si=4;else if([12,1,2].includes(CM))si=-1;else if([3,4].includes(CM))si=3;else si=2;
  return {si,tree:true,age,pr:si<0?0:si/4};
}
function stageCard(g){
  const S=stageOf(g),p=P(g.pid);if(!S||!p)return "";
  if(S.si<0)return `<div class="card"><b>❄️ Kış dinlenmesi</b><p class="sm">Ağaç yapraksız ve uyku halinde; bu normaldir. Kış budaması, kireç badanası ve kışlık ilaçlama (Bordo bulamacı) zamanı.</p><button class="btn ghost sm" data-go="prune">✂️ Budama şemaları</button></div>`;
  const T=S.tree?STAGE_T.tree:STAGE_T.veg,E=(S.tree?STAGE_EXP.tree:STAGE_EXP.veg)[S.si];
  return `<div class="card"><div class="row"><div style="width:96px;flex:none;border-radius:14px;overflow:hidden">${stageSVG(p,S.si)}</div><div style="flex:1">
   <b>Şu an: ${T[S.si]}</b> <span class="xs mut">${S.manual?"(sizin seçiminiz)":S.tree?"(mevsime göre)":"(dikim tarihinize göre, "+S.age+". gün)"}</span>
   ${!S.tree&&S.lo?`<div class="prog" style="margin:8px 0"><i style="width:${S.pr*100}%"></i></div><span class="sm mut">${S.left>0?`Hasada ~${S.left}-${S.hi-S.age} gün (rehberde ${esc(p.sure)})`:"🧺 Hasat dönemi: olgunluk işaretlerine bakın"}</span>`:""}</div></div>
   <div class="alert g" style="margin:10px 0 4px"><span class="ic">✅</span><div class="sm"><b>Normal:</b> ${esc(E.ok)}</div></div>
   <div class="alert a" style="margin:4px 0"><span class="ic">⚠️</span><div class="sm"><b>Endişe verici:</b> ${esc(E.bad)} <a data-go="kurtar">→ Acil kurtarma</a></div></div>
   ${p.st[S.si]?`<p class="sm"><b>Bu aşamada:</b> ${esc(p.st[S.si])}</p>`:""}
   <div class="row wrap" style="gap:4px;margin-top:6px"><span class="xs mut">Aşama farklı mı?</span>${T.map((t,i)=>`<button class="chip ${i===S.si?"on":""}" style="font-size:12px;padding:4px 8px" data-act="gstage" data-arg="${i}">${t}</button>`).join("")}</div>
   ${S.si===4&&MATURE[p.id]?`<button class="btn full sm" style="margin-top:8px" data-go="hasat:${p.id}">🧺 Hasat zamanı geldi mi? Kontrol et</button>`:""}</div>`;
}
ACTS.gstage=i=>{const g=G.plants.find(x=>x.id===curView().a);if(!g)return;g.stage=+i;g.stageD=today();savePlant(g);render()};

/* ---- Günlük işler ---- */
function bulDays(n){if(!BUL||bulAge()>8)return [];const t=today();return (BUL.days||[]).filter(x=>String(x.d).slice(0,10)>=t).slice(0,n||3)}
const rainy=x=>/yağmur|sağanak|kar|yağış/i.test(x.sky||"")||(x.rain!=null&&x.rain>=5);
function todayTasks(){
  const T=[],D=bulDays(3),frost=D.filter(x=>x.min<=2),heat=D.filter(x=>x.max>=35),rain2=D.slice(0,2).some(rainy);
  G.plants.forEach(g=>{const p=P(g.pid);if(!p)return;const nm=g.nick||g.name,S=stageOf(g),age=daysSince(g.date),annual=S&&!S.tree,per=S&&S.tree;
    const add=(k,e,t,d,o)=>T.push(Object.assign({id:g.id+":"+k,g:g.id,e,t,d,nm},o||{}));
    if(age<0)return;
    const w=nextWater(g);
    if(age<=2&&!logsOf(g,"su").some(l=>l.d>=g.date))add("can","🚿","Can suyu verin",`${nm} yeni dikildi; bol su toprağı köke oturtur.`,{log:["su","Can suyu"],pri:9});
    else if(w&&w.due<=0){if(rain2&&g.place!=="Saksı (iç mekân)"&&g.place!=="Sera")add("su","🌧️","Sulamayı erteleyin",`${nm}: bültende önümüzdeki 2 günde yağış var. Toprağı parmakla kontrol edin.`,{pri:4});
      else add("su","💧","Sulayın",`${nm}: son sulama ${daysSince(w.last)} gün önce. Önce parmak testi: 3-5 cm derinlik kuruysa sulayın.`,{log:["su",""],pri:8})}
    if(frost.length&&TENDER(p.id)&&!["Saksı (iç mekân)","Sera"].includes(g.place))add("don","❄️","Dona karşı örtün",`${fmtD(frost[0].d)} gecesi ${Math.round(frost[0].min)}°C bekleniyor (bülten). ${nm} için akşam örtü/tülbent; saksıyı duvar dibine çekin.`,{pri:10,how:"don"});
    if(heat.length&&annual)add("sicak","🥵","Sıcak dalgası önlemi",`${fmtD(heat[0].d)} ${Math.round(heat[0].max)}°C bekleniyor. ${nm}: sabah erken derin sulama, malç, öğlen gölge file.`,{pri:7});
    if(STAKE.has(p.id)&&!(p.id==="domates"&&isBodur(g))&&age>=3&&age<=40&&!hasTxt(g,/sırık|kazık|destek|ağ/))add("sirik","🪵","Sırık/destek kurun",`${nm} büyümeden kurun; sonra çakılan kazık köke zarar verir.`,{log:["not","Sırık/destek kuruldu"],how:"kazik",pri:6});
    if(p.id==="domates"&&!isBodur(g)&&age>=14&&[5,6,7,8,9].includes(CM)){const l=lastLog(g,l=>/koltuk/.test(lcT(l.txt)));if(!l||daysSince(l)>=7)add("koltuk","✂️","Koltuk alın",`${nm}: yaprak koltuklarındaki yan sürgünleri küçükken parmakla kırın.`,{log:["budama","Koltuk alındı"],how:"koltuk",pri:5})}
    if(annual&&age>=10&&age<=45&&[4,5,6,7,8].includes(CM)&&!hasTxt(g,/malç/))add("malc","🍂","Malç serin",`${nm} dibine 5-10 cm saman/yaprak; nem korunur, ot azalır.`,{log:["not","Malç serildi"],how:"malc",pri:3});
    if(annual&&age>=21&&[4,5,6,7,8,9].includes(CM)&&!["turp","roka","semizotu","fasulye","bezelye","nohut","bakla","borulce"].includes(p.id)){const l=lastLog(g,l=>l.t==="gubre");if(daysSince(l||g.date)>=21)add("gubre","🌿","Gübreleyin",`${nm}: son gübre ${l?daysSince(l)+" gün önce":"hiç verilmemiş"}. ${(p.bk.find(b=>/gübre/i.test(b))||"")}`,{log:["gubre",""],pri:4})}
    if(annual&&S.lo&&age>=S.lo-3)add("hasat","🧺","Hasat kontrolü",`${nm} ${age}. günde; olgunluk işaretlerine bakın.`,{go:"hasat:"+p.id,pri:7});
    if(per&&shiftM(p.hv,p,"hv").includes(CM)&&age>365)add("hasat","🧺","Hasat dönemi",`${nm} için hasat ayı. Olgunluk işaretlerine bakın.`,{go:"hasat:"+p.id,pri:5});
    if(per&&[12,1,2].includes(CM)&&["tree","grape"].includes(p.sh)&&!logsOf(g,"budama").some(l=>daysSince(l.d)<120))add("budama","✂️","Kış budaması",`${nm}: yapraksız dönem budama zamanı (kayısı, kiraz, zeytin hariç: onlar hasat sonrası/ilkbahar).`,{go:"prune",pri:3});
    const lf=lastLog(g,l=>!!l.img);if(age>=7&&(!lf||daysSince(lf)>=7))add("foto","📸","Haftalık fotoğraf kontrolü",`${nm}: fotoğraf çekin; yapay zekâ sağlık durumunu değerlendirsin.`,{act:"gcheck",pri:2});
  });
  return T.sort((a,b)=>(b.pri||0)-(a.pri||0));
}
const doneKey=()=>"cd_done_"+today();
function streak(){return LS.get("cd_streak",{d:"",n:0})}
function bumpStreak(){const s=streak(),t=today();if(s.d===t)return;const y=new Date(Date.now()-864e5).toISOString().slice(0,10);LS.set("cd_streak",{d:t,n:s.d===y?s.n+1:1})}
function todayCard(full){
  const T=todayTasks(),done=LS.get(doneKey(),{}),open=T.filter(t=>!done[t.id]),st=streak();
  if(!G.plants.length){const s=LS.get("cd_starter",null);
    return `<div class="card" style="border:2px solid var(--g5)"><b>☀️ Bugün ne yapmalıyım?</b>
    ${s?`<p class="sm">İlk bahçe planınız hazır (${s.ids.map(i=>P(i).e).join(" ")}). Sıradaki adım: <b>${esc(starterNext(s))}</b></p><button class="btn full sm" data-go="ilkbahce">Planıma git →</button>`
    :`<p class="sm">Bahçenizde henüz bitki yok. Hiç bilmiyorsanız 3 soruluk <b>İlk Bahçem</b> ile başlayın: size kesin tutacak bitkileri ve adım adım planı çıkaralım.</p><button class="btn full" data-go="ilkbahce">🌱 İlk bahçemi kur</button>`}
    <ul class="clean okl" style="margin-top:8px">${CAL[CM].t.slice(0,2).map(t=>`<li class="sm">${esc(t)}</li>`).join("")}</ul></div>`}
  const list=full?T:T.slice(0,4);
  return `<div class="card" style="border:2px solid var(--g5)"><div class="row"><b style="flex:1">☀️ Bugün ne yapmalıyım?</b>${st.n>1?`<span class="tag a">🔥 ${st.n} gün seri</span>`:""}</div>
   ${!T.length?`<p class="sm">Bugün bahçenizde acil bir iş yok. 🌿 Bir tur atıp bitkilerinize bakın; ${esc(CAL[CM].t[0]||"")}</p>`:
   `<div style="margin-top:6px">${list.map(t=>`<div class="row" style="align-items:flex-start;padding:7px 0;border-bottom:1px solid var(--line);${done[t.id]?"opacity:.5":""}">
     <button data-act="tdone" data-arg="${esc(t.id)}" style="width:30px;height:30px;border-radius:9px;border:2px solid var(--g5);flex:none;font-size:17px;background:${done[t.id]?"var(--g5)":"#fff"};color:#fff">${done[t.id]?"✓":""}</button>
     <div style="flex:1"><b class="sm">${t.e} ${esc(t.t)}</b><div class="xs mut">${esc(t.d)}</div>
     <div class="row wrap" style="gap:4px;margin-top:3px">${t.how?`<button class="chip" style="font-size:11.5px;padding:3px 8px" data-go="nasil:${t.how}">Nasıl yapılır?</button>`:""}${t.go?`<button class="chip" style="font-size:11.5px;padding:3px 8px" data-go="${t.go}">Aç →</button>`:""}${t.act?`<button class="chip" style="font-size:11.5px;padding:3px 8px" data-act="${t.act}" data-arg="${t.g}">📸 Kontrol et</button>`:""}</div></div></div>`).join("")}</div>
   ${!full&&T.length>4?`<button class="btn ghost full sm" style="margin-top:6px" data-go="bugun">Tümünü gör (${T.length}) →</button>`:""}
   <p class="xs mut" style="margin-top:6px">${open.length?open.length+" iş kaldı.":"🎉 Bugünkü işler tamam!"} İşaretlediğiniz sulama, gübre ve budama işleri günlüğe de yazılır.</p>`}</div>`;
}
ACTS.tdone=id=>{const d=LS.get(doneKey(),{});const T=todayTasks().find(t=>t.id===id);
  if(d[id]){delete d[id]}else{d[id]=1;bumpStreak();if(T&&T.log){const g=G.plants.find(x=>x.id===T.g);if(g){g.logs=g.logs||[];g.logs.push({t:T.log[0],d:new Date().toISOString(),txt:T.log[1]});savePlant(g)}}}
  LS.set(doneKey(),d);const y=scrollY;render();scrollTo(0,y)};
TITLES.bugun="☀️ Bugün Yapılacaklar";
VIEWS.bugun=()=>todayCard(true)+`<div class="alert b"><span class="ic">ℹ️</span><div class="sm">Liste; bahçenize eklediğiniz bitkilerin dikim tarihinden, günlük kayıtlarınızdan, konumunuzun MGM iklim verisinden ve haftalık MGM tahmin bülteninden hesaplanır.</div></div>`;

/* ---- Ekleme anında hata önleyici uyarılar ---- */
function addWarnings(g){
  const p=P(g.pid);if(!p)return [];const W=[],c=climate(),r=REQ[p.id]||{},d=doyOf(g.date),inside=["Sera","Saksı (iç mekân)"].includes(g.place);
  const s=suit(p);if(s.lv===0)W.push(["r","Konumunuzda önerilmez",(s.why.find(w=>/⛔|⚠️/.test(w))||s.why[0]||"").replace(/^[⛔⚠️\s]+/,"")]);
  if(r.t==="warm"&&!inside&&!c.rare){const T=c.lastF+(r.late||10);if(d<T)W.push(["r","Çok erken: don riski",`${locShort()} için son don ortalama ${doy2date(c.lastF)}. ${p.n} için güvenli dışarı dikim ${doy2date(T)} sonrası (${c.src}). ${Math.round(T-d)} gün bekleyin veya örtü altında dikin.`])}
  if(r.t==="warm"&&!inside&&c.firstF<380&&r.days&&d+r.days>c.firstF)W.push(["a","Mevsim yetmeyebilir",`${p.n} ~${r.days} günde ürün verir; ilk don ortalama ${doy2date(c.firstF)}. Bu tarihte dikerseniz hasat süresi kısalır.`]);
  if(g.cesit&&typeof varSuit==="function"){const v=(VARS[p.id]||[]).find(v=>v.n===g.cesit);if(v){const vs=varSuit(p,v);if(vs.lv<=1)W.push(["a",`Çeşit uyarısı: ${v.n}`,(vs.why||[]).join(" ")||"Bu çeşit konumunuzda zorlanabilir."])}}
  const m=new Date(g.date).getMonth()+1,ok=[...shiftM(p.sow,p,"sow"),...shiftM(p.pl,p,"pl")];if(ok.length&&!ok.includes(m)&&!inside&&daysSince(g.date)<=0)W.push(["a","Ekim/dikim ayı dışında",`${p.n} için konumunuza göre uygun aylar: ${[...new Set(ok)].sort((a,b)=>a-b).map(x=>AY[x-1]).join(", ")}.`]);
  const bad=p.dusman.map(lcT);G.plants.filter(o=>o.id!==g.id&&o.place===g.place&&P(o.pid)).forEach(o=>{const on=lcT(P(o.pid).n.split(/[ &]/)[0]);if(bad.some(b=>b.includes(on)))W.push(["a","Kötü komşu",`${p.n} ile bahçenizdeki ${P(o.pid).n} aynı alanda (${g.place}) iyi anlaşmaz. Rehber: ${p.dusman.join(", ")}.`])});
  return W;
}
function warnThen(W,go){modal("⚠️ Eklemeden önce",`${W.map(w=>`<div class="alert ${w[0]}"><span class="ic">${w[0]==="r"?"⛔":"⚠️"}</span><div class="sm"><b>${esc(w[1])}</b><br>${esc(w[2])}</div></div>`).join("")}<div class="row" style="margin-top:12px"><button class="btn ghost" data-x style="flex:1">Vazgeç</button><button class="btn" id="wGo" style="flex:1">Yine de ekle</button></div>`,(w,close)=>{w.querySelector("#wGo").onclick=()=>{close();go()}})}

/* ---- İlk bahçem (acemi modu) ---- */
const PREF={salata:["🥬","Salata & yeşillik",["marul","roka","ispanak","pazi","semizotu"]],dombib:["🍅","Domates-biber",["domates","biber","patlican"]],ot:["🌿","Baharat & ot",["feslegen","nane","maydanoz","kekik","dereotu","frenksogani"]],kabak:["🥒","Kabak, salatalık, fasulye",["kabak","salatalik","fasulye","bezelye","borulce"]],kok:["🥕","Kök & soğan",["turp","havuc","pancar","patates","sogan","sarimsak"]],meyve:["🍓","Meyve",["cilek","ahududu","bogurtlen","incir","nar","erik","ayva","dut","frenkuzumu","hunnap"]]};
let IB=LS.get("cd_ibform",{alan:"kucuk",vakit:"orta",pref:["salata","dombib","ot"]});
function starterPick(f){
  const n={balkon:4,kucuk:5,orta:6,buyuk:8}[f.alan]||5,maxD=f.vakit==="az"?1:f.vakit==="orta"?2:3;
  const pref=new Set(f.pref.flatMap(k=>PREF[k][2]));
  const near=m=>{for(let i=0;i<4;i++){if(m.includes(((CM-1+i)%12)+1))return 4-i}return -1};
  const ok=PLANTS.filter(p=>p.d<=maxD&&(f.alan!=="balkon"||POT[p.id])&&!["findik","kivi","kestane","ceviz","antepfistigi"].includes(p.id)&&!(f.alan!=="buyuk"&&TREES.includes(p.sh)&&!["cane","berry"].includes(p.sh)))
    .map(p=>{const s=suit(p);const sown=[...shiftM(p.sow,p,"sow"),...shiftM(p.pl,p,"pl")];return {p,s,pr:pref.has(p.id),sc:(LOC.set?s.lv*3:6)+(p.d===1?3:0)+near(sown)*1.5}}).filter(x=>x.s.lv>=1).sort((a,b)=>b.sc-a.sc);
  const out=[],G=f.pref.map(k=>ok.filter(x=>PREF[k][2].includes(x.p.id)));let i=0;
  while(out.length<n&&G.some(g=>g.length)){const g=G[i%G.length];const x=g.shift();if(x&&!out.includes(x.p.id))out.push(x.p.id);i++}
  ok.forEach(x=>{if(out.length<n&&!out.includes(x.p.id))out.push(x.p.id)});return out;
}
function starterSteps(ids){const S=[],started=new Set();const st0={};for(let i=0;i<11;i++){const m=((CM-1+i)%12)+1,mm=[];
  ids.forEach(id=>{const p=P(id);if(shiftM(p.sow,p,"sow").includes(m)&&!started.has(id+"s")){started.add(id+"s");started.add(id);st0[id]=st0[id]!=null?st0[id]:i;mm.push(`🌰 ${p.e} ${p.n} tohumu ek${REQ[id]&&REQ[id].pre?" (viyolede, içeride)":""}`)}if(shiftM(p.pl,p,"pl").includes(m)&&!started.has(id+"p")&&(!shiftM(p.sow,p,"sow").length||started.has(id+"s")||!REQ[id]||!REQ[id].pre)){started.add(id+"p");started.add(id);st0[id]=st0[id]!=null?st0[id]:i;mm.push(`🪴 ${p.e} ${p.n} ${REQ[id]&&REQ[id].pre?"fidesini dışarı dik (kendi fideniz veya fideciden)":"fide/fidan dik"}`)}else if(shiftM(p.hv,p,"hv").includes(m)&&started.has(id)&&i>st0[id]&&!started.has(id+"h")&&(started.add(id+"h")||1))mm.push(`🧺 ${p.e} ${p.n} hasat`)});
  if(i===0)mm.unshift("🛒 Alışveriş listesini çıkar, toprağı belle, m² başına 2-4 kg kompost karıştır");S.push([m,mm])}return S}
function starterNext(s){const st=starterSteps(s.ids);for(const [m,a] of st)if(a.length)return AY[m-1]+": "+a[0].replace(/^\S+\s/,"");return "Toprağı hazırlayın"}
TITLES.ilkbahce="🌱 İlk Bahçem";
VIEWS.ilkbahce=()=>{const s=LS.get("cd_starter",null);const f=IB;
  const res=s?s.ids:null;
  return `<div class="hero" style="background:linear-gradient(140deg,#2a6a3f,#52a868 60%,#a9d8a8)"><div class="big">🌱</div><h2>Hiç bilmeyenler için</h2><p>3 soruya cevap verin; konumunuzda <b>tutma ihtimali en yüksek</b>, bakımı kolay bitkileri ve ay ay ne yapacağınızı çıkaralım.</p></div>
  ${!LOC.set?`<div class="alert a"><span class="ic">📍</span><div class="sm">Önce <a data-go="konum">konumunuzu</a> girerseniz seçim sizin ilinizin, ilçenizin ve rakımınızın MGM iklim verisine göre yapılır.</div></div>`:""}
  <div class="card"><b>1. Ne kadar yeriniz var?</b><div class="chips" style="margin-top:6px">${[["balkon","🪴 Balkon/saksı"],["kucuk","🟩 Küçük (<10 m²)"],["orta","🟩🟩 Orta (10-50 m²)"],["buyuk","🌳 Büyük (50 m²+)"]].map(([k,t])=>`<button class="chip ${f.alan===k?"on":""}" data-act="ibset" data-arg="alan|${k}">${t}</button>`).join("")}</div>
  <b style="display:block;margin-top:10px">2. Haftada ne kadar vaktiniz var?</b><div class="chips" style="margin-top:6px">${[["az","⏱️ 1 saatten az"],["orta","⏱️ 1-3 saat"],["cok","⏱️ 3 saat+"]].map(([k,t])=>`<button class="chip ${f.vakit===k?"on":""}" data-act="ibset" data-arg="vakit|${k}">${t}</button>`).join("")}</div>
  <b style="display:block;margin-top:10px">3. Neleri seve seve yersiniz? (birden fazla)</b><div class="chips" style="margin-top:6px;flex-wrap:wrap">${Object.entries(PREF).map(([k,v])=>`<button class="chip ${f.pref.includes(k)?"on":""}" data-act="ibpref" data-arg="${k}">${v[0]} ${v[1]}</button>`).join("")}</div>
  <button class="btn full" style="margin-top:12px" data-act="ibgo">✨ Bana bahçemi çıkar</button></div>
  ${res?`<h2>🎯 Sizin başlangıç setiniz</h2>${res.map(id=>{const p=P(id),S=suit(p),pd=plantDates(p);return `<div class="card"><div class="row"><div style="width:64px;flex:none">${plantSVG(p)}</div><div style="flex:1"><b>${p.e} ${esc(p.n)}</b> <span class="tag ${LV[S.lv].c}">${LV[S.lv].e} ${LV[S.lv].n}</span>${p.d===1?` <span class="tag">Kolay</span>`:""}
     <div class="xs mut">${esc(p.sure)} · ${esc(p.sun)}${f.alan==="balkon"&&POT[id]?` · saksı ${POT[id].L} L`:""}</div></div></div>
     ${pd.slice(0,2).map(x=>`<div class="xs" style="margin-top:4px"><b>${x[0]}:</b> ${esc(x[1])}</div>`).join("")}
     ${(()=>{const b=bestVars(p,1)[0];return b&&b.s.lv>=2?`<div class="xs" style="margin-top:4px">🧬 Önerilen çeşit: <b>${esc(b.v.n)}</b></div>`:""})()}
     <div class="row wrap" style="margin-top:6px;gap:6px"><button class="btn sm ghost" data-go="plant:${id}">📚 Nasıl yetişir</button><button class="btn sm ghost" data-act="addFrom" data-arg="${id}">➕ Bahçeme ekle</button></div></div>`}).join("")}
  <h2>🗓️ Ay ay ne yapacaksınız</h2><div class="card">${starterSteps(res).map(([m,a])=>`<div style="padding:6px 0;border-bottom:1px solid var(--line)"><b>${AY[m-1]}${m===CM?" (bu ay)":""}</b>${a.length?`<ul class="clean" style="margin:4px 0 0">${a.map(x=>`<li class="sm">${esc(x)}</li>`).join("")}</ul>`:`<div class="xs mut">Bakım: sulama, ot alma, gözlem</div>`}</div>`).join("")}</div>
  <div class="grid2" style="margin-top:10px"><button class="tile" data-go="alisveris"><span class="e">🛒</span><b>Alışveriş listesi</b><span>Kaç tohum, fide, malzeme</span></button><button class="tile" data-act="ibics"><span class="e">📆</span><b>Takvime ekle</b><span>Ekim/dikim hatırlatmaları</span></button><button class="tile" data-go="nasil"><span class="e">🎬</span><b>Nasıl yapılır</b><span>Adım adım kartlar</span></button><button class="tile" data-go="learn"><span class="e">🎓</span><b>Bahçecilik 101</b><span>12 kısa ders</span></button></div>
  <p class="xs mut">Seçim; bitkinin zorluk derecesi, konumunuza uygunluğu (MGM iklim verisi), ekim zamanının yakınlığı ve tercihlerinizle yapılır.</p>`:""}`};
ACTS.ibset=a=>{const [k,v]=a.split("|");IB[k]=v;LS.set("cd_ibform",IB);render()};
ACTS.ibpref=k=>{const s=new Set(IB.pref);s.has(k)?s.delete(k):s.add(k);IB.pref=[...s];LS.set("cd_ibform",IB);const y=scrollY;render();scrollTo(0,y)};
ACTS.ibgo=()=>{if(!IB.pref.length){toast("En az bir tercih seçin");return}LS.set("cd_starter",{ids:starterPick(IB),f:IB,d:today()});render();setTimeout(()=>{const h=[...document.querySelectorAll("h2")][1];if(h)h.scrollIntoView({behavior:"smooth"})},60)};
ACTS.ibics=()=>{const s=LS.get("cd_starter",null);if(s)deliverICS(s.ids.flatMap(id=>plantEvents(P(id))),"ilk-bahcem")};

/* ---- Hasat karnesi & rozetler ---- */
TITLES.karne="🏆 Hasat Karnesi";
let KY=NOW.getFullYear();
function badges(){
  const L=udGet("ledger",[]),hv=L.filter(e=>e.t==="hasat"),kg=hv.reduce((s,e)=>s+(e.kg||0),0),logs=G.plants.flatMap(g=>g.logs||[]);
  const spp=new Set(G.plants.map(g=>g.pid).filter(Boolean)).size,photos=logs.filter(l=>l.img).length,water=logs.filter(l=>l.t==="su").length,checks=logs.filter(l=>l.score!=null).length;
  const B=[["🌱","İlk fide","Bahçenize ilk bitkiyi eklediniz",G.plants.length>=1],["🧺","İlk hasat","İlk hasadı kaydettiniz",hv.length>0||logs.some(l=>l.t==="hasat")],["🏋️","10 kg","Toplam 10 kg hasat",kg>=10],["🚜","50 kg","Toplam 50 kg hasat",kg>=50],["🏅","100 kg","Toplam 100 kg hasat",kg>=100],
   ["🌈","Çeşitlilik","5 farklı bitki yetiştirin",spp>=5],["🌍","Bahçe ustası","10 farklı bitki",spp>=10],["📸","Gözlemci","10 fotoğraf kaydı",photos>=10],["🩺","Sağlık takipçisi","4 haftalık kontrol",checks>=4],["💧","Su ustası","20 sulama kaydı",water>=20],
   ["🔥","Bir hafta seri","7 gün üst üste günlük işleri işaretleyin",streak().n>=7],["🎓","Bahçecilik 101","12 dersin hepsi",Object.keys(LS.get("cd_lessons",{})).length>=LESSONS.length],["🧪","Toprağını tanıyan","Toprak analizi veya ev testi",udGet("soil",[]).length>0||!!LS.get("cd_evtest",null)],
   ["🌰","Tohum saklayıcı","Kendi tohumunuzu aldınız",udGet("seeds",[]).some(s=>s.own)],["🗺️","Planlayıcı","Bahçe planı yaptınız",udGet("plan",{beds:[]}).beds.length>0||!!udGet("aiplan",null)]];
  return B;
}
VIEWS.karne=()=>{
  const L=udGet("ledger",[]).filter(e=>(e.d||"").slice(0,4)==String(KY)),hv=L.filter(e=>e.t==="hasat"),PR=LS.get("cd_prices",{});
  const by={};hv.forEach(e=>{const k=e.pid||e.name;const o=by[k]=by[k]||{name:e.name||k,pid:e.pid,kg:0,val:0,miss:0};o.kg+=e.kg||0;const pr=e.price||(e.pid&&PR[e.pid]);if(pr)o.val+=(e.kg||0)*pr;else o.miss+=e.kg||0});
  const rows=Object.values(by).sort((a,b)=>b.kg-a.kg),kg=rows.reduce((s,r)=>s+r.kg,0),val=rows.reduce((s,r)=>s+r.val,0),gid=L.filter(e=>e.t==="gider").reduce((s,e)=>s+(e.amount||0),0),sat=L.filter(e=>e.t==="satis").reduce((s,e)=>s+(e.amount||0),0);
  const miss=rows.filter(r=>r.miss>0&&r.pid),B=badges(),got=B.filter(b=>b[3]).length;
  const years=[...new Set(udGet("ledger",[]).map(e=>+(e.d||"").slice(0,4)).filter(Boolean).concat([NOW.getFullYear()]))].sort();
  const grown=new Set([...G.plants.map(g=>g.pid),...rows.map(r=>r.pid)].filter(Boolean));
  const nextT=PLANTS.filter(p=>!grown.has(p.id)&&suit(p).lv===3&&p.d<=2&&p.c!=="agac").slice(0,5);
  return `<div class="hero" style="background:linear-gradient(140deg,#b7791f,#f0c94a 70%,#fff3c4);color:#3a2a05"><div class="big">🏆</div><h2>${KY} hasat karnesi</h2>
   <div class="stats" style="margin-top:10px"><div class="stat"><div class="k">Toplam hasat</div><div class="v">${kg.toLocaleString("tr-TR",{maximumFractionDigits:1})} kg</div></div><div class="stat"><div class="k">Market değeri</div><div class="v">${val?tl(val):"—"}</div></div><div class="stat"><div class="k">Net kazanç</div><div class="v">${val||sat?tl(val+sat-gid):"—"}</div></div></div></div>
  <div class="chips">${years.map(y=>`<button class="chip ${y===KY?"on":""}" data-act="kyear" data-arg="${y}">${y}</button>`).join("")}</div>
  ${rows.length?`<div class="card">${rows.map(r=>{const p=P(r.pid);return `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="flex:1">${p?p.e:"🧺"} <b>${esc(r.name)}</b></span><span class="sm"><b>${r.kg.toLocaleString("tr-TR",{maximumFractionDigits:1})} kg</b>${r.val?` · ${tl(r.val)}`:""}</span></div>`}).join("")}
   <p class="xs mut" style="margin-top:6px">Değer = kaydettiğiniz kg × hasat kaydına girdiğiniz piyasa fiyatı (veya aşağıda ürün için girdiğiniz fiyat). Giderler: ${tl(gid)}${sat?` · Satışlar: ${tl(sat)}`:""}.</p></div>
   ${miss.length?`<div class="card"><b>💰 Fiyatı eksik ürünler</b><p class="xs mut">Tasarrufu hesaplamak için kendi pazarınızdaki/marketinizdeki güncel ₺/kg fiyatını girin. Uydurma fiyat kullanmıyoruz.</p>${miss.map(r=>`<div class="row" style="margin:4px 0"><span style="flex:1" class="sm">${esc(r.name)} <span class="xs mut">(${r.miss} kg fiyatsız)</span></span><input type="number" step="0.5" inputmode="decimal" style="width:110px;padding:8px;border:1px solid var(--line);border-radius:10px" placeholder="₺/kg" data-price="${r.pid}" value="${PR[r.pid]||""}"></div>`).join("")}<button class="btn sm full" data-act="kprice">Kaydet ve hesapla</button></div>`:""}`
  :`<div class="alert b"><span class="ic">📒</span><div class="sm">${KY} için hasat kaydı yok. Bahçem'de bitkiye girip <b>🧺 Hasat</b> kaydı yaptığınızda (kg ve isterseniz fiyat) karneniz burada oluşur.</div></div>`}
  <h2>🎖️ Rozetler <span class="sm mut">${got}/${B.length}</span></h2>
  <div class="grid3">${B.map(b=>`<div class="tile" style="min-height:auto;align-items:center;text-align:center;${b[3]?"":"opacity:.38;filter:grayscale(1)"}"><span class="e" style="font-size:28px">${b[0]}</span><b style="font-size:12.5px">${b[1]}</b><span style="font-size:11px">${b[2]}</span></div>`).join("")}</div>
  <h2>🔮 Gelecek yıl için</h2><div class="card sm">
   ${(udGet("plan",{beds:[]}).beds||[]).length?`<p>🔄 Bahçe planınızda <a data-go="plan">${KY+1} yılını ekim nöbetiyle başlat</a> düğmesini kullanın; her hücre için doğru aileyi önerir.</p>`:`<p>🔄 Ekim nöbeti: bu yıl domates/biber/patlıcan olan yere gelecek yıl fasulye veya bezelye ekin.</p>`}
   ${rows.filter(r=>r.pid&&VARS[r.pid]).slice(0,3).map(r=>{const b=bestVars(P(r.pid),2).filter(x=>x.s.lv>=2);return b.length?`<p>🧬 ${esc(r.name)} için konumunuza en uygun çeşitler: <b>${b.map(x=>esc(x.v.n)).join(", ")}</b></p>`:""}).join("")}
   ${nextT.length?`<p>🌟 Henüz denemediğiniz, konumunuzda çok uygun ve kolay: ${nextT.map(p=>`<a data-go="plant:${p.id}">${p.e} ${esc(p.n)}</a>`).join(", ")}</p>`:""}</div>`;
};
ACTS.kyear=y=>{KY=+y;render()};
ACTS.kprice=()=>{const PR=LS.get("cd_prices",{});document.querySelectorAll("[data-price]").forEach(i=>{const v=parseFloat(i.value);if(v>0)PR[i.dataset.price]=v});LS.set("cd_prices",PR);render();toast("Fiyatlar kaydedildi")};
