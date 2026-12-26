const $=i=>document.getElementById(i), W=750, H=1000, TAU=Math.PI*2;
const INK='#0c3d27', SUN='#ffd21f', GREEN='#1fa552';
// spiller 1 er blå og sidder nederst, spiller 2 er rød og sidder øverst
const COL=['#1d6bf0','#f0402e'], DARK=['#0f3f9e','#9c1c10'], LITE=['#6fb0ff','#ff8a6b'], NAME=['Spiller 1','Spiller 2'];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,k)=>a+(b-a)*k, rnd=(a,b)=>a+Math.random()*(b-a);
const outBack=x=>{x=clamp(x,0,1);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};
const elastic=x=>x<=0?0:x>=1?1:Math.pow(2,-9*x)*Math.sin((x*10-.75)*TAU/3)+1;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
let T=0;

// på en telefon skal der ikke stå "iPad'en"
const TLF=Math.min(screen.width,screen.height)<600,enhed=s=>TLF&&typeof s==='string'&&s.includes('iPad')?s.replace(/iPad'en/g,'telefonen').replace(/iPad/g,'telefon'):s;

// ---------- gemt stilling ----------
let save={t:[0,0],snd:true,rec:0};
try{const s=JSON.parse(localStorage.getItem('bordduel'));if(s&&Array.isArray(s.t))save={t:[s.t[0]|0,s.t[1]|0],snd:s.snd!==false,rec:s.rec|0,kab:s.kab&&typeof s.kab==='object'?s.kab:{},mj:s.mj&&s.mj.spil&&s.mj.bedst?{spil:s.mj.spil,bedst:s.mj.bedst}:undefined,kro:s.kro,fane:s.fane,dyb:s.dyb,slim:s.slim,fest:s.fest,jok:s.jok|0,kw:s.kw&&typeof s.kw==='object'?s.kw:{}}}catch(e){}
function store(){try{localStorage.setItem('bordduel',JSON.stringify(save))}catch(e){}}
function showMenu(){$('t0').textContent=save.t[0];$('t1').textContent=save.t[1];$('snd').textContent='Lyd: '+(save.snd?'til':'fra')}

// ---------- lyd ----------
let ac=null;
function unlock(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch(e){}}
addEventListener('pointerup',unlock,true);addEventListener('touchend',unlock,true);
function beep(f,d=.08,type='sine',v=.2,to=f,at=0){
  if(!save.snd||!ac||ac.state!=='running')return;
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02);
}
const tune=(a,gap=.09,type='triangle')=>a.forEach((f,i)=>beep(f,.2,type,.22,f,i*gap));

// ---------- tegnehjælp ----------
const cv=$('cv'),main=cv.getContext('2d');let c=main;
const FONT='Fredoka,ui-rounded,"Arial Rounded MT Bold",sans-serif';
function text(s,x,y,size,col,align='center'){s=enhed(s);c.font='700 '+size+'px '+FONT;c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)}
// tyk tegnefilmstekst med dybde
function label(s,x,y,size,col='#fff',deep=INK){
  c.font='700 '+size+'px '+FONT;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.strokeStyle=c.fillStyle=deep;c.lineWidth=size*.17;c.strokeText(s,x,y+size*.09);c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);
}
function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()}
function oval(x,y,rx,ry,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),a,0,TAU);c.fill()}
function rr(x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function rays(x,y,R,col,a,n=14,sp=.12){
  c.globalAlpha=a;c.fillStyle=col;c.beginPath();const o=RM?0:T*sp;
  for(let i=0;i<n;i++){const q=o+i*TAU/n;c.moveTo(x,y);c.lineTo(x+Math.cos(q)*R,y+Math.sin(q)*R);c.lineTo(x+Math.cos(q+Math.PI/n)*R,y+Math.sin(q+Math.PI/n)*R)}
  c.fill();c.globalAlpha=1;
}
function star(x,y,r,col,a=0){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const q=a-Math.PI/2+i*Math.PI/5,k=i%2?r*.48:r;c.lineTo(x+Math.cos(q)*k,y+Math.sin(q)*k)}c.closePath();c.fill()}
// et rør: mørk underside, farve, lysstribe
function tube(pts,w,s,sh=true){
  const go=(dx,dy,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0]+dx,q[1]+dy):c.moveTo(q[0]+dx,q[1]+dy));c.stroke()};
  c.lineCap=c.lineJoin='round';if(sh)go(w*.3,w*.75,'rgba(5,40,22,.28)',w);go(0,w*.28,DARK[s],w);go(0,0,COL[s],w);go(-w*.08,-w*.18,LITE[s],w*.26);
}
// tegn det samme set fra begge spilleres side
function both(fn){fn(0);c.save();c.translate(W,H);c.rotate(Math.PI);fn(1);c.restore()}
const sideOf=y=>y>=H/2?0:1;
// baggrunde tegnes én gang og genbruges
let bgc={};
function bg(key,fn){
  if(bgc.key!==key||bgc.w!==cv.width){
    const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const old=c;c=o.getContext('2d');c.scale(cv.width/W,cv.width/W);fn();c=old;bgc={key,w:cv.width,o};
  }
  c.drawImage(bgc.o,0,0,W,H);
}

