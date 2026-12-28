/* XERADO por build.py a partir de src/motor.js: non editar aqui */
const MAPS={"mundo":{"era":"antiga","ids":["ala","can","gro","oes","les","mex","and","bra","pat","nor","atl","med","est","mag","nil","con","sud","sib","kam","cen","ori","ind","chi","xap","ins","auo","aue"],"reg":[{"k":"na","v":4,"t":"ala can gro oes les mex"},{"k":"sa","v":2,"t":"and bra pat"},{"k":"eu","v":3,"t":"nor atl med est"},{"k":"af","v":2,"t":"mag nil con sud"},{"k":"as","v":5,"t":"sib kam cen ori ind chi xap"},{"k":"oc","v":2,"t":"ins auo aue"}],"sea":"ala-kam can-gro gro-nor mex-and bra-mag atl-mag med-nil ins-auo kam-xap sud-auo","land":"ala-can sib-kam est-sib nor-est sib-cen nor-atl nor-med atl-med kam-chi med-est est-cen sib-chi ala-oes can-oes can-les oes-les cen-chi est-ori med-ori chi-xap cen-ori cen-ind ind-chi oes-mex les-mex mag-nil nil-ori ori-ind ind-ins chi-ins nil-con mag-con and-bra con-sud bra-pat and-pat auo-aue","obj":{"cold":"ala can gro nor sib kam","pacific":"ala oes and kam xap aue","desert":"mag nil ori sud auo cen","rivers":"bra nil con est ind chi","atlantic":"can les mex bra atl mag","peaks":"oes les and nor med xap","indian":"con sud ori ind ins auo","silk":"med est ori cen ind chi"},"starts":"les bra atl sud chi auo sib","wrap":"ala-kam"},"mundo42":{"era":"antiga","ids":["yuk","lab","gro","roc","pra","apa","mex","car","ori","and","ama","pan","pat","nor","bri","fis","gal","alp","bal","vol","atl","nix","nil","cor","con","kal","mad","ob","tai","ber","est","ana","ara","zag","gan","gob","yan","fuj","mek","bor","out","coa"],"reg":[{"k":"na","v":5,"t":"yuk lab gro roc pra apa mex car"},{"k":"sa","v":3,"t":"ori and ama pan pat"},{"k":"eu","v":5,"t":"nor bri fis gal alp bal vol"},{"k":"af","v":4,"t":"atl nix nil cor con kal mad"},{"k":"as","v":7,"t":"ob tai ber est ana ara zag gan gob yan fuj"},{"k":"oc","v":2,"t":"mek bor out coa"}],"sea":"yuk-ber lab-gro gro-bri bri-nor bri-gal ama-nix fis-atl alp-atl cor-ara kal-mad cor-mad mek-bor bor-out fuj-ber fuj-yan mad-out gan-bor bor-coa car-ori","land":"vol-ob ob-tai tai-ber yuk-lab nor-vol ob-est nor-alp bal-vol alp-bal tai-gob gal-alp ber-gob vol-est tai-est lab-pra est-gob yuk-roc roc-pra lab-apa pra-apa vol-ana fis-gal gob-fuj bal-ana ana-zag gob-yan est-zag est-yan zag-yan gan-yan zag-gan ana-ara atl-nil roc-mex nil-ana pra-mex nil-ara yan-mek gan-mek atl-nix nix-nil mex-car nil-cor nil-con nix-con cor-con mek-bor ori-ama ori-and and-ama con-kal ama-pan and-pan out-coa and-pat pan-pat","obj":{"kal-yan":"kal mad out bor mek yan","gal-and":"gal fis atl nix ama and","ob-pra":"ob tai ber yuk roc pra","gro-ara":"gro bri nor vol ana ara","fuj-alp":"fuj gob est vol bal alp","ori-lab":"ori car mex pra apa lab","coa-con":"coa out mad cor nil con","ara-pat":"ara nil nix ama pan pat"},"starts":"ber mad zag roc apa coa car nil mek","wrap":"yuk-ber"},"galicia":{"era":"antiga","ids":["fer","ort","mar","ber","fis","mur","bar","ord","com","arz","sal","pon","mor","vig","min","viv","rbd","cha","lug","anc","cou","lem","dez","our","lim","val","sis","ons","cie"],"reg":[{"k":"costa","v":3,"t":"sis ber fis mar"},{"k":"rias","v":5,"t":"mur bar sal pon mor vig ons cie"},{"k":"norte","v":4,"t":"fer ort viv rbd"},{"k":"centro","v":3,"t":"ord com arz dez"},{"k":"serra","v":4,"t":"cha lug anc cou lem"},{"k":"sur","v":2,"t":"min our lim val"}],"sea":"sis-ber sis-fis sis-mar bar-sal ons-sal ons-mur ons-cie cie-vig cie-min ons-mor mor-vig","land":"ort-viv fer-ort viv-cha fer-cha viv-rbd fer-mar rbd-cha mar-ber rbd-anc mar-cha mar-ord ber-ord ber-fis cha-lug mar-arz arz-cha rbd-lug fis-ord arz-lug lug-anc ord-arz ord-com com-arz lug-cou anc-cou mur-ord arz-dez lug-dez mur-com com-dez lug-lem cou-lem mur-bar bar-com com-sal lem-dez sal-dez pon-dez sal-pon dez-our lem-our cou-val pon-our lem-val pon-mor our-val pon-vig vig-min min-our our-lim lim-val min-lim","obj":{"sis-cie":"sis mar ord mur ons cie","lim-viv":"lim val lem lug rbd viv","ort-sal":"ort fer cha arz dez sal","vig-cou":"vig mor pon our val cou","bar-sis":"bar com ord fis ber sis","min-anc":"min lim our lem lug anc","cie-arz":"cie ons mur bar com arz","ber-anc":"ber mar fer cha rbd anc"},"starts":"mur rbd cie fer mor arz sis cou our"},"mare":{"era":"antiga","ids":["bri","gal","gll","lus","tar","bae","ger","rae","ita","sic","ill","pan","dac","thr","gra","sar","scy","asi","cap","arm","syr","mes","ara","aeg","cyr","afr","num","mau"],"reg":[{"k":"Occidens","v":3,"t":"gll lus tar bae"},{"k":"Boreas","v":3,"t":"bri gal ger rae"},{"k":"Italia","v":2,"t":"ita sic ill"},{"k":"Danubius","v":5,"t":"pan dac thr gra sar scy"},{"k":"Oriens","v":5,"t":"asi cap arm syr mes ara"},{"k":"Africa","v":3,"t":"aeg cyr afr num mau"}],"sea":"bri-gal bri-gll bae-mau sic-ita sic-afr gra-asi sic-gra ill-ita cyr-gra aeg-asi thr-asi bri-ger tar-sic","land":"ger-sar sar-scy gal-ger pan-sar ger-pan ger-rae pan-scy rae-pan dac-scy pan-dac sar-arm gal-rae rae-ill ill-pan rae-ita gal-ita pan-thr dac-thr gll-tar gal-tar pan-gra thr-gra gll-lus ill-gra asi-cap lus-tar cap-arm tar-bae lus-bae arm-mes arm-syr syr-mes cap-syr afr-num num-mau cyr-afr syr-ara mes-ara aeg-cyr syr-aeg","obj":{"mau-ill":"mau bae tar gal ita ill","bri-ara":"bri ger sar arm syr ara","scy-num":"scy pan gra cyr afr num","mes-dac":"mes syr aeg asi thr dac","gll-rae":"gll lus tar sic ita rae","mes-sic":"mes arm cap asi gra sic","scy-lus":"scy sar ger bri gll lus","aeg-bae":"aeg cyr afr num mau bae"},"starts":"aeg scy gal arm thr mau lus afr ara"},"odisea":{"era":"antiga","ids":["had","cim","aqu","eea","ser","les","eol","esc","car","pol","tri","oxi","lot","esq","ita","zac","pil","mic","esp","cic","tro","lem","qui","del","cre","far","exi","fen"],"reg":[{"k":"Hades","v":3,"t":"had cim aqu"},{"k":"oeste","v":5,"t":"eea eol oxi lot ser les"},{"k":"sicilia","v":4,"t":"esc car pol tri"},{"k":"itaca","v":4,"t":"esq ita zac cre"},{"k":"grecia","v":3,"t":"pil mic esp del"},{"k":"troia","v":3,"t":"cic tro lem qui"},{"k":"exipto","v":3,"t":"far exi fen"}],"sea":"aqu-eol cim-eea cim-ser eea-esc ser-les les-esq les-cic eol-car eol-oxi eol-esc oxi-lot lot-tri tri-cre esq-ita esq-esc ita-pil ita-zac zac-pil zac-pol zac-cre lem-cic lem-mic lem-esq qui-tro qui-mic del-mic del-esp del-fen cre-esp cre-far","land":"had-cim cic-tro had-aqu pil-mic esc-car car-pol pil-esp car-tri exi-fen far-exi","obj":{"car-fen":"car tri cre far exi fen","had-ita":"had cim ser les esq ita","pol-tro":"pol zac pil mic qui tro","lot-cim":"lot oxi eol esc eea cim","cic-cre":"cic lem mic del esp cre","zac-had":"zac pol car eol aqu had","tro-eea":"tro cic lem esq esc eea","exi-ita":"exi fen del esp pil ita"},"starts":"del lot esc cic cre aqu pol qui cim"},"oz":{"era":"antiga","ids":["mom","fla","ske","yoo","gug","loo","oog","her","cab","ama","mun","pip","yip","win","esm","esp","ojo","nim","ugu","thi","cam","rio","leo","cho","gli","bun","ute","por","mrt","jin","ev","ix","nol","nom","whe","whi","mo","mer","bob","rin","pin","reg"],"reg":[{"k":"Gillikin","v":4,"t":"mom fla ske yoo gug loo"},{"k":"Winkie","v":4,"t":"oog her yip win ugu thi"},{"k":"Oz","v":5,"t":"cab ama esm esp cam rio"},{"k":"Munchkin","v":4,"t":"mun pip ojo nim leo cho"},{"k":"Quadling","v":4,"t":"gli bun ute por mrt jin"},{"k":"Ev","v":4,"t":"ev ix nol nom whe whi"},{"k":"Mo","v":4,"t":"mo mer bob rin pin reg"}],"sea":"ix-ske ev-mom nol-loo whe-yip nom-oog whi-ugu mer-nim mo-pip bob-jin pin-ute rin-gli reg-mrt","land":"ev-ix nol-mo ske-yoo mom-fla gug-loo yoo-gug fla-ske gug-ama yoo-ama loo-mun loo-pip gug-mun yoo-cab ske-cab ske-her fla-her mun-pip cab-ama mom-oog her-cab ama-mun fla-oog oog-her nom-whe pip-nim oog-yip cab-esp ama-esp mun-nim her-esm cab-esm oog-win her-win ama-ojo ojo-nim esp-ojo yip-win esm-esp win-esm win-thi esm-thi nim-cho win-ugu esp-cam ojo-leo yip-ugu esm-cam nim-leo esp-rio ojo-rio cam-rio rio-leo leo-cho thi-cam ugu-thi whe-whi mer-bob ugu-gli leo-jin cho-jin rio-mrt leo-mrt thi-bun thi-ute cam-por ugu-bun cam-ute bun-ute rio-por ute-por mrt-jin por-mrt gli-bun whi-rin pin-reg","obj":{"nol-her":"nol loo gug yoo ske her","whe-pin":"whe whi ugu thi ute pin","por-mo":"por mrt leo nim pip mo","yip-ix":"yip win oog mom ev ix","rin-esp":"rin gli bun thi cam esp","yoo-bob":"yoo ama mun nim mer bob","reg-ojo":"reg mrt jin cho leo ojo","cab-whe":"cab her fla oog nom whe"},"starts":"oog thi rio ix whe bob rin reg nol"},"marte":{"era":"futura","ids":["arc","ama","oly","alb","thr","tem","lun","mar","sol","sir","aon","bos","aci","mrg","noa","arb","mer","sab","hel","syr","uto","tyr","hes","pro","isi","ely","phl","cim"],"reg":[{"k":"Tharsis","v":4,"t":"oly alb thr lun mar"},{"k":"Borealis","v":2,"t":"arc ama tem"},{"k":"Australis","v":4,"t":"sol sir aon bos"},{"k":"Arabia","v":4,"t":"aci mrg noa arb mer"},{"k":"Syrtis","v":5,"t":"sab hel syr tyr isi uto"},{"k":"Elysium","v":4,"t":"ely phl hes pro cim"}],"sea":"ama-ely mrg-lun aon-noa hel-pro","land":"tem-aci aci-uto alb-tem uto-phl arc-alb aci-arb arb-uto syr-uto arb-syr ely-phl uto-ely arc-oly oly-alb alb-lun oly-lun tem-lun arc-ama ama-oly uto-isi isi-ely syr-isi oly-thr arb-sab sab-syr thr-lun lun-mrg arb-mer mer-sab mrg-arb mrg-mer lun-mar ama-thr mar-mrg thr-mar tyr-isi hes-isi hes-ely syr-tyr ely-cim sab-tyr tyr-hes ama-sir hes-cim thr-sir thr-sol sol-sir mar-sol mar-bos sol-bos mer-hel bos-mrg hel-tyr mrg-noa noa-mer noa-hel bos-noa hes-pro pro-cim sol-aon sir-aon aon-bos hel-pro","obj":{"alb-pro":"alb oly ama ely cim pro","aci-aon":"aci arb mer hel noa aon","phl-sab":"phl uto isi syr tyr sab","tem-bos":"tem lun thr mar sol bos","mrg-arc":"mrg bos aon sir ama arc","hes-tem":"hes tyr syr arb aci tem","cim-lun":"cim pro hel noa mrg lun","alb-sol":"alb arc oly thr mar sol"},"starts":"sab oly bos phl sir hel isi tem cim","wrap":"ama-ely"},"inferno":{"era":"antiga","ids":["selva","porta","ignavi","caronte","limbo","castello","poeti","saggi","minosse","bufera","lussuria","francesca","cerbero","gola","pluto","avarizia","stige","ira","flegias","dite","furie","medusa","minotauro","flegetonte","arpie","gerione","malebolge","cocito"],"reg":[{"k":"Antinferno","v":3,"t":"selva porta ignavi caronte"},{"k":"Limbo","v":4,"t":"limbo castello poeti saggi"},{"k":"Incontin.","v":6,"t":"minosse bufera lussuria francesca cerbero gola pluto avarizia"},{"k":"Dite","v":5,"t":"stige ira flegias dite furie medusa"},{"k":"Malizia","v":4,"t":"minotauro flegetonte arpie gerione malebolge cocito"}],"sea":"","land":"selva-porta ignavi-caronte porta-ignavi selva-limbo caronte-saggi limbo-castello ignavi-poeti poeti-saggi castello-poeti limbo-minosse castello-bufera poeti-lussuria minosse-bufera lussuria-francesca bufera-lussuria francesca-avarizia minosse-cerbero lussuria-pluto pluto-avarizia cerbero-gola gola-pluto cerbero-stige avarizia-flegias gola-ira pluto-ira stige-ira ira-flegias flegias-medusa stige-dite dite-furie ira-furie furie-medusa medusa-arpie furie-flegetonte dite-minotauro minotauro-flegetonte flegetonte-arpie arpie-malebolge minotauro-gerione gerione-malebolge malebolge-cocito gerione-cocito","obj":{"francesca-selva":"francesca lussuria poeti castello limbo selva","cerbero-arpie":"cerbero stige dite minotauro flegetonte arpie","avarizia-gerione":"avarizia flegias medusa arpie malebolge gerione","caronte-minosse":"caronte saggi poeti lussuria bufera minosse","francesca-furie":"francesca avarizia pluto gola ira furie","ignavi-cerbero":"ignavi porta selva limbo minosse cerbero","cocito-ira":"cocito gerione minotauro dite stige ira","medusa-cocito":"medusa furie flegetonte arpie malebolge cocito"},"starts":"limbo dite flegetonte saggi porta cerbero medusa pluto"}};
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
const GOALS={rapida:[0,0,16,14,12,10,9],total:[0,0,99,99,99,99,99]}, MAXD={rapida:10,total:30};
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
// Cartas de objetivo secreto: acabar un día con estos 6 territorios también gana
let OBJN=6;
const objHas=(s,p)=>OBJ[s.obj[p]].filter(t=>s.own[t]===p).length;
function deal(s){let best=null,bs=99; // reparto justo: cada quien empieza con 1 de sus 6, o lo más cerca posible
  for(let q=0;q<600&&bs;q++){s.obj=Object.keys(OBJ).sort(()=>Math.random()-.5).slice(0,s.np);const d=s.obj.reduce((a,_,p)=>a+Math.abs(objHas(s,p)-1)**2,0);if(d<bs){bs=d;best=s.obj}}s.obj=best}
