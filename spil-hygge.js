// Hyggespil: tegn og gæt, vendespil og quizduel

// ---------- Tegn og gæt ----------
const ORD='kat,hund,elefant,giraf,slange,fisk,haj,sommerfugl,edderkop,pingvin,krokodille,snegl,ugle,kanin,gris,hest,ko,and,løve,skildpadde,blæksprutte,bi,frø,mus,bil,bus,cykel,tog,flyvemaskine,helikopter,skib,ubåd,raket,traktor,brandbil,luftballon,hus,slot,vindmølle,fyrtårn,telt,bro,trappe,dør,stige,træ,blomst,kaktus,svamp,sol,måne,stjerne,regnbue,lyn,snemand,vulkan,ø,bjerg,æble,banan,ananas,jordbær,gulerod,pizza,is,kage,hotdog,æg,ost,burger,slikkepind,paraply,briller,hat,krone,støvle,sok,bukser,taske,ur,nøgle,saks,hammer,kam,tandbørste,lampe,seng,stol,bog,blyant,telefon,guitar,tromme,klaver,fodbold,drage,spøgelse,robot,pirat,heks,trold,nisse,julemand,juletræ,gave,skattekiste,anker,hjerte'.split(',');
const TUSCH=['#10231a','#1d6bf0','#f0402e','#ffb800','#1fa552','#9a4bd0','#8a5a2b'];
const tegn={name:'Tegn og gæt',rule:'Sid ved siden af hinanden. Den ene tegner et hemmeligt ord, den anden gætter højt. Gættet i tide giver 2 point til den, der gætter, og 1 til den, der tegner.',goal:0,pause:[706,52],tile:['#9a4bd0','#5b2286','#fff'],
  R:6,TID:60,
  init(){this.d=0;this.nr=0;this.used=this.used&&this.used.length<ORD.length-8?this.used:[];this.ny()},
  ny(){let w;do w=ORD[Math.random()*ORD.length|0];while(this.used.includes(w));this.used.push(w);this.w=w;this.ph='ord';this.pt=T;this.see=false;this.seen=false;this.st=[];this.cur=null;this.ci=0;this.id=null;this.bt=null;this.tid=this.TID;this.dirty=true},
  knapper(){
    if(this.ph==='ord')return[{id:'se',x:375,y:655,w:420,h:92,t:this.see?'Slip for at skjule':'Hold for at se ordet'},{id:'nyt',x:220,y:800,w:240,h:80,t:'Nyt ord'},{id:'start',x:530,y:800,w:240,h:80,t:'Begynd'}];
    if(this.ph==='tegn')return[{id:'fortryd',x:560,y:862,w:140,h:62,t:'Fortryd'},{id:'ryd',x:682,y:862,w:84,h:62,t:'Ryd'},{id:'ja',x:375,y:948,w:420,h:72,t:'Gættet!'}];
    return this.ph==='vis'?[{id:'videre',x:375,y:850,w:300,h:88,t:this.nr<this.R-1?'Næste runde':'Se resultat'}]:[];
  },
  down(p){
    if(this.id!==null||winner>=0)return;this.id=p.id;this.bt=this.knapper().find(b=>hit(b,p))||null;
    if(this.bt){if(this.bt.id==='se'){this.see=this.seen=true;beep(420,.06,'triangle',.15,600)}return}
    if(this.ph!=='tegn')return;if(p.y>820&&p.x<480){const i=Math.round((p.x-62)/62);if(i>=0&&i<TUSCH.length){this.ci=i;beep(400+i*60,.06,'triangle',.15)}return}
    if(p.y<815&&p.y>125)this.cur={c:TUSCH[this.ci],p:[[p.x,p.y]]};
  },
  move(p){if(p.id===this.id&&this.cur){const q=this.cur.p,l=q[q.length-1];if(Math.hypot(p.x-l[0],p.y-l[1])>2.5)q.push([p.x,p.y])}},
  up(p,cancel){
    if(p.id!==this.id)return;this.id=null;const b=this.bt;this.bt=null;this.see=false;if(this.cur){this.st.push(this.cur);this.cur=null;this.dirty=true}
    if(!b||cancel||!hit(b,p))return;if(b.id!=='se')beep(520,.07,'triangle',.18,780);
    if(b.id==='nyt')this.ny();if(b.id==='start'){if(this.seen){this.ph='tegn';this.pt=T}else fx.pop('Se ordet først',null,64,1.1)}
    if(b.id==='fortryd'){this.st.pop();this.dirty=true}if(b.id==='ryd'){this.st=[];this.dirty=true}
    if(b.id==='ja'){score[1-this.d]+=2;score[this.d]+=1;this.slut(true)}
    if(b.id==='videre'){if(++this.nr>=this.R){this.ph='slut';finish(score[0]===score[1]?2:score[0]>score[1]?0:1);overIn=.2}else{this.d=1-this.d;this.ny()}}
  },
  slut(ok){this.ok=ok;this.ph='vis';this.pt=T;this.id=this.bt=null;if(this.cur){this.st.push(this.cur);this.cur=null;this.dirty=true}if(ok){tune([523,659,784,1047],.08);fx.confetti(375,700,70,-Math.PI/2,1300)}else beep(260,.6,'sawtooth',.18,80)},
  update(dt){if(this.ph==='tegn'){const a=Math.ceil(this.tid);this.tid-=dt;if(this.tid<=10&&Math.ceil(this.tid)!==a)beep(700,.07,'triangle',.16);if(this.tid<=0)this.slut(false)}},
  streg(q){c.strokeStyle=c.fillStyle=q.c;c.lineWidth=11;c.lineCap=c.lineJoin='round';if(q.p.length<2){disc(q.p[0][0],q.p[0][1],5.5,q.c);return}c.beginPath();c.moveTo(q.p[0][0],q.p[0][1]);for(let i=1;i<q.p.length-1;i++){const a=q.p[i],b=q.p[i+1];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}const e=q.p[q.p.length-1];c.lineTo(e[0],e[1]);c.stroke()},
  papir(){
    if(!this.lag||this.lag.width!==cv.width){this.lag=document.createElement('canvas');this.lag.width=cv.width;this.lag.height=cv.height;this.dirty=true}
    if(this.dirty){const old=c;c=this.lag.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.scale(cv.width/W,cv.width/W);this.st.forEach(q=>this.streg(q));c=old;this.dirty=false}
    c.fillStyle='rgba(40,10,70,.35)';rr(34,122,690,704,28);c.fill();c.fillStyle='#e6dcf0';rr(30,118,690,702,28);c.fill();c.fillStyle='#fff';rr(30,112,690,700,28);c.fill();c.save();rr(30,112,690,700,28);c.clip();c.drawImage(this.lag,0,0,W,H);if(this.cur)this.streg(this.cur);c.restore();
  },
  draw(){
    const d=this.d,g=1-d,q=T-this.pt;c.fillStyle='#9a4bd0';c.fillRect(0,0,W,H);rays(375,420,820,'#fff',.08,16,.08);
    if(this.ph==='ord'){
      label(NAME[d]+' tegner',375,130,72,'#fff',DARK[d]);text(NAME[g]+' kigger væk, til ordet er skjult',375,198,28,'#fff');blob(235,360,86,d,{rot:0,mood:this.see?'jubel':'glad',look:[0,70]});blob(520,372,70,g,{rot:0,mood:'sover'});
      const k=this.see?1:.96+.02*Math.sin(T*4);c.save();c.translate(375,530);c.scale(k,k);c.fillStyle='#5b2286';rr(-240,-52,480,120,30);c.fill();c.fillStyle='#fff';rr(-240,-62,480,120,30);c.fill();if(this.see)text(this.w,0,0,60,INK);else for(let i=0;i<5;i++)disc((i-2)*58,0,14,'#c9a7e4');c.restore();text('Runde '+(this.nr+1)+' af '+this.R,375,925,28,'#fff');
    }else{
      this.papir();
      if(this.ph==='tegn'){
        const f=clamp(this.tid/this.TID,0,1),low=this.tid<10;blob(66,58,34,g,{rot:0,noShadow:true,mood:low?'bange':'glad',look:[40,60]});c.fillStyle='#5b2286';rr(118,40,520,38,19);c.fill();c.fillStyle=low?(Math.sin(T*14)>0?'#f0402e':'#ff8a6b'):SUN;if(f>.03){rr(122,44,512*f,30,Math.min(15,256*f));c.fill()}text(Math.max(0,Math.ceil(this.tid))+' s',378,60,25,low?'#fff':INK);
        TUSCH.forEach((t,i)=>{const on=i===this.ci,x=62+i*62;disc(x,868,on?30:22,'#5b2286');disc(x,on?857:863,on?30:22,'#fff');disc(x,on?857:863,on?23:17,t)});
      }else{
        const k=elastic(q/.7);c.save();c.translate(375,250);c.scale(k,k);c.fillStyle=this.ok?'#12a84c':DARK[g];rr(-290,-82,580,180,36);c.fill();c.fillStyle=this.ok?'#2fd16c':COL[g];rr(-290,-92,580,180,36);c.fill();text(this.ok?'Gættet!':'Tiden er gået',0,-38,54,'#fff');text('Ordet var: '+this.w,0,32,36,'#fff');c.restore();
        for(const s of [0,1]){const x=s?640:110;blob(x,60,34,s,{rot:0,noShadow:true,mood:this.ok?'jubel':'ked'});label(score[s],x+(s?-68:68),62,54,'#fff',DARK[s])}
      }
    }
    for(const b of this.knapper())knap(b,b.id==='ja'?'#2fd16c':b.id==='se'?SUN:'#fff','#5b2286',b.id==='ja'?'#fff':INK,this.bt&&this.bt.id===b.id,b.h<70?26:34);
  },
  scene(){
    c.fillStyle='#5b2286';rr(-74,-78,156,158,14);c.fill();c.fillStyle='#fff';rr(-78,-86,156,158,14);c.fill();
    const u=T%4,L=[['#f0402e',[[-44,8],[-44,48],[40,48],[40,8]]],['#1d6bf0',[[-58,12],[-2,-44],[54,12]]],['#1fa552',[[-14,48],[-14,20],[12,20],[12,48]]]];let tip=null;L.forEach(([k,P],n)=>{let f=clamp((u-n*.9)/.85,0,1)*(P.length-1);if(f<=0)return;c.strokeStyle=k;c.lineWidth=9;c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length&&f>0;i++,f--){const m=Math.min(1,f),x=lerp(P[i-1][0],P[i][0],m),y=lerp(P[i-1][1],P[i][1],m);c.lineTo(x,y);tip=[x,y]}c.stroke()});
    if(tip&&u<2.7){c.save();c.translate(tip[0],tip[1]);c.rotate(.6);c.fillStyle='#ffe0b8';c.beginPath();c.moveTo(0,0);c.lineTo(-9,-20);c.lineTo(9,-20);c.fill();c.fillStyle=SUN;c.fillRect(-9,-66,18,47);c.fillStyle='#ff8fc0';c.fillRect(-9,-76,18,11);c.restore()}
    blob(-122,34,32,0,{rot:0,look:tip?[tip[0]+122,tip[1]-34]:[60,0]});blob(124,34,32,1,{rot:0,look:tip?[tip[0]-124,tip[1]-34]:[-60,0],mood:u>2.8?'jubel':'glad'});
  }
};

