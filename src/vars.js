/* ===================== YENİ BİTKİ GEREKSİNİMLERİ ===================== */
Object.assign(REQ,{
misir:{t:"warm",ffd:85,jul:19,days:80,direct:1},pancar:{t:"cool",hot:28,sp:-20,au:-70,days:60},kereviz:{t:"cool",hot:28,sp:10,au:null,days:120,fide:1},
roka:{t:"cool",hot:24,sp:-40,au:-45,days:30},pazi:{t:"cool",hot:30,sp:-20,au:-70,days:55},enginar:{t:"per",hard:-10,herb:1},kuskonmaz:{t:"per",hard:-30,herb:1},
bakla:{t:"cool",hot:24,sp:-45,au:-40,days:100},nohut:{t:"cool",hot:32,sp:-30,au:null,days:100},borulce:{t:"warm",ffd:80,jul:22,days:70,direct:1},
tatlipatates:{t:"warm",ffd:120,jul:23,days:110,late:20,direct:1},yerelmasi:{t:"per",hard:-30,herb:1},semizotu:{t:"warm",ffd:60,jul:18,days:40,direct:1},
hurma:{t:"per",hard:-18,chill:200,heat:20},kivi:{t:"per",hard:-12,chill:600,heat:20,soil:"asit",wet:1,lf:1},musmula:{t:"per",hard:-25,chill:300},
findik:{t:"per",hard:-25,chill:800,wet:1},antepfistigi:{t:"per",hard:-15,chill:700,heat:25,dry:1,soil:"kirec",hum:2},kestane:{t:"per",hard:-25,chill:600,heat:18,soil:"asit",strict:1},
avokado:{t:"per",hard:-2,chill:0,heat:22,pot:1},muz:{t:"per",hard:0,heat:25,pot:1,wet:1},hunnap:{t:"per",hard:-25,chill:300,heat:22,dry:1},kizilcik:{t:"per",hard:-30,chill:600},
yabanmersini:{t:"per",hard:-30,chill:800,soil:"asit",strict:1,wet:1},frenkuzumu:{t:"per",hard:-35,chill:800,hotMax:26,wet:1},
kekik:{t:"per",hard:-20,dry:1,herb:1,soil:"kirec"},adacayi:{t:"per",hard:-18,dry:1,herb:1},dereotu:{t:"cool",hot:30,sp:-15,au:-60,days:50},melisa:{t:"per",hard:-25,herb:1},frenksogani:{t:"per",hard:-35,herb:1},
cinar:{t:"per",hard:-25,wet:1},akcaagac:{t:"per",hard:-30},fistikcami:{t:"per",hard:-15,dry:1,heat:20}
});
TREES.push("banana");

