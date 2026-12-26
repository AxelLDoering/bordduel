// ---------- Kabaler ----------
// En fælles kortmotor. Hver kabale i KABALER beskriver bunkerne og reglerne:
//  D: bunker {x,y,dy: afstand mellem åbne kort, m: mærke på tom plads}   giv(bunke): del ud, returnerer lister af kort
//  tag(i,j): må kort j i bunke i løftes   kan(kort,fra,til): må de lægges   tryk(i): tryk på en bunke, der ikke kan løftes fra
//  auto(kort,fra): hvor et kort hører hjemme   efter(fra,til): oprydning   slut(): 1 gået op, -1 gik ikke op
// Kort er tal 0-51: kulør*13+værdi, og fra 52 og op er det jokere. Kulør 0 spar, 1 hjerter, 2 klør, 3 ruder. Værdi 0 es til 12 konge.
const KB=96,KH=134,VAL=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],ku=n=>n/13|0,va=n=>n%13,roed=n=>ku(n)%2;
function kuloer(k,x,y,r,col=k%2?'#e23222':'#16302a'){
  c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=col;c.beginPath();
  if(k===1){c.moveTo(0,.95);c.bezierCurveTo(-1.5,-.1,-.95,-1.05,-.45,-.95);c.quadraticCurveTo(-.1,-.9,0,-.5);c.quadraticCurveTo(.1,-.9,.45,-.95);c.bezierCurveTo(.95,-1.05,1.5,-.1,0,.95)}
  if(k===3){c.moveTo(0,-1.05);c.quadraticCurveTo(.3,-.4,.8,0);c.quadraticCurveTo(.3,.4,0,1.05);c.quadraticCurveTo(-.3,.4,-.8,0);c.quadraticCurveTo(-.3,-.4,0,-1.05)}
  if(k===0){c.moveTo(0,-1);c.bezierCurveTo(1.5,.05,.95,.8,.45,.68);c.quadraticCurveTo(.15,.6,.08,.4);c.quadraticCurveTo(.1,.85,.35,1);c.lineTo(-.35,1);c.quadraticCurveTo(-.1,.85,-.08,.4);c.quadraticCurveTo(-.15,.6,-.45,.68);c.bezierCurveTo(-.95,.8,-1.5,.05,0,-1)}
  if(k===2){c.arc(0,-.5,.45,0,TAU);c.moveTo(.95,.22);c.arc(.5,.22,.45,0,TAU);c.moveTo(-.05,.22);c.arc(-.5,.22,.45,0,TAU);c.moveTo(.1,-.2);c.quadraticCurveTo(.05,.8,.35,1);c.lineTo(-.35,1);c.quadraticCurveTo(-.05,.8,-.1,-.2)}
  c.closePath();c.fill();c.restore();
}
// kortene tegnes én gang hver og genbruges. n=-1 er bagsiden
let kBil={w:0,b:{}};
function kortBil(n){
  const w=cv.width;if(kBil.w!==w)kBil={w,b:{}};if(kBil.b[n])return kBil.b[n];
  const z=w/W,o=document.createElement('canvas'),old=c,t=T;o.width=Math.ceil((KB+8)*z);o.height=Math.ceil((KH+12)*z);c=o.getContext('2d');c.scale(z,z);c.translate(KB/2+4,KH/2+2);T=1;c.lineCap=c.lineJoin='round';
  const x0=-KB/2,y0=-KH/2;c.fillStyle='rgba(5,45,25,.28)';rr(x0+2,y0+7,KB,KH,14);c.fill();c.fillStyle=n<0?'#b87e00':'#cfc7a8';rr(x0,y0+3,KB,KH-1,14);c.fill();c.fillStyle=n<0?SUN:'#fffef8';rr(x0,y0,KB,KH-2,14);c.fill();
  if(n<0){c.fillStyle='#1fa552';rr(x0+8,y0+8,KB-16,KH-18,9);c.fill();c.save();c.clip();for(let i=-4;i<5;i++)for(let j=-5;j<6;j++)if((i+j)%2===0){c.fillStyle='#2cbd63';c.save();c.translate(i*14,j*14);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore()}c.restore();disc(0,2,25,'#0c6a38');disc(0,0,25,'#fff');star(0,0,20,SUN)}
  else if(n>51){
    c.fillStyle='#eadcff';rr(x0+8,y0+36,KB-16,KH-48,10);c.fill();text('JOKER',0,y0+21,25,'#7a3fc4');blob(0,27,26,n%2,{rot:0,noShadow:true,mood:'jubel'});
    for(const [q,a,b] of [[-1,'#4c2183','#8b4fd6'],[1,'#0c6a38','#1fa552']]){c.fillStyle=a;c.beginPath();c.moveTo(0,13);c.lineTo(q*24,13);c.quadraticCurveTo(q*27,-5,q*36,4);c.quadraticCurveTo(q*26,-22,0,-13);c.fill();c.fillStyle=b;c.beginPath();c.moveTo(0,9);c.lineTo(q*23,9);c.quadraticCurveTo(q*26,-8,q*36,2);c.quadraticCurveTo(q*25,-24,0,-15);c.fill();disc(q*35,5,5,'#c98700');disc(q*35,4,4.5,SUN)}
    c.fillStyle='#c98700';rr(-25,7,50,9,4);c.fill();c.fillStyle=SUN;rr(-25,5,50,8,4);c.fill();
  }
  else{
    const k=ku(n),v=va(n),s=k%2,col=s?'#e23222':'#16302a';text(VAL[v],x0+(v===9?25:21),y0+22,v===9?31:35,col);kuloer(k,-x0-19,y0+20,12);
    if(v<10)kuloer(k,0,17,v?31:38);
    else{const f=s;c.fillStyle=s?'#ffe3dc':'#dcebff';rr(x0+8,y0+42,KB-16,KH-54,10);c.fill();blob(0,24,27,s?1:0,{rot:0,noShadow:true,crown:v===12,mood:v===10?'jubel':'glad',look:[20,-10]});
      if(v===11){c.fillStyle='#d99a00';c.beginPath();c.moveTo(-21,6);c.quadraticCurveTo(0,-10,21,6);c.lineTo(17,-8);c.lineTo(8,-4);c.lineTo(0,-16);c.lineTo(-8,-4);c.lineTo(-17,-8);c.fill();c.fillStyle=SUN;c.beginPath();c.moveTo(-20,3);c.quadraticCurveTo(0,-12,20,3);c.lineTo(17,-10);c.lineTo(8,-6);c.lineTo(0,-18);c.lineTo(-8,-6);c.lineTo(-17,-10);c.fill();disc(0,-8,3.5,'#ff5fa2');c.strokeStyle='#10231a';c.lineWidth=2.4;c.beginPath();for(const q of [-1,1]){c.moveTo(q*15,15);c.lineTo(q*20,11);c.moveTo(q*16,19);c.lineTo(q*22,17)}c.stroke()}
      if(v===10){c.fillStyle='#0c5a33';c.beginPath();c.ellipse(0,4,27,7,0,0,TAU);c.fill();c.fillStyle='#1fa552';c.beginPath();c.moveTo(-19,3);c.quadraticCurveTo(-17,-17,3,-17);c.quadraticCurveTo(18,-15,19,3);c.quadraticCurveTo(0,9,-19,3);c.fill();c.strokeStyle=SUN;c.lineWidth=5;c.beginPath();c.moveTo(12,-3);c.quadraticCurveTo(20,-18,31,-17);c.stroke()}}
  }
  c=old;T=t;return kBil.b[n]=o;
}
function kortTegn(n,x,y,k=1,z=1,a=0){const o=kortBil(n);c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(Math.max(.03,k)*z,z);c.drawImage(o,-KB/2-4,-KH/2-2,KB+8,KH+12);c.restore()}

