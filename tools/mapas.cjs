/* Xera os mapas de Galicia, Mediterráneo, Marte e Inferno en src/mapas/.
   Uso (nunha carpeta con `npm i world-atlas es-atlas topojson-client simplex-noise@4`): node mapas.cjs <repo> [mapa] */
const fs=require('fs'),path=require('path'),topo=require(path.resolve('node_modules/topojson-client'));
const {createNoise2D}=require(path.resolve('node_modules/simplex-noise'));
const [,,R,ONLY]=process.argv;
const SA=fs.existsSync(R+'/tools/saidas.json')?JSON.parse(fs.readFileSync(R+'/tools/saidas.json')):{};
const rng=s=>()=>((s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff);
const noise=(s,f,o=3)=>{const n=createNoise2D(rng(s));return(x,y)=>{let v=0,a=1,t=0;for(let i=0;i<o;i++){v+=a*n(x*f*2**i,y*f*2**i);t+=a;a*=.5}return v/t}};
const inR=(r,x,y)=>{let c=0;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c^=1}return c};
const polys=(fc,tag)=>fc.flatMap(f=>{const g=f.geometry;if(!g)return[];return(g.type=='Polygon'?[g.coordinates]:g.coordinates).map(p=>{const X=p[0].map(a=>a[0]),Y=p[0].map(a=>a[1]);return{v:tag(f),p,b:[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]}})});
const hit=(P,x,y)=>{for(const q of P){const b=q.b;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inR(q.p[0],x,y)&&!q.p.slice(1).some(r=>inR(r,x,y)))return q.v}return null};

