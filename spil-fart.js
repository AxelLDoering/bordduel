// Hurtige spil: tovtrækning, kampvognsduel og hold bolden oppe

// ---------- Tovtrækning ----------
const tov={name:'Tovtrækning',rule:'Tryk så hurtigt, du kan, i din egen halvdel, og træk den anden ned i mudderet. Når tovet er af guld, tæller hvert tryk dobbelt! Først til 3 vinder.',goal:3,pause:[706,500],tile:['#a5d83a','#5c8a12','#fff'],
  init(){this.punch=[9,9];this.round()},
  round(){this.o=0;this.v=0;this.cd=2.1;this.end=0;this.time=0;this.tap=[9,9];this.gold=0;this.next=rnd(2.5,4.5);this.win=-1},
  down(p){
    if(this.cd>0||this.end>0)return;const s=sideOf(p.y);this.tap[s]=0;this.v+=(s?-1:1)*(this.gold>0?110:55)*(1+this.time/14);
    beep(s?260:220,.05,'triangle',.14,s?340:300);fx.burst(p.x,p.y,4,[LITE[s],'#fff'],260,9);if(this.gold>0)fx.ring(p.x,p.y,SUN,60,10);
  },
  move(){},up(){},
  tick(dt){for(const s of [0,1]){this.punch[s]+=dt;this.tap[s]+=dt}},
  update(dt){
    if(this.end>0){this.end-=dt;if(this.end<=0)this.round();return}
    if(count(this,dt))return;
    this.time+=dt;if(this.gold>0)this.gold-=dt;else if((this.next-=dt)<=0){this.gold=1.6;this.next=rnd(3,5);fx.pop('Dobbelt!','Dobbelt!',90,.9);tune([880,1175],.07)}
    this.v*=Math.exp(-4*dt);this.o+=this.v*dt;
    if(Math.abs(this.o)>=200){
      const w=this.win=this.o>0?0:1;this.o=w?-200:200;this.end=2;this.punch[w]=0;fx.shake=16;
      fx.burst(375,500,40,['#7a4a1e','#9b6430','#5c3511'],620,20);fx.ring(375,500,'#9b6430',190,26);beep(120,.4,'sawtooth',.2,50);tune([523,784],.12);fx.pop(w?'Plask!':'Point!',w?'Point!':'Plask!',110,1.5);point(w);
    }
  },
  draw(){
    bg('tov',()=>{
      for(let i=0;i<10;i++){c.fillStyle=i%2?'#93cc32':'#a5d83a';c.fillRect(0,i*100,W,100)}
      let q=11;const r=()=>(q=q*16807%2147483647)/2147483647;
      for(let i=0;i<60;i++){const x=r()*W,y=r()*H;c.strokeStyle='#7db51f';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x-7,y-9);c.lineTo(x,y);c.lineTo(x+7,y-9);c.stroke();if(i%5===0){for(let k=0;k<5;k++)disc(x+30+Math.cos(k*TAU/5)*8,y+Math.sin(k*TAU/5)*8,6,'#fff');disc(x+30,y,5,SUN)}}
      oval(375,508,186,112,'#6f9c1a');oval(375,500,180,106,'#5c3511');oval(375,506,168,94,'#7a4a1e');oval(330,480,60,22,'#94602c');oval(430,525,36,12,'#94602c');
      both(s=>{disc(375,1008,142,DARK[s]);disc(375,1016,140,COL[s])});
    });
    const o=this.o,gold=this.gold>0,sh=!this.end&&this.cd<=0?Math.sin(T*50)*Math.min(5,Math.abs(this.v)/40):0,y0=705+o,y1=295+o,rope=[[375,y1],[375+sh,500],[375,y0]];
    c.lineCap='round';const ln=(w,col,dx=0,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();rope.forEach((q,i)=>i?c.lineTo(q[0]+dx,q[1]):c.moveTo(q[0]+dx,q[1]));c.stroke();c.setLineDash([])};
    ln(20,'rgba(40,25,5,.3)',10);ln(20,gold?'#c98700':'#9b6a34');ln(14,gold?SUN:'#d9a866',-2);c.lineDashOffset=-o;ln(12,gold?'#fff':'#b58145',-1,[4,16]);c.lineDashOffset=0;
    c.save();c.translate(375+sh,500+o);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-17);c.lineTo(74+Math.sin(T*6)*6,0);c.lineTo(0,17);c.fill();disc(0,0,15,INK);disc(0,-3,13,'#fff');c.restore();
    [y0,y1].forEach((y,s)=>{
      const e=this.end>0,w=this.win===s,pull=Math.exp(-8*this.tap[s]),lose=s?o:-o;
      blob(375,y+(s?-1:1)*(pull*12-(e&&w?Math.abs(Math.sin(T*10))*22:0)),62,s,{mood:e?(w?'jubel':'svimmel'):pull>.35?'sur':lose>90?'bange':'glad',sweat:!e&&lose>50,look:[0,s?60:-60],sy:1-.13*pull});
      if(e&&!w){c.globalAlpha=.9;oval(375,y+(s?-44:44),84,34,'#7a4a1e');c.globalAlpha=1}
    });
    both(s=>{const k=1+.14*Math.exp(-9*this.tap[s]);c.save();c.translate(375,948);c.scale(k,k);label('Tryk!',0,0,52,'#fff',DARK[s]);c.restore();const z=wob(this.punch[s]);c.save();c.translate(95,925);c.scale(z,z);label(score[s],0,0,84,'#fff',DARK[s]);c.restore()});
    countDraw(this);
  },
  scene(){
    const o=Math.sin(T*1.4)*26+Math.sin(T*5)*4;oval(0,44,64,22,'#5c3511');oval(0,42,56,17,'#7a4a1e');
    tube([[-100+o,16],[100+o,16]],10,0,false);c.strokeStyle='#d9a866';c.lineWidth=12;c.beginPath();c.moveTo(-100+o,16);c.lineTo(100+o,16);c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(o-10,18);c.lineTo(o+10,18);c.lineTo(o,48);c.fill();
    blob(-104+o,14,42,0,{rot:0,mood:o<0?'jubel':'sur',look:[60,0]});blob(104+o,14,42,1,{rot:0,mood:o>0?'jubel':'sur',look:[-60,0]});
  }
};

