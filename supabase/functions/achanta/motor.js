/* XERADO por build.py a partir de src/motor.js: non editar aqui */
const MAP={ids:["ala", "can", "gro", "oes", "les", "mex", "and", "bra", "pat", "nor", "atl", "med", "est", "mag", "nil", "con", "sud", "sib", "kam", "cen", "ori", "ind", "chi", "xap", "ins", "auo", "aue"]};
/* ===== MOTOR (sin pantalla) ===== */
const T=MAP.ids, NT=T.length, TI=Object.fromEntries(T.map((k,i)=>[k,i]));
const REG=[{k:'na',v:4,t:['ala','can','gro','oes','les','mex']},{k:'sa',v:2,t:['and','bra','pat']},{k:'eu',v:3,t:['nor','atl','med','est']},
{k:'af',v:2,t:['mag','nil','con','sud']},{k:'as',v:5,t:['sib','kam','cen','ori','ind','chi','xap']},{k:'oc',v:2,t:['ins','auo','aue']}].map(r=>({...r,t:r.t.map(k=>TI[k])}));
const REGOF=[];REG.forEach((r,i)=>r.t.forEach(t=>REGOF[t]=i));
const SEA=['ala-kam','can-gro','gro-nor','mex-and','bra-mag','atl-mag','med-nil','ins-auo','kam-xap','sud-auo'].map(s=>s.split('-').map(k=>TI[k]));
const LAND='ala-can sib-kam est-sib nor-est sib-cen nor-atl nor-med atl-med kam-chi med-est est-cen sib-chi ala-oes can-oes can-les oes-les cen-chi est-ori med-ori chi-xap cen-ori cen-ind ind-chi oes-mex les-mex mag-nil nil-ori ori-ind ind-ins chi-ins nil-con mag-con and-bra con-sud bra-pat and-pat auo-aue'.split(' ').map(s=>s.split('-').map(k=>TI[k]));
const ADJ=T.map(()=>[]);[...SEA,...LAND].forEach(([a,b])=>{ADJ[a].push(b);ADJ[b].push(a)});
const GEN=2, DIG=4, CAPV=3, CARDV=8, RAID=2; let LIVES=3;
/* Dos modos. rapida: gana quien acabe un día en la meta o cumpla su carta; 10 días como mucho.
   total: a dominar el mundo; quien pierde todo queda eliminado y sigue como pirata; la carta da CARDV tropas una vez. */
const GOALS={rapida:[0,0,16,14,12,10,9],total:[0,0,99,99,99,99,99]}, MAXD={rapida:10,total:30};
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const STARTS=['les','bra','atl','sud','chi','auo','sib'].map(k=>TI[k]);
const START_N={les:6,bra:6,auo:6,chi:6,sib:6,atl:6,sud:6}; // todos empiezan con las mismas tropas

// Cartas de objetivo secreto: acabar un día con estos 6 territorios también gana
let OBJN=6;
const OBJ={cold:['ala','can','gro','nor','sib','kam'],pacific:['ala','oes','and','kam','xap','aue'],desert:['mag','nil','ori','sud','auo','cen'],rivers:['bra','nil','con','est','ind','chi'],atlantic:['can','les','mex','bra','atl','mag'],peaks:['oes','les','and','nor','med','xap'],indian:['con','sud','ori','ind','ins','auo'],silk:['med','est','ori','cen','ind','chi']};
for(const k in OBJ)OBJ[k]=OBJ[k].map(t=>TI[t]);
const objHas=(s,p)=>OBJ[s.obj[p]].filter(t=>s.own[t]===p).length;
function deal(s){let best=null,bs=99; // reparto justo: cada quien empieza con 1 de sus 6, o lo más cerca posible
  for(let q=0;q<600&&bs;q++){s.obj=Object.keys(OBJ).sort(()=>Math.random()-.5).slice(0,s.np);const d=s.obj.reduce((a,_,p)=>a+Math.abs(objHas(s,p)-1)**2,0);if(d<bs){bs=d;best=s.obj}}s.obj=best}
