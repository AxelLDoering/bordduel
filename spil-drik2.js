// ---------- Lykkehjulet ----------
const DRHJUL=[['1 tår','#f0402e'],['Giv 2','#ffb31f'],['Skål','#2fbd5f'],['Fri','#19b8b0'],['Mission','#1d6bf0'],['2 tår','#9b4be0'],['Naboer','#ff6fae'],['Giv 3','#ff8a1f'],['Sandhed','#2b6fd6'],['3 tår','#d9267a']];
const hjulet=drSpil({name:'Lykkehjulet',farve:['#5a2ca0','#1f0b45'],tile:['#5a2ca0','#2d1260','#fff'],
  regler:'Sving hjulet med fingeren, eller tryk på knappen. Hjulet bestemmer, om du drikker, giver tår væk, skåler med alle eller får en mission.',
  ny(){this.a=this.a||0;this.v=0;this.rul=false;this.pr2=null},vid(){this.naeste();this.ny()},
  snur(v){this.v=v;this.rul=true},felt(){const n=DRHJUL.length;return Math.floor((((-Math.PI/2-this.a)%TAU+TAU)%TAU)/TAU*n)%n},
  sTid(dt){if(!this.rul)return;const f=this.felt();this.a+=this.v*dt;this.v*=Math.exp(-.75*dt);this.v-=Math.sign(this.v)*Math.min(Math.abs(this.v),.35*dt);if(this.felt()!==f){beep(900,.03,'square',.1,600);this.klik=T}if(Math.abs(this.v)<.05){this.rul=false;this.svar(this.felt())}},
  svar(i){const me=this.tur,N=dr.p.length,t=dr.tx(DRHJUL[i][0]),v=()=>this.vid(),tag=n=>this.dom({t,u:n===3?'Av! Hjulet er ikke din ven.':'',hvem:[me],n,f:v}),giv=n=>this.vaelg({t,u:'Vælg, hvem der skal have dem.',n,f:L=>this.dom({t:'Værsgo!',hvem:L,n,f:v})});
    [()=>tag(1),()=>giv(2),()=>this.dom({t:'Skål!',u:'Alle skåler sammen.',hvem:dr.p.map((_,i)=>i),n:1,f:v}),()=>this.dom({t:'Fri!',u:'Du slipper denne gang.',hvem:[me],n:0,godt:1,f:v}),()=>this.opg('mission'),()=>tag(2),()=>this.dom({t:'Naboerne',u:'De to ved siden af dig drikker.',hvem:[...new Set([(me+1)%N,(me+N-1)%N])],n:1,f:v}),()=>giv(3),()=>this.opg('sandhed'),()=>tag(3)][i]()},
  opg(k){const t=DRTXT[k][Math.random()*DRTXT[k].length|0];this.vaelg({t:k==='mission'?'Mission':'Sandhed',u:dr.tx(t)+' Tryk på dig selv, hvis du springer over.',n:2,ingen:'Klaret!',f:L=>L.length?this.dom({t:'Sprunget over',hvem:L,n:2,f:()=>this.vid()}):this.vid()})},
  sKnap(B,st){if(!this.rul)B('snur','Snur!',375,835,260,76,()=>this.snur(rnd(11,19)),st)},
  sDown(p){if(this.rul||Math.hypot(p.x-375,p.y-490)>290)return;this.pr2={id:p.id,a:Math.atan2(p.y-490,p.x-375),L:[]}},
  sMove(p){const q=this.pr2;if(!q||q.id!==p.id)return;const a=Math.atan2(p.y-490,p.x-375);let d=a-q.a;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;q.a=a;this.a+=d;q.L.push([d,T]);if(q.L.length>6)q.L.shift()},
  sUp(p,cancel){const q=this.pr2;if(!q||q.id!==p.id)return;this.pr2=null;if(cancel||!q.L.length)return;const v=q.L.reduce((s,e)=>s+e[0],0)/Math.max(.05,T-q.L[0][1]);if(Math.abs(v)>1.5)this.snur(Math.sign(v)*clamp(Math.abs(v)*1.6,9,22)*rnd(.9,1.1))},
  hjul(r,tx=true){const n=DRHJUL.length;disc(0,r*.05,r*1.07,'rgba(0,0,0,.3)');disc(0,0,r*1.07,'#b87e00');disc(0,0,r*1.03,SUN);c.save();c.rotate(this.a||0);DRHJUL.forEach(([t,col],i)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.arc(0,0,r*.95,i/n*TAU,(i+1)/n*TAU+.004);c.fill();if(tx){c.save();c.rotate((i+.5)/n*TAU);text(dr.tx(t),r*.6,0,r*.115,'#fff');c.restore()}});for(let i=0;i<n;i++)disc(Math.cos(i/n*TAU)*r*.99,Math.sin(i/n*TAU)*r*.99,r*.035,'#fff');c.restore();disc(0,r*.02,r*.18,'#b87e00');disc(0,0,r*.17,'#fff');star(0,0,r*.11,SUN,this.a||0)},
  sDraw(){this.turTekst(135,'snurrer');c.save();c.translate(375,490);this.hjul(258);c.restore();c.save();c.translate(375,206);c.rotate(this.klik&&T-this.klik<.1?-.3*Math.sign(this.v||1):0);c.fillStyle='#8c0f2a';c.beginPath();c.moveTo(-28,-22);c.lineTo(28,-22);c.lineTo(0,52);c.fill();c.fillStyle='#ff3b5c';c.beginPath();c.moveTo(-28,-28);c.lineTo(28,-28);c.lineTo(0,44);c.fill();disc(0,-16,8,'#fff');c.restore();this.raekke()},
  scene(){const a=this.a;this.a=T*1.2;c.save();c.translate(0,2);this.hjul(76,false);c.restore();this.a=a;c.fillStyle='#ff3b5c';c.beginPath();c.moveTo(-13,-94);c.lineTo(13,-94);c.lineTo(0,-62);c.fill()}
});

