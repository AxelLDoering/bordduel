// Kuglespil: minigolf, billard og skomager

// ---------- fælles sigte: træk bagud, og slip ----------
const sigte={
  start(g,p){g.aim={id:p.id,x:p.x,y:p.y,dx:0,dy:0}},
  move(g,p){const a=g.aim;if(a&&a.id===p.id){a.dx=a.x-p.x;a.dy=a.y-p.y}},
  // giver [vx,vy,kraft 0-1] eller null, hvis der er trukket for kort
  vel(a,max){const d=Math.hypot(a.dx,a.dy);if(d<22)return null;const k=Math.min(1,(d-10)/230),v=60+max*Math.pow(k,1.25);return[a.dx/d*v,a.dy/d*v,k]},
  kraft(x,y,k,s){c.lineCap='round';c.lineWidth=9;c.strokeStyle='rgba(5,40,22,.3)';c.beginPath();c.arc(x,y,44,0,TAU);c.stroke();c.strokeStyle=k>.75?'#ff5a3c':k>.4?SUN:'#fff';c.beginPath();c.arc(x,y,44,-Math.PI/2,-Math.PI/2+TAU*k);c.stroke()}
};
// skub en kugle ud af et rektangel, og lad den prelle af
function bande(b,w,r,e=.8){
  const nx=clamp(b.x,w[0],w[0]+w[2]),ny=clamp(b.y,w[1],w[1]+w[3]);let dx=b.x-nx,dy=b.y-ny,d=Math.hypot(dx,dy);if(d>=r)return 0;
  if(d<.001){const L=[[b.x-w[0],-1,0],[w[0]+w[2]-b.x,1,0],[b.y-w[1],0,-1],[w[1]+w[3]-b.y,0,1]].sort((a,b)=>a[0]-b[0])[0];dx=L[1];dy=L[2];b.x+=dx*(L[0]+r);b.y+=dy*(L[0]+r)}else{dx/=d;dy/=d;b.x=nx+dx*r;b.y=ny+dy*r}
  const v=b.vx*dx+b.vy*dy;if(v<0){b.vx-=(1+e)*v*dx;b.vy-=(1+e)*v*dy;return -v}return 0;
}

// ---------- Minigolf ----------
// s: start, h: hul, w: vægge, b: runde stødere, sand, vand, hop: skråning [x,y,b,h,ax,ay], mov: bevægelig klods [x,y,b,h,udsving,fart]
const HULLER=[
 {n:'Porten',s:[375,810],h:[375,200],w:[[70,480,230,40],[450,480,230,40]]},
 {n:'Hjørnet',s:[180,810],h:[570,210],w:[[300,370,46,515]],b:[[500,430,40]]},
 {n:'Flippermaskinen',s:[375,820],h:[375,180],b:[[375,500,50],[230,390,38],[520,390,38],[230,620,38],[520,620,38]]},
 {n:'Søen',s:[160,810],h:[590,200],vand:[[375,500,165,85]],sand:[[590,400,72,44]]},
 {n:'Skydedøren',s:[375,820],h:[375,180],w:[[70,440,190,40],[490,440,190,40]],mov:[[315,440,120,40,56,1.7]]},
 {n:'Zigzag',s:[150,820],h:[600,180],w:[[70,640,420,36],[260,400,420,36]],sand:[[190,270,70,46]]},
 {n:'Bakken',s:[375,820],h:[375,200],hop:[[240,360,270,170,0,520]],vand:[[130,440,48,90],[620,440,48,90]]},
 {n:'Fælden',s:[375,820],h:[375,485],w:[[270,560,210,30],[270,410,30,180],[450,410,30,180]],b:[[375,215,46]]},
 {n:'Trafikken',s:[150,820],h:[600,190],mov:[[290,620,170,36,190,1.2],[290,370,170,36,-190,1.6]],sand:[[375,495,100,42]]}];
