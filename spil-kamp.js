// ---------- Kortkamp ----------
// Byg dit kortspil undervejs. k: klan (s skov, i ild, h hav, b by, 0 ingen), p: pris, m mønter, a angreb, l liv, t træk kort, v: vagt med så meget skjold,
// b: bonus, når man har mindst to kort i samme klan på bordet, f: pynt på figuren, n: antal i bunken
const KAMP_K=[
  {id:'Skilling',k:0,p:0,m:1,f:'moent'},{id:'Kæp',k:0,p:0,a:1,f:'kaep'},{id:'Sølvpung',k:0,p:3,m:2,f:'pung'},
  {id:'Egernet',k:'s',p:1,m:1,l:1,b:{a:1},f:'oere',n:3},{id:'Rådyret',k:'s',p:2,m:2,b:{l:2},f:'gevir',n:3},{id:'Hyldemor',k:'s',p:3,l:4,b:{t:1},f:'blade',n:2},{id:'Bjørnen',k:'s',p:4,a:4,b:{l:3},f:'oere',n:2},{id:'Gamle Eg',k:'s',p:5,l:2,v:6,f:'blade',n:2},
  {id:'Gnisten',k:'i',p:1,a:2,b:{a:1},f:'flamme',n:3},{id:'Grillmester',k:'i',p:2,a:3,b:{m:1},f:'kok',n:3},{id:'Smeden',k:'i',p:3,m:2,b:{a:3},f:'skaeg',n:2},{id:'Ildvogter',k:'i',p:4,a:2,v:4,f:'hjelm',n:2},{id:'Dragen',k:'i',p:6,a:6,b:{t:1},f:'horn',n:2},
  {id:'Krabben',k:'h',p:1,m:1,a:1,b:{t:1},f:'kloer',n:3},{id:'Fiskeren',k:'h',p:2,m:2,b:{a:2},f:'hat',n:3},{id:'Havfruen',k:'h',p:3,t:2,b:{l:2},f:'haar',n:2},{id:'Muslingen',k:'h',p:3,m:1,v:5,f:'skal',n:2},{id:'Kæmpeblæk',k:'h',p:5,a:3,t:2,b:{a:2},f:'arme',n:2},
  {id:'Bageren',k:'b',p:2,m:1,l:3,b:{m:1},f:'kok',n:3},{id:'Vægteren',k:'b',p:3,a:1,v:4,f:'hjelm',n:2},{id:'Købmanden',k:'b',p:4,m:3,b:{t:1},f:'hat',n:2},{id:'Ridderen',k:'b',p:4,a:3,t:1,b:{a:2},f:'hjelm',n:2},{id:'Dronningen',k:'b',p:7,a:5,m:2,t:1,b:{a:3},f:'krone',n:1}
];
const KAMP_FARVE={0:['#a9a3bd','#6f6a85','#d9d5e6'],s:['#45a53a','#246b1e','#c5eeb2'],i:['#ff7a1f','#b34a00','#ffd9b0'],h:['#17a5b8','#0a6472','#b5edf4'],b:['#9b4be0','#582092','#e2c8ff']},KAMP_LIV=40,KAMP_STORM=16;
const kamp={name:'Kortkamp',rule:'Spil dine kort: mønter køber nye kort i midten, og sværd rammer den anden. To kort i samme farve udløser bonussen nederst på kortet. Vagter skal slås ned først. Den, der løber tør for liv, taber. Fra runde 16 tager en storm liv hver tur.',goal:0,tile:['#5b3fb0','#2f1d6b','#fff'],
  init(){
    this.turn=this.first=1-(this.first||0);stor.init(this);score=[KAMP_LIV,KAMP_LIV];this.nr=0;const D=id=>KAMP_K.find(k=>k.id===id);this.S=[0,1].map(s=>({b:shuffle([1,1,1,1,1,1,1,0,0,0].map(q=>this.nyt(D(q?'Skilling':'Kæp')))),h:[],u:[],p:[],v:[]}));
    this.pose=shuffle(KAMP_K.flatMap(k=>Array.from({length:k.n||0},()=>k)));this.M=[0,1,2,3,4].map(()=>this.tag());this.M.push(this.nyt(D('Sølvpung')));this.m=this.a=0;this.runde=1;this.fly=[];this.kig=[null,null];this.fing=null;this.laas=0;this.slag=null;this.tal=[];
    this.traek(this.first,3);this.traek(1-this.first,5);
  },
  nyt(k,x=375,y=500){return{k,n:++this.nr,x,y,t:T,bon:false}},
  tag(){return this.pose.length?this.nyt(this.pose.pop(),700,500):null},
  traek(s,n){const S=this.S[s];for(let i=0;i<n;i++){if(!S.b.length){if(!S.u.length)return;S.b=shuffle(S.u);S.u=[];for(const q of S.b)q.bon=false}const q=S.b.pop();q.x=s?750-700:700;q.y=s?1000-826:826;q.t=T+i*.07;S.h.push(q);beep(500+i*60,.04,'triangle',.1,600,i*.07)}},
  handX(i,n){const d=Math.min(110,(n>1?612/(n-1):0));return 375-(n-1)*d/2+i*d},
  // plads i ejerens eget koordinatsystem
  plads(q,s){const S=this.S[s];let i=S.h.indexOf(q);if(i>=0)return[this.handX(i,S.h.length),820,1];i=S.v.indexOf(q);if(i>=0)return[56+i*74,634,.62];i=S.p.indexOf(q);if(i>=0){const x0=56+S.v.length*74,d=Math.min(72,(610-x0)/Math.max(1,S.p.length-1));return[x0+i*d,634,.62]}return[700,634,.3]},
  down(p){
    const s=this.turn;if(this.done)return;const side=p.y>748?0:p.y<252?1:-1;if(side===1-s&&!this.kig[side]){this.kig[side]=p.id;beep(700,.05,'sine',.08);return}
    if(this.laas>0||stor.down(this,p)||this.fing)return;this.fing={id:p.id,m:this.ram(p)};
  },
  // hvad ligger der under fingeren: et håndkort eller et kort på torvet
  ram(p){const s=this.turn,q=own(p,s),S=this.S[s];for(let i=S.h.length-1;i>=0;i--){const [x,y]=this.plads(S.h[i],s);if(Math.abs(q.x-x)<53&&Math.abs(q.y-y)<76)return S.h[i]}if(Math.abs(p.y-500)<76)for(let i=0;i<6;i++)if(this.M[i]&&Math.abs(p.x-this.torvX(i))<56)return this.M[i];return null},
  torvX(i){return 80+i*118},
  move(p){stor.move(this,p)},
  up(p,cancel){
    for(const s of [0,1])if(this.kig[s]===p.id)this.kig[s]=null;if(stor.up(this,p,cancel))return;const f=this.fing;if(!f||f.id!==p.id)return;this.fing=null;if(cancel||this.laas>0||this.done||!f.m||this.ram(p)!==f.m)return;
    if(this.S[this.turn].h.includes(f.m))this.spil(f.m);else this.koeb(this.M.indexOf(f.m));
  },
  virk(o,x,y){const s=this.turn,L=[];if(o.m){this.m+=o.m;L.push(['m',o.m])}if(o.a){this.a+=o.a;L.push(['a',o.a])}if(o.l){score[s]=Math.min(60,score[s]+o.l);this.punch[s]=0;L.push(['l',o.l])}L.forEach(([k,n],i)=>this.tal.push({k,n,x:x+(i-(L.length-1)/2)*70,y,t:-i*.08,s}));if(o.t)this.traek(s,o.t)},
  klan(k){const S=this.S[this.turn];return k?S.p.concat(S.v).filter(q=>q.k.k===k).length:0},
  spil(q){
    const s=this.turn,S=this.S[s];S.h.splice(S.h.indexOf(q),1);(q.k.v?S.v:S.p).push(q);q.bon=false;const [x,y]=this.plads(q,s),w=own({x,y},s);beep(300,.08,'triangle',.22,460);this.virk(q.k,w.x,w.y);
    for(const r of S.p)if(!r.bon&&r.k.b&&this.klan(r.k.k)>1){r.bon=true;r.lys=T;const [a,b]=this.plads(r,s),v=own({x:a,y:b},s);fx.ring(v.x,v.y,KAMP_FARVE[r.k.k][0],70,10);this.virk(r.k.b,v.x,v.y);tune([660,880],.06)}
  },
  koeb(i){const q=this.M[i],s=this.turn;if(!q)return;if(this.m<q.k.p){beep(160,.12,'sawtooth',.1);this.nej={q,t:T};return}this.m-=q.k.p;this.S[s].u.push(this.nyt(q.k));this.fly.push({q,x:this.torvX(i),y:500,s,t:0});this.M[i]=i<5?this.tag():this.nyt(q.k,this.torvX(5),500);tune([523,784],.06);fx.burst(this.torvX(i),500,8,[SUN,'#fff'],260,7)},
  knapper(){const S=this.S[this.turn],y=717,h=50,L=[];if(this.laas>0)return L;if(S.h.length)L.push({id:'alle',x:305,y,w:136,h,t:'Spil alle',fs:23,col:'#e2c8ff'});if(this.a)L.push({id:'angrib',x:457,y,w:146,h,t:'Angrib '+this.a+'!',fs:24,col:'#ffb09f'});L.push({id:'slut',x:622,y,w:150,h,t:'Slut tur',fs:24,col:S.h.length?'#fff':SUN});return L},
  valgKnap(id){const S=this.S[this.turn];if(id==='alle'){let n=0;while(S.h.length&&n++<60)this.spil(S.h[0])}if(id==='angrib')this.angrib();if(id==='slut'){if(S.h.some(q=>q.k.a||q.k.m)&&!this.advar){this.advar=true;fx.pop(this.turn?null:'Du har kort igen!',this.turn?'Du har kort igen!':null,58,1.2);return}if(this.a){this.angrib();this.saa=true;if(this.done)return}else this.slut()}},
  // vagterne tager slagene først, den svageste først. Rammer man ikke en vagt helt ned, preller det af
  angrib(){
    const s=this.turn,d=1-s,V=this.S[d].v,faldne=[];V.sort((a,b)=>a.k.v-b.k.v);while(V.length&&this.a>=V[0].k.v){const q=V.shift();this.a-=q.k.v;this.S[d].u.push(q);faldne.push(q)}
    const n=V.length?0:Math.min(this.a,score[d]),blok=V.length>0&&this.a>0;this.a=0;score[d]-=n;this.slag={t:0,n,s,blok,vundet:score[d]<=0,f:faldne.map(q=>q.k.id)};this.laas=1.05;beep(420,.25,'sawtooth',.14,110);
  },
  slut(){
    const s=this.turn,S=this.S[s];S.u.push(...S.p,...S.h);S.p=[];S.h=[];this.m=this.a=0;this.advar=false;this.traek(s,5);if(s!==this.first){this.runde++;if(this.runde===KAMP_STORM)fx.pop('Stormen kommer!','Stormen kommer!',66,1.6)}
    this.turn=1-s;this.nyTur=T;this.laas=.35;const D=this.S[this.turn];for(const q of D.v){const [x,y]=this.plads(q,this.turn),w=own({x,y},this.turn);this.virk(q.k,w.x,w.y)}
    if(this.runde>=KAMP_STORM){const n=this.runde-KAMP_STORM+1;score[this.turn]=Math.max(0,score[this.turn]-n);this.tal.push({k:'l',n:-n,x:375,y:this.turn?150:850,t:0,s:this.turn});if(!score[this.turn])this.vind(1-this.turn)}
  },
  vind(s){if(this.done)return;this.done=true;this.punch[s]=0;finish(s);overIn=2.6;tune([523,659,784,1047],.1);fx.confetti(375,s?200:800,70,s?Math.PI/2:-Math.PI/2,1000)},
  update(dt){
    for(const f of this.fly)f.t+=dt/.55;this.fly=this.fly.filter(f=>f.t<1);for(const t of this.tal)t.t+=dt;this.tal=this.tal.filter(t=>t.t<1);const g=this.slag;
    if(g){const a=g.t;g.t+=dt;if(a<.38&&g.t>=.38){const y=g.s?850:150;fx.shake=g.n?6+Math.min(16,g.n*1.5):3;fx.burst(375,y,g.n?10+g.n*2:6,g.n?['#fff',COL[1-g.s],SUN]:['#c9d3e0','#fff'],500,11);beep(g.n?120:700,.25,g.n?'square':'triangle',.16,g.n?50:500);if(g.n)this.punch[g.s]=0}if(g.t>1.05){this.slag=null;if(g.vundet){this.vind(g.s);return}if(this.saa){this.saa=false;this.slut()}}}
    if(this.laas>0)this.laas-=dt;
  },
  tick(dt){
    stor.tick(this,dt);const k=1-Math.exp(-13*dt);for(const s of [0,1]){const S=this.S[s];for(const q of S.h.concat(S.v,S.p)){if(T<q.t)continue;const [x,y,z]=this.plads(q,s),w=own({x,y},s);q.x=lerp(q.x,w.x,k);q.y=lerp(q.y,w.y,k);q.z=lerp(q.z||.4,z,k)}}
    this.M.forEach((q,i)=>{if(q){q.x=lerp(q.x,this.torvX(i),k);q.y=lerp(q.y,500,k)}});
  },
  ikon(k,x,y,z){c.save();c.translate(x,y);c.scale(z,z);if(k==='m')stor.moent(0,-1,11);if(k==='a'){c.rotate(.7);c.fillStyle='#8b93a6';c.beginPath();c.moveTo(0,-15);c.lineTo(4,-9);c.lineTo(4,5);c.lineTo(-4,5);c.lineTo(-4,-9);c.fill();c.fillStyle='#dfe6f2';c.beginPath();c.moveTo(0,-15);c.lineTo(0,5);c.lineTo(-4,5);c.lineTo(-4,-9);c.fill();c.fillStyle='#b87900';c.fillRect(-8,4,16,4);c.fillStyle='#6b3d12';c.fillRect(-2,8,4,7)}if(k==='l'){c.fillStyle='#e0325a';c.beginPath();c.moveTo(0,11);c.bezierCurveTo(-18,-2,-10,-14,0,-6);c.bezierCurveTo(10,-14,18,-2,0,11);c.fill();oval(-5,-5,3,2,'rgba(255,255,255,.7)',-.6)}if(k==='t'){for(const [a,f] of [[-.25,'#8a7fc0'],[.15,'#fff']]){c.save();c.rotate(a);c.fillStyle='#4a3a90';rr(-8,-11,16,22,3);c.fill();c.fillStyle=f;rr(-6.5,-9.5,13,19,2);c.fill();c.restore()}text('+',1,0,16,'#4a3a90')}c.restore()},
  figur(k){
    const F=KAMP_FARVE[k.k],r=22,f=k.f;
    if(f==='moent'){stor.moent(0,2,23);star(0,2,13,'#fff3b0');return}if(f==='pung'){stor.moent(-13,10,11);oval(3,7,20,17,'#6f6a85');oval(3,4,20,17,'#9fabd6');c.fillStyle='#9fabd6';c.beginPath();c.moveTo(-5,-8);c.lineTo(-9,-20);c.lineTo(15,-20);c.lineTo(11,-8);c.fill();c.fillStyle='#e0402a';c.fillRect(-7,-12,20,5);star(3,6,9,'#fff');return}
    if(f==='kaep'){c.save();c.rotate(.6);c.lineCap='round';for(const [o,col,w] of [[3,'#5a3210',11],[0,'#a8672a',10]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(o,24);c.lineTo(o,-22);c.moveTo(o,-6);c.lineTo(o+12,-16);c.stroke()}c.restore();return}
    const tri=(a,b,d,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.fill()};
    if(f==='oere')for(const q of [-1,1]){disc(q*17,-15,9,F[1]);disc(q*17,-15,5,F[2])}
    if(f==='gevir'){c.strokeStyle='#8a5312';c.lineWidth=4;c.lineCap='round';for(const q of [-1,1]){c.beginPath();c.moveTo(q*9,-16);c.lineTo(q*16,-34);c.moveTo(q*13,-26);c.lineTo(q*24,-29);c.stroke()}}
    if(f==='horn')for(const q of [-1,1]){tri([q*6,-18],[q*20,-12],[q*22,-34],'#fff0c4');tri([q*18,4],[q*18,18],[q*40,-8],F[1])}
    if(f==='kloer')for(const q of [-1,1]){disc(q*30,-6,9,F[0]);c.fillStyle=F[2];c.beginPath();c.moveTo(q*30,-6);c.arc(q*30,-6,10,-Math.PI/2-.4,-Math.PI/2+.4);c.fill();c.strokeStyle=F[1];c.lineWidth=4;c.beginPath();c.moveTo(q*18,8);c.lineTo(q*27,0);c.stroke()}
    if(f==='arme'){c.strokeStyle=F[1];c.lineWidth=7;c.lineCap='round';for(const q of [-1,1])for(const w of [0,1]){c.beginPath();c.moveTo(q*10,12);c.quadraticCurveTo(q*(24+w*8),26-w*10,q*(26+w*10),10-w*18);c.stroke()}}
    if(f==='haar'){oval(0,4,29,27,'#e0402a');oval(-22,16,9,16,'#e0402a');oval(22,16,9,16,'#e0402a')}
    if(f==='skal'){c.fillStyle='#ffc2dc';c.beginPath();c.arc(0,2,33,Math.PI,0);c.fill();c.strokeStyle='#e58ab4';c.lineWidth=3;for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,2);c.lineTo(Math.cos(Math.PI+i*Math.PI/6)*32,2+Math.sin(Math.PI+i*Math.PI/6)*32);c.stroke()}}
    if(f==='blade')for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;disc(Math.cos(a)*21,Math.sin(a)*21,10,i%2?'#2b8f45':'#45b05a')}
    if(f==='flamme'){tri([-18,-6],[18,-6],[-7,-36],'#ffb52e');tri([-10,-6],[20,-6],[12,-31],'#ff5a1f')}
    disc(0,4,r,F[1]);disc(0,0,r,F[0]);oval(-9,-13,6,3,'rgba(255,255,255,.6)',-.6);
    const t0=T;T=.6;face(r,0,{mood:f==='horn'||f==='hjelm'?'sur':k.id==='Hyldemor'||f==='haar'||f==='krone'?'glad':'glad',ph:0},0);T=t0;
    if(f==='haar'){c.fillStyle='#e0402a';c.beginPath();c.arc(0,-3,23,Math.PI*1.08,-Math.PI*.08);c.quadraticCurveTo(0,-16,-22,-8);c.fill();star(13,-19,7,SUN)}
    if(f==='kok'){c.fillStyle='#fff';c.fillRect(-13,-26,26,10);disc(-11,-29,8,'#fff');disc(0,-32,10,'#fff');disc(11,-29,8,'#fff')}
    if(f==='hat'){oval(0,-15,25,6,'#5a3210');c.fillStyle='#8a5a2b';c.beginPath();c.moveTo(-14,-16);c.quadraticCurveTo(-12,-36,0,-35);c.quadraticCurveTo(12,-36,14,-16);c.fill();c.fillStyle='#e0402a';c.fillRect(-14,-21,28,5)}
    if(f==='hjelm'){c.fillStyle='#8b93a6';c.beginPath();c.arc(0,-6,24,Math.PI,0);c.fill();c.fillStyle='#c3cad9';c.beginPath();c.arc(-2,-8,20,Math.PI,0);c.fill();c.fillStyle='#8b93a6';c.fillRect(-25,-9,50,6);c.fillStyle='#e0402a';c.beginPath();c.moveTo(0,-28);c.quadraticCurveTo(18,-42,22,-24);c.quadraticCurveTo(12,-28,0,-25);c.fill()}
    if(f==='skaeg'){c.fillStyle='#6b3d12';c.beginPath();c.moveTo(-20,6);c.quadraticCurveTo(-16,32,0,32);c.quadraticCurveTo(16,32,20,6);c.quadraticCurveTo(0,16,-20,6);c.fill()}
    if(f==='krone'){c.fillStyle='#d99a00';c.beginPath();c.moveTo(-16,-14);c.lineTo(-20,-36);c.lineTo(-8,-26);c.lineTo(0,-40);c.lineTo(8,-26);c.lineTo(20,-36);c.lineTo(16,-14);c.fill();c.fillStyle=SUN;c.beginPath();c.moveTo(-16,-17);c.lineTo(-20,-39);c.lineTo(-8,-29);c.lineTo(0,-43);c.lineTo(8,-29);c.lineTo(20,-39);c.lineTo(16,-17);c.fill();disc(0,-23,3.5,'#e0402a')}
  },
  // hvert kort tegnes én gang i et lille billede og genbruges
  billede(id){
    this.bil=this.bil||{};const Q=Math.max(1,Math.min(3,cv.width/W))*1.15,key=id+Q.toFixed(2);if(this.bil[key])return this.bil[key];const o=document.createElement('canvas');o.width=Math.ceil(120*Q);o.height=Math.ceil(166*Q);const old=c;c=o.getContext('2d');c.scale(Q,Q);c.translate(60,80);
    c.fillStyle='rgba(20,5,50,.3)';rr(-52,-66,106,148,13);c.fill();
    if(id==='bag'){c.fillStyle='#2f1d6b';rr(-52,-72,104,148,13);c.fill();c.fillStyle='#7a5ad0';rr(-52,-74,104,146,13);c.fill();c.fillStyle='#5b3fb0';rr(-45,-67,90,132,9);c.fill();for(let i=0;i<4;i++)for(let j=0;j<6;j++)if((i+j)%2)star(-33+i*22,-55+j*22,7,'#7a5ad0');disc(0,-1,24,'#2f1d6b');disc(0,-3,24,SUN);star(0,-3,16,'#fff')}
    else{const k=KAMP_K.find(k=>k.id===id),F=KAMP_FARVE[k.k];c.fillStyle=F[1];rr(-52,-72,104,148,13);c.fill();c.fillStyle=F[0];rr(-52,-74,104,146,13);c.fill();c.fillStyle='#fffdf2';rr(-46,-68,92,134,9);c.fill();c.fillStyle=F[2];rr(-46,-68,92,66,9);c.fill();c.fillRect(-46,-20,92,18);oval(0,-10,27,6,'rgba(0,0,0,.12)');c.save();c.translate(k.f==='kloer'?2:4,-31);c.scale(.86,.86);this.figur(k);c.restore();
      c.fillStyle=F[1];c.fillRect(-46,-3,92,19);stor.passer(id,0,7.5,86,15,'#fff');
      const L=['m','a','l','t'].filter(q=>k[q]),b=k.b&&['m','a','l','t'].find(q=>k.b[q]),y=b?30:40;L.forEach((q,i)=>{const x=(i-(L.length-1)/2)*(L.length>2?30:41);this.ikon(q,x-(L.length>2?7:9),y,L.length>2?.72:.92);text(k[q],x+(L.length>2?8:12),y+1,L.length>2?18:23,INK)});
      if(b){c.fillStyle=F[2];rr(-42,45,84,19,8);c.fill();for(const q of [-30,-23])disc(q,54.5,5.5,q===-30?F[1]:F[0]);text(':',-13,53,15,F[1]);this.ikon(b,3,54.5,.62);text('+'+k.b[b],24,55.5,16,F[1])}
      if(k.p){stor.moent(-39,-60,14);text(k.p,-39,-59,18,'#7a4b00')}if(k.v){c.fillStyle='#24357a';c.beginPath();c.moveTo(25,-73);c.lineTo(51,-73);c.quadraticCurveTo(53,-49,38,-41);c.quadraticCurveTo(23,-49,25,-73);c.fill();c.fillStyle='#6fa8ff';c.beginPath();c.moveTo(28,-70);c.lineTo(48,-70);c.quadraticCurveTo(50,-51,38,-45);c.quadraticCurveTo(26,-51,28,-70);c.fill();text(k.v,38,-59,17,'#fff')}}
    c=old;return this.bil[key]=o;
  },
  kort(id,x,y,z,a,sx=1){c.save();c.translate(x,y);c.rotate(a);c.scale(z*sx,z);c.drawImage(this.billede(id),-60,-80,120,166);c.restore()},
  draw(){
    const s=this.turn,S=this.S,rot=this.vt*Math.PI;
    bg('kamp',()=>{c.fillStyle='#3d2a86';c.fillRect(0,0,W,H);for(let i=0;i<13;i++)for(let j=0;j<17;j++)if((i+j)%2){c.fillStyle='#45309a';c.save();c.translate(i*64,j*62);c.rotate(Math.PI/4);c.fillRect(-21,-21,42,42);c.restore()}c.fillStyle='rgba(20,5,60,.4)';rr(10,414,730,180,28);c.fill();c.fillStyle='#8a5a2b';rr(10,410,730,176,28);c.fill();c.fillStyle='#b97a3e';rr(10,406,730,174,28);c.fill();c.fillStyle='#a56a32';for(const y of [440,476,512,548])c.fillRect(16,y,718,3)});
    // torvet i midten
    this.M.forEach((q,i)=>{const x0=this.torvX(i);if(!q){c.fillStyle='rgba(60,30,0,.25)';rr(x0-50,428,100,142,13);c.fill();return}const raad=this.m>=q.k.p&&!this.done,nej=this.nej&&this.nej.q===q&&T-this.nej.t<.4?Math.sin(T*60)*5:0,op=raad&&this.laas<=0?Math.sin(T*5+i)*2.5+5:0;if(raad){c.fillStyle=SUN;c.globalAlpha=.75+.25*Math.sin(T*5);c.save();c.translate(q.x,q.y);c.rotate(rot);rr(-57,-79-op,114,158,17);c.fill();c.restore();c.globalAlpha=1}c.save();c.translate(q.x+nej,q.y);c.rotate(rot);this.kort(q.k.id,0,-op,1,0);c.restore()});
    for(const k of [1-s,s]){const D=S[k],me=k===s,a0=k?Math.PI:0;
      for(const q of D.v.concat(D.p)){const ly=q.lys&&T-q.lys<.6?1+.25*Math.sin((T-q.lys)/.6*Math.PI):1;this.kort(q.k.id,q.x,q.y,(q.z||.62)*ly,a0)}
      const aaben=me||this.kig[k]!==null;D.h.forEach((q,i)=>{if(T<q.t)return;const n=D.h.length,vip=(i-(n-1)/2)*.025,o=own({x:q.x,y:q.y},k),l=me&&!this.done?Math.sin(T*3+i)*2:0,w=own({x:o.x,y:o.y+Math.abs(i-(n-1)/2)*3+l},k);
        // vendes, når turen skifter
        const u=clamp((T-this.nyTur)/.35-i*.12,0,1),fl=this.kig[k]!==null?1:Math.abs(Math.cos(u*Math.PI)),forside=me?u>.5:aaben;this.kort(forside?q.k.id:'bag',w.x,w.y,q.z||1,a0+vip,Math.max(.04,me?fl:u<1&&this.kig[k]===null&&this.nyTur>0?fl:1))})}
    for(const f of this.fly){const e=smooth(f.t),w=own({x:712,y:634},f.s);this.kort(f.q.k.id,lerp(f.x,w.x,e),lerp(f.y,w.y,e)-Math.sin(e*Math.PI)*30*(f.s?-1:1),lerp(1,.3,e),(f.s?Math.PI:0)+e*.5)}
    both(k=>{const D=S[k],me=k===s&&!this.done;c.fillStyle='rgba(20,5,60,.5)';rr(668,592,74,86,14);c.fill();text(D.b.length,705,611,24,'#fff');text('bunke',705,630,13,'rgba(255,255,255,.7)');text(D.u.length,705,650,20,'#fff');text('brugt',705,667,13,'rgba(255,255,255,.7)');
      if(me){c.fillStyle='rgba(20,5,60,.5)';rr(18,692,206,50,25);c.fill();this.ikon('m',46,717,1.25);text(this.m,84,719,32,'#fff');this.ikon('a',140,717,1.25);text(this.a,180,719,32,'#fff')}
      else if(!this.done){text(this.kig[k]!==null?'Dine næste kort':'Hold på dine kort for at kigge',375,718,22,'rgba(255,255,255,.75)')}});
    if(this.slag){const g=this.slag,k=clamp(g.t/.38,0,1),y0=g.s?330:670,y1=g.s?170:830;if(k<1){for(let i=0;i<Math.min(7,1+(g.n||3));i++){c.save();c.translate(375+(i-(Math.min(7,1+(g.n||3))-1)/2)*52,lerp(y0,1000-y1,smooth(k)));c.rotate(g.s?Math.PI:0);c.rotate(-.7);this.ikon('a',0,0,2.6);c.restore()}}else{stor.vend(this,375,500,()=>{const z=elastic((g.t-.38)/.5);c.scale(z,z);label(g.n?'−'+g.n+' liv!':g.blok?'Vagten holder!':'Vagt væltet!',0,0,g.n?92:62,g.n?SUN:'#fff',DARK[g.s])})}}
    for(const t of this.tal)if(t.t>0){const e=t.t;c.save();c.translate(t.x,t.y+(t.s?1:-1)*e*46);if(t.s)c.rotate(Math.PI);const z=elastic(e/.5)*(e>.8?(1-e)*5:1);c.scale(z,z);this.ikon(t.k,-17,0,1.3);label((t.n>0?'+':'')+t.n,17,0,34,'#fff','#2f1d6b');c.restore()}
    stor.knapper(this);bars(this,this.slag?'Angreb!':this.a&&!S[s].h.length?'Angrib!':S[s].h.length?'Spil dine kort!':this.m&&this.M.some(q=>q&&q.k.p<=this.m)?'Køb et kort!':'Færdig?');
  },
  scene(){
    const u=T%4,q=smooth((u-.4)/.6);[['Egernet',-1],['Dragen',0],['Havfruen',1]].forEach(([id,i])=>{const l=i===0?q*10+Math.sin(T*3)*2:0;kamp.kort(id,i*66,(i?8:-6)-l,i?.92:1.08,i*.16,1)});if(u>1.4){const z=elastic((u-1.4)/.6);kamp.ikon('a',96,-52,1.7*z);label('6',122,-50,38*z,'#fff','#2f1d6b')}
  }
};