// ---------- figurerne ----------
// mood: glad, jubel, ked, bange, sur, svimmel, sover
function face(r,s,o,rot){
  const mood=o.mood||'glad',t=T+s*1.7+(o.ph||0),ey=-r*.12,ex=r*.35;
  let lx=0,ly=0;if(o.look){const a=Math.atan2(o.look[1],o.look[0])-rot,d=Math.min(1,Math.hypot(o.look[0],o.look[1])/60);lx=Math.cos(a)*r*.12*d;ly=Math.sin(a)*r*.12*d}
  c.lineCap=c.lineJoin='round';c.lineWidth=r*.09;
  oval(-r*.62,r*.24,r*.14,r*.09,'rgba(255,255,255,.28)');oval(r*.62,r*.24,r*.14,r*.09,'rgba(255,255,255,.28)');
  const blink=(t%3.3)<.13&&mood!=='bange';
  for(const k of [-1,1]){
    const x=ex*k;c.strokeStyle='#10231a';
    if(mood==='svimmel'){c.strokeStyle='#fff';c.beginPath();c.moveTo(x-r*.15,ey-r*.15);c.lineTo(x+r*.15,ey+r*.15);c.moveTo(x+r*.15,ey-r*.15);c.lineTo(x-r*.15,ey+r*.15);c.stroke()}
    else if(mood==='jubel'){c.strokeStyle='#fff';c.lineWidth=r*.12;c.beginPath();c.arc(x,ey+r*.08,r*.18,Math.PI,0);c.stroke();c.lineWidth=r*.09}
    else if(mood==='sover'||blink){c.strokeStyle='#fff';c.beginPath();c.arc(x,ey,r*.17,.2,Math.PI-.2);c.stroke()}
    else{
      const big=mood==='bange'?1.2:1;oval(x,ey,r*.25*big,r*.31*big,'#fff');disc(x+lx,ey+ly,r*(mood==='bange'?.09:.145),'#10231a');disc(x+lx-r*.05,ey+ly-r*.06,r*.045,'#fff');
      if(mood==='sur'||mood==='ked'){c.strokeStyle=DARK[s];c.lineWidth=r*.11;const q=mood==='sur'?1:-1;c.beginPath();c.moveTo(x-k*r*.24,ey-r*.34+q*r*.1);c.lineTo(x+k*r*.24,ey-r*.34-q*r*.1);if(q>0){c.moveTo(x-k*r*.24,ey-r*.24)}c.stroke();c.lineWidth=r*.09}
    }
  }
  const my=r*.36;c.strokeStyle='#10231a';
  if(mood==='jubel'||o.open){c.fillStyle='#5a0f1c';c.beginPath();c.moveTo(-r*.32,my-r*.04);c.quadraticCurveTo(0,my+r*.05,r*.32,my-r*.04);c.quadraticCurveTo(r*.26,my+r*.42,0,my+r*.42);c.quadraticCurveTo(-r*.26,my+r*.42,-r*.32,my-r*.04);c.fill();oval(0,my+r*.28,r*.15,r*.09,'#ff8fa0')}
  else if(mood==='bange')oval(0,my+r*.1,r*.12,r*.16,'#5a0f1c');
  else if(mood==='ked'||mood==='svimmel'){c.beginPath();c.arc(0,my+r*.26,r*.2,Math.PI+.3,-.3);c.stroke()}
  else if(mood==='sur'){c.beginPath();c.moveTo(-r*.2,my+r*.08);c.lineTo(-r*.07,my+r*.02);c.lineTo(r*.07,my+r*.1);c.lineTo(r*.2,my+r*.03);c.stroke()}
  else if(mood==='sover')oval(0,my+r*.04,r*(.08+.03*Math.sin(t*2)),r*(.08+.03*Math.sin(t*2)),'#5a0f1c');
  else{c.beginPath();c.arc(0,my-r*.12,r*.24,.35,Math.PI-.35);c.stroke()}
}
function blob(x,y,r,s,o={}){
  const rot=o.rot===undefined?(s?Math.PI:0):o.rot,t=T+s*1.3;
  c.save();c.translate(x,y);
  if(o.vel){const v=Math.min(.28,Math.hypot(o.vel[0],o.vel[1])/7000),a=Math.atan2(o.vel[1],o.vel[0]);c.rotate(a);c.scale(1+v,1-v*.7);c.rotate(-a)}
  c.rotate(rot);
  if(!o.noShadow)oval(r*.1,r*.42+(o.lift||0),r*1.05,r*.92,'rgba(5,40,22,.25)');
  if(o.sy)c.transform(2-o.sy,0,0,o.sy,0,r*(1-o.sy));
  if(o.crown){c.save();c.translate(0,-r*1.02);c.rotate(Math.sin(t*3)*.08);c.fillStyle='#d99a00';c.beginPath();c.moveTo(-r*.5,r*.18);c.lineTo(-r*.6,-r*.42);c.lineTo(-r*.25,-r*.1);c.lineTo(0,-r*.58);c.lineTo(r*.25,-r*.1);c.lineTo(r*.6,-r*.42);c.lineTo(r*.5,r*.18);c.fill();c.translate(0,-r*.07);c.fillStyle=SUN;c.fill();for(const q of [[-.6,-.44],[0,-.6],[.6,-.44]])disc(q[0]*r,q[1]*r,r*.09,'#fff');c.restore()}
  else if(s){for(const k of [-1,1]){oval(k*r*.55,-r*.8,r*.25,r*.3,DARK[1],k*.5);oval(k*r*.55,-r*.84,r*.22,r*.26,COL[1],k*.5);oval(k*r*.55,-r*.82,r*.1,r*.14,'#ffb39f',k*.5)}}
  else{const w=Math.sin(t*2.6)*.16;c.lineCap='round';c.strokeStyle=DARK[0];c.lineWidth=r*.17;c.beginPath();for(const k of [-.55,0,.5]){c.moveTo(0,-r*.8);c.quadraticCurveTo(k*r*.3,-r*1.2,(k+w)*r*.8,-r*(1.42-Math.abs(k)*.3))}c.stroke()}
  disc(0,r*.17,r,DARK[s]);
  const g=c.createRadialGradient(-r*.35,-r*.45,r*.1,0,0,r*1.05);g.addColorStop(0,LITE[s]);g.addColorStop(.55,COL[s]);g.addColorStop(1,COL[s]);disc(0,0,r,g);
  oval(-r*.45,-r*.62,r*.24,r*.12,'rgba(255,255,255,.65)',-.6);
  face(r,s,o,rot);
  if(o.sweat){const q=(t*1.6)%1;c.fillStyle='#bfe9ff';c.beginPath();c.arc(r*.85,-r*.4+q*r*.7,r*.11,0,Math.PI);c.lineTo(r*.85,-r*.68+q*r*.7);c.fill()}
  if(o.tears)for(const k of [-1,1]){const q=(t*1.4+k*.25+1)%1;c.globalAlpha=1-q;disc(k*r*(.45+q*.55),r*(.1+q*q*.95),r*.11,'#bfe9ff');c.globalAlpha=1}
  c.restore();
}

