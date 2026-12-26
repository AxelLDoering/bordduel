// ---------- Air hockey ----------
const hockey={name:'Air hockey',rule:'Træk din figur med fingeren, og skyd pucken i mål hos den anden. Først til 7 mål vinder.',goal:7,pause:[706,500],
  R:48,P:29,L:18,G:140,
  init(){this.m=[{x:375,y:850,vx:0,vy:0,tx:375,ty:850,id:null},{x:375,y:150,vx:0,vy:0,tx:375,ty:150,id:null}];this.wait=0;this.punch=[9,9];this.hitT=[9,9];this.gT=[9,9];this.serve(Math.random()<.5?0:1);this.first=true},
  serve(s){this.p={x:375,y:s?410:590,vx:0,vy:0};this.trail=[];this.born=0;if(this.first!==undefined)beep(500,.12,'triangle',.15,800)},
  down(p){const m=this.m[sideOf(p.y)];if(m.id===null){m.id=p.id;m.tx=p.x;m.ty=p.y}},
  move(p){for(const m of this.m)if(m.id===p.id){m.tx=p.x;m.ty=p.y}},
  up(p){for(const m of this.m)if(m.id===p.id){m.id=null;m.tx=m.x;m.ty=m.y}},
  update(dt){
    const n=Math.max(1,Math.ceil(dt*240));for(let i=0;i<n;i++)if(this.step(dt/n))break;
    this.trail.push([this.p.x,this.p.y]);if(this.trail.length>9)this.trail.shift();
  },
  step(h){
    const {R,P,L,G}=this,p=this.p;
    this.m.forEach((m,s)=>{
      const tx=clamp(m.tx,L+R,W-L-R),ty=s?clamp(m.ty,L+R,500-R):clamp(m.ty,500+R,H-L-R);
      let dx=tx-m.x,dy=ty-m.y;const d=Math.hypot(dx,dy),max=3200*h;
      // blød efterfølgning giver en jævn fart i stedet for ryk
      const k=Math.min(1-Math.exp(-70*h),d?max/d:1);dx*=k;dy*=k;
      m.x+=dx;m.y+=dy;m.vx=dx/h;m.vy=dy/h;
    });
    if(this.wait>0){this.wait-=h;if(this.wait<=0)this.serve(this.next);return true}
    p.x+=p.vx*h;p.y+=p.vy*h;const f=Math.exp(-.28*h);p.vx*=f;p.vy*=f;
    for(const m of this.m){
      const dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy)||.01;
      if(d<R+P){
        const nx=dx/d,ny=dy/d,v=(p.vx-m.vx)*nx+(p.vy-m.vy)*ny;
        p.x=m.x+nx*(R+P);p.y=m.y+ny*(R+P);
        if(v<0){p.vx-=1.8*v*nx;p.vy-=1.8*v*ny;if(v<-60)this.smack(m,nx,ny,-v)}
      }
    }
    const sp=Math.hypot(p.vx,p.vy);if(sp>1900){p.vx*=1900/sp;p.vy*=1900/sp}
    this.walls();
    // er pucken klemt mod banden, må køllen vige
    for(const m of this.m){const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy)||.01;if(d<R+P-.5){m.x=p.x+dx/d*(R+P);m.y=p.y+dy/d*(R+P)}}
    if(p.y<-P||p.y>H+P){const w=p.y<0?0:1;this.next=1-w;this.wait=1.3;this.scored(w);p.vx=p.vy=0;point(w);return true}
    return false;
  },
  walls(){
    const {P,L,G}=this,p=this.p,mouth=Math.abs(p.x-375)<G-P*.6;let hit=0;
    if(p.y<L+P-2&&mouth||p.y>H-L-P+2&&mouth){
      // på vej gennem målet: hold pucken mellem stolperne
      if(p.y<L||p.y>H-L){const a=375-G+P,b=375+G-P;if(p.x<a){p.x=a;p.vx=Math.abs(p.vx)}if(p.x>b){p.x=b;p.vx=-Math.abs(p.vx)}}
    }else if(!mouth){
      if(p.y<L+P){p.y=L+P;hit=Math.abs(p.vy);p.vy=Math.abs(p.vy)*.92}
      if(p.y>H-L-P){p.y=H-L-P;hit=Math.abs(p.vy);p.vy=-Math.abs(p.vy)*.92}
    }
    if(p.x<L+P){p.x=L+P;hit=Math.abs(p.vx);p.vx=Math.abs(p.vx)*.92}
    if(p.x>W-L-P){p.x=W-L-P;hit=Math.abs(p.vx);p.vx=-Math.abs(p.vx)*.92}
    if(hit>80){beep(620,.04,'triangle',.1,480);if(hit>300)fx.burst(p.x,p.y,4,['#fff'],160,4)}
  },

  smack(m,nx,ny,v){
    const s=this.m.indexOf(m),k=clamp(v/1800,0,1),x=m.x+nx*this.R,y=m.y+ny*this.R;
    beep(330,.06,'square',clamp(v/9000,.02,.16),180);this.hitT[s]=0;
    if(v>300){fx.burst(x,y,3+k*10|0,['#fff',SUN],200+k*420,8);fx.ring(x,y,'#fff',40+k*60,10)}
    if(v>1100){fx.shake=Math.max(fx.shake,k*9);fx.stop=.035}
  },
  scored(w){
    const y=w?1000:0,x=this.p.x;this.punch[w]=0;this.gT[1-w]=0;fx.shake=20;
    fx.confetti(x,y,70,w?-Math.PI/2:Math.PI/2,1500);fx.ring(x,y,SUN,300,30);
    if(score[w]<6)fx.pop(w===0?'Mål!':'Av!',w===1?'Mål!':'Av!',130,1.2);tune([523,659,784,1047],.07);
  },
  tick(dt){for(const a of [this.punch,this.hitT,this.gT])a[0]+=dt,a[1]+=dt;this.born+=dt;if(this.first&&state==='play'){this.first=false;fx.pop('Kør!','Kør!',150,.9);tune([392,784],.12)}},
  draw(){
    const {R,P,L,G}=this;
    bg('hockey',()=>{
      c.fillStyle='#e8a800';c.fillRect(0,0,W,H);c.fillStyle='#ffe05c';c.fillRect(0,0,W,6);c.fillRect(0,0,6,H);
      c.save();rr(L,L,W-2*L,H-2*L,26);c.clip();
      for(let i=0;i<10;i++){c.fillStyle=i%2?'#2fbd5f':'#27b056';c.fillRect(0,i*100,W,100)}
      c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=8;c.beginPath();c.arc(375,500,105,0,TAU);c.moveTo(0,500);c.lineTo(W,500);c.stroke();disc(375,500,16,'#fff');
      both(s=>{c.fillStyle=COL[s];c.globalAlpha=.25;c.beginPath();c.arc(375,H,200,Math.PI,0);c.fill();c.globalAlpha=1;c.strokeStyle='#fff';c.lineWidth=8;c.beginPath();c.arc(375,H,200,Math.PI,0);c.stroke()});
      // indre skygge fra banden
      c.strokeStyle='rgba(5,50,25,.32)';c.lineWidth=26;rr(L-6,L-2,W-2*L+18,H-2*L+18,30);c.stroke();c.restore();
      both(s=>{c.fillStyle='#07321e';c.fillRect(375-G,H-L-4,2*G,L+4);disc(375-G,H-L*.5,15,DARK[s]);disc(375-G,H-L*.5-3,13,COL[s]);disc(375+G,H-L*.5,15,DARK[s]);disc(375+G,H-L*.5-3,13,COL[s])});
    });
    both(s=>{
      const k=1+.7*Math.exp(-5*this.punch[s])*Math.cos(this.punch[s]*16);c.save();c.translate(110,585);c.scale(k,k);label(score[s],0,0,84,'#fff',DARK[s]);c.restore();
      if(this.gT[s]<1.1&&Math.floor(this.gT[s]*10)%2===0){c.fillStyle=SUN;c.fillRect(375-G,H-L,2*G,L)}
    });
    const p=this.p;
    if(this.wait<=0){
      const sp=Math.hypot(p.vx,p.vy),z=elastic(this.born/.6);
      if(sp>350){this.trail.forEach((t,i)=>{c.globalAlpha=i/28*clamp(sp/1500,0,1);disc(t[0],t[1],P*(.35+i/15),'#fff')});c.globalAlpha=1}
      c.save();c.translate(p.x,p.y);oval(5,13,P,P*.95,'rgba(5,50,25,.3)');c.scale(z,z);
      if(sp>200){const a=Math.atan2(p.vy,p.vx),q=Math.min(.22,sp/8000);c.rotate(a);c.scale(1+q,1-q);c.rotate(-a)}
      disc(0,5,P,'#c98700');disc(0,0,P,SUN);disc(0,0,P*.68,'#f3b400');disc(0,2,P*.62,'#ffe36b');star(0,1,P*.4,'#fff',T*1.5);c.restore();
    }
    this.m.forEach((m,s)=>{
      const w=this.wait>0,won=w&&this.next!==s,near=Math.hypot(p.x-m.x,p.y-m.y),danger=!w&&(s?p.vy<-900:p.vy>900)&&near<420;
      const mood=w?(won?'jubel':'ked'):this.hitT[s]<.22?'sur':danger?'bange':'glad',j=won&&w?Math.abs(Math.sin(T*11))*16:0,hop=s?j:-j;
      oval(m.x+5,m.y+15,R*1.08,R*1.04,'rgba(5,50,25,.28)');disc(m.x,m.y+6,R,DARK[s]);disc(m.x,m.y,R,'#fff');
      blob(m.x,m.y+hop,R*.84,s,{noShadow:true,mood,tears:w&&!won,look:[p.x-m.x,p.y-m.y],vel:[m.vx,m.vy],sy:1-.25*Math.exp(-9*this.hitT[s])*Math.cos(this.hitT[s]*30)});
    });
  }
};

