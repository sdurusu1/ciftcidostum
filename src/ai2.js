/* ===================== YAPAY ZEKÂ & FOTOĞRAF: hasat olgunluğu, acil kurtarma, haftalık kontrol, usta yanımda ===================== */
function aiErr(e){return e&&e.text&&e.code!=="not_granted"?e.text:e&&e.code==="rate_limited"?"Şu an yoğunluk var, bir dakika sonra deneyin.":e&&e.code==="not_granted"?"Asistan izni verilmedi.":"Yanıt alınamadı, tekrar deneyin."}
const aiBox=t=>`<div class="msg a" style="display:block"><div class="bb" style="max-width:100%">${t}</div></div>`;
function gardenCtx(){return G.plants.slice(0,25).map(g=>{const S=stageOf(g);return `${g.nick||g.name}${g.cesit?" ("+g.cesit+")":""}, ${g.place}, ${daysSince(g.date)}. gün${S&&S.si>=0?", aşama: "+(S.tree?STAGE_T.tree:STAGE_T.veg)[S.si]:""}`}).join("; ")||"yok"}

/* ---- Hasat zamanı geldi mi? ---- */
TITLES.hasat="🧺 Hasat Zamanı Geldi mi?";
let HS={img:null};
VIEWS.hasat=pid=>{
  const ids=Object.keys(MATURE);pid=pid||(G.plants.map(g=>g.pid).find(i=>MATURE[i]))||"karpuz";const p=P(pid),M=MATURE[pid],S=STORE[pid];
  return `<div class="fld"><label>Ürün</label><select id="hsP">${G.plants.filter(g=>MATURE[g.pid]).length?`<optgroup label="Bahçemdekiler">${[...new Set(G.plants.map(g=>g.pid).filter(i=>MATURE[i]))].map(i=>`<option value="${i}" ${i===pid?"selected":""}>${P(i).e} ${esc(P(i).n)}</option>`).join("")}</optgroup>`:""}<optgroup label="Tümü">${ids.filter(i=>P(i)).map(i=>`<option value="${i}" ${i===pid?"selected":""}>${P(i).e} ${esc(P(i).n)}</option>`).join("")}</optgroup></select></div>
  ${M?`<div class="card"><h3 style="margin-top:0">${p.e} ${esc(p.n)}: olgunluk işaretleri</h3>
   <div class="alert g"><span class="ic">👀</span><div class="sm"><b>Gözle:</b> ${esc(M.g)}</div></div>
   ${M.e&&M.e!=="—"?`<div class="alert b"><span class="ic">✋</span><div class="sm"><b>Elle / test:</b> ${esc(M.e)}</div></div>`:""}
   ${M.x&&M.x!=="—"?`<div class="alert a"><span class="ic">⚠️</span><div class="sm"><b>Sık yapılan hata:</b> ${esc(M.x)}</div></div>`:""}
   <p class="xs mut">Rehber hasat ayları (konumunuza göre): ${shiftM(p.hv,p,"hv").map(m=>AY[m-1]).join(", ")}</p></div>`:""}
  <div class="card"><h3 style="margin-top:0">📸 Fotoğrafla kontrol</h3>
   ${CAP.sample?`<p class="sm">Ürünü yakından, gün ışığında çekin. ${pid==="karpuz"?"Karpuzun alt yüzünü (zemin lekesi) ve sap yanındaki sülüğü de gösterin.":"Rengi ve sap kısmı görünsün."}</p>
   <input type="file" id="hsF" accept="image/*" capture="environment"><div id="hsPrev"></div>
   <button class="btn full" id="hsGo" style="margin-top:8px">🔍 Olgun mu?</button><div id="hsOut"></div>`:`<div class="alert b"><span class="ic">ℹ️</span><div class="sm">Fotoğraflı kontrol için yapay zekâ asistanı gerekiyor; yukarıdaki işaretlerle kendiniz kontrol edebilirsiniz.</div></div>`}</div>
  ${S?`<h3>🧊 Hasattan sonra saklama</h3><div class="card sm"><div class="stats" style="margin-top:0"><div class="stat"><div class="k">Sıcaklık</div><div class="v">${esc(S.T)}°C</div></div><div class="stat"><div class="k">Nem</div><div class="v">%${esc(S.RH)}</div></div><div class="stat"><div class="k">Süre</div><div class="v" style="font-size:12.5px">${esc(S.L)}</div></div></div>${S.n?`<p>${esc(S.n)}</p>`:""}<button class="btn ghost sm" data-go="mutfak:${pid}">🍳 Mutfakta değerlendirme →</button><p class="xs mut">Kaynak: ${SRC.post}</p></div>`:""}`;
};
AFTER.hasat=pid=>{const sel=$("#hsP");sel.onchange=()=>{NAV.stack[NAV.stack.length-1]={v:"hasat",a:sel.value};HS.img=null;render()};
  const f=$("#hsF");if(!f)return;f.onchange=async()=>{const x=f.files[0];if(!x)return;HS.img=await resizeImage(x,1280,.85);$("#hsPrev").innerHTML=`<img src="${HS.img.dataURL}" style="width:100%;border-radius:12px;margin-top:8px;max-height:260px;object-fit:cover">`};
  $("#hsGo").onclick=async()=>{if(!HS.img){toast("Önce fotoğraf seçin");return}const p=P(sel.value),M=MATURE[sel.value]||{},o=$("#hsOut"),b=$("#hsGo");b.disabled=true;o.innerHTML=aiBox(`<span class="dots">Bakıyorum</span>`);
    const q=`Sen deneyimli bir ziraat mühendisisin. Türkçe, kısa ve net yaz. ${locPromptText()}\nÜrün: ${p.n} (${p.lat}). Bilinen olgunluk işaretleri: Gözle: ${M.g||""} Elle: ${M.e||""} Hata: ${M.x||""}\nFotoğraftaki ürünün olgunluğunu değerlendir. Biçim:\n## 🎯 Karar\nŞunlardan BİRİ, kalın: **Hasada hazır** / **2-5 gün bekleyin** / **1 hafta+ bekleyin** / **Geç kalınmış** / **Fotoğraftan anlaşılmıyor**\n## 👀 Fotoğrafta gördüklerim\n## ✋ Emin olmak için şimdi yapın\n(fotoğrafla görülemeyen elle testleri say: ses, sap, tırnak vb.)\nFotoğraf net değilse veya ürün farklıysa bunu söyle; tahmin yürütme.`;
    try{const r=await CAP.sample(q,{images:[HS.img.blob],modelTier:"complex",cache:false,onText:({text})=>{o.innerHTML=aiBox(md(text))}});o.innerHTML=aiBox(md(r.text)+ttsBtn(r.text))}catch(e){o.innerHTML=`<div class="alert a"><div>${aiErr(e)}</div></div>`}b.disabled=false}};

