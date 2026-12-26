// ---------- Bordfodbold ----------
// Otte stænger på tværs af bordet. Alle ens egne stænger følger fingeren til siden, og et svirp sparker.
// [y set fra blå, antal, afstand, frigang til hver side] for blås stænger; røds er de samme drejet en halv omgang
const BFST=[[868,1,0,104],[764,2,250,170],[556,4,155,58],[348,3,200,92]],BFB=[62,688,60,940],BFM=98,BFR=14,BFX=24;
let bfBil={w:0,b:{}};
const bordfod={name:'Bordfodbold',rule:'Træk fingeren til siden i din egen halvdel, så glider alle dine stænger. Svirp frem mod den anden for at sparke. Et hurtigt svirp snurrer stangen og giver et hårdt skud! Først til 5 mål.',goal:5,tile:['#19a86b','#0a5a38','#fff'],
  init(){this.S=[0,1].map(()=>({u:0,tu:0,vu:0,id:null,kt:9,kraft:0,snur:false,px:0,py:0,pt:0,brugt:false}));this.punch=[9,9];this.wait=0;this.cd=2.1;this.next=Math.random()*2|0;this.serve(this.next)},
  serve(s){this.b={x:375+rnd(-50,50),y:500,vx:rnd(-50,50),vy:s?-95:95};this.trail=[];this.born=0;this.doed=0;this.sidst=-1;beep(500,.12,'triangle',.15,800)},
  // mændene på en stang i bordets koordinater
  maend(s,i){const [y,n,d,f]=BFST[i],u=this.S[s].u*f,L=[];for(let k=0;k<n;k++)L.push(375+u+(k-(n-1)/2)*d);return[s?H-y:y,L]},
  down(p){const s=sideOf(p.y),q=this.S[s];if(q.id!==null)return;q.id=p.id;q.sx=p.x;q.su=q.tu;q.spor=[[T,p.x,p.y]];q.t0=T;q.y0=p.y;q.brugt=false},
  move(p){this.S.forEach((q,s)=>{if(q.id!==p.id)return;q.tu=clamp(q.su+(p.x-q.sx)/105,-1,1);if(Math.abs(q.su+(p.x-q.sx)/105)>1){q.su=q.tu;q.sx=p.x}
    q.spor.push([T,p.x,p.y]);while(q.spor.length>2&&T-q.spor[0][0]>.09)q.spor.shift();const a=q.spor[0],d=(a[2]-p.y)*(s?-1:1),dt=Math.max(.016,T-a[0]);
    if(d<4)q.brugt=q.brugt&&d>-6;if(!q.brugt&&d>16&&d/dt>330){q.brugt=true;this.spark(s,d/dt)}})},
  up(p,af){this.S.forEach((q,s)=>{if(q.id!==p.id)return;q.id=null;if(!af&&!q.brugt&&T-q.t0<.2&&p.x!==undefined&&Math.abs(p.x-q.spor[0][1])<14&&Math.abs(p.y-q.y0)<14)this.spark(s,500)})},
  spark(s,v){const q=this.S[s];if(q.kt<.3||this.cd>0||this.wait>0)return;q.kt=0;q.snur=v>1500;q.kraft=clamp(620+v*.42,800,1650);q.ramt=false;beep(q.snur?300:220,q.snur?.2:.1,'sawtooth',.09,q.snur?900:420)},
  // benene er løftet et øjeblik efter et spark, og så går bolden under
  oppe(q){return q.kt<(q.snur?.5:.34)},
  update(dt){
    for(const q of this.S){const m=9*dt,u=q.u;q.u+=clamp((q.tu-q.u)*(1-Math.exp(-32*dt)),-m,m);q.vu=(q.u-u)/dt}
    if(count(this,dt)){for(const q of this.S)q.kt+=dt;return}
    if(this.wait>0){for(const q of this.S)q.kt+=dt;this.wait-=dt;if(this.wait<=0)this.serve(this.next);return}
    const n=Math.max(1,Math.ceil(dt*240));for(let i=0;i<n;i++){for(const q of this.S)q.kt+=dt/n;if(this.step(dt/n))break}
    this.trail.push([this.b.x,this.b.y]);if(this.trail.length>8)this.trail.shift();
  },
  step(h){
    const b=this.b,[x0,x1,y0,y1]=BFB;b.x+=b.vx*h;b.y+=b.vy*h;const f=Math.exp(-.5*h);b.vx*=f;b.vy*=f;let hit=0;
    if(b.x<x0+BFR){b.x=x0+BFR;hit=-b.vx;b.vx=Math.abs(b.vx)*.8}if(b.x>x1-BFR){b.x=x1-BFR;hit=b.vx;b.vx=-Math.abs(b.vx)*.8}
    const mund=Math.abs(b.x-375)<BFM-BFR*.5;if(!mund){if(b.y<y0+BFR&&b.y>y0-10){b.y=y0+BFR;hit=-b.vy;b.vy=Math.abs(b.vy)*.75}if(b.y>y1-BFR&&b.y<y1+10){b.y=y1-BFR;hit=b.vy;b.vy=-Math.abs(b.vy)*.75}}else if(b.y<y0||b.y>y1){b.x=clamp(b.x,375-BFM+BFR,375+BFM-BFR)}
    if(hit>120)beep(560,.04,'triangle',.1,420);
    if(b.y<y0-16||b.y>y1+16){this.maal(b.y<500?0:1);return true}
    for(const s of [0,1]){
      const q=this.S[s],fr=s?1:-1;
      for(let i=0;i<4;i++){
        const y=s?H-BFST[i][0]:BFST[i][0];if(Math.abs(b.y-y)>52)continue;const M=this.maend(s,i)[1],vx=q.vu*BFST[i][3];
        for(const mx of M){
          const dx=b.x-mx,dy=(b.y-y)*fr;
          if(q.kt<.1){if(Math.abs(dx)<BFX+BFR&&dy>-38&&dy<44){
            // sparket: bolden går fremad og til siden, alt efter hvor den bliver ramt
            const v=q.kraft,a=clamp(dx/(BFX+BFR),-1,1)*.5+clamp(vx/900,-.35,.35);b.vx=Math.sin(a)*v;b.vy=Math.cos(a)*v*fr;b.y=y+fr*Math.max(dy,20);this.sidst=s;this.doed=0;if(!q.ramt){q.ramt=true;beep(180,.09,'square',.16,90);fx.burst(b.x,b.y,8,['#fff',SUN],340,8);fx.ring(b.x,b.y,'#fff',60,10);if(v>1350){fx.shake=8;fx.stop=.03}}return false}
          }else if(!this.oppe(q)){
            // foden er en lille kasse, som bolden preller af på
            const cx=clamp(b.x,mx-15,mx+15),cy=clamp(b.y,y-9,y+9),ex=b.x-cx,ey=b.y-cy,d=Math.hypot(ex,ey);if(d>=BFR)continue;
            let nx=ex/d,ny=ey/d;if(d<.01){nx=0;ny=b.vy>0?-1:1}b.x=cx+nx*BFR;b.y=cy+ny*BFR;const v=(b.vx-vx)*nx+b.vy*ny;if(v<0){b.vx-=1.45*v*nx;b.vy-=1.45*v*ny;b.vx+=(vx-b.vx)*.12;if(v<-140){beep(380,.04,'square',.07,260);fx.burst(b.x,b.y,3,['#fff'],140,5)}}
          }
        }
      }
    }
    // bordet hælder en anelse mod den nærmeste stang, så bolden aldrig ligger, hvor ingen kan nå den
    let ny=0,nd=1e9;for(let i=0;i<8;i++){const y=i<4?BFST[i][0]:H-BFST[i-4][0];if(Math.abs(b.y-y)<nd){nd=Math.abs(b.y-y);ny=y}}
    if(nd>24)b.vy+=Math.sign(ny-b.y)*150*h;const kant=b.y>800||b.y<200;if(kant&&Math.abs(b.x-375)>108)b.vx-=Math.sign(b.x-375)*260*h;if(b.y>892)b.vy-=420*h;if(b.y<108)b.vy+=420*h;
    const sp=Math.hypot(b.vx,b.vy);if(sp>1750){b.vx*=1750/sp;b.vy*=1750/sp}
    this.doed=sp<45?this.doed+h:Math.max(0,this.doed-h*.5);if(this.doed>5){this.doed=0;b.vx+=rnd(-1,1)*190;b.vy+=(Math.random()<.5?-1:1)*rnd(130,230);fx.pop('Bump!','Bump!',70,.7);fx.shake=10;beep(120,.15,'square',.12,60)}
    return false;
  },
  maal(w){const y=w?1000:0;this.next=1-w;this.wait=1.5;this.punch[w]=0;fx.shake=18;fx.confetti(this.b.x,y,60,w?-Math.PI/2:Math.PI/2,1400);fx.ring(this.b.x,y,SUN,280,28);if(score[w]<6)fx.pop(w?'Av!':'Mål!',w?'Mål!':'Av!',130,1.2);tune([523,659,784,1047],.07);point(w)},
  tick(dt){for(const s of [0,1])this.punch[s]+=dt;this.born+=dt},
  // en mand set oppefra, gemt som billede. Benet stikker frem eller tilbage, når stangen drejer
  mand(s,mood){
    if(bfBil.w!==cv.width)bfBil={w:cv.width,b:{}};const key=s+mood;let o=bfBil.b[key];if(!o){const k=cv.width/W;o=document.createElement('canvas');o.width=o.height=Math.ceil(72*k);const old=c;c=o.getContext('2d');c.scale(k,k);c.translate(36,36);
      c.fillStyle=DARK[s];rr(-23,-11,46,29,11);c.fill();c.fillStyle=COL[s];rr(-23,-15,46,28,11);c.fill();c.fillStyle='rgba(255,255,255,.9)';c.fillRect(-23,-4,46,6);blob(0,-1,16.5,s,{rot:0,noShadow:true,mood,ph:9});c=old;bfBil.b[key]=o}return o},
  bord(){
    const [x0,x1,y0,y1]=BFB;c.fillStyle='#ffd84a';c.fillRect(0,0,W,H);for(let i=0;i<12;i++)for(let j=0;j<16;j++)if((i+j)%2)disc(i*68,j*68,15,'#ffe270');
    c.fillStyle='rgba(90,50,5,.3)';rr(34,34,694,944,34);c.fill();c.fillStyle='#7a3f12';rr(28,26,694,956,34);c.fill();c.fillStyle='#b5651d';rr(28,18,694,956,34);c.fill();c.fillStyle='#d98a3a';rr(36,24,678,8,4);c.fill();
    c.fillStyle='#07321e';c.fillRect(375-BFM,24,BFM*2,y0-20);c.fillRect(375-BFM,y1-4,BFM*2,34);both(s=>{c.fillStyle=COL[s];rr(375-BFM-14,y1-2,14,34,6);c.fill();rr(375+BFM,y1-2,14,34,6);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.beginPath();for(let x=375-BFM+10;x<375+BFM;x+=14){c.moveTo(x,y1);c.lineTo(x,y1+30)}for(let y=y1+6;y<y1+32;y+=11){c.moveTo(375-BFM,y);c.lineTo(375+BFM,y)}c.stroke()});
    c.save();rr(x0,y0,x1-x0,y1-y0,16);c.clip();for(let i=0;i<9;i++){c.fillStyle=i%2?'#25b361':'#1fa556';c.fillRect(x0,y0+i*98,x1-x0,98)}c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=6;c.beginPath();c.arc(375,500,76,0,TAU);c.moveTo(x0,500);c.lineTo(x1,500);c.stroke();disc(375,500,9,'#fff');both(()=>{c.strokeRect(375-150,y1-120,300,130)});c.strokeStyle='rgba(4,50,24,.32)';c.lineWidth=20;rr(x0-3,y0-1,x1-x0+14,y1-y0+14,18);c.stroke();c.restore();
  },
  draw(){
    bg('bordfod',()=>this.bord());const b=this.b,vis=this.wait<=0||this.wait>1.15;
    both(s=>{const z=wob(this.punch[s]);c.save();c.translate(628,605);c.globalAlpha=.92;c.scale(z,z);label(score[s],0,0,58,'#fff',DARK[s]);c.restore()});c.globalAlpha=1;
    if(vis){const sp=Math.hypot(b.vx,b.vy),z=elastic(this.born/.6);if(sp>500)this.trail.forEach((t,i)=>{c.globalAlpha=i/26;disc(t[0],t[1],BFR*(.4+i/14),'#fff')});c.globalAlpha=1;oval(b.x+4,b.y+9,BFR,BFR*.9,'rgba(4,50,24,.35)');disc(b.x,b.y+3,BFR*z,'#c9cfd6');disc(b.x,b.y,BFR*z,'#fff');c.save();c.translate(b.x,b.y);c.rotate((b.x+b.y)*.045);for(let i=0;i<3;i++){const a=i*TAU/3;disc(Math.cos(a)*7*z,Math.sin(a)*7*z,3.6*z,INK)}c.restore()}
    for(const s of [1,0])for(let i=0;i<4;i++){
      const [y,M]=this.maend(s,i),q=this.S[s],fr=s?1:-1,u=q.u*BFST[i][3],op=this.oppe(q),dur=q.snur?.5:.34,k=clamp(q.kt/dur,0,1);
      // vinklen: 0 er lodret ned, + er fremad
      const a=q.kt>=dur?0:q.snur?smooth(k)*TAU:k<.2?-.7+k/.2*2:1.3*(1-Math.pow((k-.2)/.8,3)),ben=Math.sin(a)*32*fr;
      c.fillStyle='rgba(4,40,20,.25)';c.fillRect(62,y+13,626,7);
      for(const x of M){oval(x+4,y+15+ben*.4,20,13,'rgba(4,40,20,.25)');if(Math.abs(ben)>3){c.strokeStyle='#f2f2f2';c.lineWidth=17;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x,y+ben);c.stroke();c.fillStyle=INK;rr(x-14,y+ben-8,28,16,7);c.fill()}}
      const g0=s?6:694,ux=u*.42;c.fillStyle='#6b7680';c.fillRect(20,y-4,710,11);c.fillStyle='#cfd8df';c.fillRect(20,y-5,710,8);c.fillStyle='#fff';c.fillRect(20,y-4,710,2.5);
      for(const x of [50,700]){disc(x,y+2,12,'#4a2408');disc(x,y-1,12,'#ffd21f');disc(x,y-1,7,'#cfd8df')}
      const hx=(s?-6:704)+ux*.45;c.fillStyle=DARK[s];rr(hx,y-14,52,34,12);c.fill();c.fillStyle=COL[s];rr(hx,y-18,52,33,12);c.fill();c.fillStyle='rgba(255,255,255,.4)';rr(hx+7,y-13,38,6,3);c.fill();
      const mood=this.wait>0?(this.next!==s?'jubel':'ked'):op?'sur':'glad',o=this.mand(s,mood);for(const x of M){c.save();c.translate(x,y);if(s)c.rotate(Math.PI);c.drawImage(o,-36,-36,72,72);c.restore()}
    }
    countDraw(this);
  },
  scene(){
    c.fillStyle='rgba(255,255,255,.16)';rr(-150,-90,300,164,20);c.fill();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=5;c.beginPath();c.moveTo(-150,-8);c.lineTo(150,-8);c.moveTo(38,-8);c.arc(0,-8,38,0,TAU);c.stroke();
    const u=(T*.8)%2,d=u<1?u:2-u,by=lerp(22,-38,d),bx=Math.sin(T*1.3)*34,kb=Math.exp(-8*Math.min(u,2-u)),kr=Math.exp(-8*Math.abs(u-1));
    for(const s of [1,0]){const y=s?-56:42,k=s?kr:kb;c.fillStyle='#6b7680';c.fillRect(-150,y-2,300,11);c.fillStyle='#e3e9ee';c.fillRect(-150,y-4,300,9);for(const i of [-1,0,1]){const x=i*92+(i?0:bx);c.fillStyle='#fff';if(k>.15){c.fillStyle='#fff';rr(x-9,s?y:y-34*k,18,34*k,8);c.fill()}c.fillStyle=DARK[s];rr(x-31,y-12,62,36,13);c.fill();c.fillStyle=COL[s];rr(x-31,y-18,62,36,13);c.fill();blob(x,y-2,24,s,{rot:0,noShadow:true,mood:k>.3?'sur':'glad',look:[bx-x,by-y],ph:i})}}
    oval(bx+3,by+7,13,11,'rgba(4,50,24,.35)');disc(bx,by,13,'#fff');for(let i=0;i<3;i++){const a=i*TAU/3+T*5;disc(bx+Math.cos(a)*6,by+Math.sin(a)*6,3.4,INK)}
  }
};