const RX=i=>63+i*104,top1=a=>a[a.length-1];
const syv=vend=>({
  navn:vend===1?'7-kabalen':'7-kabalen, vend 3',id:'syv'+vend,regel:'Saml de fire kulører øverst fra es til konge. I de syv bunker lægges kortene nedad med skiftevis rødt og sort. Kun en konge må lægges på en tom plads. Tryk på bunken for at vende '+(vend===1?'ét kort.':'tre kort.'),
  D:[{x:RX(0),y:165,m:'↻'},{x:RX(1),y:165,vifte:1},...[0,1,2,3].map(i=>({x:RX(3+i),y:165,m:'A'})),...[0,1,2,3,4,5,6].map(i=>({x:RX(i),y:330,dy:38,m:'K'}))],
  giv(b){const P=this.D.map(()=>[]);for(let i=0;i<7;i++)for(let j=i;j<7;j++)P[6+j].push(b.pop()*2+(i===j?1:0));P[0]=b.map(n=>n*2);return P},
  tag:(i,j)=>i>0&&(i<6?j===kb.P[i].length-1:kb.op[kb.P[i][j]]),
  kan(k,fra,til){const P=kb.P[til],t=top1(P);if(til<2)return false;if(til<6)return k.length===1&&va(k[0])===P.length&&(!P.length||ku(t)===ku(k[0]));return P.length?kb.op[t]&&va(t)===va(k[0])+1&&roed(t)!==roed(k[0]):va(k[0])===12},
  auto(k,fra){for(let i=2;i<6;i++)if(i!==fra&&!(fra>1&&fra<6)&&this.kan(k,fra,i))return i;for(let i=6;i<13;i++)if(i!==fra&&kb.P[i].length&&this.kan(k,fra,i))return i;if(!(fra>5&&kb.P[fra].length===k.length))for(let i=6;i<13;i++)if(!kb.P[i].length&&this.kan(k,fra,i))return i;return -1},
  tryk(i){
    if(i)return false;const [a,b]=kb.P;if(!a.length&&!b.length)return false;kb.husk();if(a.length)for(let q=0;q<vend&&a.length;q++){const n=a.pop();b.push(n);kb.vend(n,1,q*.07);kb.C[n].w=q*.07}
    else while(b.length){const n=b.pop();a.push(n);kb.vend(n,0)}beep(a.length?520:330,.07,'triangle',.16,a.length?700:480);return true},
  efter(fra){if(fra>5){const t=top1(kb.P[fra]);if(t!==undefined&&!kb.op[t])kb.vend(t,1,.12)}},
  slut:()=>kb.P[2].length+kb.P[3].length+kb.P[4].length+kb.P[5].length===52?1:0,
  // når alt ligger åbent, lægger kabalen sig selv færdig
  selv(){if(kb.P[0].length||kb.P[1].length||kb.P.slice(6).some(p=>p.some(n=>!kb.op[n])))return null;for(let i=6;i<13;i++){const p=kb.P[i];if(p.length)for(let t=2;t<6;t++)if(this.kan([top1(p)],i,t))return[i,t]}return null},
  ikon(u){[[0,-20,-1],[1,-6,-1],[2,8,12]].forEach(([i,y,n])=>{kortTegn(n,(i-1)*78,y-10,1,.72);if(i)kortTegn(i===1?24:n,(i-1)*78,y+12,1,.72)})}
});
// Brugerens egne kabaler: 8-talskabalen og 2-tårnskabalen har samme regler, men hver sin form.
// lag: x-pladser i hvert lag fra det bageste til spidsen. Et kort er dækket, til de kort i næste lag, der ligger ind over det, er taget.
// jok: hvor mange jokere man kan vælge imellem (det første tal er standard). En joker kan tage alt og kan tages af alt.
function taarn(navn,id,lag,o,form,jok){
  const B=[];lag.forEach((L,l)=>L.forEach(x=>B.push({l,x:375+x*o.b,y:o.y+l*o.h,z:o.z,tom:1})));
  const DK=B.map(a=>B.map((b,i)=>b.l===a.l+1&&Math.abs(b.x-a.x)<o.b*.6?i+2:-1).filter(i=>i>0));
  return{navn,id,jok,regel:'Vend et kort fra bunken. Du må tage et åbent kort, der er én højere eller én lavere, lige meget hvilken kulør. Es og konge må også tage hinanden.'+(jok?' En joker kan tage alt og tages af alt.':'')+' Det kort, du tager, bliver dit nye kort. Når alle kort oven på et kort er væk, vendes det. '+form+' Tag alle kortene, før bunken er brugt op!',
    D:[{x:300,y:872,z:1.1,antal:1},{x:450,y:872,z:1.1},...B],DK,
    giv(b){const P=this.D.map((d,i)=>i<2?[]:[b.pop()*2+(DK[i-2].length?0:1)]);P[0]=b.map(n=>n*2);return P},
    tag:(i,j)=>i>1&&!!kb.op[kb.P[i][j]],nabo(n){const h=top1(kb.P[1]);if(h===undefined)return false;if(h>51||n>51)return true;const d=Math.abs(va(h)-va(n));return d===1||d===12},
    kan(k,fra,til){return til===1&&fra>1&&this.nabo(k[0])},auto(k){return this.nabo(k[0])?1:-1},
    tryk(i){if(i||!kb.P[0].length)return false;kb.husk();const n=kb.P[0].pop();kb.P[1].push(n);kb.vend(n,1);beep(330,.07,'triangle',.16,480);return true},
    efter(){let q=0;DK.forEach((L,i)=>{const n=kb.P[i+2][0];if(n!==undefined&&!kb.op[n]&&L.every(d=>!kb.P[d].length))kb.vend(n,1,.12+q++*.08)})},
    rest:()=>kb.P.slice(2).filter(p=>p.length).length,
    slut(){if(!this.rest())return 1;return kb.P[0].length||kb.P.some((p,i)=>i>1&&p.length&&kb.op[p[0]]&&this.nabo(p[0]))?0:-1},
    ikon(u){const s=o.ikon;B.forEach(b=>kortTegn(b.l===lag.length-1?(b.x<375?6:20):-1,(b.x-375)/o.b*s[0],-52+b.l*s[1]+(b.l===lag.length-1?Math.sin(u*3)*2:0),1,s[2]))}};
}
const JOKERE=[8,4,6,10,12];
const midt=n=>[...Array(n).keys()].map(i=>i-(n-1)/2);
const KABALER=[syv(1),syv(3),{
  navn:'Kongekabalen',id:'konge',regel:'Kortene ligger i 13 bunker, én til hver værdi. Læg det vendte kort under bunken med samme værdi, og tag så det øverste kort dér. Når den fjerde konge kommer, er det slut. Er alle kort vendt, er kabalen gået op! Det er rent held og sker cirka én gang ud af 13.',ingenFortryd:true,
  D:[...Array(13).keys()].map(i=>({x:i<10?95+i%5*140:95+(i-10)*140,y:[280,545,810][i/5|0],op:1,m:VAL[i]})).concat({x:602,y:800,z:1.25}),
  giv(b){const P=this.D.map(()=>[]);b.forEach((n,i)=>P[i%13].push(n*2));P[13]=[P[12].pop()+1];return P},
  tag:i=>i===13,kan:(k,fra,til)=>til===va(k[0]),auto:k=>va(k[0]),tryk(i){return kb.P[13].length&&i===va(kb.P[13][0])?(kb.flyt(13,0,i),true):false},
  efter(fra,til){const p=kb.P[til],n=p.pop();p.unshift(n);const t=top1(p);if(!kb.op[t]){p.pop();kb.P[13].push(t);kb.vend(t,1,.12);kb.C[t].w=.12}},
  slut:()=>kb.P[13].length?0:kb.op.every(Boolean)?1:-1,rest:()=>kb.op.filter(o=>!o).length,
  ikon(u){for(let i=0;i<5;i++)kortTegn(-1,-96+i*48,-18-Math.sin(u*2+i)*3,1,.5);kortTegn(25,-28,42,1,.6,-.12);kortTegn(38,30,42,1,.6,.12)}
},{
  navn:'De fire konger',id:'fire',regel:'Ligger der to åbne kort i samme kulør forrest i bunkerne, må du fjerne det laveste. Es er lavest. Et kort må flyttes til en tom plads. Tryk på bunken for at lægge fire nye kort. Kabalen går op, når kun de fire konger er tilbage.',
  D:[{x:RX(0),y:165},...[0,1,2,3].map(i=>({x:187+i*125,y:330,dy:42})),{x:RX(6),y:165}],
  giv(b){const P=this.D.map(()=>[]);for(let i=1;i<5;i++)P[i].push(b.pop()*2+1);P[0]=b.map(n=>n*2);return P},
  tag:(i,j)=>i>0&&i<5&&j===kb.P[i].length-1,vaek(n){return [1,2,3,4].some(i=>{const t=top1(kb.P[i]);return t!==undefined&&ku(t)===ku(n)&&va(t)>va(n)})},
  kan(k,fra,til){return til===5?this.vaek(k[0]):til>0&&!kb.P[til].length},auto(k,fra){if(this.vaek(k[0]))return 5;if(kb.P[fra].length>1)for(let i=1;i<5;i++)if(!kb.P[i].length)return i;return -1},
  tryk(i){if(i||!kb.P[0].length)return false;kb.husk();for(let q=1;q<5;q++){const n=kb.P[0].pop();kb.P[q].push(n);kb.vend(n,1,q*.08);kb.C[n].w=q*.08;beep(420+q*60,.07,'triangle',.14,560+q*60,q*.08)}return true},efter(){},
  slut(){if(kb.P[5].length===48)return 1;if(kb.P[0].length)return 0;const L=[1,2,3,4];if(L.some(i=>kb.P[i].length&&this.vaek(top1(kb.P[i]))))return 0;return L.some(i=>!kb.P[i].length)&&L.some(i=>kb.P[i].length>1)?0:-1},rest:()=>48-kb.P[5].length,
  ikon(u){[12,25,38,51].forEach((n,i)=>kortTegn(n,-93+i*62,8-Math.abs(Math.sin(u*2.4+i*.7))*9,1,.62))}
},taarn('8-talskabalen','otte',[8,7,6,5,4,3,2,1].map(midt),{b:88,h:66,y:165,z:.9,ikon:[30,13,.3]},'Kun spidsen er åben fra start.',JOKERE),
  taarn('2-tårnskabalen','taarne',[midt(9),...[4,3,2,1].map(n=>[...midt(n).map(x=>x-2),...midt(n).map(x=>x+2)])],{b:80,h:92,y:180,z:.81,ikon:[29,21,.29]},'De to spidser er åbne fra start.')];