function newGame(np=4,modo='rapida',ini='xuntos',mapa='mundo',era){useMap(mapa);if(!ERAS.includes(era))era=MP.era;
  const s={np,modo,map:MID,era,sp:Array(np).fill(0),goal:modo==='total'?99:goalOf(modo,np),days:MAXD[modo],out:Array(np).fill(0),done:Array(np).fill(0),life:Array(np).fill(LIVES),day:1,own:Array(NT).fill(-1),n:T.map(()=>1+rnd(2)),dig:Array(NT).fill(0),gen:[],caps:Array(np).fill(0)};
  const st=[...STARTS].sort(()=>Math.random()-.5),used=[];
  for(const t of st){if(used.length==np)break;if(used.every(u=>!ADJ[u].includes(t)))used.push(t)}
  for(const t of st)if(used.length<np&&!used.includes(t))used.push(t);
  used.forEach((t,p)=>{s.own[t]=p;s.n[t]=6;s.gen[p]=t});
  for(let k=0;k<2;k++)for(let p=0;p<np;p++){let c=NTs(s,p).flatMap(t=>ADJ[t]).filter(t=>s.own[t]<0);if(!c.length)c=T.map((_,i)=>i).filter(t=>s.own[t]<0);{const t=pick(c);s.own[t]=p;s.n[t]=3}}
  // reparto estilo clásico: todo el mapa se sortea, los mismos territorios y tropas para cada quien
  if(ini==='repartido'){s.own.fill(-1);const d=[...Array(NT).keys()].sort(()=>Math.random()-.5),k=Math.floor(NT/np),x=[0,0,14,11,9,8,7][np];d.forEach((t,i)=>{s.own[t]=i<k*np?i%np:-1;if(i<k*np)s.n[t]=1});
    for(let p=0;p<np;p++){const my=NTs(s,p).sort(()=>Math.random()-.5);for(let i=0;i<x;i++)s.n[my[i<4?0:i%my.length]]++;s.gen[p]=my[0]}}
  deal(s);return s}