const golf={name:'Minigolf',rule:'Træk bagud, og slip for at slå. I slår på skift med hver jeres kugle på seks baner. Vand koster et ekstra slag. Færrest slag i alt vinder.',goal:0,tile:['#7ed348','#3f8a1a','#fff'],
  R:14,MAX:8,
  init(){barInit(this);this.first=1-(this.first||0);const v=shuffle([1,2,3,4,5,6,7,8]).slice(0,5).sort((a,b)=>a-b);this.baner=[0,...v];this.nr=0;this.hul()},
  hul(){this.H=HULLER[this.baner[this.nr]];this.turn=(this.first+this.nr)%2;this.k=[0,1].map(s=>({x:this.H.s[0]+(s?26:-26),y:this.H.s[1],vx:0,vy:0,n:0,inde:false,it:9,ox:0,oy:0}));this.rul=false;this.aim=null;this.vent=0;this.t0=T;this.slag=9;fx.pop(this.H.n,this.H.n,this.H.n.length>9?68:90,1.3)},
  mov(){return(this.H.mov||[]).map(m=>[m[0]+Math.sin(T*m[5])*m[4],m[1],m[2],m[3]])},
  down(p){if(!this.aim&&!this.rul&&this.vent<=0&&!this.done)sigte.start(this,p)},
  move(p){sigte.move(this,p)},
  up(p,cancel){const a=this.aim;if(!a||a.id!==p.id)return;this.aim=null;const v=sigte.vel(a,1150),k=this.k[this.turn];if(cancel||!v||this.rul)return;k.ox=k.x;k.oy=k.y;k.vx=v[0];k.vy=v[1];k.n++;score[this.turn]++;this.rul=true;this.slag=0;beep(360,.07,'triangle',.28,220);fx.burst(k.x,k.y,6,['#fff','#c9f28a'],220,8)},
  update(dt){
    if(this.vent>0){this.vent-=dt;if(this.vent<=0){if(++this.nr<this.baner.length)this.hul();else{this.nr--;this.done=true;finish(score[0]===score[1]?2:score[0]<score[1]?0:1);overIn=.3}}return}
    const n=8,h=dt/n,L=this.H,M=this.mov(),R=this.R;
    for(let i=0;i<n;i++)this.k.forEach((k,s)=>{
      if(k.inde)return;k.x+=k.vx*h;k.y+=k.vy*h;let q=0;
      if(k.x<70+R){k.x=70+R;q=Math.abs(k.vx);k.vx=q*.8}if(k.x>680-R){k.x=680-R;q=Math.abs(k.vx);k.vx=-q*.8}if(k.y<115+R){k.y=115+R;q=Math.abs(k.vy);k.vy=q*.8}if(k.y>885-R){k.y=885-R;q=Math.abs(k.vy);k.vy=-q*.8}
      for(const w of L.w||[])q=Math.max(q,bande(k,w,R));for(const w of M)q=Math.max(q,bande(k,w,R));
      for(const b of L.b||[]){const dx=k.x-b[0],dy=k.y-b[1],d=Math.hypot(dx,dy)||1;if(d<b[2]+R){const ux=dx/d,uy=dy/d,v=k.vx*ux+k.vy*uy;k.x=b[0]+ux*(b[2]+R);k.y=b[1]+uy*(b[2]+R);if(v<0){k.vx-=2.05*v*ux;k.vy-=2.05*v*uy;q=-v;b.t=T;beep(520,.1,'triangle',.18,880)}}}
      if(q>60)beep(300,.04,'triangle',clamp(q/4000,.04,.18),220);
      let f=.75,st=55;for(const a of L.sand||[])if(((k.x-a[0])/a[2])**2+((k.y-a[1])/a[3])**2<1){f=4.2;st=160}
      for(const a of L.hop||[])if(k.x>a[0]&&k.x<a[0]+a[2]&&k.y>a[1]&&k.y<a[1]+a[3]){k.vx+=a[4]*h;k.vy+=a[5]*h}
      let v=Math.hypot(k.vx,k.vy);const u=Math.max(0,v*Math.exp(-f*h)-st*h);if(v>0){k.vx*=u/v;k.vy*=u/v}v=u;
      const d=Math.hypot(k.x-L.h[0],k.y-L.h[1]);if(d<21&&v<560){k.inde=true;k.it=0;k.vx=k.vy=0;fx.confetti(L.h[0],L.h[1],34,rnd(0,6),700);fx.ring(L.h[0],L.h[1],SUN,110,18);tune(k.n===1?[523,659,784,1047,1319]:[660,880,1100],.08);this.punch[s]=0;const m=k.n===1?'Hole in one!':'I hul!';fx.pop(s?null:m,s?m:null,k.n===1?76:92,1.2)}
      else if(d<44&&v>5&&v<560){k.vx+=(L.h[0]-k.x)/d*420*h;k.vy+=(L.h[1]-k.y)/d*420*h}
      for(const a of L.vand||[])if(!k.inde&&((k.x-a[0])/a[2])**2+((k.y-a[1])/a[3])**2<.9){fx.burst(k.x,k.y,26,['#fff','#bfe9ff','#4cc3ec'],380,13);fx.ring(k.x,k.y,'#fff',80,12);beep(480,.35,'sine',.22,110);k.x=k.ox;k.y=k.oy;k.vx=k.vy=0;k.n++;score[s]++;fx.pop(s?null:'Plask! +1',s?'Plask! +1':null,72,1.1)}
    });
    if(this.rul&&this.k.every(k=>k.inde||Math.hypot(k.vx,k.vy)<7)&&this.slag>.25){
      this.rul=false;const s=this.turn,k=this.k[s],o=this.k[1-s];k.vx=k.vy=0;
      if(!k.inde&&k.n>=this.MAX){k.inde=true;k.it=0;fx.pop(s?null:'Videre!',s?'Videre!':null,80,1)}
      if(k.inde&&o.inde)this.vent=1.8;else if(!o.inde)this.turn=1-s;
    }
  },
  tick(dt){barTick(this,dt);this.slag+=dt;for(const k of this.k)k.it+=dt},
  draw(){
    const L=this.H,[hx,hy]=L.h;
    bg('golf'+this.baner[this.nr],()=>{
      c.fillStyle='#4aa52a';c.fillRect(0,0,W,H);for(let i=0;i<14;i++){c.fillStyle=i%2?'#55b332':'#4aa52a';c.fillRect(0,i*76,W,76)}
      c.fillStyle='rgba(5,40,22,.3)';rr(50,115,650,810,40);c.fill();c.fillStyle='#96651a';rr(44,99,662,812,40);c.fill();c.fillStyle='#d99a45';rr(44,89,662,812,40);c.fill();c.fillStyle='#8ee05a';rr(70,115,610,770,18);c.fill();
      c.save();rr(70,115,610,770,18);c.clip();c.fillStyle='#9be868';for(let i=0;i<9;i++)for(let j=0;j<11;j++)if((i+j)%2)c.fillRect(70+i*70,115+j*70,70,70);
      for(const a of L.hop||[]){const g=c.createLinearGradient(0,a[1],0,a[1]+a[3]);g.addColorStop(0,'#4fae2b');g.addColorStop(1,'#b9f58c');c.fillStyle=g;rr(...a.slice(0,4),16);c.fill()}
      for(const a of L.sand||[]){oval(a[0],a[1]-3,a[2]+5,a[3]+5,'#c99a4a');oval(a[0],a[1],a[2],a[3],'#f6dc95');for(let i=0;i<16;i++)disc(a[0]+Math.cos(i*2.4)*a[2]*.75*((i%5+1)/5),a[1]+Math.sin(i*2.4)*a[3]*.75*((i%5+1)/5),2.5,'#d9b765')}
      for(const a of L.vand||[]){oval(a[0],a[1]-3,a[2]+7,a[3]+7,'#3f8a1a');oval(a[0],a[1],a[2],a[3],'#1f86b8');oval(a[0],a[1]+6,a[2]-4,a[3]-7,'#3db4e6')}
      c.strokeStyle='rgba(5,60,20,.3)';c.lineWidth=20;rr(66,113,622,782,20);c.stroke();
      for(const w of L.w||[]){c.fillStyle='rgba(5,60,20,.3)';rr(w[0]+7,w[1]+13,w[2],w[3],10);c.fill()}for(const w of L.w||[]){c.fillStyle='#96651a';rr(w[0],w[1],w[2],w[3]+5,10);c.fill();c.fillStyle='#e5aa55';rr(w[0],w[1]-6,w[2],w[3],10);c.fill();c.fillStyle='rgba(255,255,255,.35)';rr(w[0]+8,w[1]-1,w[2]-16,5,2.5);c.fill()}
      c.restore();oval(L.s[0],L.s[1]+2,64,24,'rgba(5,60,20,.18)');
      disc(hx,hy,27,'rgba(5,60,20,.22)');disc(hx,hy,23,'#0c3d27');disc(hx,hy+4,19,'#062417');
    });
    for(const a of L.vand||[]){c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=4;c.lineCap='round';c.beginPath();for(let i=0;i<4;i++){const x=a[0]+(i-1.5)*a[2]*.42+Math.sin(T*1.5+i)*7,y=a[1]+((i%2)-.5)*a[3]*.7;c.moveTo(x-13,y);c.quadraticCurveTo(x,y-9,x+13,y)}c.stroke()}
    for(const a of L.hop||[]){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=7;c.lineCap=c.lineJoin='round';for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=a[0]+(i+.5)*a[2]/3,y=a[1]+((j/2+T*.5)%1)*a[3];if(y<a[1]+22||y>a[1]+a[3]-8)continue;c.beginPath();c.moveTo(x-13,y-13);c.lineTo(x,y);c.lineTo(x+13,y-13);c.stroke()}}
    for(const b of L.b||[]){const k=1+.18*Math.exp(-8*(T-(b.t||-9)));disc(b[0]+6,b[1]+12,b[2],'rgba(5,60,20,.3)');disc(b[0],b[1]+6,b[2]*k,'#b03a72');disc(b[0],b[1]-2,b[2]*k,'#ff7fb5');disc(b[0],b[1]-2,b[2]*k*.68,'#fff');star(b[0],b[1]-1,b[2]*k*.5,'#ff7fb5',T*.6)}
    for(const w of this.mov()){c.fillStyle='rgba(5,60,20,.3)';rr(w[0]+7,w[1]+13,w[2],w[3],12);c.fill();c.fillStyle='#8a1c10';rr(w[0],w[1],w[2],w[3]+5,12);c.fill();c.save();rr(w[0],w[1]-6,w[2],w[3],12);c.fillStyle='#fff';c.fill();c.clip();c.fillStyle='#f0402e';for(let i=-1;i<w[2]/36+1;i++){c.beginPath();c.moveTo(w[0]+i*36,w[1]+w[3]);c.lineTo(w[0]+i*36+18,w[1]+w[3]);c.lineTo(w[0]+i*36+36,w[1]-8);c.lineTo(w[0]+i*36+18,w[1]-8);c.fill()}c.restore()}
    [1-this.turn,this.turn].forEach(s=>{
      const k=this.k[s],me=s===this.turn&&!this.rul&&!k.inde&&this.vent<=0;let z=1,x=k.x,y=k.y;if(k.inde){z=1-clamp(k.it/.35,0,1);x=lerp(k.x,hx,1-z);y=lerp(k.y,hy,1-z);if(z<=0)return}
      const a=me&&this.aim,v=a&&sigte.vel(a,1150);
      if(me&&!a){c.globalAlpha=.7;c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(x,y,24+Math.sin(T*6)*4,0,TAU);c.stroke();c.globalAlpha=1}
      if(v){const m=Math.hypot(v[0],v[1]),ux=v[0]/m,uy=v[1]/m;for(let i=1;i<9;i++)disc(x+ux*(22+i*(9+v[2]*17)),y+uy*(22+i*(9+v[2]*17)),6.5-i*.5,'#fff');sigte.kraft(x,y,v[2],s);
        const bx=x-ux*(26+v[2]*60),by=y-uy*(26+v[2]*60),an=Math.atan2(uy,ux);c.save();c.translate(bx,by);c.rotate(an);c.strokeStyle='#40584b';c.lineWidth=7;c.beginPath();c.moveTo(-4,4);c.lineTo(-64,42);c.stroke();c.strokeStyle=COL[s];c.lineWidth=12;c.beginPath();c.moveTo(-46,31);c.lineTo(-72,47);c.stroke();c.fillStyle='#40584b';rr(-9,-19,18,40,6);c.fill();c.fillStyle='#dfe9ee';rr(-9,-22,18,40,6);c.fill();c.restore()}
      blob(x,y,this.R*1.12*z,s,{mood:k.n>=this.MAX-2?'bange':'glad',look:v?v:[hx-x,hy-y],vel:[k.vx*2,k.vy*2]});
    });
    // flaget
    const near=this.k.some(k=>!k.inde&&Math.hypot(k.x-hx,k.y-hy)<60),fy=hy-(near?26:0);c.globalAlpha=near?.55:1;c.strokeStyle='rgba(5,60,20,.3)';c.lineWidth=5;c.beginPath();c.moveTo(hx,hy);c.lineTo(hx+44,hy+26);c.stroke();c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.moveTo(hx,fy);c.lineTo(hx,fy-84);c.stroke();c.fillStyle='#f0402e';c.beginPath();c.moveTo(hx+2,fy-86);c.quadraticCurveTo(hx+28,fy-86+Math.sin(T*5)*6,hx+54,fy-68+Math.sin(T*5+1)*5);c.quadraticCurveTo(hx+28,fy-60+Math.sin(T*5)*6,hx+2,fy-50);c.fill();c.globalAlpha=1;
    c.save();c.translate(37,500);c.rotate(Math.PI/2);text('Bane '+(this.nr+1)+' af '+this.baner.length,0,-7,24,'#fff');c.restore();
    bars(this,this.rul?'Triller …':'Træk og slip!');
  },
  scene(){
    const u=T%3;oval(0,58,150,34,'#5cb52f');oval(0,52,146,31,'#a9f07a');oval(82,50,21,8,'#0c3d27');c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();c.moveTo(82,50);c.lineTo(82,-74);c.stroke();c.fillStyle='#f0402e';c.beginPath();c.moveTo(80,-76);c.quadraticCurveTo(52,-70+Math.sin(T*5)*6,18,-56+Math.sin(T*5+1)*5);c.lineTo(80,-34);c.fill();
    const q=smooth((u-.5)/1.2),z=u>1.75?Math.max(0,1-(u-1.75)/.2):1;if(z>0)blob(lerp(-92,82,q),lerp(30,34,q),25*z,0,{rot:0,look:[60,0],mood:u>.5?'jubel':'glad'});if(u>1.85){const k=elastic((u-1.85)/.5);label('I hul!',-24,6,54*k,'#fff','#2f6b12')}
  }
};