// ---------- effekter ----------
const PARTY=[SUN,'#fff','#7ee04b','#ff8fc0','#6fb0ff','#ff8a6b'];
const fx={p:[],r:[],pops:[],shake:0,stop:0,
  clear(){this.p=[];this.r=[];this.pops=[];this.shake=this.stop=0},
  burst(x,y,n,cols,v=420,size=9,g=0){for(let i=0;i<n&&this.p.length<260;i++){const a=rnd(0,TAU),k=rnd(.25,1)*v;this.p.push({x,y,vx:Math.cos(a)*k,vy:Math.sin(a)*k,s:rnd(.6,1.2)*size,l:rnd(.4,.8),t:0,c:cols[i%cols.length],g,k:0,a:0,w:0})}},
  confetti(x,y,n,dir,v=900){for(let i=0;i<n&&this.p.length<260;i++){const a=dir+rnd(-.75,.75),k=rnd(.3,1)*v;this.p.push({x,y,vx:Math.cos(a)*k,vy:Math.sin(a)*k,s:rnd(9,17),l:rnd(1.1,2.1),t:0,c:PARTY[i%6],g:0,k:1+(i%3===0),a:rnd(0,6),w:rnd(-9,9)})}},
  ring(x,y,col,R=90,w=12){this.r.push({x,y,c:col,R,w,t:0})},
  pop(a,b,size=120,life=1){this.pops=[{m:[a,b],size,life,t:0}]},
  update(dt){
    this.shake=RM?0:this.shake*Math.exp(-9*dt);
    for(const p of this.p){p.t+=dt;const f=Math.exp(-(p.k?2.6:3.5)*dt);p.vx*=f;p.vy=p.vy*f+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt}
    this.p=this.p.filter(p=>p.t<p.l);for(const r of this.r)r.t+=dt*2.6;this.r=this.r.filter(r=>r.t<1);for(const q of this.pops)q.t+=dt;this.pops=this.pops.filter(q=>q.t<q.life);
  },
  draw(){
    for(const r of this.r){const e=1-Math.pow(1-r.t,3);c.globalAlpha=1-r.t;c.strokeStyle=r.c;c.lineWidth=r.w*(1-r.t)+1;c.beginPath();c.arc(r.x,r.y,r.R*e,0,TAU);c.stroke()}
    for(const p of this.p){const q=1-p.t/p.l;c.globalAlpha=Math.min(1,q*3);
      if(p.k===0)disc(p.x,p.y,p.s*q,p.c);else if(p.k===2)star(p.x,p.y,p.s*.8,p.c,p.a);
      else{c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,Math.cos(p.t*9+p.w));c.fillStyle=p.c;c.fillRect(-p.s*.5,-p.s*.32,p.s,p.s*.64);c.restore()}}
    c.globalAlpha=1;
    for(const q of this.pops)both(s=>{if(!q.m[s])return;const k=elastic(q.t/.7)*(q.t>q.life-.15?Math.max(0,(q.life-q.t)/.15):1);c.save();c.translate(375,700);c.rotate(Math.sin(q.t*7)*.03-.04);c.scale(k,k);label(q.m[s],0,0,q.size,'#fff',DARK[s]);c.restore()});
  }
};

