// ---------- Rumstationen ----------
// Hver spiller får ordrer, men det meste sidder på den andens panel. Så der skal råbes!
const stationNavne=['Snotfilteret','Kvantebrødristeren','Stjernesugeren','Ostekøleren','Vrøvlomaten','Raketvarmeren','Rumtoilettet','Månedæmperen','Fluxpumpen','Robotvækkeren','Iltblæseren','Plasmakedlen','Dampfløjten','Kometbremsen','Laserpiskeren','Solfangeren','Sokkesorteren','Boblemaskinen','Turbohjulet','Kaffeporten','Fimseventilen','Radiosuppen','Hypergearet','Krydderlåsen','Skumkanonen','Tyngdepropellen','Rumgardinet','Sladremasten','Lakridskernen','Hikkemåleren','Bananradaren','Nussemotoren'];
const stationFarver=[['grøn','#2fbd5f','#0c6a38'],['gul','#ffd21f','#a06c00'],['lilla','#a86bf0','#582092']],stationTon=['#ffe3a8','#c9f0d4','#cfe4ff','#ffd2e4','#e2d2ff','#d5f1ef'];
const station={name:'Rumstationen',rule:'Alt går i stykker! Læs din ordre højt, for knappen sidder tit hos den anden. Skynd jer, før tiden løber ud. Kom igennem otte sektorer, og bring stationen sikkert hjem.',goal:0,coop:true,tile:['#3a4fb8','#1a2566','#fff'],
  SEKT:8,
  init(){this.sek=0;this.skrog=100;this.vis=100;this.slut=null;this.ids=new Map();this.skade=9;this.punch=9;this.ph='rejse';this.t=0;this.lost=0;this.klaret=0;this.o=[null,null];this.P=[[],[]];this.fart=1;this.ev=null;this.slim=[];this.vl=0;this.god=[9,9];this.dum=[9,9];this.stj=Array.from({length:46},()=>[rnd(0,W),rnd(456,544),rnd(.3,1)]);this.nySektor()},
  nySektor(){
    this.sek++;this.ph='rejse';this.t=0;this.maal=6+this.sek;this.lavet=0;this.o=[null,null];this.vent=[.2,.7];this.ev=null;this.evT=rnd(7,10);this.slim=[];this.vl=0;const n=this.sek<3?4:6,N=shuffle([...stationNavne]);let k=0;
    this.P=[0,1].map(()=>{const typ=shuffle(n===4?['knap','kontakt','skyder','drej']:['knap','kontakt','skyder','drej','hold','farve']);return typ.map((t,i)=>{const w=n===4?338:222,h=138,x=n===4?198+(i%2)*354:131+(i%3)*244,y=n===4?766+(i>>1)*150:766+(i/3|0)*150;return{t,n:N[k++],x,y,w,h,c:stationTon[(i+this.sek)%6],v:t==='kontakt'?Math.random()*2|0:t==='skyder'||t==='drej'?1+Math.random()*3|0:t==='farve'?Math.random()*3|0:0,a:9,hold:0,id:null}})});
    fx.pop('Sektor '+this.sek,'Sektor '+this.sek,110,1.4);tune([330,440,554,659],.09);
  },
  tid(){return Math.max(6.8,14.2-this.sek*.93)},
  nyOrdre(s){
    const anden=Math.random()<.78?1-s:s,V=this.P[anden].filter(q=>!this.o.some(o=>o&&o.q===q)&&q!==this.sidst);if(!V.length)return;const q=V[Math.random()*V.length|0];this.sidst=q;let m,tx;const n=q.n;
    if(q.t==='knap'){tx=['Tryk på ','Prik til ','Giv et dunk til '][Math.random()*3|0]+n;m=1}
    if(q.t==='hold'){tx='Hold '+n+' nede';m=1}
    if(q.t==='kontakt'){m=1-q.v;tx=(m?'Tænd for ':'Sluk for ')+n}
    if(q.t==='skyder'||q.t==='drej'){do m=(q.t==='drej'?1:0)+(Math.random()*4|0);while(m===q.v);tx=(q.t==='drej'?'Drej ':m>q.v?'Skru op for ':'Skru ned for ')+n+(q.t==='drej'?' til '+m:' til '+m)}
    if(q.t==='farve'){m=(q.v+1+(Math.random()*2|0))%3;tx='Sæt '+n+' på '+stationFarver[m][0]}
    this.o[s]={q,m,tx,t:1,a:0,hos:anden};
  },
  // en kontrol er blevet brugt: passer den med en ordre?
  brugt(q,v){for(const s of [0,1]){const o=this.o[s];if(o&&o.q===q&&(q.t==='knap'||q.t==='hold'||o.m===v)){this.o[s]=null;this.vent[s]=.4;this.god[s]=0;this.lavet++;this.klaret++;this.skrog=Math.min(100,this.skrog+2);score[0]=score[1]=score[0]+10+Math.round(o.t*10);this.punch=0;tune([660,880,1109],.05);const x=o.hos?W-q.x:q.x,y=o.hos?H-q.y:q.y;fx.burst(x,y,14,[SUN,'#fff','#7ee04b'],420,10);fx.ring(x,y,SUN,110,14);if(this.lavet>=this.maal)this.sektorKlar();return}}},
  sektorKlar(){this.o=[null,null];this.ev=null;this.slim=[];this.ids.clear();for(const P of this.P)for(const q of P)q.id=null;if(this.sek>=this.SEKT){this.ph='hjem';this.t=0;this.slut={h:'Hjemme igen!',p:`Stationen landede med ${Math.round(this.skrog)} procent af skroget. I udførte ${this.klaret} ordrer og fik ${score[0]} point.`,ked:false};tune([523,659,784,1047,1319],.1);finish(3);overIn=3;for(const y of [0,1])fx.confetti(375,500,40,y?1.57:-1.57,1000);return}this.skrog=Math.min(100,this.skrog+12);this.nySektor()},
  saar(n){this.skrog-=n;this.skade=0;fx.shake=16+n*.4;beep(170,.5,'sawtooth',.2,55);fx.burst(rnd(150,600),500,22,['#ff7a2e',SUN,'#fff'],560,12);if(this.skrog<=0){this.skrog=0;this.ph='bum';this.slut={h:'Stationen faldt fra hinanden!',p:`I nåede til sektor ${this.sek} af ${this.SEKT} og udførte ${this.klaret} ordrer. Råb lidt højere næste gang!`,ked:true};finish(3);overIn=2.4;for(let i=0;i<4;i++)fx.burst(rnd(150,600),rnd(440,560),40,['#ff5a1f',SUN,'#fff','#6b7c88'],900,18)}},
  FAST:{x:375,y:842,w:660,h:264},
  down(p){
    if(this.slut||this.ph!=='flyv')return;const s=sideOf(p.y),q=own(p,s);
    if(this.ev&&this.ev.k==='meteor'){if(hit(this.FAST,q)){this.ev.id[s]=p.id;beep(240,.12,'triangle',.25,300)}return}
    for(const m of this.slim)if(m.s===s&&m.n>0&&Math.hypot(q.x-m.x,q.y-m.y)<70){m.n--;m.t=0;beep(300-m.n*50,.12,'sine',.3,120);fx.burst(p.x,p.y,8,['#8be04a','#4d9a1c'],300,10);return}
    const k=this.P[s].find(b=>Math.abs(q.x-b.x)<b.w/2&&Math.abs(q.y-b.y)<b.h/2);if(!k||k.id!==null)return;k.id=p.id;k.a=0;this.ids.set(p.id,[k,s]);
    if(k.t==='knap'){beep(400,.09,'triangle',.25,250);this.brugt(k,1)}
    if(k.t==='kontakt'){k.v^=1;beep(k.v?600:380,.07,'square',.1,k.v?800:260);this.brugt(k,k.v)}
    if(k.t==='drej'){k.v=k.v%4+1;beep(420+k.v*70,.07,'triangle',.22);this.brugt(k,k.v)}
    if(k.t==='farve'){const i=clamp(Math.floor((q.x-k.x+k.w*.42)/(k.w*.28)),0,2);k.v=i;beep(460+i*110,.08,'triangle',.22);this.brugt(k,i)}
    if(k.t==='skyder')this.skyd(k,q);if(k.t==='hold')k.hold=0;
  },
  skyd(k,q){const v=clamp(Math.round((q.x-k.x+k.w*.36)/(k.w*.24)),0,3);if(v!==k.v){k.v=v;beep(360+v*110,.05,'triangle',.2)}},
  move(p){const r=this.ids.get(p.id);if(r&&r[0].t==='skyder')this.skyd(r[0],own(p,r[1]))},
  up(p){if(this.ev)for(const s of [0,1])if(this.ev.id[s]===p.id)this.ev.id[s]=null;const r=this.ids.get(p.id);if(!r)return;this.ids.delete(p.id);const k=r[0];k.id=null;k.hold=0;if(k.t==='skyder'&&this.ph==='flyv')this.brugt(k,k.v)},
  update(dt){
    this.t+=dt;if(this.ph==='rejse'){if(this.t>1.5){this.ph='flyv';this.t=0}return}if(this.ph!=='flyv')return;
    for(const s of [0,1])for(const k of this.P[s])if(k.t==='hold'&&k.id!==null){k.hold+=dt;if(k.hold>=1){k.hold=0;k.id=null;for(const [i,r] of this.ids)if(r[0]===k)this.ids.delete(i);this.brugt(k,1);if(this.ph!=='flyv'||this.slut)return}}
    if(this.ev){
      // meteorsværm: begge skal holde fast på samme tid
      const e=this.ev,b=e.id[0]!==null&&e.id[1]!==null;e.t+=dt;if(b)e.h+=dt;else e.h=Math.max(0,e.h-dt*2);if(e.h>=1.6){this.ev=null;score[0]=score[1]=score[0]+20;fx.pop('Pyha!','Pyha!',110,.9);tune([523,784,1047],.08);this.evT=rnd(11,16)}else if(e.t>7){this.ev=null;this.evT=rnd(11,16);this.saar(20);if(!this.slut)fx.pop('Av!','Av!',120,.8)}return;
    }
    for(const s of [0,1]){const o=this.o[s];if(!o){if((this.vent[s]-=dt)<=0)this.nyOrdre(s);continue}o.a+=dt;const f=o.t;o.t-=dt/this.tid();if(f>.3&&o.t<=.3)beep(880,.12,'square',.09,660);if(o.t<=0){this.o[s]=null;this.vent[s]=.6;this.dum[s]=0;this.saar(13);if(this.slut)return}}
    if(this.vl>0)this.vl-=dt;
    if(this.sek>1&&(this.evT-=dt)<=0){this.evT=rnd(10,15);const M=['slim'];if(this.sek>2)M.push('meteor','meteor');if(this.sek>3)M.push('vl');const k=M[Math.random()*M.length|0];
      if(k==='meteor'){this.ev={k,t:0,h:0,id:[null,null]};this.ids.clear();for(const P of this.P)for(const q of P){q.id=null;q.hold=0}beep(200,.7,'sawtooth',.18,420);fx.shake=10}
      if(k==='slim'){for(const s of [0,1]){const L=shuffle([...this.P[s]]).slice(0,this.sek>4?3:2);for(const q of L)this.slim.push({s,x:q.x+rnd(-14,14),y:q.y+rnd(-8,8),n:3,t:9,a:-Math.random()*.4})}fx.pop('Rumslim!','Rumslim!',92,1);beep(300,.5,'sine',.3,90)}
      if(k==='vl'){this.vl=9;fx.pop('Vægtløs!','Vægtløs!',92,1);beep(300,.8,'sine',.25,900)}}
  },
  tick(dt){
    this.skade+=dt;this.punch+=dt;this.vis=lerp(this.vis,this.skrog,1-Math.exp(-6*dt));for(const s of [0,1]){this.god[s]+=dt;this.dum[s]+=dt;for(const k of this.P[s])k.a+=dt}for(const m of this.slim){m.t+=dt;m.a+=dt}this.slim=this.slim.filter(m=>m.n>0||m.t<.3);
    const f=this.ph==='rejse'?9:this.ph==='bum'?.2:1;this.fart=lerp(this.fart,f,1-Math.exp(-4*dt));for(const q of this.stj){q[0]-=dt*q[2]*150*this.fart;if(q[0]<-40){q[0]+=W+80;q[1]=rnd(456,544)}}
  },
  kontrol(k,i,s){
    const fl=this.vl>0?Math.min(1,this.vl):0,dx=fl*Math.sin(T*1.7+i*2)*13,dy=fl*Math.cos(T*1.4+i*3)*10,w=k.w,h=k.h,ned=k.id!==null;c.save();c.translate(k.x+dx,k.y+dy);c.rotate(fl*Math.sin(T*1.2+i)*.05);
    c.fillStyle='rgba(5,10,40,.35)';rr(-w/2+3,-h/2+10,w,h,22);c.fill();c.fillStyle='#8d9bb0';rr(-w/2,-h/2+6,w,h,22);c.fill();c.fillStyle=k.c;rr(-w/2,-h/2,w,h,22);c.fill();for(const a of [-1,1]){disc(a*(w/2-13),-h/2+13,4,'rgba(20,30,70,.28)');disc(a*(w/2-13),h/2-13,4,'rgba(20,30,70,.28)')}
    let z=w>300?25:20;c.font='700 '+z+'px '+FONT;const m=c.measureText(k.n).width;if(m>w-38)z*=(w-38)/m;text(k.n,0,-h/2+28,z,'#1a2566');const y=18;c.lineCap='round';
    if(k.t==='knap'){const d=ned?11:0;oval(0,y+14,48,30,'rgba(20,30,70,.3)');oval(0,y+10,44,27,'#7a1208');c.fillStyle='#7a1208';c.fillRect(-44,y-4+d,88,14-d);oval(0,y-4+d,44,27,'#f0402e');oval(-14,y-13+d,13,6,'rgba(255,255,255,.55)',-.3)}
    if(k.t==='hold'){const d=ned?9:0;c.fillStyle='#7a470c';rr(-78,y-20,156,56,28);c.fill();c.fillStyle='#ff9a1f';rr(-78,y-28+d,156,54,27);c.fill();if(k.hold>0){c.save();rr(-78,y-28+d,156,54,27);c.clip();c.fillStyle='#fff';c.globalAlpha=.6;c.fillRect(-78,y-28+d,156*k.hold,54);c.restore()}text('HOLD',0,y+d,26,'#5b2d00')}
    if(k.t==='kontakt'){const on=k.v,q=on?1:-1;c.fillStyle=on?'#0c6a38':'#59647a';rr(-54,y-25,108,56,28);c.fill();c.fillStyle=on?'#2fbd5f':'#8390a8';rr(-54,y-21,108,50,25);c.fill();text(on?'TIL':'FRA',-q*22,y+5,19,'#fff');const X=lerp(-q,q,smooth(k.a/.14))*27;disc(X,y+8,24,'rgba(20,30,70,.4)');disc(X,y+4,24,'#fff')}
    if(k.t==='skyder'){const X=j=>(-.36+j*.24)*w;c.strokeStyle='#59647a';c.lineWidth=15;c.beginPath();c.moveTo(X(0),y-6);c.lineTo(X(3),y-6);c.stroke();c.strokeStyle='#2fbd5f';if(k.v){c.beginPath();c.moveTo(X(0),y-6);c.lineTo(X(k.v),y-6);c.stroke()}for(let j=0;j<4;j++)text(j,X(j),y+36,23,j===k.v?'#0c6a38':'#1a2566');c.fillStyle='#a06c00';rr(X(k.v)-17,y-29,34,50,12);c.fill();c.fillStyle=SUN;rr(X(k.v)-17,y-33,34,50,12);c.fill()}
    if(k.t==='drej'){for(let j=1;j<5;j++){const a=(j-2.5)*.72-Math.PI/2;text(j,Math.cos(a)*72,y+13+Math.sin(a)*46,23,j===k.v?'#c03010':'#1a2566')}disc(0,y+19,31,'#26305c');disc(0,y+14,31,'#4a5aa8');const a=(k.v-2.5)*.72;c.save();c.translate(0,y+14);c.rotate(a);c.fillStyle='#fff';rr(-5,-27,10,28,5);c.fill();c.restore()}
    if(k.t==='farve')for(let j=0;j<3;j++){const F=stationFarver[j],x=(j-1)*w*.28,on=k.v===j;disc(x,y+10,27,on?'#fff':'rgba(20,30,70,.25)');disc(x,y+7,on?20:22,F[2]);disc(x,y+(on?7:2),on?20:22,F[1]);if(on)disc(x,y+7,6,'#fff')}
    c.restore();
  },
  draw(){
    bg('station'+this.sek,()=>{
      c.fillStyle='#0d1238';c.fillRect(0,0,W,H);both(s=>{const g=c.createLinearGradient(0,560,0,H);g.addColorStop(0,s?'#c02c1c':'#1650c0');g.addColorStop(1,s?'#8c1c10':'#0f3a94');c.fillStyle=g;c.fillRect(0,552,W,448);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,556,W,6);c.fillStyle='rgba(0,0,0,.18)';rr(8,684,734,308,32);c.fill();for(let i=0;i<9;i++){disc(26+i*87,572,5,'rgba(0,0,0,.25)');disc(26+i*87,570,5,'rgba(255,255,255,.3)')}})});
    // vinduet i midten
    c.save();c.beginPath();c.rect(0,452,W,96);c.clip();c.fillStyle='#0d1238';c.fillRect(0,452,W,96);const pl=(this.sek-1+Math.min(1,this.lavet/this.maal))*60;disc(780-pl*.25,620,150,'#5b3fae');disc(780-pl*.25,628,140,'#7a5bd6');for(const q of this.stj){c.strokeStyle='#fff';c.globalAlpha=q[2];c.lineWidth=2.4*q[2]+.8;c.lineCap='round';c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[0]+q[2]*this.fart*this.fart*2+.1,q[1]);c.stroke()}c.globalAlpha=1;
    if(this.ev){for(let i=0;i<9;i++){const x=W+60-((T*420+i*113)%900),y=462+i*37%84;c.fillStyle='rgba(255,140,50,.5)';c.beginPath();c.moveTo(x,y-9);c.lineTo(x+54,y);c.lineTo(x,y+9);c.fill();disc(x,y,12,'#8a6a5a');disc(x-3,y-3,4,'#b9988a')}}
    // stationen
    const sx=375+(this.ph==='hjem'?this.t*90:0),sy=500+Math.sin(T*1.7)*4+(this.skade<.4?Math.sin(T*70)*4:0);if(this.ph!=='bum'){c.save();c.translate(sx,sy);const f=22+Math.sin(T*40)*5+this.fart*7;c.fillStyle='#ff7a2e';c.beginPath();c.moveTo(-60,-13);c.lineTo(-60-f,0);c.lineTo(-60,13);c.fill();c.fillStyle=SUN;c.beginPath();c.moveTo(-60,-7);c.lineTo(-60-f*.55,0);c.lineTo(-60,7);c.fill();for(const k of [-1,1]){c.fillStyle='#26407a';rr(-24,k*30-9,48,18,4);c.fill();c.fillStyle='#4f8df0';rr(-24,k*30-11,48,17,4);c.fill();c.strokeStyle='#26407a';c.lineWidth=2;for(const x of [-8,8]){c.beginPath();c.moveTo(x,k*30-11);c.lineTo(x,k*30+6);c.stroke()}}c.fillStyle='#8d9bb0';rr(-62,-17,124,40,20);c.fill();c.fillStyle='#f1f5fb';rr(-62,-21,124,40,20);c.fill();disc(-20,-1,14,'#26407a');disc(20,-1,14,'#26407a');c.save();c.translate(-20,0);c.rotate(-Math.PI/2+Math.PI/2);blob(0,1,10,0,{rot:0,noShadow:true,mood:this.skade<1?'bange':'glad'});c.restore();blob(20,-2,10,1,{noShadow:true,mood:this.skade<1?'bange':'glad'});c.restore()}
    c.restore();c.fillStyle='#6b7a94';c.fillRect(0,444,W,9);c.fillRect(0,547,W,9);c.fillStyle='#c4cfe0';c.fillRect(0,444,W,5);c.fillRect(0,547,W,5);
    both(()=>{text('Sektor '+this.sek,80,478,22,'#fff');for(let i=0;i<this.maal;i++)disc(22+i*(128/this.maal)+5,505,this.maal>10?4:5,i<this.lavet?SUN:'rgba(255,255,255,.28)');text('Skrog',80,532,15,'rgba(255,255,255,.75)')});
    both(()=>{const v=this.vis/100;c.fillStyle='rgba(255,255,255,.2)';rr(112,524,96,15,7);c.fill();c.fillStyle=v<.3?(Math.sin(T*12)>0?'#fff':'#f0402e'):v<.6?'#ff9a1f':'#2fbd5f';rr(112,524,Math.max(14,96*v),15,7);c.fill()});
    both(s=>{
      const o=this.o[s],e=this.ph==='rejse'?outBack((this.t-.3)/.6):1,ry=this.dum[s]<.4?Math.sin(this.dum[s]*50)*9:0;
      c.save();c.translate(ry,0);c.fillStyle='rgba(0,0,0,.28)';rr(34,570,682,102,26);c.fill();const fare=o&&o.t<.3;c.fillStyle=this.god[s]<.35?'#1fa552':fare?(Math.sin(T*14)>0?'#a81f12':'#5c0f08'):'#101848';rr(34,564,682,102,26);c.fill();
      if(this.ev);else if(o){const z=outBack(o.a/.25);c.save();c.translate(375,607);c.scale(z,z);let q=36;c.font='700 36px '+FONT;const m=c.measureText(o.tx).width;if(m>640)q=36*640/m;text(o.tx,0,0,q,'#fff');c.restore();c.fillStyle='rgba(255,255,255,.2)';rr(60,641,630,13,6.5);c.fill();c.fillStyle=fare?'#ff7a5c':o.t<.6?SUN:'#5fe08a';rr(60,641,Math.max(13,630*o.t),13,6.5);c.fill()}else text(this.god[s]<.5?'Flot!':this.ph==='rejse'?'Gør jer klar …':this.dum[s]<.7?'For sent!':'…',375,615,34,'rgba(255,255,255,.85)');c.restore();
      c.save();c.translate(0,(1-e)*380);this.P[s].forEach((k,i)=>this.kontrol(k,i,s));
      for(const m of this.slim)if(m.s===s){const z=m.n>0?outBack(m.a/.35)*(.7+m.n*.12)*(1+.18*Math.exp(-7*m.t)*Math.cos(m.t*26)):Math.max(0,1-m.t/.3)*.6;if(z<=0)continue;c.save();c.translate(m.x,m.y);c.scale(z,z);for(const [d,q] of [[8,'#4d9a1c'],[0,'#8be04a']]){c.fillStyle=q;c.beginPath();for(let i=0;i<=40;i++){const a=i*TAU/40,r=66+Math.sin(a*4+T*2)*6+Math.sin(a*3-T)*4;c.lineTo(Math.cos(a)*r*1.18,Math.sin(a)*r*.9+d)}c.fill()}oval(-28,-26,18,9,'rgba(255,255,255,.6)',-.5);for(const k of [-1,1]){disc(k*18,-4,13,'#fff');disc(k*18+Math.sin(T*2)*4,-2,6,INK)}c.strokeStyle='#2c5a0c';c.lineWidth=5;c.beginPath();c.arc(0,14,14,.3,Math.PI-.3);c.stroke();c.restore()}
      c.restore();
      if(this.ev){const e2=this.ev,z=outBack(e2.t/.35),on=e2.id[s]!==null,B=this.FAST;c.save();c.translate(B.x,B.y);c.scale(z,z);knap({x:0,y:0,w:B.w,h:B.h,t:''},on?SUN:'#ff7a2e',on?'#a06c00':'#8a2f00','#fff',on);const d=on?7:0;label('Hold fast!',0,-44+d,74,'#fff','#8a2f00');text(on?(e2.id[1-s]===null?'Venter på den anden …':'Bliv ved!'):'Læg en finger her, begge to!',0,28+d,28,on?INK:'#fff');c.fillStyle='rgba(0,0,0,.25)';rr(-250,66+d,500,24,12);c.fill();c.fillStyle='#fff';rr(-250,66+d,Math.max(24,500*Math.min(1,e2.h/1.6)),24,12);c.fill();c.restore();
        text('METEORER! '+Math.ceil(7-e2.t),375,615,40,SUN)}
    });
    if(this.skade<.35){c.globalAlpha=(.35-this.skade)*1.3;c.fillStyle='#ff3b1f';c.fillRect(0,0,W,H);c.globalAlpha=1}
  },
  scene(){
    c.fillStyle='#fff';for(let i=0;i<16;i++){const x=150-((T*(20+i*3)+i*47)%300),y=-84+i*37%160;disc(x,y,1.4+i%3*.7,'#fff')}disc(96,70,52,'#5b3fae');disc(92,64,48,'#8c6be0');oval(76,48,14,8,'#a88af0',-.4);
    const y=Math.sin(T*2)*7-8,f=34+Math.sin(T*40)*8;c.save();c.translate(0,y);c.rotate(Math.sin(T*1.3)*.07);c.fillStyle='#ff7a2e';c.beginPath();c.moveTo(-88,-20);c.lineTo(-88-f,0);c.lineTo(-88,20);c.fill();c.fillStyle=SUN;c.beginPath();c.moveTo(-88,-10);c.lineTo(-88-f*.55,0);c.lineTo(-88,10);c.fill();for(const k of [-1,1]){c.fillStyle='#1a2566';rr(-36,k*52-14,72,32,6);c.fill();c.fillStyle='#4f8df0';rr(-36,k*52-18,72,32,6);c.fill();c.strokeStyle='#1a2566';c.lineWidth=3;for(const x of [-12,12]){c.beginPath();c.moveTo(x,k*52-18);c.lineTo(x,k*52+14);c.stroke()}}c.fillStyle='#8d9bb0';rr(-92,-26,184,66,33);c.fill();c.fillStyle='#f1f5fb';rr(-92,-34,184,66,33);c.fill();disc(-34,-1,26,'#26407a');disc(34,-1,26,'#26407a');const a=T%2<1;blob(-34,2,19,0,{rot:0,noShadow:true,open:a,mood:'glad',look:[50,0]});blob(34,2,19,1,{rot:0,noShadow:true,open:!a,mood:'glad',look:[-50,0]});c.restore();
  }
};
