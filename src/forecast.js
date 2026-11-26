/* ===================== 16 GÜNLÜK HAVA TAHMİNİ (seçili konum) =====================
   Kaynak: Open-Meteo (ECMWF, DWD ICON, NOAA GFS vb. sayısal tahmin modelleri). Web sürümünde doğrudan,
   Claude içindeki sürümde (ağ kapalı) zamanlanmış bülten üzerinden gelir. */
const FC={data:LS.get("cd_fc16",null),loading:false,err:null,srv:null};
const WMO=c=>c===0?["☀️","Açık"]:c<=2?["🌤️","Parçalı bulutlu"]:c===3?["☁️","Kapalı"]:c<=48?["🌫️","Sisli"]:c<=57?["🌦️","Çisenti"]:c<=65?["🌧️","Yağmurlu"]:c<=67?["🧊","Dondurucu yağmur"]:c<=77?["❄️","Karlı"]:c<=82?["🌧️","Sağanak"]:c<=86?["🌨️","Kar sağanağı"]:["⛈️","Gök gürültülü sağanak"];
const skyIc=s=>/gök/i.test(s)?"⛈️":/kar/i.test(s)?"❄️":/sağanak|yağmur/i.test(s)?"🌧️":/çisenti/i.test(s)?"🌦️":/sis/i.test(s)?"🌫️":/kapalı/i.test(s)?"☁️":/parçalı/i.test(s)?"🌤️":"☀️";
function fcLoc(){const c=climate();const lat=LOC.coords?+LOC.coords[0]:c.il.lat,lon=LOC.coords?+LOC.coords[1]:c.il.lon;
  return {lat,lon,alt:c.alt,name:c.il.n+(LOC.ilce?" / "+LOC.ilce:"")+(LOC.koy?" / "+LOC.koy:""),key:[lat.toFixed(3),lon.toFixed(3),c.alt].join(",")}}
const fcHours=d=>d?(Date.now()-new Date(d.updated))/36e5:1e9;
async function fcLoad(force){
  if(FC.loading)return;const L=fcLoc();const d=FC.data;
  if(!force&&d&&d.key===L.key&&fcHours(d)<3)return bulPick();
  if(!force&&FC.errAt&&Date.now()-FC.errAt<10*60e3)return bulPick();
  FC.loading=true;FC.err=null;
  try{
    const u=`https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lon}&elevation=${L.alt}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,et0_fao_evapotranspiration&timezone=Europe%2FIstanbul&forecast_days=16`;
    const r=await fetch(u);if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json(),D=j.daily;
    const days=D.time.map((t,i)=>({d:t,min:D.temperature_2m_min[i],max:D.temperature_2m_max[i],rain:D.precipitation_sum[i],pop:D.precipitation_probability_max?D.precipitation_probability_max[i]:null,wind:D.wind_speed_10m_max?D.wind_speed_10m_max[i]:null,et0:D.et0_fao_evapotranspiration?D.et0_fao_evapotranspiration[i]:null,code:D.weather_code[i],sky:WMO(D.weather_code[i])[1]})).filter(x=>x.min!=null&&x.max!=null);
    FC.data={key:L.key,name:L.name,lat:L.lat,lon:L.lon,alt:L.alt,updated:new Date().toISOString(),days};LS.set("cd_fc16",FC.data);
  FC.errAt=0;}catch(e){FC.err=String(e.message||e);FC.errAt=Date.now()}
  FC.loading=false;bulPick();
  if(["home","bulten","tahmin"].includes(curView().v)&&!(document.activeElement&&document.activeElement.matches("input,textarea,select")))render();
}
function fcAsBul(){const d=FC.data;if(!d||d.key!==fcLoc().key||fcHours(d)>36)return null;const c=climate();
  return {il:c.il.n,ilce:LOC.ilce||"",source:"Open-Meteo sayısal tahmin",updated:d.updated,days:d.days,frost:d.days.filter(x=>x.min<=0).map(x=>x.d),alerts:[]}}
/* Sunucudaki bülten ile canlı tahminden hangisi daha yeni ise onu kullan */
function bulPick(){const a=FC.srv,b=fcAsBul();
  BUL=!a?b:!b?a:(new Date(b.updated)>new Date(a.updated)?b:a);}
function startBulletin(){if(!CAP.db){bulPick();return}
  try{CAP.db.doc("shared/bulletin").onSnapshot(s=>{FC.srv=s.exists?JSON.parse(JSON.stringify(s.data())):null;bulPick();if(["home","bulten","tahmin"].includes(curView().v))render()},()=>{})}catch(e){}}
function fcDays(){const t=today();return BUL?(BUL.days||[]).filter(x=>String(x.d).slice(0,10)>=t):[]}
const fdS=d=>new Date(d).toLocaleDateString("tr-TR",{day:"numeric",month:"short"});
const relOf=i=>i<3?["Yüksek","g"]:i<7?["Orta","b"]:["Düşük · eğilim","a"];

