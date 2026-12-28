/* Xera os mapas de Galicia, Mediterráneo, Marte e Inferno en src/mapas/.
   Uso (nunha carpeta con `npm i world-atlas es-atlas us-atlas topojson-client simplex-noise@4` e ne_10m_bathymetry_K_200.geojson, de github.com/nvkelso/natural-earth-vector): node mapas.cjs <repo> [mapa] */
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
  for(let v=0;v<(d.pasadas||1);v++){const seen=new Uint8Array(W*H);for(let i=0;i<g.length;i++)if(!seen[i]){const q=[i],t=g[i];seen[i]=1;for(const j of q)for(const e of[1,-1,W,-W]){const k=j+e;if(k<0||k>=g.length||Math.abs(k%W-j%W)>1)continue;if(g[k]===t&&!seen[k]){seen[k]=1;q.push(k)}}
    if(q.length<(t==-1?40:t==-2?60:d.min||24)){const c={};for(const j of q)for(const e of[1,-1,W,-W]){const v=g[j+e];if(v!==undefined&&v!==t)c[v]=(c[v]||0)+1}const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(b)for(const j of q)g[j]=+b[0]}}}
  const adj={};for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(const[a,b]of[[1,0],[0,1]]){if(x+a>=W||y+b>=H)continue;const p=g[y*W+x],q=g[(y+b)*W+x+a];if(p>=0&&q>=0&&p!==q){const k=[p,q].sort((m,n)=>m-n).join();adj[k]=(adj[k]||0)+1}}
  const land=Object.entries(adj).filter(([,v])=>v>=(d.edge||9)).map(([k])=>k.split(',').map(i=>ids[i]).join('-'));
  const weak=Object.entries(adj).filter(([,v])=>v<(d.edge||9)).map(([k,v])=>k.split(',').map(i=>ids[i]).join('-')+':'+v);
  // centro: o punto máis metido na terra, contando que a ficha é máis ancha que alta
  const cen=ids.map((id,t)=>{if(d.cen?.[id])return d.cen[id];let b=[0,0],bs=-1;let mx=0,my=0,c=0;for(let i=0;i<g.length;i++)if(g[i]===t){mx+=i%W;my+=i/W|0;c++}if(!c)throw Error('baleiro '+id);mx/=c;my/=c;
    for(let y=2;y<H;y+=2)for(let x=2;x<W;x+=2){if(g[y*W+x]!==t)continue;let r=0;for(;r<34;r+=2){let ok=true;for(let a=0;a<12&&ok;a++){const X=Math.round(x+Math.cos(a*Math.PI/6)*r*1.15),Y=Math.round(y+Math.sin(a*Math.PI/6)*r);if(X<0||Y<0||X>=W||Y>=H||g[Y*W+X]!==t)ok=false}if(!ok)break}const s=r-Math.hypot(x-mx,y-my)*.12;if(s>bs){bs=s;b=[x,y]}}return b});
  d.sea=d.sea.split(' ').filter(e=>e&&!land.includes(e)&&!land.includes(e.split('-').reverse().join('-'))).join(' ');
  const A=ids.map(()=>new Set());[...land,...d.sea.split(' ').filter(Boolean)].forEach(e=>{const[a,b]=e.split('-').map(k=>I[k]);if(a==null||b==null)throw Error(e);A[a].add(b);A[b].add(a)});
  fs.writeFileSync(name+'.ppm',Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),Buffer.from(g.flatMap((v,i)=>{const c=cen.some(c=>Math.abs(c[0]-i%W)<4&&Math.abs(c[1]-(i/W|0))<4);return c?[0,0,0]:v==-1?[30,70,100]:v==-2?[70,80,80]:[80+v*67%170,80+v*113%170,80+v*41%170]}))]));
  // cartas: 8 rutas de 6 territorios seguidos, repartidas polo mapa
  const r=rng(5),use=ids.map(()=>0),obj={},dist=s=>{const D=ids.map(()=>99);D[s]=0;const q=[s];for(const a of q)for(const b of A[a])if(D[b]==99){D[b]=D[a]+1;q.push(b)}return D};if(dist(0).includes(99)){console.log('ILLADOS',name,ids.filter((_,i)=>dist(0)[i]==99).join(' '));return}
  for(let c=0;c<8;c++){let best=null,bs=1e9;for(let q=0;q<4000;q++){const p=[Math.floor(r()*ids.length)];while(p.length<6){const n=[...A[p.at(-1)]].filter(u=>!p.includes(u));if(!n.length)break;p.push(n[Math.floor(r()*n.length)])}if(p.length<6)continue;const s=p.reduce((a,t)=>a+use[t]**2*3+use[t],0)-dist(p[0])[p[5]]*2+Math.abs(p.reduce((a,t)=>a+A[t].size,0)-6*A.reduce((a,x)=>a+x.size,0)/ids.length)*.8;const k=ids[p[0]]+'-'+ids[p[5]];if(s<bs&&!obj[k]&&!obj[ids[p[5]]+'-'+ids[p[0]]]){bs=s;best=p}}best.forEach(t=>use[t]++);obj[ids[best[0]]+'-'+ids[best[5]]]=best.map(t=>ids[t]).join(' ')}
  let rle='',p=0;while(p<g.length){let n=1;while(g[p+n]===g[p])n++;rle+=(g[p]==-1?'.':g[p]==-2?'_':String.fromCharCode(g[p]<26?97+g[p]:65+g[p]-26))+(n>1?n:'');p+=n}
  const out={era:d.era,ids,reg:d.reg.map(([k,v,t])=>({k,v,t})),sea:d.sea,land:land.join(' '),obj,starts:SA[name]||ids.join(' '),...(d.wrap?{wrap:d.wrap}:{}),W,H,cen,...(d.det?{det:d.det,eyes:d.eyes}:{}),rle};
  const all=d.reg.flatMap(x=>x[2].split(' '));if(all.length!==ids.length||new Set(all).size!==ids.length)throw Error('zonas '+ids.filter(k=>!all.includes(k)));
  fs.writeFileSync(R+'/src/mapas/'+name+'.json',JSON.stringify(out));
  const a=ids.map((k,i)=>k+':'+A[i].size+'/'+g.filter(v=>v===i).length);console.log(name,ids.length,'rle',rle.length,'febles',weak.join(' '));console.log(a.join(' '));
}

