// ---------- Slotsbelejring ----------
// Hver spiller har sin egen lille verden, set fra egen side, med tyngdekraft ned mod egen kant.
// Et skud flyver op forbi skyerne i midten og falder ned i den andens verden.
const SLG=900,SLJ=880,SLX=[205,722],SLK=460,SLV=[88,842];// tyngde, jordens højde, byggepladsens sider, kongens plads, slyngens plads
const SLT=[{n:'Sten',w:56,h:56,d:1.7,a:4},{n:'Planke',w:132,h:24,d:.75,a:4},{n:'Søjle',w:30,h:92,d:1.2,a:5}];
const SLA=[['Sten',99],['Bombe',2],['Tre små',2]];
// kasse: midte, vinkel, halve mål, omvendt masse og inerti
function slotKrop(x,y,w,h,d,o={}){const m=w*h*d/1000,b={x,y,a:0,vx:0,vy:0,w:0,hw:w/2,hh:h/2,im:d?1/m:0,iI:d?12/(m*(w*w+h*h)):0,r:Math.hypot(w,h)/2};return Object.assign(b,o)}
function slotKugle(x,y,r,d,o={}){const m=Math.PI*r*r*d/1000;return Object.assign({x,y,a:0,vx:0,vy:0,w:0,rund:true,r,im:1/m,iI:2/(m*r*r)},o)}
const slotN=(b,i)=>{const C=Math.cos(b.a),S=Math.sin(b.a);return i===0?[C,S]:i===1?[-S,C]:i===2?[-C,-S]:[S,-C]};
// berøringspunkter mellem to kroppe; normalen peger fra A mod B
function slotKontakt(A,B){
  if(Math.hypot(A.x-B.x,A.y-B.y)>A.r+B.r+1)return[];
  if(A.rund&&B.rund){const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1;return d<A.r+B.r?[{x:A.x+dx/d*A.r,y:A.y+dy/d*A.r,nx:dx/d,ny:dy/d,sep:d-A.r-B.r,id:98}]:[]}
  if(A.rund){return slotKontakt(B,A).map(k=>{k.nx=-k.nx;k.ny=-k.ny;return k})}
  if(B.rund){
    const C=Math.cos(A.a),S=Math.sin(A.a),dx=B.x-A.x,dy=B.y-A.y,lx=dx*C+dy*S,ly=-dx*S+dy*C;let px=clamp(lx,-A.hw,A.hw),py=clamp(ly,-A.hh,A.hh),nx=lx-px,ny=ly-py,d=Math.hypot(nx,ny);
    if(d>B.r)return[];if(d<1e-6){const ex=A.hw-Math.abs(lx),ey=A.hh-Math.abs(ly);if(ex<ey){nx=lx<0?-1:1;ny=0;d=-ex;px=nx*A.hw}else{nx=0;ny=ly<0?-1:1;d=-ey;py=ny*A.hh}}else{nx/=d;ny/=d}
    return[{x:A.x+px*C-py*S,y:A.y+px*S+py*C,nx:nx*C-ny*S,ny:nx*S+ny*C,sep:d-B.r,id:99}]}
  // to kasser: find den flade med mindst overlap, og klip den modsatte kant mod den
  let bs=-1e9,bf=0,ba=true;
  for(const q of [0,1]){const P=q?B:A,Q=q?A:B,C=Math.cos(Q.a),S=Math.sin(Q.a);for(let i=0;i<4;i++){const [nx,ny]=slotN(P,i),s=(Q.x-P.x)*nx+(Q.y-P.y)*ny-(i%2?P.hh:P.hw)-Math.abs(nx*C+ny*S)*Q.hw-Math.abs(-nx*S+ny*C)*Q.hh;if(s>0)return[];if(s>bs+(q?.6:0)){bs=s;bf=i;ba=!q}}}
  const R=ba?A:B,I=ba?B:A,[nx,ny]=slotN(R,bf),hr=bf%2?R.hh:R.hw,ht=bf%2?R.hw:R.hh,tx=-ny,ty=nx;let mf=0,md=1e9;for(let i=0;i<4;i++){const [x,y]=slotN(I,i),d=x*nx+y*ny;if(d<md){md=d;mf=i}}
  const [ix,iy]=slotN(I,mf),ih=mf%2?I.hh:I.hw,iw=mf%2?I.hw:I.hh,cx=I.x+ix*ih,cy=I.y+iy*ih;let p=[[cx-iy*iw,cy+ix*iw],[cx+iy*iw,cy-ix*iw]];
  for(const k of [1,-1]){const d=p.map(q=>k*((q[0]-R.x)*tx+(q[1]-R.y)*ty)-ht);if(d[0]>0&&d[1]>0)return[];if(d[0]>0||d[1]>0){const u=d[0]/(d[0]-d[1]),m=[lerp(p[0][0],p[1][0],u),lerp(p[0][1],p[1][1],u)];if(d[0]>0)p[0]=m;else p[1]=m}}
  const L=[];p.forEach((q,i)=>{const s=(q[0]-R.x)*nx+(q[1]-R.y)*ny-hr;if(s<=0)L.push({x:q[0]-nx*s/2,y:q[1]-ny*s/2,nx:ba?nx:-nx,ny:ba?ny:-ny,sep:s,id:(ba?0:32)+bf*8+mf*2+i})});return L;
}
// ét skridt: kræfter, berøringer, impulser og bevægelse
function slotSkridt(v,h){
  const B=v.B,n=B.length;for(let i=0;i<n;i++){B[i].nr=i;if(B[i].im)B[i].vy+=SLG*h}
  const K=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=B[i],b=B[j];if(!a.im&&!b.im)continue;const L=slotKontakt(a,b);for(const k of L){k.a=a;k.b=b;k.key=(a.uid*4096+b.uid)*128+k.id;K.push(k)}}
  const G=new Map();
  for(const k of K){
    const {a,b,nx,ny}=k,ax=k.x-a.x,ay=k.y-a.y,bx=k.x-b.x,by=k.y-b.y;k.ax=ax;k.ay=ay;k.bx=bx;k.by=by;const an=ax*ny-ay*nx,bn=bx*ny-by*nx,at=ax*nx+ay*ny,bt=bx*nx+by*ny,im=a.im+b.im;
    k.mn=1/(im+a.iI*an*an+b.iI*bn*bn);k.mt=1/(im+a.iI*at*at+b.iI*bt*bt);k.bias=Math.min(420,-.18/h*Math.min(0,k.sep+.5));const g=v.K.get(k.key);k.pn=g?g.pn:0;k.pt=g?g.pt:0;
    const vn=(b.vx-b.w*by-a.vx+a.w*ay)*nx+(b.vy+b.w*bx-a.vy-a.w*ax)*ny;k.hop=!g&&vn<-160&&(a.rund||b.rund)?-vn*.18:0;slotTryk(k,k.pn*nx-k.pt*ny,k.pn*ny+k.pt*nx);G.set(k.key,k);
  }
  for(let q=0;q<10;q++)for(const k of K){
    const {a,b,nx,ny}=k;let dx=b.vx-b.w*k.by-a.vx+a.w*k.ay,dy=b.vy+b.w*k.bx-a.vy-a.w*k.ax;let p=k.mn*(-(dx*nx+dy*ny)+Math.max(k.bias,k.hop)),g=k.pn;k.pn=Math.max(0,g+p);p=k.pn-g;slotTryk(k,p*nx,p*ny);
    dx=b.vx-b.w*k.by-a.vx+a.w*k.ay;dy=b.vy+b.w*k.bx-a.vy-a.w*k.ax;p=k.mt*-(-dx*ny+dy*nx);g=k.pt;const m=k.pn*.62;k.pt=clamp(g+p,-m,m);p=k.pt-g;slotTryk(k,-p*ny,p*nx);
  }
  v.K=G;let fart=0;for(const b of B){if(!b.im)continue;b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h;b.w*=b.rund?.985:.998;fart=Math.max(fart,Math.hypot(b.vx,b.vy)+Math.abs(b.w)*25)}
  v.ro=fart<9?v.ro+h:0;return K;
}
function slotTryk(k,px,py){const {a,b}=k;a.vx-=a.im*px;a.vy-=a.im*py;a.w-=a.iI*(k.ax*py-k.ay*px);b.vx+=b.im*px;b.vy+=b.im*py;b.w+=b.iI*(k.bx*py-k.by*px)}
const slot={name:'Slotsbelejring',rule:'Byg en borg af klodserne, så din konge er i sikkerhed. Skyd så på skift: Træk bagud, og slip. Skuddet falder ned på den andens borg fra oven! Den, der først rammer kongen tre gange, vinder.',goal:3,tile:['#5aa9e6','#1f5c94','#fff'],
  init(){
    this.uid=0;this.V=[0,1].map(()=>{const v={B:[],K:new Map(),ro:0};this.til(v,slotKrop(375,SLJ+100,2400,200,0));this.til(v,slotKrop(-60,300,100,2400,0));this.til(v,slotKrop(810,300,100,2400,0));v.k=this.til(v,slotKrop(SLK,SLJ-23,46,46,1.1,{konge:true}));return v});
    this.lager=[0,1].map(()=>SLT.map(t=>t.a));this.vend=[0,1].map(()=>[0,0,0]);this.klar=[false,false];this.hold=[null,null];this.ph='byg';this.turn=this.start=1-(this.start||0);this.am=[0,1].map(()=>SLA.map(a=>a[1]));this.valg=[0,0];this.pa=[1,1];this.punch=[9,9];this.sig=null;this.fl=[];this.t=0;this.nr=0;this.ramt=[9,9];this.stoev=0;this.done=false;
  },
  til(v,b){b.uid=++this.uid;v.B.push(b);v.ro=0;return b},
  // felterne i bunden, mens der bygges
  plads:i=>({x:78+i*122,y:944,w:104,h:78}),
  KH:{x:475,y:944,w:128,h:62,t:'Hjælp'},KK:{x:642,y:944,w:164,h:70,t:'Klar!'},
  form(s,i){const t=SLT[i];return this.vend[s][i]?[t.h,t.w]:[t.w,t.h]},
  down(p){
    const s=sideOf(p.y),q=own(p,s);
    if(this.ph==='byg'){
      if(this.klar[s]||this.hold[s])return;if(hit(this.KK,q)){this.klar[s]=true;tune([523,784],.08);if(this.klar[1-s])this.krig();return}if(hit(this.KH,q))return this.hjaelp(s);
      for(let i=0;i<3;i++)if(hit(this.plads(i),q)){if(!this.lager[s][i])return beep(150,.1,'square',.1);this.lager[s][i]--;const [w,h]=this.form(s,i);this.hold[s]={id:p.id,i,w,h,x:q.x,y:q.y,x0:q.x,y0:q.y,flyt:false,a:0};beep(420,.06,'triangle',.15,560);return}
      const v=this.V[s];for(let j=v.B.length-1;j>=0;j--){const b=v.B[j];if(b.t===undefined)continue;const C=Math.cos(b.a),S=Math.sin(b.a),dx=q.x-b.x,dy=q.y-b.y;if(Math.abs(dx*C+dy*S)<Math.max(b.hw,20)+4&&Math.abs(-dx*S+dy*C)<Math.max(b.hh,20)+4){v.B.splice(j,1);v.ro=0;const lod=Math.abs(Math.sin(b.a))>.7;this.hold[s]={id:p.id,i:b.t,w:lod?b.hh*2:b.hw*2,h:lod?b.hw*2:b.hh*2,x:q.x,y:q.y,x0:q.x,y0:q.y,flyt:true};beep(420,.06,'triangle',.15,560);return}}
      return;
    }
    if(this.ph!=='sigt'||s!==this.turn||this.sig)return;for(let i=0;i<3;i++)if(hit(this.knapA(i),q)){if(this.am[s][i]>0){this.valg[s]=i;beep(500+i*90,.07,'triangle',.18)}else beep(150,.1,'square',.1);return}
    if(q.y<880)this.sig={id:p.id,x:q.x,y:q.y,cx:q.x,cy:q.y};
  },
  knapA:i=>({x:250+i*124,y:948,w:112,h:66}),
  move(p){for(const s of [0,1]){const q=own(p,s),h=this.hold[s];if(h&&h.id===p.id){h.x=q.x;h.y=q.y;if(Math.hypot(q.x-h.x0,q.y-h.y0)>14)h.flyt=true}}if(this.sig&&this.sig.id===p.id){const q=own(p,this.turn);this.sig.cx=q.x;this.sig.cy=q.y}},
  up(p,af){
    for(const s of [0,1]){const h=this.hold[s];if(!h||h.id!==p.id)continue;this.hold[s]=null;
      if(!h.flyt&&!af){this.lager[s][h.i]++;if(h.w!==h.h){this.vend[s][h.i]^=1;beep(600,.06,'triangle',.15,800)}continue}
      if(h.y>905||!this.saet(s,h.i,h.x,h.y-62,h.w,h.h)){this.lager[s][h.i]++;beep(260,.1,'triangle',.12,180)}}
    if(this.sig&&this.sig.id===p.id){const q=this.sigtet();this.sig=null;if(!af&&q)this.skyd(this.turn,q.vx,q.vy)}
  },
  // sætter en klods på det nærmeste frie sted lige over fingeren
  frit(s,x,y,w,h){const v=this.V[s];x=clamp(x,SLX[0]+w/2,SLX[1]-w/2);y=clamp(y,540,SLJ-h/2-.2);const b=slotKrop(x,y,w-1,h-1,1);for(;y>520;y-=5){b.y=y;if(!v.B.some(o=>slotKontakt(o,b).length))return[x,y]}return null},
  saet(s,i,x,y,w,h){const f=this.frit(s,x,y,w,h);if(!f)return false;this.til(this.V[s],slotKrop(f[0],f[1],w,h,SLT[i].d,{t:i,ny:0}));beep(210,.09,'square',.09,130);return true},
  hjaelp(s){
    const v=this.V[s];v.B=v.B.filter(b=>b.t===undefined);v.ro=0;Object.assign(v.k,{x:SLK,y:SLJ-23,a:0,vx:0,vy:0,w:0});this.lager[s]=[0,0,0];tune([440,554,659],.07);const k=Math.random()<.5?1:-1,J=SLJ,X=d=>SLK+d*k,P=(i,d,y,ve)=>{const t=SLT[i];this.til(v,slotKrop(X(d),J-y,ve?t.h:t.w,ve?t.w:t.h,t.d,{t:i,ny:0}))};
    P(2,-50,46);P(2,50,46);P(1,0,104.2);P(0,-110,28);P(0,110,28);P(1,-3,128.4);P(2,-110,102);P(2,110,102);P(0,0,168.6);P(1,0,208.8);P(1,0,233);P(0,-168,28);P(2,154,46);
  },
  krig(){this.ph='skift';this.t=0;for(const v of this.V)v.k.a=Math.abs(v.k.a)<.3?0:v.k.a;fx.pop('Til kamp!','Til kamp!',110,1.2);tune([392,523,659,784],.1)},
  sigtet(){const g=this.sig;let dx=g.x-g.cx,dy=g.y-g.cy;const d=Math.hypot(dx,dy);if(d<22)return null;const k=clamp((d-22)/190,0,1),v=780+k*680;return{vx:dx/d*v,vy:dy/d*v,k,ux:dx/d,uy:dy/d}},
  skyd(s,vx,vy){
    const i=this.valg[s];this.am[s][i]--;this.nr++;this.ph='flyv';this.t=0;this.ko=[];this.traf=false;const r=17+Math.min(12,Math.max(0,(this.nr>>1)-5)*2);
    if(i===2)for(const o of [-1,0,1])this.ko.push({x:SLV[0],y:SLV[1],vx:vx+o*62,vy:vy+Math.abs(o)*12,r:12,d:6,i});else this.ko.push({x:SLV[0],y:SLV[1],vx,vy,r:i?19:r,d:i?3:5,i});this.valg[s]=0;beep(180,.25,'sawtooth',.12,620);this.slyng=0;
  },
  update(dt){
    this.t+=dt;const s=this.turn;
    if(this.ph==='byg'){for(const v of this.V)this.koer(v,dt);return}
    if(this.ph==='skift'){for(const v of this.V)this.koer(v,dt);if(this.t>1.1){this.ph='sigt';this.t=0}return}
    if(this.ph==='sigt'){for(const v of this.V)this.koer(v,dt);return}
    const v=this.V[1-s];this.slyng=(this.slyng||0)+dt;
    for(const k of this.ko)if(!k.b&&!k.vaek){k.vy+=SLG*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;if(k.x<-30||k.x>780||k.y>SLJ-10)k.vaek=true;if(k.y<500){const r=k.r;k.b=this.til(v,slotKugle(W-k.x,H-k.y,r,k.d,{vx:-k.vx,vy:-k.vy,bold:true,bombe:k.i===1,spor:[]}))}}
    this.koer(v,dt,true);if(this.ko.some(k=>!k.b&&!k.vaek))return;if(this.lt===undefined||this.t<this.lt)this.lt=this.t;
    if(winner>=0)return;const ude=this.ko.every(k=>k.vaek),gaaet=this.t-this.lt;if(ude&&gaaet>.3||gaaet>1.6&&(v.ro>.25||gaaet>5.5)){
      for(const b of v.B)if(b.bold)fx.burst(...this.abs(1-s,b.x,b.y),6,['#d9dfe6','#fff'],160,8);v.B=v.B.filter(b=>!b.bold);v.ro=0;this.lt=undefined;if(ude)fx.pop(s?null:'Forbi!',s?'Forbi!':null,80,.8);this.turn=1-s;this.ph='sigt';this.t=0;if((this.nr>>1)===6&&this.nr%2===0)fx.pop('Større sten!','Større sten!',78,1.1)}
  },
  abs:(s,x,y)=>s?[W-x,H-y]:[x,y],
  koer(v,dt,skud){
    const s=this.V.indexOf(v);if(v.ro>.6)return;const n=Math.max(1,Math.ceil(dt*120-.01));
    for(let i=0;i<n;i++){
      const K=slotSkridt(v,dt/n);let bang=null;
      for(const k of K){const a=k.a,b=k.b,hr=Math.max(a.bold?1:0,b.bold?1:0);const im=k.pn*Math.max(a.im,b.im);
        if(im>150&&this.stoev<=0){this.stoev=.05;const st=k.pn*Math.min(a.im||9,b.im||9);beep(a.t===1||b.t===1?240:140,.08,'square',clamp(im/5000,.03,.14),70);if(im>300)fx.burst(...this.abs(s,k.x,k.y),4,['#efe2c4','#d9cba8','#fff'],150,7)}
        if(!skud)continue;const bo=a.bombe?a:b.bombe?b:null;if(bo&&!(a.nyt||b.nyt))bang=bo;
        if((a.konge||b.konge)&&k.pn*v.k.im>280)this.kongen(1-s,s);
        for(const p of [a,b])if(p.t===1&&!p.halv&&k.pn*p.im>620)p.knaek=true}
      if(bang)this.bang(v,s,bang);
      for(const p of v.B.filter(b=>b.knaek)){v.B.splice(v.B.indexOf(p),1);const C=Math.cos(p.a),S=Math.sin(p.a);for(const k of [-1,1]){const l=p.hw>p.hh,w=l?p.hw:p.hw*2,h=l?p.hh*2:p.hh,ox=l?k*p.hw/2:0,oy=l?0:k*p.hh/2;this.til(v,slotKrop(p.x+ox*C-oy*S,p.y+ox*S+oy*C,w-1,h-1,SLT[1].d,{t:1,halv:k,a:p.a,vx:p.vx,vy:p.vy,w:p.w+k*1.5}))}fx.burst(...this.abs(s,p.x,p.y),9,['#ffc65c','#a9661c','#fff'],280,8);beep(700,.07,'square',.12,160)}
    }
  },
  bang(v,s,bo){
    v.B.splice(v.B.indexOf(bo),1);v.ro=0;const [x,y]=this.abs(s,bo.x,bo.y);fx.burst(x,y,46,['#ff9a1f',SUN,'#fff','#5a4a40'],680,17);fx.ring(x,y,'#fff',190,30);fx.ring(x,y,'#ff9a1f',130,20);fx.shake=24;fx.stop=.05;beep(110,.6,'sawtooth',.24,28);
    for(const b of v.B){if(!b.im)continue;const dx=b.x-bo.x,dy=b.y-bo.y,d=Math.hypot(dx,dy)||1;if(d>190)continue;const k=(1-d/190)*2300*Math.min(1,b.im*1.4);b.vx+=dx/d*k;b.vy+=dy/d*k-k*.25;b.w+=rnd(-5,5)*(1-d/190);if(b.konge&&d<92)this.kongen(1-s,s);if(b.t===1&&!b.halv&&d<70)b.knaek=true}
  },
  kongen(skytte,s){if(this.traf||winner>=0)return;this.traf=true;this.punch[skytte]=0;this.ramt[s]=0;const k=this.V[s].k,[x,y]=this.abs(s,k.x,k.y);fx.ring(x,y,COL[s],160,24);fx.burst(x,y,26,[SUN,'#fff',LITE[s]],520,12);fx.confetti(x,y,24,s?Math.PI/2:-Math.PI/2,800);fx.shake=16;if(score[skytte]<2)fx.pop(skytte?'Av!':'Fuldtræffer!',skytte?'Fuldtræffer!':'Av!',84,1.3);tune([523,659,784,1047],.08);point(skytte)},
  tick(dt){this.stoev-=dt;for(const s of [0,1]){this.punch[s]+=dt;this.ramt[s]+=dt;this.pa[s]=lerp(this.pa[s],this.ph==='byg'||this.turn===s?1:0,1-Math.exp(-10*dt))}
    if(this.ph==='flyv')for(const b of this.V[1-this.turn].B)if(b.bold){b.spor.push([b.x,b.y]);if(b.spor.length>9)b.spor.shift()}
    for(const v of this.V)for(const b of v.B)if(b.ny!==undefined)b.ny+=dt},
  klods(i,w,h,halv){
    const st=i!==1,A=i===0?'#c3ccd8':i===1?'#f0a94a':'#e8dcc0',B=i===0?'#7c8798':i===1?'#a9661c':'#a8946a',L=i===0?'#e6ebf2':i===1?'#ffcf82':'#fff6de',r=Math.min(8,w/4,h/4);
    c.fillStyle=B;rr(-w/2,-h/2,w,h,r);c.fill();c.fillStyle=A;rr(-w/2+2.5,-h/2+2.5,w-5,h-5,r*.8);c.fill();c.fillStyle=L;if(w>=h){rr(-w/2+6,-h/2+5,w-12,Math.min(6,h*.2),2.5);c.fill()}else{rr(-w/2+5,-h/2+6,Math.min(6,w*.2),h-12,2.5);c.fill()}
    c.strokeStyle=B;c.lineWidth=2.5;c.lineCap='round';c.beginPath();
    if(i===0){c.moveTo(-w/2+4,2);c.lineTo(w/2-4,2);c.moveTo(4,-h/2+4);c.lineTo(4,2);c.moveTo(-9,2);c.lineTo(-9,h/2-4)}
    else if(i===1){if(w>=h){c.moveTo(-w*.3,3);c.lineTo(w*.08,3);c.moveTo(w*.2,5);c.lineTo(w*.34,5)}else{c.moveTo(3,-h*.3);c.lineTo(3,h*.08);c.moveTo(5,h*.2);c.lineTo(5,h*.34)}}
    else if(h>w)for(const k of [-1,1]){c.moveTo(-w/2+4,k*(h/2-15));c.lineTo(w/2-4,k*(h/2-15))}else for(const k of [-1,1]){c.moveTo(k*(w/2-15),-h/2+4);c.lineTo(k*(w/2-15),h/2-4)}
    c.stroke();
  },
  bold(x,y,r,i,a){c.save();c.translate(x,y);disc(0,3,r,i===1?'#0d1017':'#59636f');disc(0,0,r,i===1?'#2b303c':'#98a3b1');c.save();c.rotate(a);if(i!==1){disc(r*.3,r*.25,r*.22,'#7c8798');disc(-r*.4,r*.35,r*.15,'#7c8798')}else{c.strokeStyle='#c98a3c';c.lineWidth=5;c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(4,-r-9,11,-r-9);c.stroke();star(12,-r-10,8+Math.sin(T*30)*2,SUN,T*9)}c.restore();oval(-r*.35,-r*.4,r*.28,r*.17,'rgba(255,255,255,.6)',-.6);c.restore()},
  // slyngen på jorden til venstre
  slynge(s){
    const g=this.sig&&this.turn===s?this.sigtet():null,[x,y]=SLV,laden=this.ph==='sigt'&&this.turn===s;let px=x,py=y;if(g){px=x-g.ux*(16+g.k*34);py=y-g.uy*(16+g.k*34)}
    oval(x+4,SLJ+2,46,9,'rgba(40,60,20,.3)');const gaffel=(f,col,o)=>{c.strokeStyle=col;c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(x+o,SLJ-2);c.lineTo(x+o,y+20);c.quadraticCurveTo(x+o+f*24,y+16,x+o+f*24,y-12);c.stroke()};
    gaffel(1,'#7a470c',2);gaffel(1,'#c07a2c',0);if(laden){c.strokeStyle='#5a2a1a';c.lineWidth=7;c.beginPath();c.moveTo(x+24,y-10);c.lineTo(px,py);c.stroke();const i=this.valg[s];if(i===2)for(const o of [-1,0,1])this.bold(px+o*11,py-(o?0:8),10,2,0);else this.bold(px,py,17,i,0);c.strokeStyle='#8a4526';c.lineWidth=7;c.beginPath();c.moveTo(px,py+4);c.lineTo(x-24,y-10);c.stroke()}else{c.strokeStyle='#8a4526';c.lineWidth=6;c.beginPath();c.moveTo(x-24,y-10);c.quadraticCurveTo(x,y+12,x+24,y-10);c.stroke()}
    gaffel(-1,'#7a470c',2);gaffel(-1,'#c07a2c',0);
    if(g){let qx=x,qy=y,vx=g.vx,vy=g.vy;for(let i=0;i<200;i++){const h=1/60;vy+=(qy>500?1:-1)*SLG*h;qx+=vx*h;qy+=vy*h;if(qy<395||qy>SLJ||qx<0||qx>W)break;if(i%4===2){const z=7-Math.min(4,i*.09);disc(qx,qy+2,z+1.5,'rgba(20,50,90,.35)');disc(qx,qy,z,'#fff')}}}
  },
  draw(){
    bg('slot',()=>{
      both(s=>{const g=c.createLinearGradient(0,500,0,880);g.addColorStop(0,'#bfe9ff');g.addColorStop(1,s?'#ffc9a8':'#7cc8f5');c.fillStyle=g;c.fillRect(0,499,W,501);
        disc(630,600,34,'rgba(255,255,255,.35)');disc(630,600,24,'#fff6c8');c.fillStyle=s?'#e8a07e':'#9ad3f2';c.beginPath();c.moveTo(0,880);c.lineTo(0,790);c.lineTo(110,700);c.lineTo(210,790);c.lineTo(330,680);c.lineTo(470,800);c.lineTo(600,710);c.lineTo(750,800);c.lineTo(750,880);c.fill();
        c.fillStyle='#8fd65a';c.beginPath();c.moveTo(0,890);c.lineTo(0,830);c.quadraticCurveTo(200,780,400,835);c.quadraticCurveTo(580,870,750,815);c.lineTo(750,890);c.fill();for(const [x,y,z] of [[170,812,1],[690,834,.9],[40,826,.8]]){c.fillStyle='#8a5a2b';c.fillRect(x-4*z,y,8*z,20*z);disc(x,y-10*z,20*z,'#1f8f47');disc(x-4*z,y-15*z,14*z,'#2fae5c')}
        c.fillStyle='#5b3413';c.fillRect(0,884,W,130);c.fillStyle='#2c9f4a';c.fillRect(0,880,W,16);c.fillStyle='#5fd06a';c.fillRect(0,878,W,8);c.fillStyle='#e9d9a8';rr(SLX[0]-6,879,SLX[1]-SLX[0]+12,9,4);c.fill()});
      // skyerne i midten, hvor op bliver til ned
      let q=9;const r=()=>(q=q*16807%2147483647)/2147483647;for(const [col,o,z] of [['rgba(90,150,200,.35)',9,1],['#fff',0,1],['#eaf7ff',0,.55]])for(let q0=0,i=0;i<17;i++){q=9+i*977;disc(i*47,500+(r()-.5)*18+o,(26+r()*22)*z,col)}
    });
    both(s=>{
      const v=this.V[s],byg=this.ph==='byg',H0=this.hold[s];
      if(byg&&!this.klar[s]&&H0){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=4;c.setLineDash([12,10]);rr(SLX[0]-4,545,SLX[1]-SLX[0]+8,336,16);c.stroke();c.setLineDash([])}
      this.slynge(s);
      for(const b of v.B)if(b.t!==undefined){c.save();c.translate(b.x+4,b.y+7);c.rotate(b.a);c.fillStyle='rgba(20,50,70,.2)';rr(-b.hw,-b.hh,b.hw*2,b.hh*2,5);c.fill();c.restore()}
      for(const b of v.B){
        if(b.t!==undefined){const z=b.ny<.35?1+.12*Math.exp(-9*b.ny)*Math.cos(b.ny*30):1;c.save();c.translate(b.x,b.y);c.rotate(b.a);c.scale(z,2-z);this.klods(b.t,b.hw*2,b.hh*2,b.halv);c.restore()}
        else if(b.bold){b.spor.forEach((t,i)=>{c.globalAlpha=i/22;disc(t[0],t[1],b.r*(.4+i/16),'#fff')});c.globalAlpha=1;this.bold(b.x,b.y,b.r,b.bombe?1:0,b.a)}
      }
      const k=v.k,fare=this.ph==='flyv'&&this.turn!==s;c.save();c.translate(k.x,k.y);c.rotate(k.a);oval(3,24,24,5,'rgba(20,50,30,.25)');blob(0,1,21,s,{rot:0,noShadow:true,crown:true,mood:winner===1-s?'svimmel':this.ramt[s]<1.6?'ked':this.ramt[1-s]<1.6?'jubel':fare?'bange':'glad',tears:this.ramt[s]<1.6,sy:1-.25*Math.exp(-6*this.ramt[s])*Math.cos(this.ramt[s]*20),look:[0,fare?-60:0]});c.restore();
      if(this.ph==='flyv'&&this.turn===s)for(const q of this.ko)if(!q.b&&!q.vaek)this.bold(q.x,q.y,q.r,q.i,q.x*.05);
      if(H0){const f=H0.flyt&&H0.y<=905?this.frit(s,H0.x,H0.y-62,H0.w,H0.h):null;if(f){c.globalAlpha=.35;c.fillStyle='#fff';rr(f[0]-H0.w/2,f[1]-H0.h/2,H0.w,H0.h,6);c.fill();c.globalAlpha=1;c.save();c.translate(f[0],f[1]-4);c.rotate(Math.sin(T*9)*.03);this.klods(H0.i,H0.w,H0.h);c.restore()}else{c.save();c.translate(H0.x,H0.y-(H0.flyt?62:0));if(!H0.flyt)c.scale(.6,.6);c.globalAlpha=.7;this.klods(H0.i,H0.w,H0.h);c.restore();c.globalAlpha=1}}
      this.panel(s,byg);
    });
  },
  panel(s,byg){
    c.fillStyle=DARK[s];rr(12,896,726,140,28);c.fill();c.fillStyle=COL[s];rr(12,902,726,140,28);c.fill();
    if(byg&&!this.klar[s]){
      for(let i=0;i<3;i++){const b=this.plads(i),n=this.lager[s][i],[w,h]=this.form(s,i);c.fillStyle='rgba(0,0,0,.2)';rr(b.x-b.w/2,b.y-b.h/2,b.w,b.h,16);c.fill();if(!n)c.globalAlpha=.3;c.save();c.translate(b.x-8,b.y);const z=Math.min(66/w,62/h,.75);c.scale(z,z);this.klods(i,w,h);c.restore();c.globalAlpha=1;disc(b.x+36,b.y-24,15,n?'#fff':'rgba(255,255,255,.4)');text(n,b.x+36,b.y-23,21,INK)}
      knap(this.KH,LITE[s],DARK[s],'#fff',false,27);const tom=this.lager[s].every(n=>!n);if(tom){c.save();const z=1+.03*Math.sin(T*6);c.translate(this.KK.x,this.KK.y);c.scale(z,z);c.translate(-this.KK.x,-this.KK.y)}knap(this.KK,SUN,'#8a5a00',INK,false,33);if(tom)c.restore();
      if(this.hold[s]===null&&this.lager[s].every((n,i)=>n===SLT[i].a)){const u=outBack(this.t*2);c.save();c.translate(375,640);c.scale(u,u);label('Byg din borg!',0,0,50,'#fff',DARK[s]);label('Træk en klods op. Tryk på den for at vende den.',0,46,22,'#fff',DARK[s]);c.restore()}return}
    const me=this.turn===s&&this.ph!=='byg'&&winner<0,liv=3-score[1-s];blob(58,952-(me&&this.ph==='sigt'?Math.abs(Math.sin(T*5))*7:0),29,s,{rot:0,noShadow:true,mood:this.punch[s]<1.2?'jubel':this.punch[1-s]<1.2?'ked':me||this.ph!=='sigt'?'glad':'sover'});
    for(let i=0;i<3;i++){const x=640+i*31,y=952,z=i===liv&&this.ramt[s]<.5?1+this.ramt[s]*2:1;c.save();c.translate(x,y);c.scale(z,z);c.fillStyle=i<liv?'#fff':'rgba(0,0,0,.25)';c.beginPath();c.moveTo(0,12);c.bezierCurveTo(-20,-3,-12,-17,0,-7);c.bezierCurveTo(12,-17,20,-3,0,12);c.fill();c.restore()}
    if(byg){text('Venter på den anden …',350,953,30,'#fff');return}
    if(me&&this.ph==='sigt'){for(let i=0;i<3;i++){const b=this.knapA(i),n=this.am[s][i],on=this.valg[s]===i;c.globalAlpha=n?1:.35;c.fillStyle=on?SUN:'rgba(255,255,255,.22)';rr(b.x-b.w/2,b.y-b.h/2,b.w,b.h,18);c.fill();if(i===2)for(const o of [-1,0,1])this.bold(b.x-16+o*17,b.y+(o?5:-7),9,2,0);else this.bold(b.x-(i?12:0),b.y+(i?5:0),i?16:18,i,0);if(i)text(n+'×',b.x+34,b.y+2,23,on?INK:'#fff');c.globalAlpha=1}
      if(!this.sig){const u=.75+.25*Math.sin(T*4);c.globalAlpha=u;label(this.nr<2?'Træk bagud, og slip!':'Din tur!',375,600,38,'#fff',DARK[s]);c.globalAlpha=1}}
    else text(winner===s?'Sejr!':winner>=0?'Øv …':this.ph==='skift'?'Gør klar!':me?'Se det flyve!':this.ph==='flyv'?'Pas på!':'Den anden sigter',365,953,33,'#fff');
  },
  scene(){
    c.fillStyle='#8fd65a';c.beginPath();c.ellipse(0,78,150,34,0,0,TAU);c.fill();const u=T%3.4,h=u>1.1?Math.min(1,(u-1.1)*1.7):0,ud=u>3?1-(u-3)/.4:1,e=h*h;
    c.save();c.globalAlpha=1;for(const [i,x,y,w,hh,dx,dy,da] of [[2,22,26,24,68,-6,10,-.2],[2,96,26,24,68,34,14,1.5],[1,59,-19,112,20,16,34,.5],[0,59,-52,44,44,46,66,1.1]]){const k=e*ud;c.save();c.translate(x+dx*k,y+dy*k);c.rotate(da*k);this.klods(i,w,hh);c.restore()}c.restore();
    blob(58,40,19,1,{rot:0,noShadow:true,crown:true,mood:h>0&&ud===1?'svimmel':u>.5&&h===0?'bange':'glad'});blob(-104,34,30,0,{rot:0,noShadow:true,mood:h>0?'jubel':'sur',look:[60,-30]});
    if(u<1.15){const k=smooth(u/1.15);this.bold(lerp(-76,52,k),lerp(10,-66,k)-Math.sin(k*Math.PI)*36,13,0,T*6)}else if(h<1)star(58,-50,34*(1-h)+8,'#fff',T*4);
  }
};