// ---------- Vendespil ----------
const pf=(col,d)=>{c.fillStyle=col;c.fill(PC[d]||(PC[d]=new Path2D(d)))},PC={};
const MOTIV=[
 ()=>{star(0,3,34,'#c98700');star(0,-1,34,SUN)},
 ()=>{pf('#b81f3a','M0 34C-50 0-30-34 0-12 30-34 50 0 0 34z');pf('#ff4f6d','M0 29C-46-3-28-34 0-14 28-34 46-3 0 29z');oval(-16,-13,7,4,'rgba(255,255,255,.7)',-.6)},
 ()=>{for(let i=0;i<8;i++){const a=i*TAU/8;disc(Math.cos(a)*29,Math.sin(a)*29,7,'#ff9a1f')}disc(0,0,22,SUN);disc(-7,-3,3,INK);disc(7,-3,3,INK);c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.arc(0,3,8,.3,2.8);c.stroke()},
 ()=>{pf('#7a6be0','M10-34A34 34 0 1 0 34 14 28 28 0 0 1 10-34z');pf('#a99cff','M6-31A31 31 0 1 0 29 14 28 28 0 0 1 6-31z');star(20,-14,8,SUN)},
 ()=>{pf('#d9622b','M18 0 36-18V18z');oval(-4,0,28,19,'#ff9a5a');oval(-6,7,20,7,'#ffc79a');disc(-18,-5,5,'#fff');disc(-19,-5,2.6,INK);pf('#d9622b','M-2-18Q8-32 16-14z')},
 ()=>{c.fillStyle='#1fa552';c.fillRect(-3,4,6,32);oval(12,24,11,5,'#1fa552',-.5);for(let i=0;i<6;i++){const a=i*TAU/6;disc(Math.cos(a)*15,-10+Math.sin(a)*15,10,'#ff7fb5')}disc(0,-10,10,SUN)},
 ()=>{pf('#ffeeda','M-10 2H10L13 32Q0 38-13 32z');pf('#c92a1a','M-35 6Q-32-32 0-32T35 6Q0 16-35 6z');pf('#f0402e','M-33 2Q-30-32 0-32T33 2Q0 11-33 2z');disc(-13,-13,6,'#fff');disc(9,-19,5,'#fff');disc(18,-5,5,'#fff')},
 ()=>{pf('#1c8f3f','M0-18Q4-36 20-34 18-18 0-18z');pf('#b3261a','M0-16C-44-34-40 34-10 34-4 34-4 31 0 31S4 34 10 34C40 34 44-34 0-16z');pf('#f0402e','M0-18C-40-34-36 28-10 29-4 29-4 27 0 27S4 29 10 29C36 28 40-34 0-18z');oval(-17,-7,6,9,'rgba(255,255,255,.6)',.4)},
 ()=>{pf('#8a5a2b','M-36 12H36L24 32H-24z');c.fillStyle='#5c3511';c.fillRect(-2,-36,5,48);pf('#fff','M6-34 32 6H6z');pf('#dfe9ee','M-5-26-28 6H-5z');pf('#f0402e','M3-36 16-31 3-26z')},
 ()=>{c.fillStyle='#ffe0a8';c.fillRect(-24,-6,48,38);pf('#c92a1a','M-34-4 0-36 34-4z');pf('#8a5a2b','M-8 32V10H8V32z');c.fillStyle='#4cc3ec';c.fillRect(12,2,9,10);c.fillRect(-21,2,9,10)},
 ()=>{pf('#c98700','M8-32-22 10H-3L-10 38 24-8H4L16-32z');pf(SUN,'M6-35-24 6H-4L-11 32 21-11H2L14-35z')},
 ()=>{pf('#1f86b8','M0-36C22-6 28 6 28 14A28 24 0 0 1-28 14C-28 6-22-6 0-36z');pf('#4cc3ec','M0-32C19-5 24 5 24 13A24 20 0 0 1-24 13C-24 5-19-5 0-32z');oval(-10,12,5,9,'rgba(255,255,255,.7)',.3)},
 ()=>{pf('#e08a2b','M-28-34-24-4H-4zM28-34 24-4H4z');disc(0,4,28,'#ff9f45');disc(-10,0,4.5,INK);disc(10,0,4.5,INK);pf('#ff6f8f','M-5 9H5L0 14z');c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(-14,14);c.lineTo(-34,11);c.moveTo(-14,18);c.lineTo(-32,21);c.moveTo(14,14);c.lineTo(34,11);c.moveTo(14,18);c.lineTo(32,21);c.stroke()},
 ()=>{c.fillStyle='#8a5a2b';c.fillRect(-6,14,12,22);pf('#12813c','M0-38 30-4H-30z');pf('#1fa552','M0-20 34 20H-34z');disc(-10,8,4,'#f0402e');disc(9,2,4,SUN);disc(0,-14,4,'#fff')},
 ()=>{pf('#d9923a','M-17 0H17L0 38z');pf('#f0b05a','M-14 0H11L0 30z');disc(-10,-6,15,'#ffb3cf');disc(11,-6,15,'#8a5a2b');disc(0,-20,15,'#fff3c9');disc(0,-36,5,'#f0402e')}];
