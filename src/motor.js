/* ===== MOTOR (sin pantalla) ===== */
/* Cada mapa: ids, reg (zonas con bonus), sea/land (conexiones), obj (cartas de 6), starts, era de serie. useMap cambia de mapa. */
let MID='',MP,T,NT,TI,REG,REGOF,SEA,LAND,ADJ,OBJ,STARTS;
const ERAS=['antiga','moderna','futura'];
function useMap(id){if(!MAPS[id])id='mundo';if(id===MID)return;MID=id;MP=MAPS[id];T=MP.ids;NT=T.length;TI=Object.fromEntries(T.map((k,i)=>[k,i]));
  const L=x=>x.split(' ').filter(Boolean).map(k=>k.split('-').map(q=>TI[q]));
  REG=MP.reg.map(r=>({...r,t:r.t.split(' ').map(k=>TI[k])}));REGOF=[];REG.forEach((r,i)=>r.t.forEach(t=>REGOF[t]=i));
  SEA=L(MP.sea);LAND=L(MP.land);ADJ=T.map(()=>[]);[...SEA,...LAND].forEach(([a,b])=>{ADJ[a].push(b);ADJ[b].push(a)});
  OBJ=Object.fromEntries(Object.entries(MP.obj).map(([k,v])=>[k,v.split(' ').map(q=>TI[q])]));STARTS=MP.starts.split(' ').map(k=>TI[k])}
useMap('mundo');
const GEN=2, DIG=4, CAPV=3, CARDV=8, RAID=2, RAY=5; let LIVES=3, GUARD=5, YIELD=2/3, CAP=15; // CAP: tropas que caben en un territorio
/* Dos modos. rapida: gana quien acabe un día en la meta o cumpla su carta; 10 días como mucho.
   total: a dominar el mundo, o hasta que alguien acabe un día con goalOf('total') territorios y los demás achanten; quien pierde todo queda eliminado y sigue como pirata; la carta da CARDV tropas una vez. */
const GOALS={rapida:[0,0,16,14,12,10,9],total:[0,0,99,99,99,99,99]}, MAXD={rapida:10,total:30,praga:15};
/* Modo praga (proba, en solitario): non hai rivais. O neutral con tropas é un foco de praga (nivel 1-3); cada noite medra e,
   se un foco de nivel 3 tería que subir, hai un surto: contaxia os veciños. Con BMAX surtos pérdese; gáñase coa carta ou sen focos. */
let BMAX=7, PRATE=[2,3,3,4,4,5];
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
// Cartas de objetivo secreto: acabar un día con estos 6 territorios también gana
let OBJN=6;
const objHas=(s,p)=>OBJ[s.obj[p]].filter(t=>s.own[t]===p).length;
function deal(s){let best=null,bs=99; // reparto justo: cada quien empieza con 1 de sus 6, o lo más cerca posible
  for(let q=0;q<600&&bs;q++){s.obj=Object.keys(OBJ).sort(()=>Math.random()-.5).slice(0,s.np);const d=s.obj.reduce((a,_,p)=>a+Math.abs(objHas(s,p)-1)**2,0);if(d<bs){bs=d;best=s.obj}}s.obj=best}
