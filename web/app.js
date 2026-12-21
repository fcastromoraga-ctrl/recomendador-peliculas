{
const KEY="recomendador.v1";
const SHORT={REL:"Relojero",BRU:"Brújula",ARQ:"Arquitecto",CRO:"Cronista",GOL:"Banda",SON:"Sonrisa",DIS:"Rey del Disparate",SUE:"Habitante",CEL:"Arqueólogo",COR:"Corazón",FOG:"Fogata",CAZ:"Cazador"};
const STAR={1:-2,2:-1,3:1,4:2,5:4};
// marks: índice de la lista del test → love/meh/want. Todo lo demás va por id de TMDB.
const fresh=()=>({step:"intro",batch:0,duel:0,genres:[],mood:"",dirs:[],marks:{},duels:{},shown:[],
 rej:[],pend:[],rate:{},feel:{},seenAt:{},extra:[],tops:{},mig:2,updated:0,current:null,filters:{dec:"",mood:"",orig:"",dur:"",gen:""}});
let st;
try{st=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const hd=window.claude?.hot?.data;
if(hd&&hd.step)st=hd;
if(!st||!st.step)st=fresh();
st=Object.assign(fresh(),{mig:0},st);st.tops=st.tops||{};st.filters=Object.assign(fresh().filters,st.filters);

let CAT=null,BYID=new Map(),BANK=[];               // catálogo de TMDB
const POST={},chunks={};                           // pósters cargados por bloque
let last=JSON.stringify(st),cloud=null,timer=0,syncMsg="Guardado solo en este navegador";
const $=s=>document.querySelector(s),app=$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const clamp=v=>Math.max(0,Math.min(100,v));
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};

const save=()=>{const strip=s=>s.replace(/"updated":\d+/,'"updated":0');const j=JSON.stringify(st);
 if(strip(j)!==strip(last)){st.updated=Date.now();last=JSON.stringify(st);queueCloud()}
 try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}window.claude?.hot?.snapshot(()=>st)};

// versión antigua guardaba índices del test: pasarlos a ids de TMDB
function migrate(){if(st.mig>=2||!CAT)return;const id=i=>BANK[i];
 (st.rejected||[]).forEach(i=>id(i)&&st.rej.push(id(i)));(st.pending||[]).forEach(i=>id(i)&&st.pend.push(id(i)));
 for(const i in st.ratings||{})if(id(i)){st.rate[id(i)]=st.ratings[i];if(st.seenAt?.[i])st.seenAt[id(i)]=st.seenAt[i]}
 for(const i in st.feel||{})if(id(i))st.feel[id(i)]=st.feel[i];
 const sa={};for(const k in st.seenAt)if(+k>=FILMS.length||Object.values(st.rate).length)sa[k]=st.seenAt[k];
 for(const i in st.marks)if(st.seenAt[i]&&id(i))sa[id(i)]=st.seenAt[i];st.seenAt=sa;
 delete st.rejected;delete st.pending;delete st.ratings;st.mig=2;st.current=null;save()}

function vistas(){const out=[],done=new Set();
 for(const i in st.marks){if(st.marks[i]==="want")continue;const f=FILMS[i],id=BANK[i];if(id)done.add(id);
  out.push({titulo:f[0],original:f[1],anio:f[2],director:f[3],marca:st.marks[i]==="love"?"me encantó":"nada especial",estrellas:id?st.rate[id]||null:null,fecha:(id&&st.seenAt[id])||null,id:id||null})}
 for(const id in st.rate){if(done.has(+id))continue;const m=BYID.get(+id);
  out.push({titulo:m?m.t:"Película "+id,original:m?m.o:"",anio:m?m.y:null,director:m?m.d:"",marca:"",estrellas:st.rate[id],fecha:st.seenAt[id]||null,id:+id})}
 st.extra.forEach((e,k)=>out.push({titulo:e.t,original:"",anio:e.y||null,director:"",marca:"",estrellas:e.n||null,fecha:e.at||null,k}));
 return out.sort((a,b)=>String(b.fecha||"").localeCompare(String(a.fecha||"")))}

function queueCloud(){if(!cloud)return;clearTimeout(timer);timer=setTimeout(async()=>{try{
 await cloud.ref.set({state:st,vistas:vistas().map(({k,...v})=>v),actualizado:new Date().toISOString()});setSync("Guardado en tu cuenta")}catch(e){setSync("No se pudo guardar en tu cuenta; queda en este navegador")}},1200)}