/* def: {W,H,ids,at(x,y)->id|'_'|null, sea,reg,era,cen?} ; '_' é terra allea, só decorado */
function make(name,d){const{W,H}=d,ids=d.ids,I=Object.fromEntries(ids.map((k,i)=>[k,i]));let g=new Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=d.at(x+.5,y+.5);g[y*W+x]=k==null?-1:k=='_'?-2:I[k]??(()=>{throw Error(name+' '+k)})()}
  // fóra anacos soltos; das illas pequenas quedan as de máis de 24 celas
  const seen=new Uint8Array(W*H);for(let i=0;i<g.length;i++)if(!seen[i]){const q=[i],t=g[i];seen[i]=1;for(const j of q)for(const e of[1,-1,W,-W]){const k=j+e;if(k<0||k>=g.length||Math.abs(k%W-j%W)>1)continue;if(g[k]===t&&!seen[k]){seen[k]=1;q.push(k)}}
    if(q.length<(t==-1?40:t==-2?60:d.min||24)){const c={};for(const j of q)for(const e of[1,-1,W,-W]){const v=g[j+e];if(v!==undefined&&v!==t)c[v]=(c[v]||0)+1}const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(b)for(const j of q)g[j]=+b[0]}}
  const adj={};for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(const[a,b]of[[1,0],[0,1]]){if(x+a>=W||y+b>=H)continue;const p=g[y*W+x],q=g[(y+b)*W+x+a];if(p>=0&&q>=0&&p!==q){const k=[p,q].sort((m,n)=>m-n).join();adj[k]=(adj[k]||0)+1}}
  const land=Object.entries(adj).filter(([,v])=>v>=(d.edge||9)).map(([k])=>k.split(',').map(i=>ids[i]).join('-'));
  const weak=Object.entries(adj).filter(([,v])=>v<(d.edge||9)).map(([k,v])=>k.split(',').map(i=>ids[i]).join('-')+':'+v);
  // centro: o punto máis metido na terra, contando que a ficha é máis ancha que alta
  const cen=ids.map((id,t)=>{if(d.cen?.[id])return d.cen[id];let b=[0,0],bs=-1;let mx=0,my=0,c=0;for(let i=0;i<g.length;i++)if(g[i]===t){mx+=i%W;my+=i/W|0;c++}if(!c)throw Error('baleiro '+id);mx/=c;my/=c;
    for(let y=2;y<H;y+=2)for(let x=2;x<W;x+=2){if(g[y*W+x]!==t)continue;let r=0;for(;r<34;r+=2){let ok=true;for(let a=0;a<12&&ok;a++){const X=Math.round(x+Math.cos(a*Math.PI/6)*r*1.15),Y=Math.round(y+Math.sin(a*Math.PI/6)*r);if(X<0||Y<0||X>=W||Y>=H||g[Y*W+X]!==t)ok=false}if(!ok)break}const s=r-Math.hypot(x-mx,y-my)*.12;if(s>bs){bs=s;b=[x,y]}}return b});
  const A=ids.map(()=>new Set());[...land,...d.sea.split(' ').filter(Boolean)].forEach(e=>{const[a,b]=e.split('-').map(k=>I[k]);if(a==null||b==null)throw Error(e);A[a].add(b);A[b].add(a)});
  // cartas: 8 rutas de 6 territorios seguidos, repartidas polo mapa
  const r=rng(5),use=ids.map(()=>0),obj={},dist=s=>{const D=ids.map(()=>99);D[s]=0;const q=[s];for(const a of q)for(const b of A[a])if(D[b]==99){D[b]=D[a]+1;q.push(b)}return D};if(dist(0).includes(99))throw Error('illado '+ids[dist(0).indexOf(99)]);
  for(let c=0;c<8;c++){let best=null,bs=1e9;for(let q=0;q<4000;q++){const p=[Math.floor(r()*ids.length)];while(p.length<6){const n=[...A[p.at(-1)]].filter(u=>!p.includes(u));if(!n.length)break;p.push(n[Math.floor(r()*n.length)])}if(p.length<6)continue;const s=p.reduce((a,t)=>a+use[t]**2*3+use[t],0)-dist(p[0])[p[5]]*2+Math.abs(p.reduce((a,t)=>a+A[t].size,0)-6*A.reduce((a,x)=>a+x.size,0)/ids.length)*.8;const k=ids[p[0]]+'-'+ids[p[5]];if(s<bs&&!obj[k]&&!obj[ids[p[5]]+'-'+ids[p[0]]]){bs=s;best=p}}best.forEach(t=>use[t]++);obj[ids[best[0]]+'-'+ids[best[5]]]=best.map(t=>ids[t]).join(' ')}
  let rle='',p=0;while(p<g.length){let n=1;while(g[p+n]===g[p])n++;rle+=(g[p]==-1?'.':g[p]==-2?'_':String.fromCharCode(g[p]<26?97+g[p]:65+g[p]-26))+(n>1?n:'');p+=n}
  const out={era:d.era,ids,reg:d.reg.map(([k,v,t])=>({k,v,t})),sea:d.sea,land:land.join(' '),obj,starts:SA[name]||ids.join(' '),...(d.wrap?{wrap:d.wrap}:{}),W,H,cen,rle};
  const all=d.reg.flatMap(x=>x[2].split(' '));if(all.length!==ids.length||new Set(all).size!==ids.length)throw Error('zonas '+ids.filter(k=>!all.includes(k)));
  fs.writeFileSync(R+'/src/mapas/'+name+'.json',JSON.stringify(out));
  const a=ids.map((k,i)=>k+':'+A[i].size+'/'+g.filter(v=>v===i).length);console.log(name,ids.length,'rle',rle.length,'febles',weak.join(' '));console.log(a.join(' '));
  fs.writeFileSync(name+'.ppm',Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),Buffer.from(g.flatMap((v,i)=>{const c=cen.some(c=>Math.abs(c[0]-i%W)<4&&Math.abs(c[1]-(i/W|0))<4);return c?[0,0,0]:v==-1?[30,70,100]:v==-2?[70,80,80]:[80+v*67%170,80+v*113%170,80+v*41%170]}))]))}

