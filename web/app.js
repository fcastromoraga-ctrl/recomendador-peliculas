{
const KEY="recomendador.v1";
const SHORT={REL:"Relojero",BRU:"Brújula",ARQ:"Arquitecto",CRO:"Cronista",GOL:"Banda",SON:"Sonrisa",DIS:"Rey del Disparate",SUE:"Habitante",CEL:"Arqueólogo",COR:"Corazón",FOG:"Fogata",CAZ:"Cazador"};
const STAR={1:-2,2:-1,3:1,4:2,5:4};
const fresh=()=>({step:"intro",batch:0,duel:0,genres:[],mood:"",dirs:[],marks:{},duels:{},shown:[],rejected:[],ratings:{},feel:{},pending:[],extra:[],seenAt:{},updated:0,current:null,filters:{dec:"",mood:"",orig:""}});
let st;
try{st=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const hd=window.claude?.hot?.data;
if(hd&&hd.step)st=hd;
if(!st||!st.step)st=fresh();
st=Object.assign(fresh(),st);
let last=JSON.stringify(st),cloud=null,timer=0,syncMsg="Guardado solo en este navegador";
const save=()=>{const j=JSON.stringify(Object.assign({},st,{updated:0}));if(j!==last.replace(/"updated":\d+/,'"updated":0')){st.updated=Date.now();last=JSON.stringify(st);queueCloud()}
 try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}window.claude?.hot?.snapshot(()=>st)};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function vistas(){const out=[];const ids=new Set([...Object.keys(st.marks).filter(i=>st.marks[i]!=="want"),...Object.keys(st.ratings)]);
 ids.forEach(i=>{const f=FILMS[i];out.push({titulo:f[0],original:f[1],anio:f[2],director:f[3],marca:st.marks[i]==="love"?"me encantó":st.marks[i]==="meh"?"nada especial":"",estrellas:st.ratings[i]||null,fecha:st.seenAt[i]||null,i:+i})});
 st.extra.forEach((e,k)=>out.push({titulo:e.t,original:"",anio:e.y||null,director:"",marca:"",estrellas:e.n||null,fecha:e.at||null,k}));
 return out.sort((a,b)=>String(b.fecha||"").localeCompare(String(a.fecha||"")))}
function queueCloud(){if(!cloud)return;clearTimeout(timer);timer=setTimeout(async()=>{try{
 await cloud.ref.set({state:st,vistas:vistas().map(({i,k,...v})=>v),actualizado:new Date().toISOString()});setSync("Guardado en tu cuenta")}catch(e){setSync("No se pudo guardar en tu cuenta; queda en este navegador")}},1200)}
function setSync(m){syncMsg=m;const e=document.querySelector("#sync");if(e)e.textContent=m}
(async()=>{try{const [db,user]=await Promise.all([window.claude?.use?.("db"),window.claude?.use?.("user")]);if(!db||!user)return;
 const uid=await user.id();if(!uid)return;const ref=db.doc("perfiles/"+uid);
 const snap=await Promise.race([ref.get(),new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),10000))]);
 if(snap.metadata&&snap.metadata.fromCache&&!snap.exists)return;
 const d=snap.exists?snap.data():null;cloud={ref};
 if(d&&d.state&&(d.state.updated||0)>(st.updated||0)){st=Object.assign(fresh(),JSON.parse(JSON.stringify(d.state)));last=JSON.stringify(st);try{localStorage.setItem(KEY,last)}catch(e){}setSync("Guardado en tu cuenta");render()}
 else{setSync("Guardado en tu cuenta");if(st.updated||Object.keys(st.marks).length)queueCloud()}}catch(e){}})();
const $=s=>document.querySelector(s),app=$("#app");
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const byTitle=t=>FILMS.findIndex(f=>f[0]===t);
const clamp=v=>Math.max(0,Math.min(100,v));

function filmTraits(i){const f=FILMS[i],b=ARCH[f[4]][3];
 return {densa:b[0],actual:clamp((f[2]-1930)/(2024-1930)*100),mundo:f[5]?85:15,contemplativa:b[1],fantasia:b[2],ambigua:b[3]}}

