// ---------- Tårnkrig ----------
// Hver spiller har sin egen bane i sin egen halvdel. Alt regnes i spillerens egne koordinater (y 500-1000) og vendes ved tegning.
const taarnX=15,taarnY=508,taarnB=60,taarnV=56;
const TAARNBANER=[
  [[1,-1],[1,1],[10,1],[10,3],[1,3],[1,5],[9,5]],
  [[1,-1],[1,4],[4,4],[4,1],[7,1],[7,4],[10,4],[10,1]],
  [[5,-1],[5,1],[1,1],[1,4],[10,4],[10,1],[7,1],[7,2]],
  [[10,-1],[10,2],[7,2],[7,0],[3,0],[3,2],[1,2],[1,4],[8,4]]];
// pris, rækkevidde, tid mellem skud, skade
const TAARNE=[
  {n:'Pil',pris:50,r:125,t:.55,s:9,f:['#ffe27a','#c98b00']},
  {n:'Kanon',pris:90,r:115,t:1.5,s:22,f:['#596b7d','#26323f'],bred:48},
  {n:'Is',pris:70,r:105,t:.9,s:5,f:['#bff1ff','#3fa3cf']},
  {n:'Lyn',pris:130,r:140,t:1.25,s:19,f:['#d9a6ff','#7a2fc4']}];
// pris, liv, fart, ekstra indtægt, skade på borgen
const TAARNDYR=[
  {n:'Klat',pris:15,hp:30,v:52,ind:1,sk:1,r:12},
  {n:'Mus',pris:30,hp:26,v:105,ind:2,sk:1,r:11},
  {n:'Trold',pris:70,hp:170,v:36,ind:5,sk:2,r:18},
  {n:'Drage',pris:110,hp:125,v:50,ind:7,sk:3,r:16,flyv:true}];
