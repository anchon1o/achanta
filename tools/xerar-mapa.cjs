const fs=require('fs'),topo=require('topojson-client');
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const fc=topo.feature(w,w.objects.countries).features;
const W=720,H=392;
const sc=(a,d)=>a.map(([l,v])=>[l,(v+d)*3]);const LX=[[-190,-14],[-172,12],[-130,83],[-100,140],[-65,207],[-35,261],[-12,282],[12,352],[40,430],[60,472],[100,548],[155,652],[190,704],[200,720]];
const yy=v=>4+v*1.12;const LY=[[88,-4],...[[84,2],[70,29],[60,56],[48,93],[35,132],[10,190],[-10,234],[-35,289],[-56,325]].map(([l,v])=>[l,yy(v)]),[-75,400]];
const inv=(T,v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][1]){const[a,b]=[T[i-1],T[i]];return a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1])}return T.at(-1)[0]};
const G={ala:[],can:[],gro:['Greenland'],oes:[],les:[],
mex:['Mexico','Guatemala','Belize','Honduras','El Salvador','Nicaragua','Costa Rica','Panama','Cuba','Jamaica','Haiti','Dominican Rep.','Puerto Rico','Bahamas'],
and:['Colombia','Venezuela','Ecuador','Peru','Guyana','Suriname'],bra:['Brazil'],pat:['Argentina','Chile','Uruguay','Paraguay','Bolivia','Falkland Is.'],
nor:['Norway','Sweden','Finland','Denmark','Iceland','Estonia','Latvia','Lithuania'],
atl:['Spain','Portugal','France','United Kingdom','Ireland','Belgium','Netherlands','Luxembourg','Germany','Switzerland'],
med:['Italy','Austria','Slovenia','Croatia','Bosnia and Herz.','Serbia','Montenegro','Kosovo','Albania','Macedonia','Greece','Bulgaria','Romania','Hungary','Slovakia','Czechia','Poland','Moldova'],
est:['Ukraine','Belarus'],
mag:['Morocco','W. Sahara','Algeria','Tunisia','Mauritania','Mali','Niger','Senegal','Gambia','Guinea-Bissau','Guinea','Sierra Leone','Liberia',"Côte d'Ivoire",'Ghana','Togo','Benin','Burkina Faso','Nigeria'],
nil:['Libya','Egypt','Sudan','S. Sudan','Ethiopia','Eritrea','Djibouti','Somalia','Somaliland','Chad'],
con:['Cameroon','Central African Rep.','Gabon','Congo','Dem. Rep. Congo','Eq. Guinea','Uganda','Kenya','Rwanda','Burundi','Tanzania'],
sud:['Angola','Zambia','Malawi','Mozambique','Zimbabwe','Botswana','Namibia','South Africa','Lesotho','eSwatini','Madagascar'],
sib:[],kam:[],cen:['Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan','Afghanistan'],
ori:['Turkey','Syria','Iraq','Iran','Jordan','Lebanon','Israel','Palestine','Saudi Arabia','Yemen','Oman','United Arab Emirates','Qatar','Kuwait','Georgia','Armenia','Azerbaijan','Cyprus','N. Cyprus'],
ind:['India','Pakistan','Nepal','Bhutan','Bangladesh','Sri Lanka'],chi:['China','Mongolia'],xap:['Japan','South Korea','North Korea'],
ins:['Indonesia','Malaysia','Philippines','Papua New Guinea','Brunei','Timor-Leste','Vietnam','Laos','Cambodia','Thailand','Myanmar'],
auo:[],aue:['New Zealand']};
const ids=Object.keys(G),by={};ids.forEach((k,i)=>G[k].forEach(n=>by[n]=i));const I=k=>ids.indexOf(k);
function terr(n,lo,la){const wb=2.6*Math.sin(la*.55)+1.3*Math.sin(la*1.7+1)+.35*Math.sin(la*4.1);const lo0=lo;lo+=wb;
 if(n=='Canada')return lo<-112?I('ala'):I('can');
 if(n=='United States of America')return la>50?I('ala'):lo<-20&&lo<-150?-1:lo<-98?I('oes'):I('les');
 if(n=='Russia')return lo0<0?I('kam'):lo<58?I('est'):lo<112?I('sib'):I('kam');
 if(n=='Australia')return lo<134?I('auo'):I('aue');
 if(n=='France'&&lo0<-40)return I('and');return n in by?by[n]:-1}
