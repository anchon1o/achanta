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
  // máis costa: as rías ábrense (o oeste vai ampliado) e as illas son territorios, debuxadas máis grandes do que son
  const J={fer:'Ferrol,Eume',ort:'Ortegal',mar:'A Coruña,Betanzos',ber:'Bergantiños',fis:'Terra de Soneira,Fisterra',mur:'Muros,Noia',bar:'Barbanza',ord:'Ordes,Xallas,A Barcala',com:'Santiago,O Sar',arz:'Arzúa,Terra de Melide',
  sal:'O Salnés,Caldas',pon:'Pontevedra',mor:'O Morrazo',vig:'Vigo',min:'O Baixo Miño,O Condado,A Paradanta',viv:'A Mariña Occidental,A Mariña Central',rbd:'A Mariña Oriental,Meira',cha:'A Terra Chá',lug:'Lugo,A Ulloa',anc:'A Fonsagrada,Os Ancares',cou:'Sarria,Quiroga',lem:'Terra de Lemos,Chantada',
  dez:'Deza,Tabeirós-Terra de Montes',our:'Ourense,Allariz-Maceda,O Ribeiro,O Carballiño',lim:'A Limia,Baixa Limia,Terra de Celanova,Verín',val:'Valdeorras,Terra de Trives,Terra de Caldelas,Viana'};
  const by={};for(const k in J)J[k].split(',').forEach(c=>by[c]=k);
  const e=JSON.parse(fs.readFileSync('node_modules/es-atlas/es/municipalities.json')),fc=topo.feature(e,e.objects.municipalities).features;
  const P=polys(fc.filter(f=>/^(15|27|32|36)/.test(f.id)),f=>{const c=COD2COM[f.id]||NOM2COM[chaveNome(f.properties.name)];if(!by[c])throw Error(f.properties.name+' '+c);return by[c]});
  const Q=polys(WA('10m').filter(f=>/^(Spain|Portugal)$/.test(f.properties.name)),()=>'_');
  const W=505,H=540,inv=(T,v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][1]||i==T.length-1){const[a,b]=[T[i-1],T[i]];return a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1])}};
  const LX=[[-9.75,0],[-9.3,80],[-8.4,248],[-6.65,505]],LY=[[43.98,0],[41.72,540]],IS={sis:[148,104,28,17],ons:[92,378,17,27],cie:[96,452,18,28]},n1=noise(8,.05);
  make('galicia',{W,H,era:'antiga',ids:[...Object.keys(J),...Object.keys(IS)],edge:12,min:60,at:(x,y)=>{for(const k in IS){const[a,b,r,q]=IS[k];if(((x-a)/r)**2+((y-b)/q)**2+n1(x,y)*.5<1)return k}
    const lo=inv(LX,x),la=inv(LY,y);return hit(P,lo,la)||(lo>-7.95-(la<42.2?1:0)&&!(la>42.4&&lo<-7.2)?hit(Q,lo,la):null)},
   sea:'sis-ber sis-fis sis-mar bar-sal ons-sal ons-mur ons-cie cie-vig cie-min ons-mor fer-mar mor-vig'.replace(' fer-mar',''),
   reg:[['costa',3,'sis ber fis mar'],['rias',5,'mur bar sal pon mor vig ons cie'.replace(' cie',' cie')],['norte',4,'fer ort viv rbd'],['centro',3,'ord com arz dez'],['serra',4,'cha lug anc cou lem'],['sur',2,'min our lim val']]})},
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
odisea(){
  // illas e anacos de costa: [x,y,radio,grupo]; os do mesmo grupo tócanse
  const C={had:[74,60,46,1],cim:[156,44,44,1],aqu:[62,144,44,1],eea:[176,150,36],ser:[258,72,30],les:[340,44,38],eol:[92,250,32],esc:[236,214,40,2],car:[210,296,42,2],pol:[284,306,42,2],tri:[232,378,36,2],oxi:[62,346,36],lot:[92,478,44],
   esq:[352,142,36],ita:[346,238,31],zac:[366,322,28],pil:[442,250,42,3],mic:[520,232,42,3],esp:[474,332,44,3],cic:[462,52,46,4],tro:[554,62,46,4],lem:[474,148,28],qui:[566,158,32],del:[584,318,30],cre:[352,424,40],far:[466,464,40,5],exi:[546,474,46,5],fen:[580,400,36,5]};
  const W=650,H=550,ids=Object.keys(C),wa=noise(41,.022,3),wb=noise(42,.022,3),n=noise(43,.035,3);
  make('odisea',{W,H,era:'antiga',ids,edge:9,min:90,at:(x,y)=>{const u=x-10+wa(x,y)*13,v=y-12+wb(x,y)*13;let b=null,bd=9;for(const k of ids){const[a,c,r,g]=C[k],d=Math.hypot(u-a,(v-c)*1.1)/r;if(d<bd){bd=d;b=k}}
     if(bd+n(x,y)*.3>1.12)return null;const g=C[b][3];for(const k of ids)if(k!==b&&!(g&&C[k][3]===g)){const[a,c,r]=C[k];if((Math.hypot(u-a,(v-c)*1.1)-r)-(Math.hypot(u-C[b][0],(v-C[b][1])*1.1)-C[b][2])<9)return null}return b},
   sea:'aqu-eol cim-eea cim-ser eea-esc ser-les ser-eea les-esq les-cic eol-car eol-oxi eol-esc oxi-lot lot-tri tri-cre esq-ita esq-esc ita-pil ita-zac zac-pil zac-pol zac-cre lem-cic lem-mic lem-esq qui-tro qui-mic del-mic del-esp del-fen cre-esp cre-far'.replace(' ser-eea',''),
   reg:[['Hades',3,'had cim aqu'],['oeste',5,'eea eol oxi lot ser les'],['sicilia',4,'esc car pol tri'],['itaca',4,'esq ita zac cre'],['grecia',3,'pil mic esp del'],['troia',3,'cic tro lem qui'],['exipto',3,'far exi fen']]})},