/* Mapas de fantasía: cada territorio é unha mancha [x,y,radio,grupo,estiramento]; os do mesmo grupo tócanse, os outros quedan separados por mar */
function blobs(name,d){const{W,H,C}=d,ids=Object.keys(C),sd=d.seed,wa=noise(sd,.022,3),wb=noise(sd+1,.022,3),n=noise(sd+2,.035,3),k=d.warp||12,gap=d.gap||10;
  make(name,{edge:7,min:70,...d,ids,at:(x,y)=>{if(Math.min(x,y,W-x,H-y)<4+n(x,y)*3)return null;if(d.hole?.(x+wa(x,y)*k,y+wb(x,y)*k,n(x,y)))return d.inhole?.(x,y,n(x,y))||null;const u=x+wa(x,y)*k,v=y+wb(x,y)*k;let b=null,bd=9;const D={};for(const i of ids){const[a,c,r,,e=1]=C[i],q=Math.hypot((u-a)/e,v-c)/r;D[i]=q;if(q<bd){bd=q;b=i}}
    if(bd+n(x,y)*.22>1.08)return null;const g=C[b][3];for(const i of ids)if(i!==b&&C[i][3]!==g){if((D[i]-1)*C[i][2]-(bd-1)*C[b][2]<gap)return null}return b}})}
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
hiboria(){
  const P={van:[20,8],asg:[37,8],hip:[55,10],cim:[27,20],fro:[43,20],bri:[58,22],stp:[73,10],pic:[9,29],bos:[18,35],gun:[29,29],aqu:[30,38],nem:[43,31],cor:[54,33],zam:[66,31],zin:[18,48],poi:[30,47],arg:[29,56],ofi:[42,41],kot:[51,46],jau:[63,42],jor:[58,55],tur:[73,49],hir:[94,28],jit:[95,48],she:[43,56],zua:[67,61],sti:[46,67],jem:[34,68],lux:[57,68],kus:[36,78],dar:[48,79],kes:[59,79],pun:[71,76],zem:[64,90],atl:[43,91],ira:[79,63],afg:[88,58],ven:[92,71],kos:[85,82],agr:[72,38]};
  const W=700,H=600,C={};for(const k in P)C[k]=[P[k][0]*6.8+10,P[k][1]*5.9+14,k=='hir'||k=='stp'?66:52,1];C.bar=[46,372,24,2,1.3];
  const vx=572,vy=208;C.xap=[vx,vy+8,1,3];
  blobs('hiboria',{W,H,C,seed:61,era:'antiga',warp:13,hole:(u,v,n)=>((u-vx)/40)**2+((v-vy)/104)**2+n*.25<1,inhole:(x,y,n)=>Math.hypot((x-vx)/1.1,y-vy-8)+n*6<19?'xap':null,
   sea:'bar-zin bar-arg bar-jem agr-xap xap-hir pic-van',
   reg:[['hnor',4,'van asg hip cim fro stp'],['hoes',5,'pic bos gun aqu poi zin bar'],['hcen',4,'nem cor zam bri ofi'],['hsur',4,'arg kot jau jor she zua'],['Estigia',2,'sti jem lux'],['Kush',4,'kus dar kes pun zem atl'],['heste',6,'tur agr xap hir jit ira afg ven kos']]})},