function setSync(m){syncMsg=m;const e=$("#sync");if(e)e.textContent=m}
(async()=>{try{const [db,user]=await Promise.all([window.claude?.use?.("db"),window.claude?.use?.("user")]);if(!db||!user)return;
 const uid=await user.id();if(!uid)return;const ref=db.doc("perfiles/"+uid);
 const snap=await Promise.race([ref.get(),new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),10000))]);
 if(snap.metadata&&snap.metadata.fromCache&&!snap.exists)return;
 const d=snap.exists?snap.data():null;cloud={ref};
 if(d&&d.state&&((d.state.updated||0)>(st.updated||0)||!Object.keys(st.marks).length&&Object.keys(d.state.marks||{}).length)){
  st=Object.assign(fresh(),{mig:0},JSON.parse(JSON.stringify(d.state)));st.filters=Object.assign(fresh().filters,st.filters);last=JSON.stringify(st);
  try{localStorage.setItem(KEY,last)}catch(e){}setSync("Guardado en tu cuenta");migrate();render()}
 else{setSync("Guardado en tu cuenta");if(st.updated||Object.keys(st.marks).length)queueCloud()}}catch(e){}})();

// ---------- catálogo y pósters ----------
let catErr=false;
function loadCat(n=0){fetch("catalog.json").then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(c=>{CAT=c.movies;BANK=c.bank_ids;CAT.forEach(m=>BYID.set(m.id,m));migrate();
 if(["rec","mine","top"].includes(st.step))render();else hydrate()}).catch(()=>{if(n<2)setTimeout(()=>loadCat(n+1),1500);else{catErr=true;if(["rec","mine","top"].includes(st.step))render()}})}
loadCat();
function loadChunk(n){if(!chunks[n])chunks[n]=fetch("posters/"+n+".json").then(r=>r.json()).then(p=>Object.assign(POST,p)).catch(()=>{});return chunks[n]}
function hydrate(){const need=new Set();document.querySelectorAll("img[data-pid]").forEach(im=>{const id=im.dataset.pid,m=BYID.get(+id);
 if(POST[id]){im.src=POST[id];im.closest(".poster")?.classList.add("has")}else if(m)need.add(m.pc)});
 need.forEach(n=>loadChunk(n).then(()=>document.querySelectorAll("img[data-pid]").forEach(im=>{if(POST[im.dataset.pid]&&!im.src){im.src=POST[im.dataset.pid];im.closest(".poster")?.classList.add("has")}})))}

// película del test (índice) o del catálogo (id) en un formato común
const fromBank=i=>{const f=FILMS[i],m=BYID.get(BANK[i]);return {id:BANK[i]||null,t:f[0],o:f[1],y:f[2],d:f[3],a:f[4],w:f[5],dn:m?m.dn:ARCH[f[4]][3][0],m}};
function traits(x){const b=ARCH[x.a][3];return {densa:x.dn??b[0],actual:clamp((x.y-1930)/(2024-1930)*100),mundo:x.w?85:15,contemplativa:b[1],fantasia:b[2],ambigua:b[3]}}