/* ===================== ÇEŞİT UYGUNLUĞU ===================== */
const BLOFF={e:-8,o:0,g:10};
function varSuit(p,v){
  const c=climate(),r=REQ[p.id]||{},why=[];let s=3;
  if(v.ch!=null&&v.ch>0&&r.t==="per"){
    if(c.chill<v.ch*0.55){s-=2;why.push(`Soğuklama yetersiz (~${c.chill} / ${v.ch} saat)`)}else if(c.chill<v.ch*0.8){s-=1;why.push(`Soğuklama sınırda (~${c.chill} / ${v.ch} saat)`)}else why.push(`Soğuklama yeterli (${v.ch} saat)`);
    if(c.chill>v.ch*3&&v.ch<=300)why.push("Soğuk bölgede çok erken uyanabilir");
  }
  if(v.bl&&r.t==="per"&&!c.rare&&(r.lf||v.bl==="e")){const bl=bloomDoy(r.lf===2?8:10)+BLOFF[v.bl];
    if(c.lastF>bl+5){s-=v.bl==="e"?2:1;why.push(`Çiçekler geç dona yakalanabilir (çiçek ~${doy2date(bl)}, son don ~${doy2date(c.lastF)})`)}
    else if(v.bl==="g")why.push("Geç çiçeklenir: geç dona karşı avantajlı");}
  if(v.g&&(r.t==="warm"||r.t==="cool")){const n=parseInt((v.g.match(/\d+/)||[0])[0]);const ffd=c.ffd+(c.cover?40:0)+(r.pre?15:0);
    if(r.t==="warm"&&n&&n>ffd){s-=2;why.push(`Yetişme süresi (${n} gün) donsuz dönemden (~${c.ffd} gün) uzun`)}else if(r.t==="warm"&&n&&n>ffd-20){s-=1;why.push("Süre sınırda: fideyle ve erken başlayın")}}
  const base=suit(p).lv;s=Math.min(s,base+1);
  return {lv:Math.max(0,Math.min(3,s)),why};
}
function bestVars(p,k){const V=VARS[p.id]||[];return V.map(v=>({v,s:varSuit(p,v)})).filter(x=>x.v.h&&x.v.h.length).sort((a,b)=>b.s.lv-a.s.lv).slice(0,k||3)}
function varietySection(p){
  const V=VARS[p.id];if(!V||!V.length)return "";const tree=TREES.includes(p.sh);
  const mb=(arr,cls)=>arr&&arr.length?monthBar(shiftM(arr,p,cls==="h"?"hv":"sow"),cls):"";
  return `<h2>🧬 Çeşitler (${V.length})</h2><p class="sm mut" style="margin-top:-4px">Her çeşidin ekim, dikim ve hasat zamanı farklıdır. Rozetler ${esc(locShort())} için hesaplanmıştır.</p>
  ${V.map((v,i)=>{const s=varSuit(p,v),l=LV[s.lv];return `<div class="card" style="padding:12px">
   <div class="row" style="align-items:flex-start"><div style="flex:1"><b>${esc(v.n)}</b><div class="row wrap" style="margin-top:4px">${v.t?`<span class="tag b">${esc(v.t)}</span>`:""}${v.k?`<span class="tag">${esc(v.k)}</span>`:""}${v.ch!=null&&v.ch>0?`<span class="tag a">🧊 ${v.ch} saat</span>`:""}${v.bl?`<span class="tag">${{e:"🌸 Erken çiçek",o:"🌸 Orta çiçek",g:"🌸 Geç çiçek"}[v.bl]}</span>`:""}</div></div><span class="tag ${l.c}" style="white-space:nowrap">${l.e} ${l.n}</span></div>
   <p class="sm" style="margin:8px 0 4px">${esc(v.d)}</p>
   ${v.g?`<div class="xs mut">⏱️ ${esc(v.g)}</div>`:""}
   ${(v.s&&v.s.length)||(v.p&&v.p.length)||(v.h&&v.h.length)?`<div style="margin-top:6px">${v.s&&v.s.length?`<div class="mrow"><span class="lab">🌰 Tohum</span>${mb(v.s,"s")}</div>`:""}${v.p&&v.p.length?`<div class="mrow"><span class="lab">${tree?"🌳 Fidan":"🪴 Dikim"}</span>${mb(v.p,"p")}</div>`:""}${v.h&&v.h.length?`<div class="mrow"><span class="lab">🧺 Hasat</span>${mb(v.h,"h")}</div>`:""}</div>`:""}
   ${s.why.length?`<div class="xs" style="margin-top:6px;color:var(--mut)">${s.why.map(esc).join(" · ")}</div>`:""}
   <div class="row" style="margin-top:8px"><button class="btn sm ghost" data-act="addVar" data-arg="${p.id}|${i}">➕ Bahçeme ekle</button>${(v.s&&v.s.length)||(v.p&&v.p.length)||(v.h&&v.h.length)?`<button class="btn sm ghost" data-act="icsVar" data-arg="${p.id}|${i}">📆 Takvime</button>`:""}</div></div>`}).join("")}`;
}
ACTS.addVar=a=>{const [pid,i]=a.split("|");openAddPlant(pid,VARS[pid][+i].n)};
ACTS.icsVar=a=>{const [pid,i]=a.split("|"),p=P(pid),v=VARS[pid][+i],E=[];
  const grp=(arr,kind,label)=>{const m=shiftM(arr||[],p,kind==="hv"?"hv":"sow");if(!m.length)return;let st=m[0],pr=m[0];
    const push=(a,b)=>{const y=2026;const s=Math.round((new Date(y,a-1,1)-new Date(y,0,0))/864e5),e=Math.round((new Date(y,b,0)-new Date(y,0,0))/864e5);E.push({t:p.e+" "+label+" – "+v.n,a:s,b:e,desc:v.d})};
    for(let k=1;k<=m.length;k++){if(k<m.length&&m[k]===pr+1){pr=m[k];continue}push(st,pr);if(k<m.length){st=m[k];pr=m[k]}}};
  grp(v.s,"sow","Tohum ekimi");grp(v.p,"sow",TREES.includes(p.sh)?"Fidan dikimi":"Dikim");grp(v.h,"hv","Hasat");
  deliverICS(E,"ciftci-dostum-"+pid+"-"+(+i+1))};
