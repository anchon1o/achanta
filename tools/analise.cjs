// node an.cjs mapa partidas np : que pasa dentro das partidas, e que estratexias simples funcionan
const fs=require('fs');const R='../achanta',[,,mp,N,np]=process.argv,MAPS={};for(const f of fs.readdirSync(R+'/src/mapas'))MAPS[f.slice(0,-5)]=JSON.parse(fs.readFileSync(R+'/src/mapas/'+f));
let mot=fs.readFileSync(R+'/src/motor.js','utf8');if(process.env.DIGT)mot=mot.replace("ev.dig.forEach(e=>s.dig[e.t]=1);","ev.dig.forEach(e=>{s.dig[e.t]=1;s.n[e.t]+=+process.env.DIGT});");if(process.env.DIGV)mot=mot.replace('DIG=4','DIG='+process.env.DIGV);if(process.env.PRIS)mot=mot.replace('const cap=[];g.forEach','if(w&&w.def&&w.dig&&g.length>1)w.pr=1;const cap=[];g.forEach').replace('if(w&&w.p>=0&&cap.length)','if(w&&w.pr)s.n[t]+=+process.env.PRIS;if(w&&w.p>=0&&cap.length)');
eval(mot.replace(/^(const|let) /gm,'var ')+`
var A={ord:0,re:0,dig:0,atk:0,mov:0,lost:[0,0,0,0],chg:[0,0,0,0],n4:0,f:0,fpvp:0,tie:0,hold:0,flip:0,days:0,digHit:0,dig0:0,cap:0,lead:0,cont:0,card:0,games:0,idle:0,seat:0,quiet:0,pd:0,multi:0,comeback:0};
function play(strat){var s=newGame(+np,'total','xuntos',mp),L=-1,low=Array(+np).fill(99);for(;;){dawn(s);var P=s.out.map((o,p)=>o?[]:(p==0&&strat?strat(s,p):botPlan(s,p)));var s0=clone(s),touched=Array(+np).fill(false);
 for(var i=0;i<4;i++){var b=clone(s);var od=P.map(x=>x[i]);
  if(process.env.HALF&&i==2){P=s.out.map((o,p)=>o?[]:[null,null,...botPlan(s,p)]);s0=clone(s);od=P.map(x=>x[i])}
  od.forEach((o,p)=>{if(!o||s.out[p])return;A.ord++;if(o.k=='re')A.re++;else if(o.k=='dig')A.dig++;else if(s.own[o.to]===p)A.mov++;else A.atk++;
    // o que se atopa ao chegar, ¿é o que vía ao planear (contando as súas propias ordes)?
    var c=clone(s0);for(var j=(process.env.HALF&&i>1?2:0);j<i;j++){var q=Array(+np).fill(null);q[p]=P[p][j];resolve(c,q)}if(s.own[o.t]!==p)A.lost[i]++;else if(o.k=='mv'&&(c.own[o.to]!==s.own[o.to]||c.n[o.to]!==s.n[o.to]||c.n[o.t]!==s.n[o.t]))A.chg[i]++;if(p==0)0});A.n4++;
  var ev=resolve(s,od);ev.bt.forEach(b=>{if(b.fight){A.f++;var pl=new Set(b.g.map(x=>x.p).filter(x=>x>=0));pl.forEach(x=>touched[x]=true);if(pl.size>1)A.fpvp++;if(pl.size>2)A.multi++;if(b.tie)A.tie++;if(b.p===b.old)A.hold++;if(b.g.some(x=>x.dig))A.digHit++}if(b.p!==b.old)A.flip++;A.cap+=b.cap.length})}
 for(var p=0;p<+np;p++){A.seat++;if(s.out[p])A.idle++;else{A.pd++;if(!touched[p])A.quiet++;low[p]=Math.min(low[p],s.day>2?count(s,p):99)}}
 A.days++;var l=rank(s)[0].p;if(L>=0&&l!==L)A.lead++;L=l;REG.forEach((r,i)=>{if(regWin(s,i).full)A.cont++});if(night(s))break;s.day++}
 A.games++;A.card+=s.done.filter(Boolean).length;if(low[s.win.p]<=3)A.comeback++;return s}
if(process.env.OBJ4)OBJN=+process.env.OBJ4;useMap(mp);for(var g=0;g<+N;g++)play();var F=(a,b)=>(100*a/b).toFixed(0)+'%';
console.log(mp,np+'p','días',(A.days/A.games).toFixed(1),'| recruta',F(A.re,A.ord),'defensa',F(A.dig,A.ord),'ataque',F(A.atk,A.ord),'mover',F(A.mov,A.ord));
console.log('ordes perdidas por momento',A.lost.map(x=>F(x,A.ord/4)).join(' '),'| destino cambiou',A.chg.map(x=>F(x,A.ord/4)).join(' '));
console.log('loitas/día',(A.f/A.days).toFixed(1),'entre xogadores',F(A.fpvp,A.f),'a 3+',F(A.multi,A.f),'empates',F(A.tie,A.f),'resiste',F(A.hold,A.f),'defensas que serviron',F(A.digHit,A.dig),'| cambios de liña/día',(A.flip/A.days).toFixed(1));
console.log('cambios de líder/partida',(A.lead/A.games).toFixed(1),'gaña alguén que estivo en 3 ou menos',F(A.comeback,A.games),'cartas/partida',(A.card/A.games).toFixed(2),'zonas enteiras/día',(A.cont/A.days).toFixed(2),'xogador-días eliminado',F(A.idle,A.seat),'días sen loita propia',F(A.quiet,A.pd));
var K={tartaruga:(s,p)=>Array(4).fill({k:'re',t:s.gen[p]}),recruta_reparte:(s,p)=>{var b=NTs(s,p).filter(t=>ADJ[t].some(u=>s.own[u]!==p));return[0,1,2,3].map(i=>({k:'re',t:b.length?b[i%b.length]:s.gen[p]}))},
 bot_sen_defensa:(s,p)=>botPlan(s,p).map(o=>o&&o.k=='dig'?{k:'re',t:o.t}:o),azar:(s,p)=>{var c=clone(s),o=[];for(var i=0;i<4;i++){var l=options(c,p);var x=l.length?pick(l):null;o.push(x);var q=Array(+np).fill(null);q[p]=x;resolve(c,q)}return o},
 so_ataca_neutrais:(s,p)=>{var c=clone(s),o=[];for(var i=0;i<4;i++){var l=options(c,p).filter(x=>x.k=='mv'&&c.own[x.to]<0&&(x.all?c.n[x.t]-1:c.n[x.t]>>1)>c.n[x.to]);var x=l.length?pick(l):{k:'re',t:c.gen[p]>=0?c.gen[p]:NTs(c,p)[0]};o.push(x);var q=Array(+np).fill(null);q[p]=x;resolve(c,q)}return o}};
if(!process.env.HALF)for(var k in K){if(process.env.K&&!process.env.K.includes(k))continue;var w=0,d=[],n=Math.round(+N*.8);for(var g=0;g<n;g++){var s=play(K[k]);if(s.win.p==0)w++;d.push(s.out[0]||s.day)}d.sort((a,b)=>a-b);console.log('  estratexia',k,'gaña',F(w,n),'(xusto '+F(1,+np)+') aguanta ata o día',d[d.length>>1])}`)