/* Regras a proba (R): half = o día vai en dúas metades de 2 ordes (s.mom di cal toca: 0 ou 2); nowall = sen muralla; cardwin = en conquista total a carta completa tamén gaña */
function newGame(np=4,modo='rapida',ini='xuntos',mapa='mundo',era,dados,R={}){useMap(mapa);if(modo==='praga'){np=1;dados=false;ini='xuntos';R={nowall:1}}if(!ERAS.includes(era))era=MP.era;
  const s={np,modo,map:MID,era,...(R.half&&{half:1,mom:0}),...(R.nowall&&{nowall:1}),...(R.cardwin&&modo==='total'&&{cardwin:1}),dice:dados?seed():0,pob:[0,1,2,3,4,5].sort(()=>Math.random()-.5).slice(0,np),sp:Array(np).fill(0),goal:modo==='rapida'?goalOf(modo,np):99,days:MAXD[modo],out:Array(np).fill(0),done:Array(np).fill(0),life:Array(np).fill(LIVES),day:1,own:Array(NT).fill(-1),n:T.map(()=>1+rnd(2)),dig:Array(NT).fill(0),gen:[],caps:Array(np).fill(0)};
  const st=[...STARTS].sort(()=>Math.random()-.5),used=[];
  for(const t of st){if(used.length==np)break;if(used.every(u=>!ADJ[u].includes(t)))used.push(t)}
  for(const t of st)if(used.length<np&&!used.includes(t))used.push(t);
  used.forEach((t,p)=>{s.own[t]=p;s.n[t]=6;s.gen[p]=t});
  for(let k=0;k<2;k++)for(let p=0;p<np;p++){let c=NTs(s,p).flatMap(t=>ADJ[t]).filter(t=>s.own[t]<0);if(!c.length)c=T.map((_,i)=>i).filter(t=>s.own[t]<0);{const t=pick(c);s.own[t]=p;s.n[t]=3}}
  // reparto estilo clásico: todo el mapa se sortea, los mismos territorios y tropas para cada quien
  if(ini==='repartido'){s.own.fill(-1);const d=[...Array(NT).keys()].sort(()=>Math.random()-.5),k=Math.floor(NT/np),x=[0,0,14,11,9,8,7][np];d.forEach((t,i)=>{s.own[t]=i<k*np?i%np:-1;if(i<k*np)s.n[t]=1});
    for(let p=0;p<np;p++){const my=NTs(s,p).sort(()=>Math.random()-.5);for(let i=0;i<x;i++)s.n[my[i<4?0:i%my.length]]++;s.gen[p]=my[0]}}
  if(modo==='praga'){s.brotes=0;for(let t=0;t<NT;t++)if(s.own[t]<0)s.n[t]=0;
    const far=[...Array(NT).keys()].filter(t=>s.own[t]<0&&!ADJ[t].some(u=>s.own[u]===0)).sort(()=>Math.random()-.5),k=Math.max(4,Math.round(NT/4.5));
    for(let i=0;i<k&&i<far.length;i++)s.n[far[i]]=3-i%3}
  deal(s);return s}
const clone=s=>({...s,own:[...s.own],n:[...s.n],dig:[...s.dig],gen:[...s.gen],caps:[...s.caps],out:[...s.out],done:[...s.done],sp:[...(s.sp||Array(s.np).fill(0))],life:[...s.life]});
const NTs=(s,p)=>{const r=[];for(let t=0;t<NT;t++)if(s.own[t]===p)r.push(t);return r};
// en el mapa grande basta la mitad: si no, la partida no se acaba nunca
const goalOf=(modo,np)=>modo==='total'?Math.ceil(NT*(MID==='mundo42'?.57:NT>45?.42:NT>36?1/2:YIELD)):Math.round(GOALS.rapida[np]*NT/27);
const reinf=(s,p)=>{const c=NTs(s,p).length;return s.modo==='praga'?3:s.modo==='total'?Math.max(2,Math.round(c/2)+(s.day>8?1:0)):c>=11?1:c>=8?2:3};
const amount=(n,all)=>all?n-1:Math.floor(n/2);
const landing=n=>Math.floor((n-1)/2); // en avión embarcan todas menos una y llega la mitad
const burn=n=>Math.min(RAY,Math.floor(n/2)); // el rayo quema la mitad, 5 como mucho

/* Dados (opcionales): cuando chocan dos imperios, cada uno suma un dado. s.dice es la semilla (0 = sin suerte):
   avanza con cada tirada, así la web y el servidor sacan los mismos. Para hacer cálculos se pone a 0. */