const vend={name:'Vendespil',rule:'Vend to kort. Er de ens, får du parret og en tur til. Ellers er det den andens tur. Der er 15 par, og flest par vinder.',goal:0,pause:[713,500],tile:['#17b3a3','#0b6b61','#fff'],
  CX:118,CY:124,X:80,Y:128,
  init(){barInit(this);this.turn=this.first=1-(this.first||0);this.k=shuffle([...MOTIV.keys(),...MOTIV.keys()]);this.fl=new Int8Array(30);this.ft=new Float64Array(30).fill(-9);this.own=new Int8Array(30).fill(-1);this.op=[];this.wait=0;this.t0=T},
  mid(n){return[this.X+(n%5+.5)*this.CX,this.Y+((n/5|0)+.5)*this.CY]},
  flip(n,u){this.fl[n]=u;this.ft[n]=T;beep(u?500:320,.07,'triangle',.16,u?700:240)},
  down(p){
    if(this.done||this.wait>0||this.op.length>1)return;const i=Math.floor((p.x-this.X)/this.CX),j=Math.floor((p.y-this.Y)/this.CY);if(i<0||j<0||i>4||j>5)return;const n=j*5+i;if(this.own[n]>=0||this.op.includes(n))return;
    this.op.push(n);this.flip(n,1);if(this.op.length===2)this.wait=this.k[this.op[0]]===this.k[n]?.55:1.25;
  },
  move(){},up(){},
  update(dt){
    if(this.wait<=0)return;this.wait-=dt;if(this.wait>0)return;const [a,b]=this.op,s=this.turn;this.op=[];
    if(this.k[a]===this.k[b]){this.own[a]=this.own[b]=s;score[s]++;this.punch[s]=0;tune([660,880,1100],.06);for(const n of [a,b]){const [x,y]=this.mid(n);fx.confetti(x,y,18,rnd(0,6),520);fx.ring(x,y,COL[s],90,14)}if(score[0]+score[1]===15){this.done=true;finish(score[0]>score[1]?0:1)}}
    else{this.flip(a,0);this.flip(b,0);this.turn=1-s}
  },
  tick(dt){barTick(this,dt)},
  kort(x,y,k,front,motif,o,z=1){
    c.save();c.translate(x,y);c.scale(Math.max(.04,k)*z,z);c.fillStyle='rgba(5,50,25,.25)';rr(-46,-44,100,108,18);c.fill();const f=front&&o>=0;c.fillStyle=front?(f?DARK[o]:'#d8cfae'):'#0b6b61';rr(-50,-48,100,106,18);c.fill();c.fillStyle=front?(f?LITE[o]:'#fffdf2'):'#17b3a3';rr(-50,-54,100,106,18);c.fill();
    if(front){if(f){c.fillStyle='rgba(255,255,255,.88)';rr(-42,-46,84,90,13);c.fill()}c.translate(0,-1);MOTIV[motif]()}else{c.strokeStyle='#5fe0d2';c.lineWidth=4;rr(-41,-45,82,88,12);c.stroke();disc(0,-1,25,'#0f9a8c');star(0,-1,19,SUN)}c.restore();
  },
  draw(){
    bg('vend',()=>plate(62,112,626,776,'#c5ebd2'));
    for(let n=0;n<30;n++){
      const [x,y]=this.mid(n),q=clamp((T-this.ft[n])/.32,0,1),inn=elastic((T-this.t0-n*.025)/.7);let k=Math.abs(Math.cos(q*Math.PI)),fr=q<.5?!this.fl[n]:!!this.fl[n];const o=this.own[n],hop=o>=0&&this.punch[o]<.9?Math.abs(Math.sin(this.punch[o]*10))*0:0;
      this.kort(x,y-Math.sin(q*Math.PI)*14-hop,k,fr,this.k[n],o,inn*(o>=0?.9:1));
    }
    bars(this,this.op.length===1?'Find magen!':'Vend to kort!');
  },
  scene(){const u=T%4.4;[[0,0,.5],[1,4,-1],[2,0,1.2]].forEach(([i,m,t])=>{const a=t<0?0:clamp((u-t)/.35,0,1)-clamp((u-3.7)/.35,0,1),k=Math.abs(Math.cos(a*Math.PI)),w=u>1.8&&u<3.6&&t>0;this.kort((i-1)*102,4-(w?Math.abs(Math.sin(u*7))*14:0),k,a>.5,m,w?0:-1,1.02)})}
};

