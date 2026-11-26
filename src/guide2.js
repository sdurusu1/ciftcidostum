/* ===================== ÖĞRETİCİ ARAÇLAR: sözlük, nasıl yapılır, ev testi, alışveriş, mutfak, tohum, balkon ===================== */
/* ---- Sözlük ---- */
TITLES.sozluk="📖 Bahçe Sözlüğü";let SZQ="";
const glKey=t=>lcT(t.split(/\s*[(/]/)[0].trim());
VIEWS.sozluk=()=>`<div class="search"><input id="szq" placeholder="Terim ara: şaşırtma, NPK, malç…" value="${esc(SZQ)}" style="width:100%;padding:12px;border:1px solid var(--line);border-radius:14px"></div><div id="szl"></div><p class="xs mut">Rehber ve ders metinlerinde <span class="gl">altı noktalı</span> kelimelere dokunarak da anlamını görebilirsiniz.</p>`;
function szList(){const q=lcT(SZQ);$("#szl").innerHTML=GLOSS.filter(g=>!q||lcT(g[0]+" "+g[1]).includes(q)).map(g=>`<div class="card" style="margin:8px 0"><b>${esc(g[0])}</b><p class="sm" style="margin:4px 0 0">${esc(g[1])}</p></div>`).join("")||`<p class="mut">Bulunamadı. <a data-tab="ask">Çiftçi Dostu'na sorun</a>.</p>`}
AFTER.sozluk=()=>{szList();$("#szq").oninput=e=>{SZQ=e.target.value;szList()}};
const GL_SKIP=new Set(["ocak","tava","çanak","kalem","aşı","sürgün","budama","çapa","drenaj","ph","kompost"]);
const GL_IDX=GLOSS.map((g,i)=>[glKey(g[0]),i]).filter(x=>x[0].length>=4&&!GL_SKIP.has(x[0])).sort((a,b)=>b[0].length-a[0].length);
function glossDOM(root){if(!root)return;const used=new Set(),W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest("button,a,input,textarea,select,.gl,svg,h1,h2,h3,b")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(W.nextNode())nodes.push(W.currentNode);
  nodes.forEach(n=>{const low=lcT(n.nodeValue);for(const [k,i] of GL_IDX){if(used.has(i))continue;let at=low.indexOf(k);while(at>=0&&at>0&&/\p{L}/u.test(low[at-1]))at=low.indexOf(k,at+1);if(at<0)continue;used.add(i);
    const mid=n.splitText(at);mid.splitText(k.length);const s=document.createElement("span");s.className="gl";s.dataset.act="gl";s.dataset.arg=i;s.textContent=mid.nodeValue;mid.parentNode.replaceChild(s,mid);break}})}
ACTS.gl=i=>{const g=GLOSS[+i];modal("📖 "+g[0],`<p>${esc(g[1])}</p><button class="btn ghost full" data-x data-go="sozluk">Tüm sözlük</button>`)};
const GL_VIEWS=new Set(["plant","lesson","soil","prune","nasil","safety","pest","hasat","kurtar"]);

/* ---- Nasıl yapılır ---- */
TITLES.nasil="🎬 Nasıl Yapılır";
VIEWS.nasil=id=>{const H=id&&HOWTO.find(h=>h.id===id);
  if(!H)return `<p class="sm mut">Acemi bahçıvanın en çok zorlandığı işler, adım adım.</p><div class="grid2">${HOWTO.map(h=>`<button class="tile" data-go="nasil:${h.id}"><span class="e">${h.e}</span><b>${esc(h.t)}</b><span>${esc(h.ne)}</span></button>`).join("")}</div>`;
  return `<div class="hero" style="padding:16px"><div class="big" style="font-size:44px">${H.e}</div><h2>${esc(H.t)}</h2><p>${esc(H.ne)}</p><p class="sm"><b>⏰ Ne zaman:</b> ${esc(H.z)}</p></div>
  <div class="steps">${H.s.map((s,i)=>`<div class="card" style="display:flex;gap:12px;margin:10px 0;align-items:flex-start"><div style="width:52px;height:52px;flex:none;border-radius:16px;background:var(--g1);display:flex;align-items:center;justify-content:center;font-size:28px">${s[0]}</div><div><span class="tag">${i+1}. adım</span><b style="display:block;margin-top:2px">${esc(s[1])}</b><p class="sm" style="margin:3px 0 0">${esc(s[2])}</p></div></div>`).join("")}</div>
  ${ttsBtn(H.t+". "+H.s.map((s,i)=>(i+1)+". "+s[1]+". "+s[2]).join(" "))}
  <div class="row" style="margin-top:10px;gap:6px">${(()=>{const i=HOWTO.indexOf(H),n=HOWTO[i+1];return n?`<button class="btn ghost" style="flex:1" data-act="hnext" data-arg="${n.id}">Sonraki: ${n.e} ${esc(n.t)} →</button>`:""})()}</div>`};
ACTS.hnext=id=>{NAV.stack[NAV.stack.length-1]={v:"nasil",a:id};render();scrollTo(0,0)};

/* ---- Evde toprak testi ---- */
TITLES.evtest="🫙 Evde Toprak Testi";
function texClass(sa,si,cl){
  if(si+1.5*cl<15)return "Kum";if(si+1.5*cl>=15&&si+2*cl<30)return "Tınlı kum";
  if((cl>=7&&cl<20&&sa>52&&si+2*cl>=30)||(cl<7&&si<50&&si+2*cl>=30))return "Kumlu tın";
  if(cl>=7&&cl<27&&si>=28&&si<50&&sa<=52)return "Tın";
  if((si>=50&&cl>=12&&cl<27)||(si>=50&&si<80&&cl<12))return "Siltli tın";if(si>=80&&cl<12)return "Silt";
  if(cl>=20&&cl<35&&si<28&&sa>45)return "Kumlu killi tın";if(cl>=27&&cl<40&&sa>20&&sa<=45)return "Killi tın";if(cl>=27&&cl<40&&sa<=20)return "Siltli killi tın";
  if(cl>=35&&sa>45)return "Kumlu kil";if(cl>=40&&si>=40)return "Siltli kil";return "Kil"}
const TEXNOTE={"Kum":"Suyu ve besini tutmaz; bol kompost, sık ve az sulama.","Tınlı kum":"Hızlı kurur; kompost ve malç şart.","Kumlu tın":"İyi drenaj, kolay işlenir; organik maddeyle mükemmel.","Tın":"Bahçe için en ideal toprak.","Siltli tın":"Verimli; yüzeyde kaymak bağlar, malç serin.","Silt":"Kaymak bağlar, sıkışır; kompost ve malç.","Kumlu killi tın":"Orta; organik madde ekleyin.","Killi tın":"Verimli ama ağır; ıslakken işlemeyin, kompost ekleyin.","Siltli killi tın":"Ağır ve geç ısınır; yükseltilmiş yatak ve kompost.","Kumlu kil":"Ağır; drenaj ve kompost.","Siltli kil":"Çok ağır; su birikir, yükseltilmiş yatak önerilir.","Kil":"Çok ağır, geç ısınır, su birikir; yükseltilmiş yatak, bol kompost, ıslakken bellemeyin."};
VIEWS.evtest=()=>{const E=LS.get("cd_evtest",{});return `<p class="sm mut">Laboratuvara gitmeden, evdeki malzemelerle toprağınızı tanıyın. Kesin değerler için toprak analizi yaptırın (<a data-go="toprakanaliz">sonuçları buraya girin</a>).</p>
 <div class="card"><h3 style="margin-top:0">🫙 1. Kavanoz testi (bünye)</h3><ol class="sm" style="padding-left:18px"><li>Düz kenarlı kavanozun 1/3'ünü 10-15 cm derinlikten alınmış toprakla doldurun (taş ve kökleri ayıklayın).</li><li>Kalanına su, bir çay kaşığı bulaşık deterjanı ekleyip 3-5 dakika kuvvetle çalkalayın.</li><li><b>1 dakika</b> sonra dipteki tabakayı işaretleyin: <b>kum</b>.</li><li><b>2 saat</b> sonra yeni tabakayı işaretleyin: <b>silt</b>.</li><li><b>1-2 gün</b> (su duruluncaya kadar) sonra en üst tabaka: <b>kil</b>.</li><li>Her tabakanın kalınlığını mm olarak cetvelle ölçüp girin.</li></ol>
  <div class="grid3"><div class="fld"><label>Kum (mm)</label><input id="eS" type="number" inputmode="decimal" value="${E.s||""}"></div><div class="fld"><label>Silt (mm)</label><input id="eSi" type="number" inputmode="decimal" value="${E.si||""}"></div><div class="fld"><label>Kil (mm)</label><input id="eC" type="number" inputmode="decimal" value="${E.c||""}"></div></div><div id="eTex"></div></div>
 <div class="card"><h3 style="margin-top:0">🧪 2. Sirke ve karbonat (kaba pH)</h3><ol class="sm" style="padding-left:18px"><li>İki kaba birer kaşık toprak koyun.</li><li>Birincisine yarım bardak <b>sirke</b> dökün: köpürüp fokurdarsa toprak <b>kireçli/bazik</b> (yaklaşık pH 7,5+).</li><li>İkinciyi saf suyla (pet şişe su) çamur yapıp <b>karbonat</b> serpin: köpürürse toprak <b>asidik</b>.</li><li>İkisinde de tepki yoksa büyük ihtimalle <b>nötre yakın</b>.</li></ol>
  <div class="seg">${[["kirecli","Sirkede köpürdü"],["notr","Tepki yok"],["asidik","Karbonatta köpürdü"]].map(([k,t])=>`<button class="${E.ph===k?"on":""}" data-act="eph" data-arg="${k}">${t}</button>`).join("")}</div>
  ${E.ph?`<div class="alert ${E.ph==="notr"?"g":"a"}"><div class="sm">${E.ph==="kirecli"?"Kireçli toprak: Türkiye'de çok yaygın. Yaban mersini, kestane, ahududu gibi asit sever bitkiler zorlanır; demir eksikliği (sararma) görülebilir. Bu bir gösterge testidir.":E.ph==="asidik"?"Asidik toprak: patates, çilek, yaban mersini sever; lahanagiller ve fasulye için kireç gerekebilir. Bu bir gösterge testidir.":"Nötre yakın: çoğu sebze ve meyve için uygun."} <button class="btn sm ghost" data-act="soApply" data-arg="${({kirecli:"kireçli",asidik:"asidik",notr:"nötr"})[E.ph]}">Konumuma kaydet</button></div></div>`:""}</div>
 <div class="card"><h3 style="margin-top:0">💧 3. Süzülme (drenaj) testi</h3><ol class="sm" style="padding-left:18px"><li>30 cm derin, 30 cm genişlikte çukur kazın; suyla doldurun, tamamen süzülmesini bekleyin (toprak doysun).</li><li>Tekrar doldurun ve 1 saat sonra su seviyesinin kaç cm düştüğünü ölçün.</li></ol>
  <div class="fld"><label>1 saatte düşüş (cm)</label><input id="eD" type="number" inputmode="decimal" value="${E.d||""}"></div><div id="eDo"></div></div>
 <div class="card"><h3 style="margin-top:0">🪱 4. Solucan sayımı</h3><p class="sm">Toprak nemli ve ılıkken (ilkbahar/sonbahar) 30×30 cm, bir kürek derinliğinde toprak çıkarıp bir torbanın üstünde dağıtın; solucanları sayıp geri koyun.</p>
  <div class="fld"><label>Solucan sayısı</label><input id="eW" type="number" inputmode="numeric" value="${E.w!=null?E.w:""}"></div><div id="eWo"></div></div>
 <button class="btn full" data-act="esave">💾 Sonuçları kaydet</button>`};
AFTER.evtest=()=>{const v=id=>parseFloat(($("#"+id)||{}).value);
  const tex=()=>{const s=v("eS"),si=v("eSi"),c=v("eC");const t=s+si+c;if(!(t>0)){$("#eTex").innerHTML="";return}const ps=s/t*100,psi=si/t*100,pc=c/t*100,cl=texClass(ps,psi,pc);
    $("#eTex").innerHTML=`<div class="alert g"><div class="sm"><b>Kum %${Math.round(ps)} · Silt %${Math.round(psi)} · Kil %${Math.round(pc)} → ${cl}</b><br>${esc(TEXNOTE[cl])}<br><span class="xs mut">Sınıflandırma: ${SRC.soil}. Kavanoz testi yaklaşık sonuç verir.</span></div></div>`};
  const dr=()=>{const d=v("eD");$("#eDo").innerHTML=isNaN(d)?"":`<div class="alert ${d<1.25?"r":d>15?"a":"g"}"><div class="sm">${d<1.25?"<b>Kötü drenaj.</b> Su birikir, kök çürür: yükseltilmiş yatak, kompost, kum değil organik madde ekleyin.":d>15?"<b>Çok hızlı drenaj.</b> Toprak kurak kalır: kompost ve malç ile su tutmayı artırın.":"<b>İyi drenaj</b> (saatte 2,5-15 cm aralığı idealdir)."}</div></div>`};
  const wm=()=>{const w=v("eW");$("#eWo").innerHTML=isNaN(w)?"":`<div class="alert ${w>=10?"g":w>=5?"a":"r"}"><div class="sm">${w>=10?"<b>Canlı, sağlıklı toprak.</b>":w>=5?"<b>Orta.</b> Kompost ve malçla solucanları besleyin.":"<b>Zayıf biyolojik yaşam.</b> Organik madde ekleyin, toprağı çıplak bırakmayın, gereksiz kimyasal ilaçtan kaçının."} <span class="xs mut">(Kılavuz değer: bir kürek toprakta 10+ solucan iyi kabul edilir.)</span></div></div>`};
  ["eS","eSi","eC"].forEach(i=>$("#"+i).oninput=tex);$("#eD").oninput=dr;$("#eW").oninput=wm;tex();dr();wm()};
ACTS.eph=k=>{const E=LS.get("cd_evtest",{});E.ph=k;LS.set("cd_evtest",E);const y=scrollY;render();scrollTo(0,y)};
ACTS.esave=()=>{const E=LS.get("cd_evtest",{});const v=id=>{const x=parseFloat($("#"+id).value);return isNaN(x)?undefined:x};E.s=v("eS");E.si=v("eSi");E.c=v("eC");E.d=v("eD");E.w=v("eW");E.date=today();
  const t=(E.s||0)+(E.si||0)+(E.c||0);if(t>0)E.tex=texClass(E.s/t*100,E.si/t*100,E.c/t*100);LS.set("cd_evtest",E);toast("Kaydedildi");render()};

/* ---- Alışveriş listesi ---- */
TITLES.alisveris="🛒 Alışveriş Listesi";
function shopNeeds(){
  const Y=NOW.getMonth()>=9?NOW.getFullYear()+1:NOW.getFullYear(),PL=udGet("plan",{beds:[]}),need={},area={v:0},rows={v:0,len:0};
  (PL.beds||[]).forEach(B=>{const c=(B.years||{})[Y]||(B.years||{})[NOW.getFullYear()]||{};const cnt={};Object.values(c).forEach(id=>cnt[id]=(cnt[id]||0)+1);
    Object.entries(cnt).forEach(([id,n])=>{const p=P(id);if(!p)return;const [a,b]=spacingCm(p);need[id]=(need[id]||0)+Math.max(1,Math.floor(n*B.cell*B.cell/(a*b)))});area.v+=B.rows*B.cols*B.cell*B.cell/1e4;rows.v+=B.rows;rows.len=Math.max(rows.len,B.cols*B.cell/100)});
  const src=Object.keys(need).length?"plan":"starter";
  if(src==="starter"){const s=LS.get("cd_starter",null);if(s){const A={balkon:2,kucuk:8,orta:25,buyuk:60}[s.f.alan]||8;area.v=A;s.ids.forEach(id=>{const p=P(id),[a,b]=spacingCm(p);need[id]=Math.max(1,Math.floor(A/s.ids.length*1e4/(a*b)))})}}
  return {need,area:area.v,src:Object.keys(need).length?src:null,rows:rows.v,len:rows.len,Y};
}
VIEWS.alisveris=()=>{const N=shopNeeds(),done=LS.get("cd_shopdone",{}),PRC=LS.get("cd_shopprice",{});
  if(!N.src)return `<div class="alert b"><span class="ic">🛒</span><div class="sm">Liste, <a data-go="plan">bahçe planınızdaki</a> hücrelerden veya <a data-go="ilkbahce">İlk Bahçem</a> setinden hesaplanır. Önce birini oluşturun.</div></div>`;
  const items=[];
  Object.entries(N.need).forEach(([id,n])=>{const p=P(id),r=REQ[id]||{},tree=TREES.includes(p.sh),direct=r.direct||["havuc","turp","marul","ispanak","bezelye","fasulye","maydanoz","roka","pancar","misir","dereotu","semizotu","nohut","bakla","borulce","pazi"].includes(id),bulb=["sogan","sarimsak","patates","yerelmasi","tatlipatates"].includes(id);
    const v=bestVars(p,1)[0];const vt=v&&v.s.lv>=2?" · önerilen çeşit: "+v.v.n:"";
    if(tree)items.push([id,"🌳",`${p.n} fidanı (aşılı, sertifikalı)`,n+" adet",vt]);
    else if(bulb)items.push([id,"🧅",`${p.n} ${id==="sogan"?"arpacığı":id==="sarimsak"?"tohumluk diş":id==="tatlipatates"?"fidesi (çelik)":"tohumluk yumru"}`,id==="patates"?`${n} yumru (~${Math.ceil(n*0.06)} kg)`:id==="sogan"?`${n} adet (~${Math.ceil(n*3/1000*10)/10} kg)`:n+" adet",vt]);
    else if(direct)items.push([id,"🌰",`${p.n} tohumu`,`${n} bitki için ocak başı 2-3 tohum → ~${Math.ceil(n*2.5)} tohum`,vt]);
    else items.push([id,"🪴",`${p.n} fidesi`,`${n} adet (+%10 yedek: ${Math.ceil(n*1.1)})`,vt+" · veya kendiniz: ~"+Math.ceil(n*1.5)+" tohum"]);
    if(STAKE.has(id)&&!tree)items.push([id+"_s","🪵",`${p.n} için sırık/kazık`,`${id==="domates"?n:Math.ceil(n/2)} adet (1,8-2,5 m)`,""]);});
  const A=Math.max(1,Math.round(N.area*10)/10);
  items.push(["kompost","♻️","Kompost veya yanmış ahır gübresi",`${Math.round(A*2)}-${Math.round(A*4)} kg (${A} m² × 2-4 kg/m²)`,"Toprağınıza göre Hesaplayıcı'dan ayarlayın"]);
  items.push(["malc","🍂","Malç (saman/yaprak)",`~${Math.round(A*0.07*1000)} litre (${A} m² × 7 cm)`,"Küçük kare saman balyası yaklaşık 150 litre eder"]);
  items.push(["ip","🎗️","Bağlama ipi / rafya, etiket kalemi","1 rulo",""]);
  if(N.rows)items.push(["damla","💧","Damla sulama borusu",`~${Math.ceil(N.rows*N.len*1.1)} m (+ ana hat, filtre, ekler)`,"Sıra başına bir hat"]);
  items.push(["alet","🧰","Temel aletler","Bel küreği, çapa, el küreği, budama makası, eldiven, süzgeçli kova",""]);
  const tot=items.reduce((s,i)=>s+(parseFloat(PRC[i[0]])||0),0);
  return `<div class="alert g"><span class="ic">📋</span><div class="sm">${N.src==="plan"?`Bahçe planınızdaki ${N.Y} hücrelerinden ve bitki aralıklarından hesaplandı.`:"İlk Bahçem setinden ve seçtiğiniz alan büyüklüğünden hesaplandı."} Toplam alan ~${A} m².</div></div>
  <div class="card">${items.map(i=>`<div class="row" style="align-items:flex-start;padding:7px 0;border-bottom:1px solid var(--line);${done[i[0]]?"opacity:.45":""}"><button data-act="shdone" data-arg="${i[0]}" style="width:28px;height:28px;border-radius:8px;border:2px solid var(--g5);flex:none;background:${done[i[0]]?"var(--g5)":"#fff"};color:#fff">${done[i[0]]?"✓":""}</button><div style="flex:1"><b class="sm">${i[1]} ${esc(i[2])}</b><div class="xs">${esc(i[3])}</div>${i[4]?`<div class="xs mut">${esc(i[4])}</div>`:""}</div><input data-shp="${i[0]}" type="number" inputmode="decimal" placeholder="₺" value="${PRC[i[0]]||""}" style="width:72px;padding:6px;border:1px solid var(--line);border-radius:9px"></div>`).join("")}
  <div class="row" style="margin-top:8px"><b style="flex:1">Toplam (girdiğiniz fiyatlar)</b><b>${tot?tl(tot):"—"}</b></div></div>
  <div class="row" style="gap:6px"><button class="btn" style="flex:1" data-act="shcopy">📋 Listeyi kopyala</button><button class="btn ghost" data-act="shledger">📒 Deftere gider yaz</button></div>
  <p class="xs mut" style="margin-top:6px">Fiyatları kendi fideciniz/marketinizden girin; uygulama uydurma fiyat kullanmaz.</p>`};
AFTER.alisveris=()=>{document.querySelectorAll("[data-shp]").forEach(i=>i.onchange=()=>{const P=LS.get("cd_shopprice",{});P[i.dataset.shp]=i.value;LS.set("cd_shopprice",P);const y=scrollY;render();scrollTo(0,y)})};
ACTS.shdone=k=>{const d=LS.get("cd_shopdone",{});d[k]?delete d[k]:d[k]=1;LS.set("cd_shopdone",d);const y=scrollY;render();scrollTo(0,y)};
ACTS.shcopy=()=>{const t=[...document.querySelectorAll("#main .card .row b.sm")].map((b,i)=>"☐ "+b.textContent+" — "+(b.nextElementSibling?b.nextElementSibling.textContent:"")).join("\n");
  (navigator.clipboard?navigator.clipboard.writeText("Çiftçi Dostum alışveriş listesi\n"+t):Promise.reject()).then(()=>toast("Kopyalandı")).catch(()=>modal("📋 Liste",`<textarea style="width:100%;height:300px">${esc(t)}</textarea>`))};
ACTS.shledger=()=>{const P=LS.get("cd_shopprice",{}),sum=Object.values(P).reduce((s,v)=>s+(parseFloat(v)||0),0);if(!sum){toast("Önce fiyat girin");return}ledgerAdd({t:"gider",d:today(),cat:"tohum",amount:sum,note:"Alışveriş listesi"});toast("Deftere "+tl(sum)+" gider yazıldı")};

/* ---- Mutfağa: saklama & değerlendirme ---- */
TITLES.mutfak="🍳 Hasattan Mutfağa";let MQ="";
VIEWS.mutfak=id=>{
  if(id&&P(id)){const p=P(id),S=STORE[id],B=BLANCH[id],U=USE[id]||[];
    return `<div class="row"><div style="width:72px">${plantSVG(p)}</div><h2 style="margin:0">${p.e} ${esc(p.n)}</h2></div>
    ${S?`<h3>🧊 Saklama</h3><div class="card sm"><div class="stats" style="margin-top:0"><div class="stat"><div class="k">Sıcaklık</div><div class="v">${esc(S.T)}°C</div></div><div class="stat"><div class="k">Nem</div><div class="v">%${esc(S.RH)}</div></div><div class="stat"><div class="k">Süre</div><div class="v" style="font-size:12.5px">${esc(S.L)}</div></div></div>${S.n?`<p>${esc(S.n)}</p>`:""}<p class="xs mut">Kaynak: ${SRC.post}. Ev buzdolabı genellikle 3-5°C'dir; 0°C önerilen ürünler sebzeliğin en soğuk köşesinde en uzun dayanır.</p></div>`:""}
    ${B?`<h3>❄️ Dondurma</h3><div class="card sm"><p><b>Haşlama (blanşlama):</b> ${esc(B)}</p><p>Su tekrar kaynayınca süreyi başlatın; hemen buzlu suda aynı süre soğutun, süzüp kurulayın, hava almayan poşette dondurun (-18°C'de 8-12 ay).</p><p class="xs mut">Kaynak: ${SRC.blanch}</p></div>`:""}
    ${U.length?`<h3>🫙 Geleneksel değerlendirme</h3><div class="card"><ul class="clean okl">${U.map(u=>`<li class="sm">${esc(u)}</li>`).join("")}</ul></div>`:""}
    ${CAP.sample?`<button class="btn full" data-act="mtarif" data-arg="${id}">👩‍🍳 Fazla ${esc(p.n.toLocaleLowerCase("tr"))} var, ne yapayım? (tarif öner)</button><div id="mtO"></div>`:""}
    <div class="alert a" style="margin-top:12px"><span class="ic">⚠️</span><div class="xs">Ev konservesinde (salça, turşu hariç düşük asitli sebzeler: fasulye, bamya, bezelye) botulizm riski vardır: kavanozlar yeterli süre kaynatılmalı, kapağı şişmiş kavanozu tatmadan atın. Çiğ sarımsak veya otu yağda oda sıcaklığında saklamayın.</div></div>`}
  const L=PLANTS.filter(p=>STORE[p.id]||USE[p.id]);
  return `<p class="sm mut">Hasattan sonra ürününüzü ne kadar, nasıl saklayacağınız ve geleneksel değerlendirme yolları.</p><input id="mq" placeholder="Ürün ara…" value="${esc(MQ)}" style="width:100%;padding:12px;border:1px solid var(--line);border-radius:14px"><div id="ml">${L.map(p=>plRow(p,STORE[p.id]?`${esc(STORE[p.id].T)}°C · ${esc(STORE[p.id].L)}`:"").replace(`data-go="plant:${p.id}"`,`data-go="mutfak:${p.id}" data-n="${esc(lcT(p.n))}"`)).join("")}</div>`};
AFTER.mutfak=id=>{const q=$("#mq");if(q)q.oninput=e=>{MQ=e.target.value;const k=lcT(MQ);document.querySelectorAll("#ml [data-n]").forEach(b=>b.style.display=b.dataset.n.includes(k)?"":"none")}};
ACTS.mtarif=async id=>{const p=P(id),o=$("#mtO");o.innerHTML=aiBox(`<span class="dots">Tarif düşünüyorum</span>`);
  try{const r=await CAP.sample(`Türk mutfağından, evde kolay yapılabilecek, fazla ${p.n} değerlendiren 3 tarif öner (biri kış için saklamalık olsun). Her biri: ad, malzemeler (ölçülü), 4-6 kısa adım. Türkçe. Gıda güvenliği gerektiren yerde (konserve, kurutma) uyarı ekle.`,{cache:true,onText:({text})=>{o.innerHTML=aiBox(md(text))}});o.innerHTML=aiBox(md(r.text)+ttsBtn(r.text))}catch(e){o.innerHTML=`<div class="alert a"><div>${aiErr(e)}</div></div>`}};

/* ---- Tohumunu kendin al ---- */
TITLES.tohumal="🌰 Tohumunu Kendin Al";
VIEWS.tohumal=id=>{
  if(id&&SEEDSAVE[id]){const p=P(id),S=SEEDSAVE[id];return `<div class="row"><div style="width:72px">${plantSVG(p)}</div><div><h2 style="margin:0">${p.e} ${esc(p.n)}</h2><span class="tag">${SEEDTIP[S.tip]}</span> <span class="tag ${S.zor>=3?"r":S.zor===2?"a":""}">${["","Kolay","Orta","Zor"][S.zor]}</span>${S.yil===2?` <span class="tag b">İki yıllık</span>`:""}</div></div>
    <div class="card sm"><p><b>📏 Çeşitler arası mesafe:</b> ${esc(S.iz)}</p><p><b>🛠️ Nasıl:</b> ${esc(S.nasil)}</p><p><b>💾 Saklama:</b> Tamamen kuruyan tohumu kâğıt zarfa, sonra hava almayan kavanoza koyup serin, karanlık yerde (buzdolabı da olur) saklayın. Etikete çeşit ve yıl yazın.</p><p class="xs mut">Kaynak: ${SRC.seed}</p></div>
    ${(VARS[id]||[]).some(v=>/F1|hibrit/i.test(v.n+" "+(v.t||"")))?`<div class="alert a"><span class="ic">⚠️</span><div class="sm">${esc(p.n)} çeşitlerinden <b>F1 (hibrit)</b> olanların tohumu aynı bitkiyi vermez. Yerel/atalık çeşitlerden tohum alın.</div></div>`:""}
    <button class="btn full" data-act="tsave" data-arg="${id}">🌰 Aldığım tohumu Tohumlarım'a ekle</button>`}
  return `<div class="alert a"><span class="ic">⚠️</span><div class="sm"><b>Önce kontrol edin:</b> Paketinde <b>F1</b> veya <b>hibrit</b> yazan çeşitlerden alınan tohum ana bitkiye benzemez. Yerel (atalık) çeşitlerden tohum alın; Türkiye'de köy tohumu takas şenlikleri ve tohum bankaları vardır.</div></div>
  <p class="sm"><b>Kolaydan zora:</b> kendine tozlanan (domates, fasulye, bezelye, marul) en kolayıdır; böcekle tozlananlar (kabak, salatalık) karışır; iki yıllıklar (havuç, soğan, lahana) sabır ister.</p>
  ${[1,2,3].map(z=>`<h3>${["","🟢 Kolay","🟠 Orta","🔴 Zor"][z]}</h3>${Object.keys(SEEDSAVE).filter(i=>SEEDSAVE[i].zor===z&&P(i)).map(i=>plRow(P(i),SEEDTIP[SEEDSAVE[i].tip]+" · "+esc(SEEDSAVE[i].iz.split(";")[0].split("(")[0])).replace(`data-go="plant:${i}"`,`data-go="tohumal:${i}"`)).join("")}`).join("")}`};
ACTS.tsave=id=>{const p=P(id),L=udGet("seeds",[]).slice();L.push({id:uid(),pid:id,name:p.n,y:NOW.getFullYear(),exp:NOW.getFullYear()+((VIA&&VIA[id])||3),own:true,note:"Kendi tohumum"});udSet("seeds",L);toast("Tohumlarım'a eklendi 🌰");go("tohum")};

/* ---- Balkon & saksı ---- */
TITLES.balkon="🪴 Balkon & Saksı Bahçesi";
VIEWS.balkon=()=>{const y=LS.get("cd_balyon","g"),Y=BALKON_YON[y],okIds=Object.keys(POT).filter(i=>P(i)&&POT[i].sun<=({g:8,b:6,d:5,k:3})[y]);
  return `<div class="hero" style="background:linear-gradient(140deg,#2f78b5,#7fb6e0 60%,#d8ecf8)"><div class="big">🪴</div><h2>Bahçeniz yok mu? Balkon yeter.</h2><p>Balkonunuz hangi yöne bakıyor?</p>
   <div class="seg" style="background:rgba(255,255,255,.4)">${Object.entries(BALKON_YON).map(([k,v])=>`<button class="${k===y?"on":""}" data-act="balyon" data-arg="${k}">${v.n}</button>`).join("")}</div></div>
  <div class="card"><b>☀️ ${Y.n} balkon: ${Y.sun} güneş</b><p class="sm"><b>En iyiler:</b> ${esc(Y.ok)}</p><p class="sm mut">${esc(Y.not)}</p></div>
  <h2>🌱 Bu balkona uygun bitkiler</h2>
  ${okIds.map(i=>{const p=P(i),T=POT[i];return `<button class="pl" data-go="plant:${i}">${plantSVG(p)}<span class="t"><b>${p.e} ${esc(p.n)}</b><span>Saksı ${esc(T.L)} L · en az ${T.dr} cm derin · ${T.sun}+ saat güneş${T.n?" · "+esc(T.n):""}</span></span><span class="go">›</span></button>`}).join("")}
  <h2>🧱 Saksı toprağı & bakım</h2><div class="card sm"><ul class="clean okl">
   <li><b>Bahçe toprağı tek başına kullanmayın:</b> saksıda sıkışır, su tutmaz. Hazır saksı toprağı veya yaklaşık 2 ölçü torf/kokopit + 1 ölçü kompost + 1 ölçü perlit karışımı.</li>
   <li><b>Drenaj deliği şart.</b> Altına çakıl koymak drenajı iyileştirmez; delik ve süzek toprak yeterlidir.</li>
   <li><b>Sulama:</b> Yazın küçük saksılar her gün, büyükler 1-2 günde bir; parmak testiyle. Damla veya fitilli (kendinden sulamalı) saksılar tatilde kurtarır.</li>
   <li><b>Besleme:</b> Saksıda besin çabuk tükenir; meyveli sebzelere çiçeklenmeden itibaren 10-15 günde bir sıvı gübre.</li>
   <li><b>Rüzgâr:</b> Yüksek katlarda uzun bitkileri bağlayın, saksıları korkuluğa değil zemine yakın koyun.</li></ul></div>
  <div class="alert a"><span class="ic">🏗️</span><div class="sm"><b>Ağırlık:</b> Islak saksı toprağı litre başına yaklaşık 1 kg gelir; 40 litrelik bir saksı ~40-50 kg'dır. Ağır saksıları balkonun ucu yerine bina duvarı dibine yerleştirin; eski veya çatlak balkonlarda bir yapı ustasına danışın. Korkuluğa asılı saksıları sağlam bağlayın; düşerse ciddi kazaya yol açar.</div></div>
  <button class="btn full" data-act="balIlk">🌱 Balkonum için İlk Bahçe planı çıkar</button>`};
ACTS.balyon=k=>{LS.set("cd_balyon",k);render()};
ACTS.balIlk=()=>{IB.alan="balkon";LS.set("cd_ibform",IB);go("ilkbahce")};

/* ---- Sıcak dalgası & don alarmı (bülten verisinden) ---- */
function weatherAlarms(){const D=bulDays(7);const fr=D.filter(x=>x.min<=0),cold=D.filter(x=>x.min>0&&x.min<=3),h38=D.filter(x=>x.max>=38),h35=D.filter(x=>x.max>=35&&x.max<38);const A=[];
  if(fr.length)A.push(["r","❄️",`Don: ${fr.map(x=>fmtD(x.d)+" "+Math.round(x.min)+"°C").join(", ")}`,"Hassas fide ve saksıları akşam örtün (tülbent, battaniye, ters kova); saksıları duvar dibine çekin; akşamüstü toprağı sulayın; örtüyü sabah güneş ısıtınca kaldırın."]);
  else if(cold.length)A.push(["a","🥶",`Soğuk gece: ${cold.map(x=>fmtD(x.d)+" "+Math.round(x.min)+"°C").join(", ")}`,"Çukur ve vadi tabanlarında yer donu olabilir; genç fideleri örtün."]);
  if(h38.length)A.push(["r","🔥",`Sıcak dalgası: ${h38.map(x=>fmtD(x.d)+" "+Math.round(x.max)+"°C").join(", ")}`,"Sabah erken derin sulama, kalın malç, öğlen %30-50 gölge file. Saksıları gölgeye alın. Bu günlerde ilaçlama, gübreleme ve dikim yapmayın; domates-biberde çiçek dökümü olabilir."]);
  else if(h35.length)A.push(["a","🥵",`Çok sıcak: ${h35.map(x=>fmtD(x.d)+" "+Math.round(x.max)+"°C").join(", ")}`,"Sabah sulayın, öğlen ilaçlama ve gübre vermeyin; kükürtlü ilaç kullanmayın."]);
  return A}
function alarmHtml(){return weatherAlarms().map(a=>`<div class="alert ${a[0]}"><span class="ic">${a[1]}</span><div class="sm"><b>${esc(a[2])}</b><br>${esc(a[3])}<div class="xs mut">Kaynak: MGM tahmini (haftalık bülten, ${fmtD(BUL.updated)})</div></div></div>`).join("")}