const clone=s=>({...s,own:[...s.own],n:[...s.n],dig:[...s.dig],gen:[...s.gen],caps:[...s.caps],out:[...s.out],done:[...s.done],sp:[...(s.sp||Array(s.np).fill(0))],life:[...s.life]});
const NTs=(s,p)=>{const r=[];for(let t=0;t<NT;t++)if(s.own[t]===p)r.push(t);return r};
// en el mapa grande basta la mitad: si no, la partida no se acaba nunca
const goalOf=(modo,np)=>modo==='total'?Math.ceil(NT*(MID==='mundo42'?.57:NT>36?1/2:YIELD)):Math.round(GOALS.rapida[np]*NT/27);
const reinf=(s,p)=>{const c=NTs(s,p).length;return s.modo==='total'?Math.max(2,Math.round(c/2)+(s.day>8?1:0)):c>=11?1:c>=8?2:3};
const amount=(n,all)=>all?n-1:Math.floor(n/2);
const landing=n=>Math.floor((n-1)/2); // en avión embarcan todas menos una y llega la mitad
const burn=n=>Math.min(RAY,Math.floor(n/2)); // el rayo quema la mitad, 5 como mucho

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
    else if(o.k=='dig')ev.dig.push({p,t:o.t});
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
  for(let t=0;t<NT;t++)if(s.n[t]>CAP)s.n[t]=CAP;
  return ev}