const roll=s=>{s.dice=Math.imul(s.dice^s.dice>>>15,0x2c1b3c6d)+0x6d2b79f5>>>0||1;let x=s.dice;x=Math.imul(x^x>>>16,0x45d9f3b);x=(x^x>>>15)>>>0;return 1+x%6};
const seed=()=>1+rnd(4e9);
const throwDice=(s,g)=>{const e=g.filter(x=>x.p>=0);if(!s.dice||e.length<2)return;for(let q=0;q<50;q++){e.forEach(x=>x.d=roll(s));const v=g.map(x=>x.s+(x.d||0)).sort((a,b)=>b-a);if(v[0]!==v[1])break}e.forEach(x=>x.s+=x.d)};
// probabilidad de ganar con A contra D, tirando los dos (los empates se repiten)
const odds=(A,D)=>{let w=0,l=0;for(let a=1;a<7;a++)for(let d=1;d<7;d++)A+a>D+d?w++:A+a<D+d&&l++;return w/(w+l||1)};
const safe=(s,p)=>s.hurt?.[p]===s.day-1;
/* Un momento del día: todas las órdenes a la vez. Modifica s y devuelve lo que pasó, para animarlo. */
function resolve(s,orders){
  const ev={ray:[],re:[],dig:[],mv:[],bt:[],lost:[],raid:[],fall:[]};
  orders.forEach((o,p)=>{if(!o)return;
    if(o.k=='raid'){if(s.out[p]&&s.own[o.t]>=0&&s.n[o.t]>1)ev.raid.push({p,t:o.t,a:Math.min(RAID,s.n[o.t]-1)});return}
    // arma de la época, una por día: avión en la moderna, rayo en la futura
    if(o.fly||o.k=='ray'){if(s.sp[p]||s.era!==(o.fly?'moderna':'futura')){ev.lost.push(p);return}s.sp[p]=1}
    if(o.k=='ray'){if(s.own[o.t]===p){ev.lost.push(p);return}ev.ray.push({p,t:o.t});return}
    if(s.own[o.t]!==p){ev.lost.push(p);return}
    if(o.k=='re'){const a=reinf(s,p);ev.re.push({p,t:o.t,a})}
    else if(o.k=='dig'){if(s.nowall){ev.lost.push(p);return}ev.dig.push({p,t:o.t})}
    else{const a=o.fly?s.n[o.t]-1:amount(s.n[o.t],o.all),l=o.fly?landing(s.n[o.t]):a;if(l<1){ev.lost.push(p);return}ev.mv.push({p,a:o.t,b:o.to,n:l,nA:l,n0:a,fly:!!o.fly,gen:!o.fly&&!!o.all&&s.gen[p]===o.t})}});
  ev.re.forEach(e=>s.n[e.t]+=e.a);ev.dig.forEach(e=>s.dig[e.t]=1);
  ev.raid.forEach(e=>{e.a=Math.max(0,Math.min(e.a,s.n[e.t]-1));s.n[e.t]-=e.a});
  ev.mv.forEach(m=>{s.n[m.a]-=m.n0;if(m.gen)s.gen[m.p]=-1});
  // el rayo cae después de que salgan las marchas y antes de que lleguen
  ev.ray.forEach(e=>{e.a=burn(s.n[e.t]);s.n[e.t]-=e.a});
  // quien perdió una vida ayer hoy no pierde otra: así nadie cae en los primeros minutos
  const capt=(loser,winner)=>{if(winner>=0){s.caps[winner]++}s.gen[loser]=-2;const c={loser,winner};if(s.modo==='total'&&!safe(s,loser)&&(s.hurt=Object.assign([],s.hurt,{[loser]:s.day}),--s.life[loser])<=0)ev.fall.push(c);return c};
  // cruces en la frontera
  for(const m of ev.mv)for(const q of ev.mv)if(m.p<q.p&&m.a===q.b&&m.b===q.a&&!m.fly&&!q.fly){
    const g=[{p:m.p,s:m.n+(m.gen?GEN:0)},{p:q.p,s:q.n+(q.gen?GEN:0)}];throwDice(s,g);const A=g[0].s,B=g[1].s;m.d=g[0].d;q.d=g[1].d;m.x=q;q.x=m;m.xl=q.xl=true;
    m.n=A>B?Math.min(m.n,Math.max(1,A-B)):0;q.n=B>A?Math.min(q.n,Math.max(1,B-A)):0;
    m.cap=[];if(!m.n&&m.gen)m.cap.push(capt(m.p,A==B?-1:q.p));if(!q.n&&q.gen)m.cap.push(capt(q.p,A==B?-1:m.p));m.n1=m.n;q.n1=q.n}
  // llegadas
  for(let t=0;t<NT;t++){
    const arr=ev.mv.filter(m=>m.b===t&&m.n>0);if(!arr.length)continue;
    const dp=s.own[t],g=[];let df=null;
    if(s.n[t]>0||s.dig[t]){df={p:dp,n:s.n[t],gen:dp>=0&&s.gen[dp]===t,def:true,dig:s.dig[t]};g.push(df)}
    for(const m of arr){if(m.p===dp){if(!df){df={p:dp,n:0,gen:false,def:true,dig:0};g.push(df)}df.n+=m.n;df.gen=df.gen||m.gen;m.join=true}else g.push({p:m.p,n:m.n,gen:m.gen,dig:0})}
    g.forEach(x=>{x.n0=x.n;x.s=x.n+(x.gen?GEN:0)+(x.dig?DIG:0)});throwDice(s,g);
    let l=[...g].sort((a,b)=>b.s-a.s),tie=false;
    while(l.length>1&&l[0].s===l[1].s){const v=l[0].s;tie=true;l=l.filter(x=>x.s!==v)}
    const w=l[0];let left=0;
    if(w){left=l[1]?Math.min(w.n,Math.max(1,w.s-l[1].s)):w.n;w.n=left}
    const cap=[];g.forEach(x=>{if(x!==w){x.n=0;if(x.gen)cap.push(capt(x.p,w?w.p:-1))}});
    s.own[t]=w?w.p:-1;s.n[t]=left;if(!w||w.p!==dp)s.dig[t]=0;if(w&&w.gen)s.gen[w.p]=t;if(w&&w.p>=0&&cap.length)s.n[t]+=CAPV*cap.length;
    ev.bt.push({t,g,old:dp,p:s.own[t],n:s.n[t],tie,cap,fight:g.length>1})}
  // cae un imperio: sin vidas, todo lo suyo pasa a quien capturó a su general
  for(const f of ev.fall){f.t=NTs(s,f.loser);s.out[f.loser]=s.day;let w=f.winner;for(let q=0;w>=0&&s.out[w]&&q<9;q++)w=(ev.fall.find(x=>x.loser===w)||{winner:-1}).winner;f.winner=w;f.t.forEach(t=>{s.own[t]=w;s.dig[t]=0})}
  for(let t=0;t<NT;t++)if(s.n[t]>CAP)s.n[t]=CAP;
  return ev}