sono(){
  const P={bos:[20,25],nir:[13,34],ult:[27,35],kla:[10,45],hat:[21,45],ska:[33,46],mna:[13,57],sar:[24,57],dyl:[34,58],
   kad:[34,8,2],len:[47,9,2],ink:[60,10,2],srk:[52,20,2],
   thr:[62,36,3],kle:[73,33,3],hla:[63,48,3],cel:[76,46,3],oot:[88,42,3],ara:[84,55,3],
   tal:[8,74,4],son:[17,82,5],ori:[45,72,6],ngr:[56,70,6],par:[72,69,7],
   lua:[88,9,8],cra:[93,21,8],
   pno:[36,91,9],zin:[49,91,9],cri:[62,90,9]};
  const W=640,H=600,C={};for(const k in P){const[x,y,g=1]=P[k];C[k]=[x*6.1+16,y*5.8+14,g==4||g==5||g==7?31:g==8?35:41,g]}C.ser=[474,352,20,10,1.4];C.ara[2]=34;
  blobs('sono',{W,H,C,seed:71,era:'antiga',warp:14,gap:12,sea:'kla-tal tal-son son-sar dyl-ori ngr-par par-ara hla-ngr cel-ser ser-par ska-thr bos-kad srk-thr ink-lua lua-kle cra-oot dyl-pno zin-ori cri-par srk-ult'.replace('lua-kle ',''),
   reg:[['skai',5,'bos nir ult kla hat ska mna sar dyl'],['kadath',3,'kad len ink srk'],['ooth',4,'thr kle hla cel oot ara ser'],['mares',3,'tal son ori ngr par'],['lua',2,'lua cra'],['abismo',3,'pno zin cri']]})},
gulliver(){
  const P={lil:[14,12,1,30],mil:[24,14,1,30],bel:[18,22,1,30],ble:[37,10,2,30],ovo:[44,18,2,30],
   bro:[72,10,3,54],lor:[84,18,3,54],fla:[90,34,3,50],tri:[72,26,3,50],vol:[60,18,3,40],
   lap:[39,42,4,27],ima:[48,42,4,27],
   lag:[14,44,5,42],mun:[24,52,5,42],mal:[13,59,5,42],lin:[25,65,5,38],
   lug:[56,58,6,38],tra:[66,56,6,38],clu:[61,67,6,36],glb:[42,64,7,30],
   hou:[78,72,8,44],ave:[90,68,8,42],yah:[84,84,8,44],ped:[70,84,8,38],
   red:[14,86,9,38],men:[28,87,9,36],hol:[48,87,10,40]};
  const W=640,H=580,C={};for(const k in P){const[x,y,g,r]=P[k];C[k]=[x*6.1+14,y*5.6+16,r,g]}
  blobs('gulliver',{W,H,C,seed:83,era:'antiga',warp:12,gap:11,sea:'mil-ble bel-lag ovo-vol lap-lag ima-tra lap-ble fla-tra glb-lin glb-lug clu-hol hou-tra ave-fla ped-hol men-hol red-mal men-lin lap-glb',
   reg:[['Lilliput',2,'lil mil bel'],['Blefuscu',2,'ble ovo lap ima'],['gxig',4,'bro lor fla tri vol'],['Balnibarbi',3,'lag mun mal lin'],['Luggnagg',3,'lug tra clu glb'],['gcab',3,'hou ave yah ped'],['gcasa',2,'red men hol']]})},
panxea(){
  const P={ala:[28,8],lau:[24,18],gro:[42,12],apa:[33,27],cor:[14,26],bal:[55,17],sib:[69,8],ura:[68,20],kaz:[80,17],ava:[46,24],ibe:[43,34],mex:[23,36],
   sah:[44,45],ama:[29,48],ori:[17,47],ara:[57,46],con:[46,57],bra:[32,60],pat:[21,72],kar:[47,69],and:[17,60],mad:[58,58],ind:[66,64],ant:[52,82],ros:[36,80],aus:[72,77],zel:[62,90]};
  const W=600,H=620,C={};for(const k in P)C[k]=[P[k][0]*6+16,P[k][1]*6.2+16,53,1];C.chn=[540,196,30,2];C.chs=[528,268,30,3];C.cim=[460,268,26,4,1.4];
  blobs('panxea',{W,H,C,seed:97,era:'antiga',warp:15,gap:11,sea:'chn-kaz chn-chs chs-cim cim-ara cim-ura chs-ind',
   reg:[['Laurasia',5,'ala lau gro apa cor ava mex'],['paleste',4,'bal sib ura kaz ibe'],['Tetis',2,'chn chs cim'],['pgon',5,'sah ama ori ara con bra and mad'],['psur',5,'pat kar ind ant ros aus zel']]})},
