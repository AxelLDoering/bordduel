// ---------- Skak ----------
// Øverst: søgning og valgskærm, som dam og backgammon også bruger. Derefter selve skakreglerne og til sidst spillet.

// Alfa-beta-søgning i små bidder. E er en stilling med gen(kunSlag), make(m), undo(m), eval(), skak(), remis(), slut(ply), orden(m) og tvunget.
// Generatoren giver slip med jævne mellemrum, så billedet aldrig står stille. o: {maxD, stoej}; R fyldes løbende med {m,d,score}
const SKAKMAT=30000;
function* skakSoeg(E,o,R){
  const K1=[],H={},key=m=>E.nr(m);
  const sorter=(L,ply,pv)=>{for(const x of L){const k=key(x.m);x.o=pv===k?1e9:E.orden(x.m)||(K1[ply]===k?9e3:Math.min(8e3,H[k]|0))}return L.sort((a,b)=>b.o-a.o)};
  const liste=(kun,ply,pv)=>sorter(E.gen(kun).map(m=>({m,o:0})),ply,pv);
  function ro(a,b,ply,q){
    if(E.tvunget){const L=liste(true,ply);if(!L.length)return E.eval();for(const {m} of L){if(!E.make(m))continue;const v=-ro(-b,-a,ply+1,q+1);E.undo(m);if(v>=b)return v;if(v>a)a=v}return a}
    const s=E.eval();if(s>=b||q>7)return s;if(s>a)a=s;
    for(const {m} of liste(true,ply)){if(!E.make(m))continue;const v=-ro(-b,-a,ply+1,q+1);E.undo(m);if(v>=b)return v;if(v>a)a=v}
    return a;
  }
  function ned(d,a,b,ply){
    if(E.remis())return 0;if(d<=0)return ro(a,b,ply,0);let n=0,bv=-1e9;
    for(const {m} of liste(false,ply)){if(!E.make(m))continue;n++;const v=-ned(d-1,-b,-a,ply+1);E.undo(m);if(v>bv)bv=v;if(v>a)a=v;if(a>=b)break}
    return n?bv:E.slut(ply);
  }
  function* nedG(d,a,b,ply){
    if(E.remis())return 0;if(d<2&&E.skak()&&ply<14)d++;if(d<2)return ned(d,a,b,ply);yield;let n=0,bv=-1e9;
    for(const {m} of liste(false,ply)){
      if(!E.make(m))continue;n++;
      // sene, rolige træk ses først efter ét lag tættere på
      let v;const rolig=n>4&&d>2&&!E.orden(m)&&!E.skak();if(rolig)v=-(yield* nedG(d-2,-a-1,-a,ply+1));if(!rolig||v>a)v=-(yield* nedG(d-1,-b,-a,ply+1));
      E.undo(m);if(v>bv)bv=v;if(v>a)a=v;if(a>=b){if(!E.orden(m)){const k=key(m);K1[ply]=k;H[k]=(H[k]|0)+d*d}break}
    }
    return n?bv:E.slut(ply);
  }
  let pv=null;
  for(let d=1;d<=o.maxD;d++){
    let a=-1e9;const L=liste(false,0,pv);
    for(const {m} of L){
      if(!E.make(m))continue;let v=-(yield* nedG(d-1,-1e9,o.stoej?1e9:-a,1));E.undo(m);if(o.stoej&&Math.abs(v)<SKAKMAT-99)v+=Math.random()*o.stoej;
      if(v>a){a=v;R.m=m;R.d=d;R.score=v}
    }
    pv=R.m?key(R.m):null;if(Math.abs(a)>SKAKMAT-99)break;
  }
}
// kører en generator i højst ms millisekunder; giver true, når den er færdig
function skakBid(gen,ms=7){const t=performance.now();do{if(gen.next().done)return true}while(performance.now()-t<ms);return false}

// valgskærm: to spillere eller mod computeren. Den, der trykker på en sværhedsgrad, er selv spilleren
const SKAKVALG=[{x:375,y:662,w:470,h:78,t:'To spillere'},{x:205,y:800,w:150,h:72,t:'Let'},{x:375,y:800,w:166,h:72,t:'Mellem'},{x:548,y:800,w:156,h:72,t:'Svær'}];
// giver null eller {cpu:-1|side, niv:0-2}
function skakValgTryk(p){const s=sideOf(p.y),i=SKAKVALG.findIndex(b=>hit(b,own(p,s)));if(i<0)return null;beep(560,.08,'triangle',.2,840);return i?{cpu:1-s,niv:i-1}:{cpu:-1,niv:0}}
function skakValgTegn(t){
  c.fillStyle='rgba(7,50,30,.55)';c.fillRect(0,0,W,H);
  both(s=>{const z=elastic((t-s*.06)/.7);c.save();c.translate(375,705);c.scale(z,z);c.translate(-375,-705);
    c.fillStyle='rgba(5,30,18,.4)';rr(80,546,590,330,44);c.fill();c.fillStyle=DARK[s];rr(80,538,590,326,44);c.fill();c.fillStyle='#fffdf2';rr(80,530,590,322,44);c.fill();
    blob(140,582+Math.sin(T*3+s)*3,30,s,{rot:0,noShadow:true,look:[60,40]});text('Hvem spiller du mod?',400,584,34,INK);knap(SKAKVALG[0],COL[s],DARK[s],'#fff',false,34);text('eller mod computeren',375,739,25,'#5b7a69');
    for(let i=1;i<4;i++)knap(SKAKVALG[i],['','#7ee04b','#ffd21f','#ff9a1f'][i],['','#3f9a1c','#c08a00','#b85e00'][i],INK,false,30);c.restore()});
}