// ---------- Hestevæddeløb ----------
const DRHEST=[['Spar','#3a4660','#1c2433'],['Hjerter','#e8323c','#8f141c'],['Ruder','#ff9a1f','#b35c00'],['Klør','#2fa35f','#0d5a2c']];
function drHest(x,y,z,s,g=0){const [,A,B]=DRHEST[s];c.save();c.translate(x,y);c.scale(z,z);c.lineCap=c.lineJoin='round';oval(0,38,44,7,'rgba(0,0,0,.25)');c.strokeStyle=B;c.lineWidth=9;c.beginPath();for(const [a,p] of [[-24,0],[-14,2.4],[16,1.2],[26,3.6]]){const w=Math.sin(g*13+p)*(g?12:0);c.moveTo(a,12);c.lineTo(a+w,35)}c.stroke();c.strokeStyle=B;c.lineWidth=8;c.beginPath();c.moveTo(-34,-4);c.quadraticCurveTo(-52,0,-50+Math.sin(T*7)*3,18);c.stroke();rr(-38,-14,72,32,16);c.fillStyle=A;c.fill();c.beginPath();c.moveTo(12,-6);c.lineTo(30,-42);c.lineTo(48,-34);c.lineTo(38,8);c.fill();c.save();c.translate(44,-36);c.rotate(.35);rr(-14,-11,40,21,10);c.fill();c.restore();c.beginPath();c.moveTo(28,-40);c.lineTo(32,-56);c.lineTo(41,-44);c.fill();c.strokeStyle=B;c.lineWidth=7;c.beginPath();c.moveTo(27,-42);c.lineTo(12,-14);c.stroke();disc(47,-38,3.6,'#fff');disc(48,-38,2,INK);disc(-6,2,13,'#fff');drKul(s,-6,2,7.5);c.restore()}
const heste=drSpil({name:'Hestevæddeløb',farve:['#58a83a','#1d5416'],tile:['#58a83a','#27651b','#fff'],
  regler:'Alle vælger en hest og satser 1 til 4 tår. Et kort ad gangen bestemmer, hvilken hest der rykker frem. Når alle er forbi en hæk, sender et sidekort én hest baglæns. Taberne drikker deres indsats, og vinderne giver deres væk.',
  ny(){this.sats=[];this.fase='sats';this.h=null;this.ind=1;this.x=[0,0,0,0];this.vx=[0,0,0,0]},
  loeb(){this.fase='start';this.ft=0;this.b=drBunke().filter(k=>k.v>1);this.side=this.b.splice(0,6);this.aab=0;this.kort=null;tune([523,523,523,659],.16)},
  sKnap(B,st){if(this.fase!=='sats')return;const i=this.sats.length;for(let s=0;s<4;s++)B('h'+s,'',197+s%2*356,300+(s>>1)*165,336,148,()=>{this.h=s;this.tik(500+s*90)},{hest:s,tegn:()=>{}});for(let n=1;n<5;n++)B('i'+n,''+n,186+(n-1)*126,650,108,84,()=>{this.ind=n},{fs:40,...(this.ind===n?st:{})});B('ok',i<dr.p.length-1?'Næste spiller':'Start løbet!',375,790,340,84,()=>{if(this.h===null)return;this.sats.push({h:this.h,n:this.ind});this.h=null;this.ind=1;this.sats.length===dr.p.length?this.loeb():this.tur=(this.tur+1)%dr.p.length},{...st,off:this.h===null})},
  sTid(dt){
    if(this.fase==='sats')return;this.ft+=dt;for(let s=0;s<4;s++)this.vx[s]=lerp(this.vx[s],this.x[s],1-Math.exp(-6*dt));
    if(this.fase==='start'&&this.ft>1){this.fase='loeb';this.ft=.5}
    if(this.fase==='loeb'&&this.ft>.85){this.ft=0;const m=Math.min(...this.x);if(m>this.aab&&this.aab<6){const k=this.side[this.aab++];this.x[k.s]=Math.max(0,this.x[k.s]-1);this.kort={...k,bag:1};beep(500,.3,'sawtooth',.13,200);return}const k=this.b.pop();if(!k){this.b=drBunke().filter(k=>k.v>1);return}this.kort=k;this.x[k.s]++;beep(300+this.x[k.s]*70,.08,'triangle',.22,500+this.x[k.s]*70);if(this.x[k.s]>=7){this.vind=k.s;this.fase='maal';this.ft=0;tune([659,784,1047,1319],.1);fx.confetti(640,300+k.s*130,40,Math.PI,800)}}
    if(this.fase==='maal'&&this.ft>1.6)this.slut0();
  },
  // spilleren i satsningens rækkefølge: første sats hører til den, der begyndte
  hvemer(k){return(this.foerst+k)%dr.p.length},
  slut0(){this.fase='slut';const T0=[],V=[];this.sats.forEach((q,k)=>(q.h===this.vind?V:T0).push([this.hvemer(k),q.n]));const nav=DRHEST[this.vind][0],giv=()=>{const v=V.shift();if(!v){this.naeste();this.foerst=this.tur;this.ny();return}this.vaelg({t:dr.navn(v[0])+' vandt!',u:'Hvem skal have din indsats?',n:v[1],f:L=>this.dom({t:'Værsgo!',hvem:L,n:v[1],f:giv})})};
    if(!T0.length)giv();else{T0.forEach(([i,n])=>{this.taar[i]+=n;dr.tot+=n});this.dom({t:nav+' vinder!',u:'Taberne: '+T0.map(([i,n])=>dr.navn(i)+' '+dr.t(n)).join(', '),hvem:T0.map(q=>q[0]).sort((a,b)=>a-b),n:0,f:giv})}},
  sDraw(){
    if(this.fase==='sats'){this.turTekst(140,'satser');for(let s=0;s<4;s++){const x=197+s%2*356,y=300+(s>>1)*165,on=this.h===s;c.fillStyle='rgba(0,0,0,.25)';rr(x-168,y-66,336,148,30);c.fill();c.fillStyle=on?'#ffe89a':'#fffdf2';rr(x-168,y-74,336,148,30);c.fill();drHest(x-80,y+4-(on?Math.abs(Math.sin(T*8))*8:0),1.15,s,on?T:0);text(DRHEST[s][0],x+72,y,34,DRHEST[s][2])}text(dr.alk?'Hvor mange tår satser du?':'Hvor mange point satser du?',375,580,28,'#fff');this.raekke();return}
    c.fillStyle='#c98a4a';rr(20,210,710,560,30);c.fill();c.fillStyle='#e0a868';rr(20,200,710,560,30);c.fill();for(let i=0;i<=7;i++){const x=95+i*80;c.strokeStyle=i===7?'#fff':'rgba(255,255,255,.35)';c.lineWidth=i===7?10:4;c.setLineDash(i===7?[14,14]:[]);c.beginPath();c.moveTo(x+30,212);c.lineTo(x+30,750);c.stroke();c.setLineDash([])}
    for(let s=0;s<4;s++){const y=290+s*130;if(s){c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=5;c.beginPath();c.moveTo(24,y-65);c.lineTo(726,y-65);c.stroke()}drHest(82+this.vx[s]*80,y-Math.abs(Math.sin(T*11+s))*(Math.abs(this.x[s]-this.vx[s])>.06?14:2),1,s,Math.abs(this.x[s]-this.vx[s])>.05?T:0);let j=0;this.sats.forEach((q,k)=>{if(q.h===s)drFig(dr.p[this.hvemer(k)].f,42+j++*30,y+46,12,{flad:1,mood:this.vind===s&&this.fase==='maal'?'jubel':'glad'})})}
    for(let i=0;i<6;i++)drKort(155+i*80,155,66,this.side[i],i<this.aab);label(this.fase==='start'?'Klar, parat …':this.fase==='loeb'||!DRHEST[this.vind]?'De løber!':DRHEST[this.vind][0]+' vinder!',375,95,38,'#fff','#1d5416');
    if(this.kort){const q=clamp(this.ft/.25,0,1);drKort(375,875,170*(.8+.2*outBack(q)),this.kort,true,(1-q)*.3);text(this.kort.bag?'Tilbage!':'Frem!',525,875,34,this.kort.bag?'#ffd0c8':'#eaffd0')}else drKort(375,875,170,{v:1,s:0},false);
  },
  scene(){drHest(-36+Math.sin(T*1.3)*16,-26,1.05,1,T);drHest(26+Math.sin(T*1.7+2)*20,42,1.05,2,T+.4)}
});
{const b=heste.begynd;heste.begynd=function(){b.call(this);this.foerst=this.tur};}

