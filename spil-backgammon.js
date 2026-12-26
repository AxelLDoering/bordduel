// ---------- Backgammon ----------
// Hver spiller har sin egen liste: plads 1-24 set fra spilleren selv, 25 er baren (slået ud) og 0 er brikker, der er taget ud.
// Man går altid mod 1. Min plads i er den andens plads 25-i. Valgskærmen (skakValg...) og skakBid ligger i spil-skak.js.
const BGSTART=()=>{const p=new Int8Array(26);p[24]=2;p[13]=5;p[8]=3;p[6]=5;return p};
// ét skridt: giver null eller målet
function bgTil(p,q,i,d){
  if(!p[i]||p[25]&&i!==25)return null;const z=i-d;if(z>0)return q[25-z]>1?null:z;
  // ud af brættet: alle skal være hjemme, og et for stort slag må kun bruges på den bageste
  for(let k=7;k<26;k++)if(p[k])return null;if(z<0)for(let k=i+1;k<7;k++)if(p[k])return null;return 0;
}
function bgFlyt(p,q,i,d){const z=Math.max(0,i-d);p[i]--;p[z]++;if(z&&q[25-z]===1){q[25-z]=0;q[25]++;return true}return false}
// hvor mange af terningerne kan højst bruges?
function bgMaks(p,q,D){
  if(!D.length)return 0;let m=0;const set=[...new Set(D)];
  for(const d of set)for(let i=25;i>0;i--){if(bgTil(p,q,i,d)===null)continue;const a=p.slice(),b=q.slice(),R=D.slice();R.splice(R.indexOf(d),1);bgFlyt(a,b,i,d);m=Math.max(m,1+bgMaks(a,b,R));if(m===D.length)return m}
  return m;
}
// lovlige næste skridt: begge terninger skal bruges, hvis det kan lade sig gøre, og ellers den største
function bgSkridt(p,q,D){
  const L=[],m=bgMaks(p,q,D);if(!m)return L;
  for(const d of new Set(D))for(let i=25;i>0;i--){if(bgTil(p,q,i,d)===null)continue;const a=p.slice(),b=q.slice(),R=D.slice();R.splice(R.indexOf(d),1);bgFlyt(a,b,i,d);if(1+bgMaks(a,b,R)===m)L.push({i,d})}
  if(m===1&&D.length===2&&D[0]!==D[1]){const h=Math.max(...D);if(L.some(k=>k.d===h))return L.filter(k=>k.d===h)}return L;
}
// alle forskellige slutstillinger for et slag
function bgAlle(p,q,D){
  let bedst=[],n=0;const orden=D[0]===D[1]?[D]:[D,[D[1],D[0]]],set=new Set();
  for(const O of orden){let lag=[{p,q,s:[]}];for(let k=0;k<O.length;k++){const ny=[],her=new Set();for(const e of lag)for(let i=25;i>0;i--){if(bgTil(e.p,e.q,i,O[k])===null)continue;const a=e.p.slice(),b=e.q.slice();bgFlyt(a,b,i,O[k]);const key=a.join()+'/'+b.join();if(her.has(key))continue;her.add(key);ny.push({p:a,q:b,s:[...e.s,{i,d:O[k]}],key})}
    if(!ny.length)break;lag=ny;if(k+1>n){n=k+1;bedst=[];set.clear()}if(k+1===n)for(const e of ny){const key=k?e.key:e.key+O[0];if(!set.has(key)){set.add(key);bedst.push(e)}}}}
  if(n===1&&D.length===2&&D[0]!==D[1]){const h=Math.max(...D);if(bedst.some(e=>e.s[0].d===h))return bedst.filter(e=>e.s[0].d===h)}return bedst;
}
const bgPip=p=>{let n=0;for(let i=1;i<26;i++)n+=p[i]*i;return n};
// chance ud af 36 for at ramme på en given afstand
const BGSKUD=[0,11,12,14,15,15,17,6,6,5,3,2,3];
// hvor god er stillingen for p, når den anden skal til at slå. Vægtene er fundet ved at lade computeren spille mod sig selv
const BGV=[.78,1.39,1.36,1.18,.38,3.45,4.16,1.6,5.27,.8,0];
function bgVurder(p,q,V=BGV){
  if(p[0]===15)return 1000;if(q[0]===15)return-1000;let v=bgPip(q)-bgPip(p),bag=0,bq=0;for(let i=25;i>0;i--)if(p[i]){bag=i;break}for(let i=25;i>0;i--)if(q[i]){bq=i;break}
  if(bag+bq<25){for(const [a,s] of [[p,1],[q,-1]]){v+=s*a[0]*3;for(let i=1;i<4;i++)v-=s*a[i]*(4-i)*.5}return v}
  v*=V[0];let hj=0,hq=0;for(let i=1;i<7;i++){if(p[i]>1)hj++;if(q[i]>1)hq++}
  const pl=(a,k)=>{let run=0;for(let i=1;i<25;i++){if(a[i]>1){v+=k*V[1]*(i<7?[0,1,3,6,9,10,8][i]:i===7?8:i===20||i===21?11:i===18||i===22?6:i>22?2:3);run++;if(run>2)v+=k*run*V[2];if(a[i]>3)v-=k*(a[i]-3)*V[3]}else run=0}};pl(p,1);pl(q,-V[9]);
  for(let i=1;i<25;i++){
    if(p[i]===1){let fri=1;for(let j=1;j<26;j++){if(!q[j])continue;const d=i-(25-j);if(d>0&&d<13)fri*=1-BGSKUD[d]/36}v-=V[4]*(1-fri)*((25-i)+V[5]+hq*V[6])+(i<4?V[8]:0)}
    if(q[i]===1)v+=V[8];
  }
  v+=q[25]*(8+hj*hj*V[7])-p[25]*(8+hq*hq*V[7]);if(p[24])v-=p[24]*V[8]*hq;if(q[24])v+=q[24]*V[10]*hj;return v;
}
// computerens valg. Et slag kan højst give nogle få hundrede stillinger, og de vurderes i bidder. Tilfældigheden gør de lette niveauer dårligere
function* bgVaelg(p,q,D,niv,R){
  const L=bgAlle(p,q,D),st=[38,13,0][niv];let bv=-1e9,n=0;R.s=[];yield;
  for(const e of L){const v=bgVurder(e.p,e.q)+Math.random()*st;if(v>bv){bv=v;R.s=e.s}if(++n%40===0)yield}
}
const backg={name:'Backgammon',rule:'Få dine 15 brikker hjem og ud før den anden! Brug begge terninger, og bruger du to ens, får du fire skridt. En brik, der står alene, kan slås hjem. To brikker sammen er i sikkerhed.',goal:0,tile:['#b3344a','#62142a','#fff'],
  A:50,cpu:-1,
  init(){
    barInit(this);this.valgt=false;this.cpu=-1;this.vt=0;this.turn=0;this.p=[BGSTART(),BGSTART()];this.an=[];this.D=[];this.brugt=[];this.t0=T;this.ph='valg';this.t=0;this.sel=-1;this.id=null;this.drag=null;this.S=[];this.his=[];this.ko=[];this.lock=0;this.tk=null;this.vis=[1,2];this.kt=9;this.ingen=false;
  },
  // midten af brik nr. k ud af n på spiller s' plads i
  px(s,i,k,n){
    const o=s?-1:1,cy=y=>500+o*y;if(i===0)return[697,cy(358-k*16.5)];if(i===25)return[347,cy(120+k*Math.min(46,190/Math.max(1,n-1)))];
    const a=s?25-i:i,top=a>12,j=top?a-13:12-a,x=25+(j+.5)*this.A+(j>5?44:0),sp=Math.min(47,224/Math.max(1,n-1));return[x,top?154+k*sp:846-k*sp];
  },
  // hvilken plads (i den aktive spillers egne tal) er der trykket på?
  at(p){
    if(p.y<120||p.y>880)return-1;if(p.x>669)return 0;if(p.x>325&&p.x<369)return 25;const top=p.y<500,j=Math.floor((p.x<347?p.x-25:p.x-69)/this.A);if(j<0||j>11)return-1;const a=top?13+j:12-j;return this.turn?25-a:a;
  },
  // midterfeltet ligger lidt forskudt for rød, fordi bakken til brikkerne altid er til højre
  KN:[{x:450,y:500,w:134,h:62,t:'Fortryd'},{x:594,y:500,w:126,h:62,t:'Færdig'}],fs:s=>s?56:0,
  nytSlag(a,b){this.vis=[a,b];this.kt=0;for(let i=0;i<7;i++)beep(260+(i%3)*130,.04,'triangle',.17,200,i*.085)},
  terning:()=>1+(Math.random()*6|0),
  down(p){
    if(!this.valgt){const v=skakValgTryk(p);if(v){this.valgt=true;this.cpu=v.cpu;this.niv=v.niv;this.ph='start';this.t=.3;this.lock=T+.25}return}
    if(this.done||this.id!==null||T<this.lock||this.turn===this.cpu||this.ko.length)return;const s=this.turn,o=own(p,s);o.x-=this.fs(s);
    if(this.ph==='kast'){if(sideOf(p.y)===s||Math.abs(p.y-500)<80)this.kast();return}if(this.ph!=='flyt')return;
    if(this.his.length&&hit(this.KN[0],o)){this.fortryd();return}if(!this.S.length&&hit(this.KN[1],o)){beep(520,.07,'triangle',.18,780);this.naeste();return}
    const i=this.at(p);this.id=p.id;this.drag=null;if(this.sel>=0&&i!==this.sel&&this.maal(this.sel).has(i))return;
    if(i>0&&this.S.some(k=>k.i===i)){this.sel=i;this.drag={x:p.x,y:p.y,x0:p.x,y0:p.y};beep(420,.05,'triangle',.13,560)}
    else if(i>0&&this.p[s][i]&&this.S.length){this.sel=-1;beep(150,.12,'sawtooth',.1);if(this.p[s][25])fx.pop(s?null:'Først ind fra midten!',s?'Først ind fra midten!':null,50,1)}
  },
  move(p){if(p.id===this.id&&this.drag){this.drag.x=p.x;this.drag.y=p.y}},
  up(p,cancel){
    if(p.id!==this.id)return;this.id=null;const d=this.drag;this.drag=null;if(cancel||this.sel<0||this.done||this.ph!=='flyt')return;const i=this.at(p);if(i===this.sel)return;const M=this.maal(this.sel);
    if(M.has(i)){this.ko=M.get(i).slice();if(d)this.fra=[p.x,p.y];this.sel=-1}else{if(!d||Math.hypot(d.x-d.x0,d.y-d.y0)>20)beep(150,.12,'sawtooth',.1);if(!d)this.sel=-1}
  },
  // alle steder, den valgte brik kan nå, også med flere terninger i træk
  maal(i){
    const M=new Map(),s=this.turn;let lag=[{p:this.p[s],q:this.p[1-s],D:this.D,i,v:[]}];
    while(lag.length){const ny=[];for(const e of lag){if(!e.i)continue;for(const k of bgSkridt(e.p,e.q,e.D)){if(k.i!==e.i)continue;const z=Math.max(0,k.i-k.d),v=[...e.v,k];if(!M.has(z))M.set(z,v);const a=e.p.slice(),b=e.q.slice(),D=e.D.slice();D.splice(D.indexOf(k.d),1);bgFlyt(a,b,k.i,k.d);ny.push({p:a,q:b,D,i:z,v})}}lag=ny}
    return M;
  },
  kast(a=this.terning(),b=this.terning()){this.nytSlag(a,b);this.ph='rul';this.t=0},
  // terningerne ligger klar
  klar(){const [a,b]=this.vis;this.D=a===b?[a,a,a,a]:[a,b];this.brugt=[];this.his=[];this.ph='flyt';this.S=bgSkridt(this.p[this.turn],this.p[1-this.turn],this.D);this.tk=null;this.t=0;this.ingen=!this.S.length;if(this.ingen){const m='Ingen træk!';fx.pop(this.turn?null:m,this.turn?m:null,78,1.1);beep(300,.3,'triangle',.16,160)}else if(a===b)fx.pop(this.turn?null:'To ens!',this.turn?'To ens!':null,84,.9)},
  skridt(k){
    const s=this.turn,p=this.p[s],q=this.p[1-s],n=p[k.i],z=Math.max(0,k.i-k.d),fra=this.fra||this.px(s,k.i,n-1,n);this.fra=null;this.his.push({p:[this.p[0].slice(),this.p[1].slice()],D:this.D.slice(),brugt:this.brugt.slice()});
    const o=25-z,ram=z&&q[o]===1?this.px(1-s,o,0,1):null;bgFlyt(p,q,k.i,k.d);this.D.splice(this.D.indexOf(k.d),1);this.brugt.push(k.d);this.an.push({s,i:z,fra,t:T,d:.3});this.lock=T+.3;beep(230,.09,'triangle',.26,150,.2);
    if(ram){this.an.push({s:1-s,i:25,fra:ram,t:T+.26,d:.5});this.punch[s]=0;fx.burst(ram[0],ram[1],20,[COL[1-s],LITE[1-s],'#fff'],420,10);fx.ring(ram[0],ram[1],'#fff',85,13);fx.shake=8;beep(520,.3,'sawtooth',.1,150,.2);fx.pop(s?null:'Slået hjem!',s?'Slået hjem!':null,70,.8)}
    if(!z){score[s]=p[0];this.punch[s]=0;fx.burst(697,s?170:830,10,[SUN,'#fff'],260,8);beep(660+p[0]*30,.12,'triangle',.2,880+p[0]*30,.2)}
    this.S=bgSkridt(p,q,this.D);
    if(p[0]===15){this.done=true;this.vinder=s;const bg_=q[0]===0&&(q[25]||[19,20,21,22,23,24].some(i=>q[i])),m=bg_?'Backgammon!':q[0]===0?'Gammon!':'Alle er ude!';fx.shake=16;fx.confetti(697,s?200:800,70,rnd(0,6),1000);fx.ring(697,s?200:800,SUN,190,26);fx.pop(m,m,80,2);tune([392,523,659,784,1047],.1);finish(s);overIn=2.5}
  },
  fortryd(){const e=this.his.pop();this.p=e.p;this.D=e.D;this.brugt=e.brugt;score[0]=this.p[0][0];score[1]=this.p[1][0];this.an=[];this.sel=-1;this.S=bgSkridt(this.p[this.turn],this.p[1-this.turn],this.D);beep(500,.1,'triangle',.16,330)},
  naeste(){this.turn=1-this.turn;this.ph='kast';this.t=0;this.sel=-1;this.his=[];this.D=[];this.brugt=[];this.lock=T+.2},
  update(dt){
    this.t+=dt;if(this.done||!this.valgt)return;
    // første slag: én terning hver, og den højeste begynder med begge
    if(this.ph==='start'){if(this.t>.6){const a=this.terning(),b=this.terning();this.nytSlag(a,b);this.ph='starter';this.t=0}return}
    if(this.ph==='starter'){if(this.t<1.7)return;const [a,b]=this.vis;if(a===b){fx.pop('Ens! En gang til','Ens! En gang til',58,.8);this.ph='start';this.t=-.5;return}this.turn=a>b?0:1;const m='Du begynder!';fx.pop(this.turn?null:m,this.turn?m:null,66,1);this.klar();return}
    if(this.ph==='rul'){if(this.t>.85)this.klar();return}
    if(this.ko.length){if(T>=this.lock)this.skridt(this.ko.shift());return}
    const c0=this.turn===this.cpu;if(this.ph==='kast'){if(c0&&this.t>.55)this.kast();return}
    if(this.ph==='flyt'&&this.ingen){if(this.t>1.3)this.naeste();return}
    if(this.ph==='flyt'&&c0){
      if(!this.tk){if(this.his.length){if(T>this.lock+.35)this.naeste();return}const R={};this.tk={R,g:bgVaelg(this.p[this.turn],this.p[1-this.turn],this.D,this.niv,R),t:0,slut:false}}
      const k=this.tk;k.t+=dt;if(!k.slut)k.slut=skakBid(k.g);if(k.t>.7&&(k.slut||k.t>5)){this.ko=k.R.s.slice();this.tk=null}
    }
  },
  tick(dt){this.vt+=dt;this.kt+=dt;if(this.valgt)barTick(this,dt);this.an=this.an.filter(a=>T-a.t<a.d)},
  // en flad brik set fra oven, ens fra begge sider
  billede(s){
    const w=cv.width;if(!this.sp||this.sp.w!==w)this.sp={w};if(this.sp[s])return this.sp[s];const z=Math.ceil(w/W*56),o=document.createElement('canvas');o.width=o.height=z;const old=c;c=o.getContext('2d');c.scale(z/56,z/56);c.translate(28,27);
    disc(0,3.5,24,DARK[s]);const g=c.createRadialGradient(-9,-11,2,0,0,25);g.addColorStop(0,LITE[s]);g.addColorStop(.6,COL[s]);g.addColorStop(1,COL[s]);disc(0,0,23.5,g);c.lineWidth=2.5;c.strokeStyle=DARK[s];c.globalAlpha=.7;c.beginPath();c.arc(0,0,16.5,0,TAU);c.stroke();c.globalAlpha=.55;c.strokeStyle='#fff';c.beginPath();c.arc(0,0,21.5,Math.PI*1.05,Math.PI*1.7);c.stroke();c.globalAlpha=1;
    if(s){star(0,2,10,DARK[1]);star(0,.5,10,'#ffd0bd')}else{disc(0,1.5,8,DARK[0]);disc(0,0,8,'#cfe6ff');disc(0,0,3.6,COL[0])}c=old;return this.sp[s]=o;
  },
  brik(s,x,y,l=0,z=1){oval(x+3+l*.4,y+6+l,23*z,22*z,'rgba(40,10,5,.28)');c.drawImage(this.billede(s),x-28*z,y-28*z-l*.5,56*z,56*z)},
  tern(x,y,n,s,o={}){const z=o.z||1;c.save();c.translate(x,y);c.rotate(o.a||0);c.scale(z,z);c.globalAlpha=o.al===undefined?1:o.al;c.fillStyle='rgba(40,10,5,.3)';rr(-24,-18,54,54,14);c.fill();c.fillStyle=DARK[s];rr(-27,-22,54,54,14);c.fill();c.fillStyle=COL[s];rr(-27,-27,54,53,14);c.fill();c.fillStyle='rgba(255,255,255,.16)';rr(-22,-23,44,20,10);c.fill();
    const d=14,P=[[],[[0,0]],[[-d,-d],[d,d]],[[-d,-d],[0,0],[d,d]],[[-d,-d],[d,-d],[-d,d],[d,d]],[[-d,-d],[d,-d],[0,0],[-d,d],[d,d]],[[-d,-d],[d,-d],[-d,0],[d,0],[-d,d],[d,d]]][n];for(const [a,b] of P)disc(a,b,n===1?7.5:5.6,'#fff');c.restore()},
  draw(){
    const A=this.A;
    bg('backg',()=>{
      c.fillStyle='#7ec850';c.fillRect(0,0,W,H);for(let i=0;i<12;i++)for(let j=0;j<16;j++)if((i+j)%2)star(i*68,j*68,16,'#8ad35d',i+j);
      c.fillStyle='rgba(30,40,0,.35)';rr(6,118,744,784,26);c.fill();c.fillStyle='#4a1c0e';rr(5,112,740,784,26);c.fill();c.fillStyle='#8f4521';rr(5,106,740,784,26);c.fill();c.strokeStyle='#b9683a';c.lineWidth=3;rr(13,114,724,768,20);c.stroke();
      for(const x of [25,369]){c.fillStyle='#f6dfae';c.fillRect(x,130,300,740);for(let i=0;i<6;i++)for(const t of [0,1]){const a=x+i*A,y=t?130:870,d=t?1:-1;c.fillStyle='rgba(90,40,10,.18)';c.beginPath();c.moveTo(a+6,y);c.lineTo(a+A/2+5,y+d*276);c.lineTo(a+A+2,y);c.fill();c.fillStyle=(i+t)%2?'#2f9b6a':'#d9893b';c.beginPath();c.moveTo(a+2,y);c.lineTo(a+A/2,y+d*276);c.lineTo(a+A-2,y);c.fill();c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.moveTo(a+2,y);c.lineTo(a+A/2,y+d*276);c.lineTo(a+A*.36,y);c.fill()}c.fillStyle='rgba(60,20,0,.25)';c.fillRect(x,130,300,6);c.fillRect(x,130,6,740)}
      c.fillStyle='#5f2810';c.fillRect(325,130,44,740);c.fillStyle='#7a3718';c.fillRect(331,130,32,740);for(const y of [220,780]){disc(347,y+2,8,'#8f6000');disc(347,y,8,SUN)}
      for(const y of [130,560]){c.fillStyle='#4a1c0e';rr(675,y,46,310,10);c.fill();c.fillStyle='#38140a';rr(675,y,46,8,4);c.fill()}
    });
    const s=this.turn,min=this.ph==='flyt'&&!this.done&&s!==this.cpu&&!this.ko.length;
    const M=min&&this.sel>=0?this.maal(this.sel):null,h=this.drag?this.at(this.drag):-1;
    if(M)for(const z of M.keys()){if(z===0){c.fillStyle=`rgba(126,224,75,${z===h?.8:.4+.2*Math.sin(T*6)})`;rr(673,s?128:558,50,314,12);c.fill();continue}const a=s?25-z:z,top=a>12,j=top?a-13:12-a,x=25+j*A+(j>5?44:0);c.fillStyle=`rgba(126,224,75,${z===h?.95:.6+.2*Math.sin(T*6)})`;c.beginPath();c.moveTo(x+2,top?130:870);c.lineTo(x+A/2,top?406:594);c.lineTo(x+A-2,top?130:870);c.fill()}
    const kan=min&&this.sel<0?new Set(this.S.map(k=>k.i)):new Set();
    for(const o of [0,1]){const p=this.p[o];for(let i=0;i<26;i++){let n=p[i];const fl=this.an.filter(a=>a.s===o&&a.i===i).length,vis=n-fl;for(let k=0;k<vis;k++){
      const [x,y]=this.px(o,i,k,n);if(i===0){c.fillStyle=DARK[o];rr(677,y-5,42,14,5);c.fill();c.fillStyle=COL[o];rr(677,y-8,42,14,5);c.fill();c.fillStyle='rgba(255,255,255,.35)';rr(681,y-6,34,4,2);c.fill();continue}
      const top=k===vis-1&&o===s,valgt=top&&i===this.sel&&min;if(valgt&&this.drag&&Math.hypot(this.drag.x-this.drag.x0,this.drag.y-this.drag.y0)>8)continue;
      const ind=this.vt<1.4?elastic((this.vt-i*.012-k*.03)/.7):1,won=this.done&&o===this.vinder,l=valgt?9:won?Math.abs(Math.sin(T*8+i))*8:0;this.brik(o,x,y,l,ind);
      if(top&&kan.has(i)){c.strokeStyle='#fff';c.lineWidth=4;c.globalAlpha=.6+.4*Math.sin(T*6);c.beginPath();c.arc(x,y,24+Math.sin(T*6),0,TAU);c.stroke();c.globalAlpha=1}}
      if(i&&vis>5){const [x,y]=this.px(o,i,vis-1,n);c.save();c.translate(x,y);if(o)c.rotate(Math.PI);label(vis,0,0,24,'#fff',DARK[o]);c.restore()}}}
    for(const a of this.an){const n=this.p[a.s][a.i],[x,y]=this.px(a.s,a.i,n-1,n),q=smooth((T-a.t)/a.d);this.brik(a.s,lerp(a.fra[0],x,q),lerp(a.fra[1],y,q),Math.sin(q*Math.PI)*24,1+Math.sin(q*Math.PI)*.12)}
    // terninger og knapper ligger i midten og vender mod den, der har turen
    const st=this.ph==='start'||this.ph==='starter',tk=clamp(this.kt/.75,0,1),rul=tk<1;
    if(st&&this.ph==='starter')both(o=>{const n=this.vis[o],k=1-tk;this.tern(175+this.fs(o)+Math.sin(tk*9)*60*k,500,rul?1+(Math.floor(this.kt*17)*5+n)%6:n,o,{a:k*k*9,z:rul?1:1+(this.vis[o]>this.vis[1-o]?Math.abs(Math.sin(T*6))*.18:0)})});
    else if(this.valgt&&!st&&!this.done){c.save();if(s){c.translate(W,H);c.rotate(Math.PI)}c.translate(this.fs(s),0);
      if(this.ph==='kast'){if(s!==this.cpu){const q=(T*.9)%1;c.strokeStyle='#fff';c.globalAlpha=1-q;c.lineWidth=5;c.beginPath();c.arc(175,500,46+q*30,0,TAU);c.stroke();c.globalAlpha=1;text('Tryk for at slå',522,502,30,'#7a3718')}for(const i of [0,1])this.tern(143+i*64,500,this.vis[i],s,{a:Math.sin(T*3+i)*.08,z:1+Math.sin(T*5)*.04})}
      else{const [a,b]=this.vis,ens=a===b&&!rul,N=ens?4:2,br=this.brugt.slice();for(let i=0;i<N;i++){const n=ens?a:this.vis[i],k=1-tk,j=br.indexOf(n),u=ens?i>=4-br.length:j>=0;if(!ens&&u)br.splice(j,1);const x=175+(i-(N-1)/2)*(ens?60:66);this.tern(x+(rul?Math.sin(tk*9+i*2)*50*k:0),500-(rul?Math.abs(Math.sin(tk*Math.PI*3+i))*30*k:0),rul?1+(Math.floor(this.kt*17)*5+n+i*2)%6:n,s,{a:k*k*(9+i*2),al:u?.35:1,z:u?.82:ens?.92:1})}
        if(min){if(this.his.length)knap(this.KN[0],'#fff','rgba(90,40,10,.5)',INK,false,27);if(!this.S.length&&this.his.length){c.save();c.translate(594,500);const z=1+Math.sin(T*6)*.04;c.scale(z,z);c.translate(-594,-500);knap(this.KN[1],'#7ee04b','#3f9a1c',INK,false,27);c.restore()}}}
      c.restore()}
    if(this.valgt&&!st)both(o=>{if(o===s&&this.ph==='flyt'&&this.his.length&&min)return;text(bgPip(this.p[o])+' øjne tilbage',522+this.fs(o),o===s&&this.ph==='kast'&&s!==this.cpu?546:562,20,'#7a3718')});
    if(this.drag&&this.sel>=0&&Math.hypot(this.drag.x-this.drag.x0,this.drag.y-this.drag.y0)>8)this.brik(s,this.drag.x,this.drag.y+(s?30:-30),20,1.15);
    bars(this,st?'Hvem begynder?':s===this.cpu?'Computeren tænker':this.ph==='kast'?'Slå terningerne!':this.ph==='rul'?'Ruller …':this.ingen?'Ingen træk':!this.S.length?'Tryk Færdig':this.p[s][25]?'Ind på brættet!':'Flyt brikker!');
    if(!this.valgt)skakValgTegn(this.vt);
  },
  scene(){
    c.fillStyle='#4a1c0e';rr(-134,-78,268,166,16);c.fill();c.fillStyle='#8f4521';rr(-134,-82,268,164,16);c.fill();c.fillStyle='#f6dfae';c.fillRect(-124,-72,248,144);for(let i=0;i<5;i++)for(const t of [0,1]){c.fillStyle=(i+t)%2?'#2f9b6a':'#d9893b';const x=-124+i*49.6,y=t?-72:72,d=t?1:-1;c.beginPath();c.moveTo(x+2,y);c.lineTo(x+24.8,y+d*66);c.lineTo(x+47,y);c.fill()}
    const u=T%4,v=(s,i,k,l=0)=>{const x=-99.2+i*49.6,y=s?-50+k*38:50-k*38;oval(x+3,y+6+l,22,20,'rgba(40,10,5,.28)');c.drawImage(this.billede(s),x-26,y-26-l,52,52)};
    v(1,4,0);v(1,4,1);v(1,1,0);v(0,0,0);v(0,0,1);v(0,3,0);const q=u>3.6?1-smooth((u-3.6)/.35):smooth((u-1.1)/.5);v(0,lerp(1,3,q),q>.5?q:0,Math.sin(q*Math.PI)*22);
    const r=clamp(u/.9,0,1),k=1-r;for(const i of [0,1])this.tern(-28+i*56+Math.sin(r*9)*20*k,2-Math.abs(Math.sin(r*9))*20*k,r<1?1+(Math.floor(u*16)*5+i)%6:[5,2][i],0,{a:k*k*9+.1*(i?1:-1),z:.78});
  }
};