function profile(){
 const sc={};Object.keys(ARCH).forEach(k=>sc[k]=0);
 st.genres.forEach(g=>GENRES.find(x=>x[0]===g)[1].forEach(k=>sc[k]+=1));
 st.dirs.forEach(d=>sc[DIRECTORS.find(x=>x[0]===d)[1]]+=2);
 const pos=[];const favDirs=new Set(st.dirs.flatMap(d=>d.replace("hermanos ","").split(/ y |, /).map(p=>p.includes(" ")?p:p+" "+d.split(" ").pop())));
 for(const [i,m] of Object.entries(st.marks)){const x=fromBank(i);
  if(m==="love"){sc[x.a]+=3;pos.push([x,3]);x.d.split(/ y |, /).forEach(n=>favDirs.add(n.includes(" ")?n:n+" "+x.d.split(" ").pop()))}
  else if(m==="meh")sc[x.a]-=1;else if(m==="want"){sc[x.a]+=1;pos.push([x,1])}}
 for(const [id,s] of Object.entries(st.rate)){const m=BYID.get(+id);if(!m)continue;sc[m.a]+=STAR[s];if(s>=4){pos.push([m,s-2]);if(s===5)m.d.split(", ").forEach(n=>favDirs.add(n))}}
 const inTop=new Set();for(const g in st.tops)(st.tops[g]||[]).forEach((id,pos5)=>{const m=BYID.get(id);if(!m||inTop.has(id))return;inTop.add(id);
  sc[m.a]+=5-pos5*0.5;pos.push([m,4]);m.d.split(", ").forEach(n=>favDirs.add(n))});
 DUELS.forEach((d,i)=>{const c=st.duels[i];if(!c)return;const pts=c==="A"?d[3]:d[4];if(pts)for(const k in pts)sc[k]+=pts[k];
  const fi=FILMS.findIndex(f=>f[0]===(c==="A"?d[1]:d[2]));sc[FILMS[fi][4]]+=1});
 const tr={};TRAITS.forEach(([t])=>{let s=0,n=0;for(const [x,w] of pos){s+=traits(x)[t]*w;n+=w}tr[t]=n?s/n:50});
 if(st.mood==="liviana")tr.densa=(tr.densa+25)/2;if(st.mood==="densa")tr.densa=(tr.densa+75)/2;
 DUELS.forEach((d,i)=>{const c=st.duels[i];if(c&&d[0])tr[d[0]]+=c==="B"?15:-15});
 for(const i in st.feel)tr.densa+=st.feel[i]==="pesada"?3:-3;
 for(const t in tr)tr[t]=Math.round(clamp(tr[t]));
 const rank=Object.keys(sc).sort((a,b)=>sc[b]-sc[a]);
 return {sc,tr,rank,favDirs}}

function seenIds(){const s=new Set(Object.keys(st.rate).map(Number));for(const g in st.tops)(st.tops[g]||[]).forEach(id=>s.add(id));for(const i in st.marks)if(st.marks[i]!=="want"&&BANK[i])s.add(BANK[i]);return s}

function nextBatch(){
 const shown=new Set(st.shown.flat()),pool=[...Array(BANK_SIZE).keys()].filter(i=>!shown.has(i));
 const out=[],per={};
 if(st.batch===0){Object.keys(ARCH).forEach(k=>{const i=pool.find(j=>FILMS[j][4]===k);if(i!=null)out.push(i)})}
 else{const {sc}=profile();pool.sort((a,b)=>(sc[FILMS[b][4]]+Math.random()*3)-(sc[FILMS[a][4]]+Math.random()*3));
  for(const i of pool){const k=FILMS[i][4];if((per[k]||0)<3&&out.length<12){out.push(i);per[k]=(per[k]||0)+1}}}
 return out.sort(()=>Math.random()-.5)}

function poster(x,extra=""){const a=ARCH[x.a];
 return `<div class="poster" style="--c:${a[2]}">${x.id?`<img data-pid="${x.id}" alt="">`:""}<div class="pi"><span class="pt">${esc(x.t)}</span>${x.o&&x.o!==x.t?`<span class="po">${esc(x.o)}</span>`:""}<span class="pm">${x.y} · ${esc(x.d)}</span></div>${extra}</div>`}

function bar(n){$("#prog").style.width=n+"%"}
function render(){save();const s=st.step;app.dataset.step=s;
 ({intro,genres,dirs,films,duels,result,rec,mine,top})[s]();const y=$("#sync");if(y)y.textContent=syncMsg;hydrate();window.scrollTo(0,0)}

function intro(){bar(0);app.innerHTML=`<section class="hero"><h2>¿No sabes qué ver?</h2><p>Haz el test de 5 minutos: te asigna un arquetipo de cinéfilo y desde ahí te recomienda una película a la vez.</p>
<ol class="steps"><li>Géneros y ánimo</li><li>Directores</li><li>Películas que ya viste</li><li>Ocho duelos de "esta o esta"</li></ol>
<button class="cta" id="go">${Object.keys(st.marks).length?"Rehacer el test":"Empezar el test"}</button>${Object.keys(st.marks).length?`<button class="ghost" id="res">Ir a mis recomendaciones</button>`:""}</section>`;
 $("#go").onclick=()=>{const keep={rej:st.rej,pend:st.pend,rate:st.rate,feel:st.feel,seenAt:st.seenAt,extra:st.extra,filters:st.filters};st=Object.assign(fresh(),keep,{step:"genres"});render()};
 const r=$("#res");if(r)r.onclick=()=>{st.step="rec";render()}}

