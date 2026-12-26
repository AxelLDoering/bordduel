// ---------- Dam ----------
// 8 x 8 felter, 12 brikker hver. Brikker går og slår skråt fremad, og slag er tvungne. En dam går og slår så langt, den vil, i alle retninger.
// Søgningen og valgskærmen (skakSoeg, skakBid, skakValg...) ligger i spil-skak.js.
const DAMTAL=(()=>{let x=521288629;const r=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x|0};const a=new Int32Array(5*100+1);for(let i=0;i<a.length;i++)a[i]=r();return a})();
const DAMD=[9,11,-9,-11];
// felt = (række+1)*10+linje+1 med en kant på 9 udenom. Blå er 1 og går opad, rød er -1; damer er 2 og -2
class DamStilling{
  constructor(){
    this.tvunget=true;this.b=new Int8Array(100).fill(9);this.t=1;this.h=0;this.ha=0;this.st=[];this.hist=[];
    for(let r=0;r<8;r++)for(let f=0;f<8;f++){const n=r*10+f+11;this.b[n]=0;if((r+f)%2===0&&(r<3||r>4))this.saet(n,r<3?1:-1)}this.hist.push(this.h);
  }
  kopi(){const e=Object.create(DamStilling.prototype);Object.assign(e,this);e.b=this.b.slice();e.st=[];e.hist=this.hist.slice();return e}
  saet(n,p){this.b[n]=p;this.h^=DAMTAL[(p+2)*100+n]}
  tag(n){this.h^=DAMTAL[(this.b[n]+2)*100+n];this.b[n]=0}
  // alle slag fra felt n. Slåede brikker bliver stående, til hele trækket er slut, og må ikke slås to gange
  slag(n,L){
    const b=this.b,t=this.t,p=b[n],mand=p===t,sidst=t>0?8:1,vej=[],caps=[],a=n;b[n]=0;
    // giver de felter, man kan slå til i en retning
    const til=(q,d)=>{let s=q+d;if(!mand)while(b[s]===0)s+=d;const x=b[s];if(x===9||x*t>=0||caps.includes(s))return null;const R=[];let e=s+d;while(b[e]===0){R.push(e);if(mand)break;e+=d}return R.length?{s,R}:null};
    const kan=(q,fra)=>{for(const d of DAMD){if(d===-fra||mand&&d*t<0)continue;if(til(q,d))return true}return false};
    const gaa=(q,fra)=>{
      let videre=false;
      if(!(mand&&vej.length&&(q/10|0)===sidst))for(const d of DAMD){if(d===-fra||mand&&d*t<0)continue;const k=til(q,d);if(!k)continue;videre=true;caps.push(k.s);
        // kan man slå mere fra nogle af felterne, skal man vælge et af dem
        const V=k.R.filter(e=>!(mand&&(e/10|0)===sidst)&&kan(e,d));for(const e of V.length?V:k.R){vej.push(e);gaa(e,d);vej.pop()}caps.pop()}
      if(!videre&&vej.length)L.push(this.traek(a,vej.slice(),caps.slice(),mand&&(q/10|0)===sidst));
    };
    gaa(n,0);b[n]=p;
  }
  traek(a,vej,caps,pr){let k=a|vej[vej.length-1]<<7;for(const q of caps)k=k*31+q|0;return{a,z:vej[vej.length-1],vej,caps,pr,k}}
  gen(kun){
    const b=this.b,t=this.t,L=[];for(let n=11;n<89;n++)if(b[n]!==9&&b[n]*t>0)this.slag(n,L);if(L.length||kun)return L;
    for(let n=11;n<89;n++){const p=b[n];if(p===9||p*t<=0)continue;for(const d of DAMD){if(p===t){if(d*t>0&&b[n+d]===0)L.push(this.traek(n,[n+d],[],((n+d)/10|0)===(t>0?8:1)))}else for(let q=n+d;b[q]===0;q+=d)L.push(this.traek(n,[q],[],false))}}
    return L;
  }
  make(m){const p=this.b[m.a];this.st.push(p,this.ha,m.caps.map(q=>this.b[q]));for(const q of m.caps)this.tag(q);this.tag(m.a);this.saet(m.z,m.pr?2*this.t:p);this.ha=m.caps.length||p===this.t?0:this.ha+1;this.t=-this.t;this.h^=DAMTAL[500];this.hist.push(this.h);return true}
  undo(m){this.hist.pop();const x=this.st.pop();this.ha=this.st.pop();const p=this.st.pop();this.t=-this.t;this.h^=DAMTAL[500];this.tag(m.z);this.saet(m.a,p);m.caps.forEach((q,i)=>this.saet(q,x[i]))}
  lovlige(){return this.gen(false)}
  gentaget(){const k=this.h;let n=0;for(let i=this.hist.length-1,j=0;i>=0&&j<=this.ha;i-=2,j+=2)if(this.hist[i]===k)n++;return n}
  remis(){return this.ha>=50||this.ha>3&&this.gentaget()>1}
  skak(){return false}
  slut(ply){return -SKAKMAT+ply}
  nr(m){return m.k}
  orden(m){return m.caps.length?1e4+m.caps.length*100:m.pr?9500:0}
  eval(){
    const b=this.b;let v=0,n=0,k0=0,k1=0;
    for(let q=11;q<89;q++){const p=b[q];if(p===9||!p)continue;n++;const r=(q/10|0)-1,f=q%10-1,mid=f>1&&f<6?1:0;
      if(p===1)v+=100+r*r*.9+mid*4+(r===0&&(f===2||f===6)?9:0)+(f===0||f===7?-3:0);else if(p===-1){const e=7-r;v-=100+e*e*.9+mid*4+(e===0&&(f===5||f===1)?9:0)+(f===0||f===7?-3:0)}
      else{const g=290+(r===f?18:0)+mid*6;if(p>0){v+=g;k0++}else{v-=g;k1++}}}
    v*=1+(24-n)*.012;return this.t>0?v:-v;
  }
}
const dam={name:'Dam',rule:'Gå skråt fremad, og hop over den andens brikker for at slå dem. Kan du slå, så skal du! Når du den bageste række, bliver brikken til en dam, som kan gå langt i alle retninger. Slå alle for at vinde.',goal:0,tile:['#d8502c','#7e2410','#fff'],
  C:77,X:67,Y:192,cpu:-1,
  init(){
    barInit(this);this.start=this.start===undefined?0:1-this.start;this.valgt=false;this.cpu=-1;this.vt=0;this.turn=this.start;this.E=new DamStilling();if(this.start){this.E.t=-1;this.E.h^=DAMTAL[500];this.E.hist=[this.E.h]}
    this.b={};for(let n=11;n<89;n++){const p=this.E.b[n];if(p&&p!==9)this.b[n]={p,x:0,y:0,t:-9,t0:T+.05*(n%10)+Math.random()*.2}}
    this.L=this.E.lovlige();this.sel=-1;this.id=null;this.drag=null;this.last=null;this.taget=[];this.vend=this.turn;this.tk=null;this.lock=0;this.vej=[];this.auto=null;
  },
  mid(n){return[this.X+(n%10-.5)*this.C,this.Y+(8.5-(n/10|0))*this.C]},
  at(p){const i=Math.floor((p.x-this.X)/this.C),j=Math.floor((p.y-this.Y)/this.C);return i<0||j<0||i>7||j>7?-1:(8-j)*10+i+1},
  // de træk, der passer med de hop, man allerede har taget
  mulige(){return this.L.filter(m=>m.a===this.fra&&this.vej.every((q,i)=>m.vej[i]===q)&&m.vej.length>this.vej.length)},
  maal(){return new Set(this.mulige().map(m=>m.vej[this.vej.length]))},
  vaelg(n){this.sel=n;this.fra=n;this.vej=[]},
  down(p){
    if(!this.valgt){const v=skakValgTryk(p);if(v){this.valgt=true;this.cpu=v.cpu;this.niv=v.niv;this.vend=v.cpu>=0?1-v.cpu:this.turn;this.lock=T+.25}return}
    if(this.done||this.id!==null||T<this.lock||this.turn===this.cpu)return;const n=this.at(p);this.id=p.id;this.drag=null;const t=this.E.t;
    if(this.vej.length){if(n===this.sel)this.drag={x:p.x,y:p.y,x0:p.x,y0:p.y};return}
    if(n>=0&&this.b[n]&&this.b[n].p*t>0){
      if(this.L.some(m=>m.a===n)){this.vaelg(n);this.drag={x:p.x,y:p.y,x0:p.x,y0:p.y};beep(420,.05,'triangle',.13,560)}
      else{this.sel=-1;this.b[n].nej=T;beep(150,.12,'sawtooth',.1);if(this.L[0].caps.length){const s=this.turn;fx.pop(s?null:'Du skal slå!',s?'Du skal slå!':null,66,.9)}}
    }
  },
  move(p){if(p.id===this.id&&this.drag){this.drag.x=p.x;this.drag.y=p.y}},
  up(p,cancel){
    if(p.id!==this.id)return;this.id=null;const d=this.drag;this.drag=null;if(cancel||this.sel<0||this.done)return;const n=this.at(p);if(n===this.sel)return;
    if(this.maal().has(n))this.hop(n,d?[(p.x-this.X)/this.C+.5,8.5-(p.y-this.Y)/this.C]:null);
    else{if(!d||Math.hypot(d.x-d.x0,d.y-d.y0)>20)beep(150,.12,'sawtooth',.1);if(!d&&!this.vej.length)this.sel=-1}
  },
  // et enkelt skridt eller hop. Er trækket ikke slut, fortsætter den samme brik
  hop(n,fra){
    const M=this.mulige().filter(m=>m.vej[this.vej.length]===n),i=this.vej.length,a=this.sel,q=this.b[a],s=this.turn;q.x=fra?fra[0]:a%10;q.y=fra?fra[1]:a/10|0;q.t=T;delete this.b[a];this.b[n]=q;this.vej.push(n);this.sel=n;this.lock=T+.28;beep(230+i*60,.09,'triangle',.26,150+i*50,.12);
    const x=M[0].caps[i];if(x){const e=this.b[x],[cx,cy]=this.mid(x);e.ud=T;score[s]++;this.punch[s]=0;fx.burst(cx,cy,16,[COL[1-s],LITE[1-s],'#fff'],380,10);fx.ring(cx,cy,'#fff',75,12);fx.shake=4+i*3;tune([600+i*90,800+i*120],.07)}
    const f=M.find(m=>m.vej.length===i+1);if(!f)return;
    this.last=[f.a,...f.vej];for(const k of f.caps){this.taget.push({p:this.b[k].p,n:k,t:T+.15});delete this.b[k]}if(f.caps.length>1)fx.pop(s?null:f.caps.length+' på én gang!',s?f.caps.length+' på én gang!':null,74,1.1);
    if(f.pr){q.p=2*Math.sign(q.p);q.ny=T+.2;const [cx,cy]=this.mid(n);fx.confetti(cx,cy,30,rnd(0,6),620);fx.ring(cx,cy,SUN,110,16);tune([523,659,784,1047],.08);if(f.caps.length<2)fx.pop(s?null:'Dam!',s?'Dam!':null,90,1)}
    this.E.make(f);this.sel=-1;this.vej=[];this.auto=null;this.turn=1-s;this.tk=null;this.L=this.E.lovlige();if(this.cpu<0)this.vend=1-s;
    if(!this.L.length){const alle=!this.E.b.some(p=>p!==9&&p*this.E.t>0);this.done=true;this.vinder=s;const [cx,cy]=this.mid(n);fx.shake=16;fx.confetti(cx,cy,70,rnd(0,6),1000);fx.ring(cx,cy,SUN,190,26);const msg=alle?'Alle er slået!':'Spærret inde!';fx.pop(msg,msg,78,2);tune([392,523,659,784,1047],.1);finish(s);overIn=2.5;return}
    const u=this.E.gentaget()>=3?'Samme stilling igen':this.E.ha>=50?'25 træk uden slag':'';if(u){this.done=true;fx.pop(u,u,54,1.8);tune([523,466,440],.16);finish(2);overIn=2.4}
  },
  update(dt){
    if(!this.valgt||this.done||this.turn!==this.cpu||T<this.lock+.1)return;
    if(this.auto){this.hop(this.auto.vej[this.vej.length]);return}
    if(!this.tk){const o=[{maxD:1,stoej:70,tid:.7},{maxD:4,stoej:22,tid:1},{maxD:26,stoej:0,tid:2.2}][this.niv],q=this.niv===2&&this.E.hist.length<6?{maxD:5,stoej:14,tid:1}:o,R={};this.tk={t:0,o:q,R,g:skakSoeg(this.E.kopi(),q,R),slut:this.L.length===1}}
    const k=this.tk;k.t+=dt;if(!k.slut)k.slut=skakBid(k.g);if(k.t<(k.slut?.6:k.o.tid))return;if(!k.slut&&(k.R.d||0)<Math.min(3,k.o.maxD)&&k.t<6)return;
    const m=k.R.m&&this.L.find(m=>m.k===k.R.m.k)||this.L[0];this.auto=m;this.vaelg(m.a);
  },
  tick(dt){this.vt+=dt;if(this.valgt)barTick(this,dt);this.taget=this.taget.filter(q=>T-q.t<.6);const m=this.vend?Math.PI:0;this.dr=this.dr===undefined?m:lerp(this.dr,m,1-Math.exp(-(this.done?0:9)*dt))},
  // en tyk brik med riller og ansigt; damen er to brikker høj og har krone
  billede(a,s){
    const w=cv.width;if(!this.sp||this.sp.w!==w)this.sp={w};const k=a+'-'+s;if(this.sp[k])return this.sp[k];const z=Math.ceil(w/W*100),o=document.createElement('canvas');o.width=o.height=z;const old=c;c=o.getContext('2d');c.scale(z/100,z/100);c.translate(50,a>1?59:52);if(a>1)c.scale(.86,.86);c.lineJoin=c.lineCap='round';
    const lag=y=>{disc(0,y+8,37,'#fff');disc(0,y,37,'#fff');c.fillStyle=DARK[s];c.beginPath();c.arc(0,y+7,34,0,Math.PI);c.arc(0,y,34,Math.PI,0);c.fill();c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=2;for(let i=-3;i<4;i++){const x=i*9.5,q=Math.sqrt(34*34-x*x);c.beginPath();c.moveTo(x,y+q);c.lineTo(x,y+q+6);c.stroke()}
      const g=c.createLinearGradient(-20,y-30,18,y+30);g.addColorStop(0,LITE[s]);g.addColorStop(.5,COL[s]);g.addColorStop(1,COL[s]);disc(0,y,33,g);c.strokeStyle=DARK[s];c.globalAlpha=.55;c.lineWidth=3;c.beginPath();c.arc(0,y,26,0,TAU);c.stroke();c.globalAlpha=.4;c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(0,y+2,26,Math.PI*1.05,Math.PI*1.7);c.stroke();c.globalAlpha=1};
    if(a>1)lag(4);const y=a>1?-7:0,u=a>1?y+6:y;lag(y);
    for(const q of [-1,1]){oval(q*9,u-2,6,7.4,'#fff');disc(q*9,u-1,3.5,'#10231a');disc(q*9-1.3,u-3,1.3,'#fff')}c.strokeStyle='#10231a';c.lineWidth=2.8;c.beginPath();c.arc(0,u+6,6,.35,Math.PI-.35);c.stroke();
    if(a>1){c.translate(0,y-22);for(const [d,f] of [[3,'#b87e00'],[0,SUN]]){c.fillStyle=f;c.strokeStyle='#8f6000';c.lineWidth=2.5;c.beginPath();c.moveTo(-19,8+d);c.lineTo(-24,-15+d);c.lineTo(-10,-4+d);c.lineTo(0,-22+d);c.lineTo(10,-4+d);c.lineTo(24,-15+d);c.lineTo(19,8+d);c.quadraticCurveTo(0,13+d,-19,8+d);c.closePath();c.stroke();c.fill()}for(const [x,q] of [[-24,-16],[0,-23],[24,-16]])disc(x,q,3.8,'#fff')}
    c=old;return this.sp[k]=o;
  },
  brik(a,s,x,y,z,rot,l=0){if(l>=0)oval(x+5+l*.4,y+12+l,z*.36,z*.33,'rgba(40,15,5,.3)');c.save();c.translate(x,y);c.rotate(rot);c.drawImage(this.billede(a,s),-z/2,-z/2,z,z);c.restore()},
  draw(){
    const {C,X,Y}=this,E=8*C,rot=this.dr||0;
    bg('dam',()=>{
      c.fillStyle='#2fae73';c.fillRect(0,0,W,H);for(let i=0;i<12;i++)for(let j=0;j<16;j++)if((i+j)%2)disc(i*68,j*68,19,'#37b97c');
      c.fillStyle='rgba(5,45,25,.35)';rr(X-24,Y-8,E+56,E+50,30);c.fill();c.fillStyle='#6d2f12';rr(X-28,Y-20,E+56,E+58,30);c.fill();c.fillStyle='#b65a26';rr(X-28,Y-28,E+56,E+56,30);c.fill();c.strokeStyle='#d98443';c.lineWidth=4;rr(X-15,Y-15,E+30,E+30,18);c.stroke();
      for(let r=0;r<8;r++)for(let f=0;f<8;f++){const x=X+f*C,y=Y+(7-r)*C,m=(r+f)%2===0;c.fillStyle=m?'#8d4a26':'#ffe7bd';c.fillRect(x,y,C+.5,C+.5);if(m){c.strokeStyle='rgba(60,25,5,.18)';c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x+6,y+16+i*22);c.quadraticCurveTo(x+C/2,y+8+i*22+(r*7+f*3)%14,x+C-6,y+18+i*22);c.stroke()}}}
      c.fillStyle='rgba(50,20,0,.22)';c.fillRect(X,Y,E,6);c.fillRect(X,Y,6,E);
    });
    if(this.last)for(const n of this.last){const [x,y]=this.mid(n);c.fillStyle='rgba(255,210,31,.35)';c.fillRect(x-C/2,y-C/2,C,C)}
    const min=!this.done&&this.valgt&&this.turn!==this.cpu,kan=min?new Set(this.L.map(m=>m.a)):new Set();
    if(min&&this.sel<0&&this.L[0].caps.length)for(const n of kan){const [x,y]=this.mid(n);c.fillStyle=`rgba(255,210,31,${.5+.3*Math.sin(T*6)})`;c.fillRect(x-C/2,y-C/2,C,C)}
    if(this.sel>=0&&!this.done&&min){const [x,y]=this.mid(this.sel),h=this.drag?this.at(this.drag):-1;c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x-C/2,y-C/2,C,C);for(const n of this.maal()){const [a,b]=this.mid(n);if(n===h){c.fillStyle='rgba(60,210,110,.65)';c.fillRect(a-C/2,b-C/2,C,C)}disc(a,b+3,14,'#0c6a38');disc(a,b,14+2*Math.sin(T*5+n),'#7ee04b')}}
    for(const q of this.taget){const [x,y]=this.mid(q.n),z=clamp((T-q.t)/.4,0,1);c.globalAlpha=1-z;this.brik(Math.abs(q.p),q.p>0?0:1,x,y-z*30,C*1.12*(1-z*.5),rot+z*3,-1);c.globalAlpha=1}
    let top=null;
    for(let i=0;i<64;i++){
      const r=this.vend?i>>3:7-(i>>3),n=r*10+11+i%8,p=this.b[n];if(!p)continue;let [x,y]=this.mid(n);const a=Math.abs(p.p),s=p.p>0?0:1,q=smooth((T-p.t)/.26),ind=p.t0?elastic((T-p.t0)/.7):1,nyk=p.ny?.6+.4*elastic((T-p.ny)/.8):1;
      if(n===this.sel&&this.drag&&Math.hypot(this.drag.x-this.drag.x0,this.drag.y-this.drag.y0)>8){const d=this.drag;top=()=>this.brik(a,s,d.x,d.y+(this.vend?30:-30),C*1.32,rot,22);continue}
      if(q<1&&p.t>0){x=lerp(X+(p.x-.5)*C,x,q);y=lerp(Y+(8.5-p.y)*C,y,q)}
      const won=this.done&&s===this.vinder,hop=won?Math.abs(Math.sin(T*8+n))*9:n===this.sel?7:q<1&&p.t>0?Math.sin(q*Math.PI)*20:0,rys=T-p.nej<.35?Math.sin(T*50)*5:0,op=this.vend?1:-1;
      const g=()=>{c.globalAlpha=p.ud?.45:1;this.brik(a,s,x+rys,y+op*hop,C*1.12*ind*nyk,rot,hop);c.globalAlpha=1};if(q<1&&p.t>0||n===this.sel)top=g;else g();
    }
    if(top)top();
    both(s=>{const n=score[s];if(n){const w=Math.min(36,470/n);for(let i=0;i<n;i++)this.brik(1,1-s,375+(i-(n-1)/2)*w,868,44,0,-1)}});
    bars(this,this.turn===this.cpu?'Computeren tænker':this.vej.length?'Hop videre!':this.L[0]&&this.L[0].caps.length?'Du skal slå!':'Din tur!');
    if(!this.valgt)skakValgTegn(this.vt);
  },
  scene(){
    c.fillStyle='#6d2f12';rr(-132,-56,264,140,16);c.fill();for(let i=0;i<4;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#8d4a26':'#ffe7bd';c.fillRect(-124+i*62,-50+j*62,62,62)}
    const u=T%4,v=(a,s,x,y,l=0,r=0,k=1)=>{oval(x+4,y+9+l,28*k,25*k,'rgba(40,15,5,.3)');c.save();c.translate(x,y-l);c.rotate(r);c.drawImage(this.billede(a,s),-38*k,-38*k,76*k,76*k);c.restore()};
    const a=smooth((u-.6)/.4),b=smooth((u-1.25)/.4),z1=clamp((u-.85)/.35,0,1),z2=clamp((u-1.5)/.35,0,1),til=u>3.6?1-smooth((u-3.6)/.3):1;
    if(z1<1){c.globalAlpha=1-z1;v(1,1,-31,-19,z1*18,z1*2,1-z1*.4)}c.globalAlpha=1;c.globalAlpha=til;v(1,1,93,-19);c.globalAlpha=1;
    v(b>=1&&u<3.6?2:1,0,lerp(-93,31,u>3.6?til:a),lerp(43,-19,u>3.6?til:a)-(b>=1?Math.abs(Math.sin(u*6))*0:0),Math.sin((u>3.6?til:a)*Math.PI)*30);
  }
};