/* Ana sayfa kartı */
function bulletinCard(){
  const D=fcDays();if(!D.length)return LOC.set?`<button class="card" data-go="tahmin" style="width:100%;text-align:left"><b>🌦️ 16 günlük hava tahmini</b><p class="sm mut" style="margin:4px 0 0">${FC.loading?"Yükleniyor…":"Görmek için dokunun."}</p></button>`:"";
  const fr=D.filter(x=>x.min<=0),hot=D.slice(0,7).filter(x=>x.max>=35),five=D.slice(0,5);
  return `<button class="card" data-go="tahmin" style="width:100%;text-align:left;${fr.length||hot.length?"border:2px solid var(--warn)":""}"><div class="row"><b style="flex:1">🌦️ Hava tahmini · ${esc(BUL.il||"")}</b><span class="xs mut">${D.length} gün →</span></div>
    ${fr.length?`<div class="alert r" style="margin:8px 0 4px"><span class="ic">❄️</span><div class="sm"><b>${D.length} gün içinde don:</b> ${fr.slice(0,4).map(x=>esc(fdS(x.d))+" ("+Math.round(x.min)+"°)").join(", ")}${fr.length>4?" …":""}</div></div>`:""}
    <div class="row" style="gap:6px;margin-top:8px">${five.map(x=>`<div style="flex:1;text-align:center;background:var(--g1);border-radius:10px;padding:5px 2px"><div class="xs mut">${esc(new Date(x.d).toLocaleDateString("tr-TR",{weekday:"short"}))}</div><div style="font-size:18px">${x.code!=null?WMO(x.code)[0]:skyIc(x.sky||"")}</div><div style="font-weight:900;color:${x.min<=0?"var(--warn)":"var(--ink)"}">${Math.round(x.min)}°</div><div class="xs" style="${x.max>=35?"color:var(--warn);font-weight:900":""}">${Math.round(x.max)}°</div></div>`).join("")}</div></button>`;
}

