// ---------- Robotfabrikken ----------
// Gulvet er 12 x 8 felter og ens fra begge sider. Retninger: 0 højre, 1 ned, 2 venstre, 3 op (set nedefra).
const robotN=12,robotM=8,robotF=60,robotX=15,robotY=260,robotD=[[1,0],[0,1],[-1,0],[0,-1]];
const ROBOTKORT={
  f1:{n:'Frem 1',a:7},f2:{n:'Frem 2',a:7},f3:{n:'Frem 3',a:4},b1:{n:'Baglæns',a:3},v:{n:'Venstre',a:6},h:{n:'Højre',a:6},u:{n:'Vend om',a:3},hop:{n:'Hop 2',a:3},skub:{n:'Boksehandske',k:'Boks',a:4},mag:{n:'Magnet',a:3}};
const robot={name:'Robotfabrikken',rule:'Vælg fem kort til din robot. Så kører begge robotter på samme tid! Et batteri giver 1 point, og falder den anden i et hul, får du 2. Skub, boks og træk hinanden derhen. Først til 6 vinder.',goal:6,tile:['#5a6b85','#2c384d','#fff'],
  init(){
    this.nr=(this.nr||0)+1;this.kort();this.start=[[5,7,3],[6,0,1]];this.R=[0,1].map(s=>({x:this.start[s][0],y:this.start[s][1],d:this.start[s][2],ned:false}));this.vis=this.R.map(r=>({x:r.x,y:r.y,a:r.d*Math.PI/2,z:1,h:0}));
    this.bat=[];this.runde=0;this.punch=[9,9];this.mood=['glad','glad'];this.lap=[true,true];this.nytBat();this.nytBat();this.nytBat();this.del();
  },
  i(x,y){return y*robotN+x},
  xy(x,y){return[robotX+(x+.5)*robotF,robotY+(y+.5)*robotF]},
  // huller og rullebånd, punktsymmetrisk og altid med vej mellem robotterne
  kort(){
    const N=robotN,M=robotM;for(let t=0;t<200;t++){
      const F=new Array(N*M).fill(0),luk=i=>{const x=i%N,y=i/N|0;return x>=3&&x<=8&&(y===7||y===6&&x>3&&x<8)||(x>=3&&x<=8&&(y===0||y===1&&x>3&&x<8))},par=(i,v,w)=>{F[i]=v;F[N*M-1-i]=w};
      for(let k=0;k<2;k++){const lod=Math.random()<.35,l=3+(Math.random()*3|0),x=Math.random()*(lod?N:N-l+1)|0,y=lod?1:2+(Math.random()*2|0),d=lod?(Math.random()<.5?1:3):(Math.random()<.5?0:2);for(let q=0;q<l;q++){const u=x+(lod?0:q),v=y+(lod?q:0),i=this.i(u,v);if(v>=M||luk(i)||F[i]||F[N*M-1-i])continue;par(i,10+d,10+(d+2)%4)}}
      let h=0;for(let q=0;q<60&&h<5;q++){const i=Math.random()*N*4|0;if(luk(i)||F[i]===1||F[N*M-1-i]===1||h>2&&F[i])continue;par(i,1,1);h++}
      if(h<5)continue;const set=new Set([this.i(5,7)]),k=[this.i(5,7)];while(k.length){const i=k.pop(),x=i%N,y=i/N|0;for(const [a,b] of robotD){const u=x+a,v=y+b,j=this.i(u,v);if(u<0||v<0||u>=N||v>=M||F[j]===1||set.has(j))continue;set.add(j);k.push(j)}}
      if(set.size===N*M-10){this.F=F;return}
    }
    this.F=new Array(N*M).fill(0);for(const i of [26,33,39,44,37])this.F[i]=this.F[N*M-1-i]=1;
  },
  hul(x,y){return this.F[this.i(x,y)]===1},
  nytBat(){for(let t=0;t<200;t++){const x=Math.random()*robotN|0,y=Math.random()*robotM|0,a=Math.abs(x-this.R[0].x)+Math.abs(y-this.R[0].y),b=Math.abs(x-this.R[1].x)+Math.abs(y-this.R[1].y);if(this.F[this.i(x,y)]||this.bat.some(q=>q.x===x&&q.y===y)||Math.min(a,b)<2||t<150&&Math.abs(a-b)>2)continue;this.bat.push({x,y,t:0});return}},
  del(){
    this.runde++;this.ph='vaelg';this.t=0;this.ur=-1;this.klar=[false,false];this.trin=-1;const B=[];for(const k in ROBOTKORT)for(let i=0;i<ROBOTKORT[k].a;i++)B.push(k);
    // begge får mindst to kort, der flytter, og to, der drejer
    this.H=[0,1].map(()=>{for(;;){const h=shuffle(B.slice()).slice(0,8);if(h.filter(k=>k[0]==='f').length>1&&h.filter(k=>'vhu'.includes(k)).length>1)return h}});this.P=[[],[]];this.vt=[0,0];
  },
  hx(i){return 58+i*90.5},px(i){return 58+i*82},
  down(p){
    const s=sideOf(p.y),q=own(p,s);if(this.ph!=='vaelg'||q.y<745)return;const P=this.P[s];
    if(q.y<870){
      if(q.x>468&&q.x<562&&!this.klar[s]){this.lap[s]=!this.lap[s];beep(this.lap[s]?300:600,.08,'triangle',.2,this.lap[s]?200:800);return}
      if(q.x>572){if(P.length<5){this.vt[s]=T;beep(170,.12,'square',.08,120);return}this.klar[s]=!this.klar[s];beep(this.klar[s]?660:440,.1,'triangle',.2,this.klar[s]?990:330);if(this.klar[0]&&this.klar[1])this.koer();else if(this.klar[s]&&this.ur<0)this.ur=30;return}
      if(this.klar[s])return;const i=Math.round((q.x-58)/82);if(i>=0&&i<P.length&&i<5){P.splice(i,1);beep(420,.06,'triangle',.18,300)}return}
    if(this.klar[s])return;const i=Math.round((q.x-58)/90.5);if(i<0||i>7)return;const k=P.indexOf(i);if(k>=0){P.splice(k,1);beep(420,.06,'triangle',.18,300);return}if(P.length>4)return;P.push(i);beep(480+P.length*60,.06,'triangle',.2,620+P.length*60);
  },
  move(){},up(){},
  koer(){this.ur=-1;for(const s of [0,1]){const r=[];for(let i=0;i<8;i++)if(!this.P[s].includes(i))r.push(i);shuffle(r);while(this.P[s].length<5)this.P[s].push(r.pop());this.klar[s]=true}this.ph='koer';this.trin=-1;this.t=0;this.vent=.8;this.ko=[];fx.pop('Start!','Start!',110,.7);tune([392,523,659],.08,'square')},
  // ---- reglerne: hvert kort bliver til små delskridt, og begge robotter tager dem på samme tid ----
  // V[s]=[dx,dy] er, hvad robotten selv vil. Giver nye pladser og hændelser
  skridt(R,V){
    const ud=(x,y)=>x<0||y<0||x>=robotN||y>=robotM,N=R.map((r,s)=>r.ned||!V[s]?[r.x,r.y]:[r.x+V[s][0],r.y+V[s][1]]),H=[];
    for(const s of [0,1])if(ud(N[s][0],N[s][1])){N[s]=[R[s].x,R[s].y];H.push(['bump',s]);V[s]=null}
    if(R[0].ned||R[1].ned){for(const s of [0,1])if(!R[s].ned){R[s].x=N[s][0];R[s].y=N[s][1]}return H}
    const ens=(a,b)=>a[0]===b[0]&&a[1]===b[1],P=R.map(r=>[r.x,r.y]),flyt=s=>!!V[s];
    if(flyt(0)&&flyt(1)&&(ens(N[0],N[1])||ens(N[0],P[1])&&ens(N[1],P[0]))){H.push(['klonk',0]);return H}
    for(const s of [0,1])if(flyt(s)&&!flyt(1-s)&&ens(N[s],P[1-s])){const o=1-s,m=[P[o][0]+V[s][0],P[o][1]+V[s][1]];if(ud(m[0],m[1])){N[s]=P[s];H.push(['klonk',s])}else{N[o]=m;H.push(['skub',s])}}
    for(const s of [0,1]){R[s].x=N[s][0];R[s].y=N[s][1]}return H;
  },
  delskridt(k){return{f1:['f'],f2:['f','f'],f3:['f','f','f'],b1:['b'],v:['v'],h:['h'],u:['u'],hop:['hop'],skub:['skub'],mag:['mag']}[k]||[]},
  // udfører ét delskridt for begge; bruges også af testen
  del1(R,a){
    const H=[],V=[null,null];for(const s of [0,1]){const r=R[s];if(r.ned||!a[s])continue;const D=robotD[r.d];if(a[s]==='v')r.d=(r.d+3)%4;if(a[s]==='h')r.d=(r.d+1)%4;if(a[s]==='u')r.d=(r.d+2)%4;if(a[s]==='f')V[s]=D;if(a[s]==='b')V[s]=[-D[0],-D[1]]}
    // boksehandske og magnet virker på den anden, hvis han står i en lige linje foran
    const kast=[null,null];for(const s of [0,1]){if(a[s]!=='skub'&&a[s]!=='mag')continue;const r=R[s],o=R[1-s];if(r.ned)continue;H.push([a[s],s]);if(o.ned)continue;const D=robotD[r.d],dx=o.x-r.x,dy=o.y-r.y,l=dx*D[0]+dy*D[1];if(l<1||dx*D[1]-dy*D[0]!==0)continue;if(a[s]==='skub'&&l<=2)kast[1-s]=[D,2];if(a[s]==='mag'&&l>1&&l<=6)kast[1-s]=[[-D[0],-D[1]],Math.min(2,l-1)]}
    for(const s of [0,1])if(a[s]==='hop'&&!R[s].ned){const r=R[s],D=robotD[r.d],o=R[1-s];let l=2;for(;l>0;l--){const x=r.x+D[0]*l,y=r.y+D[1]*l;if(x<0||y<0||x>=robotN||y>=robotM||!o.ned&&o.x===x&&o.y===y)continue;r.x=x;r.y=y;break}H.push(['hop',s])}
    H.push(...this.skridt(R,V));H.push(...this.fald(R));
    for(const s of [0,1])if(kast[s])for(let i=0;i<kast[s][1];i++){if(R[s].ned)break;const W0=[null,null];W0[s]=kast[s][0];H.push(...this.skridt(R,W0),...this.fald(R))}
    return H;
  },
  fald(R){const H=[];for(const s of [0,1])if(!R[s].ned&&this.hul(R[s].x,R[s].y)){R[s].ned=true;H.push(['fald',s])}return H},
  baand(R){const V=[0,1].map(s=>{const f=R[s].ned?0:this.F[this.i(R[s].x,R[s].y)];return f>9?robotD[f-10]:null});if(!V[0]&&!V[1])return[];return this.skridt(R,V).concat(this.fald(R),[['baand',0]])},
  haendelser(H){
    for(const [k,s] of H){const r=this.R[s],[x,y]=this.xy(r.x,r.y);
      if(k==='klonk'||k==='bump'){fx.burst(x,y,8,['#fff',SUN],260,8);beep(190,.12,'square',.13,90);if(k==='klonk')fx.shake=7}
      if(k==='skub'&&H.some(h=>h[0]==='skub')&&this.akt&&this.akt[s]==='skub'){this.slag=[s,T];beep(140,.16,'square',.16,60);fx.shake=9}else if(k==='skub'){beep(230,.1,'square',.1,150)}
      if(k==='mag'){this.magn=[s,T];beep(300,.4,'sawtooth',.09,620)}if(k==='hop')beep(400,.25,'triangle',.2,900);
      if(k==='fald'){this.vis[s].fald=0;score[1-s]+=2;this.punch[1-s]=0;this.mood[1-s]='jubel';beep(800,.8,'sine',.2,90);fx.pop(s?'+2 point!':'Ned i hullet!',s?'Ned i hullet!':'+2 point!',70,1.2)}}
  },
  tjekBat(){for(const b of this.bat.slice())for(const s of [0,1]){const r=this.R[s];if(r.ned||r.x!==b.x||r.y!==b.y)continue;this.bat=this.bat.filter(q=>q!==b);score[s]++;this.punch[s]=0;this.mood[s]='jubel';const [x,y]=this.xy(b.x,b.y);fx.ring(x,y,'#7ee04b',80,12);fx.burst(x,y,16,['#7ee04b','#fff',SUN],380,10);tune([659,880,1174],.07);this.nytBat()}},
  update(dt){
    this.t+=dt;for(const b of this.bat)b.t+=dt;
    if(this.ph==='vaelg'){if(this.ur>0){const a=Math.ceil(this.ur);this.ur-=dt;const b=Math.ceil(this.ur);if(a!==b&&b<6&&b>0)beep(880,.06,'square',.07);if(this.ur<=0)this.koer()}return}
    this.vent-=dt;if(this.vent>0)return;
    // skak med point: nogen kan have vundet efter forrige delskridt
    const maal=()=>{const m=Math.max(score[0],score[1]);if(m<6||score[0]===score[1])return false;const s=score[0]>score[1]?0:1,[x,y]=this.xy(this.R[s].x,this.R[s].y);fx.confetti(x,y,50,s?Math.PI/2:-Math.PI/2,1000);tune([523,659,784,1047],.1);finish(s);return true};
    if(maal())return;
    if(this.ko.length){const a=this.ko.shift();this.mood=['glad','glad'];if(a==='baand'){const H=this.baand(this.R);this.akt=null;this.haendelser(H);this.vent=H.length?.38:.02}else{this.akt=a;const H=this.del1(this.R,a);this.haendelser(H);this.vent=H.some(h=>h[0]==='fald')?1:H.some(h=>h[0]==='skub'||h[0]==='mag')?.62:a.some(q=>q==='hop')?.5:.36}this.tjekBat();return}
    this.trin++;if(this.trin>4){this.akt=null;let ned=false;for(const s of [0,1])if(this.R[s].ned){ned=true;this.igen(s)}this.vent=.3;this.del();return}
    const A=[0,1].map(s=>this.R[s].ned?[]:this.delskridt(this.H[s][this.P[s][this.trin]])),n=Math.max(A[0].length,A[1].length);for(let i=0;i<n;i++)this.ko.push([A[0][i]||null,A[1][i]||null]);this.ko.push('baand');this.vent=.42;beep(520,.05,'triangle',.14,660);
  },
  igen(s){const r=this.R[s],o=this.R[1-s],st=this.start[s];let x=st[0];for(const q of [0,1,-1,2,-2]){if(o.x!==st[0]+q||o.y!==st[1]){x=st[0]+q;break}}r.x=x;r.y=st[1];r.d=st[2];r.ned=false;const v=this.vis[s];v.x=x;v.y=r.y;v.a=r.d*Math.PI/2;v.fald=undefined;v.z=1;v.ny=T;const [u,w]=this.xy(x,r.y);fx.ring(u,w,COL[s],80,10)},
  tick(dt){
    const e=1-Math.exp(-13*dt);for(const s of [0,1]){this.punch[s]+=dt;const r=this.R[s],v=this.vis[s];const l=Math.hypot(r.x-v.x,r.y-v.y);v.x=lerp(v.x,r.x,e);v.y=lerp(v.y,r.y,e);v.fart=l;v.a+=(((r.d*Math.PI/2-v.a)%TAU+TAU*1.5)%TAU-Math.PI)*e;v.h=this.akt&&this.akt[s]==='hop'?Math.min(1,l)*34*Math.min(1,(2.2-Math.min(2.2,l))*1.4):0;if(v.fald!==undefined)v.fald+=dt}
  },
  // robotten set ovenfra; a er retningen
  bot(x,y,a,s,o={}){
    const z=o.z||1;c.save();c.translate(x,y);if(o.h)oval(5,14,22*z,16*z,'rgba(15,22,35,.3)');c.translate(0,-(o.h||0));c.save();if(!o.h){c.translate(4*z,7*z);c.rotate(a);c.fillStyle='rgba(15,22,35,.35)';rr(-23*z,-22*z,46*z,44*z,10*z);c.fill()}c.restore();
    c.rotate(a);c.scale(z,z);for(const k of [-1,1]){c.fillStyle='#161d28';rr(-22,k*17-6,44,12,5);c.fill();c.strokeStyle='#4a586c';c.lineWidth=4;c.setLineDash([4,5]);c.lineDashOffset=o.roll||0;c.beginPath();c.moveTo(-19,k*17);c.lineTo(19,k*17);c.stroke();c.setLineDash([])}
    if(o.slag){const l=o.slag*66;c.strokeStyle='#c3cad6';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(12,0);c.lineTo(18+l,0);c.stroke();disc(26+l,2,14,'#8f1c44');disc(26+l,0,14,'#ff4d7a');disc(20+l,-9,6,'#ff4d7a');oval(29+l,-5,5,3,'rgba(255,255,255,.6)')}
    c.fillStyle=DARK[s];rr(-19,-15,38,33,9);c.fill();c.fillStyle=COL[s];rr(-19,-18,38,33,9);c.fill();c.fillStyle='#ffe27a';rr(14,-12,7,7,3);c.fill();rr(14,3,7,7,3);c.fill();for(const q of [[-14,-13],[-14,10]])disc(q[0],q[1],2,LITE[s]);
    c.fillStyle=SUN;c.beginPath();c.moveTo(33,-1);c.lineTo(23,-8);c.lineTo(23,6);c.fill();c.restore();
    c.save();c.translate(x,y-(o.h||0));c.scale(z,z);disc(0,0,14.5,'rgba(255,255,255,.85)');c.restore();blob(x,y-(o.h||0),12.5*z,s,{noShadow:true,rot:o.rot,mood:o.mood,look:[Math.cos(a)*60,Math.sin(a)*60]});
  },
  ikon(k,x,y,s,col){
    c.save();c.translate(x,y);c.strokeStyle=c.fillStyle=col;c.lineWidth=7;c.lineCap=c.lineJoin='round';
    const op=(dy,h)=>{c.beginPath();c.moveTo(0,dy+h);c.lineTo(0,dy);c.moveTo(-10,dy+10);c.lineTo(0,dy);c.lineTo(10,dy+10);c.stroke()};
    if(k==='f1')op(-10,22);if(k==='f2'){c.lineWidth=6.5;for(const q of [-14,0]){c.beginPath();c.moveTo(-11,q+11);c.lineTo(0,q);c.lineTo(11,q+11);c.stroke()}c.beginPath();c.moveTo(0,0);c.lineTo(0,18);c.stroke()}
    if(k==='f3'){c.lineWidth=6;for(const q of [-19,-8,3]){c.beginPath();c.moveTo(-11,q+11);c.lineTo(0,q);c.lineTo(11,q+11);c.stroke()}c.beginPath();c.moveTo(0,3);c.lineTo(0,20);c.stroke()}
    if(k==='b1'){c.rotate(Math.PI);op(-10,22)}
    if(k==='v'||k==='h'){c.scale(k==='v'?-1:1,1);c.beginPath();c.moveTo(-9,17);c.lineTo(-9,2);c.quadraticCurveTo(-9,-8,1,-8);c.lineTo(14,-8);c.moveTo(6,-17);c.lineTo(15,-8);c.lineTo(6,1);c.stroke()}
    if(k==='u'){c.beginPath();c.moveTo(-11,17);c.lineTo(-11,-4);c.arc(0,-4,11,Math.PI,0);c.lineTo(11,12);c.moveTo(3,5);c.lineTo(11,14);c.lineTo(19,5);c.stroke()}
    if(k==='hop'){c.lineWidth=5.5;c.setLineDash([1,9]);c.beginPath();c.moveTo(-14,15);c.quadraticCurveTo(-2,-34,13,4);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(4,0);c.lineTo(14,9);c.lineTo(20,-4);c.stroke()}
    if(k==='skub'){c.rotate(-Math.PI/2);c.strokeStyle='#8a93a3';c.beginPath();c.moveTo(-18,0);c.lineTo(0,0);c.stroke();disc(8,1.5,12,'#8f1c44');disc(8,0,12,'#ff4d7a');disc(2,-9,5.5,'#ff4d7a');oval(11,-4,4,2.6,'rgba(255,255,255,.6)')}
    if(k==='mag'){c.lineCap='butt';c.lineWidth=11;c.strokeStyle='#f0402e';c.beginPath();c.moveTo(-11,-6);c.lineTo(-11,3);c.arc(0,3,11,Math.PI,0,true);c.lineTo(11,-6);c.stroke();c.strokeStyle='#d5dbe5';c.beginPath();c.moveTo(-11,-16);c.lineTo(-11,-6);c.moveTo(11,-16);c.lineTo(11,-6);c.stroke()}
    c.restore();
  },
  kortTegn(k,x,y,w,h,o={}){
    c.fillStyle='rgba(10,18,30,.35)';rr(x-w/2,y-h/2+5,w,h,13);c.fill();
    if(o.bag){c.fillStyle='#fff';rr(x-w/2,y-h/2,w,h,13);c.fill();c.fillStyle=COL[o.s];rr(x-w/2+5,y-h/2+5,w-10,h-10,9);c.fill();c.save();c.translate(x,y);c.rotate(Math.sin(T*1.5+x)*.12);c.fillStyle=LITE[o.s];for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8);c.fillRect(-4,-21,8,12);c.restore()}disc(0,0,16,LITE[o.s]);disc(0,0,7,COL[o.s]);c.restore();return}
    const dr='vhu'.includes(k),sp=k==='skub'||k==='mag'||k==='hop';c.fillStyle=o.on?SUN:'#fffdf2';rr(x-w/2,y-h/2,w,h,13);c.fill();c.fillStyle=dr?'#3aa0e8':sp?'#b56bff':'#22a957';rr(x-w/2+5,y+h/2-26,w-10,21,8);c.fill();
    this.ikon(k,x,y-11,0,dr?'#1766a5':sp?'#6a24ad':'#12753a');const K1=ROBOTKORT[k];text(K1.k||K1.n,x,y+h/2-15,w>78?17:15.5,'#fff');
  },
  gulv(){
    c.fillStyle='#39465c';c.fillRect(0,0,W,H);c.fillStyle='#2c384d';for(let i=-4;i<20;i++){c.beginPath();c.moveTo(i*60,250);c.lineTo(i*60+24,250);c.lineTo(i*60-16+24,232);c.lineTo(i*60-16,232);c.fill()}
    c.fillStyle='#1b2433';rr(5,252,740,506,14);c.fill();c.fillStyle=SUN;rr(5,246,740,502,14);c.fill();c.save();rr(5,246,740,502,14);c.clip();c.fillStyle='#2b2b2b';for(let i=-10;i<26;i++){c.beginPath();c.moveTo(i*36,246);c.lineTo(i*36+18,246);c.lineTo(i*36+18+502,748);c.lineTo(i*36+502,748);c.fill()}c.restore();
    c.fillStyle='#8593aa';c.fillRect(robotX,robotY-6,720,480+4);
    for(let y=0;y<robotM;y++)for(let x=0;x<robotN;x++){const X=robotX+x*robotF,Y=robotY+y*robotF,f=this.F[this.i(x,y)];c.fillStyle=(x+y)%2?'#b9c4d6':'#aab6ca';c.fillRect(X,Y,60,60);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(X,Y,60,2);c.fillRect(X,Y,2,60);if(!f)for(const q of [[7,7],[53,7],[7,53],[53,53]])disc(X+q[0],Y+q[1],2,'#8593aa')}
    // huller, der hænger sammen, tegnes som ét
    const hul=(m,col,dy)=>{c.fillStyle=col;for(let y=0;y<robotM;y++)for(let x=0;x<robotN;x++)if(this.hul(x,y)){const X=robotX+x*60,Y=robotY+y*60+dy;rr(X+m,Y+m,60-2*m,60-2*m,14-m*.6);c.fill();if(x<robotN-1&&this.hul(x+1,y))c.fillRect(X+30,Y+m,60,60-2*m);if(y<robotM-1&&this.hul(x,y+1))c.fillRect(X+m,Y+30,60-2*m,60)}};
    hul(1,'#ffb52e',0);hul(5,'#5d3b00',0);hul(7,'#141a26',3);hul(16,'#0a0e16',5);
    for(let y=0;y<robotM;y++)for(let x=0;x<robotN;x++){const f=this.F[this.i(x,y)];if(f<10)continue;const [X,Y]=this.xy(x,y);c.save();c.translate(X,Y);c.rotate((f-10)*Math.PI/2);c.fillStyle='#3a4558';c.fillRect(-30,-25,60,50);c.fillStyle='#c98b00';c.fillRect(-30,-28,60,5);c.fillRect(-30,23,60,5);c.restore()}
    for(const s of [0,1]){const [X,Y]=this.xy(this.start[s][0],this.start[s][1]);c.strokeStyle=COL[s];c.lineWidth=5;c.globalAlpha=.8;rr(X-25,Y-25,50,50,12);c.stroke();c.globalAlpha=1}
    both(s=>{c.fillStyle=DARK[s];rr(-30,758,W+60,300,24);c.fill();c.fillStyle=COL[s];rr(-30,764,W+60,300,24);c.fill()});
  },
  batteri(x,y,t,z=1){const h=Math.sin(T*3+x)*3;c.save();c.translate(x,y);z*=elastic(t/.6);c.scale(z,z);oval(2,17,14,6,'rgba(15,22,35,.3)');c.translate(0,h-3);c.fillStyle='#d5dbe5';rr(-6,-22,12,8,3);c.fill();c.fillStyle='#1c7a35';rr(-12,-16,24,33,6);c.fill();c.fillStyle='#4fd35f';rr(-12,-18,24,32,6);c.fill();c.fillStyle='#c4ffb8';rr(-9,-15,5,25,2.5);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(4,-14);c.lineTo(-5,0);c.lineTo(0,0);c.lineTo(-2,11);c.lineTo(7,-4);c.lineTo(2,-4);c.fill();c.restore()},
  draw(){
    bg('robot'+this.nr,()=>this.gulv());
    // båndene ruller
    c.strokeStyle='#ffd21f';c.lineWidth=5;c.lineCap=c.lineJoin='round';for(let i=0;i<this.F.length;i++){const f=this.F[i];if(f<10)continue;const [X,Y]=this.xy(i%robotN,i/robotN|0);c.save();c.translate(X,Y);c.rotate((f-10)*Math.PI/2);c.beginPath();c.rect(-30,-22,60,44);c.clip();const o=RM?0:T*22%30;c.beginPath();for(let q=-2;q<2;q++){const u=q*30+o+6;c.moveTo(u,-10);c.lineTo(u+10,0);c.lineTo(u,10)}c.stroke();c.restore()}
    for(const b of this.bat){const [x,y]=this.xy(b.x,b.y);this.batteri(x,y,b.t)}
    if(this.magn&&T-this.magn[1]<.5){const s=this.magn[0],[x,y]=this.xy(this.vis[s].x,this.vis[s].y),a=this.vis[s].a;c.strokeStyle='#b56bff';c.lineWidth=5;for(let i=0;i<5;i++){const u=60+((i*60-T*260)%300+300)%300;c.globalAlpha=.8*(1-u/380);c.beginPath();c.arc(x+Math.cos(a)*u,y+Math.sin(a)*u,18,a+Math.PI-1,a+Math.PI+1);c.stroke()}c.globalAlpha=1}
    const L=[0,1].sort((a,b)=>this.vis[a].h-this.vis[b].h);for(const s of L){const v=this.vis[s],[x,y]=this.xy(v.x,v.y);let z=v.ny&&T-v.ny<.6?elastic((T-v.ny)/.6):1,a=v.a;if(v.fald!==undefined){const k=clamp((v.fald-.15)/.7,0,1);z=1-k;a+=k*7;if(k>=1)continue}
      const sl=this.slag&&this.slag[0]===s?clamp(1-(T-this.slag[1])/.45,0,1):0;this.bot(x,y,a,s,{z:z*1.02,h:v.h,roll:(v.x+v.y)*30,slag:sl>0?Math.sin(sl*Math.PI):0,mood:v.fald!==undefined?'bange':this.mood[s]})}
    if(this.ph==='vaelg')for(const s of [0,1])if(!this.klar[s]&&!this.lap[s])this.spaa(s);
    both(s=>this.haand(s));
  },
  // når kortene ligger åbent, vises den vej, robotten kører, hvis ingen er i vejen
  spaa(s){const r=Object.assign({},this.R[s]),R=[r,{x:-9,y:-9,d:0,ned:true}];if(s)R.reverse();const P=[[r.x,r.y]];for(const i of this.P[s]){for(const a of this.delskridt(this.H[s][i])){const A=[null,null];A[s]=a==='skub'||a==='mag'?null:a;this.del1(R,A);P.push([r.x,r.y])}this.baand(R);P.push([r.x,r.y])}c.strokeStyle=COL[s];c.lineWidth=7;c.lineCap=c.lineJoin='round';c.globalAlpha=.6;c.setLineDash([2,13]);c.beginPath();P.forEach((p,i)=>{const [x,y]=this.xy(p[0],p[1]);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();c.setLineDash([]);const [x,y]=this.xy(r.x,r.y);if(P.length>1){c.globalAlpha=.5;this.bot(x,y,r.d*Math.PI/2,s,{z:.8})}c.globalAlpha=1},
  haand(s){
    const P=this.P[s],H=this.H[s],v=this.ph==='vaelg',k=this.klar[s]&&v,ryst=T-this.vt[s]<.35?Math.sin(T*60)*6:0;
    for(let i=0;i<5;i++){const x=this.px(i)+(v&&i>=P.length?ryst:0),akt=!v&&this.trin===i;c.fillStyle=DARK[s];rr(x-38,776,76,90,14);c.fill();if(i>=P.length){text(i+1,x,822,34,'rgba(255,255,255,.45)');continue}
      if(v)this.kortTegn(H[P[i]],x,820,74,88,{bag:this.lap[s]||k,s});else if(i<=this.trin){const y=akt?812:820;if(!akt)c.globalAlpha=.45;this.kortTegn(H[P[i]],x,y,akt?80:74,akt?95:88,{on:akt});c.globalAlpha=1}else this.kortTegn('',x,820,74,88,{bag:true,s})}
    const z=wob(this.punch[s]);
    if(v){
      if(!k){c.fillStyle=DARK[s];rr(472,786,86,72,18);c.fill();c.fillStyle='#fff';rr(472,780,86,72,18);c.fill();c.strokeStyle=INK;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(490,806);c.quadraticCurveTo(515,784,540,806);c.quadraticCurveTo(515,828,490,806);c.stroke();disc(515,806,7,INK);if(this.lap[s]){c.beginPath();c.moveTo(495,824);c.lineTo(535,788);c.stroke()}text(this.lap[s]?'Vis vej':'Skjul',515,839,16,INK)}
      const on=P.length>4;c.fillStyle=DARK[s];rr(574,786,160,72,24);c.fill();c.fillStyle=k?LITE[s]:on?SUN:'#c4cdd2';rr(574,780,160,72,24);c.fill();text(k?'Ret':'Klar!',654,this.ur>0?806:817,32,on?INK:'#6d7b80');if(this.ur>0)text(Math.ceil(this.ur)+' sek.',654,834,20,INK);
      for(let i=0;i<8;i++){const x=this.hx(i),n=P.indexOf(i);if(n>=0){c.fillStyle=DARK[s];rr(x-41,884,82,104,14);c.fill();if(!this.lap[s])text(n+1,x,937,36,'rgba(255,255,255,.4)');continue}this.kortTegn(H[i],x,934+(k?0:0),82,102,{s})}
      if(k||this.t<.25){// rullegardinet
        const q=k?1:1-this.t/.25;c.save();c.beginPath();c.rect(0,874,W,126);c.clip();const y=874-126*(1-q);c.fillStyle='#8a93a3';c.fillRect(0,y,W,126);for(let i=0;i<6;i++){c.fillStyle=i%2?'#a9b2c1':'#b9c2d0';c.fillRect(0,y+i*21,W,18)}c.fillStyle='#5c6675';c.fillRect(0,y+118,W,8);text('Kortene er skjult. Venter på den anden …',375,y+62,28,INK);c.restore()}
      c.save();c.translate(0,0);c.restore();
    }else{
      text('Nu kører robotterne!',215,934,30,'#fff');const r=this.R[s];text(r.ned?'Av! Din robot er tilbage næste runde.':'Kort '+clamp(this.trin+1,1,5)+' af 5',215,966,21,'rgba(255,255,255,.85)');
      blob(520,934,34,s,{rot:0,noShadow:true,mood:r.ned?'svimmel':this.mood[s]});
    }
    // point ligger på gulvkanten lige over kortene
    if(!v){c.save();c.translate(650,900);c.scale(z,z);label(score[s],0,0,96,'#fff',DARK[s]);c.restore();text('af 6',650,968,20,'#fff')}else{c.fillStyle=DARK[s];rr(640,722,96,46,18);c.fill();c.save();c.translate(674,746);c.scale(z,z);text(score[s],0,0,34,'#fff');c.restore();text('/ 6',710,748,19,'rgba(255,255,255,.8)')}
  },
  scene(){
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#b9c4d6':'#aab6ca';c.fillRect(-120+i*60,-96+j*56,60,56)}c.fillStyle='#ffb52e';rr(62,-38,56,54,13);c.fill();c.fillStyle='#141a26';rr(67,-33,46,44,10);c.fill();c.fillStyle='#0a0e16';rr(75,-22,32,30,8);c.fill();
    const u=T%3.4,p=smooth((u-.5)/.4),f=smooth((u-1.2)/.45),g=clamp((u-1.8)/.6,0,1),sl=u>1.1&&u<1.75?Math.sin((u-1.1)/.65*Math.PI):0;
    this.batteri(-90,42,9,1);this.bot(lerp(-86,-42,p),-10,0,0,{z:1.25,rot:0,slag:sl*.6,mood:g>0?'jubel':'glad'});const z=1.25*(1-g);if(z>.02)this.bot(lerp(28,90,f),-10,Math.PI+g*7,1,{z,rot:g*7,mood:f>0?'bange':'glad'});
  }
};