// ---------- Quizduel ----------
// spørgsmål, rigtigt svar, tre forkerte
const QUIZ=[
['Hvad hedder hovedstaden i Norge?','Oslo','Bergen','Stockholm','Trondheim'],['Hvilken planet er størst i solsystemet?','Jupiter','Saturn','Jorden','Neptun'],['Hvor mange ben har en edderkop?','8','6','10','12'],['Hvem skrev "Den grimme ælling"?','H.C. Andersen','Brødrene Grimm','Astrid Lindgren','Karen Blixen'],
['Hvor mange sider har en sekskant?','6','5','7','8'],['Hvilket dyr er det hurtigste på land?','Gepard','Løve','Hest','Antilope'],['Hvilken ø ligger Odense på?','Fyn','Sjælland','Lolland','Bornholm'],['Hvor mange minutter er der i to timer?','120','100','90','140'],
['Hvad laver bier?','Honning','Sirup','Mælk','Silke'],['Hvilken farve får du af blå og gul?','Grøn','Lilla','Orange','Brun'],['Hvad er hovedstaden i Frankrig?','Paris','Lyon','Bruxelles','Madrid'],['Hvor mange spillere har et fodboldhold på banen?','11','10','9','12'],
['Hvad er det største dyr i verden?','Blåhvalen','Elefanten','Hajen','Giraffen'],['Hvilket land har byen Rom som hovedstad?','Italien','Spanien','Grækenland','Portugal'],['Hvor mange dage har et skudår?','366','365','364','367'],['Hvilken planet kaldes den røde planet?','Mars','Venus','Merkur','Uranus'],
['Hvad hedder Danmarks største by?','København','Aarhus','Odense','Aalborg'],['Hvor koger vand ved havets overflade?','100 grader','90 grader','80 grader','120 grader'],['Hvilket instrument har 88 tangenter?','Klaver','Guitar','Violin','Fløjte'],['Hvad er 6 gange 7?','42','36','48','49'],
['Hvad er 7 gange 8?','56','54','64','49'],['Hvilken fugl kan ikke flyve?','Pingvin','Svane','Ugle','Måge'],['Hvad hedder verdens højeste bjerg?','Mount Everest','K2','Mont Blanc','Kilimanjaro'],['Hvilket land er kendt for pyramiderne i Giza?','Egypten','Mexico','Indien','Peru'],
['Hvor mange farver er der i det danske flag?','2','3','1','4'],['Hvad består isterninger af?','Frosset vand','Salt','Glas','Sukker'],['Hvem har skabt figuren Pippi Langstrømpe?','Astrid Lindgren','Tove Jansson','Ole Lund Kirkegaard','J.K. Rowling'],['Hvilket hav ligger vest for Jylland?','Nordsøen','Østersøen','Middelhavet','Kattegat'],
['Hvor kommer LEGO oprindeligt fra?','Danmark','Sverige','USA','Tyskland'],['Hvad er 15 plus 27?','42','41','43','32'],['Hvor mange tænder har en voksen normalt, med visdomstænder?','32','28','30','36'],['Hvilket dyr siger "vov"?','Hunden','Katten','Koen','Fåret'],
['Hvad hedder hovedstaden i Tyskland?','Berlin','Hamborg','München','Frankfurt'],['Hvilken gas har mennesker brug for at trække vejret?','Ilt','Helium','Brint','Kuldioxid'],['Hvor mange strenge har en almindelig guitar?','6','4','5','8'],['Hvad kaldes en baby-hund?','Hvalp','Killing','Føl','Kid'],
['I hvilken by ligger forlystelsesparken Tivoli fra 1843?','København','Aarhus','Billund','Odense'],['Hvad er hovedstaden i Japan?','Tokyo','Beijing','Seoul','Kyoto'],['Hvor mange hjerter har et menneske?','1','2','3','4'],['Hvad kaldes et dyr, der kun spiser planter?','Planteæder','Rovdyr','Altæder','Insektæder'],
['Hvilket land har flest indbyggere: Danmark, Sverige, Norge eller Finland?','Sverige','Danmark','Norge','Finland'],['Hvad er en rosin, før den bliver tørret?','En drue','En blomme','Et kirsebær','Et blåbær'],['Hvor mange nuller er der i en million?','6','5','7','9'],['Hvilken bro forbinder København og Malmø?','Øresundsbroen','Storebæltsbroen','Lillebæltsbroen','Farøbroerne'],
['Hvilken del af kroppen pumper blod rundt?','Hjertet','Lungerne','Leveren','Hjernen'],['I hvilken by sidder Den Lille Havfrue på sin sten?','København','Aalborg','Skagen','Esbjerg'],['Hvad er halvdelen af 90?','45','40','50','35'],['Hvilken frugt laver man normalt cider af?','Æbler','Bananer','Appelsiner','Meloner'],
['Hvilket dyr har en snabel?','Elefant','Næsehorn','Flodhest','Kamel'],['Hvor mange kontinenter regner man normalt med?','7','5','6','8'],['Hvad er hovedstaden i Spanien?','Madrid','Barcelona','Sevilla','Lissabon'],['Hvilken årstid kommer efter efteråret?','Vinter','Sommer','Forår','Påske'],
['Hvilken dansk by ligger længst mod nord?','Skagen','Gedser','Esbjerg','Viborg'],['Hvad hedder Jordens måne?','Månen','Titan','Europa','Phobos'],['Hvor mange sekunder er der på et minut?','60','100','50','30'],['Hvem malede Mona Lisa?','Leonardo da Vinci','Picasso','Van Gogh','Rembrandt'],
['Hvilket metal tiltrækkes af en magnet?','Jern','Guld','Kobber','Sølv'],['Hvad spiser pandaer mest?','Bambus','Fisk','Bær','Honning'],['Hvor mange prikker er der i alt på en terning?','21','18','20','24'],['Hvilket land kommer pizza oprindeligt fra?','Italien','USA','Frankrig','Grækenland'],
['Hvilken dansk ø ligger i Østersøen syd for Sverige?','Bornholm','Samsø','Læsø','Fanø'],['Hvad er 9 gange 9?','81','72','89','99'],['Hvad kalder man en person, der studerer stjerner?','Astronom','Arkæolog','Geolog','Biolog'],['Hvilket dyr skifter farve for at gemme sig?','Kamæleon','Hamster','Ræv','Gris'],
['Hvad hedder Afrikas længste flod?','Nilen','Congo','Amazonas','Donau'],['Hvor mange gram er der i et kilo?','1.000','100','500','10.000'],['Hvilken sport spiller man i Wimbledon?','Tennis','Golf','Fodbold','Badminton'],['Hvad er hovedstaden i Island?','Reykjavik','Akureyri','Tórshavn','Nuuk'],
['Hvad er hovedstaden i Grønland?','Nuuk','Ilulissat','Sisimiut','Reykjavik'],['Hvor mange brikker har hver spiller i skak ved start?','16','12','14','20'],['Hvilken grøntsag får traditionelt folk til at græde, når den skæres?','Løg','Gulerod','Agurk','Kartoffel'],['Hvad er det kemiske tegn for vand?','H₂O','CO₂','O₂','NaCl']];
const quiz={name:'Quizduel',rule:'Tryk først på det rigtige svar, så får du pointet. Svarer du forkert, må du ikke svare igen på det spørgsmål. Først til 7 vinder.',goal:7,pause:[712,500],tile:['#f0402e','#9c1c10','#fff'],
  TID:14,
  init(){this.punch=[9,9];this.q=null;this.ny()},
  ny(){if(!this.pool||!this.pool.length)this.pool=shuffle([...QUIZ.keys()]);const q=QUIZ[this.pool.pop()];this.q=q[0];this.r=q[1];this.sv=shuffle(q.slice(1));this.pick=[-1,-1];this.pp=[9,9];this.st='sp';this.tid=this.TID;this.pt=T;this.win=-1;beep(440,.1,'triangle',.18,660)},
  kn(i){return{x:i%2?548:202,y:i<2?742:848,w:326,h:88,t:this.sv[i]}},
  down(p){
    const s=sideOf(p.y);if(this.st!=='sp'||T-this.pt<.35||this.pick[s]>=0)return;const o=own(p,s),i=[0,1,2,3].find(i=>hit(this.kn(i),o));if(i===undefined)return;this.pick[s]=i;this.pp[s]=0;
    if(this.sv[i]===this.r){this.win=s;this.punch[s]=0;fx.confetti(375,s?250:750,60,s?Math.PI/2:-Math.PI/2,1100);fx.shake=8;tune([660,880,1320],.07);this.slut();point(s)}else{beep(180,.35,'sawtooth',.18,90);fx.shake=6;if(this.pick[1-s]>=0)this.slut()}
  },
  move(){},up(){},
  slut(){this.st='svar';this.vt=2.4},
  tick(dt){for(const s of [0,1]){this.punch[s]+=dt;this.pp[s]+=dt}},
  update(dt){if(this.st==='sp'){const a=Math.ceil(this.tid);this.tid-=dt;if(this.tid<4&&Math.ceil(this.tid)!==a&&this.tid>0)beep(620,.06,'triangle',.13);if(this.tid<=0){beep(240,.5,'sawtooth',.16,90);this.slut()}}else if((this.vt-=dt)<=0)this.ny()},
  draw(){
    const e=this.st==='svar';
    both(s=>{
      const w=this.win===s,no=this.pick[s]>=0&&!w;c.save();c.beginPath();c.rect(0,500,W,500);c.clip();c.fillStyle=COL[s];c.fillRect(0,500,W,500);rays(375,760,720,'#fff',w?.22:.09,14,w?.8:.1);
      const z=elastic((T-this.pt)/.6);c.save();c.translate(375,612);c.scale(z,z);c.fillStyle=DARK[s];rr(-345,-66,690,140,28);c.fill();c.fillStyle='#fff';rr(-345,-74,690,140,28);c.fill();wrap(this.q,0,-3,640,this.q.length>58?28:33,INK);c.restore();
      for(let i=0;i<4;i++){const b=this.kn(i),k=elastic((T-this.pt-.12-i*.06)/.6),ok=e&&b.t===this.r,bad=this.pick[s]===i&&b.t!==this.r;c.save();c.translate(b.x+(bad?Math.sin(this.pp[s]*40)*14*Math.exp(-5*this.pp[s]):0),b.y);c.scale(k*(ok?1+.04*Math.sin(T*12):1),k*(ok?1+.04*Math.sin(T*12):1));c.globalAlpha=(no||e)&&!ok&&!bad?.45:1;knap({x:0,y:0,w:b.w,h:b.h,t:b.t},ok?'#2fd16c':bad?'#10231a':SUN,DARK[s],ok||bad?'#fff':INK,this.pick[s]===i&&this.pp[s]<.15,b.t.length>16?26:32);c.restore();c.globalAlpha=1}
      blob(80,952,36,s,{rot:0,noShadow:true,mood:w?'jubel':no||e?'ked':'glad',look:[50,-60]});text(w?'Rigtigt!':no?(e?'Forkert':'Forkert – vent'):e?(this.win>=0?'For sent':'Tiden er gået'):'Hvad svarer du?',375,952,34,'#fff');const y=wob(this.punch[s]);c.save();c.translate(672,952);c.scale(y,y);label(score[s],0,0,66,'#fff',DARK[s]);c.restore();c.restore();
    });
    const f=clamp(this.tid/this.TID,0,1);c.fillStyle=INK;c.fillRect(0,488,W,24);c.fillStyle=this.tid<4?'#ff8a1f':SUN;c.fillRect(375-370*f,493,740*f,14);
  },
  scene(){
    rays(0,0,260,'#fff',.14,12,.2);const u=T%3,on=u>1.6,z=1+.08*Math.sin(T*3);blob(-104,22,40,0,{rot:0,mood:on?'jubel':'glad',look:[60,-40]});blob(104,22,40,1,{rot:0,mood:on?'ked':'glad',look:[-60,-40]});
    c.save();c.translate(0,-4+Math.sin(T*2.4)*5);c.rotate(Math.sin(T*2)*.1);c.scale(z,z);if(on){const k=elastic((u-1.6)/.5);disc(0,5,46*k,'#0b6b36');disc(0,0,46*k,'#2fd16c');c.strokeStyle='#fff';c.lineWidth=13;c.beginPath();c.moveTo(-20*k,2);c.lineTo(-5*k,18*k);c.lineTo(22*k,-15*k);c.stroke()}else label('?',0,0,130,SUN,'#7a1409');c.restore();
  }
};