/* ---- Bitkim ölüyor: acil kurtarma ---- */
TITLES.kurtar="🚑 Bitkim Ölüyor!";
const R=(f,n,pe,how)=>({f,n,pe:pe||[],how});
const KT={
root:{q:"Bitkinizde en çok ne dikkatinizi çekiyor?",o:[["solma","🥀 Pörsüdü, boynunu büktü"],["sari","🟡 Yapraklar sararıyor"],["leke","🟤 Yaprakta leke, küf, toz"],["bocek","🐛 Böcek, delik, yenik"],["fide","🌱 Fideler dipten devriliyor"],["meyve","🍅 Meyve çürüyor, çatlıyor, dökülüyor"]]},
solma:{q:"Toprağı 3-5 cm derinlikte parmakla yoklayın. Nasıl?",o:[["s_kuru","🏜️ Kupkuru"],["s_islak","💦 Islak, çamur"],["s_ogle","🌤️ Nemli; sadece öğlen pörsüyüp akşam düzeliyor"]]},
s_kuru:R("Hemen yavaş ve derin sulayın: yaprağa değil köke.",["Saksıdaysa kovaya 15-20 dakika daldırın; kurumuş saksı toprağı suyu tutmaz, kenardan akıp gider.","Bugün gölgeleyin, yarın dibine malç serin.","2-3 saat içinde dikleşirse sorun susuzluktu."]),
s_islak:R("Sulamayı hemen durdurun; su birikiyorsa çanağı açın, saksı deliğini kontrol edin.",["Fazla su kökleri havasız bırakır ve çürütür.","Gövdeyi dipten çapraz kesip bakın: içte kahverengi halka veya çizgi varsa solgunluk hastalığıdır (Fusarium/Verticillium). Bitkiyi kökü ile söküp atın, komposta koymayın.","Kök boğazı kararmış ve yumuşamışsa kök çürüklüğüdür."],["kokcur","fusarium"]),
s_ogle:R("Büyük ihtimalle sıcak stresi: sabah erken derin sulayın, öğlen gölge file çekin.",["Akşam kendiliğinden düzeliyorsa genellikle normaldir; yapraktan kaybolan su köke yetişmez.","Malç toprağı serin tutar.","Gün gün kötüleşiyorsa gövde kesitini kontrol edin (solgunluk hastalığı)."],["fusarium"]),
sari:{q:"Sararma nereden başladı?",o:[["y_alt","⬇️ Alttaki yaşlı yapraklardan"],["y_ust","⬆️ Üstteki genç yapraklarda, damarlar yeşil kalmış"],["y_kenar","🍂 Yaprak kenarlarından kahverengileşerek"],["y_tum","🟨 Bütün bitki birden; toprak hep ıslak"]]},
y_alt:R("Azot eksikliği olabilir: kompost veya azotlu gübre verin.",["Sezon sonunda en alttaki birkaç yaprağın sararması doğaldır.","Haftalar içinde yukarı doğru ilerliyorsa besin eksikliğidir.","Domateste alt yapraklarda iç içe halkalı kahverengi leke varsa: erken yanıklık."],["azot","erkenyan"]),
y_ust:R("Demir eksikliği (kloroz): Türkiye'nin kireçli topraklarında çok yaygın. Şelatlı demir (Fe-EDDHA) uygulayın.",["Bol kompost ve elementel kükürt pH'ı zamanla düşürür.","Fazla sulama ve soğuk toprak da demir alımını engeller."],["demir"]),
y_kenar:R("Potasyum eksikliği veya tuzlanma olabilir: potasyumlu gübre (potasyum sülfat) verin.",["Kuyu suyunuz tuzlu ise toprakta tuz birikir; arada bol suyla yıkayın.","Fazla gübre de kenar yanığı yapar."],["potasyum"]),
y_tum:R("Aşırı sulama: sulamayı kesin, üst toprak kuruyunca yeniden başlayın.",["Köke hava gitmezse bütün bitki sararır.","Saksı deliğine ve tabakta biriken suya bakın."],["kokcur"]),
leke:{q:"Leke nasıl görünüyor?",o:[["l_un","⚪ Beyaz, un serpilmiş gibi"],["l_yag","⚫ Koyu, yağlı; nemli havada hızla yayılıyor"],["l_halka","🎯 Kahverengi, iç içe halkalı"],["l_pas","🟠 Turuncu-kahve kabarcıklar, toz bırakıyor"],["l_gri","🌫️ Gri, tüylü küf (çiçek veya meyvede)"]]},
l_un:R("Külleme: hasta yaprakları koparın, bitki arasını açın.",["Sabah sulayın, yaprağı ıslatmayın.","Kükürtlü preparat (30°C üzerinde kullanmayın) veya ruhsatlı fungisit, etiketteki doz ve bekleme süresiyle.","1 litre suya 1 tatlı kaşığı karbonat + birkaç damla sıvı sabun koruyucu olarak kullanılabilir; tedavi etmez."],["kulleme"]),
l_yag:R("ACİL: mildiyö / geç yanıklık şüphesi. Hasta yaprakları bugün koparıp poşetleyin ve atın.",["Özellikle domates ve patateste 2-3 günde bütün bitkiye yayılabilir.","Bakırlı preparatla koruyucu ilaçlama (etikete ve bekleme süresine uyun).","Yaprakları ıslatmayın, akşam sulamayın."],["gecyan","mildiyo"]),
l_halka:R("Erken yanıklık (Alternaria): alttaki lekeli yaprakları koparın.",["Toprağa değen yaprakları temizleyin, malç serin; yağmurda topraktan sıçrayan sporlar bulaştırır.","Gelecek yıl ekim nöbeti uygulayın."],["erkenyan"]),
l_pas:R("Pas: hasta yaprakları toplayıp imha edin.",["Havalandırma ve sabah sulama.","Yere dökülen yaprakları kışın toplayın."],["pas"]),
l_gri:R("Kurşuni küf (Botrytis): hasta çiçek ve meyveleri hemen koparın.",["Nemi ve sıklığı sever; havalandırın, seradaysa pencereleri açın."],["botrytis"]),
bocek:{q:"Ne görüyorsunuz?",o:[["b_bit","🟢 Yaprak altında, uçlarda minik böcek kümeleri; yapışkanlık"],["b_beyaz","🤍 Dokununca uçuşan minik beyaz sinekler"],["b_ag","🕸️ İnce ağ, yaprakta sarı noktacıklar"],["b_delik","🕳️ Büyük delikler, parlak iz veya tırtıl"],["b_meyve","🐛 Meyvede delik veya kurt"]]},
b_bit:R("Yaprak biti: sert su fışkırtmasıyla yıkayın.",["Arap sabunu (potas sabunu) çözeltisini akşamüstü yaprak altlarına püskürtün; etiketteki dozu kullanın.","Uğur böcekleri doğal düşmanıdır; geniş etkili ilaç onları da öldürür.","Fazla azotlu gübre bit çeker."],["yaprakbiti"]),
b_beyaz:R("Beyaz sinek: sarı yapışkan tuzak asın.",["Yaprak altlarına arap sabunlu su.","Serada hızla çoğalır; erken önlem alın."],["beyazsinek"]),
b_ag:R("Kırmızı örümcek: yaprak altlarını suyla yıkayın, ortam nemini artırın.",["Sıcak ve kuru havayı sever.","Kükürtlü preparatlar etkilidir (30°C üzerinde kullanmayın)."],["kirmizi"]),
b_delik:R("Akşam karanlığında el feneriyle bakın: salyangoz veya sümüklü böcekse elle toplayın; tırtılsa yumurta ve tırtılları toplayın.",["Salyangoza karşı bira tuzağı, kül veya kum şerit.","Lahanada tırtıl için Bacillus thuringiensis (Bt) içeren biyolojik preparat."],["salyangoz","lahanak"]),
b_meyve:R("Kurtlu meyveleri toplayıp imha edin; yerde bırakmayın.",["Domateste Tuta için feromon tuzak.","Meyve ağaçlarında sinek için cezbedici şişe tuzak.","Elma içkurdu için gövdeye oluklu karton bant."],["tuta","meyvesinegi","icurdu","kirazsinegi"]),
fide:R("Çökerten: devrilen fideleri atın, sulamayı azaltın, havalandırın.",["Toprak yüzü kuruyunca sulayın; alttan sulama tercih edin.","Sonraki ekimde temiz fide toprağı kullanın; viyoleleri yıkayın."],["kokcur"]),
meyve:{q:"Meyvede ne var?",o:[["m_dip","⚫ Domates/biber dibinde siyah, çökük leke"],["m_catlak","💥 Çatlama"],["m_dok","🍂 Çiçek veya küçük meyveler dökülüyor"],["m_curuk","🦠 Yumuşak çürük, küf"]]},
m_dip:R("Çiçek burnu çürüklüğü: düzenli sulayın; toprağı kurutup sonra boğmayın.",["Kalsiyum eksikliğidir ama nedeni çoğunlukla düzensiz sudur.","Malç serin; hasta meyveleri koparın, sonrakiler sağlam gelir.","Aşırı azottan kaçının."],["ciceburnu"]),
m_catlak:R("Düzensiz su: kuraklıktan sonra gelen bol su veya yağmur çatlatır. Düzenli sulayın.",["Malç nemi dengeler.","Yağmur bekleniyorsa olgunluğa yakın meyveleri erken toplayın."]),
m_dok:R("Sıcaklığı kontrol edin: domates ve biber 32-35°C üzerinde ve 13°C altında çiçek döker.",["Sıcak dalgasında gölge file ve sabah sulama.","Kabakgillerde dişi çiçekler tozlaşmıyorsa elle tozlaştırın.","Meyve ağaçlarında Haziran dökümü doğaldır."],[],"eltozlasma"),
m_curuk:R("Çürük meyveleri koparıp bahçeden uzaklaştırın.",["Toprağa değen meyvelerin altına saman serin.","Meyve ağaçlarında çürük ve mumyalaşmış meyveleri kışın da toplayın (monilya)."],["botrytis","monilya"]),
};
let KP=["root"];
VIEWS.kurtar=()=>{const k=KP[KP.length-1],N=KT[k];
  const path=KP.slice(1).map((x,i)=>{const par=KT[KP[i]];const o=par.o.find(o=>o[0]===x);return o?o[1]:""});
  return `<div class="hero" style="background:linear-gradient(140deg,#8a1f12,#c8432f 60%,#f0a08a)"><div class="big">🚑</div><h2>Sakin olun, adım adım bakalım</h2><p>Birkaç soruya cevap verin; önce yapmanız gereken <b>tek şeyi</b> söyleyelim.</p></div>
  ${path.length?`<div class="chips">${path.map(t=>`<span class="tag b">${esc(t)}</span>`).join("")}</div>`:""}
  ${N.q?`<h2>${esc(N.q)}</h2>${N.o.map(o=>`<button class="pl" data-act="kgo" data-arg="${o[0]}"><span class="t"><b>${esc(o[1])}</b></span><span class="go">›</span></button>`).join("")}`
  :`<div class="alert r" style="font-size:16px"><span class="ic">1️⃣</span><div><b>Şimdi yapın:</b><br>${esc(N.f)}</div></div>
   <h3>Sonra</h3><div class="card"><ul class="clean okl">${N.n.map(x=>`<li class="sm">${esc(x)}</li>`).join("")}</ul></div>
   ${N.pe.length?`<h3>📖 Ayrıntılı bilgi</h3>${N.pe.filter(PE).map(i=>`<button class="pl" data-go="pest:${i}"><span class="t"><b>${PE(i).e} ${esc(PE(i).n)}</b><span>Belirtiler, korunma, tedavi</span></span><span class="go">›</span></button>`).join("")}`:""}
   ${N.how?`<button class="btn ghost full" data-go="nasil:${N.how}">🎬 Nasıl yapılır</button>`:""}
   ${CAP.sample?`<div class="card" style="margin-top:12px"><b>📸 Emin olmak için fotoğraf gönderin</b><p class="xs mut">Cevaplarınızla birlikte yapay zekâya gider.</p>${G.plants.length?`<div class="fld"><label>Hangi bitki?</label><select id="kG"><option value="">Seçin (isteğe bağlı)</option>${G.plants.map(g=>`<option value="${g.id}">${esc(g.nick||g.name)}</option>`).join("")}</select></div>`:""}<input type="file" id="kF" accept="image/*" capture="environment" multiple><button class="btn full" id="kGo" style="margin-top:8px">🩺 Teşhis et</button><div id="kOut"></div></div>`:""}`}
  ${KP.length>1?`<div class="row" style="margin-top:12px"><button class="btn ghost" style="flex:1" data-act="kback">← Geri</button><button class="btn ghost" style="flex:1" data-act="kreset">Baştan</button></div>`:""}
  <p class="xs mut" style="margin-top:10px">İlaç kullanırken etiketteki doz ve bekleme süresine uyun. <a data-go="safety">Güvenlik</a></p>`};