// ---------- Rød eller sort ----------
const roedsort=drSpil({name:'Rød eller sort',farve:['#30343f','#101218'],tile:['#e8323c','#30343f','#fff'],
  regler:'Gæt fire kort i træk: rød eller sort, over eller under, imellem eller udenfor og til sidst kulør. Gætter du forkert på kort 1, 2, 3 eller 4, tager du 1, 2, 3 eller 4 tår. Klarer du alle fire, giver du 4 tår væk!',
  ny(){if(!this.b||this.b.length<8)this.b=drBunke();this.L=[];this.vent=0},vid(){this.naeste();this.ny()},
  gaet(g){const k=this.b.pop(),L=this.L,n=L.length,lo=n>1?Math.min(L[0].v,L[1].v):0,hi=n>1?Math.max(L[0].v,L[1].v):0,r=k.s===1||k.s===2;this.ok=n===0?(g===0)===r:n===1?(g===0?k.v>L[0].v:k.v<L[0].v):n===2?(g===0?k.v>lo&&k.v<hi:k.v<lo||k.v>hi):g===k.s;L.push(k);this.vent=1.5;this.kt=0;beep(300,.12,'triangle',.2,560)},
  sTid(dt){this.kt=(this.kt||0)+dt;if(this.vent>0){this.vent-=dt;if(this.vent<=0){const n=this.L.length;if(!this.ok)this.dom({t:'Forkert!',u:['','','Lige høje kort tæller som forkert.','Lige på kanten tæller som forkert.',''][n],hvem:[this.tur],n,f:()=>this.vid()});else if(n===4){fx.confetti(375,900,50,-Math.PI/2,1200);this.vaelg({t:'Fire rigtige!',u:'Hvem skal have dem?',n:4,f:L=>this.dom({t:'Værsgo!',hvem:L,n:4,f:()=>this.vid()})})}else tune([660,880],.08)}}},
  sKnap(B,st){if(this.vent>0)return;const n=this.L.length,R={col:'#e8323c',deep:'#7d1118',fg:'#fff'},S0={col:'#4a5268',deep:'#1c2030',fg:'#fff'},k=(a,b,A=st,C={})=>{B('a',a,205,750,300,110,()=>this.gaet(0),{fs:38,...A});B('b',b,545,750,300,110,()=>this.gaet(1),{fs:38,...C})};if(n===0)k('Rød','Sort',R,S0);if(n===1)k('Over','Under');if(n===2)k('Imellem','Udenfor');if(n===3)for(let s=0;s<4;s++)B('k'+s,'',129+s*164,750,148,130,()=>this.gaet(s),{tegn:()=>drKul(s,0,0,34)})},
  sDraw(){this.turTekst(135,'gætter');const n=this.L.length-(this.vent>0?1:0);label(['Rød eller sort?','Højere eller lavere?','Imellem eller udenfor?','Hvilken kulør?'][Math.min(3,n)],375,220,44,SUN,'#101218');for(let i=0;i<4;i++){const x=117+i*172,k=this.L[i],ny=k&&i===this.L.length-1&&this.kt<.5,q=ny?this.kt/.5:1;if(k)drKort(x,440,220,k,q>.5,0,Math.cos(q*Math.PI));else{c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=5;c.setLineDash([12,10]);rr(x-74,332,148,216,18);c.stroke();c.setLineDash([]);text(dr.t(i+1),x,440,25,'rgba(255,255,255,.5)')}if(k&&!ny&&(i<this.L.length-1||this.vent<=.9)){const o=i<this.L.length-1||this.ok;disc(x,575,20,o?'#2fbd5f':'#e8323c');text(o?'✓':'✕',x,576,24,'#fff')}}text('Es er 1, og kongen er 13',375,638,22,'rgba(255,255,255,.6)');this.raekke()},
  scene(){const q=Math.sin(T*2);drKort(-48,2,120,{v:7,s:1},true,-.12);drKort(48,2,120,{v:9,s:0},q>0,.12,Math.abs(q)<.25?.25:1)}
});