// ---------- Tron ----------
const N=60,CELL=12,AX=15,AY=140;
const tron={name:'Tron-duel',rule:'Stryg fingeren i din ende for at dreje. Kør ikke ind i væggen eller et spor. Først til 5 runder vinder.',goal:5,pause:[56,66],
  init(){this.punch=[9,9];this.hint=true;this.round()},
  round(){
    this.g=new Uint8Array(N*N);this.pl=[{x:20,y:52,dx:0,dy:-1},{x:39,y:7,dx:0,dy:1}];
    this.pl.forEach((p,s)=>{p.q=[];p.pts=[[p.x,p.y]];this.g[p.y*N+p.x]=s+1;p.dead=false});
    this.cd=2.1;this.acc=0;this.time=0;this.end=0;this.f={};
  },
  turn(s,dx,dy){const p=this.pl[s],l=p.q[p.q.length-1]||[p.dx,p.dy];if(p.q.length<2&&(dx?l[0]===0:l[1]===0)){p.q.push([dx,dy]);beep(s?500:420,.04,'triangle',.09,s?640:560)}},
  down(p){this.f[p.id]={x:p.x,y:p.y,s:sideOf(p.y)}},
  move(p){
    const f=this.f[p.id];if(!f)return;const dx=p.x-f.x,dy=p.y-f.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;
    if(Math.abs(dx)>Math.abs(dy))this.turn(f.s,Math.sign(dx),0);else this.turn(f.s,0,Math.sign(dy));
    f.x=p.x;f.y=p.y;
  },
  up(p){delete this.f[p.id]},
  tick(dt){this.punch[0]+=dt;this.punch[1]+=dt},
  update(dt){
    if(this.end>0){this.end-=dt;if(this.end<=0)this.round();return}
    if(this.cd>0){const a=Math.ceil(this.cd/.7);this.cd-=dt;const b=Math.ceil(this.cd/.7);if(a!==b||this.cd>2.05)beep(b>0?440:880,.14,'triangle',.2);if(b<=0)fx.pop('Kør!','Kør!',130,.6);return}
    this.time+=dt;this.acc+=dt*Math.min(26,13+this.time*.55);
    while(this.acc>=1&&!this.end){this.acc--;this.advance()}
  },
  advance(){
    for(const p of this.pl){const t=p.q.shift();if(t)[p.dx,p.dy]=t;p.x+=p.dx;p.y+=p.dy}
    const [a,b]=this.pl;
    for(const p of this.pl)p.dead=p.x<0||p.y<0||p.x>=N||p.y>=N||this.g[p.y*N+p.x]>0;
    if(a.x===b.x&&a.y===b.y)a.dead=b.dead=true;
    this.pl.forEach((p,s)=>{p.pts.push([p.x,p.y]);if(!p.dead)this.g[p.y*N+p.x]=s+1});
    if(a.dead||b.dead){
      this.end=1.9;this.acc=.5;fx.shake=22;beep(300,.5,'sawtooth',.2,50);this.hint=false;
      this.pl.forEach((p,s)=>{if(p.dead){const x=AX+p.x*CELL+6,y=AY+p.y*CELL+6;fx.burst(x,y,34,[SUN,'#fff',LITE[s],COL[s]],620,15);fx.ring(x,y,'#fff',150,24);fx.ring(x,y,SUN,90,16)}});
      const say=s=>a.dead&&b.dead?'Uafgjort!':this.pl[s].dead?'Bum!':'Point!';fx.pop(say(0),say(1),110,1.6);
      if(a.dead!==b.dead){const w=a.dead?1:0;this.punch[w]=0;tune([523,784],.12);point(w)}
    }
  },
  draw(){
    bg('tron',()=>{
      c.fillStyle='#07321e';c.fillRect(0,0,W,H);
      for(let i=0;i<10;i++)for(let j=0;j<10;j++){c.fillStyle=(i+j)%2?'#0f6a3b':'#127544';c.fillRect(AX+i*72,AY+j*72,72,72)}
      let q=7;const r=()=>(q=q*16807%2147483647)/2147483647;
      for(let i=0;i<70;i++){const x=AX+20+r()*680,y=AY+20+r()*680;c.strokeStyle='#1d8a52';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x-6,y-8);c.lineTo(x,y);c.lineTo(x,y-11);c.moveTo(x,y);c.lineTo(x+6,y-8);c.stroke()}
      c.strokeStyle='rgba(3,30,16,.35)';c.lineWidth=20;c.strokeRect(AX+2,AY+6,720,720);
      c.strokeStyle='#c98700';c.lineWidth=12;c.lineJoin='round';c.strokeRect(AX-5,AY-1,730,730);c.strokeStyle=SUN;c.lineWidth=10;c.strokeRect(AX-5,AY-5,730,730);
      both(s=>{c.fillStyle=DARK[s];rr(-20,872,W+40,200,34);c.fill();c.fillStyle=COL[s];rr(-20,880,W+40,200,34);c.fill();c.fillStyle='rgba(255,255,255,.13)';rr(150,898,450,84,42);c.fill()});
    });
    both(s=>{
      const k=1+.7*Math.exp(-5*this.punch[s])*Math.cos(this.punch[s]*16);c.save();c.translate(76,940);c.scale(k,k);label(score[s],0,0,78,'#fff',DARK[s]);c.restore();
      text('Stryg her',375,940,32,'rgba(255,255,255,.9)');const q=Math.sin(T*3)*8;
      c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=8;c.lineCap=c.lineJoin='round';c.beginPath();for(const d of [-1,1]){const x=375+d*(165+q);c.moveTo(x-d*13,923);c.lineTo(x+d*5,940);c.lineTo(x-d*13,957)}c.stroke();
    });
    const pos=(p,k)=>{const n=p.pts.length,b=p.pts[n-1],a=p.pts[n-2]||b;return [AX+lerp(a[0],b[0],k)*CELL+6,AY+lerp(a[1],b[1],k)*CELL+6]};
    const k=this.cd>0?1:clamp(this.acc,0,1),heads=this.pl.map(p=>pos(p,p.dead?.45:k));
    this.pl.forEach((p,s)=>{
      const pts=p.pts.slice(0,-1).map(q=>[AX+q[0]*CELL+6,AY+q[1]*CELL+6]);pts.push(heads[s]);
      if(pts.length>1){tube(pts,11,s);c.setLineDash([.1,24]);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=5;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.setLineDash([])}
    });
    this.pl.forEach((p,s)=>{
      const [x,y]=heads[s],e=this.end>0,o=heads[1-s],intro=this.cd>0?1+.5*Math.abs(Math.sin(T*6))*(this.cd>1?1:0):1;
      blob(x,y,(e&&!p.dead?26+Math.abs(Math.sin(T*10))*7:p.dead?24:18)*intro,s,{mood:e?(p.dead?'svimmel':'jubel'):Math.hypot(o[0]-x,o[1]-y)<70?'bange':'glad',look:[p.dx*60,p.dy*60]});
    });
    if(this.cd>0){const n=Math.ceil(this.cd/.7),q=1-(this.cd/.7-(n-1));both(s=>{const z=elastic(q);c.save();c.translate(375,660);c.scale(z,z);label(n,0,0,170,SUN,INK);c.restore()})}
  }
};

