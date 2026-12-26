// ---------- Dybhavet ----------
// 20 baner. Den ene sejler ubåden, den anden styrer lygten og harpunen, og rollerne skifter for hver bane.
// Banerne laves ud fra et fast tal, så de er ens hver gang. En hule er 3 rum bred og N rum høj, hvert rum er 5x5 felter à 50.
// [navn, tip, N, perler, porte, klipper, hajer, miner, strøm, skygger, chef, mørke]
const dybBaner=[
  ['Lagunen','Sejl hen til perlen og så ned i den gule luge',4,1,0,0,0,0,0,0,0,.25],
  ['Koralporten','Skyd løse klipper i stykker med harpunen',4,2,0,2,0,0,0,0,0,.4],
  ['Hajens baghave','Harpunen klarer også hajer',4,2,0,1,2,0,0,0,0,.45],
  ['Lysblomsten','Lys på blomsten, til den springer ud. Så åbner porten',5,2,1,0,1,0,0,0,0,.55],
  ['Tangskoven','Find alle perlerne, før lugen åbner',5,3,1,1,2,0,0,0,0,.6],
  ['Minefeltet','Hold afstand til minerne, eller skyd dem',5,3,1,1,0,5,0,0,0,.6],
  ['Den stride strøm','Strømmen skubber. Giv den gas!',5,3,1,1,1,2,3,0,0,.65],
  ['Vragets hule','To porte og to blomster',6,3,2,1,2,2,1,0,0,.7],
  ['Hajernes dal','Hold ryggen fri',6,4,1,2,4,2,1,0,0,.7],
  ['Kæmpeblæksprutten','Lys på den, til øjnene åbner. Skyd så!',5,1,0,1,1,1,0,0,4,.7],
  ['Skyggedybet','Skygger tåler ikke lys. Harpunen hjælper ikke',5,2,1,0,0,0,0,3,0,.8],
  ['Den sorte kanal','Hold lyset på skyggerne',5,3,1,1,1,1,2,3,0,.82],
  ['Blomsterhaven','Tre porte',6,3,3,0,1,1,0,2,0,.82],
  ['Klippefaldet','Mange løse klipper',6,4,1,5,2,2,0,2,0,.84],
  ['Malstrømmen','Strøm overalt',6,3,1,1,2,3,6,1,0,.84],
  ['Minekæden','Rolig nu',7,4,2,1,1,9,1,2,0,.86],
  ['Natjagten','De jager i mørket',7,4,2,2,4,1,1,4,0,.88],
  ['Labyrinten','Husk vejen',8,5,3,2,2,3,2,3,0,.88],
  ['Afgrunden','Næsten i mål',8,5,3,3,4,4,3,4,0,.9],
  ['Havets konge','Det sidste dyb',6,2,1,1,2,2,1,2,7,.88]
];
const DYBC=50,dybTema=[['#2b7f8f','#123f55','#2aa7b8','#7fe0d2'],['#2f7a4c','#123d2c','#1f8f86','#a5e05a'],['#6a4a9a','#2c1c52','#3a55a8','#ff8fc0'],['#31456e','#121c38','#1c3f78','#ff9a5c']],dybGF=['#ff6fae','#ffb01f','#8be04a'];
const dybRum=(i,j)=>[(i*5+2.5)*DYBC,(j*5+2.5)*DYBC];
function dybLav(n){
  const [,,N,PER,POR,KLI,HAJ,MIN,STR,SKY,CHEF]=dybBaner[n];let sd=(n+1)*7919+13;const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ri=k=>R()*k|0,bl=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  for(let forsoeg=0;forsoeg<400;forsoeg++){
    const vend=n%2,S=1+3*(vend?0:N-1),E=ri(3)+3*(vend?N-1:0),nab=a=>{const x=a%3,y=a/3|0,V=[];if(x>0)V.push(a-1);if(x<2)V.push(a+1);if(y>0)V.push(a-3);if(y<N-1)V.push(a+3);return V};
    const far={[S]:-1},st=[S],K=[];while(st.length){const a=st[st.length-1],V=nab(a).filter(b=>far[b]===undefined);if(!V.length||R()<.12&&st.length>1){st.splice(V.length?ri(st.length):st.length-1,1);if(!st.length&&Object.keys(far).length<N*3)st.push(...Object.keys(far).map(Number));continue}const b=V[ri(V.length)];far[b]=a;K.push([a,b]);st.push(b)}
    const vej=[];for(let a=E;a!==-1;a=far[a])vej.unshift(a);if(vej.length<N+1)continue;
    const antal={};K.forEach(([a,b])=>{antal[a]=(antal[a]||0)+1;antal[b]=(antal[b]||0)+1});
    // porte på vejen til udgangen
    const L=vej.length-1,port=[];for(let k=0;k<POR;k++){const i=Math.min(L-1,1+Math.floor((k+.35+R()*.4)*(L-1)/POR));if(!port.includes(i))port.push(i)}if(port.length<POR)continue;port.sort((a,b)=>a-b);const pk=port.map(i=>[vej[i],vej[i+1]]),er=(q,a,b)=>q[0]===a&&q[1]===b||q[0]===b&&q[1]===a;
    const komp={};const fyld=(a,k)=>{komp[a]=k;for(const q of K)if(q.includes(a)){const b=q[0]===a?q[1]:q[0];if(komp[b]!==undefined)continue;const g=pk.findIndex(z=>er(z,a,b));if(g<0)fyld(b,k)}};fyld(S,0);port.forEach((i,k)=>fyld(vej[i+1],k+1));
    const Kl=bl(K.filter(q=>!pk.some(z=>er(z,...q))&&!(CHEF&&q.includes(E))&&!q.includes(S))).slice(0,KLI);if(Kl.length<KLI)continue;
    const rum=[...Array(N*3).keys()],brugt=new Set([S,E]),blomst=[];let ok=true;
    for(let k=0;k<POR;k++){const V=bl(rum.filter(a=>komp[a]===k&&!brugt.has(a))).sort((a,b)=>antal[a]-antal[b]);if(!V.length){ok=false;break}brugt.add(V[0]);blomst.push(V[0])}if(!ok)continue;
    const PV=bl(rum.filter(a=>!brugt.has(a))).sort((a,b)=>antal[a]-antal[b]).slice(0,PER);if(PV.length<PER)continue;
    // gitteret hugges ud
    const G=Array.from({length:N*5},()=>new Uint8Array(15).fill(1)),hug=(a,b)=>{const ax=a%3*5+2,ay=(a/3|0)*5+2,bx=b%3*5+2,by=(b/3|0)*5+2;for(let y=Math.min(ay,by)-1;y<=Math.max(ay,by)+1;y++)for(let x=Math.min(ax,bx)-1;x<=Math.max(ax,bx)+1;x++)G[y][x]=0};K.forEach(q=>hug(...q));
    // store huler, hvor fire rum hører sammen og ingen klippe eller port er imellem
    const sp=[...pk,...Kl],omr={};let om=0;for(const a of rum)if(omr[a]===undefined){const s=[a];omr[a]=om;while(s.length){const u=s.pop();for(const q of K)if(q.includes(u)&&!sp.some(z=>er(z,...q))){const b=q[0]===u?q[1]:q[0];if(omr[b]===undefined){omr[b]=om;s.push(b)}}}om++}
    const aab=a=>{const ax=a%3*5+1,ay=(a/3|0)*5+1;for(let y=ay;y<ay+8;y++)for(let x=ax;x<ax+8;x++)G[y][x]=0};let chefHul=false;for(const a of bl(rum.filter(a=>a%3<2&&a<N*3-3))){const F=[a,a+1,a+3,a+4];if(!F.every(b=>omr[b]===omr[a]))continue;if(CHEF&&!chefHul&&F.includes(E)){aab(a);chefHul=true}else if(R()<.4)aab(a)}if(CHEF&&!chefHul)continue;
    const kant=([a,b])=>{const [x,y]=dybRum(a%3,a/3|0),[u,v]=dybRum(b%3,b/3|0);return{x:(x+u)/2,y:(y+v)/2,vand:y===v}},saet=(q,v)=>{const k=kant(q),cx=k.x/DYBC,cy=k.y/DYBC;k.c=[];for(let j=0;j<15;j++)for(let i=0;i<N*5;i++)if(Math.abs(j+.5-cx)<(k.vand?1.1:1.6)&&Math.abs(i+.5-cy)<(k.vand?1.6:1.1)){G[i][j]=v;k.c.push([j,i])}return k};
    const porte=pk.map((q,k)=>({...saet(q,10+k),aab:0,k})),klip=Kl.map((q,k)=>({...saet(q,30+k),hp:2,t:9})),pt=a=>dybRum(a%3,a/3|0),fri=bl(rum.filter(a=>a!==S&&a!==E&&far[a]!==S&&far[S]!==a));
    const perler=PV.map(a=>{const [x,y]=pt(a);return{x,y,ta:false}}),blomster=blomst.map((a,k)=>{const [x,y]=pt(a);return{x:x+(R()<.5?-38:38),y:y+(R()<.5?-38:38),l:0,k,t:9}});
    const frK=bl(K.filter(q=>!sp.some(z=>er(z,...q))&&!q.includes(S))),hajer=[],strom=[];for(let i=0;i<HAJ&&frK.length;i++){const q=frK[i%frK.length],A=pt(q[0]),B=pt(q[1]);hajer.push({x:A[0],y:A[1],A,B,m:1,a:0,hp:1,d:false,t:0})}
    for(let i=0;i<STR&&frK.length;i++){const q=frK[(HAJ+i)%frK.length],A=pt(q[0]),B=pt(q[1]),f=R()<.5?1:-1;strom.push({x:(A[0]+B[0])/2,y:(A[1]+B[1])/2,dx:Math.sign(B[0]-A[0])*f,dy:Math.sign(B[1]-A[1])*f})}
    const miner=[];for(let i=0;i<MIN&&fri.length;i++){const a=fri[i%fri.length],[x,y]=pt(a),o=i<fri.length?46:-46;const h=R()<.5?1:-1;miner.push({x:x+o*h,y:y+o*(R()<.5?1:-1),d:false,f:R()*6});}
    for(const m of miner)for(const q of [...perler,...blomster])if(Math.hypot(m.x-q.x,m.y-q.y)<50){m.x=2*q.x-m.x-(m.x===q.x?46:0);if(Math.hypot(m.x-q.x,m.y-q.y)<40)m.d=true}
    const skygger=[];for(let i=0;i<SKY&&fri.length;i++){const [x,y]=pt(fri[(MIN+i)%fri.length]);skygger.push({x,y,hx:x,hy:y,l:0,d:false})}
    const [ex,ey]=pt(E),[sx,sy]=pt(S);return{n,N,G,H:N*5*DYBC,porte,klip,perler,blomster,hajer:hajer,strom,miner:miner.filter(m=>!m.d),skygger,ud:{x:ex,y:ey},start:[sx,sy],moerk:dybBaner[n][11],chef:CHEF?{x:ex,y:ey,hp:CHEF,max:CHEF,l:0,oje:0,t:9,skud:2,d:false}:null};
  }
  throw Error('bane '+n);
}
const dyb={name:'Dybhavet',rule:'Den ene sejler ubåden, den anden styrer lygten og harpunen. Saml perlerne, og find den gule luge. I bytter plads for hver af de 20 baner, og I kan fortsætte en anden dag.',goal:0,coop:true,tile:['#0f5f9a','#062d52','#fff'],
  init(){
    const s=save.dyb&&typeof save.dyb==='object'?save.dyb:{};this.gem={n:clamp(s.n|0,0,19),s:Array.from({length:20},(_,i)=>clamp((s.s&&s.s[i])|0,0,3))};this.ph='kort';this.t=0;this.slut=null;this.st=[null,null];this.ild=[null,null];this.B=null;this.hud=[9,9];this.sum();this.ur=0;
  },
  sum(){score[0]=score[1]=this.gem.s.reduce((a,b)=>a+b,0)},
  KN:i=>[111+(i%5)*132,632+(i/5|0)*92],
  bane(n){this.n=n;this.pil=n%2;this.B=dybLav(n);this.nulstil();this.ph='intro';this.t=0;tune([330,415,494,659],.1)},
  nulstil(){const B=this.B;[this.x,this.y]=B.start;this.vx=this.vy=0;this.a=this.n%2?Math.PI/2:-Math.PI/2;this.lys=this.a;this.maalLys=this.a;this.liv=4;this.ramt=0;this.usaar=0;this.skud=[];this.blaek=[];this.kold=0;this.st=[null,null];this.ild=[null,null];this.taget=0;this.idle=0;this.hint=null;this.hintT=0;this.cam=this.camMaal();this.trk=9},
  camMaal(){return clamp(this.y-500,-150,this.B.H-850)},
  down(p){
    const s=sideOf(p.y),q=own(p,s);
    if(this.ph==='kort'){for(let i=0;i<20;i++){const [x,y]=this.KN(i);if(Math.hypot(q.x-x,q.y-y)<46){if(i>this.gem.n){this.hud[s]=0;beep(190,.16,'sawtooth',.1,130);return}this.bane(i);return}}return}
    if(this.ph==='intro'&&this.t>.6){this.ph='spil';this.t=0;return}
    if(this.ph!=='spil')return;
    if(s!==this.pil&&Math.hypot(q.x-618,q.y-926)<82){this.ild[s]=p.id;this.skyd();return}
    if(this.st[s])return;this.st[s]={id:p.id,x0:p.x,y0:p.y,x:p.x,y:p.y};
  },
  move(p){for(const s of [0,1]){const q=this.st[s];if(q&&q.id===p.id){q.x=p.x;q.y=p.y;const d=Math.hypot(q.x-q.x0,q.y-q.y0);if(d>74){const k=(d-74)/d;q.x0+=(q.x-q.x0)*k;q.y0+=(q.y-q.y0)*k}if(s!==this.pil&&d>14)this.maalLys=Math.atan2(q.y-q.y0,q.x-q.x0)}}},
  up(p){for(const s of [0,1]){if(this.st[s]&&this.st[s].id===p.id)this.st[s]=null;if(this.ild[s]===p.id)this.ild[s]=null}},
  fast(x,y){const g=this.B.G[Math.floor(y/DYBC)],v=g&&g[Math.floor(x/DYBC)];return v===undefined?1:v},
  syn(x,y){const d=Math.hypot(x-this.x,y-this.y),n=Math.ceil(d/22);for(let i=1;i<n;i++)if(this.fast(this.x+(x-this.x)*i/n,this.y+(y-this.y)*i/n))return false;return true},
  belyst(x,y,r=0){const d=Math.hypot(x-this.x,y-this.y);if(d>360+r)return false;let a=Math.atan2(y-this.y,x-this.x)-this.lys;a-=Math.round(a/TAU)*TAU;return Math.abs(a)<.4+Math.min(1,r/Math.max(1,d))&&this.syn(x,y)},
  skyd(){if(this.kold>0||this.ph!=='spil')return;this.kold=.5;const c1=Math.cos(this.lys),s1=Math.sin(this.lys);this.skud.push({x:this.x+c1*20,y:this.y+s1*20,vx:c1*640,vy:s1*640,t:0});this.vx-=c1*22;this.vy-=s1*22;beep(720,.16,'triangle',.22,240)},
  sk(x,y){return y-this.cam},
  av(fx0,fy0){if(this.usaar>0||this.ph!=='spil')return;this.usaar=2;this.liv--;this.ramt++;const d=Math.hypot(this.x-fx0,this.y-fy0)||1;this.vx=(this.x-fx0)/d*300;this.vy=(this.y-fy0)/d*300;fx.shake=18;beep(240,.4,'sawtooth',.18,70);fx.burst(this.x,this.y-this.cam,18,['#fff','#9be9fb',SUN],460,11);if(this.liv<=0){this.ph='doed';this.t=0;fx.pop('Av! Prøv igen','Av! Prøv igen',72,1.5)}},
  // korteste vej i felter til det næste mål; klipper må gerne ligge på vejen
  rute(){
    const B=this.B,W2=15,id=(x,y)=>Math.floor(y/DYBC)*W2+Math.floor(x/DYBC),M=new Map();for(const p of B.perler)if(!p.ta)M.set(id(p.x,p.y),p);for(const b of B.blomster)if(b.l<1)M.set(id(b.x,b.y),b);if(!M.size||this.taget===B.perler.length)M.set(id(B.ud.x,B.ud.y),B.ud);
    const s=id(this.x,this.y),f=new Map([[s,-1]]),q=[s];for(let i=0;i<q.length;i++){const a=q[i];if(M.has(a)){const v=[];for(let u=a;u!==-1;u=f.get(u))v.unshift([(u%W2+.5)*DYBC,(Math.floor(u/W2)+.5)*DYBC]);return{m:M.get(a),v}}const x=a%W2,y=a/W2|0;for(const [u,w] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,Y=y+w;if(X<0||X>=W2||Y<0||Y>=B.G.length)continue;const g=B.G[Y][X],b=Y*W2+X;if(g&&g<30||f.has(b))continue;f.set(b,a);q.push(b)}}return null;
  },
  update(dt){
    this.t+=dt;const B=this.B;if(this.ph==='kort')return;if(this.ph==='intro'){if(this.t>3.2){this.ph='spil';this.t=0}return}
    if(this.ph==='doed'){if(this.t>1.5){this.B=dybLav(this.n);this.nulstil();this.ph='spil'}return}
    if(this.ph==='klar'){this.x=lerp(this.x,B.ud.x,.1);this.y=lerp(this.y,B.ud.y,.1);if(this.t>2.5){if(this.n>=19){this.slut={h:'Havets helte!',p:`I klarede alle 20 baner og har ${score[0]} af 60 stjerner.`,ked:false};finish(3);overIn=.8;fx.confetti(375,500,60,1.57,1000)}else this.bane(this.n+1)}return}
    this.usaar-=dt;this.kold-=dt;this.idle+=dt;const p=this.st[this.pil],k=1-this.pil;let ix=0,iy=0;if(p){ix=(p.x-p.x0)/74;iy=(p.y-p.y0)/74;const m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m}if(m<.12)ix=iy=0}
    this.gas=Math.hypot(ix,iy);this.vx+=ix*640*dt;this.vy+=iy*640*dt;for(const s of B.strom)if(Math.abs(this.x-s.x)<(s.dx?125:75)&&Math.abs(this.y-s.y)<(s.dy?125:75)){this.vx+=s.dx*250*dt;this.vy+=s.dy*250*dt}
    const f=Math.exp(-2.5*dt);this.vx*=f;this.vy*=f;for(let i=0;i<2;i++){this.x+=this.vx*dt/2;this.y+=this.vy*dt/2;this.stoed()}
    if(this.gas>.15){let d=Math.atan2(iy,ix)-this.a;d-=Math.round(d/TAU)*TAU;this.a+=d*(1-Math.exp(-7*dt))}let d=this.maalLys-this.lys;d-=Math.round(d/TAU)*TAU;this.lys+=d*(1-Math.exp(-11*dt));if(this.ild[k]!==null&&this.kold<=0)this.skyd();
    this.cam=lerp(this.cam,this.camMaal(),1-Math.exp(-6*dt));const vis=(x,y)=>[x,y-this.cam];
    for(const q of B.perler)if(!q.ta&&Math.hypot(q.x-this.x,q.y-this.y)<46){q.ta=true;this.taget++;this.idle=0;this.trk=0;const [x,y]=vis(q.x,q.y);fx.ring(x,y,'#fff',110,14);fx.burst(x,y,16,['#fff','#ffc2dc','#9be9fb'],420,10);tune([784,988,1319],.07);if(this.taget===B.perler.length&&!(B.chef&&!B.chef.d)){fx.pop('Lugen er åben!','Lugen er åben!',70,1.2)}}
    for(const b of B.blomster){b.t+=dt;if(b.l>=1)continue;if(this.belyst(b.x,b.y,16)){b.l+=dt/1.1;if((b.l*6|0)!==((b.l-dt/1.1)*6|0))beep(400+b.l*500,.08,'sine',.18);if(b.l>=1){b.l=1;b.t=0;this.idle=0;const g=B.porte[b.k];g.aab=.01;for(const [x,y] of g.c)B.G[y][x]=0;fx.pop('Porten åbner!','Porten åbner!',74,1.1);tune([523,659,784,1047],.08);fx.burst(...vis(b.x,b.y),20,[dybGF[b.k],'#fff'],420,11)}}else b.l=Math.max(0,b.l-dt*.35)}
    for(const g of B.porte)if(g.aab)g.aab=Math.min(1,g.aab+dt*1.6);for(const q of B.klip)q.t+=dt;
    for(const h of B.hajer){if(h.d)continue;h.t+=dt;const D=Math.hypot(this.x-h.x,this.y-h.y),jag=D<210&&this.syn(h.x,h.y)&&this.usaar<=.6,m=jag?[this.x,this.y]:h.m?h.B:h.A,dx=m[0]-h.x,dy=m[1]-h.y,e=Math.hypot(dx,dy)||1,v=jag?128:78;if(!jag&&e<14)h.m^=1;const nx=h.x+dx/e*v*dt,ny=h.y+dy/e*v*dt;if(!this.fast(nx,h.y))h.x=nx;if(!this.fast(h.x,ny))h.y=ny;let a=Math.atan2(dy,dx)-h.a;a-=Math.round(a/TAU)*TAU;h.a+=a*(1-Math.exp(-6*dt));h.j=jag;if(D<40)this.av(h.x,h.y)}
    for(const m of B.miner)if(!m.d&&Math.hypot(m.x-this.x,m.y-this.y)<40){this.bum(m);this.av(m.x,m.y)}
    for(const s of B.skygger){if(s.d)continue;const D=Math.hypot(this.x-s.x,this.y-s.y),l=this.belyst(s.x,s.y,24);if(l){s.l+=dt/1.1;if(s.l>=1){s.d=true;fx.burst(...vis(s.x,s.y),20,['#d3a6ff','#fff','#5b2da8'],380,12);beep(900,.35,'sine',.2,200);continue}}else s.l=Math.max(0,s.l-dt*.3);const mod=l?-.25:1,m=D<330?[this.x,this.y]:[s.hx,s.hy],e=Math.hypot(m[0]-s.x,m[1]-s.y);if(e>4){s.x+=(m[0]-s.x)/e*82*mod*dt;s.y+=(m[1]-s.y)/e*82*mod*dt}if(D<40)this.av(s.x,s.y)}
    const C=B.chef;if(C&&!C.d){
      C.t+=dt;const D=Math.hypot(this.x-C.x,this.y-C.y);if(C.oje>0)C.oje-=dt;else if(this.belyst(C.x,C.y,60)){C.l+=dt/.7;if(C.l>=1){C.l=0;C.oje=2.6;beep(300,.3,'triangle',.25,700)}}else C.l=Math.max(0,C.l-dt*.5);
      if(D<430&&this.syn(C.x,C.y)&&(C.skud-=dt)<=0&&C.oje<=0){C.skud=2.3;const a=Math.atan2(this.y-C.y,this.x-C.x),v=165;for(const o of C.max>5?[-.3,.3]:[0])this.blaek.push({x:C.x+Math.cos(a+o)*60,y:C.y+Math.sin(a+o)*60,vx:Math.cos(a+o)*v,vy:Math.sin(a+o)*v,t:0});beep(150,.25,'sine',.35,60)}if(D<88)this.av(C.x,C.y)}
    for(const b of this.blaek){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(this.fast(b.x,b.y)||b.t>4)b.d=true;else if(Math.hypot(b.x-this.x,b.y-this.y)<34){b.d=true;this.av(b.x,b.y)}}this.blaek=this.blaek.filter(b=>!b.d);
    for(const q of this.skud){q.t+=dt;for(let i=0;i<2&&!q.d;i++){q.x+=q.vx*dt/2;q.y+=q.vy*dt/2;const [vx,vy]=vis(q.x,q.y),v=this.fast(q.x,q.y);
      if(v>=30){const r=B.klip[v-30];r.hp--;r.t=0;q.d=true;fx.burst(vx,vy,12,['#b98a5a','#7a5233','#fff'],340,11);beep(160,.18,'triangle',.3,80);if(r.hp<=0){for(const [x,y] of r.c)B.G[y][x]=0;fx.burst(r.x,r.y-this.cam,26,['#b98a5a','#7a5233','#e0b98a'],520,17);fx.shake=10;this.idle=0}}else if(v||q.t>.85){q.d=true;if(v)fx.burst(vx,vy,4,['#fff','#9be9fb'],180,6)}
      if(q.d)break;for(const h of B.hajer)if(!h.d&&Math.hypot(h.x-q.x,h.y-q.y)<30){h.d=true;q.d=true;fx.burst(vx,vy,18,['#fff','#9be9fb','#8fa3ae'],440,12);tune([440,330,220],.06)}for(const m of B.miner)if(!m.d&&Math.hypot(m.x-q.x,m.y-q.y)<28){q.d=true;this.bum(m);if(Math.hypot(m.x-this.x,m.y-this.y)<62)this.av(m.x,m.y)}for(const b of this.blaek)if(Math.hypot(b.x-q.x,b.y-q.y)<28){b.d=q.d=true;fx.burst(vx,vy,8,['#5b2da8','#a86bf0'],260,9)}
      if(C&&!C.d&&Math.hypot(C.x-q.x,C.y-q.y)<62){q.d=true;if(C.oje>0){C.hp--;C.t=0;fx.burst(vx,vy,18,['#ff8fc0',SUN,'#fff'],460,12);beep(200,.25,'square',.12,500);if(C.hp<=0){C.d=true;this.blaek=[];this.idle=0;fx.shake=26;fx.confetti(C.x,C.y-this.cam,50,1.57,800);fx.pop('Den er besejret!','Den er besejret!',70,1.4);tune([392,523,659,784,1047],.1)}}else{beep(260,.1,'square',.08,200);fx.burst(vx,vy,5,['#fff'],200,6)}}}}this.skud=this.skud.filter(q=>!q.d);
    if(this.aaben()&&Math.hypot(B.ud.x-this.x,B.ud.y-this.y)<42){this.ph='klar';this.t=0;this.vx=this.vy=0;const s=this.ramt===0?3:this.ramt<3?2:1;this.stj=s;this.gem.s[this.n]=Math.max(this.gem.s[this.n],s);this.gem.n=Math.max(this.gem.n,Math.min(19,this.n+1));save.dyb={n:this.gem.n,s:[...this.gem.s]};store();this.sum();tune([523,659,784,1047,1319],.1);for(const y of [0,1])fx.confetti(this.x,this.y-this.cam,26,y?1.57:-1.57,800);return}
    this.hintT-=dt;if(this.hintT<=0){this.hintT=.4;const r=this.idle>18?this.rute():null;if(r&&r.v.length>2){const q=r.v[Math.min(3,r.v.length-1)];this.hint=Math.atan2(q[1]-this.y,q[0]-this.x)}else this.hint=null}
  },
  aaben(){const B=this.B;return this.taget===B.perler.length&&(!B.chef||B.chef.d)},
  bum(m){m.d=true;fx.burst(m.x,m.y-this.cam,30,['#ff7a2e',SUN,'#fff'],620,15);fx.ring(m.x,m.y-this.cam,'#fff',120,18);fx.shake=14;beep(110,.5,'sawtooth',.25,35)},
  stoed(){const r=20;for(let y=Math.floor((this.y-r)/DYBC);y<=Math.floor((this.y+r)/DYBC);y++)for(let x=Math.floor((this.x-r)/DYBC);x<=Math.floor((this.x+r)/DYBC);x++){const g=this.B.G[y];if(g&&g[x]===0)continue;const nx=clamp(this.x,x*DYBC,x*DYBC+DYBC),ny=clamp(this.y,y*DYBC,y*DYBC+DYBC),dx=this.x-nx,dy=this.y-ny,d=Math.hypot(dx,dy);if(d>=r||d===0)continue;this.x=nx+dx/d*r;this.y=ny+dy/d*r;const v=(this.vx*dx+this.vy*dy)/d;if(v<0){this.vx-=dx/d*v*1.25;this.vy-=dy/d*v*1.25;if(v<-130)beep(130,.08,'sine',.25,80)}}},
  tick(dt){this.trk+=dt;this.hud[0]+=dt;this.hud[1]+=dt},
  // hulen males én gang i halv størrelse og genbruges
  verden(){
    if(this.V&&this.V.n===this.n)return this.V.o;const B=this.B,z=1.1,o=document.createElement('canvas');o.width=W*z;o.height=B.H*z;const g=o.getContext('2d'),[A,Mk,V,K]=dybTema[this.n/5|0];g.scale(z,z);g.fillStyle=Mk;g.fillRect(0,0,W,B.H);let sd=this.n*31+7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,d=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()},aab=[];
    for(let i=0;i<B.H/5;i++){g.globalAlpha=.35;d(R()*W,R()*B.H,8+R()*22,A)}g.globalAlpha=1;B.G.forEach((r,y)=>r.forEach((v,x)=>{if(v!==1)aab.push([(x+.5)*DYBC,(y+.5)*DYBC,R()*5])}));
    for(const [x,y,r] of aab)d(x,y-7,42+r,A);for(const [x,y,r] of aab)d(x,y,38+r,'rgba(0,10,30,.75)');const q=g.createLinearGradient(0,0,0,B.H);q.addColorStop(0,V);q.addColorStop(1,V);for(const [x,y,r] of aab)d(x,y+5,35+r*.6,q);g.fillStyle=V;for(const [x,y] of aab)g.fillRect(x-25.5,y-25.5,51,51);
    for(let i=0;i<aab.length*.5;i++){const [x,y]=aab[R()*aab.length|0];g.globalAlpha=.07;g.fillStyle='#fff';g.beginPath();g.ellipse(x+R()*30,y+R()*30,18+R()*22,7+R()*8,R()*3,0,TAU);g.fill()}g.globalAlpha=1;
    // tang og koraller på væggene
    for(const [x,y] of aab)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const w=B.G[Math.floor(y/DYBC)+j];if(!w||w[Math.floor(x/DYBC)+i]!==1||R()>.3)continue;const px=x+i*30+(j?R()*30-15:0),py=y+j*30+(i?R()*30-15:0);if(R()<.5){g.strokeStyle=K;g.lineCap='round';g.lineWidth=6;for(const a of [-.6,0,.6]){g.beginPath();g.moveTo(px,py);const u=Math.atan2(-j,-i)+a;g.quadraticCurveTo(px+Math.cos(u)*13,py+Math.sin(u)*13,px+Math.cos(u+a*.7)*23,py+Math.sin(u+a*.7)*23);g.stroke()}}else for(let k=0;k<3;k++){const u=k*2.1+R();d(px+Math.cos(u)*8,py+Math.sin(u)*8+2,8,'rgba(0,0,0,.3)');d(px+Math.cos(u)*8,py+Math.sin(u)*8,7,k%2?'#fff3d4':K);d(px+Math.cos(u)*8,py+Math.sin(u)*8,2.6,'rgba(0,0,0,.35)')}}
    this.V={n:this.n,o};return o;
  },
  baad(x,y,a,z=1,mood='glad'){
    const k=Math.cos(a)<0?-1:1;c.save();c.translate(x,y);c.scale(z,z);c.save();c.rotate(a);oval(4,0,36,25,'rgba(0,10,30,.35)');const p=Math.sin(T*(12+(this.gas||0)*30));c.fillStyle='#7f8fa3';rr(-41,-4,12,8,3);c.fill();oval(-42,0,4,15*Math.abs(p)+3,'#dfe8f2');c.fillStyle='#c98700';for(const i of [-1,1]){c.beginPath();c.moveTo(-14,i*14);c.lineTo(-34,i*25);c.lineTo(-29,i*10);c.fill()}oval(0,0,33,22,'#c98700');oval(0,-1,32,20,SUN);oval(8,-10,13,4,'rgba(255,255,255,.65)');c.restore();
    const u=Math.cos(a)*13,v=Math.sin(a)*13;for(const s of [0,1]){const i=s===this.pil?1:-1;disc(u*i,v*i,12.5,'#8a5c00');disc(u*i,v*i,11.5,'#bfeaff');blob(u*i,v*i+(s?-1.5:1.5),8.6,s,{noShadow:true,mood})}c.restore();
  },
  luge(x,y,on){disc(x,y+5,42,'#5c3f00');disc(x,y,42,on?SUN:'#8d9bb0');disc(x,y,31,on?'#c98700':'#59647a');if(on){const q=(T*.8)%1;c.globalAlpha=1-q;c.strokeStyle=SUN;c.lineWidth=5;c.beginPath();c.arc(x,y,42+q*30,0,TAU);c.stroke();c.globalAlpha=1;star(x,y,23,'#fff',T*.6)}else{c.strokeStyle='#c4cfe0';c.lineWidth=7;c.lineCap='round';for(let i=0;i<3;i++){const a=i*Math.PI/3+.3;c.beginPath();c.moveTo(x-Math.cos(a)*20,y-Math.sin(a)*20);c.lineTo(x+Math.cos(a)*20,y+Math.sin(a)*20);c.stroke()}disc(x,y,8,'#59647a')}},
  blaeksprutte(C){
    const o=C.oje>0,hit2=C.t<.25;c.save();c.translate(C.x,C.y);c.lineCap='round';for(let i=0;i<8;i++){const a=i*TAU/8+.2+Math.sin(T*.6)*.1;for(const [d,q,w] of [[6,'#3d1868',25],[0,hit2?'#fff':'#8b4fd6',23]]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.moveTo(Math.cos(a)*36,Math.sin(a)*36+d);const b=a+Math.sin(T*1.8+i)*.35;c.quadraticCurveTo(Math.cos(a)*76,Math.sin(a)*76+d,Math.cos(b+.25)*108,Math.sin(b+.25)*108+d);c.stroke()}}
    disc(0,8,60,'#3d1868');disc(0,0,60,hit2?'#fff':'#9b5be8');oval(-20,-30,18,9,'rgba(255,255,255,.4)',-.5);for(const k of [-1,1]){if(o){disc(k*22,-2,19,'#fff');const a=Math.atan2(this.y-C.y,this.x-C.x);disc(k*22+Math.cos(a)*7,-2+Math.sin(a)*7,9,INK)}else{c.strokeStyle='#3d1868';c.lineWidth=6;c.beginPath();c.arc(k*22,-4,15,.2,Math.PI-.2);c.stroke()}}oval(0,30,o?11:7,o?13:5,'#3d1868');
    if(!o&&C.l>0){c.strokeStyle=SUN;c.lineWidth=7;c.beginPath();c.arc(0,0,72,-Math.PI/2,-Math.PI/2+TAU*C.l);c.stroke()}for(let i=0;i<C.max;i++){const x=(i-(C.max-1)/2)*20;disc(x,-88,8,'rgba(0,0,0,.45)');if(i<C.hp)disc(x,-88,6,'#ff5a7a')}c.restore();
  },
  havet(){
    const B=this.B,cy=this.cam,V=this.verden();c.fillStyle=dybTema[this.n/5|0][1];c.fillRect(0,0,W,H);c.drawImage(V,0,-cy,W,B.H);c.save();c.translate(0,-cy);
    for(const s of B.strom){c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=5;c.lineCap='round';for(let i=0;i<9;i++){const q=((T*.9+i*.37)%1),o=(i%3-1)*40,l=(q-.5)*230,e=Math.sin(q*Math.PI);c.globalAlpha=e*.8;const x=s.x+(s.dx?l*s.dx:o),y=s.y+(s.dy?l*s.dy:o);c.beginPath();c.moveTo(x-s.dx*13-s.dy*7,y-s.dy*13-s.dx*7);c.lineTo(x,y);c.lineTo(x-s.dx*13+s.dy*7,y-s.dy*13+s.dx*7);c.stroke()}c.globalAlpha=1}
    this.luge(B.ud.x,B.ud.y,this.aaben());
    for(const r of B.klip)if(r.hp>0){const j=r.t<.25?Math.sin(r.t*80)*4:0;for(const [x,y] of r.c){const X=(x+.5)*DYBC+j,Y=(y+.5)*DYBC,h=(x*7+y*13)%5;disc(X,Y+6,31,'#4a2f1a');disc(X,Y,29+h*.6,'#a5764a');oval(X-9,Y-10,10,6,'#d3a272',-.5)}if(r.hp<2){c.strokeStyle='#4a2f1a';c.lineWidth=5;c.beginPath();c.moveTo(r.x-30,r.y-26);c.lineTo(r.x-6,r.y-4);c.lineTo(r.x-14,r.y+10);c.lineTo(r.x+28,r.y+28);c.stroke()}}
    for(const g of B.porte){if(g.aab>=1)continue;const e=smooth(g.aab);c.save();c.translate(g.x,g.y);if(g.vand)c.rotate(Math.PI/2);for(const k of [-1,1]){c.save();c.translate(k*(46+e*70),0);c.globalAlpha=1-e;c.fillStyle='#5c3f00';rr(-41,-21,82,50,10);c.fill();c.fillStyle='#e0b040';rr(-41,-26,82,50,10);c.fill();c.fillStyle='#a06c00';for(let i=-1;i<2;i++){rr(i*25-6,-18,12,34,5);c.fill()}c.restore()}if(!g.aab){disc(0,3,21,'#5c3f00');disc(0,-1,21,dybGF[g.k]);for(let i=0;i<5;i++){const a=i*TAU/5;disc(Math.cos(a)*9,-1+Math.sin(a)*9,6,'#fff')}disc(0,-1,5,'#a06c00')}c.globalAlpha=1;c.restore()}
    for(const b of B.blomster){const u=b.l>=1?1:b.l*.55,z=1+(b.t<1?.35*Math.exp(-5*b.t)*Math.cos(b.t*18):0);c.save();c.translate(b.x,b.y);c.scale(z,z);oval(3,6,28,24,'rgba(0,10,30,.3)');for(const k of [-1,1])oval(k*18,12,14,7,'#1f8f47',k*.5);for(let i=0;i<8;i++){const a=i*TAU/8+T*.2;oval(Math.cos(a)*(8+u*14),Math.sin(a)*(8+u*14),7+u*6,5+u*4,i%2?'#fff':dybGF[b.k],a)}disc(0,0,9+u*2,b.l>=1?SUN:'#a06c00');if(b.l>0&&b.l<1){c.strokeStyle='#fff';c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(0,0,38,-Math.PI/2,-Math.PI/2+TAU*b.l);c.stroke()}c.restore()}
    for(const p of B.perler)if(!p.ta){const y=p.y+Math.sin(T*2+p.x)*4;oval(p.x+3,p.y+16,24,10,'rgba(0,10,30,.35)');c.fillStyle='#b0708f';c.beginPath();c.arc(p.x,y+8,26,0,Math.PI);c.fill();c.fillStyle='#ffc2dc';c.beginPath();c.arc(p.x,y+4,26,0,Math.PI);c.fill();const g=c.createRadialGradient(p.x-5,y-8,2,p.x,y,16);g.addColorStop(0,'#fff');g.addColorStop(1,'#cfd8f5');disc(p.x,y-1,15,g)}
    for(const m of B.miner)if(!m.d){const x=m.x+Math.sin(T*1.1+m.f)*3,y=m.y+Math.cos(T*1.3+m.f)*3;oval(x+4,y+10,21,18,'rgba(0,10,30,.35)');for(let i=0;i<8;i++){const a=i*TAU/8+T*.2;disc(x+Math.cos(a)*20,y+Math.sin(a)*20,4.6,'#8d9bb0')}disc(x,y+3,18,'#14191d');disc(x,y,18,'#3a4656');oval(x-6,y-7,6,3.5,'rgba(255,255,255,.4)',-.5);disc(x,y,6,Math.sin(T*6+m.f)>0?'#ff3b4e':'#7a1420')}
    for(const h of B.hajer)if(!h.d){c.save();c.translate(h.x,h.y);c.rotate(h.a);const w=Math.sin(T*(h.j?14:7))*.28;oval(2,9,34,15,'rgba(0,10,30,.35)');c.save();c.translate(-26,0);c.rotate(w);c.fillStyle='#4e6272';c.beginPath();c.moveTo(4,0);c.lineTo(-20,-15);c.lineTo(-13,0);c.lineTo(-20,15);c.fill();c.restore();c.fillStyle='#4e6272';for(const k of [-1,1]){c.beginPath();c.moveTo(6,k*8);c.lineTo(-8,k*27);c.lineTo(-9,k*8);c.fill()}oval(0,2,35,14,'#4e6272');oval(0,0,35,14,'#8fa6b8');oval(-4,0,18,4,'#6d8495');c.fillStyle='#fff';if(h.j)for(let i=-2;i<3;i++){c.beginPath();c.moveTo(27,i*4-2);c.lineTo(36,i*4);c.lineTo(27,i*4+2);c.fill()}c.restore()}
    for(const b of this.blaek){disc(b.x,b.y+3,16,'#1c0b38');disc(b.x,b.y,16,'#5b2da8');disc(b.x-5,b.y-5,4,'#d3a6ff')}
    for(const q of this.skud){c.save();c.translate(q.x,q.y);c.rotate(Math.atan2(q.vy,q.vx));c.strokeStyle='#dfe8f2';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-22,0);c.lineTo(8,0);c.stroke();c.fillStyle='#ff7a2e';c.beginPath();c.moveTo(17,0);c.lineTo(4,-8);c.lineTo(4,8);c.fill();c.restore()}
    if(B.chef&&!B.chef.d)this.blaeksprutte(B.chef);
    if(!(this.usaar>0&&Math.sin(T*28)>.2&&this.ph==='spil')){const z=this.ph==='klar'?Math.max(0,1-this.t/.8):this.ph==='doed'?Math.max(.0,1-this.t*.5):1;if(z>0)this.baad(this.x,this.y,this.a+(this.ph==='klar'||this.ph==='doed'?this.t*7:0),1.1*z,this.ph==='doed'?'svimmel':this.usaar>0?'bange':'glad')}
    c.restore();this.moerke();
    c.save();c.translate(0,-cy);
    // det, der gløder i mørket
    for(const h of B.hajer)if(!h.d)for(const k of [-1,1]){const a=h.a,x=h.x+Math.cos(a)*22-Math.sin(a)*k*7,y=h.y+Math.sin(a)*22+Math.cos(a)*k*7;disc(x,y,4.6,h.j?'#ff3b4e':'#fff');disc(x,y,2,INK)}
    for(const s of B.skygger)if(!s.d){const z=1-s.l*.55;c.save();c.translate(s.x,s.y);c.scale(z,z);c.fillStyle='rgba(70,25,130,.85)';c.beginPath();for(let i=0;i<=30;i++){const a=i*TAU/30,r=26+Math.sin(a*5+T*4)*4;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();for(const k of [-1,1]){oval(k*9,-3,6,8,s.l>0?'#fff':SUN);disc(k*9,-2,2.6,'#1c0b38')}c.restore()}
    if(this.hint!==null&&this.ph==='spil'){c.save();c.translate(this.x,this.y);c.rotate(this.hint);c.translate(58+Math.sin(T*6)*5,0);c.fillStyle=SUN;c.strokeStyle='#5c3f00';c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(18,0);c.lineTo(-7,-13);c.lineTo(-7,13);c.closePath();c.stroke();c.fill();c.restore()}
    c.restore();
  },
  moerke(){
    const k=.25;if(!this.M){this.M=document.createElement('canvas');this.M.width=W*k;this.M.height=H*k}const g=this.M.getContext('2d'),x=this.x,y=this.y-this.cam,B=this.B;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W*k,H*k);g.scale(k,k);g.globalAlpha=B.moerk;g.fillStyle='#02091c';g.fillRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='destination-out';
    const lys=(x,y,r,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(.55,`rgba(0,0,0,${a*.75})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};lys(x,y,150,1);
    const q=g.createRadialGradient(x,y,20,x,y,400);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.7,'rgba(0,0,0,.85)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;for(const [b,al] of [[.48,.5],[.4,1]]){g.globalAlpha=al;g.beginPath();g.moveTo(x,y);g.arc(x,y,400,this.lys-b,this.lys+b);g.fill()}g.globalAlpha=1;
    for(const b of B.blomster)lys(b.x,b.y-this.cam,b.l>=1?110:55,b.l>=1?.9:.6);if(this.aaben())lys(B.ud.x,B.ud.y-this.cam,120,.95);for(const p of B.perler)if(!p.ta)lys(p.x,p.y-this.cam,48,.5);if(B.chef&&!B.chef.d)lys(B.chef.x,B.chef.y-this.cam,150,.7);
    c.drawImage(this.M,0,0,W,H);const u=c.createRadialGradient(x,y,20,x,y,390);u.addColorStop(0,'rgba(255,240,150,.34)');u.addColorStop(1,'rgba(255,240,150,0)');c.fillStyle=u;c.beginPath();c.moveTo(x,y);c.arc(x,y,390,this.lys-.42,this.lys+.42);c.fill();
  },
  pult(s){
    const P=s===this.pil,B=this.B,q=this.st[s];c.fillStyle='rgba(0,10,30,.4)';c.fillRect(0,840,W,12);c.fillStyle=DARK[s];rr(-20,848,790,200,34);c.fill();c.fillStyle=COL[s];rr(-20,855,790,200,34);c.fill();c.fillStyle='rgba(255,255,255,.14)';rr(20,862,710,7,3.5);c.fill();
    disc(132,932,60,DARK[s]);disc(132,928,60,'rgba(255,255,255,.18)');let dx=0,dy=0;if(q){dx=(q.x-q.x0)*(s?-1:1);dy=(q.y-q.y0)*(s?-1:1)}else if(!P){dx=Math.cos(this.maalLys)*(s?-1:1)*34;dy=Math.sin(this.maalLys)*(s?-1:1)*34}const m=Math.hypot(dx,dy),k=m>40?40/m:1;for(let i=0;i<4;i++){const a=i*TAU/4;c.fillStyle='rgba(255,255,255,.55)';c.save();c.translate(132,928);c.rotate(a);c.beginPath();c.moveTo(56,0);c.lineTo(46,-7);c.lineTo(46,7);c.fill();c.restore()}
    disc(132+dx*k,934+dy*k,31,'rgba(0,0,0,.3)');disc(132+dx*k,928+dy*k,31,'#fff');c.save();c.translate(132+dx*k,928+dy*k);if(P){c.strokeStyle=DARK[s];c.lineWidth=5;c.beginPath();c.arc(0,0,13,0,TAU);for(let i=0;i<6;i++){const a=i*TAU/6;c.moveTo(Math.cos(a)*4,Math.sin(a)*4);c.lineTo(Math.cos(a)*20,Math.sin(a)*20)}c.stroke()}else{c.fillStyle='#c98700';c.beginPath();c.moveTo(-14,-7);c.lineTo(-2,-7);c.lineTo(12,-15);c.lineTo(12,15);c.lineTo(-2,7);c.lineTo(-14,7);c.fill();c.fillStyle=SUN;c.beginPath();c.moveTo(3,-10);c.lineTo(12,-15);c.lineTo(12,15);c.lineTo(3,10);c.fill()}c.restore();
    text(P?'Du sejler':'Du lyser og skyder',P?430:372,893,P?28:25,'#fff');const x0=P?430:372;for(let i=0;i<4;i++){c.save();c.translate(x0-126+i*34,944);c.scale(.62,.62);c.fillStyle=i<this.liv?'#fff':'rgba(0,0,0,.28)';c.beginPath();c.moveTo(0,20);c.bezierCurveTo(-34,-6,-18,-28,0,-10);c.bezierCurveTo(18,-28,34,-6,0,20);c.fill();c.restore()}
    const z=wob(this.trk);c.save();c.translate(x0+56,944);c.scale(z,z);disc(0,2,14,'rgba(0,0,0,.3)');disc(0,-1,14,'#fff');disc(-4,-5,4,'#cfd8f5');text(this.taget+' af '+B.perler.length,22,1,25,'#fff','left');c.restore();
    if(!P){const n=this.ild[s]!==null?7:0,k=clamp(1-this.kold/.5,0,1);disc(628,937,60,'rgba(0,0,0,.35)');disc(628,928+n,60,k<1?'#d9c08a':'#ff7a2e');c.save();c.translate(628,928+n);c.rotate(-.8);c.strokeStyle='#fff';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(-28,0);c.lineTo(14,0);c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(34,0);c.lineTo(8,-16);c.lineTo(14,0);c.lineTo(8,16);c.fill();c.restore()}else blob(655,930,34,s,{rot:0,noShadow:true,mood:this.usaar>0?'bange':'glad',look:[-40,-50]});
  },
  stjerner(x,y,n,r,t=9){for(let i=0;i<3;i++){const z=i<n?elastic((t-.3-i*.25)/.5):0;star(x+(i-1)*r*2.2,y+r*.12,r,'rgba(0,0,0,.28)');star(x+(i-1)*r*2.2,y,r*.92,'rgba(255,255,255,.25)');if(z>0){star(x+(i-1)*r*2.2,y+r*.12,r*z,'#a06c00');star(x+(i-1)*r*2.2,y,r*z,SUN)}}},
  draw(){
    if(this.ph==='kort'){
      bg('dybkort',()=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a4a7a');g.addColorStop(.5,'#1e9cc0');g.addColorStop(1,'#0a4a7a');c.fillStyle=g;c.fillRect(0,0,W,H);both(()=>{c.fillStyle='#e0b86a';c.beginPath();c.moveTo(0,1000);c.lineTo(0,972);c.quadraticCurveTo(190,945,375,972);c.quadraticCurveTo(560,995,750,960);c.lineTo(750,1000);c.fill();for(const [x,k] of [[24,'#2f9e5a'],[52,'#237f46'],[704,'#2f9e5a'],[730,'#237f46']]){c.strokeStyle=k;c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(x,985);c.bezierCurveTo(x-22,930,x+22,890,x,840);c.stroke()}})});
      for(let i=0;i<16;i++){const q=(T*.12+i*.137)%1;c.globalAlpha=.4*Math.sin(q*Math.PI);c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc((i*137)%750+Math.sin(T+i)*10,1000-q*1000,5+i%4*3,0,TAU);c.stroke()}c.globalAlpha=1;
      this.pil=0;this.gas=.5;this.baad(375+Math.sin(T*.5)*210,500+Math.sin(T*1.6)*8,Math.cos(T*.5)>0?0:Math.PI,1.35);
      both(s=>{label('Vælg en bane',375,568,38,'#fff','#062d52');for(let i=0;i<20;i++){const [x,y]=this.KN(i),aa=i<=this.gem.n,nu=i===this.gem.n,z=nu?1+.05*Math.sin(T*5):1;c.save();c.translate(x,y+(i%2?3:-3));c.scale(z,z);disc(0,7,39,'rgba(0,20,50,.45)');disc(0,0,39,!aa?'#2d6d8f':nu?SUN:i===9||i===19?'#a86bf0':'#fff');if(aa){text(i+1,0,nu?1:-7,34,nu?INK:i===9||i===19?'#fff':'#0a4a7a');if(!nu||this.gem.s[i])for(let k=0;k<3;k++)star((k-1)*18,19,8,k<this.gem.s[i]?'#ffb01f':'rgba(0,30,70,.22)')}else{c.fillStyle='#8fc0d8';rr(-13,-4,26,21,5);c.fill();c.strokeStyle='#8fc0d8';c.lineWidth=5;c.beginPath();c.arc(0,-5,9,Math.PI,0);c.stroke()}c.restore()}if(this.hud[s]<1)text('Klar banen før først',375,985,24,'#5b3a12')});return;
    }
    this.havet();both(s=>this.pult(s));
    if(this.ph==='intro'){const e=outBack(this.t/.5)*(this.t>2.9?1-smooth((this.t-2.9)/.3):1),b=dybBaner[this.n];both(s=>{c.save();c.translate(375,686);c.scale(e,e);c.fillStyle='rgba(0,10,30,.4)';rr(-300,-122,608,258,38);c.fill();c.fillStyle='#d9c08a';rr(-304,-122,608,250,38);c.fill();c.fillStyle='#fffdf2';rr(-304,-130,608,250,38);c.fill();text('Bane '+(this.n+1)+' af 20',0,-98,22,'#8a7a52');label(b[0],0,-55,Math.min(46,760/b[0].length*1.15),'#fff',DARK[s]);wrap(b[1],0,8,540,25,INK);c.fillStyle=COL[s];rr(-215,50,430,52,26);c.fill();text(s===this.pil?'Du sejler ubåden':'Du har lygten og harpunen',0,77,25,'#fff');c.restore()})}
    if(this.ph==='klar'&&this.t>.4){const e=outBack((this.t-.4)/.4);both(s=>{c.save();c.translate(375,690);c.scale(e,e);c.fillStyle='rgba(0,10,30,.4)';rr(-240,-94,484,200,36);c.fill();c.fillStyle=COL[s];rr(-244,-102,488,200,36);c.fill();label('Bane klaret!',0,-52,46,'#fff',DARK[s]);this.stjerner(0,32,this.stj,36,this.t-.4);c.restore()})}
  },
  scene(){
    c.save();rr(-128,-86,256,172,24);c.clip();const g=c.createLinearGradient(0,-86,0,86);g.addColorStop(0,'#1c7fb5');g.addColorStop(1,'#06305a');c.fillStyle=g;c.fillRect(-128,-86,256,172);const y=Math.sin(T*1.6)*7,a=Math.sin(T*.9)*.22;c.fillStyle='rgba(255,240,150,.4)';c.beginPath();c.moveTo(6,y);c.arc(6,y,190,a-.28,a+.28);c.fill();for(let i=0;i<6;i++){const q=(T*.35+i/6)%1;c.globalAlpha=(1-q)*.7;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(-92-i%2*14,y-q*80,4+i%3*2,0,TAU);c.stroke()}c.globalAlpha=1;c.fillStyle='#0a1f3a';c.beginPath();c.moveTo(-128,86);for(let i=0;i<=8;i++)c.lineTo(-128+i*32,58+Math.sin(i*2.3)*13);c.lineTo(128,86);c.fill();
    const hx=92+Math.sin(T*.8)*14;c.save();c.translate(hx,-34);c.rotate(Math.PI);oval(0,0,30,12,'#8fa6b8');c.fillStyle='#6d8495';c.beginPath();c.moveTo(-24,0);c.lineTo(-44,-13+Math.sin(T*8)*4);c.lineTo(-44,13+Math.sin(T*8)*4);c.fill();c.beginPath();c.moveTo(4,10);c.lineTo(-10,24);c.lineTo(-12,9);c.fill();disc(17,2,4,'#fff');disc(18,2,2,INK);c.restore();
    c.save();c.translate(-34,y);c.scale(1.7,1.7);const p=Math.sin(T*18);c.fillStyle='#7f8fa3';rr(-41,-4,12,8,3);c.fill();oval(-42,0,4,15*Math.abs(p)+3,'#dfe8f2');c.fillStyle='#c98700';rr(-9,-32,18,16,5);c.fill();oval(0,3,33,22,'#c98700');oval(0,0,33,21,SUN);oval(8,-12,13,3.5,'rgba(255,255,255,.65)');for(const s of [0,1]){disc(s?-13:13,0,12,'#8a5c00');disc(s?-13:13,0,11,'#bfeaff');blob(s?-13:13,1.5,8.4,s,{rot:0,noShadow:true})}c.restore();c.restore();
  }
};