// ---------- Fingerlotteri ----------
const finger=drSpil({name:'Fingerlotteri',uden:true,farve:['#0f8fb8','#063247'],tile:['#0f8fb8','#07556e','#fff'],
  regler:'Alle lægger én finger på skærmen og holder den stille. Efter et øjeblik vælger iPad\'en én af jer. Så får I at vide, hvad den valgte skal. Man kan være op til ti.',
  ny(){this.F={};this.ro=0;this.fase='vent';this.valg=null},
  sDown(p){if(this.fase!=='vent')return;const br=Object.values(this.F).map(f=>f.f);let f=0;while(br.includes(f)&&f<8)f++;this.F[p.id]={x:p.x,y:p.y,f:f%8,t:T};this.ro=0;this.tik(400+f*60)},
  sMove(p){const f=this.F[p.id];if(f){f.x=p.x;f.y=p.y}},
  sUp(p){if(this.fase==='vaelger'||this.fase==='vent'){delete this.F[p.id];this.ro=0;if(this.fase==='vaelger')this.fase='vent'}},
  sTid(dt){const K=Object.keys(this.F);
    if(this.fase==='vent'){if(K.length>1){this.ro+=dt;if(this.ro>1.8){this.fase='vaelger';this.ft=0;this.hop=.09;this.nx=0;this.i=Math.random()*K.length|0;this.n=14+(Math.random()*K.length|0)}}else this.ro=0}
    else if(this.fase==='vaelger'){this.nx-=dt;if(this.nx<=0){this.i=(this.i+1)%K.length;this.n--;this.hop*=1.13;this.nx=this.hop;beep(500+this.i*70,.05,'triangle',.22);if(this.n<=0){this.valg=K[this.i];this.fase='valgt';this.ft=0;const f=this.F[this.valg];fx.confetti(f.x,f.y,40,-Math.PI/2,900);fx.ring(f.x,f.y,'#fff',220,20);tune([523,659,784,1047],.09)}}}
    else if(this.fase==='valgt'){this.ft+=dt;if(this.ft>2.2){const o=[['Den valgte drikker','',1],['Den valgte drikker','Uheld i spil …',2],['Giv 2 væk','Den valgte bestemmer, hvem der drikker.',2],['Alle andre drikker','Den valgte slipper!',1],['Skål!','Alle fingre op, og skål sammen.',1],['Regelmester','Den valgte finder på en regel, der gælder i tre runder.',0]][Math.random()*6|0];this.dom({t:o[0],u:o[1],n:o[2],godt:!o[2],f:()=>this.ny()})}}},
  sDraw(){const K=Object.keys(this.F);if(this.fase==='vent'){label(K.length<2?'Læg en finger hver':'Hold stille …',375,170,56,'#fff','#063247');if(!K.length)for(let i=0;i<3;i++){const q=(T*.6+i/3)%1;c.globalAlpha=1-q;c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();c.arc(375,520,50+q*170,0,TAU);c.stroke();c.globalAlpha=1}if(!K.length)drFig(7,375,520,62,{mood:'glad'});if(K.length===1)text('Der skal være mindst to',375,235,27,'#cfeefc')}
    K.forEach((k,i)=>{const f=this.F[k],[,A,B]=DRF[f.f],on=this.fase==='vaelger'&&i===this.i||this.valg===k,z=elastic((T-f.t)/.5),doed=this.fase==='valgt'&&this.valg!==k;c.globalAlpha=doed?Math.max(.15,1-this.ft*2):1;const r=(on?92:74)*z+Math.sin(T*6+i)*3;disc(f.x,f.y+9,r+9,B);disc(f.x,f.y,r+9,on?'#fff':A);disc(f.x,f.y,r-7,A);if(this.ro>.2&&this.fase==='vent'){c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.arc(f.x,f.y,r+22,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,this.ro/1.8));c.stroke()}drFig(f.f,f.x,f.y-r-46*z,30*z,{mood:this.valg===k?'svimmel':'bange'});c.globalAlpha=1})},
  scene(){[[-70,24,1],[0,-22,2],[70,24,0]].forEach(([x,y,f],i)=>{const on=(T*2.5|0)%3===i;disc(x,y+5,on?42:34,DRF[f][2]);disc(x,y,on?42:34,on?'#fff':DRF[f][1]);disc(x,y,on?32:27,DRF[f][1]);c.fillStyle='#ffd9b0';rr(x-11,y-10,22,62,11);c.fill();rr(x-7,y-7,14,17,6);c.fillStyle='#fff';c.fill()})}
});

