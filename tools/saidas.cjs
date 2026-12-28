// escolle 9 saídas igualadas: moitas partidas, quédanse as que gañan preto do esperado
const fs=require('fs');const R='../achanta',m=process.argv[2],MAPS={[m]:JSON.parse(fs.readFileSync(R+'/src/mapas/'+m+'.json')),mundo:JSON.parse(fs.readFileSync(R+'/src/mapas/mundo.json'))};
eval(fs.readFileSync(R+'/src/motor.js','utf8').replace(/^(const|let) /gm,'var ')+`
function run(N,np){var W={},C={};for(var g=0;g<N;g++){var s=newGame(np,'total','xuntos',m),st=[...s.gen];for(;;){dawn(s);var P=s.out.map((o,p)=>o?[]:botPlan(s,p));for(var i=0;i<4;i++)resolve(s,P.map(x=>x[i]));if(s.day>9||night(s))break;s.day++}
 var tot=s.own.filter(o=>o>=0).length;st.forEach((t,p)=>{C[t]=(C[t]||0)+1;W[t]=(W[t]||0)+count(s,p)/tot*np});}
 return Object.keys(C).map(t=>[+t,W[t]/C[t],C[t]])}
useMap(m);var a=run(700,6).sort((a,b)=>Math.abs(a[1]-1)-Math.abs(b[1]-1));
var S=[];for(var r of a){if(S.length<9&&S.every(u=>!ADJ[u].includes(r[0])))S.push(r[0])}
STARTS=S;var b=run(500,6),c=run(300,4);console.log(m,JSON.stringify(S.map(t=>T[t]).join(' ')),'6p',b.map(r=>T[r[0]]+' '+r[1].toFixed(2)).join(' '),'4p',c.map(r=>T[r[0]]+' '+r[1].toFixed(2)).join(' '))`)