ACTS.kgo=a=>{KP.push(a);render();scrollTo(0,0)};ACTS.kback=()=>{KP.pop();render()};ACTS.kreset=()=>{KP=["root"];render()};
AFTER.kurtar=()=>{const b=$("#kGo");if(!b)return;b.onclick=async()=>{const fs=[...($("#kF").files||[])].slice(0,3),o=$("#kOut");if(!fs.length){toast("Fotoğraf seçin");return}b.disabled=true;o.innerHTML=aiBox(`<span class="dots">İnceliyorum</span>`);
  const gid=$("#kG")&&$("#kG").value,g=G.plants.find(x=>x.id===gid),p=g&&P(g.pid);const path=KP.slice(1).map((x,i)=>KT[KP[i]].o.find(o=>o[0]===x)[1]).join(" → "),N=KT[KP[KP.length-1]];
  const imgs=[];for(const f of fs)imgs.push((await resizeImage(f,1280,.85)).blob);
  const q=`Sen deneyimli bir bitki koruma uzmanısın. Türkçe, sakin ve net yaz; panik yaratma. ${locPromptText()}\n${g?`Bitki: ${g.nick||g.name}${p?" ("+p.lat+")":""}, ${g.place}, dikimden ${daysSince(g.date)} gün. Son kayıtlar: ${(g.logs||[]).slice(-5).map(l=>LOGT[l.t][1]+" "+fmtD(l.d)).join("; ")}`:"Bitki belirtilmedi."}\nKullanıcının cevapları: ${path}. Ön değerlendirme: ${N.f}\nFotoğraflara bak ve ön değerlendirmeyi doğrula veya düzelt. Biçim:\n## 1️⃣ Şimdi yapın (tek cümle)\n## 🔍 Ne görüyorum\n## 🩺 Olası neden (en olasıdan başlayarak, emin değilsen söyle)\n## 📅 Önümüzdeki 7 gün\n## 🚫 Yapmayın\nİlaç önerirsen etken madde grubu ve 'etiketteki doz ve bekleme süresine uyun' uyarısı ver.`;
  try{const r=await CAP.sample(q,{images:imgs,modelTier:"complex",cache:false,onText:({text})=>{o.innerHTML=aiBox(md(text))}});o.innerHTML=aiBox(md(r.text)+ttsBtn(r.text))+(g?`<button class="btn ghost full" id="kSave">📝 Günlüğe kaydet</button>`:"");
    if(g)$("#kSave").onclick=()=>{g.logs.push({t:"sorun",d:new Date().toISOString(),txt:plainText(r.text).replace(/\s+/g," ").slice(0,400)});savePlant(g);toast("Günlüğe eklendi")}}catch(e){o.innerHTML=`<div class="alert a"><div>${aiErr(e)}</div></div>`}b.disabled=false}};