const regWin=(s,i)=>{const c=Array(s.np).fill(0);REG[i].t.forEach(t=>{if(s.own[t]>=0)c[s.own[t]]++});const m=Math.max(...c);if(!m||c.filter(x=>x===m).length>1)return{p:-1,c};const p=c.indexOf(m);return{p,c,full:m===REG[i].t.length}};
const count=(s,p)=>s.own.reduce((a,o)=>a+(o===p),0), army=(s,p)=>s.own.reduce((a,o,t)=>a+(o===p?s.n[t]:0),0);
const rank=s=>[...Array(s.np).keys()].map(p=>({p,c:count(s,p),n:army(s,p)})).sort((a,b)=>b.c-a.c||b.n-a.n);
/* Tropas gratis: al general y, si no caben, a los suyos más flojos de la frontera */
function gift(s,p,v){const L=[s.gen[p],...NTs(s,p).filter(t=>t!==s.gen[p]&&ADJ[t].some(u=>s.own[u]!==p)).sort((a,b)=>s.n[a]-s.n[b])];for(const t of L){const k=Math.min(v,CAP-s.n[t]);if(k>0){s.n[t]+=k;v-=k}if(v<1)return}}
/* Fin del día: ¿hay ganador? */
function night(s){s.dig.fill(0);s.sp.fill(0);const R=rank(s),tot=s.modo==='total';
  if(tot)for(let p=0;p<s.np;p++)if(!s.out[p]&&!count(s,p)&&s.life[p]<=0)s.out[p]=s.day;
  const alive=R.filter(r=>r.c>0),w=R.find(r=>r.c>=s.goal||!tot&&objHas(s,r.p)>=OBJN);
  const y=tot&&R[0].c>=goalOf('total')&&R[0].c>(R[1]?.c||0);s.win=w?{p:w.p,why:!tot&&objHas(s,w.p)>=OBJN?'card':'goal'}:tot&&alive.length===1?{p:alive[0].p,why:'last'}:y?{p:R[0].p,why:'yield'}:s.day>=s.days?{p:R[0].p,why:'days'}:null;return!!s.win}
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
  const h=objHas(s,p);v+=tot?(s.done[p]?0:[0,.3,.7,1.2,2,3,6][h]):[0,.7,1.6,2.8,4.4,6,34][h];
  for(let t=0;t<NT;t++)if(s.own[t]===p){v+=.17*s.n[t];let m=0;for(const u of ADJ[t])if(s.own[u]>=0&&s.own[u]!==p)m=Math.max(m,s.n[u]-1+(s.gen[s.own[u]]===u?GEN:0));
    const d=s.n[t]+(s.dig[t]?DIG:0)+(s.gen[p]===t?GEN:0);if(m>=d)v-=(.4+Math.min(.5,(m-d)*.08)+(s.gen[p]===t?(tot?3:1.3):0))*(1-late*.12);
    let far=true;for(const u of ADJ[t])if(s.own[u]!==p)far=false;if(far)v-=Math.min(2,.16*(s.n[t]-1))}
  return v}