/* 16 günlük tahmin ekranı */
TITLES.tahmin="🌦️ 16 Günlük Hava Tahmini";
VIEWS.tahmin=()=>{fcLoad();const D=fcDays(),L=fcLoc();
  if(!LOC.set)return `<div class="alert b"><span class="ic">📍</span><div>Tahmin, seçtiğiniz konum için hazırlanır. Önce <a data-go="konum">konumunuzu</a> seçin (il, ilçe, köy veya GPS).</div></div>`;
  if(!D.length)return `<div class="card"><b>${esc(L.name)}</b><p class="sm">${FC.loading?"Tahmin yükleniyor…":window.PLATFORM?"Tahmin alınamadı"+(FC.err?" ("+esc(FC.err)+")":"")+". İnternet bağlantınızı kontrol edin.":"Bu sürümde tahmin, zamanlanmış bültenle gelir. Uygulamanın web sürümünde (telefon ana ekranı) tahmin her açılışta canlı alınır."}</p><button class="btn full" data-act="fcRe">🔄 Tekrar dene</button></div>`;
  const lo=Math.min(...D.map(x=>x.min)),hi=Math.max(...D.map(x=>x.max)),span=Math.max(1,hi-lo);
  const fr=D.filter(x=>x.min<=0),cold=D.filter(x=>x.min>0&&x.min<=3),hot=D.filter(x=>x.max>=35),rainy=D.filter(x=>(x.rain||0)>=1),tot=D.reduce((s,x)=>s+(x.rain||0),0),et=D.reduce((s,x)=>s+(x.et0||0),0),windy=D.filter(x=>(x.wind||0)>=40);
  const tips=[];
  if(fr.length)tips.push(["r","❄️",`<b>Don:</b> ${fr.map(x=>fdS(x.d)+" "+Math.round(x.min)+"°C").join(", ")}. Hassas bitkileri o gecelerden önce örtün; saksıları korunaklı yere alın.`]);
  else tips.push(["g","✅",`Önümüzdeki ${D.length} günde don görünmüyor${cold.length?`, ama ${cold.map(x=>fdS(x.d)).join(", ")} geceleri 3°C altına iniyor; çukur yerlerde yer donu olabilir`:""}.`]);
  if(hot.length)tips.push(["r","🔥",`<b>Çok sıcak:</b> ${hot.map(x=>fdS(x.d)+" "+Math.round(x.max)+"°C").join(", ")}. Sabah erken sulayın, gölge file ve malç kullanın.`]);
  if(D[0].et0!=null)tips.push(["b","💧",`<b>Su dengesi (${D.length} gün):</b> toplam yağış ${tot.toFixed(0)} mm, buharlaşma ihtiyacı (ET₀) ${et.toFixed(0)} mm. ${tot>=et?"Yağış ihtiyacı karşılıyor görünüyor; sulamayı azaltın.":`Yaklaşık ${Math.round(et-tot)} mm açık var; bu dönemde sulama gerekir.`}`]);
  const dry=[];for(let i=0;i<D.length;i++){if((D[i].rain||0)<1&&(D[i].pop==null||D[i].pop<40)&&(D[i].wind||0)<25)dry.push(D[i])}
  if(dry.length)tips.push(["g","🧴",`<b>İlaçlama ve gübreleme için uygun (kuru, rüzgârsız) günler:</b> ${dry.slice(0,6).map(x=>fdS(x.d)).join(", ")}.`]);
  if(windy.length)tips.push(["a","💨",`<b>Kuvvetli rüzgâr:</b> ${windy.map(x=>fdS(x.d)+" "+Math.round(x.wind)+" km/sa").join(", ")}. Sırık ve fidanları kontrol edin, ilaçlama yapmayın.`]);
  return `<div class="card"><div class="row"><div style="flex:1"><b>📍 ${esc(FC.data&&BUL.source&&/Open/.test(BUL.source)?FC.data.name:(BUL.il||"")+(BUL.ilce?" / "+BUL.ilce:""))}</b><div class="xs mut">${esc(BUL.source||"")} · güncelleme ${new Date(BUL.updated).toLocaleString("tr-TR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}${FC.data?` · ${FC.data.alt} m rakım için`:""}</div></div><button class="btn ghost sm" data-act="fcRe">${FC.loading?"…":"🔄"}</button></div></div>
  ${D.length<15?`<div class="alert a"><span class="ic">ℹ️</span><div class="sm">Elimizdeki bülten ${D.length} gün kapsıyor. ${window.PLATFORM?"Canlı 16 günlük tahmin yüklenemedi; bağlantınızı kontrol edin.":"Web sürümünde 16 günlük tahmin canlı gelir."}</div></div>`:""}
  ${tips.map(t=>`<div class="alert ${t[0]}"><span class="ic">${t[1]}</span><div class="sm">${t[2]}</div></div>`).join("")}
  <div class="card" style="padding:6px 10px">${D.map((x,i)=>{const r=relOf(i),dt=new Date(x.d),wk=i===7?`<div class="xs mut" style="padding:8px 0 4px;border-top:2px dashed var(--line);margin-top:4px">⬇️ 8. günden sonrası eğilim gösterir; kesinlik azalır</div>`:"";
    return `${wk}<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);gap:8px">
     <div style="width:62px;flex:none"><b class="sm">${i===0?"Bugün":i===1?"Yarın":esc(dt.toLocaleDateString("tr-TR",{weekday:"short"}))}</b><div class="xs mut">${dt.getDate()} ${AY[dt.getMonth()].slice(0,3)}</div></div>
     <div style="font-size:22px;width:30px;text-align:center">${x.code!=null?WMO(x.code)[0]:skyIc(x.sky||"")}</div>
     <div style="flex:1"><div class="row" style="gap:6px"><b class="sm" style="width:30px;text-align:right;color:${x.min<=0?"var(--warn)":"var(--blue)"}">${Math.round(x.min)}°</b>
       <div style="flex:1;height:8px;background:var(--line);border-radius:5px;position:relative"><div style="position:absolute;left:${(x.min-lo)/span*100}%;width:${Math.max(4,(x.max-x.min)/span*100)}%;top:0;bottom:0;border-radius:5px;background:linear-gradient(90deg,#5aa0d8,${x.max>=35?"#c8432f":x.max>=25?"#f0a43a":"#7cc48a"})"></div></div>
       <b class="sm" style="width:30px;color:${x.max>=35?"var(--warn)":"inherit"}">${Math.round(x.max)}°</b></div>
      <div class="xs mut" style="margin-top:2px">${esc(x.sky||"")}${(x.rain||0)>=0.1?` · 💧 ${x.rain.toFixed(1)} mm`:""}${x.pop!=null&&x.pop>=20?` (%${x.pop})`:""}${x.wind!=null?` · 💨 ${Math.round(x.wind)} km/sa`:""}</div></div>
     <span class="tag ${r[1]}" style="font-size:10px;padding:1px 6px">${r[0]}</span></div>`}).join("")}</div>
  <p class="xs mut">Güvenilirlik: ilk 3 gün yüksek, 4-7. gün orta, 8-16. gün düşüktür (yön ve eğilim için kullanın). Kaynak: Open-Meteo sayısal hava tahmin modelleri; MGM'nin herkese açık tahmin servisi bulunmadığından kullanılmaktadır.</p>
  <button class="btn ghost full" data-go="bulten">📰 Haftalık bülten ve size özel plan →</button>`};
ACTS.fcRe=()=>{fcLoad(true);render()};
/* Bülten ekranının tablosunu 16 günlük ekrana yönlendir */
{const _b=VIEWS.bulten;VIEWS.bulten=a=>{fcLoad();return (fcDays().length?`<button class="btn full" data-go="tahmin" style="margin-bottom:8px">🌦️ ${fcDays().length} günlük tahmini aç</button>`:"")+_b(a)}}
{const _h=VIEWS.home;VIEWS.home=a=>{if(LOC.set)fcLoad();return _h(a)}}
TOOLS.unshift(["tahmin","🌦️","16 günlük tahmin"]);