// ---------- Reaktion ----------
const FAKE=[['#ff8a1f','Vent …'],['#9a4bd0','Ikke nu!'],['#ff6fae','Snyd!'],['#19b5c9','Rolig …']];
const react={name:'Reaktionsduel',rule:'Tryk i din egen halvdel, når skærmen bliver grøn. Andre farver er snyd! Trykker du for tidligt, får den anden pointet. Først til 5 vinder.',goal:5,pause:[700,500],
  init(){this.star=[9,9];this.round()},
  round(){
    this.st='wait';this.t=0;this.seq=[];this.chT=0;let t=1.2+Math.random()*1.6;
    const n=Math.floor(Math.random()*3);let last=-1;
    for(let i=0;i<n;i++){let k;do k=Math.floor(Math.random()*FAKE.length);while(k===last);last=k;this.seq.push([t,k]);t+=.6+Math.random()*1.3}
    this.go=t+Math.random()*.8;this.cur=-1;
  },
  down(p){
    const s=sideOf(p.y);
    if(this.st==='wait'){this.early=true;this.win=1-s;beep(160,.4,'sawtooth',.2,80)}
    else if(this.st==='go'){this.early=false;this.win=s;this.ms=Math.max(1,Math.round(performance.now()-(this.at||performance.now())));tune([660,880,1320],.06)}
    else return;
    this.st='done';this.t=0;this.chT=0;this.star[this.win]=0;fx.shake=14;fx.ring(p.x,p.y,'#fff',220,30);
    fx.confetti(375,this.win?250:750,60,this.win?Math.PI/2:-Math.PI/2,1100);point(this.win);
  },
  move(){},up(){},
  tick(dt){this.chT+=dt;this.star[0]+=dt;this.star[1]+=dt},
  update(dt){
    this.t+=dt;
    if(this.st==='wait'){
      if(this.t>=this.go){this.st='go';this.at=0;this.chT=0;fx.shake=12;beep(700,.15,'square',.12,1000)}
      else for(let i=0;i<this.seq.length;i++)if(this.t>=this.seq[i][0]&&i>this.cur){this.cur=i;this.chT=0;beep(rnd(300,460),.09,'triangle',.18,rnd(480,620))}
    }else if(this.st==='done'&&this.t>2.2)this.round();
  },
  draw(){
    const st=this.st,done=st==='done',go=st==='go';let col=SUN,msg='Klar …';
    if(go){col='#12a84c';msg='NU!';if(!this.at)this.at=performance.now()}else if(st==='wait'&&this.cur>=0)[col,msg]=FAKE[this.seq[this.cur][1]];
    if(!done){c.fillStyle=col;c.fillRect(0,0,W,H);rays(375,500,700,'#fff',go?.32:.16,16,go?1.2:.12)}
    both(s=>{
      const w=s===this.win;let y=632,o={rot:0},r=98;
      if(done){
        c.save();c.beginPath();c.rect(0,500,W,500);c.clip();c.fillStyle=w?COL[s]:DARK[s];c.fillRect(0,500,W,500);if(w)rays(375,640,700,'#fff',.2,14,.8);
        const j=w?Math.abs(Math.sin(this.t*7))*34:0;y=650-j;o={rot:0,lift:j,mood:w?'jubel':this.early?'svimmel':'ked',tears:!w,sy:w?1-.14*Math.cos(this.t*14):.9+.04*Math.sin(T*5)};
        blob(375,y,r,s,o);c.restore();
      }else{
        const ner=st==='wait'?clamp(this.t/4,0,1):0,x=375+(RM?0:Math.sin(T*46+s)*ner*4);o={rot:0,mood:go?'bange':this.cur>=0?'sur':'glad',look:[0,-60],sweat:ner>.4,open:false,sy:1+.03*Math.sin(T*4)+(go?.15*Math.exp(-6*this.chT):0)};
        blob(x,650,r,s,o);
      }
      const k=.55+.45*elastic(this.chT/.55);c.save();c.translate(375,835);c.scale(k,k);
      if(done){label(w?'Point!':this.early?'For tidligt!':'For sent!',0,-8,78,'#fff',w?DARK[s]:'#10231a');text(this.early?(w?NAME[1-s]+' trykkede for tidligt':'Vent på grøn'):NAME[this.win]+' brugte '+this.ms+' ms',0,52,28,'#fff')}
      else label(msg,0,0,go?170:92,'#fff',go?'#075a28':INK);c.restore();
      for(let i=0;i<5;i++){const x=375+(i-2)*62;star(x,944,25,'rgba(5,40,22,.28)');if(i<score[s]){const z=i===score[s]-1?elastic(this.star[s]/.8):1;star(x,946,26*z,'#c98700');star(x,941,26*z,done&&s===this.win?SUN:'#fff')}}
    });
    c.fillStyle=INK;c.fillRect(0,495,W,10);
  }
};