oz(){
  const W=580,H=620,F=[['mom','fla','ske','yoo','gug','loo'],['oog','her','cab','ama','mun','pip'],['yip','win','esm','esp','ojo','nim'],['ugu','thi','cam','rio','leo','cho'],['gli','bun','ute','por','mrt','jin']];
  const O={ev:[70,30],ix:[290,26],nol:[510,30],nom:[26,170],whe:[24,320],whi:[28,470],mo:[556,170],mer:[556,320],bob:[554,470],rin:[80,592],pin:[290,596],reg:[500,592]};
  const wa=noise(51,.02,3),wb=noise(52,.02,3),n=noise(53,.03,3),j=rng(9),P=[];F.forEach((r,y)=>r.forEach((k,x)=>P.push([k,122+x*67+(j()-.5)*22+(y%2?14:-14),128+y*91+(j()-.5)*22])));
  make('oz',{W,H,era:'antiga',ids:[...F.flat(),...Object.keys(O)],edge:11,min:80,at:(x,y)=>{const u=x+wa(x,y)*17,v=y+wb(x,y)*17,near=L=>{let b,d=1e9;for(const[k,a,c]of L){const e=Math.hypot(u-a,v-c);if(e<d){d=e;b=k}}return b};
     const m=Math.max(Math.abs(x-W/2)-(W/2-92),Math.abs(y-H/2)-(H/2-86))+n(x,y)*9; // dentro de Oz <0; deserto 0..30; terras de fóra >30
     if(m<0)return near(P);if(m<24)return null;const e=Math.min(x,y,W-x,H-y);if(e<5+n(x+500,y)*4)return null;
     const R=Object.entries(O).map(([k,[a,c]])=>[k,Math.hypot((u-a)/(a>100&&a<480?1.25:1),(v-c)/(c>100&&c<520?1.0:1))]).sort((a,b)=>a[1]-b[1]);
     const pair=[R[0][0],R[1][0]].sort().join('-');if(R[1][1]-R[0][1]<13&&['ev-nom','bob-reg','ix-nol','pin-rin','mer-mo'].includes(pair))return null;return R[0][0]},
   sea:'ix-ske ev-mom nol-loo whe-yip nom-oog whi-ugu mer-nim mo-pip bob-jin pin-ute rin-gli reg-mrt',
   reg:[['Gillikin',4,F[0].join(' ')],['Winkie',4,'oog her yip win ugu thi'],['Oz',5,'cab ama esm esp cam rio'],['Munchkin',4,'mun pip ojo nim leo cho'],['Quadling',4,F[4].join(' ')],['Ev',4,'ev ix nol nom whe whi'],['Mo',4,'mo mer bob rin pin reg']]})},
