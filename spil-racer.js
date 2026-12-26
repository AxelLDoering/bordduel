// ---------- Racerbanen ----------
// Hver spiller tegner sin halvdel af banen fra venstre til højre port. Halvdelene samles til én rundkørsel.
const racerA=[95,500],racerB=[655,500],racerR=39,racerTOP=130;
const racer={name:'Racerbanen',rule:'Tegn hver jeres halvdel af banen med fingeren, og læg to oliepletter. I løbet kører bilerne selv, og I styrer til siderne. Drej hårdt, så bilen skrider, for at lade turbo op! Først til 2 løb vinder.',goal:2,tile:['#ff7a2e','#a83c00','#fff'],
  init(){
    this.nr=(this.nr||0)+1;this.ph='tegn';this.klar=[false,false];this.raa=[0,1].map(s=>this.tilfaeldig(s));this.selv=[false,false];this.tegner=[null,null];this.olie=[[],[]];this.loeb=0;this.lod=Math.random()*2|0;this.f={};this.t=0;this.cd=0;this.punch=[9,9];this.byg();
  },
  // tilfældig halvdel i spillerens egne koordinater (x fra 95 til 655, y under 500)
  tilfaeldig(){const n=2+(Math.random()*3|0),L=[];for(let i=0;i<n;i++)L.push([lerp(110,640,(i+.5)/n)+rnd(-22,22),i%2===(this.nr+n)%2?rnd(740,815):rnd(565,650)]);if(L[0][1]>700)L.unshift([95,rnd(690,760)]);if(L[L.length-1][1]>700)L.push([655,rnd(690,760)]);return L},
  // jævnt fordelte punkter med ca. d px imellem
  jaevn(P,d,luk){const Q=luk?P.concat([P[0]]):P,U=[Q[0].slice()];let r=d;for(let i=1;i<Q.length;i++){let [x,y]=Q[i-1];const [a,b]=Q[i];let l=Math.hypot(a-x,b-y);while(l>=r&&l>0){x+=(a-x)*r/l;y+=(b-y)*r/l;U.push([x,y]);l=Math.hypot(a-x,b-y);r=d}r-=l}if(luk&&U.length>3&&Math.hypot(U[U.length-1][0]-U[0][0],U[U.length-1][1]-U[0][1])<d*.6)U.pop();return U},
  byg(){
    const h=s=>{const P=this.raa[s].map(q=>[clamp(q[0],62,688),clamp(q[1],560,822)]);return s?P.map(q=>[W-q[0],H-q[1]]):P};
    let P=[racerA,[95,535]].concat(h(0),[[655,535],racerB,[655,465]],h(1),[[95,465]]);P=this.jaevn(P,16,true);
    // udjævn, så ingen sving er skarpere, end bilerne kan klare
    for(let k=0;k<24;k++){const n=P.length;P=P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],a2=P[(i+n-2)%n],b2=P[(i+2)%n];return[(p[0]*2+a[0]*2+b[0]*2+a2[0]+b2[0])/8,(p[1]*2+a[1]*2+b[1]*2+a2[1]+b2[1])/8]})}
    P=this.jaevn(P,16,true);let s0=0,b=1e9;P.forEach((p,i)=>{const e=Math.abs(p[1]-500)+(p[0]>375?999:0);if(e<b){b=e;s0=i}});P=P.slice(s0).concat(P.slice(0,s0));
    const n=P.length;this.P=P;this.V=P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n];return Math.atan2(b[1]-a[1],b[0]-a[0])});this.len=n*16;this.omg=clamp(Math.round(7800/this.len),2,5);
    // turboplader på det lige stykke i hver halvdel
    this.pl=[0,1].map(s=>{let bi=-1,bk=1e9;for(let i=6;i<n-6;i++){if(P[i][1]>=500!==!s||Math.abs(P[i][1]-500)<60)continue;let k=0;for(let q=-4;q<6;q++)k+=Math.abs(this.vink(this.V[(i+q+1+n)%n]-this.V[(i+q+n)%n]));k+=Math.random()*.05;if(k<bk){bk=k;bi=i}}return bi<0?(s?n*3>>2:n>>2):bi});
    this.key='racer'+this.nr+'-'+(this.ver=(this.ver||0)+1);
  },
  vink(a){return((a%TAU)+TAU*1.5)%TAU-Math.PI},
  naer(x,y){let b=1e9,k=0;this.P.forEach((p,i)=>{const e=(p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y);if(e<b){b=e;k=i}});return[k,Math.sqrt(b)]},
  KL:{x:510,y:938,w:220,h:74},BL:{x:240,y:938,w:220,h:74},
  down(p){
    const s=sideOf(p.y),q=own(p,s);
    if(this.ph==='loeb'){if(q.y<868)return;const k=q.x<165?-1:q.x<330?1:2;this.f[p.id]={s,k};if(k===2)this.turbo(s);return}
    if(hit(this.KL,q)){this.klar[s]=!this.klar[s];beep(this.klar[s]?660:440,.09,'triangle',.2,this.klar[s]?880:330);if(this.klar[0]&&this.klar[1])this.videre();return}
    if(this.klar[s])return;
    if(hit(this.BL,q)){if(this.ph==='tegn'){this.tegner[s]=null;this.raa[s]=this.tilfaeldig();this.selv[s]=true;this.byg();beep(500,.1,'triangle',.2,900)}else{this.olie[s]=[];beep(500,.1,'triangle',.2,250)}return}
    if(q.y>870)return;
    if(this.ph==='tegn'){if(!this.tegner[s])this.tegner[s]={id:p.id,L:[[q.x,q.y]]};return}
    // olie: tryk på banen i egen halvdel
    const [k,d]=this.naer(p.x,p.y);if(d>racerR+14)return;const O=this.olie[s],P=this.P[k],dx=p.x-P[0],dy=p.y-P[1],m=Math.min(1,24/Math.max(1,d)),x=P[0]+dx*m,y=P[1]+dy*m;
    if(Math.min(k,this.P.length-k)<7)return this.nej();const g=O.findIndex(o=>Math.hypot(o[0]-x,o[1]-y)<34);if(g>=0){O.splice(g,1);beep(300,.08,'triangle',.18,200);return}if(O.length>1)O.shift();O.push([x,y,k,T]);beep(200,.16,'triangle',.25,90);fx.burst(x,y,8,['#2a1a4d','#5b4a8a'],180,8);
  },
  nej(){beep(170,.12,'square',.08,120)},
  move(p){for(const s of [0,1]){const t=this.tegner[s];if(t&&t.id===p.id){const q=own(p,s),l=t.L[t.L.length-1];if(Math.hypot(q.x-l[0],q.y-l[1])>9&&t.L.length<400)t.L.push([clamp(q.x,62,688),clamp(q.y,540,822)])}}const f=this.f[p.id];if(f&&f.k<2){const q=own(p,f.s);f.k=q.x<165?-1:1}},
  up(p,cancel){
    delete this.f[p.id];for(const s of [0,1]){const t=this.tegner[s];if(!t||t.id!==p.id)continue;this.tegner[s]=null;if(cancel||this.ph!=='tegn')continue;let L=t.L,l=0;for(let i=1;i<L.length;i++)l+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);if(l<220){this.nej();continue}if(l>1900){fx.pop(s?null:'Lidt kortere!',s?'Lidt kortere!':null,62,1);continue}
      if(L[0][0]>L[L.length-1][0])L=L.slice().reverse();this.raa[s]=L.filter((q,i)=>i%2===0);this.selv[s]=true;this.byg();tune([440,587,740],.07);const a=this.olie;a[0]=[];a[1]=[]}
  },
  videre(){this.klar=[false,false];this.tegner=[null,null];if(this.ph==='tegn'){this.ph='olie';this.t=0;tune([523,659],.1)}else this.start()},
  start(){
    this.ph='loeb';this.f={};this.t=0;this.cd=2.1;this.slut=0;const a=this.V[0],flip=(this.loeb+this.lod)%2?-1:1;this.key+='.';
    this.C=[0,1].map(s=>{const o=(s?1:-1)*flip*17;return{x:this.P[0][0]-Math.sin(a)*o,y:this.P[0][1]+Math.cos(a)*o,vx:0,vy:0,a,k:0,om:0,tu:.35,bo:0,olie:0,spin:0,ude:0,skr:0,pr:0,mood:'glad',drej:0}});this.spor=[];this.sp0=0;
  },
  turbo(s){const C=this.C&&this.C[s];if(!C||this.cd>0||C.tu<.3||C.bo>0||this.slut)return;C.bo=.5+C.tu*1.3;C.tu=0;beep(220,.5,'sawtooth',.13,760);fx.burst(C.x,C.y,14,[SUN,'#ff9a1f','#fff'],320,10)},
  styr(s){let d=0;for(const k in this.f){const f=this.f[k];if(f.s===s&&f.k<2)d+=f.k}return clamp(d,-1,1)},
  update(dt){
    this.t+=dt;if(this.ph!=='loeb')return;if(this.slut>0){this.slut-=dt;if(this.slut<=0){if(score[0]>1||score[1]>1)return;this.loeb++;this.start()}return}
    if(count(this,dt))return;const n=this.P.length;
    for(const s of [0,1]){
      const C=this.C[s];C.bo-=dt;C.olie-=dt;C.spin-=dt;const st=this.styr(s);C.drej=lerp(C.drej,st,1-Math.exp(-12*dt));
      // hvor på banen: kun nær det forrige punkt, så man ikke kan skyde genvej
      let b=1e9,k=C.k;for(let q=-6;q<=10;q++){const i=(C.k+q+n)%n,p=this.P[i],e=(p[0]-C.x)*(p[0]-C.x)+(p[1]-C.y)*(p[1]-C.y);if(e<b){b=e;k=i}}
      if(C.k>n*.75&&k<n*.25)C.om++;else if(C.k<n*.25&&k>n*.75)C.om--;C.k=k;C.pr=C.om*n+k;const af=Math.sqrt(b),graes=af>racerR+3;
      if(C.om>=this.omg){this.vandt(s);return}
      C.ude=af>racerR+34?C.ude+dt:Math.max(0,C.ude-dt*2);
      const kap=this.C[1-s].pr-C.pr,mx=(C.bo>0?350:(212+clamp(kap*.5,-5,16))*(1-.2*Math.abs(C.drej)))*(graes&&C.bo<=0?.45:1);
      if(C.spin>0)C.a+=dt*11*(C.sd||1);else C.a+=C.drej*dt*3.8;
      const cx=Math.cos(C.a),cy=Math.sin(C.a),fr=C.vx*cx+C.vy*cy,gx=C.spin>0?0:cx,gy=C.spin>0?0:cy;C.vx+=gx*(C.bo>0?900:400)*dt;C.vy+=gy*(C.bo>0?900:400)*dt;
      // sideværts fart er skrid. Lidt greb giver skrid, olie giver næsten intet
      const sx=-cy,sy=cx,la=C.vx*sx+C.vy*sy,gr=C.olie>0||C.spin>0?.5:Math.abs(st)?4.4:7,la2=la*Math.exp(-gr*dt);C.vx+=(la2-la)*sx;C.vy+=(la2-la)*sy;
      const v=Math.hypot(C.vx,C.vy);if(v>mx){const m=lerp(v,mx,1-Math.exp(-(graes?7:4)*dt))/v;C.vx*=m;C.vy*=m}C.x+=C.vx*dt;C.y+=C.vy*dt;C.v=v;C.skr=Math.abs(la)>38&&v>90?C.skr+dt:0;C.graes=graes;
      if(C.skr>0&&!graes&&C.spin<=0)C.tu=Math.min(1,C.tu+dt*.62);
      if(C.skr>.02||graes&&v>60||C.spin>0)for(const q of [-1,1])this.sporet(C.x-cx*11+sx*q*8,C.y-cy*11+sy*q*8,s,q,graes);else C.sl=null;
      if(C.skr>.1&&Math.random()<dt*22)fx.burst(C.x-cx*14,C.y-cy*14,1,['#e8e4da'],60,10);if(graes&&v>60&&Math.random()<dt*18)fx.burst(C.x-cx*12,C.y-cy*12,1,['#8a5a2b','#3f8a1c'],110,7);if(C.bo>0&&Math.random()<dt*40)fx.burst(C.x-cx*18,C.y-cy*18,1,[SUN,'#ff9a1f','#ff5c2e'],90,11);
      for(const i of this.pl){const p=this.P[i];if(C.bo<.3&&Math.hypot(p[0]-C.x,p[1]-C.y)<34&&(C.plade===undefined||this.t-C.plade>1)){C.plade=this.t;C.bo=Math.max(C.bo,.6);fx.ring(p[0],p[1],SUN,70,10);beep(330,.3,'sawtooth',.11,880)}}
      if(C.olie<=-1.1)for(const O of this.olie)for(const o of O)if(Math.hypot(o[0]-C.x,o[1]-C.y)<21){C.olie=.9;C.spin=.55;C.sd=C.drej<0?-1:Math.abs(C.drej)<.1&&Math.random()<.5?-1:1;C.bo=0;fx.burst(C.x,C.y,10,['#2a1a4d','#5b4a8a'],220,8);beep(620,.5,'sine',.18,180);break}
      C.x=clamp(C.x,20,730);C.y=clamp(C.y,racerTOP+14,H-racerTOP-14);
      // sidder man fast, sættes bilen tilbage på banen
      if(C.pr>(C.best||0)+3){C.best=C.pr;C.fast=0}else C.fast=(C.fast||0)+dt;if(C.ude>.7||C.fast>4){C.fast=0;this.tilbage(C)}
    }
    const [a,b]=this.C,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d<27){const m=(27-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*m;a.y-=ny*m;b.x+=nx*m;b.y+=ny*m;const u=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(u>0){a.vx-=nx*u*.8;a.vy-=ny*u*.8;b.vx+=nx*u*.8;b.vy+=ny*u*.8;if(u>50){fx.burst(a.x+dx/2,a.y+dy/2,6,['#fff',SUN],240,7);beep(170,.08,'square',.12,90)}}}
  },
  tilbage(C){const p=this.P[C.k];fx.burst(C.x,C.y,10,['#fff','#e8e4da'],240,10);C.x=p[0];C.y=p[1];C.a=this.V[C.k];C.vx=C.vy=0;C.ude=0;C.spin=0;fx.ring(C.x,C.y,'#fff',60,9);beep(500,.15,'triangle',.2,250)},
  sporet(x,y,s,q,g){this.spor.push([x,y,g]);if(this.spor.length>420)this.spor.splice(0,60)},
  vandt(s){score[s]++;this.punch[s]=0;this.slut=2.4;const C=this.C[s];fx.confetti(C.x,C.y,50,s?Math.PI/2:-Math.PI/2,1000);fx.shake=12;tune([523,659,784,1047],.1);fx.pop(s?'Nummer to':'Du vandt løbet!',s?'Du vandt løbet!':'Nummer to',66,1.9);this.C[s].mood='jubel';this.C[1-s].mood='ked';if(score[s]>1)finish(s)},
  tick(dt){for(const s of [0,1])this.punch[s]+=dt},
  bil(x,y,a,s,o={}){
    const z=o.z||1;c.save();c.translate(x,y);c.save();c.translate(3*z,6*z);c.rotate(a);c.scale(z,z);c.fillStyle='rgba(20,30,20,.32)';rr(-19,-13,40,26,8);c.fill();c.restore();c.rotate(a);c.scale(z,z);
    if(o.bo>0){const l=16+Math.sin(T*50)*6;for(const [w,col,k] of [[8,'#ff5c2e',1],[5,SUN,.7]]){c.fillStyle=col;c.beginPath();c.moveTo(-17,-w);c.quadraticCurveTo(-17-l*k,-w*.4,-20-l*1.5*k,0);c.quadraticCurveTo(-17-l*k,w*.4,-17,w);c.fill()}}
    c.fillStyle='#1a222b';for(const u of [-12,11])for(const v of [-1,1]){c.save();c.translate(u,v*12);if(u>0)c.rotate((o.drej||0)*.45);rr(-6,-3.5,12,7,2.5);c.fill();c.restore()}
    c.fillStyle=DARK[s];rr(-19,-9.5,40,20,8);c.fill();c.fillStyle=COL[s];rr(-19,-10.5,40,19,8);c.fill();c.fillStyle='#fff';c.fillRect(-19,-2.6,40,4);c.fillStyle=DARK[s];rr(-23,-12,7,24,3);c.fill();c.fillStyle=LITE[s];rr(14,-7.5,5,4,2);c.fill();rr(14,3,5,4,2);c.fill();c.restore();
    blob(x,y-1*z,9.5*z,s,{noShadow:true,rot:o.rot,mood:o.mood,look:[Math.cos(a)*60,Math.sin(a)*60]});
  },
  vej(L,luk,w,col,dy=0,dash){c.strokeStyle=col;c.lineWidth=w;c.lineCap=dash?'butt':'round';c.lineJoin='round';c.setLineDash(dash||[]);c.beginPath();L.forEach((p,i)=>i?c.lineTo(p[0],p[1]+dy):c.moveTo(p[0],p[1]+dy));if(luk)c.closePath();c.stroke();c.setLineDash([])},
  bane(){
    c.fillStyle='#6cc644';c.fillRect(0,0,W,H);for(let i=0;i<11;i++)if(i%2){c.fillStyle='#64bc3e';c.fillRect(i*70,0,70,H)}
    const P=this.P;let q=13+this.nr*7;const r=()=>(q=q*16807%2147483647)/2147483647;
    for(let i=0;i<90;i++){const x=25+r()*700,y=racerTOP+18+r()*(H-racerTOP*2-36),v=r(),d=this.naer(x,y)[1];if(d<racerR+34){continue}if(v<.3&&d>racerR+44){oval(x+5,y+9,24,16,'rgba(20,60,15,.28)');disc(x,y+3,20,'#2c7d2a');disc(x,y,20,'#3fa53a');disc(x-6,y-6,8,'#63c653')}else if(v<.45){oval(x+2,y+4,12,8,'rgba(20,60,15,.25)');oval(x,y,12,9,'#a3aab8');oval(x-3,y-3,5,3,'#d4dae4')}else{for(let a=0;a<5;a++)disc(x+Math.cos(a*1.257)*5,y+Math.sin(a*1.257)*5,3.4,v<.7?'#fff':'#ffb9dc');disc(x,y,3,SUN)}}
    this.vej(P,true,racerR*2+18,'rgba(20,60,15,.3)',8);this.vej(P,true,racerR*2+14,'#fff');this.vej(P,true,racerR*2+14,'#f0402e',0,[22,22]);this.vej(P,true,racerR*2,'#4b525e');this.vej(P,true,racerR*2-10,'#555d6a');this.vej(P,true,3,'rgba(255,255,255,.4)',0,[16,20]);
    // målstregen
    c.save();c.translate(P[0][0],P[0][1]);c.rotate(this.V[0]);for(let i=0;i<3;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#fff':'#10231a';c.fillRect(-12+i*8,-racerR+j*racerR/4,8,racerR/4)}c.restore();
    for(const i of this.pl){const p=P[i];c.save();c.translate(p[0],p[1]);c.rotate(this.V[i]);c.fillStyle='#b87e00';rr(-26,-23,52,48,9);c.fill();c.fillStyle=SUN;rr(-26,-25,52,48,9);c.fill();c.strokeStyle='#ff6a1f';c.lineWidth=8;c.lineCap=c.lineJoin='round';c.beginPath();for(const u of [-13,1]){c.moveTo(u,-14);c.lineTo(u+13,-1);c.lineTo(u,12)}c.stroke();c.restore()}
    both(s=>{c.fillStyle=DARK[s];rr(-30,868,W+60,200,26);c.fill();c.fillStyle=COL[s];rr(-30,875,W+60,200,26);c.fill()});
  },
  plet(o,s){const z=elastic((T-o[3])/.5);c.save();c.translate(o[0],o[1]);c.scale(z,z);oval(0,1,23,18,'#1d1235');disc(-15,8,8,'#1d1235');disc(16,-7,9,'#1d1235');oval(-1,-1,17,12,'#372760');oval(-6,-5,6,3,'#8f7ad0',-.4);oval(5,3,4,2,'#5fb6c9',-.4);disc(16,-8,4,COL[s]);c.restore()},
  draw(){
    bg(this.key,()=>this.bane());const L=this.ph==='loeb';
    if(L){for(const g of [false,true]){c.fillStyle=g?'rgba(110,70,25,.5)':'rgba(20,24,32,.34)';c.beginPath();for(const p of this.spor)if(!!p[2]===g)c.rect(p[0]-2,p[1]-2,4,4);c.fill()}}
    for(const s of [0,1])for(const o of this.olie[s])this.plet(o,s);
    if(L){
      for(const s of [0,1]){const C=this.C[s];this.bil(C.x,C.y,C.a,s,{z:1.05,bo:C.bo,drej:C.drej,mood:C.spin>0?'svimmel':C.bo>0?'jubel':C.mood})}
    }else{
      for(const s of [0,1]){const t=this.tegner[s];if(t&&t.L.length>1){const Q=s?t.L.map(q=>[W-q[0],H-q[1]]):t.L;this.vej(Q,false,24,DARK[s],4);this.vej(Q,false,24,'#fff');this.vej(Q,false,10,COL[s])}}
      if(this.ph==='tegn')for(const p of [racerA,racerB]){c.strokeStyle='#fff';c.lineWidth=5;c.globalAlpha=.75;c.beginPath();c.arc(p[0],p[1],50+Math.sin(T*4)*4,0,TAU);c.stroke();c.globalAlpha=1}
      // en lille prøvekørsel viser, hvilken vej man kører
      if(!this.tegner[0]&&!this.tegner[1]){const n=this.P.length,k=(T*14)%n,i=k|0,a=this.P[i],b=this.P[(i+1)%n],f=k-i;this.bil(lerp(a[0],b[0],f),lerp(a[1],b[1],f),this.V[i],(T/6|0)%2,{z:.9})}
    }
    both(s=>{
      if(!L){
        const te=this.ph==='tegn',k=this.klar[s],t=k?'Venter på den anden …':te?'Tegn din halvdel fra ring til ring':'Tryk på banen: læg '+(this.olie[s].length>1?'ikke mere olie':(2-this.olie[s].length)+(this.olie[s].length?' olieplet':' oliepletter'));
        c.globalAlpha=.82;c.fillStyle='#0c3d27';rr(155,830,440,38,19);c.fill();c.globalAlpha=1;text(k||te||this.olie[s].length<2?t:'Olien er klar!',375,850,22,'#fff');
        knap(Object.assign({t:te?'Bland':'Fjern olie'},this.BL),'#fff',DARK[s],k?'#8fa39a':INK,false,28);knap(Object.assign({t:k?'Vent!':'Klar!'},this.KL),k?LITE[s]:SUN,k?DARK[s]:'#a87600',INK,k,30);return;
      }
      const C=this.C[s],st=Object.keys(this.f).map(q=>this.f[q]).filter(f=>f.s===s);
      [-1,1].forEach((k,i)=>{const x=90+i*150,n=st.some(f=>f.k===k)?6:0;c.fillStyle=DARK[s];rr(x-68,892,136,96,26);c.fill();c.fillStyle=n?SUN:'#fff';rr(x-68,884+n,136,96,26);c.fill();c.fillStyle=INK;c.save();c.translate(x,931+n);c.scale(k,1);c.beginPath();c.moveTo(28,0);c.lineTo(-2,-28);c.lineTo(-2,-12);c.lineTo(-26,-12);c.lineTo(-26,12);c.lineTo(-2,12);c.lineTo(-2,28);c.closePath();c.fill();c.restore()});
      const op=C.tu>=.3,n=st.some(f=>f.k===2)?6:0;c.fillStyle=DARK[s];rr(540,892,192,96,26);c.fill();c.save();rr(540,884+n,192,96,26);c.fillStyle=op?'#ffe9a0':'#c4cdd2';c.fill();c.clip();c.fillStyle=op?SUN:'#98a5ab';c.fillRect(540,884+n,192*C.tu,96);if(C.bo>0){c.fillStyle='#ff7a2e';c.fillRect(540,884+n,192*clamp(C.bo/1.8,0,1),96)}c.restore();text('Turbo',636,926+n,34,INK);text(op?'Klar!':'Skrid i svingene',636,957+n,18,INK);
      const z=wob(this.punch[s]);const foran=C.pr>=this.C[1-s].pr;text('Omgang',420,900,19,'#fff');label(Math.min(this.omg,C.om+1)+'/'+this.omg,420,928,38,'#fff',DARK[s]);c.save();c.translate(420,968);c.scale(z,z);for(let i=0;i<2;i++)star(-17+i*34,0,15,i<score[s]?SUN:DARK[s]);c.restore();
      c.fillStyle='#0c3d27';c.globalAlpha=.75;rr(480-14,890,60,40,14);c.fill();c.globalAlpha=1;text(foran?'1.':'2.',496,911,28,foran?SUN:'#fff');
    });
    countDraw(this);
  },
  scene(){
    const P=[];for(let i=0;i<48;i++){const a=i/48*TAU;P.push([Math.cos(a)*(88+14*Math.sin(a*2)),Math.sin(a)*52-6+Math.cos(a*2)*8])}
    this.vej(P,true,50,'#a83c00',6);this.vej(P,true,48,'#fff');this.vej(P,true,48,'#f0402e',0,[13,13]);this.vej(P,true,38,'#555d6a');this.vej(P,true,2.5,'rgba(255,255,255,.5)',0,[9,11]);
    const g=(o,s)=>{const k=((T*11+o)%48+48)%48,i=k|0,a=P[i],b=P[(i+1)%48],f=k-i;this.bil(lerp(a[0],b[0],f),lerp(a[1],b[1],f),Math.atan2(b[1]-a[1],b[0]-a[0])+(s?.18:0),s,{z:1.35,rot:0,bo:s?0:Math.sin(T*1.3),mood:s?'glad':'jubel'})};
    if((T*11%48)<24){g(0,0);g(-7+Math.sin(T)*2,1)}else{g(-7+Math.sin(T)*2,1);g(0,0)}
  }
};