function options(s,p){const o=[];for(const t of NTs(s,p)){o.push({k:'re',t},{k:'dig',t});if(s.n[t]>1)for(const u of ADJ[t]){o.push({k:'mv',t,to:u,all:true});if(s.n[t]>2)o.push({k:'mv',t,to:u,all:false})}
  const l=s.era==='moderna'&&!s.sp[p]?landing(s.n[t]):0;if(l>1)for(let u=0;u<NT;u++)if(s.own[u]!==p&&!ADJ[t].includes(u)&&l>s.n[u]+(s.own[u]>=0&&s.gen[s.own[u]]===u?GEN:0))o.push({k:'mv',t,to:u,fly:true})}
  if(s.era==='futura'&&!s.sp[p])for(let u=0;u<NT;u++)if(s.own[u]!==p&&s.n[u]>3)o.push({k:'ray',t:u});return o}
function botPlan(s0,p,noise=.5){const s=clone(s0),out=[];for(let i=0;i<4;i++){let best=null,bv=-1e9;
  for(const o of options(s,p)){const c=clone(s),od=[];od[p]=o;for(let q=0;q<s.np;q++)if(!od[q])od[q]=null;resolve(c,od);const v=value(c,p,i)+Math.random()*noise;if(v>bv){bv=v;best=o}}
  out.push(best);if(best){const od=Array(s.np).fill(null);od[p]=best;resolve(s,od)}}return out}

export{newGame,useMap,dawn,night,resolve,botPlan,clone,count,ADJ,NT,OBJ,MAPS,ERAS};