const regWin=(s,i)=>{const c=Array(s.np).fill(0);REG[i].t.forEach(t=>{if(s.own[t]>=0)c[s.own[t]]++});const m=Math.max(...c);if(!m||c.filter(x=>x===m).length>1)return{p:-1,c};const p=c.indexOf(m);return{p,c,full:m===REG[i].t.length}};
const count=(s,p)=>s.own.reduce((a,o)=>a+(o===p),0), army=(s,p)=>s.own.reduce((a,o,t)=>a+(o===p?s.n[t]:0),0);
const rank=s=>[...Array(s.np).keys()].map(p=>({p,c:count(s,p),n:army(s,p)})).sort((a,b)=>b.c-a.c||b.n-a.n);
/* Tropas gratis: al general y, si no caben, a los suyos más flojos de la frontera */
function gift(s,p,v){const L=[s.gen[p],...NTs(s,p).filter(t=>t!==s.gen[p]&&ADJ[t].some(u=>s.own[u]!==p)).sort((a,b)=>s.n[a]-s.n[b])];for(const t of L){const k=Math.min(v,CAP-s.n[t]);if(k>0){s.n[t]+=k;v-=k}if(v<1)return}}
/* Fin del día: ¿hay ganador? */
/* A noite da praga: novas infeccións e surtos en cadea. Devolve o que pasou, para ensinalo */
function spread(s){const ev={up:[],out:[],hit:[],fall:[]},done=new Set();
  const add=t=>{if(s.own[t]>=0){s.n[t]--;ev.hit.push(t);if(s.n[t]<1){s.own[t]=-1;s.n[t]=1;if(s.gen[0]===t)s.gen[0]=-2;ev.fall.push(t)}return}
    if(s.n[t]>=3){if(done.has(t))return;done.add(t);s.brotes++;ev.out.push(t);for(const u of ADJ[t])add(u);return}s.n[t]++;ev.up.push(t)};
  const k=PRATE[Math.min(PRATE.length-1,Math.floor((s.day-1)/2))];
  for(let i=0;i<k;i++){const hot=[],all=[];for(let t=0;t<NT;t++){all.push(t);if(s.own[t]<0&&s.n[t]>0)hot.push(t)}add(hot.length&&Math.random()<.55?pick(hot):pick(all))}
  return ev}
