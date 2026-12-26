// ---------- Mahjong ----------
// Find par i stablede brikker. En bane er et kort set ovenfra: hvert tal er højden på stablen, og rækkerne midtstilles.
// fire: andel af motiverne, der findes i fire eksemplarer. Jo flere af dem, jo lettere tager man det forkerte par.
const NIVEAU=[['Let','#7ee04b'],['Mellem','#ffd21f'],['Svær','#ff9a1f'],['Mester','#ff5a48']];
const MJBANER=[
  {n:'Pyramiden',l:0,fire:0,k:['111111','122221','123321','122221','111111']},
  {n:'Hjertet',l:0,fire:0,k:['11.11','122221','123321','12321','121','1']},
  {n:'Sommerfuglen',l:0,fire:0,k:['121.121','1221221','.12321.','1221221','121.121']},
  {n:'Fisken',l:0,fire:0,k:['.1111..1','12222111','12332221','12222111','.1111..1']},
  {n:'Krydset',l:1,fire:.5,k:['1221','1221','11233211','12344321','11233211','1221','1221']},
  {n:'Bjerget',l:1,fire:.5,k:['2','22','242','2332','23432','233332','2222222','11111111']},
  {n:'Blomsten',l:1,fire:.5,k:['.12.21.','1221221','2213122','.12421.','2213122','1221221','.12.21.']},
  {n:'Borgen',l:1,fire:.5,k:['3.1111.3','22222222','21....12','21.33.12','21.33.12','21....12','22222222','3.1111.3']},
  {n:'Skildpadden',l:2,fire:1,k:['11111111','122221','12333321','1234443211','1234553211','12333321','122221','11111111']},
  {n:'Spiralen',l:2,fire:1,k:['22222222','2......2','2.3333.2','2.3..3.2','2.3.33.2','2.3....2','2.333333','2.......','22222222']},
  {n:'Edderkoppen',l:2,fire:1,k:['2.1..1.2','22.11.22','.222222.','12233221','.234432.','12233221','.222222.','22.11.22','2.1..1.2']},
  {n:'Tårnene',l:2,fire:1,k:['33.11.33','33222233','.112211.','11.44.11','11.44.11','.112211.','33222233','33.11.33']},
  {n:'Dragen',l:3,fire:1,k:['.22....22.','3332..2333','.33322333.','..334433..','.22344322.','2233443322','.22.33.22.','2...33...2','...2332...']},
  {n:'Vulkanen',l:3,fire:1,k:['1111111','122222221','1233333321','123444321','1234..4321','123444321','1233333321','122222221','1111111']},
  {n:'Labyrinten',l:3,fire:1,k:['333333333','3...3...3','3.333.333','3.3.....3','3.3.444.3','3.....3.3','333.333.3','3...3...3','333333333']},
  {n:'Fæstningen',l:3,fire:1,k:['44.2222.44','4422222244','.22....22.','22.2332.22','22.3443.22','22.2332.22','.22....22.','4422222244','44.2222.44']}
];
const MOT=42; // motiver: 0-8 cirkler, 9-17 bambus, 18-26 tal, 27-41 billeder
// brikker i halve felter: x,y,z. Stablerne ændres lidt hver gang, men omridset er det samme
function mjForm(b){
  const w=Math.max(...b.k.map(r=>r.length)),h=b.k.map(r=>[...r].map(q=>+q||0)),fl=[];h.forEach((r,y)=>r.forEach((v,x)=>{if(v)fl.push([y,x])}));
  for(let i=0,m=3+b.l;i<m;i++){const [y,x]=fl[Math.random()*fl.length|0],d=Math.random()<.5?1:-1,m=h[y].length-1-x,v=h[y][x]+d;if(v<1||v>5)continue;const sym=h[y][m]===h[y][x];h[y][x]=v;if(sym)h[y][m]=v}
  if(h.flat().reduce((a,q)=>a+q,0)%2){const q=fl.filter(([y,x])=>h[y][x]>1),[y,x]=q[Math.random()*q.length|0];h[y][x]--}
  // højst fire af hvert motiv
  for(let n;(n=h.flat().reduce((a,q)=>a+q,0))>MOT*4;){const m=Math.max(...h.flat()),q=fl.filter(([y,x])=>h[y][x]===m),[y,x]=q[Math.random()*q.length|0];h[y][x]--;if(n-1===MOT*4)break}
  const P=[];h.forEach((r,y)=>r.forEach((v,x)=>{for(let z=0;z<v;z++)P.push({x:x*2+w-r.length,y:y*2,z})}));return P;
}
// hvem spærrer for hvem: o ovenpå, l til venstre, r til højre
function mjNabo(P){return P.map(a=>{const N={o:[],l:[],r:[]};P.forEach((b,i)=>{const dx=b.x-a.x,dy=Math.abs(b.y-a.y);if(dy>1)return;if(b.z>a.z&&Math.abs(dx)<2)N.o.push(i);else if(b.z===a.z&&dx===-2)N.l.push(i);else if(b.z===a.z&&dx===2)N.r.push(i)});return N})}
const mjFri=(N,v,i)=>!N[i].o.some(j=>v[j])&&(!N[i].l.some(j=>v[j])||!N[i].r.some(j=>v[j]));
// fordel motiver baglæns: tag to frie brikker ad gangen, og giv dem samme motiv. Så findes der altid en løsning
function mjGiv(N,vaek,par){
  for(let f=0;f<250;f++){
    const v=vaek.map(q=>!q),F=vaek.map(()=>-1),p=shuffle([...par]);let ok=true;
    while(p.length){const L=[];for(let i=0;i<v.length;i++)if(v[i]&&mjFri(N,v,i))L.push(i);if(L.length<2){ok=false;break}
      // tunge stabler tømmes lidt oftere, så der ikke ender med at ligge en enkelt stak tilbage
      const vg=L.map(i=>{let q=1;for(let n=0;n<v.length;n++)if(v[n]&&N[n].o.includes(i))q+=.7;return q}),tag=()=>{let s=0;for(const q of vg)s+=q;let r=Math.random()*s;for(let i=0;i<L.length;i++){r-=vg[i];if(r<=0&&vg[i])return i}return vg.findIndex(q=>q>0)};
      const a=tag();vg[a]=0;const b=tag(),m=p.pop();F[L[a]]=F[L[b]]=m;v[L[a]]=v[L[b]]=false}
    if(ok)return F;
  }
  return null;
}
function mjPar(n,fire){const k=shuffle([...Array(MOT).keys()]),p=[];let q=0;const i4=Math.max(Math.round(n*fire/2),n-MOT);for(let i=0;i<i4&&p.length+1<n;i++){p.push(k[q%MOT],k[q%MOT]);q++}while(p.length<n)p.push(k[q++%MOT]);return p}
function mjNy(b){for(;;){const P=mjForm(b),N=mjNabo(P),F=mjGiv(N,P.map(()=>false),mjPar(P.length/2,b.fire));if(F)return P.map((q,i)=>({...q,f:F[i]}))}}