function profile(){
 const sc={};Object.keys(ARCH).forEach(k=>sc[k]=0);
 st.genres.forEach(g=>GENRES.find(x=>x[0]===g)[1].forEach(k=>sc[k]+=1));
 st.dirs.forEach(d=>sc[DIRECTORS.find(x=>x[0]===d)[1]]+=2);
 const w={};
 for(const [i,m] of Object.entries(st.marks)){const k=FILMS[i][4];
  if(m==="love"){sc[k]+=3;w[i]=3}else if(m==="meh"){sc[k]-=1}else if(m==="want"){sc[k]+=1;w[i]=1}}
 for(const [i,s] of Object.entries(st.ratings)){sc[FILMS[i][4]]+=STAR[s];if(s>=4)w[i]=(w[i]||0)+s-2}
 DUELS.forEach((d,i)=>{const c=st.duels[i];if(!c)return;const pts=c==="A"?d[3]:d[4];if(pts)for(const k in pts)sc[k]+=pts[k];
  const fi=byTitle(c==="A"?d[1]:d[2]);sc[FILMS[fi][4]]+=1});
 const tr={};TRAITS.forEach(([t])=>{let s=0,n=0;for(const i in w){s+=filmTraits(i)[t]*w[i];n+=w[i]}tr[t]=n?s/n:50});
 if(st.mood==="liviana")tr.densa=(tr.densa+25)/2;if(st.mood==="densa")tr.densa=(tr.densa+75)/2;
 DUELS.forEach((d,i)=>{const c=st.duels[i];if(c&&d[0])tr[d[0]]+=c==="B"?15:-15});
 for(const i in st.feel)tr.densa+=st.feel[i]==="pesada"?3:-3;
 for(const t in tr)tr[t]=Math.round(clamp(tr[t]));
 const rank=Object.keys(sc).sort((a,b)=>sc[b]-sc[a]);
 const favDirs=new Set(st.dirs);for(const i in w)if(w[i]>=3)favDirs.add(FILMS[i][3]);
 return {sc,tr,rank,favDirs}}

const seen=()=>new Set([...Object.keys(st.marks).filter(i=>st.marks[i]!=="want").map(Number),...Object.keys(st.ratings).map(Number)]);

function nextBatch(){
 const shown=new Set(st.shown.flat()),pool=[...Array(BANK_SIZE).keys()].filter(i=>!shown.has(i));
 const out=[],per={};
 if(st.batch===0){Object.keys(ARCH).forEach(k=>{const i=pool.find(j=>FILMS[j][4]===k);if(i!=null)out.push(i)})}
 else{const {sc}=profile();pool.sort((a,b)=>(sc[FILMS[b][4]]+Math.random()*3)-(sc[FILMS[a][4]]+Math.random()*3));
  for(const i of pool){const k=FILMS[i][4];if((per[k]||0)<3&&out.length<12){out.push(i);per[k]=(per[k]||0)+1}}}
 return out.sort(()=>Math.random()-.5)}

function poster(i,extra=""){const f=FILMS[i],a=ARCH[f[4]];
 return `<div class="poster" style="--c:${a[2]}"><span class="pt">${esc(f[0])}</span>${f[1]!==f[0]?`<span class="po">${esc(f[1])}</span>`:""}<span class="pm">${f[2]} · ${esc(f[3])}</span>${extra}</div>`}

function bar(n){document.querySelector("#prog").style.width=n+"%"}

function render(){save();const s=st.step;app.dataset.step=s;
 ({intro,genres,dirs,films,duels,result,rec,mine})[s]();const y=document.querySelector("#sync");if(y)y.textContent=syncMsg;window.scrollTo(0,0)}