const WA=n=>{const w=JSON.parse(fs.readFileSync(`node_modules/world-atlas/countries-${n}.json`));return topo.feature(w,w.objects.countries).features};
const M={
galicia(){
  const s=fs.readFileSync(R+'/tools/comarcas.txt','utf8');const{COMARCAS,NOM2COM,COD2COM,chaveNome}=eval('(()=>{'+s+';return{COMARCAS,NOM2COM,COD2COM,chaveNome}})()');
  const J={fer:'Ferrol,Eume,Ortegal',mar:'A Coruña,Betanzos',ber:'Bergantiños',fis:'Terra de Soneira,Fisterra,Xallas,A Barcala',bar:'Barbanza,Noia,Muros',ord:'Ordes',com:'Santiago,O Sar',arz:'Arzúa,Terra de Melide',
  mrn:'A Mariña Occidental,A Mariña Central,A Mariña Oriental',cha:'A Terra Chá',lug:'Lugo',fon:'A Fonsagrada,Meira',anc:'Os Ancares',sar:'Sarria',cou:'Quiroga',lem:'Terra de Lemos',ull:'A Ulloa,Chantada',
  sal:'O Salnés,Caldas',pon:'Pontevedra,O Morrazo',dez:'Deza,Tabeirós-Terra de Montes',vig:'Vigo',min:'O Baixo Miño,O Condado,A Paradanta',rib:'O Ribeiro,O Carballiño',our:'Ourense,Allariz-Maceda',lim:'A Limia,Baixa Limia,Terra de Celanova',ver:'Verín',val:'Valdeorras',tri:'Terra de Trives,Terra de Caldelas,Viana'};
  const by={};for(const k in J)J[k].split(',').forEach(c=>by[c]=k);
  const e=JSON.parse(fs.readFileSync('node_modules/es-atlas/es/municipalities.json')),fc=topo.feature(e,e.objects.municipalities).features;
  const P=polys(fc.filter(f=>/^(15|27|32|36)/.test(f.id)),f=>{const c=COD2COM[f.id]||NOM2COM[chaveNome(f.properties.name)];if(!by[c])throw Error(f.properties.name+' '+c);return by[c]});
  const Q=polys(WA('10m').filter(f=>/^(Spain|Portugal)$/.test(f.properties.name)),()=>'_');
  const W=432,H=488,x0=-9.42,y0=43.86,k=W/2.82,ky=k/Math.cos(42.8*Math.PI/180);
  make('galicia',{W,H,era:'antiga',ids:Object.keys(J),edge:12,at:(x,y)=>{const lo=x0+x/k,la=y0-y/ky;return hit(P,lo,la)||(lo>-7.95-(la<42.2?1:0)&&!(la>42.4&&lo<-7.2)?hit(Q,lo,la):null)},
   sea:'bar-sal fis-bar fer-mrn vig-bar mar-mrn'.replace('fis-bar ','').replace('fer-mrn ',''),
   reg:[['costa',3,'fer mar ber fis'],['centro',3,'ord com arz bar'],['norte',3,'mrn cha lug fon'],['serra',4,'anc sar cou lem ull'],['rias',3,'sal pon dez vig min'],['sur',4,'rib our lim ver val tri']]})},
mare(){
  const G={bri:['United Kingdom','Ireland','Isle of Man'],gal:['France','Belgium','Luxembourg'],ger:['Germany','Netherlands','Denmark','Czechia'],his:['Spain','Portugal','Andorra'],ita:['Italy','San Marino','Vatican'],rae:['Switzerland','Austria','Liechtenstein','Slovenia'],
   ill:['Croatia','Bosnia and Herz.','Montenegro','Albania'],pan:['Hungary','Slovakia','Serbia','Kosovo'],dac:['Romania','Moldova'],thr:['Bulgaria'],gra:['Greece','Macedonia'],sar:['Poland','Lithuania','Belarus','Latvia','Estonia','Russia'],scy:['Ukraine'],asi:['Turkey'],arm:['Georgia','Armenia','Azerbaijan'],
   syr:['Syria','Lebanon','Israel','Palestine','Jordan','Cyprus','N. Cyprus'],mes:['Iraq','Kuwait','Iran'],ara:['Saudi Arabia'],aeg:['Egypt'],cyr:['Libya'],afr:['Tunisia'],num:['Algeria'],mau:['Morocco']};
  const by={};for(const k in G)G[k].forEach(n=>by[n]=k);
  const all=WA('50m'),P=polys(all.filter(f=>by[f.properties.name]),f=>by[f.properties.name]),Q=polys(all.filter(f=>!by[f.properties.name]),()=>'_');
  const W=690,H=432,inv=(T,v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][1]||i==T.length-1){const[a,b]=[T[i-1],T[i]];return a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1])}};
  const LX=[[-11,0],[4,236],[30,540],[44.5,690]],LY=[[57.6,0],[47,104],[35,316],[26.8,432]];
  const wa=noise(3,.02),wb=noise(4,.02);
  const ids=['hib','bri','gal','aqu','gll','lus','tar','bae','ger','rae','ita','sic','srd','ill','pan','dac','thr','gra','cre','sar','scy','asi','cap','arm','syr','mes','ara','aeg','cyr','afr','num','mau'].filter(k=>!['hib','cre','srd','aqu'].includes(k));
  make('mare',{W,H,era:'antiga',ids,edge:7,min:30,at:(x,y)=>{const lo=inv(LX,x),la=inv(LY,y);let k=hit(P,lo,la);const l=lo+wa(x,y)*1.5,m=la+wb(x,y)*1.1;
    if(!k)return hit(Q,lo,la);
    if(k=='gal'&&lo>8.4&&la<43.2)return'sic';
    if(k=='his'){if(lo>1&&la<40.2)return'tar';return m>41.6&&l<-6||m<41.7&&l<-6.4&&m>37?(m>41.6?'gll':'lus'):m<38.7?'bae':'tar'}
    if(k=='ita')return lo<10&&la<41.4||la<38.4&&lo<15.75?'sic':m>45.9?'rae':'ita';
    if(k=='gra'&&la>40.9&&lo>24.3)return'thr';if(k=='asi')return lo<28.9&&la>40.4?'thr':l<33?'asi':l>40.5?'arm':'cap';
    if(k=='sar'&&lo<37&&la<46.3)return'scy';if(k=='sar'&&l>37&&m<47.2)return'arm';if(k=='sar'&&l<17&&lo>5)return'ger';if(k=='mes'&&lo>44&&la>38)return'arm';
    if(k=='cyr'&&l<14.5)return'afr';return k},
   sea:'bri-gal bri-gll bae-mau sic-ita sic-afr gra-asi sic-gra ill-ita cyr-gra aeg-asi thr-asi bri-ger tar-sic',
   reg:[['Occidens',3,'gll lus tar bae'],['Boreas',3,'bri gal ger rae'],['Italia',2,'ita sic ill'],['Danubius',5,'pan dac thr gra sar scy'],['Oriens',5,'asi cap arm syr mes ara'],['Africa',3,'aeg cyr afr num mau']]})},