function nightP(s){s.dig.fill(0);s.sp.fill(0);const inf=()=>s.own.some((o,t)=>o<0&&s.n[t]>0);s.pev=null;
  if(objHas(s,0)>=OBJN)s.win={p:0,why:'card'};else if(!inf())s.win={p:0,why:'cure'};
  else{s.pev=spread(s);if(s.brotes>=BMAX||!count(s,0))s.win={p:-1,why:'plague'};else if(s.day>=s.days)s.win={p:-1,why:'days'};else s.win=null}
  return!!s.win}
function night(s){if(s.modo==='praga')return nightP(s);s.dig.fill(0);s.sp.fill(0);const R=rank(s),tot=s.modo==='total';
  if(tot)for(let p=0;p<s.np;p++)if(!s.out[p]&&!count(s,p)&&s.life[p]<=0)s.out[p]=s.day;
  const alive=R.filter(r=>r.c>0),card=r=>(!tot||s.cardwin)&&objHas(s,r.p)>=OBJN,w=R.find(r=>r.c>=s.goal||card(r));
  const y=tot&&R[0].c>=goalOf('total')&&R[0].c>(R[1]?.c||0);s.win=w?{p:w.p,why:card(w)?'card':'goal'}:tot&&alive.length===1?{p:alive[0].p,why:'last'}:y?{p:R[0].p,why:'yield'}:s.day>=s.days?{p:R[0].p,why:'days'}:null;return!!s.win}
/* Al amanecer: vuelven los generales caídos, y quien se quedó sin tierras (pero con vidas) se rebela en otro sitio */
function dawn(s){const out=[];out.bonus=[];out.cards=[];out.guard=[];for(let p=0;p<s.np;p++){if(s.out[p])continue;let my=NTs(s,p);
  if(!my.length){let c=[];for(let t=0;t<NT;t++)if(s.own[t]<0)c.push(t);
    if(!c.length){const lead=rank(s)[0].p;c=NTs(s,lead).sort((a,b)=>s.n[a]-s.n[b]).slice(0,2);if(!c.length)c=[rnd(NT)]}
    const t=pick(c),o=s.own[t];if(o>=0&&s.gen[o]===t)s.gen[o]=-2;s.own[t]=p;s.n[t]=5;out.push({p,t});my=[t]}
  }
  for(let p=0;p<s.np;p++)if(s.gen[p]<0||s.own[s.gen[p]]!==p){const my=NTs(s,p).sort((a,b)=>s.n[b]-s.n[a]);const back=s.modo==='total'&&s.gen[p]===-2&&s.day>1;s.gen[p]=my.length?my[0]:-2;if(back&&my.length){gift(s,p,GUARD);out.guard.push({p,t:my[0],v:GUARD})}}
  REG.forEach((r,i)=>{const w=regWin(s,i);if(w.full){gift(s,w.p,r.v);out.bonus.push({p:w.p,r:i,t:s.gen[w.p],v:r.v})}});
  if(s.modo==='total')for(let p=0;p<s.np;p++)if(!s.done[p]&&!s.out[p]&&objHas(s,p)>=OBJN){s.done[p]=s.day;gift(s,p,CARDV);out.cards.push({p,t:s.gen[p],v:CARDV})}
  return out}