// ---------- Prikker og kasser (5 x 7 = 35 kasser, så der altid findes en vinder) ----------
const BX=5,BY=7,S=100,OX=125,OY=150;let starter=0;
const dots={name:'Prikker og kasser',rule:'Skift til at tegne en streg mellem to prikker. Lukker du en kasse, er den din, og du får en tur til. Flest kasser vinder.',goal:0,pause:[713,500],
  init(){
    this.h=new Int8Array((BY+1)*BX).fill(-1);this.v=new Int8Array(BY*(BX+1)).fill(-1);this.box=new Int8Array(BX*BY).fill(-1);
    this.ht=new Float64Array(this.h.length);this.vt=new Float64Array(this.v.length);this.bt=new Float64Array(this.box.length);
    this.turn=starter;starter=1-starter;this.id=null;this.pre=null;this.done=false;this.pa=[0,0];this.punch=[9,9];
  },
  pick(x,y){
    let best=null,bd=62;const gx=(x-OX)/S,gy=(y-OY)/S;
    const tryE=(k,i,j,cx,cy,free)=>{if(!free)return;const d=k==='h'?Math.hypot(Math.max(0,Math.abs(x-cx)-40),y-cy):Math.hypot(x-cx,Math.max(0,Math.abs(y-cy)-40));if(d<bd){bd=d;best={k,i,j}}};
    for(let j=Math.max(0,Math.floor(gy)-1);j<=Math.min(BY,Math.floor(gy)+2);j++)for(let i=0;i<=BX;i++){
      if(i<BX)tryE('h',i,j,OX+(i+.5)*S,OY+j*S,this.h[j*BX+i]<0);
      if(j<BY)tryE('v',i,j,OX+i*S,OY+(j+.5)*S,this.v[j*(BX+1)+i]<0);
    }
    return best;
  },
  down(p){if(this.id===null&&!this.done){this.id=p.id;this.pre=this.pick(p.x,p.y)}},
  move(p){if(p.id===this.id)this.pre=this.pick(p.x,p.y)},
  up(p,cancel){if(p.id!==this.id)return;this.id=null;const e=this.pre;this.pre=null;if(e&&!cancel)this.play(e)},

  play(e){
    if(this.done)return;
    const {h,v,box}=this,s=this.turn,hz=e.k==='h',n=hz?e.j*BX+e.i:e.j*(BX+1)+e.i;(hz?h:v)[n]=s;(hz?this.ht:this.vt)[n]=T;
    const mx=OX+(e.i+(hz?.5:0))*S,my=OY+(e.j+(hz?0:.5))*S;fx.burst(mx,my,8,[LITE[s],'#fff'],240,8);
    let got=0;
    for(const [i,j] of hz?[[e.i,e.j-1],[e.i,e.j]]:[[e.i-1,e.j],[e.i,e.j]]){
      if(i<0||j<0||i>=BX||j>=BY)continue;
      if(h[j*BX+i]>=0&&h[(j+1)*BX+i]>=0&&v[j*(BX+1)+i]>=0&&v[j*(BX+1)+i+1]>=0){box[j*BX+i]=s;this.bt[j*BX+i]=T+.12+got*.12;got++;const x=OX+(i+.5)*S,y=OY+(j+.5)*S;fx.confetti(x,y,16,rnd(0,TAU),520);fx.ring(x,y,COL[s],95,16)}
    }
    if(got){score[s]+=got;this.punch[s]=0;fx.shake=6*got;tune([600,760,960],.06)}else{this.turn=1-s;beep(380,.07,'triangle',.2,300)}
    if(score[0]+score[1]===BX*BY){this.done=true;finish(score[0]>score[1]?0:1)}
  },
  update(){},
  tick(dt){for(const s of [0,1]){this.pa[s]=lerp(this.pa[s],this.turn===s&&!this.done?1:0,1-Math.exp(-11*dt));this.punch[s]+=dt}},
  ends(k,i,j,f=1){const x=OX+i*S,y=OY+j*S,m=(1-f)*S/2;return k==='h'?[[x+m,y],[x+S-m,y]]:[[x,y+m],[x,y+S-m]]},
  draw(){
    bg('dots',()=>{
      c.fillStyle=SUN;c.fillRect(0,0,W,H);c.fillStyle='#ffdd4f';for(let i=0;i<12;i++)for(let j=0;j<16;j++)if((i+j)%2)disc(i*68,j*68,17,'#ffdc4a');
      c.fillStyle='rgba(12,61,39,.2)';rr(80,122,610,790,48);c.fill();c.fillStyle='#0c6a38';rr(68,104,614,804,48);c.fill();c.fillStyle='#22a957';rr(68,90,614,804,48);c.fill();c.fillStyle='#fffdf2';rr(84,106,582,772,36);c.fill();
      for(let j=0;j<=BY;j++)for(let i=0;i<=BX;i++){c.strokeStyle='#e4eedb';c.lineWidth=12;c.lineCap='round';c.beginPath();if(i<BX){c.moveTo(OX+i*S,OY+j*S);c.lineTo(OX+i*S+S,OY+j*S)}if(j<BY){c.moveTo(OX+i*S,OY+j*S);c.lineTo(OX+i*S,OY+j*S+S)}c.stroke()}
    });
    both(s=>{
      const a=this.pa[s],y=1000-lerp(62,94,a),me=this.turn===s&&!this.done;
      c.fillStyle=DARK[s];rr(20,y-8,710,200,40);c.fill();c.fillStyle=COL[s];rr(20,y,710,200,40);c.fill();
      if(a<.9){c.globalAlpha=(1-a)*.45;c.fillStyle='#07321e';rr(20,y-8,710,200,40);c.fill();c.globalAlpha=1}
      const j=me?Math.abs(Math.sin(T*5))*10:0;blob(105,y+38-j,42,s,{rot:0,noShadow:true,mood:this.punch[s]<1?'jubel':this.punch[1-s]<1?'ked':me?'glad':'sover',look:[40,-50]});
      text(me?'Din tur!':'Venter …',375,y+lerp(32,48,a),lerp(28,44,a),'#fff');
      const k=1+.6*Math.exp(-5*this.punch[s])*Math.cos(this.punch[s]*16);c.save();c.translate(655,y+lerp(32,48,a));c.scale(k,k);text(score[s],0,0,lerp(46,64,a),'#fff');c.restore();
    });
    for(let j=0;j<BY;j++)for(let i=0;i<BX;i++){
      const n=j*BX+i,o=this.box[n];if(o<0)continue;const q=(T-this.bt[n])/.7;if(q<=0)continue;
      const z=elastic(q),mine=this.turn===o;c.save();c.translate(OX+(i+.5)*S,OY+(j+.5)*S+Math.sin(T*2.5+i+j)*1.5);c.rotate((o?Math.PI:0)+(1-Math.min(1,q))*1.4);c.scale(z,z);
      c.fillStyle=DARK[o];rr(-39,-33,78,76,20);c.fill();c.fillStyle=COL[o];rr(-39,-39,78,76,20);c.fill();c.fillStyle=LITE[o];c.globalAlpha=.7;rr(-31,-35,42,8,4);c.fill();c.globalAlpha=1;
      face(38,o,{mood:q<1.6?'jubel':mine?'glad':'sover',ph:i*1.3+j*.7},0);c.restore();
    }
    for(let j=0;j<=BY;j++)for(let i=0;i<=BX;i++)for(const k of ['h','v']){
      if(k==='h'?i>=BX:j>=BY)continue;const n=k==='h'?j*BX+i:j*(BX+1)+i,o=(k==='h'?this.h:this.v)[n];if(o<0)continue;
      tube(this.ends(k,i,j,elastic((T-(k==='h'?this.ht:this.vt)[n])/.6)),13,o,false);
    }
    if(this.pre){c.globalAlpha=.55+.2*Math.sin(T*10);tube(this.ends(this.pre.k,this.pre.i,this.pre.j),22,this.turn,false);c.globalAlpha=1}
    for(let j=0;j<=BY;j++)for(let i=0;i<=BX;i++){const x=OX+i*S,y=OY+j*S;disc(x+2,y+8,14,'rgba(12,61,39,.2)');disc(x,y+4,14,'#07321e');disc(x,y,14,'#1c7a4b');disc(x-4,y-5,4,'#a9f0c4')}
  }
};