marte(){
  const C={arc:[-160,44],ama:[-160,8],oly:[-128,22],alb:[-104,45],thr:[-105,2],tem:[-66,44],lun:[-66,18],mar:[-66,-10],sol:[-92,-28],sir:[-150,-32],aon:[-104,-58],bos:[-58,-36],aci:[-22,46],mrg:[-28,-6],noa:[-8,-42],arb:[14,26],mer:[8,-10],sab:[42,2],hel:[34,-48],syr:[68,16],uto:[98,44],tyr:[84,-14],hes:[112,-24],pro:[104,-58],isi:[104,12],ely:[142,22],phl:[164,48],cim:[146,-36]};
  const W=640,H=400,sx=W/372,sy=H/152,ids=Object.keys(C),wa=noise(11,.012,4),wb=noise(12,.012,4),el=noise(21,.011,4),X=k=>(C[k][0]+186)*sx,Y=k=>(74-C[k][1])*sy;
  const bas=[[-42,-54,30],[70,-42,44],[-38,24,30],[-140,-8,0],[128,-4,20],[-18,16,10]];
  make('marte',{W,H,era:'futura',ids,edge:10,min:60,wrap:'ama-ely',at:(x,y)=>{const u=x+wa(x,y)*26,v=y+wb(x,y)*26;
    const ex=(x-W/2)/(W/2-6),ey=(y-H/2)/(H/2-6);if(ex**4+ey**4+el(x,y)*.12>.93)return null;
    for(const[a,b,r]of bas){const d=Math.hypot(x-(a+186)*sx,(y-(74-b)*sy)*1.05);if(d<r+wa(x*2,y*2)*9)return null}
    let b=null,bd=1e9,b2=1e9;for(const k of ids){const d=Math.hypot(u-X(k),(v-Y(k))*1.12);if(d<bd){b2=bd;bd=d;b=k}else if(d<b2)b2=d}
    if(el(x+900,y)>.42&&b2-bd<34)return null;return b},
   sea:'ama-ely mrg-lun aon-noa hel-pro',
   reg:[['Tharsis',4,'oly alb thr lun mar'],['Borealis',2,'arc ama tem'],['Australis',4,'sol sir aon bos'],['Arabia',4,'aci mrg noa arb mer'],['Syrtis',5,'sab hel syr tyr isi uto'],['Elysium',4,'ely phl hes pro cim']]})},