// ---------- Sidst på knappen ----------
const DRSNYD=['NUDLER','NÆH','NUL','NÆSTEN','NY','NØD','NUSSER','NAP','VENT','NIKS'];
const sidst=drSpil({name:'Sidst på knappen',farve:['#d1382b','#4f0d0a'],tile:['#d1382b','#7d1610','#fff'],
  regler:'Alle har en knap langs kanten. Tryk, når der står NU! med en gul stjerne. Pas på snydeordene! Trykker du for tidligt, tager du 1 tår og er ude af runden. Den, der trykker sidst, tager 2 tår.',
  ny(){this.fase='klar';this.tryk0={};this.ude={}},
  pude(i){const n=dr.p.length,b=Math.ceil(n/2),top=i>=b,m=top?n-b:b,j=top?i-b:i,g=690/m;return{x:top?720-g*(j+.5):30+g*(j+.5),y:top?205:868,top}},
  sKnap(B,st){if(this.fase==='klar')B('go','Alle er klar!',375,540,320,90,()=>{this.fase='vent';this.nt=rnd(2.5,8);this.ord=null;this.ot=.8;this.tryk0={};this.ude={};this.ft=0},st)},
  sDown(p){if(this.fase!=='vent'&&this.fase!=='nu')return;const n=dr.p.length;let m=-1,d=1e9;for(let i=0;i<n;i++){const q=this.pude(i),e=Math.hypot(p.x-q.x,p.y-q.y);if(e<d){d=e;m=i}}if(d>125||this.ude[m]||this.tryk0[m]!==undefined)return;
    if(this.fase==='vent'){this.ude[m]=1;beep(180,.3,'sawtooth',.15,80);const q=this.pude(m);fx.burst(q.x,q.y,14,['#fff','#ffd0c8'],380,10);if(dr.p.filter((_,i)=>!this.ude[i]).length<2)this.faerdig()}
    else{this.tryk0[m]=this.ft;this.tik(700);if(dr.p.filter((_,i)=>!this.ude[i]&&this.tryk0[i]===undefined).length<2)this.faerdig()}},
  sTid(dt){this.ft=(this.ft||0)+dt;if(this.fase==='vent'){this.nt-=dt;this.ot-=dt;if(this.nt<=0){this.fase='nu';this.ft=0;beep(1000,.25,'square',.16);return}if(this.ot<=0){if(this.ord){this.ord=null;this.ot=rnd(.4,1.1)}else{this.ord=DRSNYD[Math.random()*DRSNYD.length|0];this.ot=rnd(.55,1);beep(rnd(300,600),.08,'triangle',.18)}}}else if(this.fase==='nu'&&this.ft>4)this.faerdig()},
  faerdig(){const nu=this.fase==='nu',tid=dr.p.map((_,i)=>i).filter(i=>this.ude[i]),sen=nu?dr.p.map((_,i)=>i).filter(i=>!this.ude[i]&&this.tryk0[i]===undefined):[];this.fase='slut';tid.forEach(i=>{this.taar[i]++;dr.tot++});const u=tid.length?`For tidligt: ${dr.liste(tid)} (${dr.t(1)}${tid.length>1?' hver':''}).`:'';const f=()=>this.ny();if(sen.length){const h=Object.values(this.tryk0),b=h.length?` Hurtigst: ${Math.round(Math.min(...h)*1000)} ms.`:'';this.dom({t:sen.length>1?'For langsomme!':'Sidst!',u:u+b,hvem:sen,n:2,f})}else this.dom({t:'For tidligt!',u:'',hvem:tid,n:0,f})
    if(!sen.length)this.ov.o.u=`Det var et snydeord. ${dr.t(1)}${tid.length>1?' hver':''}.`},
  sDraw(){
    const nu=this.fase==='nu';if(nu){c.fillStyle='#2fbd5f';c.fillRect(0,330,W,400)}else{c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,330,W,400)}
    if(this.fase==='klar')text('Find jeres knap',375,430,40,'#fff');
    if(this.fase==='vent'){if(this.ord){label(this.ord,375,530,Math.min(120,560/this.ord.length*1.5),'#fff','#4f0d0a')}else text('Vent …',375,530,44,'rgba(255,255,255,.5)')}
    if(nu){for(const [y,a] of [[455,Math.PI],[610,0]]){c.save();c.translate(375,y);c.rotate(a);const z=elastic(this.ft/.4);c.scale(z,z);star(-190,0,50,SUN,T*3);star(190,0,50,SUN,-T*3);label('NU!',0,0,140,'#fff','#0c6a38');c.restore()}}
    dr.p.forEach((q,i)=>{const P=this.pude(i),ned=this.tryk0[i]!==undefined||this.ude[i],r=Math.min(78,345/Math.ceil(dr.p.length/2)-10),[,A,B]=DRF[q.f];c.save();c.translate(P.x,P.y);if(P.top)c.rotate(Math.PI);disc(0,12,r+8,'rgba(0,0,0,.3)');disc(0,8,r+6,'#fff');disc(0,8,r-2,B);disc(0,ned?6:-6,r-2,this.ude[i]?'#7b6b6a':A);drFig(q.f,0,ned?6:-8,r*.48,{flad:1,mood:this.ude[i]?'svimmel':ned?'jubel':'glad'});stor.passer(dr.navn(i),0,r+32,r*2.2,25,'#fff');c.restore()})
  },
  scene(){const n=(T%2)<1;disc(0,30,62,'#7d1610');disc(0,24,60,'#fff');disc(0,24,50,'#0c6a38');disc(0,n?8:18,50,'#2fbd5f');label(n?'NUL':'NU!',0,-62,42,n?'#fff':SUN,'#4f0d0a')}
});