// brikkerne tegnes én gang hver (lys og dæmpet) og genbruges. Forsiden er 80 x 100 om (0,0), og kanten stikker 9 ud mod højre og ned
const MB=80,MH=100,MD=9;let mjBil={w:0,b:{}};
function mjMotiv(f){
  if(f<9){const n=f+1,P=[[],[[0,0]],[[0,-22],[0,22]],[[-18,-26],[0,0],[18,26]],[[-16,-22],[16,-22],[-16,22],[16,22]],[[-18,-25],[18,-25],[0,0],[-18,25],[18,25]],[[-16,-28],[16,-28],[-16,0],[16,0],[-16,28],[16,28]],[[-20,-31],[0,-23],[20,-15],[-15,9],[15,9],[-15,32],[15,32]],[[-15,-33],[15,-33],[-15,-11],[15,-11],[-15,11],[15,11],[-15,33],[15,33]],[[-22,-28],[0,-28],[22,-28],[-22,0],[0,0],[22,0],[-22,28],[0,28],[22,28]]][n],r=n===1?28:n===2?18:n<4?14:n<7?12.5:n===7?10.5:10;
    P.forEach(([x,y],i)=>{const k=[['#1d6bf0','#0f3f9e'],['#f0402e','#9c1c10'],['#1fa552','#0c5a33']][n===1?1:(i+n)%3];disc(x,y+2,r,k[1]);disc(x,y,r,k[0]);disc(x,y,r*.62,'#fffdf2');disc(x,y,r*.36,k[0])});return}
  if(f<18){const n=f-8,rk=[[],[1],[1,1],[1,2],[2,2],[2,1,2],[3,3],[2,3,2],[3,2,3],[3,3,3]][n],h=n===1?66:rk.length<3?34:24;rk.forEach((m,j)=>{for(let i=0;i<m;i++){const x=(i-(m-1)/2)*21,y=(j-(rk.length-1)/2)*(h+4),mid=n%2&&(n===1||rk.length===3&&j===1&&i===(m-1)/2),[a,b,l]=mid?['#f0402e','#9c1c10','#ff9c86']:['#1fa552','#0c5a33','#7ee0a0'],w=n===1?20:13;c.fillStyle=b;rr(x-w/2,y-h/2+2,w,h,w*.42);c.fill();c.fillStyle=a;rr(x-w/2,y-h/2,w,h,w*.42);c.fill();c.fillStyle=l;rr(x-w*.3,y-h/2+4,w*.22,h-8,1.5);c.fill();c.fillStyle=b;c.fillRect(x-w/2-1.5,y-2,w+3,3.5);if(n===1){c.fillRect(x-w/2-1.5,y-18,w+3,3.5);c.fillRect(x-w/2-1.5,y+14,w+3,3.5)}}});return}
  if(f<27){const n=f-17;disc(0,2,34,'#4c2183');disc(0,0,34,'#8b4fd6');c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.beginPath();c.arc(0,0,28,0,TAU);c.stroke();text(n,0,3,48,'#fff');return}
  MOTIV[f-27]();
}
function mjBillede(f,daemp){
  const w=cv.width,key=f+(daemp?100:0);if(mjBil.w!==w)mjBil={w,b:{}};if(mjBil.b[key])return mjBil.b[key];
  const z=w/W,o=document.createElement('canvas'),old=c;o.width=Math.ceil((MB+MD+3)*z);o.height=Math.ceil((MH+MD+5)*z);c=o.getContext('2d');c.scale(z,z);c.lineCap=c.lineJoin='round';
  c.fillStyle='rgba(5,45,25,.3)';rr(MD+1,MD+4,MB,MH,13);c.fill();c.fillStyle='#0c6a38';rr(MD,MD,MB,MH,13);c.fill();c.fillStyle='#1fa552';rr(MD*.72,MD*.72,MB,MH,13);c.fill();c.fillStyle='#d9c994';rr(MD*.45,MD*.45,MB,MH,13);c.fill();c.fillStyle='#fffef8';rr(0,0,MB,MH,13);c.fill();c.fillStyle='#fff6dc';rr(4,4,MB-6,MH-6,10);c.fill();
  c.save();c.translate(MB/2,MH/2);c.scale(.96,1.04);mjMotiv(f);c.restore();if(daemp){c.fillStyle='rgba(20,60,45,.36)';rr(0,0,MB,MH,13);c.fill()}
  c=old;return mjBil.b[key]=o;
}
const mj={name:'Mahjong',solo:true,rule:'',goal:0,pause:[700,40],tile:['#12a08f','#07594f','#fff'],
  KN:{menu:{x:92,y:42,w:148,h:54,t:'Menu'},ny:{x:396,y:42,w:148,h:54,t:'Ny'},fort:{x:560,y:42,w:160,h:54,t:'Fortryd'},regel:{x:694,y:42,w:76,h:54,t:'?'},tip:{x:112,y:955,w:180,h:58,t:'Vis et par'},bland:{x:638,y:955,w:180,h:58,t:'Bland'}},
  SL:[{x:235,y:640,w:240,h:74,t:'Spil igen'},{x:515,y:640,w:240,h:74,t:'Vælg bane'}],FAST:[{x:235,y:640,w:240,h:74,t:'Bland'},{x:515,y:640,w:240,h:74,t:'Fortryd'}],
  REGEL:'Find to ens brikker, og tryk på dem, så forsvinder de. En brik er fri, når der ikke ligger noget oven på den, og den kan skubbes ud til venstre eller højre. Fjern alle brikkerne! På de lette og mellemste baner er spærrede brikker mørke. Du får tre stjerner, hvis du klarer banen uden hjælp.',
  init(){this.b=null;this.ned=null;this.vis=false;this.t0=T},
  gemt(){return save.mj=save.mj||{spil:{},bedst:{}}},
  felt:i=>({x:102+i%4*182,y:212+(i>>2)*216,w:170,h:178}),
  // ---------- en bane ----------
  vaelg(i){this.b=MJBANER[i];this.nr=i;this.vis=false;const g=this.gemt().spil[i];if(!this.laes(g))this.ny()},
  // gemt spil: [brikker som x,y,z,motiv,væk][] + tid og hjælp
  laes(g){
    if(!g||!Array.isArray(g.p)||!g.p.length||g.p.length>200||!g.p.every(q=>Array.isArray(q)&&q.length===5&&q.every(Number.isInteger)&&q[3]>=0&&q[3]<MOT&&q[2]>=0&&q[2]<6))return false;
    const n={};for(const q of g.p)if(!q[4])n[q[3]]=(n[q[3]]||0)+1;if(!Object.keys(n).length||Object.values(n).some(q=>q%2))return false;
    this.start(g.p.map(([x,y,z,f,v])=>({x,y,z,f,v})),+g.t||0,g.h|0);return true;
  },
  ny(){this.start(mjNy(this.b),0,0);this.gem();for(let i=0;i<7;i++)beep(280+i*45,.06,'triangle',.12,400+i*45,i*.07)},
  start(P,tid,hj){
    this.P=P;this.N=mjNabo(P);this.v=P.map(q=>!q.v);this.F=P.map(q=>q.f);this.tid=tid;this.hj=hj;this.V=[];this.valgt=-1;this.slut=0;this.fast=false;this.arm=0;this.st=T;this.fly=[];this.ryst=P.map(()=>9);this.tip=null;this.bt=-9;this.t1=T;
    const X=P.map(q=>q.x),Y=P.map(q=>q.y),x0=Math.min(...X),x1=Math.max(...X)+2,y0=Math.min(...Y),y1=Math.max(...Y)+2,z=Math.max(...P.map(q=>q.z));
    this.s=Math.min(1.02,(700-z*6)/((x1-x0)/2*MB+MD),(800-z*6)/((y1-y0)/2*MH+MD));this.ox=375-(x0+x1)/4*MB*this.s+z*MD*.3*this.s;this.oy=506-(y0+y1)/4*MH*this.s+z*MD*.3*this.s;
    this.R=P.map((_,i)=>i).sort((a,b)=>P[a].z-P[b].z||P[a].y-P[b].y||P[a].x-P[b].x);this.opdat();
  },
  hj3(){return this.hj>1?1:this.hj?2:3},
  gem(){const g=this.gemt();if(this.slut)delete g.spil[this.nr];else g.spil[this.nr]={p:this.P.map((q,i)=>[q.x,q.y,q.z,this.F[i],this.v[i]?0:1]),t:Math.round(this.tid),h:this.hj};store()},
  // øverste venstre hjørne af brikkens forside
  sted(i){const q=this.P[i];return[this.ox+(q.x/2*MB-q.z*MD)*this.s,this.oy+(q.y/2*MH-q.z*MD)*this.s]},
  midte(i){const [x,y]=this.sted(i);return[x+MB/2*this.s,y+MH/2*this.s]},
  opdat(){this.fri=this.P.map((_,i)=>this.v[i]&&mjFri(this.N,this.v,i));this.rest=this.v.filter(Boolean).length;this.par=[];const L=this.R.filter(i=>this.fri[i]);for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++)if(this.F[L[a]]===this.F[L[b]])this.par.push([L[a],L[b]])},
  tag(a,b){
    const A=this.midte(a),B=this.midte(b),m=[(A[0]+B[0])/2,(A[1]+B[1])/2];this.V.push({a,b});this.v[a]=this.v[b]=false;this.valgt=-1;this.tip=null;for(const [q,p] of [[a,A],[b,B]])this.fly.push({f:this.F[q],x:p[0],y:p[1],m,s:Math.sign(p[0]-m[0])||(q===a?-1:1),t:0});
    beep(620,.09,'triangle',.2,820);beep(930,.16,'triangle',.2,1240,.2);this.opdat();
    if(!this.rest){this.slut=1;this.st=T;const g=this.gemt().bedst,o=g[this.nr],t=Math.max(1,Math.round(this.tid)),s=this.hj3();this.rek=o&&t<o.t;g[this.nr]={t:o?Math.min(o.t,t):t,s:o?Math.max(o.s,s):s,n:(o?o.n:0)+1};tune([523,659,784,1047,784,1047,1319],.11)}
    else if(!this.par.length){this.fast=true;this.st=T;beep(300,.4,'triangle',.2,180,.5)}this.gem();
  },
  fortryd(){const q=this.V.pop();if(!q)return;if(q.F){this.F=q.F;this.bt=T}else this.v[q.a]=this.v[q.b]=true;this.valgt=-1;this.tip=null;this.fast=false;this.fly=[];beep(500,.09,'triangle',.18,300);this.opdat();this.gem()},
  bland(){
    const L=[];this.v.forEach((v,i)=>v&&L.push(i));const n={};for(const i of L)n[this.F[i]]=(n[this.F[i]]||0)+1;const p=[];for(const k in n)for(let q=0;q<n[k]/2;q++)p.push(+k);
    const G=mjGiv(this.N,this.v.map(v=>!v),p);if(!G){fx.pop('Kan ikke blandes',null,54,1.4);beep(200,.2,'sawtooth',.1,140);return}
    this.V.push({F:this.F});this.F=this.F.map((f,i)=>G[i]<0?f:G[i]);this.hj=2;this.fast=false;this.valgt=-1;this.tip=null;this.bt=T;for(let i=0;i<8;i++)beep(300+(i%3)*90,.05,'triangle',.14,480,i*.05);this.opdat();this.gem();
  },
  down(p){
    if(this.ned)return;const N=(k,b)=>{if(hit(b,p)){this.ned={id:p.id,k};beep(520,.07,'triangle',.18,780);return true}};if(N('menu',this.KN.menu))return;
    if(!this.b){MJBANER.forEach((_,i)=>{if(!this.ned&&hit(this.felt(i),p)){this.ned={id:p.id,k:i};beep(420,.08,'triangle',.18,640)}});return}
    if(this.vis){this.ned={id:p.id,k:'luk'};return}if(N('ny',this.KN.ny)||N('regel',this.KN.regel))return;
    if(this.slut||this.fast){if(T-this.st>1)(this.slut?this.SL:this.FAST).forEach((b,i)=>this.ned||N((this.slut?'s':'f')+i,b));return}
    if(this.V.length&&N('fort',this.KN.fort)||N('tip',this.KN.tip)||N('bland',this.KN.bland))return;
    // øverste brik under fingeren. Rammer man lige ved siden af, tages den nærmeste
    let i=-1,b=16;for(let q=this.R.length-1;q>=0;q--){const n=this.R[q];if(!this.v[n])continue;const [x,y]=this.sted(n),dx=Math.max(x-p.x,p.x-x-MB*this.s,0),dy=Math.max(y-p.y,p.y-y-MH*this.s,0),d=Math.hypot(dx,dy);if(d<b){b=d;i=n;if(!d)break}}
    if(i<0){this.valgt=-1;return}if(!this.fri[i]){this.ryst[i]=0;beep(200,.12,'triangle',.18,150);return}
    if(this.valgt===i){this.valgt=-1;beep(420,.07,'triangle',.14,320);return}
    if(this.valgt>=0&&this.F[this.valgt]===this.F[i]){this.tag(this.valgt,i);return}
    if(this.valgt>=0)beep(330,.1,'triangle',.16,300);else beep(520,.07,'triangle',.18,660);this.valgt=i;this.vt=T;
  },
  move(){},
  up(p,cancel){const q=this.ned;if(!q||q.id!==p.id)return;this.ned=null;if(!cancel)this.knapTryk(q.k,p)},
  tilValg(){if(this.b&&!this.slut)this.gem();this.b=null;this.t0=T;fx.clear()},
  knapTryk(k,p){
    if(k==='luk'){this.vis=false;return}const b=typeof k==='number'?this.felt(k):k[0]==='s'?this.SL[+k[1]]:k==='f0'||k==='f1'?this.FAST[+k[1]]:this.KN[k];if(!hit(b,p))return;
    if(k==='menu')this.b?this.tilValg():act('menu');else if(typeof k==='number')this.vaelg(k);else if(k==='regel')this.vis=true;else if(k==='fort'||k==='f1')this.fortryd();else if(k==='bland'||k==='f0')this.bland();
    else if(k==='tip'){const v=this.par[Math.random()*this.par.length|0];if(v){this.tip={v,t:T};this.valgt=-1;if(!this.hj){this.hj=1;this.gem()}tune([660,880],.08)}}
    else if(k==='ny'){if(this.V.length&&!this.slut&&this.arm<=0)this.arm=2.5;else this.ny()}else if(k==='s0')this.ny();else if(k==='s1')this.tilValg();
  },
  update(dt){
    if(!this.b)return;if(this.arm>0)this.arm-=dt;if(!this.slut&&!this.vis&&!this.fast){const m=this.tid/15|0;this.tid+=dt;if((this.tid/15|0)!==m)this.gem()}for(let i=0;i<this.ryst.length;i++)this.ryst[i]+=dt;
    for(const f of this.fly){const o=f.t;f.t+=dt;if(o<.3&&f.t>=.3&&f.s<0){fx.confetti(f.m[0],f.m[1],10,rnd(0,6),560);fx.burst(f.m[0],f.m[1],8,['#fff',SUN],320,8);fx.ring(f.m[0],f.m[1],'#fff',80,10)}}this.fly=this.fly.filter(f=>f.t<.46);
    if(this.slut){this.party=(this.party||0)-dt;if(this.party<=0&&T-this.st<9){this.party=.3;fx.confetti(rnd(100,650),1000,12,-Math.PI/2,1300)}}
  },
  brik(f,x,y,s,d,kx=1){const o=mjBillede(f,d);c.save();c.translate(x+MB/2*s,y+MH/2*s);c.scale(s*Math.max(.03,kx),s);c.drawImage(o,-MB/2,-MH/2,MB+MD+3,MH+MD+5);c.restore()},
  ur(t){t=Math.round(t);return(t/60|0)+':'+String(t%60).padStart(2,'0')},
  knapper(L){for(const k of L){const b=this.KN[k],arm=k==='ny'&&this.arm>0;c.globalAlpha=k==='fort'&&(!this.V.length||this.slut)?.4:1;knap(arm?{...b,t:'Sikker?'}:k==='menu'&&this.b?{...b,t:'Tilbage'}:b,arm?SUN:'#fff','rgba(3,50,45,.6)',INK,this.ned&&this.ned.k===k,26);c.globalAlpha=1}},
  draw(){
    bg('mj'+(this.b?1:0),()=>{const g=c.createRadialGradient(375,440,60,375,500,780);g.addColorStop(0,'#2fc4b2');g.addColorStop(1,'#0a6f66');c.fillStyle=g;c.fillRect(0,0,W,H);c.strokeStyle='rgba(255,255,255,.06)';c.lineWidth=6;for(let j=0;j<16;j++)for(let i=0;i<9;i++){const x=i*96+(j%2)*48,y=j*68+30;for(const r of [14,28,42]){c.beginPath();c.arc(x,y,r,Math.PI,0);c.stroke()}}});
    if(!this.b){this.valg();return}
    const da=this.b.l<2,bl=T-this.bt,u=T-this.t1;
    for(const i of this.R){
      if(!this.v[i])continue;const q=this.P[i],[x,y]=this.sted(i),e=bounce((u-q.z*.09-(q.x+q.y)*.012)/.5);if(u<2&&e<=0)continue;const sh=this.ryst[i]<.35?Math.sin(this.ryst[i]*50)*6*(1-this.ryst[i]/.35):0,v=this.valgt===i,tp=this.tip&&T-this.tip.t<2.4&&this.tip.v.includes(i),l=v?6+Math.min(1,(T-this.vt)*8)*4:tp?Math.abs(Math.sin((T-this.tip.t)*6))*9:0;
      const kq=clamp((bl-(q.x+q.y)*.012)/.35,0,1),kx=kq<1?Math.abs(Math.cos(kq*Math.PI)):1;this.brik(this.F[i],x+sh-l*.4,y-(1-e)*260-l,this.s,da&&!this.fri[i]&&!tp,kx);
      if(v||tp){c.strokeStyle=v?'#1d6bf0':'#ff9a1f';c.lineWidth=6;rr(x-l*.4+2,y-l+2,MB*this.s-4,MH*this.s-4,12*this.s);c.stroke();c.globalAlpha=.16;c.fillStyle=c.strokeStyle;c.fill();c.globalAlpha=1}
    }
    // parret svinger ud til siden og klasker sammen på midten
    for(const f of this.fly){const k=clamp(f.t/.3,0,1),z=f.t>.3?1-(f.t-.3)/.16:1,ud=Math.sin(k*Math.PI)*36,x=lerp(f.x,f.m[0]+f.s*MB*.5*this.s,k*k)+f.s*ud,y=lerp(f.y,f.m[1],k*k)-ud*.4;if(z>0)this.brik(f.f,x-MB/2*this.s*z,y-MH/2*this.s*z,this.s*z*1.06,false)}
    this.knapper(['menu','ny','fort','regel']);text(this.b.n,244,33,18,'#fff');text(this.ur(this.tid),244,57,20,SUN);
    if(!this.slut){this.knapper(['tip','bland']);text(this.rest/2+' par tilbage',375,945,27,'#fff');text(this.par.length+(this.par.length===1?' kan tages nu':' kan tages nu'),375,973,18,'#bff3ea')}
    if(this.slut||this.fast){const e=elastic((T-this.st-.7)/.7),op=this.slut;if(e>0){c.save();c.translate(375,560);c.scale(e,e);c.translate(-375,-560);c.fillStyle='rgba(3,50,45,.4)';rr(75,408,600,310,48);c.fill();c.fillStyle=op?'#b87e00':DARK[0];rr(75,398,600,310,48);c.fill();c.fillStyle=op?SUN:COL[0];rr(75,388,600,310,48);c.fill();blob(375,op?360:390,op?50:58,0,{rot:0,noShadow:true,crown:op,mood:op?'jubel':'ked'});
      if(op){const s=this.hj3();for(let i=0;i<3;i++){const z=elastic((T-this.st-1.1-i*.2)/.6);star(375+(i-1)*84,448+Math.abs(i-1)*6,31,'#d9a200');if(i<s)star(375+(i-1)*84,445+Math.abs(i-1)*6,32*z,'#fff',Math.sin(T*2+i)*.1)}label('Banen er klaret!',375,520,52);text('Tid '+this.ur(this.tid)+(this.rek?'. Ny rekord!':'. Bedste '+this.ur(this.gemt().bedst[this.nr].t)),375,572,26,INK)}
      else{label('Ingen par tilbage',375,494,50);text('Bland resten, eller fortryd et træk',375,556,26,'#fff')}
      (op?this.SL:this.FAST).forEach((b,i)=>knap(b,'#fff','rgba(12,61,39,.4)',INK,this.ned&&this.ned.k===(op?'s':'f')+i,30));c.restore()}}
    if(this.vis){c.fillStyle='rgba(3,45,40,.6)';c.fillRect(0,0,W,H);c.fillStyle='#c9d9b8';rr(60,290,630,440,44);c.fill();c.fillStyle='#fffdf2';rr(60,280,630,440,44);c.fill();text('Mahjong',375,335,40,INK);wrap(this.REGEL,375,512,560,24,INK);text('Tryk for at lukke',375,690,22,'#0b7a6d')}
  },
  valg(){
    this.knapper(['menu']);label('Vælg bane',430,44,42);const B=this.gemt();
    MJBANER.forEach((b,i)=>{
      const r=this.felt(i),e=elastic((T-this.t0-i*.03)/.7),d=this.ned&&this.ned.k===i?7:0,m=B.bedst[i],g=B.spil[i];if(i%4===0){c.fillStyle='rgba(3,60,54,.55)';rr(17,r.y-117,150,27,13);c.fill();text(NIVEAU[b.l][0],92,r.y-103,20,NIVEAU[b.l][1])}
      c.save();c.translate(r.x,r.y);c.scale(e,e);c.fillStyle='rgba(3,50,45,.35)';rr(-85,-74,170,178,26);c.fill();c.fillStyle='#07594f';rr(-85,-80,170,178,26);c.fill();c.fillStyle='#18ab99';rr(-85,-86+d,170,178,26);c.fill();c.fillStyle=NIVEAU[b.l][1];rr(-26,-80+d,52,7,3.5);c.fill();
      // lille kort over banen: lysere brikker ligger højere
      const w=Math.max(...b.k.map(q=>q.length)),z=Math.min(130/w,96/(b.k.length*1.2)),M=['','#cfeee6','#e6f7ef','#fff3b8','#ffdf5c','#ffb53d'];b.k.forEach((q,y)=>[...q].forEach((v,x)=>{if(!+v)return;const px=(x-q.length/2)*z,py=(y-b.k.length/2)*z*1.2-17+d;c.fillStyle='#07594f';rr(px+1.2,py+2.2,z-1,z*1.2-1,z*.2);c.fill();c.fillStyle=M[v];rr(px,py-(+v)*.6,z-1,z*1.2-1,z*.2);c.fill()}));
      text(b.n,0,48+d,21,'#fff');if(g)text('Fortsæt',0,73+d,18,SUN);else if(m)for(let q=0;q<3;q++)star((q-1)*24,72+d,10,q<m.s?SUN:'#0b7a6d');else text('Ny',0,73+d,17,'#bff3ea');c.restore();
    });
  },
  scene(){const u=T%3.6,k=clamp((u-1)/.35,0,1),e=k*k,z=u>1.4?Math.max(0,1-(u-1.4)/.15):1,ny=u>2.7?elastic((u-2.7)/.6):0,s=.78;[[9,-96,-14],[19,34,-14],[2,-31,14]].forEach(([f,x,y])=>this.brik(f,x,y-20,s));const L=[[-78,-52],[12,-52]];if(ny>0)L.forEach(([x,y],i)=>this.brik(28,x+MB/2*s*(1-ny),y+30*(1-ny),s*ny));else if(z>0)L.forEach(([x,y],i)=>this.brik(28,lerp(x,i?0:-62,e)+(i?1:-1)*Math.sin(k*Math.PI)*24,y-(u>.6?6:0)-Math.sin(k*Math.PI)*8,s*z));else if(u<1.9)star(0,-10,50*(1-(u-1.55)/.35),SUN,u*3)}
};
