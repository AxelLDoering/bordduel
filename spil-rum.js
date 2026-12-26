// ---------- Rumduel ----------
// To rumskibe om en sol, der trækker i alt. Mellem runderne vælger begge en opgradering, og de lægges oven i hinanden.
const RUMF=[24,726,150,850];// rummets kanter
const RUMOP={
  dobbelt:['Dobbelt','To skud ad gangen','#ff9a1f'],hurtig:['Hurtigskud','Skyder oftere','#ffd21f'],skjold:['Skjold','Tåler et slag mere','#4fc3ff'],motor:['Turbo','Flyver hurtigere','#7ee04b'],
  stor:['Store skud','Rammer nemmere','#ff6fae'],soeg:['Målsøger','Skud drejer selv','#b58cff'],kold:['Solcreme','Solen trækker mindre','#ffe9a8']};
const rumd={name:'Rumduel',rule:'Træk fingeren for at flyve, og hold på Skyd. Solen trækker i jer, så kom ikke for tæt på! Mellem runderne vælger I hver en opgradering. Først til 4 runder vinder.',goal:4,tile:['#2b2f7e','#12143f','#fff'],
  init(){this.punch=[9,9];this.op=[{},{}];this.valg=null;this.runde()},
  har(s,n){return this.op[s][n]||0},
  runde(){
    this.sk=[0,1].map(s=>({x:s?560:190,y:s?265:735,vx:s?-75:75,vy:0,a:s?Math.PI/2:-Math.PI/2,dx:0,dy:0,st:null,sk:null,rec:9,liv:3+this.har(s,'skjold'),hit:9,doed:false,saar:0,gas:0}));
    this.skud=[];this.ast=[];for(let i=0;i<5;i++)this.nyAst(i);this.t=0;this.R=46;this.cd=2.1;this.end=0;this.valg=null;this.vokser=false;this.nyA=6;
  },
  nyAst(i){const v=i===undefined?(Math.random()<.5?0:1):i%2,y=rnd(360,640);this.ast.push({x:v?RUMF[1]-30:RUMF[0]+30,y,vx:(v?-1:1)*rnd(25,60),vy:rnd(-45,45),r:rnd(25,34),liv:2,a:rnd(0,6),w:rnd(-1.4,1.4),f:Array.from({length:9},()=>rnd(.82,1.1)),hit:9})},
  down(p){const s=sideOf(p.y),q=own(p,s),b=this.sk[s];
    if(this.valg){const v=this.valg,i=v.t>.5?[0,1,2].findIndex(i=>Math.abs(q.x-(139+i*236))<112&&Math.abs(q.y-740)<135):-1;if(i>=0&&v.v[s]<0){v.v[s]=i;v.pt[s]=0;const n=v.k[s][i];this.op[s][n]=this.har(s,n)+1;tune([523,784,1047],.07);fx.burst(p.x,p.y,16,[RUMOP[n][2],'#fff'],420,11)}return}
    if(q.x>510&&q.y>740){if(b.sk===null){b.sk=p.id;this.fyr(s)}return}if(!b.st)b.st={id:p.id,x:p.x,y:p.y,cx:p.x,cy:p.y}},
  move(p){for(const b of this.sk)if(b.st&&b.st.id===p.id){const f=b.st;f.cx=p.x;f.cy=p.y;const dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy);if(d>70){f.x=p.x-dx/d*70;f.y=p.y-dy/d*70}const m=clamp((d-8)/45,0,1);b.dx=d?dx/d*m:0;b.dy=d?dy/d*m:0}},
  up(p){for(const b of this.sk){if(b.st&&b.st.id===p.id){b.st=null;b.dx=b.dy=0}if(b.sk===p.id)b.sk=null}},
  fyr(s){
    const b=this.sk[s];if(this.cd>0||this.end>0||b.doed||b.rec<.42/(1+.55*this.har(s,'hurtig')))return;b.rec=0;const n=1+Math.min(2,this.har(s,'dobbelt')),r=6+4*this.har(s,'stor');
    for(let i=0;i<n;i++){const o=(i-(n-1)/2),a=b.a+o*.09,v=470;this.skud.push({s,x:b.x+Math.cos(b.a)*26-Math.sin(b.a)*o*15,y:b.y+Math.sin(b.a)*26+Math.cos(b.a)*o*15,vx:Math.cos(a)*v+b.vx*.4,vy:Math.sin(a)*v+b.vy*.4,r,t:0,h:[]})}
    b.vx-=Math.cos(b.a)*14;b.vy-=Math.sin(b.a)*14;beep(s?780:920,.09,'square',.06,260);
  },
  // solens træk på et punkt
  traek(o,h,k){const dx=375-o.x,dy=500-o.y,d2=Math.max(2500,dx*dx+dy*dy),d=Math.sqrt(d2),g=k*this.R*88000/d2;o.vx+=dx/d*g*h;o.vy+=dy/d*g*h},
  saar(s,n=1){const b=this.sk[s];if(b.doed||b.saar>0||this.end>0&&this.sk[1-s].doed===false&&n<9)return;b.liv-=n;b.saar=1;b.hit=0;fx.shake=Math.max(fx.shake,9);beep(200,.2,'sawtooth',.13,70);fx.burst(b.x,b.y,12,[COL[s],'#fff',SUN],340,9);
    if(b.liv<=0){b.liv=0;b.doed=true;fx.burst(b.x,b.y,44,[SUN,'#ff9a1f','#fff',COL[s],LITE[s]],700,15);fx.ring(b.x,b.y,'#fff',190,26);fx.ring(b.x,b.y,SUN,120,18);fx.shake=22;fx.stop=.06;beep(130,.6,'sawtooth',.2,30);if(!(this.end>0))this.end=1.6}},
  update(dt){
    if(this.valg){const v=this.valg;v.t+=dt;v.pt[0]+=dt;v.pt[1]+=dt;if(v.v[0]>=0&&v.v[1]>=0&&v.pt[0]>.9&&v.pt[1]>.9)this.runde();return}
    if(count(this,dt))return;const n=Math.max(1,Math.ceil(dt*120));for(let i=0;i<n;i++)this.step(dt/n);
    if(this.end>0){this.end-=dt;if(this.end<=0){const d=this.sk.map(b=>b.doed);if(d[0]&&d[1]){fx.pop('Begge to!','Begge to!',90,1.1);this.runde();return}const w=d[0]?1:0;this.punch[w]=0;point(w);if(winner>=0)return;this.vaelg()}return}
    this.t+=dt;if(this.t>38){if(!this.vokser){this.vokser=true;fx.pop('Solen vokser!','Solen vokser!',72,1.2);beep(120,1,'sawtooth',.12,300)}this.R=Math.min(330,46+(this.t-38)*11)}
    this.nyA-=dt;if(this.nyA<=0){this.nyA=6;if(this.ast.length<6)this.nyAst()}
    this.sk.forEach((b,s)=>{if(b.sk!==null)this.fyr(s)});
  },
  vaelg(){const k=[0,1].map(s=>shuffle(Object.keys(RUMOP).filter(n=>this.har(s,n)<(n==='soeg'||n==='dobbelt'?2:3))).slice(0,3));this.valg={k,v:[-1,-1],pt:[9,9],t:0};for(const b of this.sk){b.st=b.sk=null}this.skud=[]},
  step(h){
    const [x0,x1,y0,y1]=RUMF;
    this.sk.forEach((b,s)=>{
      b.rec+=h;b.saar-=h;if(b.doed)return;const m=Math.hypot(b.dx,b.dy);b.gas=lerp(b.gas,m,1-Math.exp(-12*h));
      if(m>.1){let d=Math.atan2(b.dy,b.dx)-b.a;d=Math.atan2(Math.sin(d),Math.cos(d));b.a+=clamp(d,-7.5*h,7.5*h);const A=360*(1+.35*this.har(s,'motor'))*m*Math.max(0,Math.cos(d));b.vx+=Math.cos(b.a)*A*h;b.vy+=Math.sin(b.a)*A*h}
      this.traek(b,h,1/(1+.7*this.har(s,'kold')));const q=Math.exp(-.55*h);b.vx*=q;b.vy*=q;const v=Math.hypot(b.vx,b.vy),M=330*(1+.25*this.har(s,'motor'));if(v>M){b.vx*=M/v;b.vy*=M/v}b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.x<x0+20){b.x=x0+20;b.vx=Math.abs(b.vx)*.7}if(b.x>x1-20){b.x=x1-20;b.vx=-Math.abs(b.vx)*.7}if(b.y<y0+20){b.y=y0+20;b.vy=Math.abs(b.vy)*.7}if(b.y>y1-20){b.y=y1-20;b.vy=-Math.abs(b.vy)*.7}
      const dx=b.x-375,dy=b.y-500,d=Math.hypot(dx,dy)||1;if(d<this.R+18){if(this.R>150)this.saar(s,99);else{this.saar(s);b.vx=dx/d*300;b.vy=dy/d*300;b.x=375+dx/d*(this.R+19);b.y=500+dy/d*(this.R+19)}}
    });
    const [a,b]=this.sk;if(!a.doed&&!b.doed){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d<38){const nx=dx/d,ny=dy/d,o=(38-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){a.vx+=v*nx;a.vy+=v*ny;b.vx-=v*nx;b.vy-=v*ny;a.hit=b.hit=0;beep(200,.08,'square',.1,90)}}}
    for(const q of this.ast){
      q.a+=q.w*h;q.hit+=h;this.traek(q,h,.12);q.x+=q.vx*h;q.y+=q.vy*h;if(q.x<x0+q.r)q.vx=Math.abs(q.vx);if(q.x>x1-q.r)q.vx=-Math.abs(q.vx);if(q.y<y0+q.r)q.vy=Math.abs(q.vy);if(q.y>y1-q.r)q.vy=-Math.abs(q.vy);
      if(Math.hypot(q.x-375,q.y-500)<this.R+q.r*.5){q.liv=0;q.sol=true}
      this.sk.forEach((b,s)=>{if(b.doed||q.liv<=0)return;const dx=b.x-q.x,dy=b.y-q.y,d=Math.hypot(dx,dy)||1;if(d<q.r+17){const nx=dx/d,ny=dy/d;b.x=q.x+nx*(q.r+17);b.y=q.y+ny*(q.r+17);if(b.saar<=0)q.liv=0;this.saar(s);const v=(b.vx-q.vx)*nx+(b.vy-q.vy)*ny;if(v<0){b.vx-=1.6*v*nx;b.vy-=1.6*v*ny}}});
    }
    for(const p of this.skud){
      p.t+=h;this.traek(p,h,.85);const m=this.sk[1-p.s],g=this.har(p.s,'soeg');if(g&&!m.doed){const v=Math.hypot(p.vx,p.vy);let d=Math.atan2(m.y-p.y,m.x-p.x)-Math.atan2(p.vy,p.vx);d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<1.3){const a=Math.atan2(p.vy,p.vx)+clamp(d,-1.1*g*h,1.1*g*h);p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v}}
      p.x+=p.vx*h;p.y+=p.vy*h;if(p.t>2.2||p.x<x0||p.x>x1||p.y<y0||p.y>y1||Math.hypot(p.x-375,p.y-500)<this.R)p.vaek=true;
      if(!p.vaek&&!m.doed&&Math.hypot(p.x-m.x,p.y-m.y)<19+p.r&&m.saar<=0){p.vaek=true;m.vx+=p.vx*.25;m.vy+=p.vy*.25;this.saar(1-p.s)}
      if(!p.vaek)for(const q of this.ast)if(q.liv>0&&Math.hypot(p.x-q.x,p.y-q.y)<q.r+p.r){p.vaek=true;q.liv--;q.hit=0;q.vx+=p.vx*.08;q.vy+=p.vy*.08;fx.burst(p.x,p.y,5,['#c9b6d8','#fff'],200,7);beep(260,.06,'square',.07,140);break}
    }
    this.skud=this.skud.filter(p=>{if(p.vaek&&p.t<=2.2)fx.burst(p.x,p.y,4,[LITE[p.s],'#fff'],160,6);return!p.vaek});
    const ny=[];this.ast=this.ast.filter(q=>{if(q.liv>0)return true;fx.burst(q.x,q.y,12,q.sol?[SUN,'#ff9a1f']:['#8f7aa8','#c9b6d8','#fff'],330,11);beep(150,.18,'square',.1,60);if(!q.sol&&q.r>22)for(const k of [-1,1])ny.push({x:q.x+k*12,y:q.y,vx:q.vx+k*rnd(40,80),vy:q.vy+rnd(-60,60),r:15,liv:1,a:0,w:k*2,f:q.f,hit:9});return false});this.ast.push(...ny);
  },
  tick(dt){for(const s of [0,1]){this.punch[s]+=dt;this.sk[s].hit+=dt}},
  skib(x,y,a,s,o={}){
    c.save();c.translate(x,y);if(!o.fri){oval(5,11,20,18,'rgba(0,0,20,.4)')}c.save();c.rotate(a);const g=o.gas||0;
    if(g>.1){const f=(14+Math.sin(T*50+s)*4)*g;c.fillStyle='#ff8a1f';c.beginPath();c.moveTo(-18,-8);c.quadraticCurveTo(-24-f*2,0,-18,8);c.fill();c.fillStyle='#fff2a8';c.beginPath();c.moveTo(-18,-5);c.quadraticCurveTo(-20-f,0,-18,5);c.fill()}
    for(const [d,col,k] of [[4,DARK[s],1],[0,s?'#ff8a6b':'#6fb0ff',1]]){c.fillStyle=col;c.beginPath();c.moveTo(4,-14);c.lineTo(-20,-27);c.lineTo(-17,-8);c.lineTo(-17,8);c.lineTo(-20,27);c.lineTo(4,14);c.closePath();c.save();c.rotate(-a);c.translate(0,d);c.rotate(a);c.fill();c.restore()}
    c.fillStyle='#aab6cc';c.beginPath();c.moveTo(32,3);c.quadraticCurveTo(14,-17,-18,-12);c.lineTo(-18,15);c.quadraticCurveTo(14,20,32,3);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(32,0);c.quadraticCurveTo(14,-19,-18,-13);c.lineTo(-18,13);c.quadraticCurveTo(14,19,32,0);c.fill();c.fillStyle=COL[s];c.beginPath();c.moveTo(32,0);c.quadraticCurveTo(25,-8,17,-11);c.lineTo(17,11);c.quadraticCurveTo(25,8,32,0);c.fill();c.restore();
    disc(-Math.cos(a)*2,-Math.sin(a)*2,15.5,'#22335e');blob(-Math.cos(a)*2,-Math.sin(a)*2+1,11.5,s,{rot:o.rot,noShadow:true,mood:o.mood,look:[Math.cos(a)*60,Math.sin(a)*60]});c.globalAlpha=.3;disc(-Math.cos(a)*2,-Math.sin(a)*2,15.5,'#bfe9ff');c.globalAlpha=1;oval(-Math.cos(a)*2-5,-Math.sin(a)*2-9,5,2.6,'rgba(255,255,255,.8)',-.5);c.restore();
  },
  sten(q){c.save();c.translate(q.x,q.y);const F=(dx,dy,k,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<9;i++){const a=q.a+i*TAU/9,r=q.r*q.f[i]*k;c.lineTo(dx+Math.cos(a)*r,dy+Math.sin(a)*r)}c.closePath();c.fill()};F(5,9,1,'rgba(0,0,20,.35)');F(0,4,1,'#4f3f68');F(0,0,1,q.hit<.12?'#fff':'#8f7aa8');F(-q.r*.12,-q.r*.16,.72,q.hit<.12?'#fff':'#a894c0');for(let i=0;i<3;i++){const a=q.a+i*2.2;disc(Math.cos(a)*q.r*.45,Math.sin(a)*q.r*.45,q.r*(.12+i*.04),'#6f5b88')}c.restore()},
  sol(x,y,R,ansigt=true){
    const g=c.createRadialGradient(x,y,R*.6,x,y,R*2.1);g.addColorStop(0,'rgba(255,190,40,.75)');g.addColorStop(1,'rgba(255,130,30,0)');disc(x,y,R*2.1,g);
    c.save();c.translate(x,y);c.rotate(RM?0:T*.25);c.fillStyle='#ff9a1f';c.beginPath();const n=16;for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=R*(i%2?1.02:1.24+.06*Math.sin(T*4+i));c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.restore();disc(x,y,R,'#ffb01f');disc(x,y,R*.9,SUN);oval(x-R*.35,y-R*.45,R*.26,R*.13,'rgba(255,255,255,.6)',-.6);
    // to ansigter, så begge har et
    if(ansigt)for(const k of [0,1]){c.save();c.translate(x,y);if(k)c.rotate(Math.PI);c.translate(0,R*.38);const e=R*.2;disc(-e,0,R*.075,INK);disc(e,0,R*.075,INK);c.strokeStyle=INK;c.lineWidth=R*.055;c.lineCap='round';c.beginPath();c.arc(0,R*.08,R*.12,.3,Math.PI-.3);c.stroke();c.restore()}
  },
  draw(){
    const [x0,x1,y0,y1]=RUMF;
    bg('rumd',()=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3a1c5e');g.addColorStop(.5,'#1b1e5c');g.addColorStop(1,'#123067');c.fillStyle=g;c.fillRect(0,0,W,H);let q=7;const r=()=>(q=q*16807%2147483647)/2147483647;for(const [x,y,R,col] of [[160,330,190,'rgba(255,111,174,.10)'],[600,640,220,'rgba(79,195,255,.10)'],[560,260,140,'rgba(155,75,224,.16)'],[170,740,150,'rgba(126,224,75,.06)']])for(let i=3;i>0;i--)disc(x,y,R*i/3,col);
      for(let i=0;i<130;i++)disc(r()*W,r()*H,.8+r()*2,['#fff','#ffe9a8','#bfe0ff'][i%3]);for(let i=0;i<9;i++)star(40+r()*670,180+r()*640,5+r()*5,'rgba(255,255,255,.8)');
      c.strokeStyle='rgba(120,190,255,.16)';c.lineWidth=16;rr(x0,y0,x1-x0,y1-y0,34);c.stroke();c.strokeStyle='#7fc4ff';c.lineWidth=4;c.setLineDash([16,12]);rr(x0,y0,x1-x0,y1-y0,34);c.stroke();c.setLineDash([]);c.strokeStyle='rgba(255,220,120,.14)';c.lineWidth=2;for(const R of [110,170,240,320]){c.beginPath();c.arc(375,500,R,0,TAU);c.stroke()}
      both(s=>{c.fillStyle=DARK[s];rr(-20,866,W+40,200,34);c.fill();c.fillStyle=COL[s];rr(-20,874,W+40,200,34);c.fill()})});
    this.sol(375,500,this.R*(1+.02*Math.sin(T*3)));for(const q of this.ast)this.sten(q);
    for(const p of this.skud){c.strokeStyle=COL[p.s];c.lineCap='round';c.lineWidth=p.r*1.7;c.globalAlpha=.6;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);c.stroke();c.globalAlpha=1;disc(p.x,p.y,p.r+2,LITE[p.s]);disc(p.x,p.y,p.r*.65,'#fff')}
    this.sk.forEach((b,s)=>{if(b.doed)return;if(b.saar>0&&Math.floor(T*14)%2&&this.cd<=0)c.globalAlpha=.45;const nd=Math.hypot(b.x-375,b.y-500)<this.R+70;c.save();c.translate(b.x,b.y);c.scale(1.2,1.2);this.skib(0,0,b.a,s,{gas:b.gas,mood:this.end>0?'jubel':b.hit<.7?'ked':nd?'bange':'glad'});c.restore();c.globalAlpha=1;
      // liv som små prikker omkring skibet
      for(let i=0;i<b.liv;i++){const a=(s?-Math.PI/2:Math.PI/2)+(i-(b.liv-1)/2)*.36;disc(b.x+Math.cos(a)*47,b.y+Math.sin(a)*47,6,'#0b0d33');disc(b.x+Math.cos(a)*47,b.y+Math.sin(a)*47,4.5,i>=3?'#4fc3ff':'#7ee04b')}});
    both(s=>{
      const b=this.sk[s],f=b.st;let kx=0,ky=0;if(f){kx=clamp((f.cx-f.x)*.45,-26,26)*(s?-1:1);ky=clamp((f.cy-f.y)*.45,-26,26)*(s?-1:1)}
      disc(110,937,50,DARK[s]);disc(110+kx,937+ky+5,29,'rgba(0,0,0,.3)');disc(110+kx,937+ky,29,'#fff');for(let i=0;i<4;i++){const a=i*TAU/4;c.save();c.translate(110+Math.cos(a)*41,937+Math.sin(a)*41);c.rotate(a);c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.moveTo(6,0);c.lineTo(-3,-7);c.lineTo(-3,7);c.fill();c.restore()}
      const d=b.sk!==null||b.rec<.1?6:0;disc(640,945,49,'#8a5a00');disc(640,936+d,49,SUN);text('Skyd',640,938+d,31,INK);
      const z=wob(this.punch[s]),O=Object.keys(this.op[s]);c.save();c.translate(375,O.length?914:936);c.scale(z,z);label(score[s],0,0,O.length?54:72,'#fff',DARK[s]);c.restore();
      O.forEach((n,i)=>{const x=375+(i-(O.length-1)/2)*50;this.ikon(n,x,966,.62);if(this.op[s][n]>1){disc(x+15,977,10,'#fff');text(this.op[s][n],x+15,978,15,INK)}});
    });
    if(this.valg)this.kort();countDraw(this);
  },
  ikon(n,x,y,z){c.save();c.translate(x,y);c.scale(z,z);const col=RUMOP[n][2];disc(0,5,32,'rgba(10,10,50,.45)');disc(0,0,32,col);oval(-11,-17,12,5,'rgba(255,255,255,.55)',-.4);c.strokeStyle=c.fillStyle='#14164a';c.lineWidth=5;c.lineCap=c.lineJoin='round';c.beginPath();
    if(n==='dobbelt'){for(const k of [-9,9]){disc(k,-9,6,'#14164a');c.fillRect(k-6,-9,12,20)}}
    else if(n==='hurtig'){c.moveTo(4,-19);c.lineTo(-12,4);c.lineTo(-1,4);c.lineTo(-5,20);c.lineTo(12,-5);c.lineTo(1,-5);c.closePath();c.fill()}
    else if(n==='skjold'){c.moveTo(0,-18);c.lineTo(16,-12);c.quadraticCurveTo(16,10,0,19);c.quadraticCurveTo(-16,10,-16,-12);c.closePath();c.fill();star(0,-1,9,'#fff')}
    else if(n==='motor'){for(const k of [-10,2]){c.moveTo(k-6,-12);c.lineTo(k+8,0);c.lineTo(k-6,12)}c.stroke()}
    else if(n==='stor'){disc(0,0,17,'#14164a');disc(-5,-6,5,'#fff')}
    else if(n==='soeg'){c.arc(0,0,13,0,TAU);c.moveTo(-20,0);c.lineTo(-8,0);c.moveTo(20,0);c.lineTo(8,0);c.moveTo(0,-20);c.lineTo(0,-8);c.moveTo(0,20);c.lineTo(0,8);c.stroke()}
    else{disc(0,0,10,'#14164a');for(let i=0;i<8;i++){const a=i*TAU/8;c.moveTo(Math.cos(a)*15,Math.sin(a)*15);c.lineTo(Math.cos(a)*20,Math.sin(a)*20)}c.stroke()}c.restore()},
  kort(){
    const v=this.valg;c.fillStyle='rgba(12,14,56,'+.72*smooth(v.t*4)+')';c.fillRect(0,130,W,740);
    both(s=>{
      const e=outBack(v.t*2.6),valgt=v.v[s];label(valgt>=0?'Klar til næste runde!':'Vælg en opgradering',375,lerp(1100,570,e),42,'#fff',DARK[s]);
      v.k[s].forEach((n,i)=>{const [navn,tekst,col]=RUMOP[n],k=outBack(v.t*2.6-i*.18),m=valgt===i,z=valgt<0?1:m?1+.12*elastic(v.pt[s]/.5):Math.max(0,1-v.pt[s]*5);if(z<=0)return;c.save();c.translate(m?lerp(139+i*236,375,smooth(v.pt[s]*3)):139+i*236,lerp(1200,740,k));c.scale(z,z);if(m)rays(0,0,170,col,.35,12,.6);
        c.fillStyle='rgba(5,5,40,.5)';rr(-104,-116,208,250,26);c.fill();c.fillStyle='#c9cfe8';rr(-104,-122,208,250,26);c.fill();c.fillStyle='#fff';rr(-104,-128,208,248,26);c.fill();c.save();rr(-104,-128,208,248,26);c.clip();c.fillStyle=col;c.globalAlpha=.3;c.fillRect(-104,-128,208,118);c.globalAlpha=1;c.restore();
        this.ikon(n,0,-68,1.3+.05*Math.sin(T*4+i));text(navn,0,14,31,INK);wrap(tekst,0,64,180,23,'#3b4a70');const h=this.har(s,n)-(m?1:0);for(let q=0;q<h+1;q++)disc((q-h/2)*18,104,6,q<h?col:'#cfd5e6');c.restore()});
    });
  },
  scene(){
    for(let i=0;i<14;i++)disc(Math.sin(i*7.3)*140,Math.cos(i*4.7)*84,1.5+i%3*.6,'#fff');this.sol(0,-6,24,false);const a=T*.9;for(const s of [0,1]){const q=a+s*Math.PI,x=Math.cos(q)*98,y=-6+Math.sin(q)*50;c.save();c.translate(x,y);c.scale(1.25,1.25);this.skib(0,0,Math.atan2(Math.cos(q)*50,-Math.sin(q)*98),s,{rot:0,gas:1,mood:s?'sur':'glad'});c.restore()}
    const u=(T*1.2)%1,q=a-.55,q2=a+Math.PI-.7;disc(lerp(Math.cos(a)*98,Math.cos(q2)*98,u),-6+lerp(Math.sin(a)*50,Math.sin(q2)*50,u)-Math.sin(u*Math.PI)*40,5,LITE[0]);
  }
};