// ---------- fælles for de to billardspil ----------
const BR=17,BO=[100,650,132,868];// kugleradius og bordets inderside: x0,x1,y0,y1
function rulKugler(B,dt,e){
  const n=10,h=dt/n;
  for(let q=0;q<n;q++){
    for(const b of B){if(b.ned)continue;b.x+=b.vx*h;b.y+=b.vy*h;const v=Math.hypot(b.vx,b.vy);if(v>0){const u=Math.max(0,v*Math.exp(-.42*h)-48*h);b.vx*=u/v;b.vy*=u/v;b.rol=(b.rol||0)+v*h/BR}if(e.step)e.step(b);if(b.ned)continue;
      let k=-1;if(b.x<BO[0]+BR){b.x=BO[0]+BR;k=Math.abs(b.vx);b.vx=k*.82}if(b.x>BO[1]-BR){b.x=BO[1]-BR;k=Math.abs(b.vx);b.vx=-k*.82}if(b.y<BO[2]+BR){b.y=BO[2]+BR;k=Math.abs(b.vy);b.vy=k*.82}if(b.y>BO[3]-BR){b.y=BO[3]-BR;k=Math.abs(b.vy);b.vy=-k*.82}if(k>1&&e.bande)e.bande(b);if(k>70)beep(150,.06,'triangle',clamp(k/4500,.03,.2),100)}
    for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.ned||b.ned)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=BR*2||d===0)continue;const ux=dx/d,uy=dy/d,o=(BR*2-d)/2;a.x-=ux*o;a.y-=uy*o;b.x+=ux*o;b.y+=uy*o;const v=(a.vx-b.vx)*ux+(a.vy-b.vy)*uy;if(v<=0)continue;const m=v*.97;a.vx-=m*ux;a.vy-=m*uy;b.vx+=m*ux;b.vy+=m*uy;if(e.ram)e.ram(a,b);if(v>25)beep(1100,.035,'triangle',clamp(v/3500,.03,.22),800);if(v>500)fx.burst((a.x+b.x)/2,(a.y+b.y)/2,4,['#fff'],200,5)}
  }
  return B.some(b=>!b.ned&&Math.hypot(b.vx,b.vy)>4);
}
function bord(huller){
  const [a,b,y0,y1]=BO;c.fillStyle='#ffe25c';c.fillRect(0,0,W,H);for(let i=0;i<9;i++){c.fillStyle=i%2?'#ffdd45':'#ffe778';c.fillRect(i*84,0,84,H)}
  c.fillStyle='rgba(12,61,39,.25)';rr(a-32,y0-14,b-a+76,y1-y0+66,40);c.fill();c.fillStyle='#5c3511';rr(a-38,y0-32,b-a+76,y1-y0+78,42);c.fill();c.fillStyle='#a8672c';rr(a-38,y0-40,b-a+76,y1-y0+76,42);c.fill();c.fillStyle='rgba(255,255,255,.22)';rr(a-20,y0-34,b-a+40,6,3);c.fill();
  c.fillStyle='#0c6a38';rr(a-13,y0-13,b-a+26,y1-y0+26,16);c.fill();c.fillStyle='#1fa552';c.fillRect(a,y0,b-a,y1-y0);const g=c.createRadialGradient(375,480,60,375,500,520);g.addColorStop(0,'rgba(170,255,150,.35)');g.addColorStop(1,'rgba(0,60,30,.25)');c.fillStyle=g;c.fillRect(a,y0,b-a,y1-y0);
  c.fillStyle='rgba(0,50,25,.28)';c.fillRect(a,y0,b-a,9);c.fillRect(a,y0,9,y1-y0);
  for(let i=1;i<4;i++)for(const y of [y0-26,y1+22])disc(a+i*(b-a)/4,y,4,'#ffe9c4');for(let i=1;i<8;i++)if(i!==4)for(const x of [a-25,b+25])disc(x,y0+i*(y1-y0)/8,4,'#ffe9c4');
  for(const p of huller){disc(p[0],p[1],33,'#5c3511');disc(p[0],p[1],29,'#062417');disc(p[0],p[1]+4,24,'#000')}
}
function kugle(b,o={}){
  const z=o.z===undefined?1:o.z,r=BR*z,s=b.s,x=b.x,y=b.y;if(r<=0)return;oval(x+4,y+8,r,r*.9,'rgba(0,45,20,.35)');
  const A=s===2?['#dfe3ea','#fff','#fff']:s===3?['#000','#23302a','#6c7f75']:s===4?['#c98700',SUN,'#fff2a8']:[DARK[s],COL[s],LITE[s]];disc(x,y+2,r,A[0]);const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r);g.addColorStop(0,A[2]);g.addColorStop(.6,A[1]);g.addColorStop(1,A[1]);disc(x,y,r,g);
  if(s<2){c.save();c.translate(x,y);const a=s?Math.PI:0;c.rotate(a);face(r*.92,s,{mood:o.mood||'glad',ph:b.ph||0,look:o.look},a);c.restore()}else if(s===3)star(x,y,r*.6,SUN,b.rol||0);else if(s===4)star(x,y,r*.55,'#fff',b.rol||0);
  oval(x-r*.38,y-r*.5,r*.26,r*.15,'rgba(255,255,255,.85)',-.6);
}
// det første, en kugle rammer på en lige linje: en anden kugle (hit) eller banden (kx: en langside)
function foerste(b,B,ux,uy){
  let t=1e9,hit=null;for(const o of B){if(o===b||o.ned)continue;const dx=o.x-b.x,dy=o.y-b.y,p=dx*ux+dy*uy,q=dx*dx+dy*dy-p*p,R=4*BR*BR;if(p<=0||q>=R)continue;const d=p-Math.sqrt(R-q);if(d<t){t=d;hit=o}}
  const [x0,x1,y0,y1]=BO,wx=ux>0?(x1-BR-b.x)/ux:ux<0?(x0+BR-b.x)/ux:1e9,wy=uy>0?(y1-BR-b.y)/uy:uy<0?(y0+BR-b.y)/uy:1e9,w=Math.max(0,Math.min(wx,wy));if(w<t){t=w;hit=null}
  return{t,hit,kx:wx<wy,x:b.x+ux*t,y:b.y+uy*t};
}
// sigtelinje, tænkt kugle og kø; returnerer intet
function koe(g,b,B,s,slag,hjaelp){
  const a=g.aim,v=a&&sigte.vel(a,1500);let ux=0,uy=-1,k=0;if(v){const m=Math.hypot(v[0],v[1]);ux=v[0]/m;uy=v[1]/m;k=v[2]}else if(!slag)return;
  if(slag){ux=slag.ux;uy=slag.uy;const q=slag.t/.16;if(q>1.6)return;k=slag.k*(1-Math.min(1,q))-.12}
  else{
    const {t,hit,x:gx,y:gy}=foerste(b,B,ux,uy);
    c.lineCap='round';c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=4;c.setLineDash([2,13]);c.lineDashOffset=-T*40;c.beginPath();c.moveTo(b.x+ux*BR,b.y+uy*BR);c.lineTo(b.x+ux*t,b.y+uy*t);c.stroke();c.setLineDash([]);c.lineDashOffset=0;c.lineWidth=3;c.beginPath();c.arc(gx,gy,BR,0,TAU);c.stroke();
    if(hit){const dx=hit.x-gx,dy=hit.y-gy,d=Math.hypot(dx,dy);c.strokeStyle=SUN;c.lineWidth=5;c.beginPath();c.moveTo(hit.x+dx/d*BR,hit.y+dy/d*BR);c.lineTo(hit.x+dx/d*(BR+52),hit.y+dy/d*(BR+52));c.stroke();if(hjaelp){let x=hit.x,y=hit.y,vx=dx/d,vy=dy/d;c.lineWidth=3;c.globalAlpha=.75;c.setLineDash([2,11]);c.beginPath();c.moveTo(x,y);for(let i=0,L=0;i<2&&L<620;i++){const f=foerste({x,y},[],vx,vy),k=Math.min(f.t,620-L);x+=vx*k;y+=vy*k;L+=k;c.lineTo(x,y);if(k<f.t)break;if(f.kx)vx*=-.82;else vy*=-.82;const m=Math.hypot(vx,vy);vx/=m;vy/=m}c.stroke();c.setLineDash([]);c.globalAlpha=1}}
    sigte.kraft(b.x,b.y,k,s);
  }
  const d=BR+8+k*90,X=slag?slag.x:b.x,Y=slag?slag.y:b.y;c.save();c.translate(X-ux*d,Y-uy*d);c.rotate(Math.atan2(uy,ux));c.fillStyle='rgba(0,45,20,.25)';c.beginPath();c.moveTo(0,8);c.lineTo(-300,16);c.lineTo(-300,30);c.lineTo(0,15);c.fill();const p=(x0,x1,col)=>{const f=x=>4+(-x)*.0165;c.fillStyle=col;c.beginPath();c.moveTo(x0,-f(x0));c.lineTo(x1,-f(x1));c.lineTo(x1,f(x1));c.lineTo(x0,f(x0));c.fill()};p(0,-7,'#4fa0ff');p(-7,-20,'#fff');p(-20,-190,'#e5aa55');p(-190,-205,'#fff');p(-205,-300,DARK[s]);c.restore();
}