/* Países por dentro. inv: escala por tramos; P: anacos con dono; Q: o resto do mundo, só decorado */
espana(){
  const e=JSON.parse(fs.readFileSync('node_modules/es-atlas/es/provinces.json')),K={'02':'alb','03':'ali','04':'alm','05':'avi','06':'bad','07':'bal','08':'bcn','09':'bur','10':'cac','11':'cad','12':'cas','13':'crl','14':'cor','15':'crn','16':'cue','17':'gir','18':'gra','19':'gua','20':'gip','21':'hue','22':'hca','23':'jae','24':'leo','25':'lle','26':'rio','27':'lug','28':'mad','29':'mal','30':'mur','31':'nav','32':'our','33':'ast','34':'pal','35':'lpa','36':'pon','37':'sal','38':'tfe','39':'can','40':'seg','41':'sev','42':'sor','43':'tar','44':'ter','45':'tol','46':'val','47':'vld','48':'biz','49':'zam','50':'zar','01':'ala'};
  const P=polys(topo.feature(e,e.objects.provinces).features.filter(f=>K[String(f.id)]),f=>K[String(f.id)]),Q=polys(WA('10m').filter(f=>/^(Portugal|France|Andorra|Morocco|Algeria)$/.test(f.properties.name)),()=>'_');
  const W=780,H=735,kx=52,ky=68.5,x0=-9.9,y0=44.25;
  make('espana',{W,H,era:'antiga',ids:Object.values(K).sort(),edge:7,min:40,at:(x,y)=>{if(x<250&&y>584){return y>590&&x<244?hit(P,-18.35+(x-6)/46,29.5-(y-594)/52):null} // as Canarias, nun recadro
     const lo=x0+x/kx,la=y0-y/ky;return hit(P,lo,la)||hit(Q,lo,la)},
   sea:'bal-bcn bal-val bal-ali lpa-tfe tfe-hue lpa-cad',
   reg:[['enor',4,'crn lug our pon ast can'],['evas',3,'biz gip ala nav rio'],['eara',5,'hca zar ter lle gir bcn tar'],['ecyl',6,'leo zam sal avi seg sor bur pal vld'],['ecen',5,'mad gua cue tol crl alb cac bad'],['elev',4,'cas val ali mur bal'],['eand',5,'hue sev cad cor mal gra jae alm'],['ecan',1,'lpa tfe']]})},
europa(){
  const G={isl:['Iceland'],irl:['Ireland'],gbr:['United Kingdom','Isle of Man'],por:['Portugal'],esp:['Spain','Andorra'],fra:['France','Monaco'],ben:['Belgium','Netherlands','Luxembourg'],ale:['Germany'],din:['Denmark'],nor:['Norway'],sue:['Sweden'],fin:['Finland','Åland'],est:['Estonia'],let:['Latvia'],lit:['Lithuania'],pol:['Poland'],che:['Czechia'],esv:['Slovakia'],aus:['Austria'],sui:['Switzerland','Liechtenstein'],ita:['Italy','San Marino','Vatican','Malta'],hun:['Hungary'],adr:['Croatia','Slovenia','Bosnia and Herz.'],bak:['Serbia','Kosovo','Montenegro','Macedonia','Albania'],gre:['Greece'],bul:['Bulgaria'],rum:['Romania'],mol:['Moldova'],ucr:['Ukraine'],bie:['Belarus'],rus:['Russia'],tur:['Turkey'],cau:['Georgia','Armenia','Azerbaijan'],chi:['Cyprus','N. Cyprus']};
  const by={};for(const k in G)G[k].forEach(n=>by[n]=k);const all=WA('50m').filter(f=>f.geometry),P=polys(all.filter(f=>by[f.properties.name]),f=>by[f.properties.name]).filter(q=>q.b[2]-q.b[0]<200||q.v!='rus'),Q=polys(all.filter(f=>!by[f.properties.name]),()=>'_');
  // Rusia cruza o meridiano 180: refaise coas lonxitudes seguidas
  for(const q of polys(all.filter(f=>f.properties.name=='Russia'),()=>'rus').filter(q=>q.b[2]-q.b[0]>=200)){const p=q.p.map(r=>r.map(([a,b])=>[a<0?a+360:a,b])),X=p[0].map(a=>a[0]),Y=p[0].map(a=>a[1]);P.push({v:'rus',p,b:[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]})}
  const W=780,H=680,inv=(T,v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][1]||i==T.length-1){const[a,b]=[T[i-1],T[i]];return a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1])}};
  const LX=[[-25,0],[-11,80],[30,600],[50,780]],LY=[[71.5,0],[60,140],[34.3,680]];
  make('europa',{W,H,era:'moderna',ids:Object.keys(G),edge:6,min:40,at:(x,y)=>{const lo=inv(LX,x),la=inv(LY,y);let k=hit(P,lo,la);if(k=='rus'&&lo>32.4&&lo<36.7&&la<46.3&&la>44.2)k='ucr';return k||hit(Q,lo,la)},
   sea:'isl-nor isl-gbr irl-gbr gbr-fra gbr-ben gbr-nor din-sue din-nor ita-gre ita-bak gre-tur fin-est sue-let chi-tur chi-gre esp-ita',
   reg:[['eunor',5,'isl nor sue fin din'],['eubal',2,'est let lit'],['euoes',4,'irl gbr fra ben'],['eusur',3,'por esp ita sui'],['eucen',5,'ale pol che esv aus hun'],['eubak',4,'adr bak gre bul rum'],['eules',5,'mol ucr bie rus'],['euasi',2,'tur cau chi']]})},