/* Bots: prueban cada orden posible sobre el mapa y valoran cómo queda */
function value(s,p,late){let v=0;const GOAL=s.goal,tot=s.modo==='total';let al=0;for(let q=0;q<s.np;q++)if(q!==p&&!s.out[q])al++;const ea=tot?.03+.13/Math.max(1,al):.02;
  for(let q=0;q<s.np;q++){const c=count(s,q);if(q===p)v+=c*1.05+(c>=GOAL?40:0);else v-=c*.16+(c>=GOAL?25:0)+Math.max(0,c-GOAL+4)*1.1+(tot&&c?1.5+(c<3?0:.6)+army(s,q)*ea:0)}
  REG.forEach((r,i)=>{const w=regWin(s,i),f=w.c[p]/r.t.length;v+=r.v*(f===1?1.1:.3*f*f);if(w.full&&w.p!==p)v-=r.v*.4});
  v+=s.caps[p]*(tot?3:1.2);if(tot){v-=(LIVES-s.life[p])*4;if(s.out[p])v-=60}
  const h=objHas(s,p);v+=tot&&!s.cardwin?(s.done[p]?0:[0,.3,.7,1.2,2,3,6][h]):[0,.7,1.6,2.8,4.4,6,34][h];
  for(let t=0;t<NT;t++)if(s.own[t]===p){v+=.17*s.n[t];let m=0;for(const u of ADJ[t])if(s.own[u]>=0&&s.own[u]!==p)m=Math.max(m,s.n[u]-1+(s.gen[s.own[u]]===u?GEN:0));
    const d=s.n[t]+(s.dig[t]?DIG:0)+(s.gen[p]===t?GEN:0);if(m>=d)v-=(.4+Math.min(.5,(m-d)*.08)+(s.gen[p]===t?(tot?3:1.3):0))*(1-late*.12);
    let far=true;for(const u of ADJ[t])if(s.own[u]!==p)far=false;if(far)v-=Math.min(2,.16*(s.n[t]-1))}
  return v}
function options(s,p){const o=[];for(const t of NTs(s,p)){o.push({k:'re',t});if(!s.nowall)o.push({k:'dig',t});if(s.n[t]>1)for(const u of ADJ[t]){o.push({k:'mv',t,to:u,all:true});if(s.n[t]>2)o.push({k:'mv',t,to:u,all:false})}
  const l=s.era==='moderna'&&!s.sp[p]?landing(s.n[t]):0;if(l>1)for(let u=0;u<NT;u++)if(s.own[u]!==p&&!ADJ[t].includes(u)&&l>s.n[u]+(s.own[u]>=0&&s.gen[s.own[u]]===u?GEN:0))o.push({k:'mv',t,to:u,fly:true})}
  if(s.era==='futura'&&!s.sp[p])for(let u=0;u<NT;u++)if(s.own[u]!==p&&s.n[u]>3)o.push({k:'ray',t:u});return o}
function botPlan(s0,p,noise=.5){const s=clone(s0),out=[];s.dice=0;for(let i=0;i<4;i++){let best=null,bv=-1e9;
  for(const o of options(s,p)){const c=clone(s),od=[];od[p]=o;for(let q=0;q<s.np;q++)if(!od[q])od[q]=null;resolve(c,od);const v=value(c,p,i)+Math.random()*noise;if(v>bv){bv=v;best=o}}
  out.push(best);if(best){const od=Array(s.np).fill(null);od[p]=best;resolve(s,od)}}return out}

/* O plan dun bot para a quenda que toca: o día enteiro ou, con metades, só os dous momentos desa metade */
const span=s=>s.half?[s.mom|0,(s.mom|0)+2]:[0,4];
function planOf(s,p){const b=botPlan(s,p);if(!s.half)return b;const o=[null,null,null,null],a=s.mom|0;o[a]=b[0];o[a+1]=b[1];return o}