// ---------- Billard ----------
const LOM=[[96,128],[654,128],[96,872],[654,872],[90,500],[660,500]];
// hvilket hul kuglen er faldet i: hj er grebet i hjørnerne, mi i midten
const iHul=(b,hj,mi)=>LOM.find((l,i)=>Math.hypot(b.x-l[0],b.y-l[1])<(i<4?hj:mi));
const billard={name:'Billard',rule:'Skyd dine egne syv kugler i hullerne, og slut af med den sorte. Træk bagud, og slip for at støde. Ryger den sorte ned for tidligt, taber du!',goal:0,tile:['#1fa552','#0b5a30','#fff'],
  init(){
    barInit(this);this.turn=this.first=1-(this.first||0);const f=this.turn,Y=y=>f?H-y:y,sort=[0,1,0,1,0,1,0,1,0,1,0,1,0,1].map((s,i)=>s);shuffle(sort);this.B=[{s:2,x:375,y:Y(690),vx:0,vy:0}];let n=0;
    for(let r=0;r<5;r++)for(let i=0;i<=r;i++){const m=r===2&&i===1;this.B.push({s:m?3:sort[n++],x:375+(i-r/2)*(BR*2+1),y:Y(330-r*30.5),vx:0,vy:0,ph:n*.7})}
    this.aim=null;this.rul=false;this.haand=false;this.slag=null;this.vent=0;
  },
  hvid(){return this.B[0]},
  fri(x,y){return !this.B.some((b,i)=>i&&!b.ned&&Math.hypot(b.x-x,b.y-y)<BR*2+1)&&!LOM.some(l=>Math.hypot(l[0]-x,l[1]-y)<48)},
  down(p){if(this.aim||this.flyt!=null||this.rul||this.done||this.vent>0)return;const b=this.hvid();if(this.haand&&Math.hypot(p.x-b.x,p.y-b.y)<55)this.flyt=p.id;else sigte.start(this,p)},
  move(p){if(this.flyt===p.id){const x=clamp(p.x,BO[0]+BR,BO[1]-BR),y=clamp(p.y,BO[2]+BR,BO[3]-BR);if(this.fri(x,y)){const b=this.hvid();b.x=x;b.y=y}}else sigte.move(this,p)},
  up(p,cancel){
    if(this.flyt===p.id){this.flyt=null;return}const a=this.aim;if(!a||a.id!==p.id)return;this.aim=null;const v=sigte.vel(a,1500);if(cancel||!v)return;const b=this.hvid(),m=Math.hypot(v[0],v[1]);
    this.slag={x:b.x,y:b.y,ux:v[0]/m,uy:v[1]/m,k:v[2],t:0,v};this.rul=true;this.haand=false;this.ramt=null;this.nede=[];
  },
  update(dt){
    if(this.vent>0){this.vent-=dt;return}if(!this.rul)return;const q=this.slag;if(q){q.t+=dt;if(q.t>=.16&&!q.ok){q.ok=true;const b=this.hvid();b.vx=q.v[0];b.vy=q.v[1];beep(420,.06,'triangle',.3,260);fx.burst(b.x,b.y,5,['#fff','#4fa0ff'],180,6)}if(!q.ok)return}
    const go=rulKugler(this.B,dt,{
      ram:(a,b)=>{if(!this.ramt&&(a.s===2||b.s===2))this.ramt=a.s===2?b:a},
      step:b=>{const l=iHul(b,43,35);if(l){b.ned=true;b.nt=T;b.lx=l[0];b.ly=l[1];b.vx=b.vy=0;this.nede.push(b);beep(200,.25,'triangle',.28,80);if(b.s<2){score[b.s]++;this.punch[b.s]=0;fx.confetti(l[0],l[1],18,Math.atan2(500-l[1],375-l[0]),620);fx.ring(l[0],l[1],COL[b.s],80,14);tune([660,880],.07)}}}});
    if(!go&&q.t>.4)this.afgoer();
  },
  afgoer(){
    this.rul=false;this.slag=null;for(const b of this.B)b.vx=b.vy=0;const s=this.turn,N=this.nede,egne=N.filter(b=>b.s===s).length,hvid=N.some(b=>b.s===2),sort=N.some(b=>b.s===3),alle=score[s]===7,foer=score[s]-egne===7;
    const maal=foer?3:s,fejl=hvid||!this.ramt||this.ramt.s!==maal;
    if(sort){this.done=true;const ok=foer&&!fejl;finish(ok?s:1-s);return}
    if(fejl){const m=hvid?'Hvid i hul!':!this.ramt?'Ramte ingen!':'Forkert kugle!';this.turn=1-s;this.haand=true;fx.pop(s?'Flyt den hvide':m,s?m:'Flyt den hvide',60,1.7);beep(230,.35,'sawtooth',.16,110);
      if(hvid){const b=this.hvid();b.ned=false;b.x=375;b.y=this.turn?310:690;for(let i=0;i<400&&!this.fri(b.x,b.y);i++){b.x=rnd(140,610);b.y=rnd(180,820)}}}
    else if(egne){if(alle)fx.pop(s?null:'Nu den sorte!',s?'Nu den sorte!':null,72,1.4)}else this.turn=1-s;
  },
  tick(dt){barTick(this,dt)},
  draw(){
    bg('bil',()=>{bord(LOM);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;for(const y of [310,690]){c.beginPath();c.moveTo(BO[0]+6,y);c.lineTo(BO[1]-6,y);c.stroke();disc(375,y,5,'rgba(255,255,255,.6)')}});
    const h=this.hvid(),s=this.turn;for(const b of this.B)if(b.ned){const z=1-(T-b.nt)/.3;if(z>0)kugle({...b,x:lerp(b.lx,b.x,z),y:lerp(b.ly,b.y,z)},{z})}
    for(const b of this.B)if(!b.ned&&b!==h)kugle(b,{mood:Math.hypot(b.vx,b.vy)>250?'bange':b.s===s?'glad':'glad',look:[h.x-b.x,h.y-b.y]});
    if(!h.ned){if(!this.rul&&!this.aim&&!this.done){c.strokeStyle='#fff';c.lineWidth=5;c.globalAlpha=.75;c.beginPath();c.arc(h.x,h.y,28+Math.sin(T*6)*4,0,TAU);c.stroke();c.globalAlpha=1}
      if(this.haand&&!this.aim){c.fillStyle='#fff';for(let i=0;i<4;i++){c.save();c.translate(h.x,h.y);c.rotate(i*Math.PI/2);c.beginPath();const d=42+Math.sin(T*5)*3;c.moveTo(d+10,0);c.lineTo(d,-8);c.lineTo(d,8);c.fill();c.restore()}}kugle(h)}
    if(!h.ned||this.slag)koe(this,h,this.B,s,this.slag);
    bars(this,this.rul?'Kuglerne ruller':this.haand?'Flyt den hvide':score[s]===7?'Skyd den sorte!':'Dit stød!');
  },
  scene(){
    const u=T%2.8,q=clamp((u-.6)/.35,0,1),e=u-.95;c.fillStyle='#0b5a30';rr(-150,-84,300,168,18);c.fill();c.fillStyle='#2fbd5f';rr(-138,-74,276,148,10);c.fill();for(const [x,y] of [[-138,-74],[138,-74],[-138,74],[138,74]]){disc(x,y,20,'#062417')}
    const k=e>0?Math.min(1,e*1.6):0,ez=1-(1-k)**3,b=(x,y,s,dx,dy)=>{c.save();const X=x+dx*ez,Y=y+dy*ez;c.translate(X,Y);c.scale(1.25,1.25);kugle({x:0,y:0,s,ph:x},{look:[-60,20]});c.restore()};
    b(38,0,0,30,-34);b(74,-21,1,38,-40);b(74,21,3,20,26);b(110-10,-2,1,6,48);b(lerp(-70,0,q),0,2,-22,18);if(u<.95){c.save();c.translate(lerp(-70,0,q)-26-(u<.6?smooth(u/.6)*24:0),0);const f=c.fillStyle='#e5aa55';c.beginPath();c.moveTo(0,-3);c.lineTo(-110,-7);c.lineTo(-110,7);c.lineTo(0,3);c.fill();c.fillStyle='#fff';c.fillRect(-8,-3.4,8,6.8);c.restore()}
  }
};