africa(){
  const G={mar:['Morocco'],shr:['W. Sahara'],alx:['Algeria'],tun:['Tunisia'],lib:['Libya'],exi:['Egypt'],mau:['Mauritania'],mal:['Mali'],nix:['Niger'],cha:['Chad'],sud:['Sudan'],ssd:['S. Sudan'],eri:['Eritrea','Djibouti'],eti:['Ethiopia'],som:['Somalia','Somaliland'],sen:['Senegal','Gambia','Guinea-Bissau'],gui:['Guinea','Sierra Leone','Liberia'],cdm:["Côte d'Ivoire"],bur:['Burkina Faso'],gha:['Ghana','Togo','Benin'],nga:['Nigeria'],cam:['Cameroon','Eq. Guinea'],rca:['Central African Rep.'],gab:['Gabon','Congo'],rdc:['Dem. Rep. Congo'],uga:['Uganda','Rwanda','Burundi'],ken:['Kenya'],tan:['Tanzania'],ang:['Angola'],zam:['Zambia'],moz:['Mozambique','Malawi'],zim:['Zimbabwe'],bot:['Botswana'],nam:['Namibia'],saf:['South Africa','Lesotho','eSwatini'],mad:['Madagascar']};
  const by={};for(const k in G)G[k].forEach(n=>by[n]=k);const all=WA('50m').filter(f=>f.geometry),P=polys(all.filter(f=>by[f.properties.name]),f=>by[f.properties.name]),Q=polys(all.filter(f=>!by[f.properties.name]&&!/^(Russia|Fiji)$/.test(f.properties.name)),()=>'_');
  const W=660,H=700,k=8.9,x0=-20,y0=39.6;
  make('africa',{W,H,era:'antiga',ids:Object.keys(G),edge:6,min:40,at:(x,y)=>{const lo=x0+x/k,la=y0-y/k/1.02;return hit(P,lo,la)||hit(Q,lo,la)},sea:'mad-moz mad-tan mad-saf',
   reg:[['afno',5,'mar shr alx tun lib exi'],['afsh',5,'mau mal nix cha sud'],['afoe',5,'sen gui cdm bur gha nga'],['afce',4,'cam rca gab rdc'],['afle',5,'ssd eri eti som ken uga tan'],['afsu',5,'ang zam moz zim bot nam saf mad']]})},
/* Hai 20 000 anos: o mar 120 m máis baixo (terra = o que hoxe está a menos de 200 m de fondo) e o xeo tapando o norte.
   O mapa vai de África a América cara ao leste, como a viaxe da xente, para que Beringia quede enteira */
glaciar(){
  const un=q=>{const p=q.p.map(r=>{let o=0;return r.map(([a,b],i)=>{if(i){const d=a-r[i-1][0];if(d>180)o-=360;else if(d<-180)o+=360}return[a+o,b]})}),X=p[0].map(a=>a[0]),Y=p[0].map(a=>a[1]);return{v:q.v,p,b:[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]}};
  const P=polys(WA('50m').filter(f=>f.geometry&&f.properties.name!='Antarctica'),()=>1).map(un),D=polys(JSON.parse(fs.readFileSync('ne_10m_bathymetry_K_200.geojson')).features,()=>1).map(q=>({...q,p:q.p.filter(r=>r.length>8||r==q.p[0])}));
  const S={ibe:[-3,42],dog:[1,51.5],dan:[19,46],est:[42,50],mag:[2,31],sah:[8,21],nil:[30,23],gui:[-6,10],con:[19,2],rif:[38,3],kal:[22,-24],ara:[46,25],zag:[59,34],ind:[78,20],alt:[80,52],sib:[104,62],kol:[146,65],gob:[103,43],chi:[113,29],amu:[131,49],nip:[136,36],sun:[104,2],bor:[116,2],pap:[139,-7],aus:[121,-24],mur:[146,-31],ber:[183,63],yuk:[208,65],oes:[241,41],pra:[259,37],apa:[277,35],mex:[259,21],ori:[294,5],and:[284,-10],ama:[307,-10],pam:[299,-31],pat:[290,-46]};
  const xeo=[[[205,84],[222,70],[219,62],[206,60.5],[206,57],[222,55],[232,50],[238,47.4],[248,48],[260,44.5],[266,42],[277,40],[288,41],[300,43],[312,47],[320,58],[345,60],[345,84]],[[-25,84],[-25,51.5],[-5,51.9],[1,53.2],[9,54],[15,52.2],[25,54],[34,58.5],[43,64],[56,68],[68,72],[92,76],[96,84]]].map(r=>({p:[r]}));
  const W=800,H=420,inv=(T,v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][1]||i==T.length-1){const[a,b]=[T[i-1],T[i]];return a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1])}},LX=[[-21,0],[60,232],[150,475],[185,555],[232,622],[329,800]],LY=[[79,0],[62,58],[-57,420]];
  const wa=noise(21,.02),wb=noise(22,.02),wi=noise(23,.03);
  make('glaciar',{W,H,era:'antiga',ids:Object.keys(S),edge:6,min:40,pasadas:3,at:(x,y)=>{if(y<5||x<4||x>W-4)return null;const lo=inv(LX,x),la=inv(LY,y),lw=lo>180?lo-360:lo;
    if(!hit(P,lo,la)&&!hit(P,lo-360,la)&&!hit(P,lo+360,la)&&hit(D,lw,la))return null;
    const l=lo+wa(x,y)*5,m=la+wb(x,y)*4;
    if(xeo.some(q=>inR(q.p[0],lo+wi(x,y)*2,la+wi(y,x)*1.6)))return'_';
    if(lo>42&&lo<52&&la<-10&&la>-27||lo>158&&la<-10&&lo<240||lo>195&&lo<206&&la<30||la>76)return null; // Madagascar, Zelandia e Hawai quedan fóra
    let b=null,bd=1e9;for(const k in S){const[a,c]=S[k],d=Math.hypot((l-a)*Math.cos((la+c)/2*Math.PI/180),m-c);if(d<bd){bd=d;b=k}}return b},
   sea:'ibe-mag nip-amu sun-pap bor-pap yuk-oes aus-bor',
   reg:[['gleu',4,'ibe dog dan est'],['glaf',5,'mag sah nil gui con rif kal'],['glas',5,'ara zag ind alt gob chi amu nip'],['glsu',4,'sun bor pap aus mur'],['glbe',3,'sib kol ber yuk'],['glna',3,'oes pra apa mex'],['glsa',4,'ori and ama pam pat']]})},