function genres(){bar(5);app.innerHTML=`<p class="kick">Etapa 1 de 4</p><h2>Elige hasta 5 géneros</h2>
<div class="chips">${GENRES.map(([g])=>`<button class="chip" aria-pressed="${st.genres.includes(g)}" data-g="${esc(g)}">${esc(g)}</button>`).join("")}</div>
<h3>En general, ¿qué prefieres?</h3><div class="chips">${[["liviana","Liviana"],["densa","Densa"],["ambas","Depende del día"]].map(([v,l])=>`<button class="chip" aria-pressed="${st.mood===v}" data-m="${v}">${l}</button>`).join("")}</div>
<div class="nav"><button class="ghost" id="bk">Atrás</button><button class="cta" id="nx">Siguiente</button></div>`;
 app.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{const g=b.dataset.g;if(st.genres.includes(g))st.genres=st.genres.filter(x=>x!==g);else if(st.genres.length<5)st.genres.push(g);render()});
 app.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{st.mood=b.dataset.m;render()});
 $("#bk").onclick=()=>{st.step="intro";render()};$("#nx").onclick=()=>{st.step="dirs";render()}}

function dirs(){bar(20);app.innerHTML=`<p class="kick">Etapa 2 de 4</p><h2>¿Qué directores te gustan?</h2><p class="hint">Marca todos los que quieras. Si no conoces a alguno, déjalo.</p>
<div class="chips">${DIRECTORS.map(([d])=>`<button class="chip" aria-pressed="${st.dirs.includes(d)}" data-d="${esc(d)}">${esc(d)}</button>`).join("")}</div>
<div class="nav"><button class="ghost" id="bk">Atrás</button><button class="cta" id="nx">Siguiente (${st.dirs.length} marcados)</button></div>`;
 app.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{const d=b.dataset.d;st.dirs=st.dirs.includes(d)?st.dirs.filter(x=>x!==d):[...st.dirs,d];render()});
 $("#bk").onclick=()=>{st.step="genres";render()};$("#nx").onclick=()=>{st.step="films";if(!st.shown[st.batch])st.shown[st.batch]=nextBatch();render()}}

const MARKS=[["love","Me encantó"],["meh","La vi, nada especial"],["want","Quiero verla"]];
function films(){bar(35+st.batch*8);const list=st.shown[st.batch];
 app.innerHTML=`<p class="kick">Etapa 3 de 4 · tanda ${st.batch+1} de 4</p><h2>¿Cuáles viste?</h2><p class="hint">Si no la viste, no toques nada (o marca "quiero verla").</p>
<div class="grid">${list.map(i=>`<div class="card">${poster(fromBank(i))}<div class="mk">${MARKS.map(([m,l])=>`<button aria-pressed="${st.marks[i]===m}" data-i="${i}" data-k="${m}">${l}</button>`).join("")}</div></div>`).join("")}</div>
<div class="nav"><button class="ghost" id="bk">Atrás</button><button class="cta" id="nx">${st.batch<3?"Siguiente tanda":"Ir a los duelos"}</button></div>`;
 app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const i=b.dataset.i,k=b.dataset.k;if(st.marks[i]===k)delete st.marks[i];else{st.marks[i]=k;if(BANK[i]&&k!=="want")st.seenAt[BANK[i]]=st.seenAt[BANK[i]]||today()}
  save();b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",st.marks[i]===x.dataset.k))});
 $("#bk").onclick=()=>{if(st.batch>0)st.batch--;else st.step="dirs";render()};
 $("#nx").onclick=()=>{if(st.batch<3){st.batch++;if(!st.shown[st.batch])st.shown[st.batch]=nextBatch()}else st.step="duels";render()}}

