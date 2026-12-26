// ---------- Handelsruten ----------
// Ti byer med varer til skiftende priser. Man sejler én rute pr. tur og handler så. Pirater spærrer to af ruterne.
const HANDEL_V=[['Fisk',10],['Korn',14],['Klæde',22],['Rav',34],['Krydderi',48]],HANDEL_MAAL=800,HANDEL_RUNDER=25;
const HANDEL_BY=[['London',74,588],['Bergen',88,374],['Skagen',292,424],['Aarhus',262,528],['København',388,556],['Lübeck',322,652],['Danzig',566,644],['Visby',556,470],['Stockholm',572,362],['Riga',690,528]];
const HANDEL_E=[[0,1],[0,2],[0,5],[1,2],[2,3],[2,4],[3,4],[3,5],[4,5],[4,6],[4,7],[5,6],[6,7],[6,9],[7,8],[7,9],[8,9]];
const HANDEL_LAND=[[[40,288],[62,350],[80,398],[140,404],[205,372],[262,338],[322,342],[366,420],[408,512],[452,526],[496,470],[520,408],[578,376],[628,330],[640,288]],[[238,446],[292,406],[304,446],[284,506],[268,560],[272,628],[232,634],[214,560],[212,486]],[[-10,712],[-10,690],[120,672],[226,622],[300,642],[352,668],[430,658],[500,676],[566,654],[640,664],[664,602],[676,546],[706,520],[762,480],[762,712]],[[344,532],[396,528],[412,566],[374,600],[340,574]],[[306,556],[328,560],[324,590],[302,586]],[[-10,410],[34,440],[56,510],[96,572],[82,616],[-10,642]],[[546,446],[570,452],[572,494],[548,502]],[[618,440],[650,436],[644,462],[618,462]]];
const handel={name:'Handelsruten',rule:'Køb billigt i én by, og sælg dyrt i en anden! Tryk på en by for at se priserne, og sejl én rute pr. tur. Pas på piraterne på ruterne. Køb kanoner og større last. Først til 800 guld vinder, eller den rigeste efter 25 runder.',goal:0,tile:['#1c7fb8','#0a4569','#fff'],
  init(){
    this.turn=this.first=1-(this.first||0);stor.init(this);this.nr=(this.nr||0)+1;score=[150,150];this.runde=1;this.S=[0,1].map(()=>({by:4,last:[0,0,0,0,0],plads:8,kanon:0}));this.ph='sejl';this.set=4;this.sejl=this.duel=null;this.nyt=null;this.tal=[];this.fing=null;this.sidste=false;
    // hver by laver én eller to varer billigt og mangler to andre
    const lav=[[2],[0],[0],[1],[3],[4],[1],[2],[3],[3]];this.F=lav.map(([a])=>{const f=[1,1,1,1,1].map(()=>rnd(.9,1.12)),R=shuffle([0,1,2,3,4].filter(k=>k!==a));f[a]=rnd(.5,.6);f[R[0]]=rnd(1.5,1.75);f[R[1]]=rnd(1.25,1.45);if(Math.random()<.5)f[R[2]]=rnd(.65,.75);return f});
    this.tryk2=this.F.map(()=>[1,1,1,1,1]);this.stoej=this.F.map(()=>[0,0,0,0,0].map(()=>rnd(.9,1.1)));this.N=HANDEL_BY.map((_,i)=>HANDEL_E.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]));
    this.pir=[HANDEL_E.findIndex(e=>e[0]===0&&e[1]===2),HANDEL_E.findIndex(e=>e[0]===7&&e[1]===9)].map(e=>({e,x:0,y:0}));for(const p of this.pir){const [x,y]=this.midt(p.e);p.x=x;p.y=y}
  },
  midt(e){const [a,b]=HANDEL_E[e];return[(HANDEL_BY[a][1]+HANDEL_BY[b][1])/2,(HANDEL_BY[a][2]+HANDEL_BY[b][2])/2]},
  rute(a,b){return HANDEL_E.findIndex(e=>e[0]===a&&e[1]===b||e[0]===b&&e[1]===a)},
  raa(b,v){return HANDEL_V[v][1]*this.F[b][v]*this.tryk2[b][v]*this.stoej[b][v]*(this.nyt&&this.nyt.b===b&&this.nyt.v===v?2:1)},
  koeb(b,v){return Math.max(2,Math.ceil(this.raa(b,v)))},
  salg(b,v){return Math.max(1,Math.floor(this.raa(b,v)/1.07))},
  brugt(s){return this.S[s].last.reduce((a,b)=>a+b,0)},
  fri(){return !this.done&&(this.ph==='pirat'||!this.sejl&&(this.ph==='sejl'||this.ph==='handel'))},
  paa(p){let b=-1,d=46;HANDEL_BY.forEach((q,i)=>{const e=Math.hypot(q[1]-p.x,q[2]-p.y);if(e<d){d=e;b=i}});return b},
  down(p){if(!this.fri()||stor.down(this,p)||this.fing)return;this.fing={id:p.id,b:this.paa(p),x:p.x,y:p.y}},
  move(p){if(stor.move(this,p))return;if(this.fing&&this.fing.id===p.id){this.fing.x=p.x;this.fing.y=p.y}},
  up(p,cancel){if(stor.up(this,p,cancel))return;const f=this.fing;if(!f||f.id!==p.id)return;this.fing=null;if(cancel||!this.fri()||this.ph==='pirat')return;const b=this.paa(f);if(b>=0&&b===f.b){this.set=b;beep(500,.06,'triangle',.16,620)}},
  pris(k){return k==='plads'?60+(this.S[this.turn].plads-8)*15:50+this.S[this.turn].kanon*30},
  told(){return Math.max(10,Math.min(score[this.turn],Math.round(score[this.turn]*.25)))},
  knapper(){
    if(!this.fri())return[];const s=this.turn,S=this.S[s],g=score[s],L=[],x=634,w=200;
    if(this.ph==='pirat')return[{id:'kaemp',x:560,y:806,w:250,h:62,t:'Kæmp!',fs:30,col:'#ffd9cf'},{id:'betal',x:270,y:806,w:270,h:62,t:g<10?'Giv dem din last':'Betal '+this.told()+' guld',fs:26,col:SUN}];
    if(this.ph==='sejl'){const her=this.set===S.by,n=this.N[S.by].includes(this.set);L.push({id:'sejl',x,y:858,w,h:62,t:her?'Bliv her':n?'Sejl hertil!':'For langt væk',fs:25,col:n?SUN:'#fff',off:!her&&!n});return L}
    if(this.set===S.by)for(let v=0;v<5;v++){const kx=66+v*101;L.push({id:'k'+v,x:kx,y:806,w:92,h:42,t:'Køb '+this.koeb(S.by,v),fs:21,col:'#d9f7c4',off:g<this.koeb(S.by,v)||this.brugt(s)>=S.plads},{id:'s'+v,x:kx,y:856,w:92,h:42,t:'Sælg '+this.salg(S.by,v),fs:21,col:'#ffe3c2',off:!S.last[v]})}
    L.push({id:'plads',x:582,y:806,w:100,h:42,off:S.plads>=20||g<this.pris('plads'),t:S.plads>=20?'Fuld last':'Last '+this.pris('plads'),fs:20,col:'#cdeaff'},{id:'kanon',x:688,y:806,w:100,h:42,off:S.kanon>=3||g<this.pris('kanon'),t:S.kanon>=3?'3 kanoner':'Kanon '+this.pris('kanon'),fs:20,col:'#cdeaff'},{id:'slut',x,y:858,w:206,h:46,t:'Slut tur',fs:25,col:SUN});return L;
  },
  plus(n,s=this.turn){this.tal.push({n,s,t:0})},
  valgKnap(id){
    const s=this.turn,S=this.S[s];
    if(id==='sejl'){if(this.set===S.by){this.ph='handel';return}const a=S.by,b=this.set,e=this.rute(a,b),p=this.pir.find(p=>p.e===e);this.sejl={a,b,t:0,stop:p?.42:0,p};beep(190,.6,'triangle',.13,380);return}
    if(id==='slut')return this.slut();
    if(id==='plads'||id==='kanon'){const p=this.pris(id);score[s]-=p;this.plus(-p);if(id==='plads')S.plads+=4;else S.kanon++;tune([330,440,550],.07);return}
    if(id==='betal'){const g=score[s];if(g<10){S.last=[0,0,0,0,0]}else{const t=this.told();score[s]-=t;this.plus(-t)}tune([330,262],.1);this.videre();return}
    if(id==='kaemp'){this.ph='duel';this.duel={t:0,A:1+Math.random()*6|0,P:1+Math.random()*6|0,vis:false};for(let i=0;i<7;i++)beep(220+i%2*90,.05,'square',.08,200,i*.09);return}
    const v=+id[1],k=id[0]==='k',p=k?this.koeb(S.by,v):this.salg(S.by,v);score[s]+=k?-p:p;this.plus(k?-p:p);S.last[v]+=k?1:-1;this.tryk2[S.by][v]*=k?1.07:1/1.07;if(!k)beep(880,.12,'triangle',.2,1180);this.hop=[v,T];
  },
  videre(){this.duel=null;this.ph='sejler';this.sejl.stop=0},
  flytPirat(p){const [a,b]=HANDEL_E[p.e],L=HANDEL_E.map((_,i)=>i).filter(i=>i!==p.e&&(HANDEL_E[i].includes(a)||HANDEL_E[i].includes(b))&&!this.pir.some(q=>q.e===i));p.e=L[Math.random()*L.length|0]},
  slut(){
    const s=this.turn;if(s!==this.first){const n=score,naaet=n[0]>=HANDEL_MAAL||n[1]>=HANDEL_MAAL;if(naaet||this.runde>=HANDEL_RUNDER){this.vind(n[0]===n[1]?2:n[0]>n[1]?0:1);return}this.runde++;this.nyRunde()}
    else if(score[s]>=HANDEL_MAAL)fx.pop(s?'Sidste chance!':null,s?null:'Sidste chance!',70,1.5);
    this.turn=1-s;if(score[1-s]<30&&!this.brugt(1-s)){score[1-s]+=50;this.plus(50,1-s);fx.pop(s?'Banken hjælper!':null,s?null:'Banken hjælper!',62,1.4)}this.ph='sejl';this.set=this.S[this.turn].by;this.nyTur=T;
  },
  nyRunde(){
    for(const p of this.pir)this.flytPirat(p);this.tryk2=this.tryk2.map(r=>r.map(q=>1+(q-1)*.68));this.stoej=this.stoej.map(r=>r.map(q=>clamp(q+rnd(-.08,.08),.82,1.2)));
    if(this.nyt&&--this.nyt.n<=0)this.nyt=null;if(!this.nyt&&Math.random()<.45){let b,v;do{b=Math.random()*10|0;v=Math.random()*5|0}while(this.F[b][v]<.95||this.S.some(q=>q.by===b));this.nyt={b,v,n:4,t:T};tune([700,880,700],.08)}
  },
  vind(s){this.done=true;finish(s);overIn=2.6;if(s<2){this.punch[s]=0;tune([523,659,784,1047],.1);const b=HANDEL_BY[this.S[s].by];fx.confetti(b[1],b[2],60,rnd(0,6),900)}},
  update(dt){
    const q=this.sejl;for(const t of this.tal)t.t+=dt;this.tal=this.tal.filter(t=>t.t<1.1);
    if(this.ph==='duel'){const d=this.duel,S=this.S[this.turn];d.t+=dt;if(!d.vis&&d.t>.8){d.vis=true;d.v=d.A+S.kanon>=d.P;fx.shake=9;const [x,y]=this.midt(q.p.e);fx.burst(x,y,24,[SUN,'#ff9a1f','#fff','#555'],460,13);beep(110,.4,'sawtooth',.2,50);if(d.v){score[this.turn]+=40;this.plus(40);tune([523,659,784],.09)}else{const L=S.last;let n=Math.ceil(this.brugt(this.turn)/2);while(n-->0){let b=4;while(!L[b])b--;L[b]--}tune([300,220,160],.1)}}if(d.t>2.4){if(d.v)this.flytPirat(q.p);this.videre()}return}
    if(!q||this.ph==='pirat')return;const A=HANDEL_BY[q.a],B=HANDEL_BY[q.b],tid=.5+Math.hypot(A[1]-B[1],A[2]-B[2])/260;q.t+=dt/tid;if(q.stop&&q.t>=q.stop){q.t=q.stop;this.ph='pirat';beep(140,.5,'sawtooth',.13,80);fx.pop(this.turn?null:'Pirater!',this.turn?'Pirater!':null,86,1);return}
    if(q.t>=1){this.S[this.turn].by=q.b;this.sejl=null;this.ph='handel';this.set=q.b;beep(520,.12,'triangle',.2,700)}
  },
  tick(dt){stor.tick(this,dt);for(const p of this.pir||[]){const [x,y]=this.midt(p.e);p.x=lerp(p.x,x,1-Math.exp(-3*dt));p.y=lerp(p.y,y,1-Math.exp(-3*dt))}},
  ikon(v,x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);
    if(v===0){oval(1,3,20,11,'#2f6f94');oval(0,0,20,11,'#6cc1e8');c.fillStyle='#2f6f94';c.beginPath();c.moveTo(-15,0);c.lineTo(-28,-11);c.lineTo(-28,11);c.fill();oval(2,4,12,4,'#d5f2ff');disc(12,-3,3,'#fff');disc(12.6,-3,1.6,INK)}
    if(v===1){c.strokeStyle='#b87900';c.lineWidth=3;c.lineCap='round';for(const a of [-.35,0,.35]){c.save();c.rotate(a);c.beginPath();c.moveTo(0,20);c.lineTo(0,-4);c.stroke();for(let i=0;i<4;i++)for(const q of [-1,1])oval(q*4,-2-i*5.5,3.2,5,i%2?'#ffd21f':'#f0b400',q*.5);c.restore()}c.fillStyle='#e0552f';c.fillRect(-7,7,14,5)}
    if(v===2){c.fillStyle='#7b1f86';rr(-19,-11,38,28,7);c.fill();c.fillStyle='#b64cc4';rr(-19,-15,38,27,7);c.fill();c.strokeStyle='#e7a5ef';c.lineWidth=3;c.beginPath();c.moveTo(-12,-8);c.lineTo(12,-8);c.moveTo(-12,0);c.lineTo(12,0);c.stroke();oval(-19,-1,5,13,'#8f2f9c');oval(-19,-1,2.4,7,'#e7a5ef')}
    if(v===3){c.fillStyle='#b85e00';c.beginPath();c.moveTo(0,20);c.lineTo(-19,-1);c.lineTo(-10,-14);c.lineTo(10,-14);c.lineTo(19,-1);c.fill();c.fillStyle='#ff9a1f';c.beginPath();c.moveTo(0,15);c.lineTo(-19,-4);c.lineTo(-10,-17);c.lineTo(10,-17);c.lineTo(19,-4);c.fill();c.fillStyle='#ffd08a';c.beginPath();c.moveTo(-7,-4);c.lineTo(-10,-17);c.lineTo(10,-17);c.lineTo(7,-4);c.fill()}
    if(v===4){oval(0,7,18,14,'#8a5a2b');oval(0,4,18,14,'#c98d4e');c.fillStyle='#c98d4e';c.beginPath();c.moveTo(-9,-6);c.lineTo(-11,-17);c.lineTo(11,-17);c.lineTo(9,-6);c.fill();c.fillStyle='#e0402a';c.fillRect(-10,-9,20,4);for(const [a,b] of [[-5,4],[4,1],[1,9]])disc(a,b,2.6,'#e0402a')}
    c.restore()},
  land(P,col,dy){c.fillStyle=col;c.beginPath();const n=P.length;c.moveTo((P[n-1][0]+P[0][0])/2,(P[n-1][1]+P[0][1])/2+dy);for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];c.quadraticCurveTo(a[0],a[1]+dy,(a[0]+b[0])/2,(a[1]+b[1])/2+dy)}c.fill()},
  draw(){
    const s=this.turn,S=this.S;
    bg('handel',()=>{
      stor.boelger(290,710,'#38aee0','#6acbf0',5);c.save();c.beginPath();c.rect(0,292,W,416);c.clip();for(const P of HANDEL_LAND){c.lineJoin='round';this.land(P,'#1f8bbd',9)}for(const P of HANDEL_LAND)this.land(P,'#e8c878',4);for(const P of HANDEL_LAND)this.land(P,'#8fd460',-1);
      const r=stor.froe(9),gran=(x,y)=>{c.fillStyle='#2b8f45';c.beginPath();c.moveTo(x-8,y);c.lineTo(x,y-17);c.lineTo(x+8,y);c.fill();c.fillStyle='#45b05a';c.beginPath();c.moveTo(x-8,y);c.lineTo(x,y-17);c.lineTo(x+1,y);c.fill()};for(const [x,y] of [[130,330],[165,350],[210,325],[395,400],[420,450],[455,420],[470,350],[430,340],[520,330],[440,485],[180,690],[210,680],[420,692],[450,686],[640,692],[700,640],[725,600],[20,500],[24,560],[720,560],[240,590],[250,490]])gran(x,y);
      c.setLineDash([2,12]);c.lineCap='round';c.lineWidth=5;c.strokeStyle='rgba(255,255,255,.85)';for(const [a,b] of HANDEL_E){const A=HANDEL_BY[a],B=HANDEL_BY[b];c.beginPath();c.moveTo(A[1],A[2]);c.lineTo(B[1],B[2]);c.stroke()}c.setLineDash([]);c.restore();
      for(const y of [0,704]){c.fillStyle='#0a4569';c.fillRect(0,y,W,296)}c.fillStyle='#ffe6a0';c.fillRect(0,290,W,6);c.fillRect(0,704,W,6);
    });
    const her=S[s].by;
    HANDEL_BY.forEach(([n,x,y],i)=>{const naer=this.ph==='sejl'&&!this.sejl&&this.N[her].includes(i),v=this.set===i&&!this.sejl;
      if(naer){c.strokeStyle=SUN;c.globalAlpha=.6+.4*Math.sin(T*5);c.lineWidth=5;c.beginPath();c.arc(x,y,27+Math.sin(T*5)*2,0,TAU);c.stroke();c.globalAlpha=1}
      disc(x,y+4,20,'#0a4569');disc(x,y,20,v?SUN:'#fff');stor.vend(this,x,y,()=>{c.fillStyle='#e0552f';c.beginPath();c.moveTo(-13,-1);c.lineTo(-5,-10);c.lineTo(3,-1);c.fill();c.fillStyle='#c9a27a';c.fillRect(-11,-1,12,9);c.fillStyle='#b5402a';c.beginPath();c.moveTo(1,-4);c.lineTo(7,-16);c.lineTo(13,-4);c.fill();c.fillStyle='#8a6a4a';c.fillRect(2,-4,10,12);
        c.font='700 18px '+FONT;c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';const ox=i===9&&Math.abs(this.vt-.5)?(this.vt<.5?-3:3):0;c.strokeStyle='#0a4569';c.lineWidth=5;c.strokeText(n,ox,32);c.fillStyle='#fff';c.fillText(n,ox,32)})});
    if(this.nyt){const q=HANDEL_BY[this.nyt.b],z=elastic((T-this.nyt.t)/.7);stor.vend(this,q[1],q[2],()=>{c.translate(0,-38+Math.sin(T*4)*3);c.scale(z,z);c.fillStyle='#fff';rr(-34,-19,68,36,14);c.fill();c.beginPath();c.moveTo(-7,16);c.lineTo(0,26);c.lineTo(7,16);c.fill();this.ikon(this.nyt.v,-12,-1,.68);text('×2',17,0,20,'#e0402a')})}
    for(const p of this.pir)stor.vend(this,p.x,p.y,()=>stor.skib(0,-2+Math.sin(T*3+p.x)*2,.72,-1,Math.sin(T*2.4+p.x)*.07));
    const samme=S[0].by===S[1].by&&!this.sejl;for(const k of [1-s,s]){let x=HANDEL_BY[S[k].by][1],y=HANDEL_BY[S[k].by][2],a=0;const sejler=this.sejl&&k===s;if(sejler){const B=HANDEL_BY[this.sejl.b],e=smooth(this.sejl.t);x=lerp(x,B[1],e);y=lerp(y,B[2],e);a=Math.sin(T*5)*.07}stor.vend(this,x,y,()=>stor.skib(sejler?0:samme?(k===s?-30:30):k===s?-28:28,sejler?-6:-18+Math.sin(T*2.6+k)*1.5,sejler?.95:.68,k,a))}
    if(this.duel){const d=this.duel;stor.vend(this,375,500,()=>{const z=elastic(d.t/.4);c.scale(z,z);c.fillStyle='rgba(6,40,70,.4)';rr(-170,-72,340,160,30);c.fill();c.fillStyle='#fffdf2';rr(-170,-82,340,160,30);c.fill();const r=!d.vis,f=o=>1+(Math.floor(T*18)+o)%6;stor.terning(-88,-26,32,r?f(0):d.A,r?Math.sin(T*20)*.4:0,COL[s],'#fff');stor.terning(88,-26,32,r?f(3):d.P,r?Math.cos(T*20)*.4:0,'#2b2b38','#fff');if(S[s].kanon)text('+'+S[s].kanon,-34,-26,28,DARK[s]);text(d.vis?(d.v?'Du vandt! +40 guld':'De tog halvdelen af lasten'):'Dig mod piraterne',0,42,23,d.vis&&!d.v?'#c43020':INK)})}
    both(k=>{const me=k===s&&!this.done,Q=S[k],b=me?this.set:Q.by;
      if(me&&(this.ph==='pirat'||this.ph==='duel')){text(this.ph==='duel'?'Kanonerne buldrer …':'Piraterne vil have dit guld!',375,742,30,'#fff');wrap(`Slå mindst det samme som dem. ${Q.kanon?'Dine kanoner giver +'+Q.kanon+'.':'Kanoner hjælper.'} Taber du, ryger halvdelen af lasten.`,375,868,600,18,'rgba(255,255,255,.85)');return}
      for(let v=0;v<5;v++){const x=66+v*101,z=me&&this.hop&&this.hop[0]===v?1+.3*Math.exp(-7*(T-this.hop[1]))*Math.cos((T-this.hop[1])*18):1;c.fillStyle='rgba(255,255,255,.1)';rr(x-47,716,94,me?66:172,16);c.fill();this.ikon(v,x-17,749,.92*z);text(Q.last[v],x+26,750,32*z,Q.last[v]?'#fff':'rgba(255,255,255,.35)');
        if(me&&(this.ph!=='handel'||b!==Q.by)&&!this.sejl){const p=this.salg(b,v),h=this.salg(Q.by,v),op=p>h*1.12,ned=p<h*.88;c.fillStyle='rgba(255,255,255,.1)';rr(x-47,790,94,98,16);c.fill();text(HANDEL_V[v][0],x,806,17,'rgba(255,255,255,.8)');stor.moent(x-24,840,11);text(p,x+12,841,30,op?'#a6f56e':ned?'#ffb3a0':'#fff');if(b!==Q.by&&(op||ned)){c.fillStyle=op?'#a6f56e':'#ffb3a0';c.beginPath();const y=870,d=op?-1:1;c.moveTo(x-9,y-d*5);c.lineTo(x+9,y-d*5);c.lineTo(x,y+d*7);c.fill()}}
        else if(!me){text(HANDEL_V[v][0],x,800,17,'rgba(255,255,255,.6)')}}
      stor.passer(HANDEL_BY[b][0],634,733,200,29,'#fff');text(`Last ${this.brugt(k)}/${Q.plads}${Q.kanon?' · '+Q.kanon+(Q.kanon>1?' kanoner':' kanon'):''}`,634,766,19,'rgba(255,255,255,.85)');
      if(me&&this.ph==='sejl'&&!this.sejl)text(b===Q.by?'Prisen, du sælger til':'Grøn er dyrere end her',634,800,17.5,'rgba(255,255,255,.75)');
      if(!me){text('Mål: '+HANDEL_MAAL+' guld',634,812,20,'rgba(255,255,255,.6)');c.fillStyle='rgba(255,255,255,.18)';rr(544,832,180,16,8);c.fill();c.fillStyle=SUN;rr(544,832,Math.max(16,180*clamp(score[k]/HANDEL_MAAL,0,1)),16,8);c.fill()}
      for(const t of this.tal)if(t.s===k){c.globalAlpha=clamp((1.1-t.t)*3,0,1);label((t.n>0?'+':'−')+Math.abs(t.n),655,890-t.t*60,34,t.n>0?'#a6f56e':'#ffb3a0',DARK[k]);c.globalAlpha=1}
    });
    stor.knapper(this);bars(this,this.ph==='pirat'||this.ph==='duel'?'Pirater!':this.sejl?'Sejler …':this.ph==='sejl'?'Hvor skal du hen?':this.ph==='handel'?'Handel!':'Pirater!');
  },
  scene(){
    const u=T%4;c.save();rr(-150,-92,300,190,20);c.clip();c.save();c.translate(-375,0);stor.boelger(-92,98,'#38aee0','#6acbf0',4);c.restore();for(const q of [[-150,18],[150,-10]]){oval(q[0],q[1]+7,72,62,'#e8c878');oval(q[0],q[1],70,60,'#8fd460')}c.restore();
    for(const [x,y] of [[-112,8],[108,-18]]){c.fillStyle='#c9a27a';c.fillRect(x-14,y,28,20);c.fillStyle='#e0552f';c.beginPath();c.moveTo(x-19,y);c.lineTo(x,y-20);c.lineTo(x+19,y);c.fill()}
    const e=smooth((u%2)/1.8),f=u<2,x=lerp(-62,62,f?e:1-e);c.save();c.translate(x,30+Math.sin(T*5)*2);c.scale(f?1:-1,1);stor.skib(0,0,1.15,f?0:1,Math.sin(T*4)*.06);c.restore();handel.ikon(f?0:4,x,-34,.95);if(u%2>1.6){const q=(u%2-1.6)/.4;stor.moent(f?100:-105,-46-q*22,15)}
  }
};