/* ---- Haftalık fotoğraf kontrolü (sağlık puanı) ---- */
ACTS.gcheck=gidArg=>{const g=G.plants.find(x=>x.id===(gidArg||curView().a));if(!g)return;const p=P(g.pid);
  if(!CAP.sample){toast("Bu özellik için yapay zekâ asistanı gerekiyor");return}
  modal("📸 Haftalık kontrol: "+(g.nick||g.name),`<p class="sm">Her hafta <b>aynı açıdan</b> bütün bitkiyi ve bir yaprağı yakından çekin. Yapay zekâ önceki fotoğrafla karşılaştırıp sağlık puanı verir.</p><input type="file" id="wcF" accept="image/*" capture="environment"><div id="wcP"></div><button class="btn full" id="wcGo" style="margin-top:8px">🔍 Kontrol et</button><div id="wcO"></div>`,(w,close)=>{
    let img=null;w.querySelector("#wcF").onchange=async e=>{const f=e.target.files[0];if(!f)return;img=f;const r=await resizeImage(f,800,.8);w.querySelector("#wcP").innerHTML=`<img src="${r.dataURL}" style="width:100%;border-radius:12px;margin-top:8px;max-height:220px;object-fit:cover">`};
    w.querySelector("#wcGo").onclick=async()=>{if(!img){toast("Fotoğraf seçin");return}const b=w.querySelector("#wcGo"),o=w.querySelector("#wcO");b.disabled=true;o.innerHTML=aiBox(`<span class="dots">İnceliyorum</span>`);
      try{const cur=await resizeImage(img,1280,.85),imgs=[cur.blob];const prev=[...(g.logs||[])].reverse().find(l=>l.img);if(prev){try{imgs.unshift(await (await fetch(prev.img)).blob())}catch(e){}}
        const sc=(g.logs||[]).filter(l=>l.score!=null).slice(-3).map(l=>fmtD(l.d)+": "+l.score+"/10").join(", ");
        const q=`Sen deneyimli bir ziraat mühendisisin. Türkçe yaz. ${locPromptText()}\nBitki: ${g.nick||g.name}${p?" ("+p.n+", "+p.lat+")":""}${g.cesit?", çeşit "+g.cesit:""}, ${g.place}, dikimden ${daysSince(g.date)} gün.${prev&&imgs.length>1?` İlk fotoğraf önceki kayıt (${fmtD(prev.d)}), son fotoğraf bugün.`:" Tek fotoğraf: bugün."}${sc?" Önceki puanlar: "+sc+".":""}\nSADECE şu JSON'u döndür, başka metin yazma:\n{"skor":0-10 arası tam sayı (10=çok sağlıklı; fotoğraftan anlaşılmıyorsa null),"ozet":"tek cümle","degisim":"öncekine göre daha iyi/aynı/daha kötü/karşılaştırma yok","sorunlar":["en fazla 3 kısa madde; yoksa boş"],"yapilacak":["en fazla 3 kısa, somut iş"],"emin":"yüksek/orta/düşük"}`;
        const r=await CAP.sample(q,{images:imgs,modelTier:"complex",cache:false});let j=null;try{j=JSON.parse((r.text.match(/\{[\s\S]*\}/)||[""])[0])}catch(e){}
        if(!j){o.innerHTML=aiBox(md(r.text));b.disabled=false;return}
        const u=await storePhoto(img);const lg={t:"foto",d:new Date().toISOString(),img:u,score:j.skor==null?null:Math.max(0,Math.min(10,+j.skor)),txt:`Haftalık kontrol${j.skor!=null?" "+j.skor+"/10":""}: ${j.ozet||""}${(j.yapilacak||[]).length?" Yapılacak: "+j.yapilacak.join("; "):""}`};
        g.logs.push(lg);savePlant(g);
        o.innerHTML=`<div class="card" style="margin-top:8px"><div class="row"><div style="font-size:36px;font-weight:900;color:${lg.score>=7?"var(--g6)":lg.score>=4?"var(--amber)":"var(--warn)"}">${lg.score!=null?lg.score+"/10":"?"}</div><div style="flex:1" class="sm"><b>${esc(j.ozet||"")}</b><div class="xs mut">${esc(j.degisim||"")} · güven: ${esc(j.emin||"")}</div></div></div>
          ${(j.sorunlar||[]).length?`<p class="sm"><b>Dikkat:</b></p><ul class="clean">${j.sorunlar.map(s=>`<li class="sm">⚠️ ${esc(s)}</li>`).join("")}</ul>`:""}${(j.yapilacak||[]).length?`<p class="sm"><b>Yapılacaklar:</b></p><ul class="clean okl">${j.yapilacak.map(s=>`<li class="sm">${esc(s)}</li>`).join("")}</ul>`:""}
          <p class="xs mut">Puan yapay zekânın fotoğraf yorumudur; laboratuvar teşhisi değildir. Kayıt fotoğrafla birlikte günlüğe eklendi.</p>${lg.score!=null&&lg.score<5?`<button class="btn warn full sm" data-go="kurtar">🚑 Acil kurtarma akışına git</button>`:""}</div>`;
      }catch(e){o.innerHTML=`<div class="alert a"><div>${aiErr(e)}</div></div>`}b.disabled=false}})};