// ---------- Krusglid ----------
const krusglid=drSpil({name:'Krusglid',farve:['#6b3d1c','#2b1507'],tile:['#a8662c','#5a3010','#fff'],
  regler:'Skub kruset op ad bordet med et svirp. Det skal stoppe så tæt på kanten som muligt uden at falde ned. I må gerne puffe til de andres krus! Falder du ned, tager du 3 tår. Er du længst fra kanten, tager du 1, og den bedste giver 2 væk.',
  ny(){this.M=[];this.nr=0;this.foerst=this.tur;this.lav()},
  lav(){this.m={x:375,y:850,vx:0,vy:0,i:this.tur,t:0};this.fase='sigt';this.g=null},
  sDown(p){if(this.fase==='sigt'&&Math.hypot(p.x-this.m.x,p.y-this.m.y)<120)this.g={id:p.id,L:[[p.x,p.y,T]],dx:this.m.x-p.x,dy:this.m.y-p.y}},
  sMove(p){const g=this.g;if(!g||g.id!==p.id)return;g.L.push([p.x,p.y,T]);while(g.L.length>2&&T-g.L[0][2]>.1)g.L.shift();this.m.x=clamp(p.x+g.dx,195,555);this.m.y=clamp(p.y+g.dy,690,905);if(p.y+g.dy<680)this.slip()},
  sUp(p,cancel){if(!this.g||this.g.id!==p.id)return;if(cancel){this.g=null;this.m.y=850;return}this.slip()},
  slip(){const g=this.g;this.g=null;const a=g.L[0],b=g.L[g.L.length-1],dt=Math.max(.03,T-a[2]),vy=(b[1]-a[1])/dt,vx=(b[0]-a[0])/dt;if(vy>-260){this.m.y=850;this.m.x=375;return}this.skub(clamp(vx*.8,-500,500),Math.max(-1750,vy*.8))},
  skub(vx,vy){this.m.vx=vx;this.m.vy=vy;this.M.push(this.m);this.fase='glid';beep(220,.5,'sine',.15,120)},
  sTid(dt){
    if(this.fase!=='glid')return;const n=4,h=dt/n;let i2=false;
    for(let q=0;q<n;q++){for(const m of this.M){if(m.fald!==undefined){m.fald+=h;i2=i2||m.fald<.7;continue}const v=Math.hypot(m.vx,m.vy);if(v>0){const nv=Math.max(0,v-1050*h);m.vx*=nv/v;m.vy*=nv/v;m.x+=m.vx*h;m.y+=m.vy*h;if(nv>0)i2=true}if(m.x<195){m.x=195;m.vx=Math.abs(m.vx)*.6;this.tik(260)}if(m.x>555){m.x=555;m.vx=-Math.abs(m.vx)*.6;this.tik(260)}if(m.y<168){m.fald=0;beep(900,.6,'sine',.2,120)}}
      for(let a=0;a<this.M.length;a++)for(let b=0;b<a;b++){const A=this.M[a],B=this.M[b];if(A.fald!==undefined||B.fald!==undefined)continue;const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1;if(d<72){const nx=dx/d,ny=dy/d,o=(72-d)/2;A.x-=nx*o;A.y-=ny*o;B.x+=nx*o;B.y+=ny*o;const s=(A.vx-B.vx)*nx+(A.vy-B.vy)*ny;if(s>0){A.vx-=s*nx*.92;A.vy-=s*ny*.92;B.vx+=s*nx*.92;B.vy+=s*ny*.92;beep(1300,.12,'triangle',.22,900);fx.burst(A.x+dx/2,A.y+dy/2,5,['#fff','#ffe9b0'],220,7)}}}}
    if(!i2){this.nr++;this.naeste();if(this.nr<dr.p.length)this.lav();else this.opgoer()}
  },
  opgoer(){this.fase='slut';const N=this.M.filter(m=>m.fald===undefined).sort((a,b)=>a.y-b.y),F=this.M.filter(m=>m.fald!==undefined).map(m=>m.i).sort((a,b)=>a-b),bedst=N[0],vaerst=N.length>1?N[N.length-1]:null,f=()=>{this.naeste();this.ny()};
    const giv=()=>bedst?this.vaelg({t:dr.navn(bedst.i)+' var bedst!',u:'Giv 2 væk til en, du synes trænger.',n:2,f:L=>this.dom({t:'Værsgo!',hvem:L,n:2,f})}):f(),v=()=>vaerst?this.dom({t:'Længst væk',u:'Lidt mere fart på næste gang.',hvem:[vaerst.i],n:1,f:giv}):giv();F.length?this.dom({t:'Klirr!',u:'Kruset røg ud over kanten.',hvem:F,n:3,f:v}):v()},
  sDraw(){
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(150,176,460,840);c.fillStyle='#8a4f22';c.fillRect(140,170,470,840);c.fillStyle='#c98a4a';c.fillRect(152,150,446,860);for(let i=0;i<5;i++){c.fillStyle=i%2?'#c38344':'#d0924f';c.fillRect(152+i*89.2,150,89.2,860)}c.fillStyle='#ffd21f';c.fillRect(152,150,446,16);c.fillStyle='#8a4f22';c.fillRect(140,160,16,850);c.fillRect(594,160,16,850);
    [['#2fbd5f',168,60],['#ffb31f',228,80],['#f0402e',308,100]].forEach(([k,y,h])=>{c.globalAlpha=.2;c.fillStyle=k;c.fillRect(156,y,438,h);c.globalAlpha=1});c.strokeStyle='rgba(255,255,255,.6)';c.setLineDash([12,12]);c.lineWidth=4;c.beginPath();c.moveTo(156,690);c.lineTo(594,690);c.stroke();c.setLineDash([]);
    label(dr.navn(this.fase==='glid'?this.m.i:this.tur),375,95,42,'#fff',DRF[dr.p[this.fase==='glid'?this.m.i:this.tur].f][2]);
    const L=[...this.M];if(this.fase==='sigt')L.push(this.m);L.sort((a,b)=>a.y-b.y);for(const m of L){const f=m.fald;if(f>1.2)continue;c.save();if(f!==undefined)c.globalAlpha=Math.max(0,1-f*1.2);const v=m.vx*.0004;drKrus(m.x,m.y-(f?f*60:0),36*(f?1-f*.6:1),dr.p[m.i].f,f?f*5:v);c.restore()}
    if(this.fase==='sigt'&&!this.g){const q=(T*.9)%1;c.globalAlpha=1-q;c.strokeStyle='#fff';c.lineWidth=9;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(355,780-q*70);c.lineTo(375,760-q*70);c.lineTo(395,780-q*70);c.stroke();c.globalAlpha=1;text('Svirp opad!',375,945,28,'#fff')}
  },
  scene(){c.fillStyle='#d0924f';rr(-124,34,248,34,10);c.fill();c.fillStyle='#8a4f22';rr(-124,60,248,12,6);c.fill();const u=(T*.6)%1.6,x=lerp(-90,62,1-Math.pow(1-Math.min(1,u),3));drKrus(x,-2,34,1,(1-Math.min(1,u))*-.12);if(u<.9)for(let i=0;i<3;i++){c.fillStyle='rgba(255,255,255,.5)';rr(x-74-i*16,-20+i*16,34,6,3);c.fill()}}
});