const tkrig={name:'Tårnkrig',rule:'Byg tårne ved stien, og send monstre over til den anden. Hvert monster giver dig mere guld i lønning! Tryk på et tårn for at gøre det stærkere. Den, hvis borg først løber tør for hjerter, taber.',goal:0,tile:['#3f9c3b','#1d5a24','#fff'],
  init(){
    this.nr=(this.nr||0)+1;let m;do m=Math.random()*TAARNBANER.length|0;while(m===this.m);this.m=m;
    const P=TAARNBANER[m].map(q=>this.midt(q[0],q[1]));this.P=P;this.L=[0];for(let i=1;i<P.length;i++)this.L.push(this.L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));this.len=this.L[this.L.length-1];
    this.sti=new Set();const W0=TAARNBANER[m];for(let i=1;i<W0.length;i++){let [x,y]=W0[i-1];const [a,b]=W0[i];for(;;){this.sti.add(x+','+y);if(x===a&&y===b)break;x+=Math.sign(a-x);y+=Math.sign(b-y)}}
    this.S=[0,1].map(()=>({guld:140,ind:20,liv:20,T:[],D:[],Z:[],valg:-1,kig:null,ryst:9,nej:[],mood:0}));score=[20,20];
    this.tid=0;this.loen=10;this.bolge=1;this.fing={};this.trk=[{},{}];
  },
  midt(i,j){return[taarnX+(i+.5)*taarnB,taarnY+(j+.5)*taarnV]},
  // sted på stien efter d px; drager flyver lige mod borgen
  sted(d,flyv){
    const P=this.P,n=P.length-1;if(flyv){const a=P[0],b=P[n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.min(1,d/l);return[lerp(a[0],b[0],k),lerp(a[1],b[1],k),k>=1,(b[0]-a[0])/l,(b[1]-a[1])/l]}
    let i=1;while(i<n&&d>this.L[i])i++;const l=this.L[i]-this.L[i-1],k=Math.min(1,(d-this.L[i-1])/l),a=P[i-1],b=P[i];return[lerp(a[0],b[0],k),lerp(a[1],b[1],k),d>=this.len,(b[0]-a[0])/l,(b[1]-a[1])/l];
  },
  knapx(i){return 52+i*83+(i>3?56:0)-(i>3?0:4)},
  opPris(t){return Math.round(TAARNE[t.k].pris*(t.lv+1)*.75/5)*5},
  salg(t){return Math.round(t.brugt*.6/5)*5},
  // felt under et punkt i spillerens egne koordinater
  felt(q){const i=Math.floor((q.x-taarnX)/taarnB),j=Math.floor((q.y-taarnY)/taarnV);return i<0||i>11||j<0||j>5?null:[i,j]},
  fri(s,i,j){return!this.sti.has(i+','+j)&&!this.S[s].T.some(t=>t.i===i&&t.j===j)},
  menu(t){const x=clamp(t.x,120,630),y=t.y>640?t.y-72:t.y+72;return[{x:x-52,y,w:96,h:58},{x:x+52,y,w:96,h:58}]},
  down(p){
    const s=sideOf(p.y),q=own(p,s),S=this.S[s];
    if(q.y>872){for(let i=0;i<8;i++)if(Math.abs(q.x-this.knapx(i))<41){S.kig=null;this.trk[s][i]=T;if(i>3)return this.send(s,i-4);
        if(S.guld<TAARNE[i].pris){this.nej(s);return}S.valg=S.valg===i?-1:i;this.fing[p.id]={s,x:q.x,y:q.y,k:i,traek:false};beep(520,.05,'triangle',.15,640);return}return}
    if(S.kig){const [a,b]=this.menu(S.kig);if(hit(a,q))return this.opgrader(s,S.kig);if(hit(b,q))return this.saelg(s,S.kig)}
    const f=this.felt(q);if(!f){S.kig=null;return}
    const t=S.T.find(t=>t.i===f[0]&&t.j===f[1]);if(t){S.kig=S.kig===t?null:t;S.valg=-1;beep(600,.05,'triangle',.15,700);return}S.kig=null;
    if(S.valg>=0)this.byg(s,S.valg,f[0],f[1]);
  },
  move(p){const f=this.fing[p.id];if(!f)return;const q=own(p,f.s);f.x=q.x;f.y=q.y;if(q.y<862){f.traek=true;this.S[f.s].valg=f.k}},
  up(p,cancel){const f=this.fing[p.id];if(!f)return;delete this.fing[p.id];if(cancel||!f.traek)return;const g=this.felt({x:f.x,y:f.y-this.loeft});this.S[f.s].valg=-1;if(g)this.byg(f.s,f.k,g[0],g[1])},
  loeft:34,
  nej(s){this.S[s].ryst=0;beep(170,.12,'square',.08,120)},
  g(s,x,y){return s?[W-x,H-y]:[x,y]},
  byg(s,k,i,j){
    const S=this.S[s],K0=TAARNE[k];if(S.guld<K0.pris||!this.fri(s,i,j)){this.nej(s);return false}
    S.guld-=K0.pris;const [x,y]=this.midt(i,j);S.T.push({i,j,x,y,k,lv:0,cd:.3,a:-Math.PI/2,t:0,skud:9,brugt:K0.pris});S.T.sort((a,b)=>a.y-b.y);if(S.guld<K0.pris)S.valg=-1;
    const [u,v]=this.g(s,x,y);fx.burst(u,v+10*(s?-1:1),10,['#fff','#e6d3a3'],240,9);beep(300,.1,'triangle',.22,520);return true;
  },
  opgrader(s,t){const S=this.S[s],c0=this.opPris(t);if(t.lv>1)return;if(S.guld<c0)return this.nej(s);S.guld-=c0;t.brugt+=c0;t.lv++;t.t=0;S.kig=null;const [u,v]=this.g(s,t.x,t.y);fx.ring(u,v,SUN,70,10);fx.burst(u,v,10,[SUN,'#fff'],300,9);tune([523,784],.07)},
  saelg(s,t){const S=this.S[s];S.guld+=this.salg(t);S.T=S.T.filter(q=>q!==t);S.kig=null;const [u,v]=this.g(s,t.x,t.y);fx.burst(u,v,12,[SUN,'#d99a00'],260,8);beep(700,.12,'triangle',.18,300)},
  send(s,k){
    const S=this.S[s],M=TAARNDYR[k],O=this.S[1-s];if(S.guld<M.pris||O.D.length>=45){this.nej(s);return false}
    S.guld-=M.pris;S.ind+=M.ind;this.mon(1-s,k,-(O.sidst>this.tid-.35?rnd(14,34):0));O.sidst=this.tid;beep(240+k*60,.14,'triangle',.2,480);return true;
  },
  mon(til,k,d=0){const M=TAARNDYR[k],hp=M.hp*this.styrke();this.S[til].D.push({k,d,hp,max:hp,is:0,t:rnd(0,9),off:M.flyv?rnd(-12,12):rnd(-9,9),x:0,y:0,ramt:9})},
  styrke(){return Math.pow(1.13,this.tid/15)},
  dmg(s,d,n){if(d.hp<=0)return;d.hp-=n;d.ramt=0;if(d.hp<=0){const S=this.S[s],[u,v]=this.g(s,d.x,d.y);S.guld+=2+Math.round(TAARNDYR[d.k].pris*.1);fx.burst(u,v,7,[COL[1-s],LITE[1-s],SUN],260,8);beep(rnd(380,460),.07,'triangle',.12,180)}},
  update(dt){
    this.tid+=dt;this.loen-=dt;if(this.loen<=0){this.loen+=10;for(const s of [0,1]){this.S[s].guld+=this.S[s].ind;this.S[s].faa=0}beep(880,.08,'triangle',.16,1174);beep(1174,.12,'triangle',.14,1174,.08)}
    // vilde klatter til begge, så der altid sker noget
    if(this.tid>14*this.bolge){for(const s of [0,1])for(let i=0;i<Math.min(6,1+(this.bolge>>1));i++)this.mon(s,this.bolge%4===3?1:0,-i*26);this.bolge++}
    for(const s of [0,1]){
      const S=this.S[s];S.ryst+=dt;S.faa=(S.faa===undefined?9:S.faa)+dt;
      for(const d of S.D){
        const M=TAARNDYR[d.k];d.t+=dt;d.ramt+=dt;d.is-=dt;d.d+=M.v*(d.is>0?.5:1)*dt;const [x,y,inde,vx,vy]=this.sted(Math.max(0,d.d),M.flyv);d.x=x-vy*d.off;d.y=y+vx*d.off+(d.d<0?d.d:0);d.vx=vx;d.vy=vy;
        if(inde&&d.hp>0){d.hp=0;S.liv=Math.max(0,S.liv-M.sk);score[s]=S.liv;S.slag=0;const [u,v]=this.g(s,d.x,d.y);fx.shake=8+M.sk*4;fx.burst(u,v,16,['#ff5c7a','#fff',COL[s]],420,11);fx.ring(u,v,'#ff5c7a',90,12);beep(200,.25,'sawtooth',.18,70);
          if(S.liv<=0){fx.shake=26;fx.burst(u,v,40,[SUN,'#ff9a1f','#fff',COL[s]],700,16);const n=['Borgen faldt!','Du vandt!'];fx.pop(s?n[1]:n[0],s?n[0]:n[1],84,1.6);finish(1-s);return}}
      }
      S.D=S.D.filter(d=>d.hp>0);S.slag=(S.slag===undefined?9:S.slag)+dt;
      for(const t of S.T){
        const K0=TAARNE[t.k];t.t+=dt;t.skud+=dt;t.cd-=dt;const R=K0.r*(1+t.lv*.13),sk=K0.s*(1+t.lv*.95);let m=null,b=-1;
        for(const d of S.D){if(d.hp<=0||d.d<0)continue;const e=(d.x-t.x)*(d.x-t.x)+(d.y-t.y)*(d.y-t.y);if(e<R*R){const v=(TAARNDYR[d.k].flyv?d.d*2:d.d)-(t.k===2&&d.is>.4?9999:0);if(m===null||v>b){b=v;m=d}}}
        if(!m)continue;t.a=Math.atan2(m.y-t.y,m.x-t.x);if(t.cd>0)continue;t.cd=K0.t*(1-t.lv*.08);t.skud=0;
        if(t.k===3){let fra=t,n=2+t.lv;const ramt=[];let q=m;while(q&&n--){ramt.push(q);S.Z.push({k:3,x:fra.x,y:fra.y-(fra===t?20:0),m:q,mx:q.x,my:q.y,t:0,l:.16});this.dmg(s,q,sk);fra=q;q=S.D.find(d=>d.hp>0&&d.d>=0&&!ramt.includes(d)&&Math.hypot(d.x-fra.x,d.y-fra.y)<80)}beep(900,.06,'square',.05,300)}
        else{S.Z.push({k:t.k,x:t.x,y:t.y-18,x0:t.x,y0:t.y-18,m,mx:m.x,my:m.y,t:0,l:t.k===1?.34:t.k===2?.2:.15,sk,lv:t.lv});if(t.k===1)beep(150,.12,'triangle',.16,70);else beep(t.k?1200:760,.03,'triangle',.05,t.k?800:500)}
      }
      for(const z of S.Z){z.t+=dt;if(z.m.hp>0){z.mx=z.m.x;z.my=z.m.y}if(z.t<z.l||z.k===3)continue;
        if(z.k===1){const [u,v]=this.g(s,z.mx,z.my);fx.burst(u,v,7,['#ff9a1f',SUN,'#fff'],230,9);fx.ring(u,v,'#ff9a1f',50,8);const B=TAARNE[1].bred+z.lv*8;for(const d of S.D)if(d.d>=0&&Math.hypot(d.x-z.mx,d.y-z.my)<B)this.dmg(s,d,z.sk)}
        else{if(z.k===2){z.m.is=1.6+z.lv*.4}this.dmg(s,z.m,z.sk)}}
      S.Z=S.Z.filter(z=>z.t<z.l);S.D=S.D.filter(d=>d.hp>0);
    }
  },
  dyr(x,y,k,s,o={}){
    const M=TAARNDYR[k],r=M.r*(o.z||1),t=T*(k===1?14:6)+(o.t||0),h=M.flyv?18+Math.sin(t*.6)*3:Math.abs(Math.sin(t))*r*.22,A=o.is?'#8fdcff':o.hvid?'#fff':COL[s],B=o.is?'#3f8fc0':DARK[s];
    c.save();c.translate(x,y);oval(2,r*.75,r*.95,r*.4,'rgba(10,40,15,.28)');c.translate(0,-h);const vx=o.vx||0;c.lineCap='round';
    if(k===3){for(const q of [-1,1]){c.save();c.scale(q,1);c.rotate(Math.sin(t*1.4)*.35);c.fillStyle=B;c.beginPath();c.moveTo(r*.5,0);c.lineTo(r*2,-r*.95);c.quadraticCurveTo(r*1.9,0,r*1.6,r*.35);c.quadraticCurveTo(r*1.1,-r*.05,r*.6,r*.6);c.fill();c.restore()}}
    if(k===1){for(const q of [-1,1]){disc(q*r*.8,-r*.75,r*.55,B);disc(q*r*.8,-r*.75,r*.3,'#ffb9c8')}c.strokeStyle=B;c.lineWidth=3;c.beginPath();c.moveTo(-vx*r,r*.4);c.quadraticCurveTo(-vx*r*1.6-4,r*.9,-vx*r*2,r*.2+Math.sin(t)*4);c.stroke()}
    if(k===2||k===3){c.fillStyle='#fff3cf';for(const q of [-1,1]){c.beginPath();c.moveTo(q*r*.3,-r*.8);c.lineTo(q*r*.75,-r*1.45);c.lineTo(q*r*.8,-r*.55);c.fill()}}
    disc(0,r*.16,r,B);disc(0,0,r,A);oval(-r*.35,-r*.55,r*.26,r*.13,'rgba(255,255,255,.6)',-.6);
    if(k===2){oval(0,r*.4,r*.6,r*.34,LITE[s])}
    const e=r*.36;for(const q of [-1,1]){disc(q*e+vx*2,-r*.1,r*.27,'#fff');disc(q*e+vx*4,-r*.04,r*.14,'#10231a')}c.strokeStyle='#10231a';c.lineWidth=r*.12;c.beginPath();if(k===2){c.moveTo(-r*.3,r*.45);c.lineTo(r*.3,r*.45)}else c.arc(0,r*.2,r*.25,.3,Math.PI-.3);c.stroke();
    if(k===2){c.fillStyle='#fff';for(const q of [-1,1]){c.beginPath();c.moveTo(q*r*.3-3,r*.46);c.lineTo(q*r*.3+3,r*.46);c.lineTo(q*r*.3,r*.2);c.fill()}}
    c.restore();
  },
  figur(x,y,k,s,o={}){
    const lv=o.lv||0,z=(o.z||1)*(o.t===undefined?1:.6+.4*elastic(o.t/.6)),K0=TAARNE[k],r=o.skud===undefined?0:Math.exp(-o.skud*12);c.save();c.translate(x,y);c.scale(z,z);
    oval(5,16,27,13,'rgba(10,40,15,.3)');c.fillStyle='#7d8594';rr(-22,-4,44,24,9);c.fill();c.fillStyle='#c3cad6';rr(-22,-9,44,23,9);c.fill();c.fillStyle='#a5adbb';c.fillRect(-13,3,8,5);c.fillRect(3,-4,9,5);
    c.fillStyle=DARK[s];rr(-16,-17,32,18,7);c.fill();c.fillStyle=COL[s];rr(-16,-21,32,18,7);c.fill();for(let i=0;i<=lv;i++)star((i-lv/2)*11,8,5.6,SUN);
    const a=o.a===undefined?-Math.PI/2:o.a;
    if(k===0||k===1){c.save();c.translate(0,-18);c.rotate(a);if(k){c.fillStyle='#10181f';rr(-8-r*5,-9,34,20,8);c.fill();c.fillStyle='#596b7d';rr(-8-r*5,-11,34,19,8);c.fill();c.fillStyle='#8fa3b7';rr(-4-r*5,-8,24,5,2.5);c.fill();disc(-4,-1,10,'#38485a');disc(-5,-3,6,'#7187a0')}
      else{c.strokeStyle='#7a470c';c.lineCap='round';c.lineWidth=5;c.beginPath();c.arc(-2,0,16,-1.1,1.1);c.stroke();c.strokeStyle='#fff';c.lineWidth=1.8;c.beginPath();c.moveTo(5,-14);c.lineTo(-6+r*8,0);c.lineTo(5,14);c.stroke();c.strokeStyle='#c98b00';c.lineWidth=4;c.beginPath();c.moveTo(-8+r*8,0);c.lineTo(17+r*8,0);c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(24+r*8,0);c.lineTo(14+r*8,-6);c.lineTo(14+r*8,6);c.fill()}c.restore()}
    if(k===2){const h=Math.sin(T*2.4+x)*2;c.fillStyle='#3fa3cf';c.beginPath();c.moveTo(0,-47+h);c.lineTo(13,-28+h);c.lineTo(0,-12+h);c.lineTo(-13,-28+h);c.fill();c.fillStyle='#bff1ff';c.beginPath();c.moveTo(0,-47+h);c.lineTo(6,-28+h);c.lineTo(0,-12+h);c.lineTo(-13,-28+h);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(0,-47+h);c.lineTo(-3,-29+h);c.lineTo(-13,-28+h);c.fill()}
    if(k===3){c.strokeStyle='#5c6675';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,-18);c.lineTo(0,-32);c.stroke();c.strokeStyle='#e9a800';c.lineWidth=3;c.beginPath();c.moveTo(-7,-22);c.lineTo(7,-22);c.moveTo(-6,-28);c.lineTo(6,-28);c.stroke();disc(0,-38,10+r*4,'#7a2fc4');disc(0,-39,8.5+r*4,'#d9a6ff');disc(-3,-42,3,'#fff')}
    c.restore();
  },
  borg(x,y,s,liv,slag){
    const k=slag<.4?Math.sin(slag*60)*4*(1-slag/.4):0;c.save();c.translate(x+k,y);oval(4,20,42,16,'rgba(10,40,15,.3)');c.fillStyle='#8a93a3';rr(-32,-14,64,38,7);c.fill();c.fillStyle='#d5dbe5';rr(-32,-20,64,38,7);c.fill();c.fillStyle='#b4bccb';for(const q of [-1,1]){rr(q*30-12,-34,24,54,6);c.fill()}c.fillStyle='#d5dbe5';for(const q of [-1,1]){rr(q*30-12,-38,24,50,6);c.fill()}
    for(const q of [-1,1]){c.fillStyle=DARK[s];c.beginPath();c.moveTo(q*30-16,-34);c.lineTo(q*30,-60);c.lineTo(q*30+16,-34);c.fill();c.fillStyle=COL[s];c.beginPath();c.moveTo(q*30-16,-37);c.lineTo(q*30,-63);c.lineTo(q*30+16,-37);c.fill()}
    c.fillStyle='#6b3f0f';c.beginPath();c.moveTo(-10,18);c.lineTo(-10,2);c.arc(0,2,10,Math.PI,0);c.lineTo(10,18);c.fill();blob(0,-26,14,s,{rot:0,noShadow:true,mood:slag<.8?'bange':liv<6?'ked':'glad',sweat:liv<6});c.restore();
  },
  hjerte(x,y,r,col){c.fillStyle=col;c.beginPath();c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.8,y-r*1.2,x,y-r*.35);c.bezierCurveTo(x+r*.8,y-r*1.2,x+r*1.6,y-r*.2,x,y+r*.9);c.fill()},
  bagside(s){
    const [A,B]=s?['#79c94a','#6fbf42']:['#7fce4e','#74c346'];c.fillStyle=A;c.fillRect(0,500,W,370);for(let i=0;i<12;i++)for(let j=0;j<6;j++)if((i+j)%2){c.fillStyle=B;c.fillRect(taarnX+i*taarnB,taarnY+j*taarnV,taarnB,taarnV)}
    let q=7+this.m;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<22;i++){const x=20+r()*710,y=515+r()*325,f=this.felt({x,y});if(!f||this.sti.has(f+''))continue;if(i%3){c.strokeStyle='#4f9f2d';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(x-5,y-6);c.lineTo(x,y);c.lineTo(x+4,y-8);c.stroke()}else{for(let a=0;a<5;a++)disc(x+Math.cos(a*1.257)*4,y+Math.sin(a*1.257)*4,3,i%2?'#fff':'#ffb9dc');disc(x,y,2.6,SUN)}}
    c.lineCap=c.lineJoin='round';const vej=(dy,col,w,das)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(das||[]);c.beginPath();this.P.forEach((p,i)=>i?c.lineTo(p[0],p[1]+dy):c.moveTo(p[0],p[1]+dy));c.stroke();c.setLineDash([])};
    vej(6,'#4a8c2b',50);vej(2,'#b98a4a',48);vej(0,'#ecc98a',42);vej(0,'rgba(185,138,74,.35)',4,[2,16]);
    c.fillStyle=DARK[s];c.fillRect(0,850,W,160);c.fillStyle=COL[s];rr(-30,856,W+60,200,26);c.fill();
  },
  draw(){
    bg('taarn'+this.nr,()=>{both(s=>{c.save();c.beginPath();c.rect(0,500,W,500);c.clip();this.bagside(s);c.restore()});c.fillStyle='#0c6a38';c.fillRect(0,495,W,12);c.fillStyle='#ffd21f';c.fillRect(0,494,W,8);for(let i=0;i<19;i++){c.fillStyle='#e09a00';c.fillRect(i*42,494,21,8)}});
    both(s=>{
      const S=this.S[s],n=this.P.length-1,B=this.P[n],pr=this.P[0];
      // porten, monstrene kommer ind ad
      c.fillStyle='#2a1a3d';rr(pr[0]-27,496,54,20,9);c.fill();c.fillStyle=COL[1-s];rr(pr[0]-30,492,60,11,5);c.fill();
      let v=S.valg;const F=Object.keys(this.fing).map(i=>this.fing[i]).find(f=>f.s===s&&f.traek);
      if(v>=0){c.globalAlpha=.3+.12*Math.sin(T*6);c.fillStyle='#fff';c.beginPath();for(let i=0;i<12;i++)for(let j=0;j<6;j++)if(this.fri(s,i,j))c.rect(taarnX+i*taarnB+4,taarnY+j*taarnV+4,taarnB-8,taarnV-8);c.fill();c.globalAlpha=1}
      if(S.kig){const t=S.kig;c.globalAlpha=.28;disc(t.x,t.y,TAARNE[t.k].r*(1+t.lv*.13),'#fff');c.globalAlpha=1}
      const bor=()=>this.borg(B[0],B[1],s,S.liv,S.slag),L=S.T.map(t=>[t.y,()=>this.figur(t.x,t.y,t.k,s,t)]);let b0=false;const D=S.D.filter(d=>!TAARNDYR[d.k].flyv&&d.d>=0);for(const d of D)L.push([d.y,()=>this.dyr(d.x,d.y,d.k,1-s,{t:d.t,vx:d.vx,is:d.is>0,hvid:d.ramt<.06})]);L.push([B[1],bor]);L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
      for(const d of S.D)if(TAARNDYR[d.k].flyv&&d.d>=0)this.dyr(d.x,d.y,d.k,1-s,{t:d.t,vx:d.vx,is:d.is>0,hvid:d.ramt<.06});
      for(const d of S.D)if(d.hp<d.max&&d.d>=0){const M=TAARNDYR[d.k],y=d.y-M.r-(M.flyv?34:12);c.fillStyle='rgba(10,30,15,.6)';c.fillRect(d.x-15,y,30,6);c.fillStyle=d.hp/d.max>.4?'#7ee04b':'#ff5c5c';c.fillRect(d.x-14,y+1,28*d.hp/d.max,4)}
      for(const z of S.Z){const k=Math.min(1,z.t/z.l);
        if(z.k===3){for(const [w,col] of [[8,'#9b4be0'],[3,'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.globalAlpha=1-k*.7;c.beginPath();c.moveTo(z.x,z.y);for(let i=1;i<4;i++)c.lineTo(lerp(z.x,z.mx,i/4)+Math.sin(i*9+z.x)*9,lerp(z.y,z.my,i/4)+Math.cos(i*7+z.my)*9);c.lineTo(z.mx,z.my);c.stroke();c.globalAlpha=1}}
        else{const x=lerp(z.x0,z.mx,k),y=lerp(z.y0,z.my,k)-(z.k===1?Math.sin(k*Math.PI)*40:0);if(z.k===1){oval(x,lerp(z.y0,z.my,k)+8,7,4,'rgba(10,40,15,.3)');disc(x,y,8,'#26323f');disc(x-2,y-2,3,'#8fa3b7')}else if(z.k===2){star(x,y,10,'#3fa3cf',T*9);star(x,y,7,'#eafbff',T*9)}else{c.strokeStyle='#7a470c';c.lineWidth=4;const l=Math.hypot(z.mx-z.x0,z.my-z.y0)||1;c.beginPath();c.moveTo(x,y);c.lineTo(x-(z.mx-z.x0)/l*17,y-(z.my-z.y0)/l*17);c.stroke();disc(x,y,3.6,'#fff')}}}
      if(F){const g=this.felt({x:F.x,y:F.y-this.loeft});if(g){const [x,y]=this.midt(g[0],g[1]),ok=this.fri(s,g[0],g[1]);c.globalAlpha=.3;disc(x,y,TAARNE[F.k].r,ok?'#fff':'#ff3b3b');c.globalAlpha=.85;this.figur(x,y,F.k,s,{});c.globalAlpha=1}}
      if(S.kig){const t=S.kig,[a,b]=this.menu(t),c0=this.opPris(t),max=t.lv>1,raad=S.guld>=c0&&!max;a.t=b.t='';knap(a,raad?SUN:'#d6d9d2',raad?'#a87600':'#8d938a');text(max?'Højst':'Op',a.x,a.y-(max?0:11),23,INK);if(!max)this.pris(a.x,a.y+14,c0,19,INK);knap(b,'#fff','#8d938a');text('Sælg',b.x,b.y-11,23,INK);this.pris(b.x,b.y+14,this.salg(t),19,INK)}
      this.panel(s,S);
    });
  },
  pris(x,y,n,z,col){c.font='700 '+z+'px '+FONT;const w=c.measureText(n).width;disc(x-w/2-z*.18,y,z*.42,'#d99a00');disc(x-w/2-z*.18,y-1,z*.36,SUN);text(n,x+z*.42,y+1,z,col)},
  panel(s,S){
    const ry=S.ryst<.35?Math.sin(S.ryst*60)*7:0,ny=S.faa<.5?1+.35*Math.sin(S.faa/.5*Math.PI):1;
    c.save();c.translate(88+ry,873);c.scale(ny,ny);this.pris(0,0,Math.floor(S.guld),31,S.ryst<.35?'#ffe27a':'#fff');c.restore();
    // lønningen kommer hvert tiende sekund
    c.fillStyle=DARK[s];rr(172,863,190,21,10);c.fill();c.fillStyle='rgba(255,255,255,.32)';rr(172,863,Math.max(21,190*(1-this.loen/10)),21,10);c.fill();text('Løn +'+S.ind,267,874,18,'#fff');
    this.hjerte(660,873,12,'#7d0d25');this.hjerte(660,871,12,'#ff6b88');text(S.liv,700,874,31,'#fff');
    text('Send til den anden',520,874,18,'rgba(255,255,255,.9)');
    for(let i=0;i<8;i++){
      const x=this.knapx(i),A=i<4?TAARNE[i]:TAARNDYR[i-4],raad=S.guld>=A.pris,ned=T-(this.trk[s][i]||-9)<.12,y=893+(ned?5:0),on=S.valg===i;
      c.fillStyle=DARK[s];rr(x-39,900,78,92,18);c.fill();c.fillStyle=on?SUN:raad?'#fffdf2':'#c4cdd2';rr(x-39,y,78,90,18);c.fill();
      if(i<4)this.figur(x,y+43,i,s,{z:.82});else this.dyr(x,y+(i===7?46:36),i-4,s,{z:i===6?.95:i===7?.85:1.25});
      if(!raad){c.globalAlpha=.45;c.fillStyle='#c4cdd2';rr(x-39,y,78,68,18);c.fill();c.globalAlpha=1}
      this.pris(x,y+76,A.pris,20,raad?INK:'#5d6b66');
    }
  },
  scene(){
    c.lineCap='round';c.lineJoin='round';const vej=(dy,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-112,-40+dy);c.lineTo(20,-40+dy);c.lineTo(20,40+dy);c.lineTo(80,40+dy);c.stroke()};vej(5,44,'#1d5a24');vej(0,40,'#ecc98a');
    for(let i=0;i<3;i++){const d=(T*34+i*64)%200;let x=-112+d,y=-40;if(d>132){x=20;y=-40+d-132}if(d>190)continue;this.dyr(x,y,i===1?1:0,1,{t:i,z:1.1,vx:d>132?0:1})}
    const u=(T*1.6)%1;this.figur(-46,34,1,0,{z:1.55,a:-1,skud:u});this.figur(64,-34,2,0,{z:1.35});this.borg(84,48,0,20,9);if(u<.4){const k=u/.4;disc(lerp(-28,-8,k),lerp(4,-38,k)-Math.sin(k*3)*14,8,'#26323f')}
  }
};