function newGame(np=4,modo='rapida',ini='xuntos'){
  const s={np,modo,goal:GOALS[modo][np],days:MAXD[modo],out:Array(np).fill(0),done:Array(np).fill(0),life:Array(np).fill(LIVES),day:1,own:Array(NT).fill(-1),n:T.map(()=>1+rnd(2)),dig:Array(NT).fill(0),gen:[],caps:Array(np).fill(0)};
  const st=[...STARTS].sort(()=>Math.random()-.5),used=[];
  for(const t of st){if(used.length==np)break;if(used.every(u=>!ADJ[u].includes(t)))used.push(t)}
  for(const t of st)if(used.length<np&&!used.includes(t))used.push(t);
  used.forEach((t,p)=>{s.own[t]=p;s.n[t]=START_N[T[t]];s.gen[p]=t});
  for(let k=0;k<2;k++)for(let p=0;p<np;p++){let c=NTs(s,p).flatMap(t=>ADJ[t]).filter(t=>s.own[t]<0);if(!c.length)c=T.map((_,i)=>i).filter(t=>s.own[t]<0);{const t=pick(c);s.own[t]=p;s.n[t]=3}}
  // reparto estilo clásico: todo el mapa se sortea, los mismos territorios y tropas para cada quien
  if(ini==='repartido'){s.own.fill(-1);const d=[...Array(NT).keys()].sort(()=>Math.random()-.5),k=Math.floor(NT/np),x=[0,0,14,11,9,8,7][np];d.forEach((t,i)=>{s.own[t]=i<k*np?i%np:-1;if(i<k*np)s.n[t]=1});
    for(let p=0;p<np;p++){const my=NTs(s,p).sort(()=>Math.random()-.5);for(let i=0;i<x;i++)s.n[my[i<4?0:i%my.length]]++;s.gen[p]=my[0]}}
  deal(s);return s}
const clone=s=>({...s,own:[...s.own],n:[...s.n],dig:[...s.dig],gen:[...s.gen],caps:[...s.caps],out:[...s.out],done:[...s.done],life:[...s.life]});
const NTs=(s,p)=>{const r=[];for(let t=0;t<NT;t++)if(s.own[t]===p)r.push(t);return r};
const reinf=(s,p)=>{const c=NTs(s,p).length;return s.modo==='total'?Math.max(2,Math.round(c/2)+(s.day>8?1:0)):c>=11?1:c>=8?2:3};
const amount=(n,all)=>all?n-1:Math.floor(n/2);
const landing=n=>Math.floor((n-1)/2); // en globo embarcan todas menos una y llega la mitad