mundo42(){
  const G={gro:['Greenland'],mex:['Mexico'],car:['Guatemala','Belize','Honduras','El Salvador','Nicaragua','Costa Rica','Panama','Cuba','Jamaica','Haiti','Dominican Rep.','Puerto Rico','Bahamas'],
  ori:['Colombia','Venezuela','Ecuador','Guyana','Suriname'],and:['Peru','Bolivia'],pat:['Argentina','Chile','Uruguay','Falkland Is.'],pan:['Paraguay'],
  nor:['Norway','Sweden','Finland','Denmark'],bri:['United Kingdom','Ireland','Iceland'],fis:['Spain','Portugal'],gal:['France','Belgium','Netherlands','Luxembourg'],alp:['Germany','Switzerland','Austria','Italy','Czechia','Slovenia'],
  bal:['Poland','Slovakia','Hungary','Croatia','Bosnia and Herz.','Serbia','Montenegro','Kosovo','Albania','Macedonia','Greece','Bulgaria','Romania','Moldova'],vol:['Ukraine','Belarus','Estonia','Latvia','Lithuania'],
  atl:['Morocco','W. Sahara','Algeria','Tunisia'],nix:['Mauritania','Mali','Niger','Senegal','Gambia','Guinea-Bissau','Guinea','Sierra Leone','Liberia',"Côte d'Ivoire",'Ghana','Togo','Benin','Burkina Faso','Nigeria'],
  nil:['Libya','Egypt','Sudan','Chad'],cor:['S. Sudan','Ethiopia','Eritrea','Djibouti','Somalia','Somaliland','Kenya','Uganda'],con:['Cameroon','Central African Rep.','Gabon','Congo','Dem. Rep. Congo','Eq. Guinea','Rwanda','Burundi','Tanzania','Angola'],
  kal:['Zambia','Malawi','Mozambique','Zimbabwe','Botswana','Namibia','South Africa','Lesotho','eSwatini'],mad:['Madagascar'],
  est:['Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan'],ana:['Turkey','Syria','Lebanon','Israel','Palestine','Iraq','Georgia','Armenia','Azerbaijan','Cyprus','N. Cyprus'],ara:['Saudi Arabia','Yemen','Oman','United Arab Emirates','Qatar','Kuwait','Jordan'],
  zag:['Iran','Afghanistan','Pakistan'],gan:['India','Nepal','Bhutan','Bangladesh','Sri Lanka'],gob:['Mongolia'],yan:['Taiwan'],fuj:['Japan','South Korea','North Korea'],mek:['Vietnam','Laos','Cambodia','Thailand','Myanmar'],bor:['Indonesia','Malaysia','Philippines','Brunei','Timor-Leste'],coa:['Papua New Guinea','New Zealand']};
  const ids=['yuk','lab','gro','roc','pra','apa','mex','car','ori','and','ama','pan','pat','nor','bri','fis','gal','alp','bal','vol','atl','nix','nil','cor','con','kal','mad','ob','tai','ber','est','ana','ara','zag','gan','gob','yan','fuj','mek','bor','out','coa'],by={};for(const k in G)G[k].forEach(n=>by[n]=k);
  const fc=WA('50m');for(const f of fc){const g=f.geometry;if(!g)continue;for(const p of g.type=='Polygon'?[g.coordinates]:g.coordinates)for(const r of p)for(let i=1;i<r.length;i++){const d=r[i][0]-r[i-1][0];if(d>180)r[i]=[r[i][0]-360,r[i][1]];else if(d<-180)r[i]=[r[i][0]+360,r[i][1]]}}
  const P=polys(fc,f=>f.properties.name),W=900,H=470,inv=(T,v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][1]||i==T.length-1){const[a,b]=[T[i-1],T[i]];return a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1])}};
  const LX=[[-190,-14],[-172,8],[-130,92],[-100,160],[-65,238],[-35,300],[-12,326],[14,462],[40,570],[60,618],[100,712],[155,832],[190,892],[200,908]],LY=[[84,2],[70,40],[60,82],[48,148],[35,210],[10,296],[-10,348],[-35,412],[-56,460],[-75,560]];
  make('mundo42',{W,H,era:'antiga',ids,edge:4,min:22,wrap:'yuk-ber',at:(x,y)=>{const lo0=inv(LX,x),la=inv(LY,y),wb=2.6*Math.sin(la*.55)+1.3*Math.sin(la*1.7+1)+.35*Math.sin(la*4.1),lb=1.6*Math.sin(lo0*.4)+.8*Math.sin(lo0*1.3);let n=null;for(const o of[0,360,-360]){n=hit(P,lo0+o,la);if(n)break}if(!n||n=='Antarctica')return null;
     const lo=lo0+wb,l2=la+lb;if(n=='Canada')return lo<-104?'yuk':'lab';if(n=='United States of America')return la>50?(x<450?'yuk':null):la<24&&lo0<-150?null:lo<-104?'roc':lo<-88?'pra':'apa';
     if(n=='Russia')return lo0<0||x<200?(x>450?'ber':null):lo<56?'vol':lo<88?'ob':lo<124?'tai':'ber';if(n=='Brazil')return l2<-11?'pan':'ama';if(n=='China')return l2>37||lo<96&&l2>36?'gob':'yan';if(n=='Australia')return lo<136?'out':'coa';if(n=='France'&&lo0<-40)return'ori';if(n=='Indonesia'&&lo0>131)return'coa';return by[n]||null},
   sea:'yuk-ber lab-gro gro-bri bri-nor bri-gal mex-car ama-nix fis-atl alp-atl nil-ana cor-ara kal-mad cor-mad mek-bor bor-out fuj-ber fuj-yan mad-out gan-bor bor-coa car-ori'.replace(' mex-car','').replace(' nil-ana',''),
   reg:[['na',5,'yuk lab gro roc pra apa mex car'],['sa',3,'ori and ama pan pat'],['eu',5,'nor bri fis gal alp bal vol'],['af',4,'atl nix nil cor con kal mad'],['as',7,'ob tai ber est ana ara zag gan gob yan fuj'],['oc',2,'mek bor out coa']]})},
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