// ---------- Kampvognsduel ----------
// øverste halvdel af hver bane; nederste halvdel er den samme drejet en halv omgang
const BANER=[
 ['............','............','..##...##...','..#......#..','......#.....','..##..#.....'],
 ['............','...#........','...#..###...','..........#.','.##.....#...','......##....'],
 ['............','.....#......','.##..#..##..','............','...#....#...','...##..##...'],
 ['............','..#...#.....','..#...#..#..','..##......#.','............','#...####...#']];
const tank={name:'Kampvognsduel',rule:'Træk fingeren i venstre side for at køre, og tryk på knappen til højre for at skyde. Kuglerne preller af på væggene og kan også ramme dig selv! Først til 5.',goal:5,pause:[262,66],tile:['#e8b04a','#96651a','#fff'],
  init(){this.punch=[9,9];this.fp=[9,9];this.last=-1;this.nr=0;this.round()},
  round(){
    let k;do k=Math.random()*BANER.length|0;while(k===this.last);this.last=k;this.nr++;const top=BANER[k],all=top.concat(top.slice().reverse().map(r=>[...r].reverse().join('')));
    this.w=[];all.forEach((r,j)=>[...r].forEach((q,i)=>q==='#'&&this.w.push([15+i*60,140+j*60])));
    this.t=[{x:15+2.5*60,y:140+10.5*60,a:-Math.PI/2},{x:15+9.5*60,y:140+1.5*60,a:Math.PI/2}];this.t.forEach(t=>{t.st=null;t.dx=t.dy=0;t.dead=false;t.rec=9});
    this.b=[];this.cd=2.1;this.end=0;
  },
  down(p){
    const s=sideOf(p.y),q=own(p,s),t=this.t[s];
    if(q.x>540&&q.y>800)return this.shoot(s);if(!t.st)t.st={id:p.id,x:p.x,y:p.y,cx:p.x,cy:p.y};
  },
  move(p){for(const t of this.t)if(t.st&&t.st.id===p.id){const f=t.st;f.cx=p.x;f.cy=p.y;let dx=p.x-f.x,dy=p.y-f.y;const d=Math.hypot(dx,dy);if(d>70){f.x=p.x-dx/d*70;f.y=p.y-dy/d*70}t.dx=d>12?dx/d:0;t.dy=d>12?dy/d:0}},
  up(p){for(const t of this.t)if(t.st&&t.st.id===p.id){t.st=null;t.dx=t.dy=0}},
  shoot(s){
    const t=this.t[s];if(this.cd>0||this.end>0||this.b.filter(b=>b.s===s).length>=4)return;this.fp[s]=0;t.rec=0;
    const cx=Math.cos(t.a),cy=Math.sin(t.a);let x=t.x+cx*34,y=t.y+cy*34;if(this.solid(x,y,8)){x=t.x;y=t.y}
    this.b.push({x,y,vx:cx*330,vy:cy*330,s,n:0,t:0});fx.burst(x,y,8,['#fff',SUN,'#ff9a1f'],260,10);beep(240,.12,'square',.14,90);
  },
  solid(x,y,r){return x<15+r||x>735-r||y<140+r||y>860-r||this.w.some(w=>x>w[0]-r&&x<w[0]+60+r&&y>w[1]-r&&y<w[1]+60+r)},
  tick(dt){for(const s of [0,1]){this.punch[s]+=dt;this.fp[s]+=dt;this.t[s].rec+=dt}},
  update(dt){
    if(this.end>0){this.end-=dt;if(this.end<=0)this.round();return}
    if(count(this,dt))return;
    for(const t of this.t)if(t.dx||t.dy){
      const g=Math.atan2(t.dy,t.dx);let d=((g-t.a)%TAU+TAU*1.5)%TAU-Math.PI;t.a+=clamp(d,-7*dt,7*dt);const v=160*Math.max(0,Math.cos(d))*dt;t.x+=Math.cos(t.a)*v;t.y+=Math.sin(t.a)*v;
      t.x=clamp(t.x,39,711);t.y=clamp(t.y,164,836);
      for(const w of this.w){const nx=clamp(t.x,w[0],w[0]+60),ny=clamp(t.y,w[1],w[1]+60),ex=t.x-nx,ey=t.y-ny,e=Math.hypot(ex,ey);if(e<24&&e>0){t.x=nx+ex/e*24;t.y=ny+ey/e*24}}
      if(Math.random()<dt*14)fx.burst(t.x-Math.cos(t.a)*22,t.y-Math.sin(t.a)*22,1,['#d9b26a'],50,9);
    }
    const h=dt/3;
    for(let i=0;i<3;i++)for(const b of this.b){
      if(b.dead)continue;b.t+=h;let k=0;
      b.x+=b.vx*h;if(this.solid(b.x,b.y,7)){b.x-=b.vx*h;b.vx*=-1;k=1}b.y+=b.vy*h;if(this.solid(b.x,b.y,7)){b.y-=b.vy*h;b.vy*=-1;k=1}
      if(k){b.n++;fx.burst(b.x,b.y,3,['#fff',SUN],150,6);beep(700,.03,'triangle',.07,500);if(b.n>5)b.dead=true}
      if(b.t>7)b.dead=true;
      this.t.forEach((t,s)=>{if(this.end||b.dead||b.s===s&&b.t<.3||Math.hypot(t.x-b.x,t.y-b.y)>30)return;
        b.dead=t.dead=true;this.end=2;const w=1-s;this.punch[w]=0;fx.shake=24;fx.burst(t.x,t.y,44,[SUN,'#ff9a1f','#fff',COL[s]],700,18);fx.ring(t.x,t.y,'#fff',170,28);fx.ring(t.x,t.y,SUN,110,18);beep(160,.6,'sawtooth',.25,35);
        const own=b.s===s?'Selvmål!':'Bum!';fx.pop(w?own:'Point!',w?'Point!':own,105,1.6);point(w)});
    }
    for(let i=0;i<this.b.length;i++)for(let j=i+1;j<this.b.length;j++){const a=this.b[i],b=this.b[j];if(!a.dead&&!b.dead&&a.s!==b.s&&Math.hypot(a.x-b.x,a.y-b.y)<15){a.dead=b.dead=true;fx.burst(a.x,a.y,10,['#fff',SUN],300,9)}}
    this.b=this.b.filter(b=>!b.dead);
  },
  vogn(x,y,a,s,o={}){
    c.save();c.translate(x,y);c.save();c.translate(4,9);c.rotate(a);c.fillStyle='rgba(60,35,5,.3)';rr(-27,-25,54,50,10);c.fill();c.restore();
    c.rotate(a);for(const k of [-1,1]){c.fillStyle='#10231a';rr(-26,k*18-7,52,14,6);c.fill();c.strokeStyle='#476052';c.lineWidth=4;c.setLineDash([3,6]);c.lineDashOffset=o.roll||0;c.beginPath();c.moveTo(-22,k*18);c.lineTo(22,k*18);c.stroke();c.setLineDash([])}
    c.fillStyle=DARK[s];rr(-22,-15,44,30,8);c.fill();const r=(o.rec||0)*10;c.fillStyle='#10231a';rr(6-r,-7,38,14,5);c.fill();c.fillStyle=LITE[s];rr(6-r,-6,34,9,4);c.fill();c.restore();
    blob(x,y,17,s,{noShadow:true,rot:o.rot,mood:o.mood,look:[Math.cos(a)*60,Math.sin(a)*60]});
  },
  draw(){
    bg('tank'+this.nr,()=>{
      c.fillStyle='#96651a';c.fillRect(0,0,W,H);c.fillStyle='#efc062';c.fillRect(15,140,720,720);let q=5;const r=()=>(q=q*16807%2147483647)/2147483647;
      for(let i=0;i<50;i++)oval(30+r()*690,155+r()*690,8+r()*22,4+r()*6,'#e4b04c');
      c.fillStyle='rgba(90,55,10,.3)';for(const w of this.w)c.fillRect(w[0]+6,w[1]+14,60,60);
      for(const w of this.w){c.fillStyle='#0c6a38';rr(w[0],w[1]+4,60,60,10);c.fill()}for(const w of this.w){c.fillStyle='#2fbd5f';rr(w[0],w[1]-6,60,58,10);c.fill();c.fillStyle='#7ee04b';rr(w[0]+6,w[1]-2,30,8,4);c.fill();disc(w[0]+40,w[1]+30,7,'#27a852');disc(w[0]+20,w[1]+38,5,'#27a852')}
      c.lineJoin='round';c.strokeStyle='#0c6a38';c.lineWidth=12;c.strokeRect(9,138,732,730);c.strokeStyle='#22a957';c.strokeRect(9,132,732,730);
      both(s=>{c.fillStyle=DARK[s];rr(-20,874,W+40,200,30);c.fill();c.fillStyle=COL[s];rr(-20,882,W+40,200,30);c.fill()});
    });
    this.b.forEach(b=>{oval(b.x+3,b.y+8,8,6,'rgba(60,35,5,.3)');disc(b.x-b.vx*.025,b.y-b.vy*.025,5,LITE[b.s]);disc(b.x,b.y,8,DARK[b.s]);disc(b.x-1,b.y-2,6,'#fff')});
    this.t.forEach((t,s)=>{if(t.dead){oval(t.x,t.y+4,34,28,'rgba(50,30,5,.45)');blob(t.x,t.y,20,s,{mood:'svimmel'});return}this.vogn(t.x,t.y,t.a,s,{rec:Math.exp(-9*t.rec),roll:t.x+t.y,mood:this.end>0?'jubel':this.b.some(b=>Math.hypot(b.x-t.x,b.y-t.y)<90&&b.t>.3)?'bange':'glad'})});
    both(s=>{
      const t=this.t[s],f=t.st;let kx=0,ky=0;if(f){kx=clamp((f.cx-f.x)*.5,-28,28)*(s?-1:1);ky=clamp((f.cy-f.y)*.5,-28,28)*(s?-1:1)}
      disc(150,941,52,DARK[s]);disc(150+kx,941+ky+5,30,'rgba(0,0,0,.3)');disc(150+kx,941+ky,30,'#fff');for(let i=0;i<4;i++){const a=i*TAU/4;c.save();c.translate(150+Math.cos(a)*42,941+Math.sin(a)*42);c.rotate(a);c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.moveTo(6,0);c.lineTo(-3,-7);c.lineTo(-3,7);c.fill();c.restore()}
      const d=this.fp[s]<.12?7:0;disc(640,949,50,'#8a5a00');disc(640,939+d,50,SUN);text('Skyd',640,941+d,32,INK);
      const z=wob(this.punch[s]);c.save();c.translate(375,941);c.scale(z,z);label(score[s],0,0,76,'#fff',DARK[s]);c.restore();
    });
    countDraw(this);
  },
  scene(){
    const a=Math.sin(T*1.1)*.3,u=(T*.55)%1,p=[[-88,30],[0,-72],[92,22]],i=u<.5?0:1,q=u<.5?u*2:u*2-1,x=lerp(p[i][0],p[i+1][0],q),y=lerp(p[i][1],p[i+1][1],q);
    c.fillStyle='#0c6a38';rr(-30,-96,60,24,8);c.fill();c.fillStyle='#2fbd5f';rr(-30,-102,60,24,8);c.fill();c.fillStyle='#0c6a38';rr(-26,14,52,58,9);c.fill();c.fillStyle='#2fbd5f';rr(-26,6,52,56,9);c.fill();
    disc(x,y,9,'#0f3f9e');disc(x,y-2,7,'#fff');c.save();c.translate(-100,34);c.scale(1.7,1.7);this.vogn(0,0,-.82+a*.1,0,{rot:0,rec:Math.exp(-u*12)});c.restore();c.save();c.translate(104,30);c.scale(1.7,1.7);this.vogn(0,0,-2.4+a,1,{rot:0,mood:u>.6?'bange':'glad'});c.restore();
  }
};

