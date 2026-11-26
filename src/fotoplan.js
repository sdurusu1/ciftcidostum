/* ===================== FOTOĞRAFLA (DRONE) BAHÇE PLANLAMA ===================== */
TITLES.fotoplan="📸 Fotoğrafla Bahçe Planı";
TOOLS.unshift(["fotoplan","📸","Fotoğrafla planla"]);
const ZT={sebze:["🥕 Sebze","#8bc34a"],meyve:["🍎 Meyve ağaçları","#e57373"],asma:["🍇 Asma/üzümsü","#9575cd"],ot:["🌿 Aromatik ot","#4db6ac"],cicek:["🌸 Çiçek/tozlayıcı","#f06292"],oturma:["🪑 Oturma","#ffb74d"],cocuk:["🧸 Çocuk alanı","#ffd54f"],kompost:["♻️ Kompost","#8d6e63"],sera:["🏠 Sera/tünel","#81d4fa"],yol:["🚶 Yol","#bdbdbd"],mevcut:["📍 Mevcut","#757575"],cim:["🌱 Çim","#aed581"]};
const MK={su:["💧","Su kaynağı"],ev:["🏠","Ev/bina"],agac:["🌳","Mevcut ağaç"],giris:["🚪","Giriş"],egim:["⛰️","Eğim/taşlık"],golge:["🌥️","Gölgeli yer"]};
const GOALS=["Sebze bahçesi","Meyve ağaçları","Asma/üzümsü","Aromatik otlar","Çiçek & tozlayıcı","Oturma alanı","Çocuk alanı","Kompost köşesi","Sera/tünel","Az bakım"];
let FPM={mk:"su",busy:false,sel:null};
function fpGet(){const f=udGet("aiplan",null)||{W:20,H:15,north:"up",goals:["Sebze bahçesi","Meyve ağaçları","Aromatik otlar","Kompost köşesi"],notes:"",markers:[],plan:null,hist:[]};if(!f.img)f.img=LS.get("cd_fpimg",null);return f}
function fpSet(f){const c=Object.assign({},f);if(c.img&&c.img.startsWith("data:")){LS.set("cd_fpimg",c.img);delete c.img}udSet("aiplan",c)}
VIEWS.fotoplan=()=>{
  const F=fpGet(),Z=(F.plan&&F.plan.zones)||[];
  if(!F.img)return `<div class="hero" style="background:linear-gradient(140deg,#2a6a3f,#4a9a5a 60%,#7ab0d0)"><div class="big">🛸</div><h2>Fotoğrafla planla</h2><p>Bahçenizin fotoğrafını yükleyin; yapay zekâ güneşi, gölgeyi, su kaynağını ve iklimi hesaba katarak nereye ne ekileceğini fotoğrafın üzerine çizsin. Sonra birlikte düzenleyin.</p></div>
   <label class="drop" for="fpFile" style="margin-top:12px"><div class="e">📷</div><b>Bahçe fotoğrafı yükle</b><div class="xs mut">Drone / kuşbakışı en iyisi</div></label><input type="file" id="fpFile" accept="image/*" class="hidden">
   <h3>📐 İyi sonuç için</h3><div class="card"><ul class="clean okl">
    <li><b>Drone ile 20-40 m yükseklikten, tam tepeden</b> çekin; bahçenin tamamı kadrajda olsun.</li>
    <li>Öğle saatinde çekilen fotoğrafta gölgeler kısadır; sabah veya akşamüstü çekilen fotoğraf ise ağaç ve binaların gölgesini gösterir (ikisi de işe yarar).</li>
    <li>Drone yoksa çatıdan, balkondan veya yüksek bir noktadan çekin.</li>
    <li>Google Haritalar'ın uydu görüntüsünün ekran görüntüsü de kullanılabilir.</li>
    <li>Ölçeği bilmek önemli: bahçenin yaklaşık en ve boyunu (adımlayarak bile) not edin.</li></ul></div>
   ${!CAP.sample?`<div class="alert a"><span class="ic">ℹ️</span><div>Yapay zekâ bu görünümde kullanılamıyor; fotoğraf yükleyip işaretleyebilirsiniz ama plan oluşturmak için uygulamayı claude.ai'de açın.</div></div>`:""}`;
  return `
  <div style="position:relative;border-radius:16px;overflow:hidden;box-shadow:var(--sh);touch-action:manipulation" id="fpWrap">
   <img src="${esc(F.img)}" id="fpImg" style="width:100%;display:block" alt="Bahçe">
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
    ${Z.map((z,i)=>{const c=(ZT[z.tur]||ZT.sebze)[1];return `<rect x="${z.x*100}" y="${z.y*100}" width="${z.w*100}" height="${z.h*100}" fill="${c}" fill-opacity="${FPM.sel===i?.55:.33}" stroke="${c}" stroke-width="${FPM.sel===i?.9:.5}" vector-effect="non-scaling-stroke" style="stroke-width:${FPM.sel===i?3:2}px"/>`}).join("")}
   </svg>
   ${Z.map((z,i)=>`<button data-act="fpZone" data-arg="${i}" style="position:absolute;left:${(z.x+z.w/2)*100}%;top:${(z.y+z.h/2)*100}%;transform:translate(-50%,-50%);background:rgba(255,255,255,.92);border-radius:10px;padding:2px 7px;font-size:11.5px;font-weight:900;box-shadow:0 1px 4px rgba(0,0,0,.25);max-width:${Math.max(18,z.w*100)}%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${i+1}. ${esc(z.ad)}</button>`).join("")}
   ${(F.markers||[]).map((m,i)=>`<span style="position:absolute;left:${m.x*100}%;top:${m.y*100}%;transform:translate(-50%,-50%);font-size:22px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6));pointer-events:none">${MK[m.t][0]}</span>`).join("")}
   ${F.north&&F.north!=="?"?`<span style="position:absolute;right:8px;top:8px;background:rgba(255,255,255,.9);border-radius:99px;width:34px;height:34px;display:flex;align-items:center;justify-content:center;font-weight:900;transform:rotate(${{up:0,right:90,down:180,left:270}[F.north]}deg)">⬆<span style="position:absolute;top:-2px;font-size:9px">K</span></span>`:""}
  </div>
  <p class="xs mut" style="margin:6px 0 0">Fotoğrafa dokunarak işaret koyun: <b>${MK[FPM.mk][0]} ${MK[FPM.mk][1]}</b></p>
  <div class="chips" style="margin-top:4px">${Object.entries(MK).map(([k,m])=>`<button class="chip ${FPM.mk===k?"on":""}" data-act="fpMk" data-arg="${k}">${m[0]} ${m[1]}</button>`).join("")}<button class="chip" data-act="fpMkClr">↩️ Son işareti sil</button></div>
  <div class="card">
   <div class="grid2"><div class="fld"><label>Görünen alan eni (m)</label><input id="fpW" type="number" value="${F.W}"></div><div class="fld"><label>Görünen alan boyu (m)</label><input id="fpH" type="number" value="${F.H}"></div></div>
   <div class="fld"><label>Kuzey hangi yönde?</label><select id="fpN">${[["up","Fotoğrafın üstü kuzey"],["right","Sağı kuzey"],["down","Altı kuzey"],["left","Solu kuzey"],["?","Bilmiyorum (gölgelerden tahmin et)"]].map(o=>`<option value="${o[0]}" ${F.north===o[0]?"selected":""}>${o[1]}</option>`).join("")}</select><div class="xs mut" style="margin-top:3px">İpucu: Telefon pusulasıyla fotoğrafı çektiğiniz yönü kontrol edin; drone uygulamaları da yönü gösterir.</div></div>
   <label style="font-weight:800;font-size:13.5px">Ne istiyorsunuz?</label>
   <div class="chips" style="flex-wrap:wrap;margin-top:6px">${GOALS.map(g=>`<button class="chip ${F.goals.includes(g)?"on":""}" data-act="fpGoal" data-arg="${esc(g)}">${esc(g)}</button>`).join("")}</div>
   <div class="fld"><label>Notlar / istekler</label><textarea id="fpNotes" placeholder="Örn: Ceviz ağacının altı gölge. 3 elma, 1 kiraz istiyorum. Domates ve biber çok ekilsin. Bahçe hafif güneye eğimli.">${esc(F.notes||"")}</textarea>${micBtn("fpNotes")}</div>
   <button class="btn full" data-act="fpRun" ${!CAP.sample||FPM.busy?"disabled":""}>${FPM.busy?"Planlanıyor…":F.plan?"🔄 Baştan yeniden planla":"🤖 Yapay zekâ ile planla"}</button>
   ${CAP.sample&&!CAP.imgOK?`<p class="xs mut">Not: Bu görünümde fotoğraf gönderimi desteklenmiyor olabilir.</p>`:""}
  </div>
  <div id="fpOut">${F.plan?fpPlanHtml(F):""}</div>
  <div class="row" style="margin-top:10px"><label class="btn ghost" for="fpFile2" style="flex:1">📷 Fotoğrafı değiştir</label><input type="file" id="fpFile2" accept="image/*" class="hidden"><button class="btn ghost" data-act="fpReset">🗑️ Sıfırla</button></div>`;
};
function fpPlanHtml(F){const P2=F.plan,Z=P2.zones||[];
  return `${P2.analiz?`<div class="card"><h3 style="margin-top:0">🔎 Bahçe analizi</h3><p>${esc(P2.analiz)}</p>${P2.gunes?`<p class="sm"><b>☀️ Güneş ve gölge:</b> ${esc(P2.gunes)}</p>`:""}${ttsBtn((P2.analiz||"")+" "+(P2.gunes||""))}</div>`:""}
  <h2>🗺️ Bölgeler (${Z.length})</h2>
  ${Z.map((z,i)=>{const t=ZT[z.tur]||ZT.sebze,area=z.w*F.W*z.h*F.H,pl=(z.bitkiler||[]).map(P).filter(Boolean);return `<div class="card" style="border-left:6px solid ${t[1]};${FPM.sel===i?"box-shadow:0 0 0 3px "+t[1]:""}" id="fpz${i}">
   <div class="row"><b style="flex:1">${i+1}. ${esc(z.ad)}</b><span class="tag" style="background:${t[1]}33;color:#333">${t[0]}</span></div>
   <div class="xs mut">${(z.w*F.W).toFixed(1)} × ${(z.h*F.H).toFixed(1)} m · ~${area.toFixed(0)} m²${z.adet?" · "+esc(z.adet):""}</div>
   ${pl.length?`<div class="chips" style="flex-wrap:wrap;margin-top:6px">${pl.map(p=>{const s=suit(p).lv;return `<button class="chip" data-go="plant:${p.id}">${p.e} ${esc(p.n)} ${LV[s].e}</button>`}).join("")}</div>`:""}
   ${(z.cesitler||[]).length?`<div class="sm">🧬 Önerilen çeşitler: ${z.cesitler.map(esc).join(", ")}</div>`:""}
   ${z.neden?`<p class="sm" style="margin:6px 0 2px"><b>Neden burası:</b> ${esc(z.neden)}</p>`:""}${z.bakim?`<p class="sm" style="margin:2px 0"><b>Bakım:</b> ${esc(z.bakim)}</p>`:""}
   <div class="row" style="margin-top:6px">${["sebze","ot","cicek"].includes(z.tur)&&pl.some(p=>FAM[p.id])?`<button class="btn sm ghost" data-act="fpToBed" data-arg="${i}">🗺️ Kareli parsel planına aktar</button>`:""}${pl.length?`<button class="btn sm ghost" data-act="fpIcs" data-arg="${i}">📆 Takvime</button>`:""}<button class="btn sm ghost" data-act="fpDelZ" data-arg="${i}">🗑️</button></div></div>`}).join("")}
  ${(P2.yapilacaklar||[]).length?`<h3>✅ Uygulama sırası</h3><div class="card"><ol style="padding-left:20px;margin:4px 0">${P2.yapilacaklar.map(x=>`<li style="margin:4px 0">${esc(x)}</li>`).join("")}</ol></div>`:""}
  ${(P2.uyarilar||[]).map(u=>`<div class="alert a"><span class="ic">⚠️</span><div>${esc(u)}</div></div>`).join("")}
  <h3>💬 Planı birlikte düzenleyelim</h3>
  <div class="card">${(F.hist||[]).filter(h=>h.role==="user").slice(-4).map(h=>`<div class="msg u"><div class="bb">${esc(h.content)}</div></div>`).join("")}
   <div class="fld"><textarea id="fpRev" placeholder="Örn: Meyve ağaçlarını kuzey sınırına al. Kompostu evin arkasına taşı. Sebze alanını büyüt, çilek ekle."></textarea>${micBtn("fpRev")}</div>
   <button class="btn full" data-act="fpRevise" ${FPM.busy||!CAP.sample?"disabled":""}>${FPM.busy?"Güncelleniyor…":"✏️ Planı güncelle"}</button></div>`;
}
function fpReadForm(F){const w=$("#fpW"),h=$("#fpH");if(!w)return F;F.W=Math.max(1,+w.value||F.W);F.H=Math.max(1,+h.value||F.H);F.north=$("#fpN").value;F.notes=$("#fpNotes").value;return F}
AFTER.fotoplan=()=>{
  const load=async e=>{const f=e.target.files[0];if(!f)return;try{const r=await resizeImage(f,1400,.85);const F=fpGet();let img=r.dataURL;
      if(CAP.assets){try{const u=await CAP.assets.upload(r.blob);if(u&&u.url)img=u.url}catch(err){}}
      F.img=img;F.plan=null;F.hist=[];F.markers=[];fpSet(F);render()}catch(err){toast("Fotoğraf okunamadı")}};
  ["fpFile","fpFile2"].forEach(id=>{const el=$("#"+id);if(el)el.onchange=load});
  const wrap=$("#fpWrap");if(wrap)wrap.addEventListener("click",e=>{if(e.target.closest("[data-act]"))return;const r=$("#fpImg").getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(x<0||x>1||y<0||y>1)return;
    const F=fpReadForm(fpGet());F.markers=F.markers||[];F.markers.push({t:FPM.mk,x:+x.toFixed(3),y:+y.toFixed(3)});fpSet(F);const sy=scrollY;render();scrollTo(0,sy)});
  ["fpW","fpH","fpN","fpNotes"].forEach(id=>{const el=$("#"+id);if(el)el.onchange=()=>fpSet(fpReadForm(fpGet()))});
};
ACTS.fpMk=k=>{FPM.mk=k;const y=scrollY;render();scrollTo(0,y)};
ACTS.fpMkClr=()=>{const F=fpReadForm(fpGet());(F.markers||[]).pop();fpSet(F);const y=scrollY;render();scrollTo(0,y)};
ACTS.fpGoal=g=>{const F=fpReadForm(fpGet());F.goals=F.goals.includes(g)?F.goals.filter(x=>x!==g):[...F.goals,g];fpSet(F);const y=scrollY;render();scrollTo(0,y)};
ACTS.fpZone=i=>{FPM.sel=FPM.sel===+i?null:+i;const y=scrollY;render();scrollTo(0,y);const el=$("#fpz"+i);if(el&&FPM.sel!=null)el.scrollIntoView({behavior:"smooth",block:"center"})};
ACTS.fpDelZ=i=>{const F=fpGet();F.plan.zones.splice(+i,1);FPM.sel=null;fpSet(F);render()};
ACTS.fpReset=()=>confirmBox("Fotoğraf, işaretler ve plan silinecek.","Sıfırla",()=>{udSet("aiplan",null);LS.set("cd_fpimg",null);FPM.sel=null;render()});
ACTS.fpIcs=i=>{const F=fpGet(),z=F.plan.zones[+i];deliverICS((z.bitkiler||[]).map(P).filter(Boolean).flatMap(plantEvents),"bahce-bolge-"+(+i+1))};
ACTS.fpToBed=i=>{const F=fpGet(),z=F.plan.zones[+i],cell=50;const W=z.w*F.W,H=z.h*F.H;const cols=Math.max(2,Math.min(24,Math.round(W*100/cell))),rows=Math.max(2,Math.min(30,Math.round(H*100/cell)));
  const ids=(z.bitkiler||[]).filter(id=>FAM[id]);const cells={};if(ids.length){const per=Math.max(1,Math.floor(cols/ids.length));for(let c=0;c<cols;c++){const id=ids[Math.min(ids.length-1,Math.floor(c/per))];for(let r=0;r<rows;r++){const [a,b]=spacingCm(P(id));const step=Math.max(1,Math.round(Math.max(a,b)/cell));if(r%step===0&&c%Math.max(1,Math.round(Math.min(a,b)/cell))===0)cells[r+","+c]=id}}}
  const PL=udGet("plan",{beds:[]});PL.beds.push({id:uid(),name:z.ad,cell,cols,rows,years:{[NOW.getFullYear()+(CM>=10?1:0)]:cells}});udSet("plan",PL);PS.bed=PL.beds.length-1;PS.year=NOW.getFullYear()+(CM>=10?1:0);
  toast("Parsel oluşturuldu; komşu ve ekim nöbeti kontrolleriyle düzenleyin");go("plan")};
function fpPrompt(F,revision){
  const c=climate();const plist=PLANTS.map(p=>{const s=suit(p).lv;return p.id+"="+p.n+(s===3?"★":s===0?"⛔":"")}).join("; ");
  const nm={up:"üst kenarı",right:"sağ kenarı",down:"alt kenarı",left:"sol kenarı"};
  const mk=(F.markers||[]).map(m=>`${MK[m.t][1]} (x=${m.x}, y=${m.y})`).join("; ")||"yok";
  return `Sen deneyimli bir peyzaj mimarı ve ziraat mühendisisin; Türkiye'de hobi ve ev bahçeleri planlıyorsun. Türkçe yaz.
${locPromptText()}
Ekteki fotoğraf planlanacak bahçenin ${F.north==="?"?"yönü bilinmeyen":"kuşbakışı"} görüntüsüdür. Görüntünün kapsadığı alan yaklaşık ${F.W} m (yatay) × ${F.H} m (dikey).
Kuzey yönü: ${F.north==="?"?"bilinmiyor; gölgelerin yönünden tahmin et ve tahmini belirt":"fotoğrafın "+nm[F.north]}.
Kullanıcının fotoğraf üzerine koyduğu işaretler (x,y 0-1 arası, sol üst köşe 0,0): ${mk}.
Hedefler: ${F.goals.join(", ")||"genel hobi bahçesi"}. Notlar: ${F.notes||"yok"}.
İlkeler: Türkiye kuzey yarımkürededir; güney tarafı en çok güneşi alır, bina ve ağaçların kuzey tarafı gölgede kalır. Uzun bitkileri ve ağaçları sebzeleri gölgelemeyecek şekilde kuzey/kuzeybatı tarafa yerleştir. Sebze ve ot bölgeleri günde 6-8 saat güneş alan ve su kaynağına yakın yerde olsun. Meyve ağacı aralıkları ölçeğe göre gerçekçi olsun (bodur 3-4 m, standart 5-8 m, ceviz 10+ m); temel ve borulara yakın büyük ağaç koyma. Kompost ulaşılabilir ama gözden uzak olsun. Mevcut bina, ağaç, yol ve sert zeminin üzerine ekim bölgesi koyma; bunları "mevcut" türüyle işaretleyebilirsin. İklime uymayan (⛔) bitkileri önerme; ★ olanları tercih et.
Bitki kimliklerini YALNIZCA bu listeden kullan (id=ad): ${plist}
${revision?`Önceki plan (JSON): ${JSON.stringify(F.plan)}\nKullanıcının değişiklik isteği: "${revision}". Planı bu isteğe göre güncelle; değişmeyen bölgeleri koru.`:""}
ÇIKTI: Yalnızca geçerli JSON yaz, açıklama veya kod bloğu ekleme. Şema:
{"analiz":"Fotoğrafta gördüklerin: mevcut ağaçlar, bina, gölge, yol, eğim, zemin (2-4 cümle)","gunes":"Güneş ve gölge değerlendirmesi (1-2 cümle)","zones":[{"ad":"kısa ad","tur":"sebze|meyve|asma|ot|cicek|oturma|cocuk|kompost|sera|yol|mevcut|cim","x":0.1,"y":0.1,"w":0.2,"h":0.2,"bitkiler":["id"],"cesitler":["isteğe bağlı çeşit adları"],"adet":"ör. 3 elma, 2 armut veya 12 domates","neden":"1-2 cümle","bakim":"1 cümle"}],"yapilacaklar":["uygulama sırasıyla 4-8 adım; mevsime göre ne zaman"],"uyarilar":["varsa"]}
Kurallar: x,y sol üst köşe; x,y,w,h 0 ile 1 arasında ve x+w ≤ 1, y+h ≤ 1; bölgeler birbiriyle çakışmasın; 4-10 bölge; fotoğrafın gerçek görünümüne uy.`;
}
function fpParse(t){const a=t.indexOf("{"),b=t.lastIndexOf("}");if(a<0||b<a)throw new Error("json");const j=JSON.parse(t.slice(a,b+1));
  j.zones=(j.zones||[]).map(z=>{const cl=v=>Math.max(0,Math.min(1,+v||0));let x=cl(z.x),y=cl(z.y),w=cl(z.w),h=cl(z.h);if(x+w>1)w=1-x;if(y+h>1)h=1-y;return Object.assign({},z,{x,y,w:Math.max(.02,w),h:Math.max(.02,h),tur:ZT[z.tur]?z.tur:"sebze",bitkiler:(z.bitkiler||[]).filter(id=>P(id)),ad:String(z.ad||"Bölge").slice(0,40)})});return j}
async function fpCall(revision){
  if(!CAP.sample||FPM.busy)return;const F=fpReadForm(fpGet());if(!F.img){toast("Önce fotoğraf yükleyin");return}
  FPM.busy=true;fpSet(F);render();const out=$("#fpOut");if(out)out.insertAdjacentHTML("afterbegin",`<div class="msg a" style="display:block"><div class="bb"><span class="dots">Bahçenizi inceliyorum (bu 20-60 saniye sürebilir)</span></div></div>`);
  try{const blob=await (await fetch(F.img)).blob();const opts={modelTier:"complex",cache:false};if(CAP.imgOK)opts.images=[blob];
    const r=await CAP.sample(fpPrompt(F,revision),opts);let plan;
    try{plan=fpParse(r.text)}catch(e){const r2=await CAP.sample("Aşağıdaki metni şemaya uygun GEÇERLİ JSON'a dönüştür, yalnızca JSON yaz:\n"+r.text,{modelTier:"default",cache:false});plan=fpParse(r2.text)}
    const G2=fpGet();G2.plan=plan;G2.hist=[...(G2.hist||[]),...(revision?[{role:"user",content:revision}]:[])].slice(-10);fpSet(G2);FPM.sel=null;toast("Plan hazır");
  }catch(e){toast(e&&e.code==="rate_limited"?"Yoğunluk var, biraz sonra deneyin":"Plan oluşturulamadı, tekrar deneyin")}
  FPM.busy=false;render();setTimeout(()=>{const o=$("#fpOut");if(o)o.scrollIntoView({behavior:"smooth"})},80);
}
ACTS.fpRun=()=>fpCall(null);
ACTS.fpRevise=()=>{const t=($("#fpRev").value||"").trim();if(!t){toast("Ne değiştirmek istediğinizi yazın");return}fpCall(t)};
const _vplan=VIEWS.plan;
VIEWS.plan=()=>`<button class="alert g" data-go="fotoplan" style="width:100%;text-align:left;border:0;margin-top:0"><span class="ic">📸</span><div><b>Bahçenizin fotoğrafından (drone/kuşbakışı) yapay zekâ ile planlayın →</b><br><span class="sm">Bölgeleri fotoğrafın üzerine çizer; sebze bölgelerini buraya kareli parsel olarak aktarabilirsiniz.</span></div></button>`+_vplan();