// ---------- Skomager (keglebillard) ----------
// Regler efter skomarbillard.dk/regler, spillet fra 60 og ned:
//  - Den farvede kugle er stødkugle for begge. Ét stød pr. tur.
//  - Kegle 2, kongen alene 6, alle fem i ét gennemløb 16, kugle i hul 2.
//  - Rødt (stødkuglen rammer begge hvide) 4, blegt (de hvide rammer hinanden) 4, men ikke begge dele.
//  - En hvid, der vælter kegler, skal have været i bande eller være ramt af en, der har. Ellers er det direkte: 6 skæve.
//    Rødt, blegt og hvid i hul er altid gode uden bande (husregel).
//  - Vælter stødkuglen kegler, eller går den i hul, er alle point skæve og går til modstanderen.
//  - Rammer ingen kugle bande eller hul, og er der hverken rødt eller blegt, er det touche: 6 skæve og stødkuglen i hånden.
//  - Man slutter ved selv at vælte en kegle eller på modstanderens skæve. Ellers mangler man 2.
// Udeladt: trilning om udlægget, og regler om kø, krop og kegler, der flyttes med hånden.
const KEG=[[0,0],[0,-47],[0,47],[-47,0],[47,0]],PLET=[316,684];
const kegle={name:'Skomager',rule:'Stød den farvede kugle på en hvid, så de hvide vælter keglerne. Den hvide skal i bande før keglerne! Rammer de to hvide hinanden, får du 4. Vælter din egen kugle kegler, får den anden pointene. Fra 60 og ned til 0.',goal:0,tile:['#1d8f8a','#0b5450','#fff'],
  START:60,
  init(){
    barInit(this);score=[this.START,this.START];this.turn=this.first=1-(this.first||0);
    this.B=[{s:this.turn,x:375,y:0,vx:0,vy:0},{s:2,x:375,y:PLET[0],vx:0,vy:0},{s:2,x:375,y:PLET[1],vx:0,vy:0}];this.K=KEG.map((k,i)=>({x:375+k[0],y:500+k[1],nede:false,ude:false,t:T+i*.05}));
    this.aim=null;this.flyt=null;this.rul=false;this.slag=null;this.vent=0;this.skift=9;this.iHaand();
  },
  fri(x,y,b){return !this.B.some(o=>o!==b&&!o.ned&&Math.hypot(o.x-x,o.y-y)<BR*2+1)&&!LOM.some(l=>Math.hypot(l[0]-x,l[1]-y)<50)},
  // læg stødkuglen bag salvolinjen hos den, der har tur
  iHaand(){const b=this.B[0],y=this.turn?210:790;b.ned=false;b.vx=b.vy=0;let x=375;for(let i=0;i<20;i++){x=375+(i%2?1:-1)*Math.ceil(i/2)*22;if(this.fri(x,y,b))break}b.x=x;b.y=y;this.haand=this.sat=true},
  down(p){if(this.aim||this.flyt!==null||this.rul||this.done||this.vent>0)return;const b=this.B[0];if(this.haand&&Math.hypot(p.x-b.x,p.y-b.y)<55)this.flyt={id:p.id,x:p.x,y:p.y,ok:false};else sigte.start(this,p)},
  move(p){
    const f=this.flyt;if(!f||f.id!==p.id){sigte.move(this,p);return}if(!f.ok&&Math.hypot(p.x-f.x,p.y-f.y)<12)return;f.ok=true;
    const b=this.B[0],x=clamp(p.x,BO[0]+BR,BO[1]-BR);let y=clamp(p.y,BO[2]+BR,BO[3]-BR);if(y>PLET[0]&&y<PLET[1])y=y<500?PLET[0]:PLET[1];if(this.fri(x,y,b)){b.x=x;b.y=y;this.sat=true}
  },
  up(p,cancel){
    if(this.flyt&&this.flyt.id===p.id){this.flyt=null;return}const a=this.aim;if(!a||a.id!==p.id)return;this.aim=null;const v=sigte.vel(a,1500);if(cancel||!v)return;const b=this.B[0],m=Math.hypot(v[0],v[1]),ux=v[0]/m,uy=v[1]/m;
    if(this.sat){const f=foerste(b,this.B,ux,uy),y=f.hit?f.hit.y:f.y;if(b.y<500?y<=500:y>=500){const t='Stød over midten først';fx.pop(this.turn?null:t,this.turn?t:null,54,1.3);beep(180,.2,'sawtooth',.12,120);return}}
    this.slag={x:b.x,y:b.y,ux,uy,k:v[2],t:0,v};this.rul=true;this.haand=this.sat=false;this.nyt();
  },
  nyt(){for(const b of this.B){b.ok=false;b.pas=0}this.st={hvide:[],bande:false,roedt:false,blegt:false,dir:false,skaev:false,kg:[],hul:[]}},
  // en kegle vælter; den kan tage nabokeglen med i faldet
  vaelt(i,j,a,v){
    const k=this.K[i],b=this.B[j],q=this.st;if(k.nede||k.ude)return;k.nede=true;k.t=T;k.a=a;k.v=Math.min(130,34+v*.14);q.kg.push([i,j,b.pas]);if(j===0){q.skaev=true;if(!q.hvide.length)q.dir=true}else if(!b.ok)q.dir=true;
    beep(760+rnd(-80,80),.09,'square',.1,420);fx.burst(k.x,k.y,7,['#fff',SUN],260,8);
    if(v>90)this.K.forEach((o,n)=>{if(o.nede||o.ude)return;const dx=o.x-k.x,dy=o.y-k.y,d=Math.hypot(dx,dy),p=dx*Math.cos(a)+dy*Math.sin(a);if(p>0&&d<56&&Math.abs(dx*Math.sin(a)-dy*Math.cos(a))<14)this.vaelt(n,j,a,v*.6)});
  },
  ram(a,b){
    const q=this.st,ok=a.ok||b.ok;a.ok=b.ok=ok;a.pas++;b.pas++;const i=this.B.indexOf(a),j=this.B.indexOf(b);
    if(i===0||j===0){const w=i||j;if(!q.hvide.includes(w)){q.hvide.push(w);if(q.hvide.length===2){q.roedt=true;fx.ring(this.B[w].x,this.B[w].y,COL[this.turn],80,12)}}}
    else if(!q.blegt){q.blegt=true;fx.ring(a.x,a.y,'#fff',80,12)}
  },
  hul(b,l){const j=this.B.indexOf(b),q=this.st;b.ned=true;b.nt=T;b.lx=l[0];b.ly=l[1];b.vx=b.vy=0;q.hul.push(j);q.bande=true;if(j===0)q.skaev=true;beep(200,.25,'triangle',.28,80);fx.ring(l[0],l[1],'#fff',70,12)},
  update(dt){
    if(this.vent>0){this.vent-=dt;if(this.vent<=0)this.naeste();return}
    if(!this.rul)return;const q=this.slag,me=this.B[0];q.t+=dt;if(q.t>=.16&&!q.ok){q.ok=true;me.vx=q.v[0];me.vy=q.v[1];beep(420,.06,'triangle',.3,260);fx.burst(me.x,me.y,5,['#fff','#4fa0ff'],180,6)}if(!q.ok)return;
    const go=rulKugler(this.B,dt,{ram:(a,b)=>this.ram(a,b),bande:b=>{b.ok=true;b.pas++;this.st.bande=true},
      step:b=>{const l=iHul(b,40,33);if(l){this.hul(b,l);return}const v=Math.hypot(b.vx,b.vy);if(v<12)return;this.K.forEach((k,i)=>{if(k.nede||k.ude||Math.hypot(k.x-b.x,k.y-b.y)>=BR+8)return;const n=Math.atan2(k.y-b.y,k.x-b.x),r=Math.atan2(b.vy,b.vx),a=Math.atan2(Math.sin(n)+Math.sin(r),Math.cos(n)+Math.cos(r));this.vaelt(i,this.B.indexOf(b),a,v);b.vx*=.95;b.vy*=.95})}});
    if(!go&&q.t>.4)this.doem();
  },
  // tæl stødet sammen
  regn(){
    const q=this.st,n=q.kg.length,alle=n===5&&q.kg.every(k=>k[1]===q.kg[0][1]&&k[2]===q.kg[0][2]),konge=n===1&&q.kg[0][0]===0&&!this.K.some(k=>k.ude);
    const pk=alle?16:konge?6:2*n,ph=2*q.hul.length,pr=q.roedt||q.blegt?4:0,touche=!q.bande&&!pr,dir=q.dir||!q.hvide.length,fejl=touche||dir||q.skaev,pt=pk+ph+pr+(touche||dir?6:0),L=[];
    if(q.roedt)L.push('Rødt');else if(q.blegt)L.push('Blegt');if(alle)L.push('Alle fem');else if(konge)L.push('Kongen');else if(n)L.push(n+(n>1?' kegler':' kegle'));if(ph)L.push('hul');
    return{pt,fejl,touche,dir,n,navn:fejl?(!q.hvide.length&&!n?'Forbi':touche?'Touche':dir?'Direkte':'Skæve'):L.join(' + ')};
  },
  doem(){
    this.rul=false;this.slag=null;for(const b of this.B)b.vx=b.vy=0;const r=this.regn(),s=this.turn,w=r.fejl?1-s:s;this.res=r;let slut=false;
    if(r.pt){score[w]-=r.pt;this.punch[w]=0;if(score[w]<=0){if(r.fejl||r.n){score[w]=0;slut=true}else score[w]=2}}
    const m=r.pt?(r.fejl?r.navn+'! '+r.pt+' til ':r.navn+': '+r.pt):'Ingen point',t=x=>r.fejl?m+(x===w?'dig':'den anden'):m;fx.pop(t(0),t(1),m.length>17?46:m.length>12?58:72,1.9);
    if(r.fejl){beep(230,.35,'sawtooth',.16,100);fx.shake=6}else if(r.pt){tune(r.pt>9?[523,659,784,1047,1319]:[523,659,784],.08);fx.confetti(375,500,12+r.pt*4,s?-Math.PI/2:Math.PI/2,900)}
    this.haandNu=r.touche||this.st.hul.includes(0);if(slut){this.done=true;finish(w);overIn=2.4}else this.vent=2;
  },
  naeste(){
    const [r,a,b]=this.B,H=this.st.hul;this.turn=1-this.turn;r.s=this.turn;this.skift=0;
    // hvid i hul lægges på pletten i modsat ende af den anden hvide; ligger den røde der, venter den et stød
    const til=(w,o,y)=>{const yy=o&&!o.ned?(o.y<500?PLET[1]:PLET[0]):y;if(!r.ned&&Math.hypot(r.x-375,r.y-yy)<BR*2+1||o&&!o.ned&&Math.hypot(o.x-375,o.y-yy)<BR*2+1){w.nt=-9;return}w.ned=false;w.x=375;w.y=yy;w.vx=w.vy=0;w.nt=0};
    if(a.ned&&b.ned){til(a,null,PLET[0]);til(b,null,PLET[1])}else if(a.ned)til(a,b);else if(b.ned)til(b,a);
    this.haand=this.sat=false;if(H.includes(0))this.iHaand();else if(this.haandNu)this.haand=true;
    // keglerne rejses, undtagen hvor en kugle ligger i vejen
    this.K.forEach((k,i)=>{const spaer=this.B.some(o=>!o.ned&&Math.hypot(o.x-k.x,o.y-k.y)<BR+8);if(spaer&&(k.nede||k.ude)){k.ude=true;k.nede=false}else if(!spaer&&(k.nede||k.ude)){k.ude=k.nede=false;k.t=T+i*.05}});
  },
  tick(dt){barTick(this,dt);this.skift+=dt},
  keglen(x,y,z,k,konge){
    c.save();c.translate(x,y);if(k&&k.nede){const q=clamp((T-k.t)/.4,0,1),e=1-(1-q)**2;c.globalAlpha=T-k.t>1?Math.max(0,1-(T-k.t-1)*2):1;c.translate(Math.cos(k.a)*k.v*e,Math.sin(k.a)*k.v*e);c.rotate((k.a+Math.PI/2)*e+q*5*(1-q))}else c.scale(z,z);
    oval(5,9,12,8,'rgba(0,45,20,.35)');c.fillStyle='#cfd6d1';c.beginPath();c.moveTo(-8,9);c.bezierCurveTo(-13,-6,-3,-10,-4,-20);c.lineTo(5,-20);c.bezierCurveTo(4,-10,14,-6,9,9);c.quadraticCurveTo(0,15,-8,9);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(-8,8);c.bezierCurveTo(-13,-6,-3,-10,-4,-20);c.lineTo(3,-20);c.bezierCurveTo(2,-10,9,-6,5,9);c.quadraticCurveTo(-2,12,-8,8);c.fill();disc(0,-24,7.5,'#cfd6d1');disc(-1,-25,7,konge?SUN:'#fff');c.fillStyle=konge?'#c98700':'#f0402e';c.fillRect(-4.5,-17,9.5,4);
    if(konge){c.fillStyle=SUN;c.beginPath();c.moveTo(-7,-29);c.lineTo(-9,-39);c.lineTo(-3,-34);c.lineTo(0,-41);c.lineTo(3,-34);c.lineTo(9,-39);c.lineTo(7,-29);c.fill()}c.restore();
  },
  draw(){
    bg('keg',()=>{bord(LOM);c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=3;for(const y of PLET){c.beginPath();c.moveTo(BO[0]+6,y);c.lineTo(BO[1]-6,y);c.stroke();disc(375,y,6,'rgba(255,255,255,.65)')}c.strokeRect(375-47,500-47,94,94);for(const k of KEG)disc(375+k[0],500+k[1],7,'rgba(0,50,25,.4)')});
    const s=this.turn,me=this.B[0],klar=!this.rul&&!this.done&&this.vent<=0;
    if(this.haand&&klar){c.fillStyle='rgba(255,255,255,'+(.1+.05*Math.sin(T*5))+')';c.fillRect(BO[0],PLET[1],BO[1]-BO[0],BO[3]-PLET[1]);c.fillRect(BO[0],BO[2],BO[1]-BO[0],PLET[0]-BO[2])}
    this.K.forEach((k,i)=>{if(k.nede)this.keglen(k.x,k.y,1,k,i===0)});
    for(const b of this.B)if(b.ned){const z=1-(T-b.nt)/.3;if(z>0&&z<=1)kugle({...b,x:lerp(b.lx,b.x,z),y:lerp(b.ly,b.y,z)},{z})}
    if(klar&&!this.aim&&!me.ned){c.strokeStyle='#fff';c.lineWidth=5;c.globalAlpha=.75;c.beginPath();c.arc(me.x,me.y,28+Math.sin(T*6)*4,0,TAU);c.stroke();c.globalAlpha=1;
      if(this.haand){c.fillStyle='#fff';for(let i=0;i<4;i++){c.save();c.translate(me.x,me.y);c.rotate(i*Math.PI/2);const d=42+Math.sin(T*5)*3;c.beginPath();c.moveTo(d+10,0);c.lineTo(d,-8);c.lineTo(d,8);c.fill();c.restore()}}}
    if(this.skift<.6&&!me.ned){c.globalAlpha=1-this.skift/.6;c.strokeStyle=COL[s];c.lineWidth=10;c.beginPath();c.arc(me.x,me.y,BR+this.skift*90,0,TAU);c.stroke();c.globalAlpha=1}
    const L=[...this.B.filter(b=>!b.ned).map(b=>[b.y,()=>kugle(b,{z:b===me&&this.skift<.7?.6+.4*elastic(this.skift/.7):1,look:[375-b.x,500-b.y],mood:Math.hypot(b.vx,b.vy)>300?'bange':'glad'})]),...this.K.filter(k=>!k.nede&&!k.ude).map(k=>[k.y,()=>this.keglen(k.x,k.y,elastic((T-k.t)/.6),null,k===this.K[0])])].sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
    if(!me.ned||this.slag)koe(this,me,this.B,s,this.slag,true);
    bars(this,this.rul?'Kuglerne ruller':this.vent>0||this.done?'':this.haand?'Flyt eller stød!':'Dit stød!');
  },
  scene(){
    const u=T%2.8,q=clamp(u/.6,0,1),w=(T/2.8|0)%2;oval(0,48,146,38,'#0b5450');oval(0,42,140,34,'#2fbd5f');[[0,-4],[-34,14],[34,14],[-16,34],[20,34]].forEach(([x,y],i)=>{const f=u-1.05-i*.05,z=1.35;c.save();c.translate(x,y);c.scale(z,z);if(f>0){const e=1-(1-Math.min(1,f*2.5))**2,a=-1.4+i*.6;c.globalAlpha=u>2.4?(2.8-u)*2.5:1;c.translate(Math.sin(a)*44*e,-Math.cos(a)*30*e);c.rotate(a*e*1.4)}this.keglen(0,0,1,null,i===0);c.restore()});
    const r=clamp((u-.6)/.45,0,1),k=(x,y,s)=>{c.save();c.translate(x,y);c.scale(1.7,1.7);kugle({x:0,y:0,s},{look:[60,0]});c.restore()};k(lerp(-150,-108,q),lerp(66,30,q),w);k(r<1?lerp(-72,-20,r):lerp(-20,112,clamp((u-1.05)/.6,0,1)),r<1?lerp(20,-52,r)+0:lerp(-52,30,clamp((u-1.05)/.6,0,1)),2);
  }
};