function scoreChart(g){const L=(g.logs||[]).filter(l=>l.score!=null).slice(-10);if(L.length<2)return "";
  return `<div class="card"><b>🩺 Sağlık puanı (haftalık kontrol)</b><div class="row" style="align-items:flex-end;gap:6px;height:90px;margin-top:8px">${L.map(l=>`<div style="flex:1;text-align:center"><div style="height:${l.score*7}px;background:${l.score>=7?"var(--g5)":l.score>=4?"var(--amber)":"var(--warn)"};border-radius:6px 6px 0 0"></div><div class="xs">${l.score}</div><div class="xs mut" style="font-size:10px">${new Date(l.d).getDate()}/${new Date(l.d).getMonth()+1}</div></div>`).join("")}</div></div>`}

/* ---- Usta yanımda: eller serbest sesli sohbet ---- */
TITLES.usta="🧑‍🌾 Usta Yanımda";
const US={msgs:[],busy:false,voice:LS.get("cd_ustav",true),img:null};
VIEWS.usta=()=>`<div class="hero" style="background:linear-gradient(140deg,#5b3a1e,#a87a52 60%,#e3c49a)"><div class="big">🧑‍🌾</div><h2>Usta yanımda</h2><p>Eliniz toprakta mı? Sorunuzu sesle sorun, cevabı sesli dinleyin. Usta bahçenizdeki bitkileri ve konumunuzu bilir.</p></div>
  ${!CAP.sample?`<div class="alert b"><span class="ic">ℹ️</span><div class="sm">Bu özellik için yapay zekâ asistanı gerekiyor.</div></div>`:`
  <div id="usChat">${US.msgs.map(m=>`<div class="msg ${m.role==="user"?"u":"a"}"><div class="bb">${m.role==="user"?esc(m.content):md(m.content)}</div></div>`).join("")}${US.busy?aiBox(`<span class="dots">Usta düşünüyor</span>`):""}</div>
  ${CAP.dict?`<button class="btn full" data-act="usMic" style="font-size:20px;padding:22px;border-radius:24px;margin-top:10px">${MIC.on&&MIC.target==="usT"?"⏹️ Dinliyorum… bitince dokunun":"🎤 Basın ve konuşun"}</button>`:""}
  <div class="fld" style="margin-top:10px"><textarea id="usT" rows="2" placeholder="Örn: Domatesimin yaprakları kıvrılıyor, ne yapayım?" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:12px"></textarea></div>
  <div class="row" style="gap:6px"><button class="btn" style="flex:1" data-act="usSend">Gönder</button><label class="btn ghost" style="cursor:pointer">📷<input type="file" id="usF" accept="image/*" capture="environment" class="hidden"></label>${CAP.tts?`<button class="btn ghost" data-act="usVoice">${US.voice?"🔊 Sesli":"🔇 Sessiz"}</button>`:""}${US.msgs.length?`<button class="btn ghost" data-act="usNew">🗑️</button>`:""}</div>
  ${US.img?`<p class="xs mut">📷 Fotoğraf eklendi; bir sonraki soruyla gönderilecek.</p>`:""}`}`;