/* Un momento del día: todas las órdenes a la vez. Modifica s y devuelve lo que pasó, para animarlo. */
function resolve(s,orders){
  const ev={re:[],dig:[],mv:[],bt:[],lost:[],raid:[],fall:[]};
  orders.forEach((o,p)=>{if(!o)return;
    if(o.k=='raid'){if(s.out[p]&&s.own[o.t]>=0&&s.n[o.t]>1)ev.raid.push({p,t:o.t,a:Math.min(RAID,s.n[o.t]-1)});return}
    if(s.own[o.t]!==p){ev.lost.push(p);return}
    if(o.k=='re'){const a=reinf(s,p);ev.re.push({p,t:o.t,a})}
    else if(o.k=='dig')ev.dig.push({p,t:o.t});
    else{const a=o.fly?s.n[o.t]-1:amount(s.n[o.t],o.all),l=o.fly?landing(s.n[o.t]):a;if(l<1){ev.lost.push(p);return}ev.mv.push({p,a:o.t,b:o.to,n:l,nA:l,n0:a,fly:!!o.fly,gen:!o.fly&&!!o.all&&s.gen[p]===o.t})}});
  ev.re.forEach(e=>s.n[e.t]+=e.a);ev.dig.forEach(e=>s.dig[e.t]=1);
  ev.raid.forEach(e=>{e.a=Math.max(0,Math.min(e.a,s.n[e.t]-1));s.n[e.t]-=e.a});
  ev.mv.forEach(m=>{s.n[m.a]-=m.n0;if(m.gen)s.gen[m.p]=-1});
  const capt=(loser,winner)=>{if(winner>=0){s.caps[winner]++}s.gen[loser]=-2;const c={loser,winner};if(s.modo==='total'&&--s.life[loser]<=0)ev.fall.push(c);return c};
  // cruces en la frontera
  for(const m of ev.mv)for(const q of ev.mv)if(m.p<q.p&&m.a===q.b&&m.b===q.a&&!m.fly&&!q.fly){
    const A=m.n+(m.gen?GEN:0),B=q.n+(q.gen?GEN:0);m.x=q;q.x=m;m.xl=q.xl=true;
    m.n=A>B?Math.min(m.n,Math.max(1,A-B)):0;q.n=B>A?Math.min(q.n,Math.max(1,B-A)):0;
    m.cap=[];if(!m.n&&m.gen)m.cap.push(capt(m.p,A==B?-1:q.p));if(!q.n&&q.gen)m.cap.push(capt(q.p,A==B?-1:m.p));m.n1=m.n;q.n1=q.n}
  // llegadas
  for(let t=0;t<NT;t++){
    const arr=ev.mv.filter(m=>m.b===t&&m.n>0);if(!arr.length)continue;
    const dp=s.own[t],g=[];let df=null;
    if(s.n[t]>0||s.dig[t]){df={p:dp,n:s.n[t],gen:dp>=0&&s.gen[dp]===t,def:true,dig:s.dig[t]};g.push(df)}
    for(const m of arr){if(m.p===dp){if(!df){df={p:dp,n:0,gen:false,def:true,dig:0};g.push(df)}df.n+=m.n;df.gen=df.gen||m.gen;m.join=true}else g.push({p:m.p,n:m.n,gen:m.gen,dig:0})}
    g.forEach(x=>{x.n0=x.n;x.s=x.n+(x.gen?GEN:0)+(x.dig?DIG:0)});
    let l=[...g].sort((a,b)=>b.s-a.s),tie=false;
    while(l.length>1&&l[0].s===l[1].s){const v=l[0].s;tie=true;l=l.filter(x=>x.s!==v)}
    const w=l[0];let left=0;
    if(w){left=l[1]?Math.min(w.n,Math.max(1,w.s-l[1].s)):w.n;w.n=left}
    const cap=[];g.forEach(x=>{if(x!==w){x.n=0;if(x.gen)cap.push(capt(x.p,w?w.p:-1))}});
    s.own[t]=w?w.p:-1;s.n[t]=left;if(!w||w.p!==dp)s.dig[t]=0;if(w&&w.gen)s.gen[w.p]=t;if(w&&w.p>=0&&cap.length)s.n[t]+=CAPV*cap.length;
    ev.bt.push({t,g,old:dp,p:s.own[t],n:s.n[t],tie,cap,fight:g.length>1})}
  // cae un imperio: sin vidas, todo lo suyo pasa a quien capturó a su general
  for(const f of ev.fall){f.t=NTs(s,f.loser);s.out[f.loser]=s.day;let w=f.winner;for(let q=0;w>=0&&s.out[w]&&q<9;q++)w=(ev.fall.find(x=>x.loser===w)||{winner:-1}).winner;f.winner=w;f.t.forEach(t=>{s.own[t]=w;s.dig[t]=0})}
  return ev}

const regWin=(s,i)=>{const c=Array(s.np).fill(0);REG[i].t.forEach(t=>{if(s.own[t]>=0)c[s.own[t]]++});const m=Math.max(...c);if(!m||c.filter(x=>x===m).length>1)return{p:-1,c};const p=c.indexOf(m);return{p,c,full:m===REG[i].t.length}};
const count=(s,p)=>s.own.reduce((a,o)=>a+(o===p),0), army=(s,p)=>s.own.reduce((a,o,t)=>a+(o===p?s.n[t]:0),0);
const rank=s=>[...Array(s.np).keys()].map(p=>({p,c:count(s,p),n:army(s,p)})).sort((a,b)=>b.c-a.c||b.n-a.n);
/* Fin del día: ¿hay ganador? */
function night(s){s.dig.fill(0);const R=rank(s),tot=s.modo==='total';
  if(tot)for(let p=0;p<s.np;p++)if(!s.out[p]&&!count(s,p))s.out[p]=s.day;
  const alive=R.filter(r=>r.c>0),w=R.find(r=>r.c>=s.goal||!tot&&objHas(s,r.p)>=OBJN);
  s.win=w?{p:w.p,why:!tot&&objHas(s,w.p)>=OBJN?'card':'goal'}:tot&&alive.length===1?{p:alive[0].p,why:'last'}:s.day>=s.days?{p:R[0].p,why:'days'}:null;return!!s.win}