function duels(){bar(70+st.duel*3.5);const d=DUELS[st.duel],idx=t=>FILMS.findIndex(f=>f[0]===t),a=fromBank(idx(d[1])),b=fromBank(idx(d[2]));
 app.innerHTML=`<p class="kick">Etapa 4 de 4 · duelo ${st.duel+1} de 8</p><h2>${esc(d[0]?DUEL_Q[d[0]]:(st.duel===6?"¿Qué humor?":"¿Íntima o épica?"))}</h2><p class="hint">Elige la que te tinca más, aunque no hayas visto ninguna.</p>
<div class="duel"><button data-c="A" aria-pressed="${st.duels[st.duel]==="A"}">${poster(a)}</button><span class="vs">o</span><button data-c="B" aria-pressed="${st.duels[st.duel]==="B"}">${poster(b)}</button></div>
<div class="nav"><button class="ghost" id="bk">Atrás</button><button class="ghost" id="sk">Saltar</button></div>`;
 const go=()=>{if(st.duel<7)st.duel++;else st.step="result";render()};
 app.querySelectorAll("[data-c]").forEach(x=>x.onclick=()=>{st.duels[st.duel]=x.dataset.c;go()});
 $("#sk").onclick=go;$("#bk").onclick=()=>{if(st.duel>0)st.duel--;else st.step="films";render()}}

function traitsHtml(tr){return TRAITS.map(([t,l,r])=>`<div class="tr"><span>${l}</span><div class="tb"><i style="left:${tr[t]}%"></i></div><span>${r}</span></div>`).join("")}

function result(){bar(100);const p=profile(),[a,b]=p.rank,A=ARCH[a];
 const total=Object.values(p.sc).reduce((s,v)=>s+Math.max(v,0),0)||1;
 app.innerHTML=`<section class="arch" style="--c:${A[2]}"><p class="kick">Tu arquetipo</p><h2>${esc(A[0])}</h2><p class="alma">con alma de ${esc(SHORT[b])}</p><p>${esc(A[1])}</p></section>
<h3>Tus rasgos</h3>${traitsHtml(p.tr)}
<h3>Tu mezcla</h3><div class="mix">${p.rank.filter(k=>p.sc[k]>0).slice(0,5).map(k=>`<div><span>${esc(ARCH[k][0])}</span><div class="mb"><i style="width:${Math.round(p.sc[k]/total*100)}%;background:${ARCH[k][2]}"></i></div></div>`).join("")}</div>
<div class="nav"><button class="ghost" id="re">Rehacer test</button><button class="cta" id="nx">Recomiéndame una película</button></div>`;
 $("#re").onclick=()=>{st.step="intro";render()};$("#nx").onclick=()=>{st.current=null;st.step="rec";render()}}

const DUR=[["","Cualquiera"],["corta","Menos de 100 min"],["media","100 a 140 min"],["larga","Más de 140 min"]];
function pick(){if(!CAT)return null;const p=profile(),sn=seenIds(),rej=new Set(st.rej),pend=new Set(st.pend),F=st.filters;
 const max=Math.max(...Object.values(p.sc)),min=Math.min(...Object.values(p.sc));
 const c=CAT.filter(m=>!sn.has(m.id)&&!rej.has(m.id)&&!pend.has(m.id)).filter(m=>{
  if(F.dec&&Math.floor(m.y/10)*10!==+F.dec)return false;if(F.mood==="liviana"&&m.dn>=50)return false;if(F.mood==="densa"&&m.dn<50)return false;
  if(F.orig==="hollywood"&&m.w)return false;if(F.orig==="mundo"&&!m.w)return false;
  if(F.dur==="corta"&&!(m.r&&m.r<100))return false;if(F.dur==="media"&&!(m.r>=100&&m.r<=140))return false;if(F.dur==="larga"&&!(m.r>140))return false;
  if(F.gen&&!m.g.includes(F.gen))return false;return true})
 .map(m=>{const t=traits(m);let s=(p.sc[m.a]-min)/(max-min+1)*55;
  s+=30*(1-TRAITS.reduce((a,[k])=>a+Math.abs(t[k]-p.tr[k]),0)/600);
  if(m.d.split(", ").some(n=>p.favDirs.has(n)))s+=12;s+=Math.max(0,m.v-6)*4;
  const bi=BANK.indexOf(m.id);if(bi>=0&&st.marks[bi]==="want")s+=15;return [m.id,s]})
 .sort((a,b)=>b[1]-a[1]).slice(0,12);
 if(!c.length)return null;const tot=c.reduce((s,x)=>s+x[1]**2,0);let r=Math.random()*tot;for(const [i,s] of c){r-=s**2;if(r<=0)return i}return c[0][0]}