const polys=[];for(const f of fc){const g=f.geometry;if(!g)continue;for(const p of(g.type=='Polygon'?[g.coordinates]:g.coordinates)){for(const r of p)for(let i=1;i<r.length;i++){let d=r[i][0]-r[i-1][0];if(d>180)r[i]=[r[i][0]-360,r[i][1]];else if(d<-180)r[i]=[r[i][0]+360,r[i][1]]}const xs=p[0].map(a=>a[0]),ys=p[0].map(a=>a[1]);polys.push({n:f.properties.name,p,b:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]})}}
const inR=(r,x,y)=>{let c=0;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c^=1}return c};
const at=(x,y)=>{for(const o of[0,360,-360]){const r=at0(x+o,y);if(r!=-1)return r}return -1};
const at0=(x,y)=>{for(const q of polys){const b=q.b;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inR(q.p[0],x,y)&&!q.p.slice(1).some(r=>inR(r,x,y)))return terr(q.n,x,y)}return -1};
let g=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c={};let land=0;for(const dx of[.5])for(const dy of[.5]){const t=at(inv(LX,x+dx),inv(LY,y+dy));if(t>=0){land++;c[t]=(c[t]||0)+1}}g.push(land>=1?+Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0]:-1)}
g.forEach((v,i)=>{const x=i%W;if((v==I('kam')&&x<360)||(v==I('ala')&&x>360))g[i]=-1});
const seen=new Set;for(let i=0;i<g.length;i++)if(g[i]>=0&&!seen.has(i)){const q=[i],t=g[i];seen.add(i);for(const j of q)for(const d of[1,-1,W,-W]){const k=j+d;if(Math.abs(k%W-j%W)>1)continue;if(g[k]===t&&!seen.has(k)){seen.add(k);q.push(k)}}if(q.length<14){for(const j of q){const nb=[1,-1,W,-W].map(d=>g[j+d]).filter(v=>v>=0&&v!=t);g[j]=nb.length?nb[0]:-1}}}
let rle='',p=0;while(p<g.length){let r=1;while(g[p+r]===g[p])r++;rle+=String.fromCharCode(g[p]<0?46:97+g[p]>122?65+g[p]-26:97+g[p])+(r>1?r:'');p+=r}
const adj={};for(let i=0;i<g.length;i++)for(const d of[1,W]){const a=g[i],b=g[i+d];if(d==1&&i%W==W-1)continue;if(a>=0&&b>=0&&a!=b){const k=[a,b].sort((x,y)=>x-y).join();adj[k]=(adj[k]||0)+1}}
// centro: punto interior con hueco
const cen=ids.map((k,t)=>[0,0,g.filter(v=>v==t).length]);
const fw=(T,l)=>{for(let i=1;i<T.length;i++){const[a,b]=[T[i-1],T[i]];if((l-a[0])*(l-b[0])<=0)return Math.round(a[1]+(b[1]-a[1])*(l-a[0])/(b[0]-a[0]))}};
const LL={ala:[-134,63],can:[-97,54],gro:[-41,73],oes:[-110,41.5],les:[-88,37.5],mex:[-102,23.5],and:[-72,4],bra:[-51,-9],pat:[-66,-31],nor:[15,64],atl:[2,46.5],med:[21,45],est:[42,54],mag:[-1,21],nil:[27,19],con:[21,-2.5],sud:[23,-21],sib:[83,63],kam:[133,64],cen:[66,46],ori:[45,27],ind:[78,23],chi:[104,36],xap:[139,37],ins:[103,14],auo:[122,-25],aue:[146,-26]};
const OV={};for(const k in LL)OV[k]=[fw(LX,LL[k][0]),fw(LY,LL[k][1])];ids.forEach((k,i)=>{if(OV[k]){cen[i][0]=OV[k][0];cen[i][1]=OV[k][1]}});
fs.writeFileSync('map.json',JSON.stringify({W,H,ids,rle,cen:cen.map(c=>c.slice(0,2))}));
console.log(ids.map((k,i)=>k+' '+cen[i]).join(' | '));console.log(Object.entries(adj).map(([k,v])=>k.split(',').map(x=>ids[x]).join('-')+':'+v).join(' '));
fs.writeFileSync('m.ppm',Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),Buffer.from(g.flatMap((v,i)=>{const c=cen.findIndex(c=>Math.abs(c[0]-i%W)<2&&Math.abs(c[1]-(i/W|0))<2);return c>=0?[0,0,0]:v<0?[30,70,100]:[80+v*67%170,80+v*113%170,80+v*41%170]}))]));