/* Al amanecer: vuelven los generales caídos y los pueblos perdidos se rebelan */
function dawn(s){const out=[];out.bonus=[];out.cards=[];if(s.modo!=='total')for(let p=0;p<s.np;p++){let my=NTs(s,p);
  if(!my.length){let c=[];for(let t=0;t<NT;t++)if(s.own[t]<0)c.push(t);
    if(!c.length){const lead=rank(s)[0].p;c=NTs(s,lead).sort((a,b)=>s.n[a]-s.n[b]).slice(0,2);if(!c.length)c=[rnd(NT)]}
    const t=pick(c),o=s.own[t];if(o>=0&&s.gen[o]===t)s.gen[o]=-2;s.own[t]=p;s.n[t]=5;out.push({p,t});my=[t]}
  }
  for(let p=0;p<s.np;p++)if(s.gen[p]<0||s.own[s.gen[p]]!==p){const my=NTs(s,p).sort((a,b)=>s.n[b]-s.n[a]);s.gen[p]=my.length?my[0]:-2}
  REG.forEach((r,i)=>{const w=regWin(s,i);if(w.full){s.n[s.gen[w.p]]+=r.v;out.bonus.push({p:w.p,r:i,t:s.gen[w.p],v:r.v})}});
  if(s.modo==='total')for(let p=0;p<s.np;p++)if(!s.done[p]&&!s.out[p]&&objHas(s,p)>=OBJN){s.done[p]=s.day;s.n[s.gen[p]]+=CARDV;out.cards.push({p,t:s.gen[p],v:CARDV})}
  return out}
/* Bots: prueban cada orden posible sobre el mapa y valoran cómo queda */
function value(s,p,late){let v=0;const GOAL=s.goal,tot=s.modo==='total';
  for(let q=0;q<s.np;q++){const c=count(s,q);if(q===p)v+=c*1.05+(c>=GOAL?40:0);else v-=c*.16+(c>=GOAL?25:0)+Math.max(0,c-GOAL+4)*1.1+(tot&&c?1.5+(c<3?0:.6)+army(s,q)*.03:0)}
  REG.forEach((r,i)=>{const w=regWin(s,i),f=w.c[p]/r.t.length;v+=r.v*(f===1?1.1:.3*f*f);if(w.full&&w.p!==p)v-=r.v*.4});
  v+=s.caps[p]*(tot?3:1.2);if(tot){v-=(LIVES-s.life[p])*4;if(s.out[p])v-=60}
  const h=objHas(s,p);v+=tot?(s.done[p]?0:[0,.3,.7,1.2,2,3,6][h]):[0,.7,1.6,2.8,4.4,6,34][h];
  for(let t=0;t<NT;t++)if(s.own[t]===p){v+=.17*s.n[t];let m=0;for(const u of ADJ[t])if(s.own[u]>=0&&s.own[u]!==p)m=Math.max(m,s.n[u]-1+(s.gen[s.own[u]]===u?GEN:0));
    const d=s.n[t]+(s.dig[t]?DIG:0)+(s.gen[p]===t?GEN:0);if(m>=d)v-=(.4+Math.min(.5,(m-d)*.08)+(s.gen[p]===t?(tot?3:1.3):0))*(1-late*.12);
    let far=true;for(const u of ADJ[t])if(s.own[u]!==p)far=false;if(far)v-=Math.min(1.2,.1*(s.n[t]-1))}
  return v}
function options(s,p){const o=[];for(const t of NTs(s,p)){o.push({k:'re',t},{k:'dig',t});if(s.n[t]>1)for(const u of ADJ[t]){o.push({k:'mv',t,to:u,all:true});if(s.n[t]>2)o.push({k:'mv',t,to:u,all:false})}
  const l=landing(s.n[t]);if(l>1)for(let u=0;u<NT;u++)if(s.own[u]!==p&&!ADJ[t].includes(u)&&l>s.n[u]+(s.own[u]>=0&&s.gen[s.own[u]]===u?GEN:0))o.push({k:'mv',t,to:u,fly:true})}return o}
function botPlan(s0,p,noise=.5){const s=clone(s0),out=[];for(let i=0;i<4;i++){let best=null,bv=-1e9;
  for(const o of options(s,p)){const c=clone(s),od=[];od[p]=o;for(let q=0;q<s.np;q++)if(!od[q])od[q]=null;resolve(c,od);const v=value(c,p,i)+Math.random()*noise;if(v>bv){bv=v;best=o}}
  out.push(best);if(best){const od=Array(s.np).fill(null);od[p]=best;resolve(s,od)}}return out}

export{newGame,dawn,night,resolve,botPlan,clone,count,ADJ,NT,OBJ};