function intro(){bar(0);app.innerHTML=`<section class="hero"><h2>¿No sabes qué ver?</h2><p>Haz el test de 5 minutos: te asigna un arquetipo de cinéfilo y desde ahí te recomienda una película a la vez.</p>
<ol class="steps"><li>Géneros y ánimo</li><li>Directores</li><li>Películas que ya viste</li><li>Ocho duelos de "esta o esta"</li></ol>
<button class="cta" id="go">Empezar el test</button>${Object.keys(st.marks).length?`<button class="ghost" id="res">Ir a mis recomendaciones</button>`:""}</section>`;
 $("#go").onclick=()=>{const keep={rejected:st.rejected,ratings:st.ratings,feel:st.feel,pending:st.pending};st=Object.assign(fresh(),keep,{step:"genres"});render()};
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
<div class="grid">${list.map(i=>poster(i,`<div class="mk">${MARKS.map(([m,l])=>`<button aria-pressed="${st.marks[i]===m}" data-i="${i}" data-k="${m}">${l}</button>`).join("")}</div>`)).join("")}</div>
<div class="nav"><button class="ghost" id="bk">Atrás</button><button class="cta" id="nx">${st.batch<3?"Siguiente tanda":"Ir a los duelos"}</button></div>`;
 app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const i=b.dataset.i,k=b.dataset.k;if(st.marks[i]===k)delete st.marks[i];else{st.marks[i]=k;st.seenAt[i]=st.seenAt[i]||today()}
  save();b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",st.marks[i]===x.dataset.k))});
 $("#bk").onclick=()=>{if(st.batch>0)st.batch--;else st.step="dirs";render()};
 $("#nx").onclick=()=>{if(st.batch<3){st.batch++;if(!st.shown[st.batch])st.shown[st.batch]=nextBatch()}else st.step="duels";render()}}

function duels(){bar(70+st.duel*3.5);const d=DUELS[st.duel],a=byTitle(d[1]),b=byTitle(d[2]);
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

function pick(){const p=profile(),sn=seen(),rej=new Set(st.rejected),pend=new Set(st.pending),F=st.filters;
 const max=Math.max(...Object.values(p.sc)),min=Math.min(...Object.values(p.sc));
 const c=FILMS.map((f,i)=>i).filter(i=>!sn.has(i)&&!rej.has(i)&&!pend.has(i)).filter(i=>{const f=FILMS[i],t=filmTraits(i);
  if(F.dec&&Math.floor(f[2]/10)*10!==+F.dec)return false;if(F.mood==="liviana"&&t.densa>=50)return false;if(F.mood==="densa"&&t.densa<50)return false;
  if(F.orig==="hollywood"&&f[5])return false;if(F.orig==="mundo"&&!f[5])return false;return true})
 .map(i=>{const t=filmTraits(i),f=FILMS[i];let s=(p.sc[f[4]]-min)/(max-min+1)*60;
  s+=40*(1-TRAITS.reduce((a,[k])=>a+Math.abs(t[k]-p.tr[k]),0)/600);if(p.favDirs.has(f[3]))s+=10;if(st.marks[i]==="want")s+=15;return [i,s]})
 .sort((a,b)=>b[1]-a[1]).slice(0,6);
 if(!c.length)return null;const tot=c.reduce((s,x)=>s+x[1],0);let r=Math.random()*tot;for(const [i,s] of c){r-=s;if(r<=0)return i}return c[0][0]}

function why(i){const p=profile(),f=FILMS[i],r=[];if(p.favDirs.has(f[3]))r.push(`te gusta ${f[3]}`);
 if(f[4]===p.rank[0])r.push(`es muy de ${ARCH[f[4]][0]}`);else if(f[4]===p.rank[1])r.push(`va con tu lado ${SHORT[f[4]]}`);
 if(st.marks[i]==="want")r.push("la marcaste como \"quiero verla\"");return r.length?"Porque "+r.join(" y ")+".":"Una apuesta para ampliar tu perfil."}

function rec(){const p=profile();if(st.current==null||seen().has(st.current)||st.rejected.includes(st.current))st.current=pick();save();const i=st.current,F=st.filters;
 const decs=[1930,1940,1950,1960,1970,1980,1990,2000,2010,2020];
 const sel=(id,opts,v)=>`<select id="${id}">${opts.map(([val,l])=>`<option value="${val}" ${String(v)===String(val)?"selected":""}>${l}</option>`).join("")}</select>`;
 app.innerHTML=`<p class="kick">${esc(ARCH[p.rank[0]][0])} con alma de ${esc(SHORT[p.rank[1]])}</p><h2>Hoy te toca…</h2>
<div class="filters"><label>Década ${sel("fdec",[["","Cualquiera"],...decs.map(d=>[d,d+"s"])],F.dec)}</label><label>Ánimo ${sel("fmood",[["","Cualquiera"],["liviana","Liviana"],["densa","Densa"]],F.mood)}</label><label>Origen ${sel("forig",[["","Cualquiera"],["hollywood","Hollywood"],["mundo","Cine del mundo"]],F.orig)}</label></div>
${i==null?`<div class="empty"><p>No quedan películas en el banco inicial con estos filtros. Prueba sin filtros. Cuando conectemos TMDB habrá miles más.</p></div>`:
`<div class="pick">${poster(i)}<div><p class="why">${esc(why(i))}</p><div class="acts"><button class="cta" id="ok">¡Esta veo!</button><button class="ghost" id="ot">Otra</button><button class="ghost" id="vi">Ya la vi</button></div><div id="rate"></div></div></div>`}
${st.pending.length?`<h3>Por calificar</h3><p class="hint">¿Ya viste estas? Califícalas para afinar tu perfil.</p><div class="pend">${st.pending.map(j=>`<div class="pr"><span>${esc(FILMS[j][0])} (${FILMS[j][2]})</span><div class="stars" data-j="${j}">${[1,2,3,4,5].map(n=>`<button data-n="${n}" aria-label="${n} estrellas">★</button>`).join("")}</div></div>`).join("")}</div>`:""}
<div class="nav"><button class="ghost" id="mv">Mis vistas (${vistas().length})</button><button class="ghost" id="pf">Ver mi perfil</button><button class="ghost" id="re">Rehacer test</button></div>`;
 const setF=(k,id)=>$(id).onchange=e=>{st.filters[k]=e.target.value;st.current=null;render()};setF("dec","#fdec");setF("mood","#fmood");setF("orig","#forig");
 if(i!=null){$("#ok").onclick=()=>{st.pending.push(i);st.current=null;render()};
  $("#ot").onclick=()=>{st.rejected.push(i);st.current=null;render()};
  $("#vi").onclick=()=>{$("#rate").innerHTML=rateBox(i);bindRate(i)}}
 app.querySelectorAll(".pend .stars button").forEach(b=>b.onclick=()=>{const j=+b.parentNode.dataset.j;st.ratings[j]=+b.dataset.n;st.seenAt[j]=today();st.pending=st.pending.filter(x=>x!==j);render()});
 $("#pf").onclick=()=>{st.step="result";render()};$("#mv").onclick=()=>{st.step="mine";render()};$("#re").onclick=()=>{st.step="intro";render()}}

function rateBox(i){return `<p class="hint">¿Qué te pareció?</p><div class="stars big">${[1,2,3,4,5].map(n=>`<button data-n="${n}" aria-label="${n} estrellas">★</button>`).join("")}</div>
<p class="hint">¿Cómo te dejó?</p><div class="chips"><button class="chip" data-f="liviana">Liviano</button><button class="chip" data-f="pesada">Pesado</button></div><button class="cta" id="rs">Guardar</button>`}
function bindRate(i){let n=0,f="";const box=$("#rate");
 box.querySelectorAll(".stars button").forEach(b=>b.onclick=()=>{n=+b.dataset.n;box.querySelectorAll(".stars button").forEach(x=>x.setAttribute("aria-pressed",+x.dataset.n<=n))});
 box.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{f=b.dataset.f;box.querySelectorAll("[data-f]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
 $("#rs").onclick=()=>{st.ratings[i]=n||3;st.seenAt[i]=today();if(f)st.feel[i]=f;st.current=null;render()}}

function mine(){bar(100);const v=vistas();
 app.innerHTML=`<p class="kick">Tu historial</p><h2>Mis vistas</h2><p class="hint">Todo lo que marcaste como visto o calificaste. Agrega aquí las que veas fuera de la app.</p>
<form id="add" class="addf"><label>Película <input id="at" required maxlength="120" placeholder="Ej: Oppenheimer"></label><label>Año <input id="ay" inputmode="numeric" maxlength="4" placeholder="2023"></label>
<div><span class="lab">Nota</span><div class="stars" id="an">${[1,2,3,4,5].map(n=>`<button type="button" data-n="${n}" aria-label="${n} estrellas">★</button>`).join("")}</div></div><button class="cta">Agregar</button></form>
${v.length?`<table class="vt"><thead><tr><th>Película</th><th>Año</th><th>Nota</th><th>Visto</th><th></th></tr></thead><tbody>${v.map(x=>`<tr><td>${esc(x.titulo)}${x.marca?`<small>${esc(x.marca)}</small>`:""}</td><td>${x.anio||""}</td><td>${x.estrellas?"★".repeat(x.estrellas):""}</td><td>${esc(x.fecha||"")}</td><td>${x.k!=null?`<button class="del" data-k="${x.k}" aria-label="Quitar">✕</button>`:""}</td></tr>`).join("")}</tbody></table>`:`<div class="empty"><p>Todavía no hay películas vistas.</p></div>`}
<div class="nav"><button class="ghost" id="bk">Volver</button></div>`;
 let n=0;app.querySelectorAll("#an button").forEach(b=>b.onclick=()=>{n=+b.dataset.n;app.querySelectorAll("#an button").forEach(x=>x.setAttribute("aria-pressed",+x.dataset.n<=n))});
 $("#add").onsubmit=e=>{e.preventDefault();const t=$("#at").value.trim();if(!t)return;st.extra.push({t,y:+$("#ay").value||null,n:n||null,at:today()});render()};
 app.querySelectorAll(".del").forEach(b=>b.onclick=()=>{st.extra.splice(+b.dataset.k,1);render()});
 $("#bk").onclick=()=>{st.step=Object.keys(st.marks).length?"rec":"intro";render()}}

render();
}