AFTER.usta=()=>{const f=$("#usF");if(f)f.onchange=async()=>{const x=f.files[0];if(x){US.img=await resizeImage(x,1280,.85);render()}};const c=$("#usChat");if(c&&US.msgs.length)setTimeout(()=>{const l=c.lastElementChild;if(l)l.scrollIntoView({block:"start"})},40)};
ACTS.usMic=()=>{if(!CAP.dict)return;micInit();if(MIC.on){CAP.dict.stop().catch(()=>{});return}MIC.target="usT";MIC.after=()=>{if(($("#usT")||{}).value)ACTS.usSend()};
  CAP.dict.start().then(()=>render()).catch(e=>{if(e&&e.code==="not_granted")toast("Mikrofon izni verilmedi")})};
ACTS.usVoice=()=>{US.voice=!US.voice;LS.set("cd_ustav",US.voice);render()};
ACTS.usNew=()=>{US.msgs=[];US.img=null;render()};
ACTS.usSend=async()=>{if(US.busy||!CAP.sample)return;const t=(($("#usT")||{}).value||"").trim();if(!t){toast("Sorunuzu söyleyin veya yazın");return}
  US.msgs.push({role:"user",content:t});US.busy=true;const img=US.img;US.img=null;render();
  const sys=`Sen "Usta"sın: 40 yıllık, sabırlı, sıcak dilli bir Türk bahçıvan ve ziraat mühendisisin. Kullanıcı şu an elleri toprakta, cevabını SESLİ dinleyecek. Bu yüzden: kısa (en fazla 6-7 cümle), sade konuş; tablo, başlık, uzun liste kullanma; en önemli işi ilk cümlede söyle. Bilmediğin veya emin olmadığın şeyi uydurma, "emin değilim, şunu kontrol et" de. ${locPromptText()} Bugün ${NOW.getDate()} ${AY[CM-1]}. Kullanıcının bahçesi: ${gardenCtx()}.${BUL&&bulAge()<8?" Bu haftanın MGM tahmini: "+(BUL.days||[]).slice(0,4).map(x=>fmtD(x.d)+" "+Math.round(x.min)+"/"+Math.round(x.max)+"°C "+(x.sky||"")).join("; "):""}`;
  const hist=US.msgs.map((m,i)=>({role:m.role,content:i===0?sys+"\n\nSoru: "+m.content:m.content}));
  try{const o={modelTier:img?"complex":"default",cache:false};if(img&&CAP.imgOK)o.images=[img.blob];const r=await CAP.sample(hist,o);US.msgs.push({role:"assistant",content:r.text});US.busy=false;render();
    if(US.voice&&CAP.tts)try{await CAP.tts.speak(plainText(r.text).slice(0,1500),{language:"tr"})}catch(e){}}
  catch(e){US.msgs.push({role:"assistant",content:aiErr(e)});US.busy=false;render()}};