eeuu(){
  const G={wa:'Washington',or:'Oregon',ca:'California',nv:'Nevada',id:'Idaho',mt:'Montana',wy:'Wyoming',ut:'Utah',az:'Arizona',co:'Colorado',nm:'New Mexico',nd:'North Dakota',sd:'South Dakota',ne:'Nebraska',ks:'Kansas',ok:'Oklahoma',tx:'Texas',mn:'Minnesota',ia:'Iowa',mo:'Missouri',ar:'Arkansas',la:'Louisiana',wi:'Wisconsin',il:'Illinois',mi:'Michigan',in:'Indiana',oh:'Ohio',ky:'Kentucky',tn:'Tennessee',ms:'Mississippi',al:'Alabama',ga:'Georgia',fl:'Florida',sc:'South Carolina',nc:'North Carolina',va:'Virginia',wv:'West Virginia',pa:'Pennsylvania',ny:'New York',me:'Maine'};
  const by={};for(const k in G)by[G[k]]=k;['Vermont','New Hampshire','Massachusetts','Connecticut','Rhode Island'].forEach(n=>by[n]='nen');['New Jersey','Delaware','Maryland','District of Columbia'].forEach(n=>by[n]='del');
  const u=JSON.parse(fs.readFileSync('node_modules/us-atlas/states-10m.json')),P=polys(topo.feature(u,u.objects.states).features.filter(f=>by[f.properties.name]),f=>by[f.properties.name]),Q=polys(WA('50m').filter(f=>/^(Canada|Mexico|Cuba|Bahamas)$/.test(f.properties.name)),()=>'_');
  const W=860,H=520,inv=(T,v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][1]||i==T.length-1){const[a,b]=[T[i-1],T[i]];return a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1])}},LX=[[-126,0],[-92,430],[-66,860]],LY=[[50.2,0],[24.2,520]];
  make('eeuu',{W,H,era:'moderna',ids:[...Object.keys(G),'nen','del'],edge:7,min:40,at:(x,y)=>{const lo=inv(LX,x),la=inv(LY,y),k=hit(P,lo,la);return k||hit(Q,lo,la)},sea:'mi-wi',
   reg:[['uoes',4,'wa or ca nv id'],['umon',5,'mt wy ut az co nm'],['ucha',5,'nd sd ne ks ok tx'],['ulag',5,'mn ia mo wi il mi in oh'],['usur',6,'ar la ms al tn ky ga fl sc nc'],['uatl',4,'va wv pa ny me nen del']]})},