inferno(){
  const F=[['selva','porta','ignavi','caronte'],['limbo','castello','poeti','saggi'],['minosse','bufera','lussuria','francesca'],['cerbero','gola','pluto','avarizia'],['stige','ira','flegias'],['dite','furie','medusa'],['minotauro','flegetonte','arpie'],['gerione','malebolge'],['cocito']];
  // pontes entre círculos: [fila, posición 0..1]
  const PO=[[0,.14],[0,.62],[0,.9],[1,.1],[1,.4],[1,.72],[2,.2],[2,.55],[2,.9],[3,.12],[3,.5],[3,.86],[4,.2],[4,.55],[4,.84],[5,.15],[5,.5],[5,.88],[6,.2],[6,.75],[7,.3],[7,.72]];
  const W=460,H=590,n1=noise(31,.03,3),n2=noise(32,.02,3),rh=62;
  const half=i=>218-i*18.5;
  make('inferno',{W,H,era:'antiga',ids:F.flat(),edge:8,min:40,at:(x,y)=>{const cx=W/2,bow=(1-((x-cx)/230)**2)*16,v=y-8-bow+n1(x,y)*4;let i=Math.floor(v/rh);if(i<0||i>8)return null;const f=v-i*rh,h=half(i)+n2(y,i*50)*7;
    if(f>rh-9){if(i<8&&PO.some(([r,p])=>r===i&&Math.abs(x-(cx-half(i+1)+p*2*half(i+1))+n1(y,x)*3)<9)){const h2=half(i+1);const p=(x-cx+h)/(2*h);return F[i][Math.max(0,Math.min(F[i].length-1,Math.floor(p*F[i].length+n1(y*1.3,i*99)*.16)))]}return null}
    if(Math.abs(x-cx)>h)return null;const L=F[i].length,p=(x-cx+h)/(2*h)*L+n1(y*1.3,i*99)*.16;return F[i][Math.max(0,Math.min(L-1,Math.floor(p)))]},
   sea:'',reg:[['Antinferno',3,'selva porta ignavi caronte'],['Limbo',4,'limbo castello poeti saggi'],['Incontin.',6,'minosse bufera lussuria francesca cerbero gola pluto avarizia'],['Dite',5,'stige ira flegias dite furie medusa'],['Malizia',4,'minotauro flegetonte arpie gerione malebolge cocito']]})}};
for(const k in M)if(!ONLY||ONLY.split(',').includes(k))M[k]();
