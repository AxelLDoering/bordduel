// ---------- Sumobrydning ----------
// En rund ring, der skrumper. Man styrer med en finger og støder med knappen. Kræfterne dukker op i ringen.
const SUMOK={
  stor:['Kæmpe!','#ff9a1f','#b85e00',6],is:['Is under den anden!','#7fdcff','#2a8fc0',5],puf:['Puf!','#ff6fae','#b32a68',0],lyn:['Lynhurtig!','#ffd21f','#b87e00',6],anker:['Tung som sten!','#8a94a8','#454e60',5]};
const sumo={name:'Sumobrydning',rule:'Træk fingeren for at gå, og tryk på Stød for at brage frem. Skub den anden ud af ringen, som bliver mindre og mindre. Saml kræfterne op! Først til 5 vinder.',goal:5,tile:['#ff8f3a','#a8460c','#fff'],
  init(){this.punch=[9,9];this.fp=[9,9];this.round()},
  round(){this.P=[0,1].map(s=>({x:375,y:s?350:650,vx:0,vy:0,fx:0,fy:s?1:-1,dx:0,dy:0,st:null,cd:0,stoed:9,k:{},hit:9,ud:-1}));this.R=318;this.t=0;this.it=[];this.ny=3;this.cd=2.1;this.end=0;this.adv=false},
  down(p){const s=sideOf(p.y),q=own(p,s),b=this.P[s];if(q.x>540&&q.y>800)return this.dash(s);if(!b.st)b.st={id:p.id,x:p.x,y:p.y,cx:p.x,cy:p.y}},
  move(p){for(const b of this.P)if(b.st&&b.st.id===p.id){const f=b.st;f.cx=p.x;f.cy=p.y;const dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy);if(d>70){f.x=p.x-dx/d*70;f.y=p.y-dy/d*70}const m=clamp((d-8)/45,0,1);b.dx=d?dx/d*m:0;b.dy=d?dy/d*m:0}},
  up(p){for(const b of this.P)if(b.st&&b.st.id===p.id){b.st=null;b.dx=b.dy=0}},
  dash(s){const b=this.P[s];this.fp[s]=0;if(this.cd>0||this.end>0||b.cd>0||b.ud>=0)return;b.cd=1.5;b.stoed=0;b.vx+=b.fx*560;b.vy+=b.fy*560;beep(240,.18,'sawtooth',.13,620);fx.burst(b.x-b.fx*30,b.y-b.fy*30,7,['#fff3d6','#e2b56e'],260,9)},
  rad(b){return 44*(1+.42*(b.sz||0))},
  masse(b){return(b.k.stor>0?2.3:1)*(b.k.anker>0?6:1)},
  kraft(s,n){
    const b=this.P[s],a=this.P[1-s],K=SUMOK[n];fx.pop(s?null:K[0],s?K[0]:null,n==='is'||n==='anker'?64:84,1);tune([523,784,1047],.06);
    if(n==='is')a.k.is=K[3];else if(n==='puf'){fx.ring(b.x,b.y,K[1],260,24);fx.shake=12;const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1,v=clamp(980-d*1.5,260,860)/Math.sqrt(this.masse(a));a.vx+=dx/d*v;a.vy+=dy/d*v;a.hit=0}else b.k[n]=K[3];
  },
  update(dt){
    if(count(this,dt))return;const n=Math.max(1,Math.ceil(dt*180));for(let i=0;i<n;i++)this.step(dt/n);
    if(this.end>0){this.end-=dt;if(this.end<=0){const u=this.P.map(b=>b.ud>=0);if(u[0]!==u[1]){const w=u[0]?1:0;point(w);if(winner>=0)return}this.round()}return}
    this.t+=dt;const f=this.R;this.R=318-213*clamp((this.t-5)/38,0,1);if(!this.adv&&this.R<f){this.adv=true;fx.pop('Ringen skrumper!','Ringen skrumper!',64,1.1);beep(300,.5,'triangle',.18,150)}
    this.ny-=dt;if(this.ny<=0){this.ny=rnd(3.5,5.5);if(this.it.length<2){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*this.R*.7,n=Object.keys(SUMOK)[Math.random()*5|0];this.it.push({x:375+Math.cos(a)*r,y:500+Math.sin(a)*r,n,t:0});beep(900,.12,'sine',.12,1300)}}
    this.it=this.it.filter(q=>{q.t+=dt;if(Math.hypot(q.x-375,q.y-500)>this.R-8||q.t>9)return false;for(const s of [0,1]){const b=this.P[s];if(b.ud<0&&Math.hypot(b.x-q.x,b.y-q.y)<this.rad(b)+22){fx.burst(q.x,q.y,14,[SUMOK[q.n][1],'#fff'],380,10);this.kraft(s,q.n);return false}}return true});
  },
  step(h){
    this.P.forEach((b,s)=>{
      b.sz=lerp(b.sz||0,b.k.stor>0?1:0,1-Math.exp(-9*h));for(const k in b.k)b.k[k]-=h;b.cd-=h;if(b.ud>=0){b.x+=b.vx*h;b.y+=b.vy*h;b.vx*=1-3*h;b.vy*=1-3*h;return}
      const is=b.k.is>0,A=(b.k.lyn>0?2150:1450)*(is?.38:1)*(b.k.anker>0?.7:1)*(this.end>0?.3:1),f=is?.7:b.stoed<.22?1.2:3.4;
      b.vx+=b.dx*A*h;b.vy+=b.dy*A*h;const q=Math.exp(-f*h);b.vx*=q;b.vy*=q;b.x+=b.vx*h;b.y+=b.vy*h;
      const m=Math.hypot(b.dx,b.dy);if(m>.15){b.fx=b.dx/m;b.fy=b.dy/m}
      const dx=b.x-375,dy=b.y-500,d=Math.hypot(dx,dy);
      if(d>this.R+10){b.ud=0;const u=Math.max(300-(b.vx*dx+b.vy*dy)/d,60);b.vx+=dx/d*u;b.vy+=dy/d*u;fx.shake=14;beep(500,.7,'triangle',.2,90);if(!(this.end>0)){this.end=1.5;this.punch[1-s]=0}else if(this.P[1-s].ud>.35)b.ud=-1e9}
    });
    const [a,b]=this.P;if(a.ud>=0||b.ud>=0)return;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,r=this.rad(a)+this.rad(b);if(d>=r)return;
    const nx=dx/d,ny=dy/d,ma=this.masse(a),mb=this.masse(b),o=r-d;a.x-=nx*o*mb/(ma+mb);a.y-=ny*o*mb/(ma+mb);b.x+=nx*o*ma/(ma+mb);b.y+=ny*o*ma/(ma+mb);
    const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v>=0)return;
    // et stød giver ekstra skub til den, der bliver ramt
    const j=-1.75*v/(1/ma+1/mb),ea=b.stoed<.3?1.25:1,eb=a.stoed<.3?1.25:1;a.vx-=j/ma*nx*ea;a.vy-=j/ma*ny*ea;b.vx+=j/mb*nx*eb;b.vy+=j/mb*ny*eb;
    if(v<-70){const x=a.x+nx*this.rad(a),y=a.y+ny*this.rad(a),k=clamp(-v/900,0,1);a.hit=b.hit=0;beep(170,.12,'square',.05+k*.14,70);fx.burst(x,y,3+k*12|0,['#fff',SUN],180+k*400,8);if(k>.35){fx.ring(x,y,'#fff',50+k*70,12);fx.shake=Math.max(fx.shake,k*12);fx.stop=.03}}
  },
  tick(dt){for(const s of [0,1]){this.punch[s]+=dt;this.fp[s]+=dt;const b=this.P[s];b.hit+=dt;b.stoed+=dt;if(b.ud>=0&&(this.end>0||winner>=0)){const f=b.ud;b.ud+=dt;if(f<.55&&b.ud>=.55){fx.burst(b.x,b.y,24,['#bfe9ff','#fff','#6fc4ee'],420,12);fx.ring(b.x,b.y,'#fff',90,12);beep(180,.3,'sine',.25,60)}}}},
  ikon(n,x,y,z){const [,A,B]=SUMOK[n];c.save();c.translate(x,y);c.scale(z,z);oval(3,11,24,20,'rgba(80,40,5,.28)');disc(0,5,24,B);disc(0,0,24,A);oval(-8,-13,9,4,'rgba(255,255,255,.55)',-.4);c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=5;c.lineCap=c.lineJoin='round';c.beginPath();
    if(n==='stor'){for(const k of [-1,1]){c.moveTo(k*3,-k*3);c.lineTo(k*11,-k*11);c.moveTo(k*11,-k*3);c.lineTo(k*11,-k*11);c.lineTo(k*3,-k*11)}c.stroke()}
    else if(n==='is'){for(let i=0;i<3;i++){const a=i*Math.PI/3+Math.PI/6;c.moveTo(Math.cos(a)*13,Math.sin(a)*13);c.lineTo(-Math.cos(a)*13,-Math.sin(a)*13)}c.stroke()}
    else if(n==='puf'){c.arc(0,0,4,0,TAU);for(let i=0;i<6;i++){const a=i*TAU/6;c.moveTo(Math.cos(a)*9,Math.sin(a)*9);c.lineTo(Math.cos(a)*14,Math.sin(a)*14)}c.stroke()}
    else if(n==='lyn'){c.moveTo(4,-15);c.lineTo(-9,3);c.lineTo(-1,3);c.lineTo(-4,15);c.lineTo(9,-4);c.lineTo(1,-4);c.closePath();c.fill()}
    else{c.arc(0,-8,4,0,TAU);c.moveTo(0,-4);c.lineTo(0,12);c.moveTo(-11,3);c.quadraticCurveTo(-8,12,0,12);c.quadraticCurveTo(8,12,11,3);c.stroke()}c.restore()},
  ring(x,y,R,k=1){
    oval(x+8*k,y+30*k,R+16*k,R+12*k,'rgba(4,60,90,.32)');disc(x,y+22*k,R+13*k,'#7a3f12');disc(x,y+12*k,R+13*k,'#a65c1f');disc(x,y,R+13*k,'#c98a3c');disc(x,y,R,'#f0c987');disc(x,y,R*.97,'#f7d79c');
    c.strokeStyle='#e9bf78';c.lineWidth=3*k;for(let i=1;i<4;i++){c.beginPath();c.arc(x,y,R*i/4,0,TAU);c.stroke()}
    // halmrebet i kanten
    c.strokeStyle='#fff0c4';c.lineWidth=13*k;c.beginPath();c.arc(x,y,R+5*k,0,TAU);c.stroke();c.strokeStyle='#c98a3c';c.lineWidth=3.5*k;c.beginPath();const n=Math.max(18,Math.round(R/6));for(let i=0;i<n;i++){const a=i*TAU/n;c.moveTo(x+Math.cos(a)*(R-1*k),y+Math.sin(a)*(R-1*k));c.lineTo(x+Math.cos(a+.05)*(R+11*k),y+Math.sin(a+.05)*(R+11*k))}c.stroke();
  },
  baelte(x,y,r,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle='#fff';c.beginPath();c.arc(0,0,r*.99,.32,Math.PI-.32);c.closePath();c.fill();c.fillStyle='#dfe6ee';c.beginPath();c.arc(0,0,r*.99,.75,Math.PI-.75);c.closePath();c.fill();c.fillStyle=SUN;rr(-r*.17,r*.36,r*.34,r*.42,r*.1);c.fill();c.restore()},
  draw(){
    bg('sumo',()=>{c.fillStyle='#35b6e6';c.fillRect(0,0,W,H);let q=11;const r=()=>(q=q*16807%2147483647)/2147483647;c.lineCap='round';for(let i=0;i<70;i++){const x=r()*W,y=r()*H,w=14+r()*26;c.strokeStyle=i%3?'#52c6f0':'#8fdcf8';c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.5,y-9,x+w,y);c.quadraticCurveTo(x+w*1.5,y+9,x+w*2,y);c.stroke()}
      for(const [x,y,z] of [[80,250,1],[668,745,1.1],[690,215,.8],[62,770,.8]]){oval(x+3,y+7,34*z,24*z,'#1f8fbd');oval(x,y,34*z,24*z,'#2fbd5f');c.fillStyle='#35b6e6';c.beginPath();c.moveTo(x,y);c.lineTo(x+40*z,y-14*z);c.lineTo(x+40*z,y+4*z);c.fill();disc(x-10*z,y-4*z,9*z,'#ff8fc0');disc(x-10*z,y-4*z,4*z,SUN)}});
    const R=this.R,ry=this.t>5&&R>106&&!RM?Math.sin(T*40)*.9:0,D=[0,1].sort((a,b)=>this.P[a].y-this.P[b].y);
    for(const s of D)if(this.P[s].ud>=.3)this.figur(s);
    this.ring(375+ry,500,R);both(s=>{c.strokeStyle=COL[s];c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(330,500+R*.3);c.lineTo(420,500+R*.3);c.stroke()});
    for(const q of this.it){const z=elastic(q.t/.6)*(q.t>7.5?.8+.2*Math.sin(q.t*18):1);this.ikon(q.n,q.x,q.y+Math.sin(T*3+q.x)*4,z*1.05)}
    for(const s of D)if(this.P[s].ud<.3)this.figur(s);
    both(s=>{
      const b=this.P[s],f=b.st;let kx=0,ky=0;if(f){kx=clamp((f.cx-f.x)*.45,-26,26)*(s?-1:1);ky=clamp((f.cy-f.y)*.45,-26,26)*(s?-1:1)}
      disc(110,925,52,'rgba(4,60,90,.35)');disc(110,917,52,DARK[s]);disc(110+kx,917+ky+5,30,'rgba(0,0,0,.3)');disc(110+kx,917+ky,30,'#fff');for(let i=0;i<4;i++){const a=i*TAU/4;c.save();c.translate(110+Math.cos(a)*42,917+Math.sin(a)*42);c.rotate(a);c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.moveTo(6,0);c.lineTo(-3,-7);c.lineTo(-3,7);c.fill();c.restore()}
      const kl=b.cd<=0,d=this.fp[s]<.12?7:0;disc(640,927,54,kl?'#8a5a00':'#5b6b63');disc(640,917+d,54,kl?SUN:'#a9b8b0');if(!kl){c.fillStyle='rgba(255,210,31,.75)';c.beginPath();c.moveTo(640,917+d);c.arc(640,917+d,54,-Math.PI/2,-Math.PI/2+TAU*(1-b.cd/1.5));c.fill()}text('Stød',640,919+d,33,INK);
      const z=wob(this.punch[s]);c.save();c.translate(375,935);c.scale(z,z);label(score[s],0,0,80,'#fff',DARK[s]);c.restore();
      let i=0;for(const k in b.k)if(b.k[k]>0){const x=210+i++*52;this.ikon(k,x,950,.8);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(x,950,24,-Math.PI/2,-Math.PI/2+TAU*b.k[k]/SUMOK[k][3]);c.stroke()}
    });
    countDraw(this);
  },
  figur(s){
    const b=this.P[s],a=this.P[1-s],r=this.rad(b),base=s?Math.PI:0,kant=this.R-Math.hypot(b.x-375,b.y-500);
    if(b.ud>=0){const u=b.ud;if(u<.55){const z=1-u*.8;blob(b.x,b.y,r*z,s,{noShadow:true,mood:'bange',rot:base+u*7})}else{const y=Math.sin(T*4)*4;c.save();c.beginPath();c.rect(0,0,W,H);c.clip();disc(b.x,b.y,r*.95,'rgba(255,255,255,.35)');blob(b.x,b.y+y,r*.62,s,{noShadow:true,mood:'ked',tears:true});c.restore()}return}
    const mood=this.end>0||winner===s?'jubel':b.k.is>0?'svimmel':b.hit<.25||b.stoed<.3?'sur':kant<40?'bange':'glad',v=Math.hypot(b.vx,b.vy),gang=v>40?Math.abs(Math.sin(T*13))*5:0,rot=base+(v>40?Math.sin(T*13)*.07:0);
    oval(b.x+5,b.y+r*.42,r*1.08,r*.95,'rgba(110,60,10,.28)');
    if(b.stoed<.3)for(let i=1;i<4;i++){c.globalAlpha=.25-i*.06;disc(b.x-b.vx*.03*i,b.y-b.vy*.03*i,r*(1-i*.1),COL[s])}c.globalAlpha=1;
    // hænderne
    for(const k of [-1,1]){const rk=r+(b.stoed<.25?12:0),h=Math.atan2(b.fy,b.fx)+k*.75;disc(b.x+Math.cos(h)*rk,b.y+Math.sin(h)*rk+4,r*.25,DARK[s]);disc(b.x+Math.cos(h)*rk,b.y+Math.sin(h)*rk,r*.25,COL[s])}
    if(b.k.lyn>0){c.globalAlpha=.6;c.strokeStyle=SUN;c.lineWidth=6;c.beginPath();c.arc(b.x,b.y,r+9+Math.sin(T*20)*3,0,TAU);c.stroke();c.globalAlpha=1}
    blob(b.x,b.y-gang,r,s,{noShadow:true,mood,rot,look:[a.x-b.x,a.y-b.y],vel:[b.vx*1.5,b.vy*1.5],sy:1-.2*Math.exp(-9*b.hit)*Math.cos(b.hit*28)});this.baelte(b.x,b.y-gang,r,s,rot);
    if(b.k.anker>0){c.strokeStyle='#454e60';c.lineWidth=8;c.beginPath();c.arc(b.x,b.y,r+3,0,TAU);c.stroke();c.strokeStyle='#aab4c8';c.lineWidth=4;c.setLineDash([9,7]);c.beginPath();c.arc(b.x,b.y,r+3,0,TAU);c.stroke();c.setLineDash([])}
    if(b.k.is>0){c.globalAlpha=.45;disc(b.x,b.y,r+8,'#bff0ff');c.globalAlpha=1;for(let i=0;i<4;i++)star(b.x+Math.cos(i*1.57+T*2)*(r+8),b.y+Math.sin(i*1.57+T*2)*(r+8),7,'#fff',T*3)}
  },
  scene(){
    const u=T%3,k=u<1?smooth(u):u<1.35?1:Math.max(0,1-(u-1.35)*.9),h=u>.9&&u<1.7?Math.exp(-(u-.9)*4):0;c.save();c.scale(1,.62);this.ring(0,10,118,1.3);c.restore();
    for(const s of [0,1]){const q=s?1:-1,x=q*lerp(74,32,k)+q*h*14,y=-6-Math.abs(Math.sin(T*7+s))*4;oval(x+2,y+20,36,15,'rgba(110,60,10,.3)');blob(x,y,34,s,{rot:0,noShadow:true,mood:k>.6?'sur':'glad',look:[-q*60,0],sy:1-h*.2});this.baelte(x,y,34,s,0)}if(h>.2){c.globalAlpha=h;star(0,-34,26*h+8,'#fff',T*3);c.globalAlpha=1}
  }
};