// ---------- Hold bolden oppe (sammen) ----------
const bold={name:'Hold bolden oppe',rule:'I er på samme hold! Træk jeres figurer fra side til side, og send bolden frem og tilbage. Stjerner giver 3 ekstra point. I har tre liv.',goal:0,coop:true,pause:[712,500],tile:['#ff7fb5','#b03a72','#fff'],
  init(){this.px=[375,375];this.tx=[375,375];this.vx=[0,0];this.ids=[null,null];this.hitT=[9,9];this.life=3;this.balls=[];this.star=null;this.sT=3;this.cd=2.1;this.lost=9;this.n=0;this.punch=9;this.dir=0},
  add(){const a=rnd(-.45,.45),d=this.dir=1-this.dir;this.balls.push({x:375,y:500,vx:Math.sin(a)*400,vy:Math.cos(a)*400*(d?1:-1),v:Math.min(760,410+this.n*7),tr:[]})},
  down(p){const s=sideOf(p.y);if(this.ids[s]===null){this.ids[s]=p.id;this.tx[s]=p.x}},
  move(p){for(const s of [0,1])if(this.ids[s]===p.id)this.tx[s]=p.x},
  up(p){for(const s of [0,1])if(this.ids[s]===p.id)this.ids[s]=null},
  tick(dt){this.hitT[0]+=dt;this.hitT[1]+=dt;this.lost+=dt;this.punch+=dt},
  gain(k){score[0]=score[1]=score[0]+k;this.punch=0},
  update(dt){
    for(const s of [0,1]){const o=this.px[s];this.px[s]=lerp(o,clamp(this.tx[s],118,632),1-Math.exp(-28*dt));this.vx[s]=(this.px[s]-o)/dt}
    if(count(this,dt))return;
    if(!this.balls.length)this.add();
    if(this.star){this.star.t+=dt;if(this.star.t>9)this.star=null}else if((this.sT-=dt)<=0){this.star={x:rnd(120,630),y:rnd(360,640),t:0};this.sT=rnd(3,6)}
    const h=dt/3;
    for(let i=0;i<3;i++)for(const b of this.balls){
      if(b.dead)continue;const m=Math.hypot(b.vx,b.vy)||1;b.vx*=b.v/m;b.vy*=b.v/m;b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.x<42){b.x=42;b.vx=Math.abs(b.vx);beep(500,.04,'triangle',.1)}if(b.x>708){b.x=708;b.vx=-Math.abs(b.vx);beep(500,.04,'triangle',.1)}
      for(const s of [0,1]){const y=s?110:890,d=s?b.y-y:y-b.y,off=b.x-this.px[s];
        if(d<26&&d>-22&&Math.abs(off)<100&&(s?b.vy<0:b.vy>0)){
          const a=clamp(off/100,-1,1)*1.0+rnd(-.05,.05);b.v=Math.min(1050,b.v+14);b.vx=Math.sin(a)*b.v;b.vy=Math.cos(a)*b.v*(s?1:-1);b.y=s?137:863;this.n++;this.gain(1);this.hitT[s]=0;
          beep(330+Math.min(20,this.n%21)*35,.12,'triangle',.22,500+this.n%21*35);fx.burst(b.x,b.y,12,['#fff',SUN,LITE[s]],420,10);fx.ring(b.x,b.y,'#fff',80,12);
          if(this.n%18===0&&this.balls.length<3){this.more=true;fx.pop('Ekstra bold!','Ekstra bold!',88,1.2)}else if(this.n%10===0)fx.pop('Flot!','Flot!',110,.8);
        }}
      if(this.star&&Math.hypot(b.x-this.star.x,b.y-this.star.y)<52){fx.confetti(this.star.x,this.star.y,26,rnd(0,6),600);fx.ring(this.star.x,this.star.y,SUN,140,20);this.star=null;this.sT=rnd(3,6);this.gain(3);tune([784,988,1319],.06)}
      if(b.y<-30||b.y>1030){b.dead=true;this.life--;this.lost=0;fx.shake=20;beep(260,.5,'sawtooth',.18,70);fx.burst(b.x,clamp(b.y,10,990),24,['#fff',SUN],520,14);if(this.life<=0){finish(3);return}fx.pop('Ups!','Ups!',120,1);}
    }
    this.balls=this.balls.filter(b=>!b.dead);if(this.more){this.more=false;this.add()}if(!this.balls.length)this.cd=1.4;
    for(const b of this.balls){b.tr.push([b.x,b.y]);if(b.tr.length>10)b.tr.shift()}
  },
  kugle(x,y,r,a){disc(x,y+r*.18,r,'#c98700');disc(x,y,r,SUN);c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.arc(0,0,r,0,TAU);c.clip();c.fillStyle='#fff';c.beginPath();c.moveTo(0,0);c.arc(0,0,r,0,.9);c.moveTo(0,0);c.arc(0,0,r,2.1,3);c.moveTo(0,0);c.arc(0,0,r,4.2,5.1);c.fill();c.restore();oval(x-r*.35,y-r*.4,r*.25,r*.15,'rgba(255,255,255,.9)',-.6)},
  draw(){
    bg('bold',()=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ff9ec7');g.addColorStop(.5,'#ffd0e2');g.addColorStop(1,'#ff9ec7');c.fillStyle=g;c.fillRect(0,0,W,H);
      for(const [x,y,k] of [[170,330,1],[560,420,1.3],[220,610,1.2],[590,700,.9]]){c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(x,y,38*k,0,TAU);c.arc(x+42*k,y-12*k,46*k,0,TAU);c.arc(x+88*k,y+2*k,34*k,0,TAU);c.fill()}
      for(const x of [0,728]){c.fillStyle='#b03a72';c.fillRect(x,0,22,H);c.fillStyle='#ff7fb5';c.fillRect(x+(x?4:0),0,18,H)}
      both(()=>{c.fillStyle='rgba(176,58,114,.35)';for(let i=0;i<19;i++){c.beginPath();c.moveTo(22+i*37.2,H);c.lineTo(40+i*37.2,H-30);c.lineTo(59+i*37.2,H);c.fill()}})});
    c.save();c.translate(375,500);c.globalAlpha=.9;const z=wob(this.punch);c.scale(z,z);c.rotate(Math.PI/2);label(score[0],0,0,150,'#fff','#d85a94');c.restore();
    for(let i=0;i<3;i++){const on=i<this.life,x=70,y=440+i*60,k=on?1+.06*Math.sin(T*4+i):.8;c.save();c.translate(x,y);c.scale(k,k);c.rotate(Math.PI/2);c.fillStyle=on?'#f0402e':'rgba(176,58,114,.35)';c.beginPath();c.moveTo(0,20);c.bezierCurveTo(-34,-6,-18,-28,0,-10);c.bezierCurveTo(18,-28,34,-6,0,20);c.fill();c.restore()}
    if(this.star){const q=this.star,k=elastic(q.t/.6)*(q.t>8.5?(9-q.t)*2:1);star(q.x+3,q.y+8,34*k,'rgba(176,58,114,.4)',T);star(q.x,q.y+4,34*k,'#c98700',T);star(q.x,q.y,34*k,SUN,T)}
    for(const b of this.balls){b.tr.forEach((q,i)=>{c.globalAlpha=i/24;disc(q[0],q[1],8+i*1.4,'#fff')});c.globalAlpha=1;oval(b.x+6,b.y+14,20,18,'rgba(120,30,70,.25)');this.kugle(b.x,b.y,22,T*6)}
    for(const s of [0,1]){
      const y=s?88:912,x=this.px[s],k=Math.exp(-9*this.hitT[s])*Math.cos(this.hitT[s]*28),d=s?-1:1,b=this.balls[0];
      c.save();c.translate(x,y+d*k*14);c.rotate((s?Math.PI:0)+clamp(this.vx[s]/9000,-.15,.15));c.fillStyle=DARK[s];rr(-95,-24,190,40,20);c.fill();c.fillStyle=LITE[s];rr(-95,-30,190,36,18);c.fill();c.fillStyle='rgba(255,255,255,.55)';rr(-78,-25,90,8,4);c.fill();c.restore();
      blob(x,y+d*(k*14+36),46,s,{noShadow:true,mood:this.lost<1.2?'ked':this.hitT[s]<.6?'jubel':'glad',look:b?[b.x-x,b.y-y]:[0,-d*60],sy:1-.2*k});
    }
    if(this.cd>0&&this.life===3&&!this.n)countDraw(this);
  },
  scene(){
    const u=(T*.9)%2,d=u<1?u:2-u,x=lerp(-96,96,d),y=-20-Math.sin(d*Math.PI)*58,a=Math.exp(-8*Math.min(u,2-u)),b=Math.exp(-8*Math.abs(u-1));
    for(const s of [0,1]){const X=s?100:-100,k=s?b:a;c.fillStyle=DARK[s];rr(X-50,4+k*10,100,20,10);c.fill();c.fillStyle=LITE[s];rr(X-50,k*10,100,18,9);c.fill();blob(X,48+k*10,34,s,{rot:0,noShadow:true,mood:k>.3?'jubel':'glad',look:[x-X,y-48]})}
    this.kugle(x,y,20,T*5);
  }
};