// ---------- skakregler ----------
// felt = række*16+linje. Hvid er 1, sort er -1. 1 bonde, 2 springer, 3 løber, 4 tårn, 5 dronning, 6 konge
const SKAKTAL=(()=>{let x=88172645;const r=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x|0};const a=new Int32Array(13*128+40);for(let i=0;i<a.length;i++)a[i]=r();return a})();
const SKAKN=[33,31,18,14,-33,-31,-18,-14],SKAKK=[1,-1,16,-16,15,17,-15,-17],SKAKV=[0,100,320,330,500,900,0];
// feltværdier set fra hvids side, bageste række nederst
const SKAKPST=(()=>{
  const P={1:'0 0 0 0 0 0 0 0 50 50 50 50 50 50 50 50 12 14 22 32 32 22 14 12 4 6 12 26 26 12 6 4 0 0 4 22 22 4 0 0 4 -4 -8 2 2 -8 -4 4 4 10 10 -20 -20 10 10 4 0 0 0 0 0 0 0 0',
  2:'-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 12 15 15 12 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -40 -30 -30 -30 -30 -40 -50',
  3:'-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 10 10 10 10 0 -10 -10 10 10 10 10 10 10 -10 -10 8 0 0 0 0 8 -10 -20 -10 -14 -10 -10 -14 -10 -20',
  4:'0 0 0 0 0 0 0 0 8 12 12 12 12 12 12 8 -4 0 0 0 0 0 0 -4 -4 0 0 0 0 0 0 -4 -4 0 0 0 0 0 0 -4 -4 0 0 0 0 0 0 -4 -4 0 0 0 0 0 0 -4 0 0 3 6 6 3 0 0',
  5:'-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 0 0 5 5 5 5 0 -5 -10 5 5 5 5 5 0 -10 -10 0 5 0 0 0 0 -10 -20 -10 -10 -5 -5 -10 -10 -20',
  6:'-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -20 -20 -20 -20 -10 16 16 -4 -8 -8 -4 16 16 20 30 12 0 0 10 32 20',
  7:'-50 -40 -30 -20 -20 -30 -40 -50 -30 -20 -10 0 0 -10 -20 -30 -30 -10 20 30 30 20 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 20 30 30 20 -10 -30 -30 -30 0 0 0 0 -30 -30 -50 -30 -30 -30 -30 -30 -30 -50'};
  const o={};for(const k in P){const a=P[k].split(' ').map(Number),b=o[k]=new Int16Array(128);for(let r=0;r<8;r++)for(let f=0;f<8;f++)b[r*16+f]=a[(7-r)*8+f]}return o;
})();
// træk er ét tal: fra | til<<7 | forvandling<<14 | art<<17 (1 dobbeltskridt, 2 en passant, 3 rokade)
const skakFra=m=>m&127,skakTil=m=>m>>7&127,skakPr=m=>m>>14&7,skakArt=m=>m>>17;
class SkakStilling{
  constructor(fen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'){
    this.b=new Int8Array(128);this.k=[0,0];this.mg=this.eg=this.ph=0;this.h=0;this.st=[];this.hist=[];this.bo=new Int8Array(16);
    const [br,t,ro,ep,ha]=fen.split(' ');br.split('/').forEach((l,i)=>{let f=0;for(const q of l){if(q>'0'&&q<'9')f+=+q;else{const p='pnbrqk'.indexOf(q.toLowerCase())+1;this.saet((7-i)*16+f++,q<'a'?p:-p)}}});
    this.t=t==='w'?1:-1;this.ro=0;'KQkq'.split('').forEach((q,i)=>{if(ro.includes(q))this.ro|=1<<i});this.ep=ep&&ep!=='-'?(ep.charCodeAt(1)-49)*16+ep.charCodeAt(0)-97:-1;this.ha=+ha||0;if(this.t<0)this.h^=SKAKTAL[1700];this.hist.push(this.noegle());
  }
  kopi(){const e=Object.create(SkakStilling.prototype);Object.assign(e,this);e.b=this.b.slice();e.bo=this.bo.slice();e.k=this.k.slice();e.st=[];e.hist=this.hist.slice();return e}
  noegle(){return this.h^SKAKTAL[1664+this.ro]^(this.ep>=0?SKAKTAL[1684+(this.ep&7)]:0)}
  saet(n,p){this.b[n]=p;const s=p>0?1:-1,a=s*p,q=s>0?n:n^112;this.mg+=s*(SKAKV[a]+SKAKPST[a][q]);this.eg+=s*(SKAKV[a]+(a===6?SKAKPST[7][q]:a===1?(q>>4)*9:SKAKPST[a][q]));this.ph+=a===5?4:a===4?2:a===2||a===3?1:0;if(a===6)this.k[s>0?0:1]=n;if(a===1)this.bo[(n&7)+(s>0?0:8)]++;this.h^=SKAKTAL[(p+6)*128+n]}
  tag(n){const p=this.b[n],s=p>0?1:-1,a=s*p,q=s>0?n:n^112;this.b[n]=0;this.mg-=s*(SKAKV[a]+SKAKPST[a][q]);this.eg-=s*(SKAKV[a]+(a===6?SKAKPST[7][q]:a===1?(q>>4)*9:SKAKPST[a][q]));this.ph-=a===5?4:a===4?2:a===2||a===3?1:0;if(a===1)this.bo[(n&7)+(s>0?0:8)]--;this.h^=SKAKTAL[(p+6)*128+n]}
  // er felt n truet af side s?
  truet(n,s){
    const b=this.b;for(const d of [15,17]){const q=n-s*d;if(!(q&136)&&b[q]===s)return true}
    for(let i=0;i<8;i++){const q=n+SKAKN[i];if(!(q&136)&&b[q]===2*s)return true}
    for(let i=0;i<8;i++){const d=SKAKK[i],l=i<4?4:3;let q=n+d;if(!(q&136)&&b[q]===6*s)return true;while(!(q&136)){const p=b[q];if(p){if(p===l*s||p===5*s)return true;break}q+=d}}
    return false;
  }
  skak(){return this.truet(this.k[this.t>0?0:1],-this.t)}
  gen(kun){
    const b=this.b,t=this.t,L=[];
    for(let n=0;n<120;n++){if(n&136){n+=7;continue}const p=b[n]*t;if(p<=0)continue;
      if(p===1){
        const r=n>>4,sidst=t>0?r===6:r===1,put=(m,art)=>{if(sidst)for(const x of [5,2,4,3])L.push(n|m<<7|x<<14);else L.push(n|m<<7|art<<17)},f=n+16*t;
        if(!b[f]&&(!kun||sidst)){put(f,0);if(!kun&&r===(t>0?1:6)&&!b[f+16*t])put(f+16*t,1)}
        for(const d of [15,17]){const q=n+d*t;if(q&136)continue;if(b[q]*t<0)put(q,0);else if(q===this.ep)put(q,2)}
      }else if(p===2||p===6){const D=p===2?SKAKN:SKAKK;for(let i=0;i<8;i++){const q=n+D[i];if(!(q&136)&&(kun?b[q]*t<0:b[q]*t<=0))L.push(n|q<<7)}}
      else{const i0=p===3?4:0,i1=p===4?4:8;for(let i=i0;i<i1;i++){let q=n+SKAKK[i];while(!(q&136)){const x=b[q]*t;if(x>0)break;if(x<0||!kun)L.push(n|q<<7);if(x<0)break;q+=SKAKK[i]}}}
    }
    if(!kun&&this.ro){const e=t>0?4:116,k=t>0?1:4,l=t>0?2:8;
      if(this.ro&(k|l)&&!this.truet(e,-t)){if(this.ro&k&&!b[e+1]&&!b[e+2]&&!this.truet(e+1,-t))L.push(e|(e+2)<<7|3<<17);if(this.ro&l&&!b[e-1]&&!b[e-2]&&!b[e-3]&&!this.truet(e-1,-t))L.push(e|(e-2)<<7|3<<17)}}
    return L;
  }
  make(m){
    const a=skakFra(m),z=skakTil(m),art=skakArt(m),pr=skakPr(m),t=this.t,b=this.b,p=b[a],sl=art===2?z-16*t:z,x=b[sl];
    this.st.push(x,this.ro,this.ep,this.ha);if(x)this.tag(sl);this.tag(a);this.saet(z,pr?pr*t:p);
    if(art===3){const h=z>a,f=h?a+3:a-4,g=h?a+1:a-1;this.tag(f);this.saet(g,4*t)}
    const M=n=>n===0?2:n===7?1:n===112?8:n===119?4:n===4?3:n===116?12:0;this.ro&=~(M(a)|M(z));
    // en passant gemmes kun, når en bonde står klar til at slå
    this.ep=-1;if(art===1&&(!(z+1&136)&&b[z+1]===-t||!(z-1&136)&&b[z-1]===-t))this.ep=a+16*t;
    this.ha=x||p*t===1?0:this.ha+1;this.t=-t;this.h^=SKAKTAL[1700];this.hist.push(this.noegle());
    if(this.truet(this.k[t>0?0:1],-t)){this.undo(m);return false}return true;
  }
  undo(m){
    const a=skakFra(m),z=skakTil(m),art=skakArt(m),t=-this.t,p=this.b[z];this.hist.pop();this.ha=this.st.pop();this.ep=this.st.pop();this.ro=this.st.pop();const x=this.st.pop();
    this.t=t;this.h^=SKAKTAL[1700];if(art===3){const h=z>a,f=h?a+3:a-4,g=h?a+1:a-1;this.tag(g);this.saet(f,4*t)}
    this.tag(z);this.saet(a,skakPr(m)?t:p);if(x)this.saet(art===2?z-16*t:z,x);
  }
  lovlige(){return this.gen(false).filter(m=>{if(!this.make(m))return false;this.undo(m);return true})}
  // for lidt materiel til mat: kun konger, en enkelt let officer eller kun løbere på samme farve
  fattig(){let l=0,s=0,f=0;for(let n=0;n<120;n++){if(n&136){n+=7;continue}const a=Math.abs(this.b[n]);if(a===1||a===4||a===5)return false;if(a===2)s++;if(a===3){l++;f|=1<<((n>>4)+n&1)}}return s+l<=1||s===0&&f!==3}
  gentaget(){const k=this.hist[this.hist.length-1];let n=0;for(let i=this.hist.length-1,j=0;i>=0&&j<=this.ha;i-=2,j+=2)if(this.hist[i]===k)n++;return n}
  remis(){if(this.ha>=100)return true;if(this.ha>3&&this.gentaget()>1)return true;return this.ph<=1&&this.fattig()}
  slut(ply){return this.skak()?-SKAKMAT+ply:0}
  nr(m){return m}
  orden(m){const z=skakTil(m),x=Math.abs(this.b[z]),p=Math.abs(this.b[skakFra(m)]);return (x?1e4+SKAKV[x]*10-SKAKV[p]/10:0)+(skakPr(m)===5?2e4:0)+(skakArt(m)===2?1e4:0)}
  eval(){
    const b=this.b,bo=this.bo,f=Math.min(24,this.ph);let v=(this.mg*f+this.eg*(24-f))/24,l0=0,l1=0;
    for(let n=0;n<120;n++){if(n&136){n+=7;continue}const p=b[n];if(!p)continue;const x=n&7;
      if(p===1||p===-1){const e=p>0?8:0,o=8-e,r=p>0?n>>4:7-(n>>4);let fri=true;for(let i=-1;i<2&&fri;i++){if(x+i<0||x+i>7||!bo[e+x+i])continue;for(let q=n+16*p+i;!(q&136);q+=16*p)if(b[q]===-p){fri=false;break}}if(fri)v+=p*[0,5,8,18,35,62,105,0][r]*(f<12?1.4:.8);if(bo[o+x]>1)v-=p*7;if(!(x&&bo[o+x-1])&&!(x<7&&bo[o+x+1]))v-=p*9}
      else if(p===4){if(!bo[x])v+=bo[8+x]?9:18}else if(p===-4){if(!bo[8+x])v-=bo[x]?9:18}else if(p===3)l0++;else if(p===-3)l1++;
    }
    if(l0>1)v+=30;if(l1>1)v-=30;
    // jag den ensomme konge ud til kanten i slutspillet
    if(f<10&&Math.abs(v)>350){const s=v>0?1:-1,e=this.k[s>0?1:0],o=this.k[s>0?0:1],d=(n)=>Math.max(3-(n&7),(n&7)-4)+Math.max(3-(n>>4),(n>>4)-4);v+=s*(d(e)*12+(14-Math.abs((e&7)-(o&7))-Math.abs((e>>4)-(o>>4)))*5)}
    return this.t>0?v:-v;
  }
}
// ---------- spillet ----------
const SKAKNAVN=['','bonden','springeren','løberen','tårnet','dronningen','kongen'];
const skak={name:'Skak',rule:'Fang den andens konge! Tryk på en brik for at se, hvor den kan gå hen, eller træk den. Brikkerne vender sig mod den, der har turen. I kan spille mod hinanden eller mod computeren.',goal:0,tile:['#3f7fd6','#1b437f','#fff'],
  C:77,X:67,Y:192,cpu:-1,
  init(){
    barInit(this);this.hvid=this.hvid===undefined?0:1-this.hvid;this.valgt=false;this.cpu=-1;this.vt=0;this.turn=this.hvid;this.E=new SkakStilling();this.nyListe();
    this.b={};for(let n=0;n<128;n++)if(!(n&136)&&this.E.b[n])this.b[n]={p:this.E.b[n],x:0,y:0,t:-9,t0:T+.05*(n&7)+Math.random()*.2};
    this.sel=-1;this.id=null;this.drag=null;this.last=null;this.taget=[];this.fjernet=[[],[]];this.pr=null;this.vend=this.turn;this.tk=null;this.lock=0;this.ck=false;this.uro=0;
  },
  side(p){return p>0?this.hvid:1-this.hvid},
  nyListe(){this.L=this.E.lovlige()},
  rk(n){return this.hvid?[7-(n&7),n>>4]:[n&7,7-(n>>4)]},
  mid(n){const [i,j]=this.rk(n);return[this.X+(i+.5)*this.C,this.Y+(j+.5)*this.C]},
  at(p){const i=Math.floor((p.x-this.X)/this.C),j=Math.floor((p.y-this.Y)/this.C);if(i<0||j<0||i>7||j>7)return-1;return this.hvid?j*16+7-i:(7-j)*16+i},
  prKnapper(){return[5,4,3,2].map((p,i)=>({p,x:177+i*132,y:690,w:116,h:116}))},
  down(p){
    if(!this.valgt){const v=skakValgTryk(p);if(v){this.valgt=true;this.cpu=v.cpu;this.niv=v.niv;this.vend=v.cpu>=0?1-v.cpu:this.turn;this.lock=T+.25}return}
    if(this.done||T<this.lock||this.turn===this.cpu)return;
    if(this.pr){const q=own(p,this.turn),b=this.prKnapper().find(b=>hit(b,q));if(b){const m=this.pr.L.find(m=>skakPr(m)===b.p);this.pr=null;this.flyt(m)}else if(Math.abs(q.y-690)>120){this.pr=null;this.sel=-1}return}
    if(this.id!==null)return;const n=this.at(p);this.id=p.id;this.drag=null;
    if(n>=0&&this.b[n]&&this.side(this.b[n].p)===this.turn){this.sel=n;this.drag={x:p.x,y:p.y,x0:p.x,y0:p.y};beep(420,.05,'triangle',.13,560)}
  },
  move(p){if(p.id===this.id&&this.drag){this.drag.x=p.x;this.drag.y=p.y}},
  up(p,cancel){
    if(p.id!==this.id)return;this.id=null;const d=this.drag;this.drag=null;if(cancel||this.sel<0||this.done)return;const n=this.at(p);if(n===this.sel)return;
    const L=this.L.filter(m=>skakFra(m)===this.sel&&skakTil(m)===n);
    if(!L.length){if(!d||Math.hypot(d.x-d.x0,d.y-d.y0)>20)beep(150,.12,'sawtooth',.1);if(!d)this.sel=-1;return}
    const fra=d?[(p.x-this.X)/this.C-.5,(p.y-this.Y)/this.C-.5]:null;if(L.length>1){this.pr={L,n,t:T};beep(660,.15,'triangle',.2,990);return}this.flyt(L[0],fra);
  },
  flyt(m,fra){
    const a=skakFra(m),z=skakTil(m),art=skakArt(m),t=this.E.t,s=this.turn,o=1-s,sl=art===2?z-16*t:z,q=this.b[a],x=this.b[sl],[i,j]=this.rk(a);
    this.E.make(m);if(x){delete this.b[sl];this.taget.push({p:x.p,n:sl,t:T+.2});this.fjernet[s].push(Math.abs(x.p));this.fjernet[s].sort((a,b)=>b-a);score[s]+=[0,1,3,3,5,9][Math.abs(x.p)];this.punch[s]=0;const [cx,cy]=this.mid(sl);fx.burst(cx,cy,18,[COL[o],LITE[o],'#fff'],400,10);fx.ring(cx,cy,'#fff',75,12);fx.shake=Math.abs(x.p)>3?9:5;tune([600,800],.07)}
    delete this.b[a];this.b[z]=q;q.x=fra?fra[0]:i;q.y=fra?fra[1]:j;q.t=T;this.sel=-1;this.last=[a,z];this.lock=T+.3;beep(230,.09,'triangle',.26,150,.12);
    if(art===3){const h=z>a,f=h?a+3:a-4,g=h?a+1:a-1,r=this.b[f],[u,v]=this.rk(f);delete this.b[f];this.b[g]=r;r.x=u;r.y=v;r.t=T+.12;beep(300,.09,'triangle',.22,200,.25)}
    if(skakPr(m)){q.p=skakPr(m)*t;q.ny=T;const [cx,cy]=this.mid(z);fx.confetti(cx,cy,30,rnd(0,6),620);fx.ring(cx,cy,SUN,110,16);tune([523,659,784,1047],.08)}
    this.turn=o;this.tk=null;this.uro=0;this.nyListe();this.ck=this.E.skak();if(this.cpu<0)this.vend=o;
    if(!this.L.length){if(this.ck)this.slut(s,'Skakmat!');else this.remis('Pat! Ingen træk');return}
    if(this.E.fattig()){this.remis('For få brikker');return}if(this.E.gentaget()>=3){this.remis('Samme stilling igen');return}if(this.E.ha>=100){this.remis('50 træk uden slag');return}
    if(this.ck){const [cx,cy]=this.mid(this.E.k[this.E.t>0?0:1]);fx.ring(cx,cy,'#ff3b4e',95,14);fx.pop(this.cpu===0?null:'Skak!',this.cpu===1?null:'Skak!',96,.9);beep(700,.16,'triangle',.22,900,.12)}
  },
  remis(msg){this.done=true;fx.pop(msg,msg,54,1.8);tune([523,466,440],.16);finish(2);overIn=2.4},
  slut(s,msg){this.done=true;this.vinder=s;this.matT=T;const [x,y]=this.mid(this.E.k[this.E.t>0?0:1]);fx.shake=16;fx.confetti(x,y,70,rnd(0,6),1000);fx.ring(x,y,SUN,190,26);fx.pop(msg,msg,96,2.2);tune([392,523,659,784,1047],.1);finish(s);overIn=2.8},
  // computeren: tænker i bidder på 7 ms pr. billede og flytter, når tiden er gået
  taenk(dt){
    if(!this.tk){const o=[{maxD:1,stoej:130,tid:.7},{maxD:3,stoej:36,tid:1.2},{maxD:20,stoej:0,tid:2.8}][this.niv],q=this.niv===2&&this.E.hist.length<7?{maxD:3,stoej:24,tid:1.2}:o,R={};this.tk={t:0,o:q,R,g:skakSoeg(this.E.kopi(),q,R),slut:this.L.length===1}}
    const k=this.tk;k.t+=dt;if(!k.slut)k.slut=skakBid(k.g);const nok=k.slut?.65:k.o.tid;if(k.t<nok)return;
    // de første lag skal være færdige, også hvis tiden er gået
    if(!k.slut&&(k.R.d||0)<Math.min(2,k.o.maxD)&&k.t<6)return;const m=k.R.m===undefined?this.L[0]:k.R.m;this.flyt(this.L.includes(m)?m:this.L[0]);
  },
  update(dt){if(!this.valgt||this.done)return;if(this.turn===this.cpu&&T>this.lock+.1)this.taenk(dt)},
  tick(dt){this.vt+=dt;if(this.valgt)barTick(this,dt);this.taget=this.taget.filter(q=>T-q.t<.6);
    // brikkerne drejer rundt mod den, der har turen
    const m=this.vend?Math.PI:0;this.dr=this.dr===undefined?m:lerp(this.dr,m,1-Math.exp(-(this.done?0:9)*dt))},
  // omrids i et felt på 100 x 100, foden nederst
  form(a){
    const fod=()=>{c.moveTo(-27,36);c.quadraticCurveTo(-28,24,-18,22);c.lineTo(18,22);c.quadraticCurveTo(28,24,27,36);c.quadraticCurveTo(0,42,-27,36);c.closePath()},krop=(b,y)=>{c.moveTo(-18,24);c.quadraticCurveTo(-b,10,-b,y);c.lineTo(b,y);c.quadraticCurveTo(b,10,18,24);c.closePath()},kr=(x,y,r)=>{c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)};
    c.beginPath();fod();
    if(a===1){krop(8,-2);kr(0,-12,18)}
    if(a===2){c.moveTo(-18,24);c.bezierCurveTo(-18,10,-3,8,-4,-4);c.quadraticCurveTo(-12,6,-24,4);c.quadraticCurveTo(-34,1,-31,-8);c.quadraticCurveTo(-24,-20,-13,-29);c.lineTo(-10,-43);c.quadraticCurveTo(-3,-41,2,-34);c.bezierCurveTo(26,-31,28,0,18,24);c.closePath()}
    if(a===3){krop(9,2);c.moveTo(0,-39);c.bezierCurveTo(24,-20,22,4,0,5);c.bezierCurveTo(-22,4,-24,-20,0,-39);c.closePath();kr(0,-40,5.5)}
    if(a===4){krop(14,-14);c.moveTo(-23,-10);c.lineTo(-23,-37);c.lineTo(-12,-37);c.lineTo(-12,-30);c.lineTo(-5.5,-30);c.lineTo(-5.5,-37);c.lineTo(5.5,-37);c.lineTo(5.5,-30);c.lineTo(12,-30);c.lineTo(12,-37);c.lineTo(23,-37);c.lineTo(23,-10);c.quadraticCurveTo(0,-4,-23,-10);c.closePath()}
    if(a===5){krop(11,0);c.moveTo(-19,2);c.lineTo(-31,-27);c.lineTo(-15,-14);c.lineTo(-13,-35);c.lineTo(0,-17);c.lineTo(13,-35);c.lineTo(15,-14);c.lineTo(31,-27);c.lineTo(19,2);c.quadraticCurveTo(0,8,-19,2);c.closePath();for(const [x,y] of [[-31,-29],[-13,-38],[13,-38],[31,-29]])kr(x,y,5)}
    if(a===6){krop(11,0);c.moveTo(-16,3);c.bezierCurveTo(-34,-10,-24,-28,0,-19);c.bezierCurveTo(24,-28,34,-10,16,3);c.quadraticCurveTo(0,8,-16,3);c.closePath();c.moveTo(-4,-18);c.lineTo(-4,-29);c.lineTo(-13,-29);c.lineTo(-13,-37);c.lineTo(-4,-37);c.lineTo(-4,-46);c.lineTo(4,-46);c.lineTo(4,-37);c.lineTo(13,-37);c.lineTo(13,-29);c.lineTo(4,-29);c.lineTo(4,-18);c.closePath()}
  },
  // brikkerne tegnes én gang og genbruges som små billeder
  billede(a,s){
    const w=cv.width;if(!this.sp||this.sp.w!==w)this.sp={w};const k=a+'-'+s;if(this.sp[k])return this.sp[k];const z=Math.ceil(w/W*100),o=document.createElement('canvas');o.width=o.height=z;const old=c;c=o.getContext('2d');c.scale(z/100,z/100);c.translate(50,53);c.scale(.94,.94);c.lineJoin=c.lineCap='round';
    c.translate(0,4);this.form(a);c.strokeStyle='#fff';c.lineWidth=9;c.stroke();c.translate(0,-4);this.form(a);c.stroke();c.translate(0,4);this.form(a);c.strokeStyle=c.fillStyle=DARK[s];c.lineWidth=4;c.stroke();c.fill();c.translate(0,-4);this.form(a);c.stroke();
    const g=c.createLinearGradient(-22,-30,20,36);g.addColorStop(0,LITE[s]);g.addColorStop(.42,COL[s]);g.addColorStop(1,COL[s]);c.fillStyle=g;c.fill();
    c.save();c.clip();c.globalAlpha=.32;oval(-15,-2,5,30,'#fff',.12);c.globalAlpha=.28;oval(0,37,30,8,DARK[s]);c.restore();
    c.strokeStyle=DARK[s];c.lineWidth=3.5;c.beginPath();if(a!==2){c.moveTo(-15,20);c.quadraticCurveTo(0,25,15,20)}if(a===3){c.moveTo(4,-31);c.lineTo(11,-22)}if(a===2){c.moveTo(7,-29);c.quadraticCurveTo(20,-18,16,6)}c.stroke();if(a===5||a===6){c.strokeStyle=SUN;c.lineWidth=5;c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(0,6,17,0);c.stroke()}
    // øjne, så hver brik er en lille figur
    const E={1:[0,-13,7],2:[-8,-20,0],3:[0,-13,7],4:[0,-20,8],5:[0,-7,8],6:[0,-9,8]}[a];for(const q of a===2?[0]:[-1,1]){const x=E[0]+q*E[2],y=E[1];oval(x,y,5.4,6.6,'#fff');disc(x+(a===2?-1.4:0),y+.8,3.2,'#10231a');disc(x-1.2,y-1,1.1,'#fff')}
    if(a===1||a===4){c.strokeStyle='#10231a';c.lineWidth=2.2;c.beginPath();c.arc(0,E[1]+6,4,.4,Math.PI-.4);c.stroke()}if(a===2)disc(-26,-5,1.8,'#10231a');
    c=old;return this.sp[k]=o;
  },
  brik(a,s,x,y,z,rot,l=0){if(l>=0){oval(x+4+l*.4,y+14+l,z*.32,z*.2,'rgba(40,25,5,.28)')}c.save();c.translate(x,y);c.rotate(rot);c.drawImage(this.billede(a,s),-z/2,-z/2,z,z);c.restore()},
  draw(){
    const {C,X,Y}=this,E=8*C,rot=this.dr||0;
    bg('skak'+this.hvid,()=>{
      c.fillStyle='#ffd21f';c.fillRect(0,0,W,H);for(let i=0;i<12;i++)for(let j=0;j<16;j++)if((i+j)%2){c.save();c.translate(i*68,j*68);c.rotate(Math.PI/4);c.fillStyle='#ffdc4a';c.fillRect(-15,-15,30,30);c.restore()}
      c.fillStyle='rgba(60,35,0,.3)';rr(X-24,Y-10,E+56,E+50,30);c.fill();c.fillStyle='#0c6a38';rr(X-28,Y-20,E+56,E+58,30);c.fill();c.fillStyle='#22a957';rr(X-28,Y-28,E+56,E+56,30);c.fill();
      for(let r=0;r<8;r++)for(let f=0;f<8;f++){const [i,j]=this.rk(r*16+f);c.fillStyle=(r+f)%2?'#fdf6d8':'#a9d36a';c.fillRect(X+i*C,Y+j*C,C+.5,C+.5)}
      for(let i=0;i<8;i++){const f=this.hvid?7-i:i,b='abcdefgh'[f],r=this.hvid?i+1:8-i;text(b,X+(i+.5)*C,Y+E+14,18,'#d9f7c4');text(r,X-14,Y+(i+.5)*C,18,'#d9f7c4');c.save();c.translate(X+(i+.5)*C,Y-13);c.rotate(Math.PI);text(b,0,0,18,'#d9f7c4');c.restore();c.save();c.translate(X+E+14,Y+(i+.5)*C);c.rotate(Math.PI);text(r,0,0,18,'#d9f7c4');c.restore()}
      c.fillStyle='rgba(40,60,5,.18)';c.fillRect(X,Y,E,6);c.fillRect(X,Y,6,E);
    });
    if(this.last)for(const n of this.last){const [x,y]=this.mid(n);c.fillStyle='rgba(255,176,0,.45)';c.fillRect(x-C/2,y-C/2,C,C)}
    const kn=this.E.k[this.E.t>0?0:1];if(this.ck){const [x,y]=this.mid(kn),g=c.createRadialGradient(x,y,6,x,y,C*.62);g.addColorStop(0,'rgba(255,40,60,.95)');g.addColorStop(1,'rgba(255,40,60,0)');c.globalAlpha=.65+.35*Math.sin(T*8);c.fillStyle=g;c.fillRect(x-C/2,y-C/2,C,C);c.globalAlpha=1}
    if(this.sel>=0&&!this.done){const [x,y]=this.mid(this.sel),h=this.drag?this.at(this.drag):-1;c.fillStyle='rgba(255,255,255,.7)';c.fillRect(x-C/2,y-C/2,C,C);const set=new Set();
      for(const m of this.L){if(skakFra(m)!==this.sel)continue;const n=skakTil(m);if(set.has(n))continue;set.add(n);const [a,b]=this.mid(n);if(n===h){c.fillStyle='rgba(31,165,82,.55)';c.fillRect(a-C/2,b-C/2,C,C)}if(this.b[n]||skakArt(m)===2){c.strokeStyle='#ff5a1f';c.lineWidth=6;c.beginPath();c.arc(a,b,C*.42+Math.sin(T*7)*2,0,TAU);c.stroke()}else{disc(a,b+2,11,'#0c6a38');disc(a,b,11+1.5*Math.sin(T*5+n),'#1fa552')}}}
    for(const q of this.taget){const [x,y]=this.mid(q.n),z=clamp((T-q.t)/.4,0,1);c.globalAlpha=1-z;this.brik(Math.abs(q.p),this.side(q.p),x,y-z*30,C*1.12*(1-z*.5),rot+z*3,-1);c.globalAlpha=1}
    let top=null;
    for(let r=0;r<8;r++)for(let f=0;f<8;f++){
      const n=this.vend?r*16+f:(7-r)*16+f,m=this.hvid?119-n:n,p=this.b[m];if(!p)continue;let [x,y]=this.mid(m);const a=Math.abs(p.p),s=this.side(p.p),q=smooth((T-p.t)/.3),ind=p.t0?elastic((T-p.t0)/.7):1,nyk=p.ny?elastic((T-p.ny)/.8):1;
      if(m===this.sel&&this.drag&&Math.hypot(this.drag.x-this.drag.x0,this.drag.y-this.drag.y0)>8){const d=this.drag;top=()=>this.brik(a,s,d.x,d.y+(this.vend?34:-34),C*1.38,rot,22);continue}
      if(q<1&&p.t>0){x=lerp(X+(p.x+.5)*C,x,q);y=lerp(Y+(p.y+.5)*C,y,q)}
      const mat=this.done&&this.vinder!==undefined&&m===kn&&this.ck,won=this.done&&this.ck&&!mat&&s===this.vinder,hop=won?Math.abs(Math.sin(T*8+m))*9:m===this.sel?7:q<1&&p.t>0?Math.sin(q*Math.PI)*(a===2?26:10):0,rys=m===kn&&this.ck&&!mat?Math.sin(T*30)*1.6:0,op=this.vend?1:-1,fald=mat?bounce((T-this.matT-.35)/.8)*1.5:0;
      const g=()=>this.brik(a,s,x+rys,y+op*hop,C*1.12*ind*nyk,rot+fald,hop);if(q<1&&p.t>0||m===this.sel)top=g;else g();
    }
    if(top)top();
    // de brikker, hver spiller har slået
    both(s=>{const L=this.fjernet[s];if(!L.length)return;const w=Math.min(34,520/L.length);L.forEach((a,i)=>this.brik(a,1-s,375+(i-(L.length-1)/2)*w,868,44,0,-1))});
    if(this.pr){const s=this.turn;c.save();if(s){c.translate(W,H);c.rotate(Math.PI)}const z=elastic((T-this.pr.t)/.6);c.fillStyle='rgba(7,50,30,.45)';c.fillRect(0,0,W,H);c.translate(375,680);c.scale(z,z);c.translate(-375,-680);c.fillStyle=DARK[s];rr(88,560,574,226,40);c.fill();c.fillStyle='#fffdf2';rr(88,552,574,224,40);c.fill();text('Hvad skal bonden blive?',375,594,32,INK);for(const b of this.prKnapper()){c.fillStyle='#c08a00';rr(b.x-58,b.y-50,116,116,24);c.fill();c.fillStyle=SUN;rr(b.x-58,b.y-58,116,116,24);c.fill();this.brik(b.p,s,b.x,b.y-4,104,0,-1)}c.restore()}
    bars(this,this.turn===this.cpu?'Computeren tænker'+'...'.slice(0,1+(T*3|0)%3):this.ck?'Red din konge!':'Din tur!');
    if(!this.valgt)skakValgTegn(this.vt);
  },
  scene(){
    c.fillStyle='#0c6a38';rr(-132,-52,264,136,16);c.fill();for(let i=0;i<4;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#a9d36a':'#fdf6d8';c.fillRect(-124+i*62,-48+j*62,62,62)}
    const u=T%4,q=smooth((u-.7)/.5),t=u>3.6?1-smooth((u-3.6)/.35):q,z=u>1.1&&u<3.6?clamp((u-1.1)/.35,0,1):0,v=(a,s,x,y,r=0,l=0)=>this.brikTegn(a,s,x,y-l,76,r,l);
    v(6,1,93,-22,z*0+(u>1.3&&u<3.6?Math.sin(T*26)*.07:0));v(1,1,31,-22);if(z<1){c.globalAlpha=1-z;v(4,1,-31,-22-z*20,z*2);c.globalAlpha=1}v(6,0,-93,38);v(2,0,lerp(31,-31,t),lerp(38,-22,t),0,Math.sin(t*Math.PI)*26);
  },
  // menuens lærred er lille, så her tegnes ud fra et fast billede
  brikTegn(a,s,x,y,z,rot,l){oval(x+4,y+15+l,z*.32,z*.18,'rgba(40,25,5,.28)');c.save();c.translate(x,y);c.rotate(rot);c.drawImage(this.billede(a,s),-z/2,-z/2,z,z);c.restore()}
};