// ---------- fælles for de nye spil ----------
const own=(p,s)=>s?{x:W-p.x,y:H-p.y}:{x:p.x,y:p.y};
const bounce=x=>{x=clamp(x,0,1);const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function wrap(s,x,y,w,size,col){
  c.font='700 '+size+'px '+FONT;const L=[];let l='';
  for(const q of enhed(s).split(' ')){const t=l?l+' '+q:q;if(l&&c.measureText(t).width>w){L.push(l);l=q}else l=t}L.push(l);
  L.forEach((t,i)=>text(t,x,y+(i-(L.length-1)/2)*size*1.18,size,col));
}
// en tyk knap tegnet på lærredet; b={x,y,w,h,t}, x og y er midten
function knap(b,col='#fff',deep='rgba(12,61,39,.45)',fg=INK,down=false,size=30){
  const d=down?7:0,r=Math.min(26,b.h/2);c.fillStyle=deep;rr(b.x-b.w/2,b.y-b.h/2+8,b.w,b.h,r);c.fill();c.fillStyle=col;rr(b.x-b.w/2,b.y-b.h/2+d,b.w,b.h,r);c.fill();text(b.t,b.x,b.y+d+2,size,fg);
}
const hit=(b,p)=>Math.abs(p.x-b.x)<b.w/2+8&&Math.abs(p.y-b.y)<b.h/2+8;
// nedtælling 3-2-1; giver true, så længe der tælles
function count(g,dt){
  if(g.cd<=0)return false;const a=Math.ceil(g.cd/.7);if(g.cd>=2.1)beep(440,.14,'triangle',.2);g.cd-=dt;const b=Math.ceil(g.cd/.7);
  if(a!==b)beep(b>0?440:880,.14,'triangle',.2);if(g.cd<=0)fx.pop('Kør!','Kør!',130,.6);return true;
}
function countDraw(g){if(g.cd<=0)return;const n=Math.ceil(g.cd/.7),z=elastic(1-(g.cd/.7-(n-1)));both(()=>{c.save();c.translate(375,660);c.scale(z,z);label(n,0,0,170,SUN,INK);c.restore()})}
const wob=t=>1+.6*Math.exp(-5*t)*Math.cos(t*16);
// farvet bjælke hos hver spiller i de turbaserede spil
function barInit(g){g.pa=[0,0];g.punch=[9,9];g.done=false}
function barTick(g,dt){for(const s of [0,1]){g.pa[s]=lerp(g.pa[s],g.turn===s&&!g.done?1:0,1-Math.exp(-11*dt));g.punch[s]+=dt}}
function bars(g,msg='Din tur!'){
  both(s=>{
    const a=g.pa[s],y=1000-lerp(62,94,a),me=g.turn===s&&!g.done;
    c.fillStyle=DARK[s];rr(20,y-8,710,200,40);c.fill();c.fillStyle=COL[s];rr(20,y,710,200,40);c.fill();
    if(a<.9){c.globalAlpha=(1-a)*.45;c.fillStyle='#07321e';rr(20,y-8,710,200,40);c.fill();c.globalAlpha=1}
    blob(105,y+38-(me?Math.abs(Math.sin(T*5))*10:0),42,s,{rot:0,noShadow:true,mood:g.punch[s]<1?'jubel':g.punch[1-s]<1?'ked':me?'glad':'sover',look:[40,-50]});
    text(me?msg:'Venter …',375,y+lerp(32,48,a),lerp(28,42,a),'#fff');const k=wob(g.punch[s]);c.save();c.translate(655,y+lerp(32,48,a));c.scale(k,k);text(score[s],0,0,lerp(46,64,a),'#fff');c.restore();
  });
}
// gul bund med prikker og en tyk plade
function plate(x,y,w,h,col='#fffdf2'){
  c.fillStyle=SUN;c.fillRect(0,0,W,H);for(let i=0;i<12;i++)for(let j=0;j<16;j++)if((i+j)%2)disc(i*68,j*68,17,'#ffdc4a');
  c.fillStyle='rgba(12,61,39,.2)';rr(x-4,y+32,w+8,h,44);c.fill();c.fillStyle='#0c6a38';rr(x-16,y-2,w+32,h+32,48);c.fill();c.fillStyle='#22a957';rr(x-16,y-16,w+32,h+32,48);c.fill();c.fillStyle=col;rr(x,y,w,h,34);c.fill();
}