corpo(){
  // lámina de anatomía: silueta de carne ('_') e, dentro, cada órgano coa súa forma. As conexións son vasos sanguíneos.
  const W=700,H=940,Mx=x=>700-x;
  const cr=(P,cl=true,n=8)=>{const o=[],N=P.length;for(let i=0;i<(cl?N:N-1);i++){const g=k=>cl?P[(k+N)%N]:P[Math.max(0,Math.min(N-1,k))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3);o.push([f(0),f(1)])}}if(!cl)o.push(P[N-1]);return o};
  const flip=P=>P.map(([x,...r])=>[Mx(x),...r]);
  const poly=P=>{const R=cr(P);return(x,y)=>inR(R,x,y)},circ=L=>(x,y)=>L.some(([a,b,r])=>(x-a)**2+(y-b)**2<r*r);
  const cap=(L)=>(x,y)=>L.some(([a,b,r,c,d,q])=>{const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));return Math.hypot(x-a-(c-a)*t,y-b-(d-b)*t)<r+(q-r)*t}),any=(...f)=>(x,y)=>f.some(g=>g(x,y));
  const chain=(P,r,st)=>{const C=cr(P,false,16),o=[];let d=st;for(let i=1;i<C.length;i++){d+=Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]);if(d>=st){d=0;o.push([...C[i],r])}}return o};
  const cerD=[[318,26,17],[298,38,17],[284,56,16],[280,74,14],[300,64,24],[322,48,24],[330,72,17],[312,82,14],[296,82,13],[334,30,14]];
  const colon=chain([[276,600],[266,572],[264,540],[276,518],[310,514],[350,522],[392,514],[426,516],[438,540],[436,572],[424,596],[398,606],[378,622]],17,19);
  const brd=[[172,262,29,134,344,25],[132,340,25,98,432,18]],man=[[84,462,23,78,476,21],[72,482,8,50,520,7],[80,488,8,68,532,7],[90,488,8,86,532,7],[100,482,8,103,522,6],[100,458,8,122,486,6]];
  const cxd=[[282,692,43,258,768,31]],xed=[[256,790,29,250,812,26],[250,812,27,240,858,17]].map(l=>l.map((v,i)=>i==1||i==4?v-4:v)),ped=[[238,858,17,214,862,14],[196,850,9,190,862,8],[206,866,8,204,872,7],[218,868,7,217,873,6],[229,868,6,229,872,6],[239,868,6,240,871,5]].map(l=>l.map((v,i)=>i==1||i==4?v+2:v));
  const mir=L=>L.map(([a,b,r,c,d,q])=>[Mx(a),b,r,Mx(c),d,q]);
  const lungD=[[318,214],[332,234],[338,264],[334,300],[326,330],[318,352],[286,350],[252,360],[232,350],[230,310],[238,270],[256,236],[288,212]];
  const lungE=[[382,214],[368,234],[364,258],[372,274],[400,288],[414,312],[414,338],[424,354],[452,360],[470,350],[470,310],[462,270],[444,236],[412,212]];
  const O=[
   ['oll',any(circ([[318,112,20],[382,112,20]]),cap([[318,110,9,382,110,9]]))],
   ['boc',poly([[312,152],[330,143],[343,146],[350,149],[357,146],[370,143],[388,152],[372,166],[350,171],[328,166]])],
   ['ced',circ(cerD)],['cee',circ(flip(cerD))],
   ['gor',any(cap([[350,186,17,350,222,13],[350,222,12,350,250,11],[350,248,9,334,262,8],[350,248,9,366,262,8]]),poly([[326,184],[350,176],[374,184],[368,204],[350,210],[332,204]]))],
   ['cor',any(poly([[340,286],[356,276],[374,284],[394,290],[408,308],[406,332],[390,354],[372,364],[354,350],[338,326],[334,304]]),cap([[352,284,7,350,268,7],[372,286,8,378,272,6]]))],
   ['pud',poly(lungD)],['pui',poly(lungE)],
   ['fig',poly([[222,386],[252,372],[300,368],[346,374],[384,378],[372,392],[344,406],[312,428],[276,446],[238,446],[220,424]])],
   ['est',any(poly([[404,382],[424,370],[448,378],[460,402],[452,430],[428,450],[396,458],[368,452],[362,438],[380,430],[402,426],[412,410]]),cap([[398,368,7,408,388,9]]))],
   ['baz',poly([[476,384],[494,378],[506,396],[504,424],[490,444],[474,436],[470,414],[474,400]])],
   ['pan',any(poly([[284,462],[304,452],[326,458],[356,470],[396,472],[436,462],[462,460],[466,470],[440,482],[396,492],[350,492],[322,494],[300,498],[284,484]]))],
   ['rid',poly([[218,466],[238,458],[254,470],[252,486],[244,496],[252,508],[250,526],[232,534],[214,522],[207,494]])],
   ['rie',poly(flip([[218,466],[238,458],[254,470],[252,486],[244,496],[252,508],[250,526],[232,534],[214,522],[207,494]]))],
   ['del',circ([[304,552,20],[330,550,20],[356,552,20],[382,550,20],[402,556,17],[298,576,16],[318,580,20],[346,582,22],[374,578,20],[398,576,16],[334,560,20],[366,562,20]])],
   ['gro',circ(colon)],
   ['vex',poly([[318,622],[338,614],[358,622],[366,642],[354,662],[340,670],[326,662],[314,642]])],
   ['hod',poly([[222,232],[196,224],[166,232],[148,254],[152,276],[176,288],[204,284],[222,266]])],['hoi',poly(flip([[222,232],[196,224],[166,232],[148,254],[152,276],[176,288],[204,284],[222,266]]))],
   ['mad',cap(man)],['mai',cap(mir(man))],['brd',cap(brd)],['bri',cap(mir(brd))],
   ['ped',cap(ped)],['pei',cap(mir(ped))],['xed',cap(xed)],['xei',cap(mir(xed))],['cxd',cap(cxd)],['cxi',cap(mir(cxd))]];
  const fat=(L,k)=>L.map(([a,b,r,c,d,q])=>[a,b,r+k,c,d,q+k]),half=any(cap(fat([...brd,...man],8)),cap(fat([...cxd,...xed,...ped],8)));
  const torso=poly([[350,206],[300,212],[240,210],[180,214],[146,232],[150,280],[196,300],[206,350],[202,420],[196,490],[204,560],[222,620],[236,680],[300,712],[350,690],[400,712],[464,680],[478,620],[496,560],[504,490],[516,420],[508,350],[504,300],[550,280],[554,232],[520,214],[460,210],[400,212]]);
  const head=any((x,y)=>((x-350)/86)**2+((y-88)/84)**2<1,cap([[350,150,58,350,164,40],[350,170,38,350,230,46],[262,104,12,264,118,10],[438,104,12,436,118,10]]));
  const ids=O.map(o=>o[0]),pt=(...v)=>{const o=[];for(let i=0;i<v.length;i+=2)o.push([v[i],v[i+1]]);return cr(o,false,6).map(p=>p.map(Math.round))},m2=L=>[...L,...L.map(flip)];
  // liñas de dentro de cada órgano: [cor, grosor, puntos]
  const bf=[pt(290,46,300,40,312,46,322,40),pt(282,64,294,58,304,66,318,60,332,66),pt(288,80,300,74,312,80,326,76,336,84),pt(318,28,326,34,338,30),pt(300,52,306,58,316,54)],arm=[pt(180,262,170,290,152,322),pt(158,266,148,300,136,330),pt(124,356,112,390,102,424)],leg=[pt(292,690,284,720,268,752),pt(268,694,262,724,254,754)],shin=[pt(262,776,256,790,246,796),pt(250,806,246,826,240,846)],hn=[pt(74,474,82,480,94,474)];
  const det={ced:bf,cee:bf.map(flip),boc:[pt(314,153,334,156,350,158,366,156,386,153)],gor:[194,204,214,224,234].map(y=>pt(340,y,350,y+2,360,y)),
   pud:[pt(334,262,318,276,300,292,282,318),pt(318,276,300,270,284,256),pt(300,292,274,292,254,286),pt(238,300,262,310,290,330,320,334)],pui:[pt(366,262,388,268,412,284,430,312),pt(400,274,418,264,430,248),pt(412,284,436,288,452,298),pt(420,346,436,320,450,290,462,280)],
   cor:[pt(346,300,360,312,368,332,372,356),pt(360,312,380,310,398,318),pt(366,326,382,332,392,344)],fig:[pt(334,374,326,392,310,424),pt(236,392,262,384,300,380)],est:[pt(422,384,440,396,440,420,420,438,390,446),pt(414,390,428,402,426,420,408,434)],baz:[pt(480,400,488,410,482,426)],
   pan:[pt(296,476,326,472,360,482,400,482,444,472)],rid:[pt(248,482,236,484,226,476),pt(246,496,232,496,222,496),pt(248,510,236,510,228,518)],rie:[pt(452,482,464,484,474,476),pt(454,496,468,496,478,496),pt(452,510,464,510,472,518)],
   del:[pt(294,546,310,560,330,546,350,560,372,546,392,560,408,550),pt(292,568,312,578,330,566,350,580,370,568,390,580,406,570),pt(312,590,330,586,346,596,364,586,382,590)],
   gro:colon.map((c,i)=>{const n=colon[i+1];if(!n)return null;const x=(c[0]+n[0])/2,y=(c[1]+n[1])/2,l=Math.hypot(n[0]-c[0],n[1]-c[1]),u=-(n[1]-c[1])/l*9,v=(n[0]-c[0])/l*9;return[[Math.round(x-u),Math.round(y-v)],[Math.round(x+u),Math.round(y+v)]]}).filter(Boolean),
   vex:[pt(326,640,340,648,354,640)],hod:[pt(214,244,190,256,172,278),pt(196,236,172,250,160,268)],hoi:[pt(214,244,190,256,172,278),pt(196,236,172,250,160,268)].map(flip),brd:arm,bri:arm.map(flip),cxd:leg,cxi:leg.map(flip),xed:shin,xei:shin.map(flip),mad:hn,mai:hn.map(flip)};
  const n=noise(5,.06,2);
  make('corpo',{W,H,era:'antiga',ids,edge:4,min:40,det,eyes:[[318,112],[382,112]],cen:{oll:[350,110],boc:[350,158],gor:[350,214],cor:[370,322],pan:[352,480],gro:[266,556],del:[350,566],est:[434,420],pud:[284,310],pui:[444,312]},at:(x,y)=>{for(const[k,f]of O)if(f(x,y))return k;const e=n(x,y)*1.5;return torso(x+e,y)||head(x+e,y)||half(x+e,y)||half(Mx(x)+e,y)?'_':null},
   sea:'ced-cee ced-oll cee-oll oll-boc boc-gor gor-pud gor-pui gor-cor pud-cor pui-cor pud-hod pui-hoi hod-brd hoi-bri brd-mad bri-mai pud-fig cor-fig cor-est pui-est fig-est est-baz fig-pan est-pan fig-rid baz-rie pan-gro rid-gro rie-gro gro-del gro-vex del-vex rid-cxd rie-cxi vex-cxd vex-cxi cxd-xed cxi-xei xed-ped xei-pei',
   reg:[['ccab',3,'ced cee oll boc'],['cpei',3,'gor pud pui cor'],['cdix',5,'fig est baz pan gro del'],['cren',2,'rid rie vex'],['cbra',4,'hod hoi brd bri mad mai'],['cper',4,'cxd cxi xed xei ped pei']]})},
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