function why(m){const p=profile(),r=[];const fd=m.d.split(", ").find(n=>p.favDirs.has(n));if(fd)r.push(`te gusta ${fd}`);
 if(m.a===p.rank[0])r.push(`es muy de ${ARCH[m.a][0]}`);else if(m.a===p.rank[1])r.push(`va con tu lado ${SHORT[m.a]}`);
 const bi=BANK.indexOf(m.id);if(bi>=0&&st.marks[bi]==="want")r.push("la marcaste como \"quiero verla\"");
 return r.length?"Porque "+r.join(" y ")+".":"Una apuesta para ampliar tu perfil."}

function rec(){const p=profile();
 if(!CAT){app.innerHTML=loadingHtml();bindLoading();return}
 if(st.current==null||seenIds().has(st.current)||st.rej.includes(st.current)||!BYID.has(st.current))st.current=pick();save();
 const m=st.current!=null?BYID.get(st.current):null,F=st.filters;
 const decs=[1930,1940,1950,1960,1970,1980,1990,2000,2010,2020];
 const gens=[...new Set(CAT.flatMap(x=>x.g))].sort();
 const sel=(id,opts,v)=>`<select id="${id}">${opts.map(([val,l])=>`<option value="${esc(val)}" ${String(v)===String(val)?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
 app.innerHTML=`<p class="kick">${esc(ARCH[p.rank[0]][0])} con alma de ${esc(SHORT[p.rank[1]])}</p><h2>Hoy te toca…</h2>
<div class="filters"><label>Década ${sel("fdec",[["","Cualquiera"],...decs.map(d=>[d,d+"s"])],F.dec)}</label><label>Ánimo ${sel("fmood",[["","Cualquiera"],["liviana","Liviana"],["densa","Densa"]],F.mood)}</label>
<label>Origen ${sel("forig",[["","Cualquiera"],["hollywood","Hollywood"],["mundo","Cine del mundo"]],F.orig)}</label><label>Duración ${sel("fdur",DUR,F.dur)}</label><label>Género ${sel("fgen",[["","Cualquiera"],...gens.map(g=>[g,g])],F.gen)}</label></div>
${!m?`<div class="empty"><p>No encontré películas con esos filtros. Prueba quitando alguno.</p></div>`:
`<div class="pick">${poster(m)}<div><p class="why">${esc(why(m))}</p>
<p class="meta">${m.y} · ${esc(m.d)}${m.r?` · ${m.r} min`:""} · ★ ${m.v} en TMDB</p><p class="meta">${esc(m.g.join(", "))}${m.c?` · Con ${esc(m.c)}`:""}</p>
<p class="syn">${esc(m.s)}</p><p class="where">${m.p.length?`<b>Dónde verla en Chile:</b> ${esc(m.p.join(", "))}`:"No está en streaming por suscripción en Chile ahora (puede estar en arriendo)."}</p>
<div class="acts"><button class="cta" id="ok">¡Esta veo!</button><button class="ghost" id="ot">Otra</button><button class="ghost" id="vi">Ya la vi</button></div><div id="rate"></div></div></div>`}
${st.pend.length?`<h3>Por calificar</h3><p class="hint">¿Ya viste estas? Califícalas para afinar tu perfil.</p><div class="pend">${st.pend.map(j=>{const x=BYID.get(j);return x?`<div class="pr"><span>${esc(x.t)} (${x.y})</span><div class="stars" data-j="${j}">${[1,2,3,4,5].map(n=>`<button data-n="${n}" aria-label="${n} estrellas">★</button>`).join("")}<button class="del" data-x="${j}" aria-label="Quitar">✕</button></div></div>`:""}).join("")}</div>`:""}
<div class="nav"><button class="ghost" id="tp">Mis top 5</button><button class="ghost" id="mv">Mis vistas (${vistas().length})</button><button class="ghost" id="pf">Ver mi perfil</button><button class="ghost" id="re">Rehacer test</button></div>`;
 const setF=(k,id)=>$(id).onchange=e=>{st.filters[k]=e.target.value;st.current=null;render()};
 setF("dec","#fdec");setF("mood","#fmood");setF("orig","#forig");setF("dur","#fdur");setF("gen","#fgen");
 if(m){$("#ok").onclick=()=>{st.pend.push(m.id);st.current=null;render()};
  $("#ot").onclick=()=>{st.rej.push(m.id);st.current=null;render()};
  $("#vi").onclick=()=>{$("#rate").innerHTML=rateBox();bindRate(m.id)}}
 app.querySelectorAll(".pend .stars button[data-n]").forEach(b=>b.onclick=()=>{const j=+b.parentNode.dataset.j;st.rate[j]=+b.dataset.n;st.seenAt[j]=today();st.pend=st.pend.filter(x=>x!==j);render()});
 app.querySelectorAll(".pend .del").forEach(b=>b.onclick=()=>{st.pend=st.pend.filter(x=>x!==+b.dataset.x);render()});
 $("#tp").onclick=()=>{st.step="top";render()};$("#mv").onclick=()=>{st.step="mine";render()};$("#pf").onclick=()=>{st.step="result";render()};$("#re").onclick=()=>{st.step="intro";render()}}

function rateBox(){return `<p class="hint">¿Qué te pareció?</p><div class="stars big">${[1,2,3,4,5].map(n=>`<button data-n="${n}" aria-label="${n} estrellas">★</button>`).join("")}</div>
<p class="hint">¿Cómo te dejó?</p><div class="chips"><button class="chip" data-f="liviana">Liviano</button><button class="chip" data-f="pesada">Pesado</button></div><button class="cta" id="rs">Guardar</button>`}
function bindRate(id){let n=0,f="";const box=$("#rate");
 box.querySelectorAll(".stars button").forEach(b=>b.onclick=()=>{n=+b.dataset.n;box.querySelectorAll(".stars button").forEach(x=>x.setAttribute("aria-pressed",+x.dataset.n<=n))});
 box.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{f=b.dataset.f;box.querySelectorAll("[data-f]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
 $("#rs").onclick=()=>{st.rate[id]=n||3;st.seenAt[id]=today();if(f)st.feel[id]=f;st.current=null;render()}}

function mine(){bar(100);const v=vistas();
 app.innerHTML=`<p class="kick">Tu historial</p><h2>Mis vistas</h2><p class="hint">Todo lo que marcaste como visto o calificaste. Agrega aquí las que veas fuera de la app: si está en el catálogo, aparece al escribir.</p>
<form id="add" class="addf"><label>Película <input id="at" required maxlength="120" list="dl" autocomplete="off" placeholder="Ej: Oppenheimer"></label>
<div><span class="lab">Nota</span><div class="stars" id="an">${[1,2,3,4,5].map(n=>`<button type="button" data-n="${n}" aria-label="${n} estrellas">★</button>`).join("")}</div></div><button class="cta">Agregar</button>
<datalist id="dl">${CAT?CAT.map(m=>`<option value="${esc(m.t)} (${m.y})"></option>`).join(""):""}</datalist></form>
${v.length?`<table class="vt"><thead><tr><th>Película</th><th>Año</th><th>Nota</th><th>Visto</th><th></th></tr></thead><tbody>${v.map(x=>`<tr><td>${esc(x.titulo)}${x.marca?`<small>${esc(x.marca)}</small>`:""}</td><td>${x.anio||""}</td><td>${x.estrellas?"★".repeat(x.estrellas):""}</td><td>${esc(x.fecha||"")}</td><td>${x.k!=null?`<button class="del" data-k="${x.k}" aria-label="Quitar">✕</button>`:""}</td></tr>`).join("")}</tbody></table>`:`<div class="empty"><p>Todavía no hay películas vistas.</p></div>`}
<div class="nav"><button class="ghost" id="bk">Volver</button></div>`;
 let n=0;app.querySelectorAll("#an button").forEach(b=>b.onclick=()=>{n=+b.dataset.n;app.querySelectorAll("#an button").forEach(x=>x.setAttribute("aria-pressed",+x.dataset.n<=n))});
 $("#add").onsubmit=e=>{e.preventDefault();const t=$("#at").value.trim();if(!t)return;
  const hit=findMovie(t);
  if(hit){st.rate[hit.id]=n||3;st.seenAt[hit.id]=today();st.pend=st.pend.filter(x=>x!==hit.id)}else{const y=t.match(/(\d{4})\)?$/);st.extra.push({t,y:y?+y[1]:null,n:n||null,at:today()})}render()};
 app.querySelectorAll(".del").forEach(b=>b.onclick=()=>{st.extra.splice(+b.dataset.k,1);render()});
 $("#bk").onclick=()=>{st.step=Object.keys(st.marks).length?"rec":"intro";render()}}

// busca por título en español u original, sin importar mayúsculas ni tildes; acepta "Título (año)"
const norm=x=>String(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
function findMovie(q){if(!CAT)return null;const mt=q.trim().match(/^(.*?)\s*\((\d{4})\)$/),t=norm(mt?mt[1]:q),y=mt?+mt[2]:0;
 return CAT.find(m=>(norm(m.t)===t||norm(m.o)===t)&&(!y||m.y===y))||null}
let topGen="";
function loadingHtml(){return catErr?`<h2>No pude cargar el catálogo</h2><p class="hint">Revisa tu conexión y vuelve a intentar.</p><button class="cta" id="retry">Reintentar</button><div class="nav"><button class="ghost" id="bk">Volver</button></div>`
 :`<p class="kick">Cargando</p><h2>Preparando el catálogo…</h2><p class="hint">Son más de 2.000 películas; tarda unos segundos.</p><div class="nav"><button class="ghost" id="bk">Volver</button></div>`}
function bindLoading(){const r=$("#retry");if(r)r.onclick=()=>{catErr=false;loadCat();render()};$("#bk").onclick=()=>{st.step="result";render()}}
function top(){bar(100);if(!CAT){app.innerHTML=loadingHtml();bindLoading();return}
 const gens=[...new Set(CAT.flatMap(x=>x.g))].sort();if(!topGen)topGen=Object.keys(st.tops).find(g=>st.tops[g].length)||"Ciencia ficción";
 const list=(st.tops[topGen]||[]).map(id=>BYID.get(id)).filter(Boolean);
 const pool=CAT.filter(m=>m.g.includes(topGen)&&!list.includes(m));
 app.innerHTML=`<p class="kick">Tus favoritas</p><h2>Mi top 5 por género</h2><p class="hint">Elige un género y arma tu top 5. Estas películas pesan mucho en tu perfil.</p>
<div class="chips gsel">${gens.map(g=>`<button class="chip" aria-pressed="${g===topGen}" data-tg="${esc(g)}">${esc(g)}${st.tops[g]?.length?` · ${st.tops[g].length}`:""}</button>`).join("")}</div>
<h3>Top 5 de ${esc(topGen)}</h3>
<ol class="top5">${[0,1,2,3,4].map(i=>{const m=list[i];return `<li>${m?`<div class="trow"><div class="tp">${poster(m)}</div><div class="tt"><b>${esc(m.t)}</b><span>${m.y} · ${esc(m.d)}</span></div>
<div class="tbtn"><button class="ghost sm" data-up="${i}" aria-label="Subir" ${i?"":"disabled"}>↑</button><button class="ghost sm" data-dn="${i}" aria-label="Bajar" ${i<list.length-1?"":"disabled"}>↓</button><button class="ghost sm" data-rm="${i}" aria-label="Quitar">✕</button></div></div>`
 :`<div class="trow empty1">Puesto ${i+1} libre</div>`}</li>`}).join("")}</ol>
${list.length<5?`<form id="tadd" class="addf"><label>Agregar película de ${esc(topGen)} <input id="tq" list="tdl" autocomplete="off" placeholder="Escribe el título"></label><button class="cta">Agregar</button>
<datalist id="tdl">${pool.map(m=>`<option value="${esc(m.t)} (${m.y})"></option>`).join("")}</datalist></form><p class="hint" id="tmsg"></p>`:""}
<div class="nav"><button class="ghost" id="bk">Volver</button></div>`;
 const setL=l=>{st.tops[topGen]=l.map(m=>m.id);render()};
 app.querySelectorAll("[data-tg]").forEach(b=>b.onclick=()=>{topGen=b.dataset.tg;render()});
 app.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>{const i=+b.dataset.up,l=[...list];[l[i-1],l[i]]=[l[i],l[i-1]];setL(l)});
 app.querySelectorAll("[data-dn]").forEach(b=>b.onclick=()=>{const i=+b.dataset.dn,l=[...list];[l[i+1],l[i]]=[l[i],l[i+1]];setL(l)});
 app.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{const l=[...list];l.splice(+b.dataset.rm,1);setL(l)});
 const f=$("#tadd");if(f)f.onsubmit=e=>{e.preventDefault();const hit=findMovie($("#tq").value);
  if(!hit){$("#tmsg").textContent="No la encontré en el catálogo. Elígela de la lista que aparece al escribir.";return}
  if(list.includes(hit))return;setL([...list,hit])};
 $("#bk").onclick=()=>{st.step="rec";render()}}

render();
}