const kb={name:'Kabaler',solo:true,rule:'',goal:0,pause:[700,40],tile:['#e8447a','#8f1c44','#fff'],
  KN:{menu:{x:92,y:42,w:148,h:54,t:'Menu'},ny:{x:396,y:42,w:148,h:54,t:'Ny'},fort:{x:560,y:42,w:160,h:54,t:'Fortryd'},regel:{x:694,y:42,w:76,h:54,t:'?'},jok:{x:112,y:905,w:180,h:58,t:''}},
  SL:[{x:235,y:640,w:240,h:74,t:'Spil igen'},{x:515,y:640,w:240,h:74,t:'Vælg kabale'}],
  init(){this.r=null;this.d=null;this.ned=null;this.vis=false;this.t0=T;this.valgt=-1},
  felt:i=>({x:192+i%2*366,y:240+(i/2|0)*292,w:340,h:264}),
  // ---------- en kabale ----------
  vaelg(r){this.r=r;this.t0=T;const g=save.kab&&save.kab[r.id];if(!(g&&this.laes(g)))this.ny();this.vis=false},
  jokere(){const j=this.r.jok;return j?j.includes(save.jok)?save.jok:j[0]:0},
  // gemt spil: kun gyldigt, hvis alle kort er der præcis én gang
  laes(g){if(!Array.isArray(g)||g.length!==this.r.D.length||!g.every(Array.isArray))return false;const a=g.flat(),n=52+this.jokere();if(a.length!==n||new Set(a.map(q=>q>>1)).size!==n||a.some(q=>!Number.isInteger(q)||q<0||q>=n*2))return false;this.start(g);return true},
  ny(){this.start(this.r.giv(shuffle([...Array(52+this.jokere()).keys()])));this.gem();for(let i=0;i<6;i++)beep(300+i*40,.05,'triangle',.12,420+i*40,i*.06)},
  start(P){
    this.op=Array(P.flat().length).fill(0);this.P=P.map(p=>p.map(q=>{this.op[q>>1]=q&1;return q>>1}));this.V=[];this.slut=0;this.arm=this.armJ=0;this.d=null;this.st=0;this.C=[];let i=0;this.selvT=0;
    this.P.forEach(p=>p.forEach(n=>{this.C[n]={x:375,y:1100,ft:-9,w:.15+i++*.012,r:9,a:0}}));
  },
  snap(){return this.P.map(p=>p.map(n=>n*2+this.op[n]))},gem(){save.kab=save.kab||{};if(this.slut)delete save.kab[this.r.id];else save.kab[this.r.id]=this.snap();store()},
  husk(){this.V.push(this.snap());if(this.V.length>300)this.V.shift()},
  fortryd(){if(!this.V.length||this.slut)return;this.V.pop().forEach((p,i)=>{this.P[i]=p.map(q=>{const n=q>>1;if(this.op[n]!==(q&1))this.vend(n,q&1);return n})});beep(500,.09,'triangle',.18,300);this.gem()},
  vend(n,u,w=0){this.op[n]=u;this.C[n].ft=T+w},
  flyt(i,j,til){this.husk();const k=this.P[i].splice(j);this.P[til].push(...k);this.r.efter(i,til);beep(til<6&&this.r.id.startsWith('syv')?660:460,.08,'triangle',.2,til<6?880:560);this.efterTraek()},
  efterTraek(){
    const s=this.r.slut();if(s){this.slut=s;this.st=T;if(s>0){save.kw=save.kw||{};save.kw[this.r.id]=(save.kw[this.r.id]||0)+1;tune([523,659,784,1047,784,1047,1319],.11)}else tune([392,330,262],.16)}this.gem();
  },
  // hvor kort j i bunke i skal ligge
  plads(i,j){
    const d=this.r.D[i],p=this.P[i];if(d.vifte){const f=Math.max(0,p.length-3);return[d.x+Math.max(0,j-f)*27,d.y]}
    if(d.op){const u=p.filter(n=>this.op[n]).length;return j<u?[d.x,d.y-(u-j-(u===p.length?1:0))*38]:[d.x-(j-u)*1.5,d.y-(j-u)*2]}
    if(!d.dy)return[d.x,d.y-Math.min(8,j*.3)];let y=0,s=0;const L=n=>this.op[n]?d.dy:15;p.forEach((n,q)=>{if(q<p.length-1)s+=L(n)});const z=Math.min(1,(980-KH/2-d.y)/Math.max(1,s));for(let q=0;q<j;q++)y+=L(p[q])*z;return[d.x,d.y+y];
  },
  find(p){for(let i=this.P.length-1;i>=0;i--){const d=this.r.D[i],z=d.z||1;for(let j=this.P[i].length-1;j>=0;j--){const [x,y]=this.plads(i,j);if(Math.abs(p.x-x)<KB/2*z+3&&Math.abs(p.y-y)<KH/2*z+3)return[i,j]}if(!d.tom&&Math.abs(p.x-d.x)<KB/2+3&&Math.abs(p.y-d.y)<KH/2+3)return[i,-1]}return null},
  down(p){
    if(this.ned||this.d)return;const N=(k,b)=>{if(hit(b,p)){this.ned={id:p.id,k};beep(520,.07,'triangle',.18,780);return true}};
    if(N('menu',this.KN.menu))return;
    if(!this.r){KABALER.forEach((r,i)=>{if(!this.ned&&hit(this.felt(i),p)){this.ned={id:p.id,k:i};beep(420,.08,'triangle',.18,640)}});return}
    if(this.vis){this.ned={id:p.id,k:'luk'};return}
    if(this.r.jok&&!this.slut&&N('jok',this.KN.jok))return;
    for(const k of ['ny','fort','regel'])if(!(k==='fort'&&(this.r.ingenFortryd||!this.V.length||this.slut))&&N(k,this.KN[k]))return;
    if(this.slut){if(T-this.st>1)this.SL.forEach((b,i)=>this.ned||N('s'+i,b));return}
    if(this.selvT)return;const f=this.find(p);if(!f)return;const [i,j]=f;
    if(j>=0&&this.r.tag(i,j)){const k=this.P[i].slice(j),C=this.C[k[0]];this.d={id:p.id,i,j,k,ox:p.x-C.x,oy:p.y-C.y,x0:p.x,y0:p.y,x:p.x,y:p.y,m:false}}
    else if(this.r.tryk(i))this.efterTraek();else if(j>=0)this.C[this.P[i][this.P[i].length-1]].r=0;
  },
  move(p){const d=this.d;if(!d||d.id!==p.id)return;d.x=p.x;d.y=p.y;if(!d.m&&Math.hypot(p.x-d.x0,p.y-d.y0)>12)d.m=true},
  up(p,cancel){
    const q=this.ned;if(q&&q.id===p.id){this.ned=null;if(!cancel)this.knapTryk(q.k,p);return}
    const d=this.d;if(!d||d.id!==p.id)return;this.d=null;if(cancel)return;let til=-1;
    if(d.m){const x=d.x-d.ox,y=d.y-d.oy;let b=1e9;this.P.forEach((a,i)=>{if(i===d.i)return;const e=this.plads(i,Math.max(0,a.length-1)),D=this.r.D[i],dx=Math.abs(x-e[0]),dy=Math.min(Math.abs(y-e[1]),Math.abs(y-D.y));if(dx<82&&dy<125&&dx+dy*.5<b&&this.r.kan(d.k,d.i,i)){b=dx+dy*.5;til=i}})}
    else til=this.r.auto(d.k,d.i);
    if(til>=0)this.flyt(d.i,d.j,til);else{beep(210,.12,'triangle',.18,150);if(!d.m)for(const n of d.k)this.C[n].r=0}
  },
  knapTryk(k,p){
    if(k==='luk'){this.vis=false;return}const b=typeof k==='number'?this.felt(k):k[0]==='s'?this.SL[+k[1]]:this.KN[k];if(!hit(b,p))return;
    if(k==='menu'){if(this.r){this.r=null;this.t0=T;fx.clear()}else act('menu')}
    else if(typeof k==='number')this.vaelg(KABALER[k]);
    else if(k==='regel')this.vis=true;else if(k==='fort')this.fortryd();
    else if(k==='ny'){if(this.V.length&&!this.slut&&this.arm<=0)this.arm=2.5;else this.ny()}
    else if(k==='jok'){const j=[...this.r.jok].sort((a,b)=>a-b);if(this.V.length&&this.armJ<=0)this.armJ=2.5;else{save.jok=j[(j.indexOf(this.jokere())+1)%j.length];this.ny()}}
    else if(k==='s0')this.ny();else{this.r=null;this.t0=T;fx.clear()}
  },
  update(dt){
    if(!this.r)return;if(this.arm>0)this.arm-=dt;if(this.armJ>0)this.armJ-=dt;const e=1-Math.exp(-15*dt);
    this.P.forEach((p,i)=>p.forEach((n,j)=>{const C=this.C[n];C.r+=dt;if(C.w>0){C.w-=dt;return}let q=this.plads(i,j);const d=this.d,k=d?d.k.indexOf(n):-1;if(k>=0&&d.m){q=[d.x-d.ox,d.y-d.oy+k*(this.r.D[i].dy||0)];C.x=q[0];C.y=q[1];return}const x=C.x;C.x=lerp(C.x,q[0],e);C.y=lerp(C.y,q[1],e);C.a=clamp((C.x-x)/dt/9000,-.12,.12);C.fly=Math.hypot(C.x-q[0],C.y-q[1])>3}));
    if(this.slut>0){this.party=(this.party||0)-dt;if(this.party<=0&&T-this.st<9){this.party=.3;fx.confetti(rnd(100,650),1000,12,-Math.PI/2,1300)}}
    if(!this.slut&&!this.d&&this.r.selv){const s=this.r.selv();if(s){this.selvT+=dt;if(this.selvT>.5){this.selvT=.38;this.flyt(s[0],this.P[s[0]].length-1,s[1])}}else this.selvT=0}else this.selvT=0;
  },
  knapper(L){for(const k of L){const b=this.KN[k],n=this.ned&&this.ned.k===k,dim=k==='fort'&&(!this.V.length||this.slut);c.globalAlpha=dim?.4:1;knap(k==='ny'&&this.arm>0?{...b,t:'Sikker?'}:k==='menu'&&this.r?{...b,t:'Tilbage'}:b,k==='ny'&&this.arm>0?SUN:'#fff','rgba(4,60,30,.6)',INK,n,26);c.globalAlpha=1}},
  draw(){
    bg('kab'+(this.r?this.r.id:''),()=>{
      const g=c.createRadialGradient(375,460,60,375,500,760);g.addColorStop(0,'#35bf66');g.addColorStop(1,'#137a40');c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<11;i++)for(let j=0;j<14;j++)if((i+j)%2)kuloer((i+j*2)%4,i*75,j*75+20,13,'rgba(255,255,255,.055)');
      if(this.r)for(const d of this.r.D){if(d.tom)continue;const z=d.z||1;c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=4;c.fillStyle='rgba(0,60,30,.22)';rr(d.x-KB/2*z+2,d.y-KH/2*z+2,KB*z-4,KH*z-6,14);c.fill();c.stroke();if(d.m==='↻'){c.beginPath();c.lineWidth=7;c.arc(d.x,d.y,20,.6,TAU-.3);c.stroke();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(d.x+31,d.y-16);c.lineTo(d.x+27,d.y+7);c.lineTo(d.x+8,d.y-7);c.fill()}else if(d.m)text(d.m,d.x,d.y,44,'rgba(255,255,255,.35)')}
    });
    if(!this.r){this.valg();return}
    const O=[],F=[],d=this.d;this.P.forEach((p,i)=>{const D=this.r.D[i];p.forEach((n,j)=>{if(!D.dy&&!D.vifte&&!D.op&&j<p.length-3&&!this.C[n].fly)return;const g=d&&d.m&&d.k.includes(n);(g?F:this.C[n].fly?F:O).push([n,D,g])})});if(d&&d.m)F.sort((a,b)=>a[2]-b[2]);
    // lys op, hvor det løftede kort må ligge
    if(d&&d.m)this.P.forEach((p,i)=>{if(i!==d.i&&this.r.kan(d.k,d.i,i)){const D=this.r.D[i],[x,y]=p.length?this.plads(i,p.length-1):[D.x,D.y];O.push(['lys',x,y])}});
    for(const L of [O,F])for(const [n,D,g] of L){
      if(n==='lys'){c.strokeStyle=SUN;c.lineWidth=7;c.globalAlpha=.65+.3*Math.sin(T*8);rr(D-KB/2-2,g-KH/2-2,KB+4,KH+2,15);c.stroke();c.globalAlpha=1;continue}
      const C=this.C[n],q=clamp((T-C.ft)/.26,0,1),u=q<.5?!this.op[n]:!!this.op[n],k=C.ft<0?1:Math.abs(Math.cos(q*Math.PI)),sh=C.r<.4?Math.sin(C.r*45)*7*(1-C.r/.4):0,hop=this.slut>0?Math.abs(Math.sin((T-this.st)*5+C.x*.012))*22*Math.min(1,T-this.st):0;kortTegn((C.ft<0?this.op[n]:u)?n:-1,C.x+sh,C.y-hop,k,(D.z||1)*(g?1.07:1),C.a);
    }
    if(this.r.id==='konge')this.r.D.forEach((D,i)=>{if(i>12)return;const h=this.P[13].length&&va(this.P[13][0])===i;disc(D.x,D.y+KH/2+3,19,'#0c5a33');disc(D.x,D.y+KH/2,19,h?SUN:'#fff');text(VAL[i],D.x,D.y+KH/2+1,22,INK)});
    this.r.D.forEach((D,i)=>{const n=this.P[i].length;if(D.antal){disc(D.x-62,D.y-60,21,'#0c5a33');disc(D.x-62,D.y-63,21,n>3?'#fff':SUN);text(n,D.x-62,D.y-62,23,INK)}});
    if(this.r.jok&&!this.slut){const a=this.armJ>0;knap({...this.KN.jok,t:a?'Nyt spil?':'Jokere: '+this.jokere()},a?SUN:'#eadcff','rgba(4,60,30,.6)','#4c2183',this.ned&&this.ned.k==='jok',25)}
    this.knapper(['menu','ny',...(this.r.ingenFortryd?[]:['fort']),'regel']);text(this.r.navn,244,42,this.r.navn.length>13?17:21,'#fff');
    if(this.slut){const e=elastic((T-this.st-.7)/.7),op=this.slut>0;if(e>0){c.save();c.translate(375,560);c.scale(e,e);c.translate(-375,-560);c.fillStyle='rgba(4,50,25,.35)';rr(75,408,600,310,48);c.fill();c.fillStyle=op?'#b87e00':'#0f3f9e';rr(75,398,600,310,48);c.fill();c.fillStyle=op?SUN:COL[0];rr(75,388,600,310,48);c.fill();blob(375,390,58,0,{rot:0,noShadow:true,crown:op,mood:op?'jubel':'ked',tears:!op});label(op?'Den gik op!':'Den gik ikke op',375,494,op?62:54);text(op?'Det er gang nummer '+save.kw[this.r.id]:this.r.rest()+' kort manglede. Prøv igen!',375,556,26,op?INK:'#fff');this.SL.forEach((b,i)=>knap(b,'#fff','rgba(12,61,39,.4)',INK,this.ned&&this.ned.k==='s'+i,30));c.restore()}}
    if(this.vis){c.fillStyle='rgba(4,45,22,.6)';c.fillRect(0,0,W,H);c.fillStyle='#c9d9b8';rr(60,290,630,440,44);c.fill();c.fillStyle='#fffdf2';rr(60,280,630,440,44);c.fill();text(this.r.navn,375,340,40,INK);wrap(this.r.regel,375,505,550,25,INK);text('Tryk for at lukke',375,682,22,'#1c7a4b')}
  },
  valg(){
    this.knapper(['menu']);label('Vælg kabale',430,44,42);
    KABALER.forEach((r,i)=>{const b=this.felt(i),e=elastic((T-this.t0-i*.06)/.7),n=this.ned&&this.ned.k===i,w=save.kw&&save.kw[r.id],f=save.kab&&save.kab[r.id];c.save();c.translate(b.x,b.y);c.scale(e,e);c.fillStyle='rgba(4,50,25,.35)';rr(-170,-116,340,264,34);c.fill();c.fillStyle='#0c5a33';rr(-170,-124,340,264,34);c.fill();const d=n?8:0;c.fillStyle='#22a957';rr(-170,-132+d,340,264,34);c.fill();c.save();c.translate(0,-38+d);r.ikon(T);c.restore();text(r.navn,0,74+d,30,'#fff');text(f?'Fortsæt spillet':w?'Gået op '+w+(w>1?' gange':' gang'):'For én spiller',0,108+d,20,f?SUN:'#c8f5d5');c.restore()});
  },
  scene(){[[25,-1],[12,0],[51,1]].forEach(([n,k])=>kortTegn(n,k*(62+Math.sin(T*1.6)*10),6+Math.abs(k)*10,1,1.12,k*(.24+Math.sin(T*1.6)*.05)))}
};
