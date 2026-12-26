// ---------- Byggerne ----------
// Kanter: 0 op, 1 højre, 2 ned, 3 venstre. b=by, v=vej, a=å. Kanter, der ikke nævnes, er mark. k=mølle, s=skjold, q=fisk.
const BYGGER_SAET=[
  [2,[['b',0]]],[2,[['b',0],['v',1,3]]],[2,[['b',0],['v',1,2]]],[2,[['b',0],['v',2,3]]],[1,[['b',0],['v',1],['v',2],['v',3]]],
  [1,[['b',0,1]]],[1,[['b',0,1]],{s:1}],[1,[['b',0,1],['v',2,3]]],[1,[['b',0,1],['v',2,3]],{s:1}],[1,[['b',0,2]],{s:1}],[1,[['b',0],['b',2]]],[1,[['b',0],['b',1]]],
  [1,[['b',0,1,3]]],[1,[['b',0,1,3],['v',2]],{s:1}],[1,[['b',0,1,2,3]],{s:1}],
  [3,[['v',0,2]]],[4,[['v',0,1]]],[2,[['v',0],['v',1],['v',2]]],[1,[['v',0],['v',1],['v',2],['v',3]]],
  [2,[],{k:1}],[2,[['v',2]],{k:1}],
  [1,[['a',0,2]]],[1,[['a',0,2]],{q:1}],[1,[['a',0,1]]],[2,[['a',0,1]],{q:1}],[2,[['a',0,2],['v',1,3]]],[1,[['a',0,2],['b',1]]],[1,[['b',0],['a',2]]],[2,[['a',2]]],[1,[['a',0,1],['v',2,3]]]
];
const BYGGER_X=9,BYGGER_Y=7,BYGGER_C=80,BYGGER_X0=15,BYGGER_Y0=220,BYGGER_MID=[[0,-50],[50,0],[0,50],[-50,0]],BYGGER_NAVN={b:'By',v:'Vej',a:'Å',k:'Mølle'};
const bygger={name:'Byggerne',rule:'Læg brikker, så byer, veje og åer passer sammen. Sæt en bygmester på det, du vil eje, og få point, når det er bygget færdigt: by 2 pr. brik, vej og å 1, mølle 9. Landets kant lukker også. Flest point vinder.',goal:0,tile:['#59b84a','#24702a','#fff'],
  init(){
    this.turn=this.first=1-(this.first||0);stor.init(this);this.nr=(this.nr||0)+1;this.B=new Array(BYGGER_X*BYGGER_Y).fill(null);this.lagt=0;this.mand=[6,6];this.svaev=[];this.ph='laeg';this.fing=null;this.sp=null;this.slutT=0;this.sidst=-1;
    this.pose=[];BYGGER_SAET.forEach(([n,f,o],k)=>{for(let i=0;i<n;i++)this.pose.push({k,f:f.map(q=>({t:q[0],e:q.slice(1)})),r:0,m:null,...(o||{})})});shuffle(this.pose);
    const i=this.pose.findIndex(t=>t.k===1);this.saet(this.pose.splice(i,1)[0],3*BYGGER_X+4,0);this.traek();
  },
  // typen på en brik ved kant e, når den er drejet
  kant(t,e,r=t.r){const q=(e-r+4)%4;for(const f of t.f)if(f.e.includes(q))return f.t;return 'm'},
  nabo(i,e){const x=i%BYGGER_X+[0,1,0,-1][e],y=(i/BYGGER_X|0)+[-1,0,1,0][e];return x<0||y<0||x>=BYGGER_X||y>=BYGGER_Y?-1:y*BYGGER_X+x},
  passer(t,i,r){if(this.B[i])return false;let n=0;for(let e=0;e<4;e++){const j=this.nabo(i,e),b=j>=0&&this.B[j];if(!b)continue;n++;if(this.kant(b,(e+2)%4)!==this.kant(t,e,r))return false}return n>0},
  mulige(t){const M={};for(let i=0;i<this.B.length;i++){const L=[0,1,2,3].filter(r=>this.passer(t,i,r));if(L.length)M[i]=L}return M},
  traek(){let smidt=0;while(this.pose.length){this.t=this.pose.pop();this.M=this.mulige(this.t);if(Object.keys(this.M).length){this.ph='laeg';this.sp=null;this.nyT=T;if(smidt)fx.pop('Ny brik!','Ny brik!',60,1);return}smidt++}this.t=null;this.opgoer()},
  saet(t,i,r){t.r=r;t.i=i;this.B[i]=t;this.lagt++},
  // hele det sammenhængende stykke: brikker, åbne ender, bygmestre
  del(i,fi){
    const set=new Set(),st=[[i,fi]],R={t:this.B[i].f[fi].t,br:new Set(),aaben:0,m:[],eks:0};
    while(st.length){const [n,k]=st.pop(),key=n*8+k;if(set.has(key))continue;set.add(key);const t=this.B[n],f=t.f[k];if(!R.br.has(n)){R.br.add(n);if(R.t==='b'&&t.s||R.t==='a'&&t.q)R.eks++}if(t.m&&t.m.f===k)R.m.push(t);
      for(const e0 of f.e){const e=(e0+t.r)%4,j=this.nabo(n,e);if(j<0)continue;const b=this.B[j];if(!b){R.aaben++;continue}const q=((e+2)%4-b.r+4)%4;st.push([j,b.f.findIndex(g=>g.e.includes(q))])}}
    return R;
  },
  moelle(i){let n=1;const x=i%BYGGER_X,y=i/BYGGER_X|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b){const p=x+a,q=y+b;if(p<0||q<0||p>=BYGGER_X||q>=BYGGER_Y||this.B[q*BYGGER_X+p])n++}return n},
  vaerdi(R,faerdig){return R.t==='b'?(R.br.size+R.eks)*(faerdig?2:1):R.br.size+R.eks*(faerdig?2:1)},
  steder(t){const L=[];if(this.mand[this.turn]<1)return L;t.f.forEach((f,k)=>{if(!this.del(t.i,k).m.length)L.push(k)});if(t.k!==undefined&&this.harMoelle(t))L.push(-1);return L},
  harMoelle(t){return !!(BYGGER_SAET[t.k][2]&&BYGGER_SAET[t.k][2].k)},
  // hvor bygmesteren står i brikkens egne koordinater (±50)
  sted(t,k){let x=0,y=0;if(k>=0){const f=t.f[k],n=f.e.length;for(const e of f.e){x+=BYGGER_MID[e][0]/n;y+=BYGGER_MID[e][1]/n}const mod=n===2&&(f.e[1]-f.e[0])===2;if(mod&&f.t!=='b'){x=BYGGER_MID[f.e[0]][0]*.55;y=BYGGER_MID[f.e[0]][1]*.55}else{const z=n===1?.64:f.t==='b'?.8:.55;x*=z;y*=z}}const a=t.r*Math.PI/2;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]},
  midt(i){return[BYGGER_X0+(i%BYGGER_X+.5)*BYGGER_C,BYGGER_Y0+((i/BYGGER_X|0)+.5)*BYGGER_C]},
  stedXY(t,k){const [x,y]=this.midt(t.i),q=this.sted(t,k),z=BYGGER_C/100;return[x+q[0]*z,y+q[1]*z]},
  felt(p){const x=Math.floor((p.x-BYGGER_X0)/BYGGER_C),y=Math.floor((p.y-BYGGER_Y0)/BYGGER_C);return x<0||y<0||x>=BYGGER_X||y>=BYGGER_Y?-1:y*BYGGER_X+x},
  down(p){if(this.done||this.ph==='slut'||stor.down(this,p)||this.fing)return;const q=own(p,this.turn);this.fing={id:p.id,x:p.x,y:p.y,x0:p.x,y0:p.y,brik:this.ph==='laeg'&&!this.sp&&Math.abs(q.x-78)<56&&Math.abs(q.y-845)<56}},
  move(p){if(stor.move(this,p))return;const f=this.fing;if(f&&f.id===p.id){f.x=p.x;f.y=p.y}},
  up(p,cancel){
    if(stor.up(this,p,cancel))return;const f=this.fing;if(!f||f.id!==p.id)return;this.fing=null;if(cancel||this.done)return;const i=this.felt(f);
    if(this.ph==='laeg'){if(i<0||!this.M[i]){if(i>=0&&!this.B[i])beep(160,.12,'sawtooth',.1);return}if(this.sp&&this.sp.i===i)this.drej();else{this.sp={i,n:0,a:0,t:T};beep(420,.07,'triangle',.18,520)}}
    else if(this.ph==='mand'){let b=-1,d=34;const t=this.B[this.sidst];for(const k of this.st){const [x,y]=this.stedXY(t,k),q=Math.hypot(x-f.x,y-f.y);if(q<d){d=q;b=k}else if(b===-1&&k===-1&&0);}if(d<34){t.m={s:this.turn,f:b};this.mand[this.turn]--;t.mt=T;beep(520,.1,'triangle',.2,780);this.taelOp()}}
  },
  drej(){const L=this.M[this.sp.i];if(L.length<2){beep(160,.1,'sawtooth',.08);this.sp.t=T;return}const f=L[this.sp.n];this.sp.n=(this.sp.n+1)%L.length;this.sp.a-=((L[this.sp.n]-f+4)%4)*Math.PI/2;beep(360,.06,'triangle',.16,460)},
  knapper(){
    const y=846,h=60;if(this.ph==='laeg')return this.sp?[{id:'drej',x:385,y,w:140,h,t:'Drej',fs:28,off:this.M[this.sp.i].length<2},{id:'laeg',x:560,y,w:180,h,t:'Læg her!',fs:28,col:SUN}]:[];
    if(this.ph==='mand')return[{id:'ingen',x:540,y,w:220,h,t:'Ingen bygmester',fs:23}];return[];
  },
  valgKnap(id){
    if(id==='drej')this.drej();
    if(id==='laeg'){const {i,n}=this.sp;this.saet(this.t,i,this.M[i][n]);this.sidst=i;this.sp=null;const [x,y]=this.midt(i);fx.ring(x,y,'#fff',70,9);fx.burst(x,y,8,['#fff','#a5e86f'],240,7);beep(190,.12,'triangle',.3,110);this.st=this.steder(this.B[i]);if(this.st.length)this.ph='mand';else this.taelOp()}
    if(id==='ingen')this.taelOp();
  },
  // giv point for et stykke; flest bygmestre får dem, og er der lige mange, får begge
  giv(R,p){const n=[0,0];for(const t of R.m)n[t.m.s]++;const V=n[0]===n[1]?[0,1]:[n[0]>n[1]?0:1];for(const s of V){score[s]+=p;this.punch[s]=0}for(const t of R.m){const [x,y]=this.stedXY(t,t.m.f);this.svaev.push({x,y,s:t.m.s,t:0,mand:true});this.mand[t.m.s]++;t.m=null}const [x,y]=R.xy;V.forEach((s,k)=>this.svaev.push({x:x+(V.length>1?(k?24:-24):0),y,s,t:0,p}));fx.confetti(x,y,14,rnd(0,6),440);return V},
  taelOp(){
    const i=this.sidst,t=this.B[i];let nogen=false;const set=new Set();
    t.f.forEach((f,k)=>{const R=this.del(i,k);if(R.aaben||!R.m.length)return;R.xy=this.stedXY(t,k);this.giv(R,this.vaerdi(R,true));nogen=true});
    this.B.forEach((b,j)=>{if(b&&b.m&&b.m.f===-1&&this.moelle(j)===9){this.giv({m:[b],xy:this.stedXY(b,-1)},9);nogen=true}});
    if(nogen)tune([523,659,784],.08);this.turn=1-this.turn;this.nyTur=T;this.traek();
  },
  opgoer(){this.ph='slut';this.slutT=0;this.ko=this.B.filter(b=>b&&b.m);fx.pop('Sidste optælling','Sidste optælling',62,1.4)},
  update(dt){
    for(const q of this.svaev)q.t+=dt;this.svaev=this.svaev.filter(q=>q.t<1.5);if(this.ph!=='slut'||this.done)return;this.slutT+=dt;if(this.slutT<1.1)return;this.slutT=.5;
    const b=this.ko.find(b=>b.m);if(b){if(b.m.f===-1)this.giv({m:[b],xy:this.stedXY(b,-1)},this.moelle(b.i));else{const R=this.del(b.i,b.m.f);R.xy=this.stedXY(b,b.m.f);this.giv(R,this.vaerdi(R,false))}tune([440,587],.07);return}
    this.done=true;const v=score[0]===score[1]?2:score[0]>score[1]?0:1;finish(v);overIn=2.4;
  },
  tick(dt){stor.tick(this,dt);if(this.sp){const L=this.M[this.sp.i];this.sp.vis=lerp(this.sp.vis===undefined?this.sp.a:this.sp.vis,this.sp.a,1-Math.exp(-16*dt))}},
  // tegner en brik (100×100) om 0,0
  brik(t,r,k=1){
    c.save();c.rotate(r);c.fillStyle='#7fd257';c.fillRect(-50,-50,100.6,100.6);const rn=stor.froe(t.k*31+7);for(let i=0;i<9;i++){const x=rn()*88-44,y=rn()*88-44;c.fillStyle=i%3?'#6ec147':'#97e070';c.beginPath();c.arc(x,y,2+rn()*3,0,TAU);c.fill()}
    const linje=(f,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='butt';c.beginPath();const a=BYGGER_MID[f.e[0]];c.moveTo(a[0]*1.01,a[1]*1.01);if(f.e.length>1){const b=BYGGER_MID[f.e[1]];c.quadraticCurveTo(0,0,b[0]*1.01,b[1]*1.01)}else{const by=t.f.find(g=>g.t==='b'&&g.e.length>2),z=by?.6:.05;c.lineTo(a[0]*z,a[1]*z)}c.stroke()};
    const veje=t.f.filter(f=>f.t==='v'),aaer=t.f.filter(f=>f.t==='a');
    for(const f of aaer){if(f.e.length<2){disc(0,2,21,'#d9c27c');linje(f,27,'#d9c27c');disc(0,2,17,'#38a5ea');linje(f,20,'#38a5ea');oval(-5,-3,7,3,'#8fd4ff',-.3)}else{linje(f,27,'#d9c27c');linje(f,20,'#38a5ea');linje(f,3,'#8fd4ff')}}
    for(const f of veje){linje(f,18,'#b8935a');linje(f,12,'#fff0c4');if(aaer.length&&f.e.length>1&&f.e[1]-f.e[0]===2){c.fillStyle='#8a5312';c.fillRect(-17,-12,34,5);c.fillRect(-17,7,34,5);c.fillStyle='#d79a4a';c.fillRect(-17,-7,34,14);c.fillStyle='#b97a30';for(const x of [-10,-2,6])c.fillRect(x,-7,2.5,14)}}
    if(veje.filter(f=>f.e.length<2).length>1){disc(0,0,14,'#b8935a');disc(0,0,11,'#fff0c4');disc(0,0,5.5,'#38a5ea');disc(-1,-1,2.4,'#c8ecff')}
    for(const f of t.f)if(f.t==='b'){
      const n=f.e.length,P=[[-50.5,-50.5],[50.5,-50.5],[50.5,50.5],[-50.5,50.5]];
      const sti=mur=>{c.beginPath();if(n===4){if(!mur)c.rect(-50.5,-50.5,101,101);return}let e=f.e.find(e=>!f.e.includes((e+3)%4));c.moveTo(...P[e]);for(let g=0;g<4;){const q=(e+g)%4;if(f.e.includes(q)){const m=P[(q+1)%4];mur?c.moveTo(...m):c.lineTo(...m);g++}else{let l=0,sx=0,sy=0;while(l<4&&!f.e.includes((q+l)%4)){sx+=BYGGER_MID[(q+l)%4][0];sy+=BYGGER_MID[(q+l)%4][1];l++}const z=l===1?.3:l===2?-.1:0;c.quadraticCurveTo(sx*z,sy*z,...P[(q+l)%4]);g+=l}}};
      sti(false);c.fillStyle='#f0c27c';c.fill();c.lineCap='round';sti(true);c.strokeStyle='#7d5a3a';c.lineWidth=8;c.stroke();sti(true);c.strokeStyle='#c9a27a';c.lineWidth=4;c.stroke();
      const hus=(x,y,a,col,dk)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle='rgba(80,40,10,.35)';c.fillRect(-8,-4,19,15);c.fillStyle=col;c.fillRect(-9.5,-7,19,7);c.fillStyle=dk;c.fillRect(-9.5,0,19,7);c.fillStyle='#6b3d12';c.fillRect(3,-5,4,4);c.restore()},H=[];
      for(const e of f.e){const m=BYGGER_MID[e],px=m[1]/50,py=m[0]/50;H.push([m[0]*.8-px*17,m[1]*.8-py*17],[m[0]*.8+px*17,m[1]*.8+py*17]);if(n===1)H.push([m[0]*.62,m[1]*.62])}if(n>2)H.push([-13,-6],[13,-6],[0,12]);if(n===2&&f.e[1]-f.e[0]===2)H.push([0,-10],[0,12]);if(n===2&&f.e[1]-f.e[0]!==2)H.push([(BYGGER_MID[f.e[0]][0]+BYGGER_MID[f.e[1]][0])*.4,(BYGGER_MID[f.e[0]][1]+BYGGER_MID[f.e[1]][1])*.4]);
      H.forEach(([x,y],i)=>{const q=[['#f0633a','#c43f1c'],['#ff8a4c','#d15f22'],['#e8503f','#b12c1e']][(i+t.k)%3];hus(x,y,(i*7+t.k)%2?0:Math.PI/2,...q)});
      if(t.s){let x=0,y=0;for(const e of f.e){x+=BYGGER_MID[e][0]/n;y+=BYGGER_MID[e][1]/n}c.save();c.translate(x*.75+(n>2?26:0),y*.75+(n>2?-26:0));c.rotate(-r);c.fillStyle='#24357a';c.beginPath();c.moveTo(-10,-11);c.lineTo(10,-11);c.quadraticCurveTo(11,8,0,14);c.quadraticCurveTo(-11,8,-10,-11);c.fill();star(0,-1,7,SUN);c.restore()}
    }
    if(t.q){const f=aaer[0],st=f.e[1]-f.e[0]===2,x=st?0:14,y=st?20:-14;c.save();c.translate(x,y);c.rotate(-r);oval(0,0,8.5,5.4,'#ff9a1f');c.fillStyle='#ff9a1f';c.beginPath();c.moveTo(-6,0);c.lineTo(-14,-6);c.lineTo(-14,6);c.fill();disc(4,-1.5,1.7,INK);c.restore()}
    if(this.harMoelle(t)){c.save();c.rotate(-r);oval(3,12,20,9,'rgba(20,60,10,.3)');c.fillStyle='#d8cdbb';c.beginPath();c.moveTo(-14,13);c.lineTo(-8,-14);c.lineTo(8,-14);c.lineTo(14,13);c.fill();c.fillStyle='#fffaf0';c.beginPath();c.moveTo(-14,13);c.lineTo(-8,-14);c.lineTo(3,-14);c.lineTo(5,13);c.fill();c.fillStyle='#b5402a';c.beginPath();c.arc(0,-13,10,Math.PI,0);c.fill();c.fillStyle='#6b3d12';c.fillRect(-4,3,7,10);c.restore()}
    c.restore();
  },
  vinger(x,y,k){c.save();c.translate(x,y);c.scale(k,k);c.translate(0,-14);c.rotate(RM?.5:T*1.1+x);c.lineCap='butt';for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillStyle='#6b3d12';c.fillRect(-1.2,0,2.4,27);c.fillStyle='rgba(255,255,255,.92)';c.fillRect(1.2,7,7,19)}disc(0,0,3,'#6b3d12');c.restore()},
  draw(){
    const C=BYGGER_C,X=BYGGER_X0,Y=BYGGER_Y0,Z=C/100,s=this.turn;
    bg('byg'+this.nr+'-'+this.lagt,()=>{
      stor.boelger(0,H,'#2c9fd6','#53b9e8',2);c.fillStyle='rgba(0,50,90,.28)';rr(X-9,Y+4,9*C+18,7*C+18,22);c.fill();c.fillStyle='#c99a45';rr(X-9,Y-9,9*C+18,7*C+24,22);c.fill();c.fillStyle='#ffe6a0';rr(X-9,Y-9,9*C+18,7*C+18,22);c.fill();
      for(let i=0;i<63;i++){const [x,y]=this.midt(i);c.fillStyle=(i%2)?'#f7d98c':'#fbe19b';c.fillRect(x-C/2,y-C/2,C+.5,C+.5)}
      for(const t of this.B)if(t){const [x,y]=this.midt(t.i);c.save();c.translate(x,y);c.scale(Z,Z);this.brik(t,t.r*Math.PI/2);c.strokeStyle='rgba(30,80,20,.28)';c.lineWidth=1.5;c.strokeRect(-50,-50,100,100);c.restore()}
    });
    for(const t of this.B)if(t&&this.harMoelle(t)){const [x,y]=this.midt(t.i);this.vinger(x,y,Z)}
    const f=this.fing;
    if(this.ph==='laeg'&&!this.done){for(const k in this.M){const [x,y]=this.midt(+k);if(this.sp&&this.sp.i===+k)continue;const z=.62+.06*Math.sin(T*4+(+k));c.fillStyle='rgba(255,255,255,.75)';rr(x-C*z/2,y-C*z/2,C*z,C*z,14);c.fill();c.strokeStyle=COL[s];c.lineWidth=5;rr(x-C*z/2,y-C*z/2,C*z,C*z,14);c.stroke()}
      if(this.sp){const [x,y]=this.midt(this.sp.i),z=1+.1*(1-elastic((T-this.sp.t)/.5)),L=this.M[this.sp.i],a=L[0]*Math.PI/2-(this.sp.vis||0);c.fillStyle='rgba(20,50,20,.35)';rr(x-C/2-1,y-C/2+9,C+8,C+4,8);c.fill();c.save();c.translate(x,y-3);c.scale(Z*z*1.06,Z*z*1.06);this.brik(this.t,a);c.restore();if(this.harMoelle(this.t))this.vinger(x,y-3,Z);c.strokeStyle=SUN;c.lineWidth=6;rr(x-C*.54,y-3-C*.54,C*1.08,C*1.08,8);c.stroke()}}
    // bygmestre
    for(const t of this.B)if(t&&t.m){const [x,y]=this.stedXY(t,t.m.f),z=elastic((T-(t.mt||0))/.6);disc(x,y+3,17*z,'rgba(255,255,255,.9)');blob(x,y,13.5*z,t.m.s,{noShadow:true})}
    if(this.ph==='mand'){const t=this.B[this.sidst],[mx,my]=this.midt(t.i);c.strokeStyle='#fff';c.lineWidth=5;rr(mx-C/2-3,my-C/2-3,C+6,C+6,8);c.stroke();for(const k of this.st){const [x,y]=this.stedXY(t,k),z=1+.13*Math.sin(T*6+k*2);disc(x,y+3,17*z,DARK[s]);disc(x,y,17*z,'#fff');disc(x,y,12*z,LITE[s]);stor.vend(this,x,y,()=>text('+',0,1,24,DARK[s]))}}
    if(f&&f.brik&&Math.hypot(f.x-f.x0,f.y-f.y0)>12){c.save();c.translate(f.x,f.y-(s?-50:50));c.globalAlpha=.9;c.scale(.9,.9);this.brik(this.t,0);c.restore()}
    for(const q of this.svaev){if(q.mand){const e=smooth(q.t/.9);if(e>=1)continue;blob(lerp(q.x,q.s?W-250:250,e),lerp(q.y,q.s?155:845,e)-Math.sin(e*Math.PI)*40*(q.s?-1:1),13,q.s,{noShadow:true,mood:'jubel'})}else{const z=elastic(q.t/.6)*(q.t>1.3?(1.5-q.t)*5:1);c.save();c.translate(q.x,q.y-(q.s?-1:1)*q.t*26);if(q.s)c.rotate(Math.PI);c.scale(z,z);label('+'+q.p,0,0,46,'#fff',DARK[q.s]);c.restore()}}
    both(k=>{const me=k===s&&!this.done;c.fillStyle='rgba(8,50,80,.55)';rr(15,794,720,130,26);c.fill();for(let i=0;i<6;i++){const x=158+i*27,til=i<this.mand[k];if(til)blob(x,k===s&&this.sp?846:846,10.5,k,{rot:0,noShadow:true});else disc(x,846,9,'rgba(255,255,255,.16)')}
      if(me&&this.t&&this.ph==='laeg'){const z=.94*elastic((T-this.nyT)/.6);c.save();c.translate(78,846);c.scale(z,z);c.fillStyle='rgba(0,30,50,.5)';rr(-52,-44,106,106,10);c.fill();if(!(f&&f.brik)){this.brik(this.t,k?Math.PI:0);if(this.harMoelle(this.t))this.vinger(0,0,1)}c.restore();if(!this.sp)wrap('Tryk på et hvidt felt, eller træk brikken derhen',535,846,300,22,'#fff')}
      else{text(this.pose.length+(this.ph==='laeg'?1:0)-(this.ph==='laeg'&&!this.t?1:0),78,837,38,'#fff');text('brikker',78,868,18,'rgba(255,255,255,.8)');if(me&&this.ph==='mand')0;else if(!me)text(this.ph==='slut'?'Tæller op …':'Den anden bygger …',535,846,22,'rgba(255,255,255,.7)')}});
    stor.knapper(this);bars(this,this.ph==='mand'?'Bygmester her?':this.ph==='slut'?'Tæller op …':this.sp?'Passer det?':'Læg en brik!');
  },
  scene(){
    if(!bygger.S)bygger.S=[{k:3,f:[{t:'b',e:[0]},{t:'v',e:[2,3]}]},{k:1,f:[{t:'b',e:[0]},{t:'v',e:[1,3]}]},{k:0,f:[{t:'b',e:[0]}]},{k:13,f:[{t:'b',e:[0,1,3]},{t:'v',e:[2]}],s:1}];
    const u=T%4,S=bygger.S;c.save();c.scale(.92,.92);c.save();c.translate(-60,38);bygger.brik(S[1],0);c.restore();c.save();c.translate(-60,-62);bygger.brik(S[3],0);c.restore();
    const q=smooth(u/1.1),ned=u<3.6?0:(u-3.6)*300;c.save();c.translate(lerp(150,41,q),38-Math.sin(q*Math.PI)*30+ned*0);c.rotate((1-q)*1.2);bygger.brik(S[0],0);c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(-50,-50,100,100);c.restore();c.restore();
    const z=elastic((u-1.3)/.6);if(z>0)blob(-56,-52,19*z,0,{rot:0,noShadow:true,mood:u>1.8?'jubel':'glad'});if(u>1.9)label('+6',44,-52,46*elastic((u-1.9)/.6),SUN,DARK[0]);
  }
};
