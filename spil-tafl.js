// ---------- Hnefatafl (vikingeskak) ----------
// 9 x 9 felter med glassten: 16 sorte angribere mod 8 hvide vogtere og en rød konge. Alle går som tårne i skak.
// Kongen vinder ved at nå kanten. Angriberne vinder ved at fange kongen.
const TN=9,TM=40,D4=[[1,0],[-1,0],[0,1],[0,-1]];
const tafl={name:'Hnefatafl',rule:'Vikingeskak! Hvid skal få den røde konge ud til kanten, og sort skal fange ham. Stenene går lige ud som tårne. Klem en sten inde mellem to for at tage den. I bytter roller ved revanche.',goal:0,pause:[700,143],tile:['#a8672c','#5c3511','#fff'],
  C:66,X:78,Y:203,
  init(){
    barInit(this);this.konge=this.konge===undefined?0:1-this.konge;const a=1-this.konge;// a: angriberne, som begynder
    this.b=Array(81).fill(null);const put=(x,y,s,k)=>this.b[y*TN+x]={s,k:!!k,fx:x,fy:y,t:-9,t0:T+Math.random()*.4};
    for(const [x,y] of [[3,0],[4,0],[5,0],[4,1]]){put(x,y,a);put(8-x,8-y,a);put(y,x,a);put(8-y,8-x,a)}
    for(const [x,y] of D4)for(const d of [1,2])put(4+x*d,4+y*d,this.konge);put(4,4,this.konge,true);
    this.turn=a;this.id=null;this.sel=-1;this.drag=null;this.last=null;this.taget=[];this.set={};this.lock=0;this.kaldt=0;
  },
  kan(n){const p=this.b[n],out=[];if(!p)return out;for(const [dx,dy] of D4){let x=n%TN+dx,y=(n/TN|0)+dy;while(x>=0&&x<TN&&y>=0&&y<TN){const m=y*TN+x;if(this.b[m]||m===TM&&!p.k)break;out.push(m);x+=dx;y+=dy}}return out},
  at(p){const i=Math.floor((p.x-this.X)/this.C),j=Math.floor((p.y-this.Y)/this.C);return i<0||j<0||i>=TN||j>=TN?-1:j*TN+i},
  mid(n){return[this.X+(n%TN+.5)*this.C,this.Y+((n/TN|0)+.5)*this.C]},
  down(p){
    if(this.id!==null||this.done||T<this.lock)return;const n=this.at(p);this.id=p.id;this.drag=null;
    if(n>=0&&this.b[n]&&this.b[n].s===this.turn){this.sel=n;this.drag={x:p.x,y:p.y,x0:p.x,y0:p.y};beep(420,.05,'triangle',.13,560)}
  },
  move(p){if(p.id===this.id&&this.drag){this.drag.x=p.x;this.drag.y=p.y}},
  up(p,cancel){
    if(p.id!==this.id)return;this.id=null;const d=this.drag;this.drag=null;if(cancel||this.sel<0||this.done)return;const n=this.at(p);if(n===this.sel)return;
    if(this.kan(this.sel).includes(n)){if(d){const [x,y]=[(p.x-this.X)/this.C-.5,(p.y-this.Y)/this.C-.5];this.flyt(this.sel,n,x,y)}else this.flyt(this.sel,n)}
    else{if(d&&Math.hypot(d.x-d.x0,d.y-d.y0)>20||!d)beep(150,.12,'sawtooth',.1);if(!d)this.sel=-1}
  },
  flyt(a,m,fx0,fy0){
    const p=this.b[a],s=p.s,o=1-s,x=m%TN,y=m/TN|0,B=this.b,q=(i,j)=>i<0||j<0||i>=TN||j>=TN?null:B[j*TN+i];
    p.fx=fx0===undefined?a%TN:fx0;p.fy=fy0===undefined?a/TN|0:fy0;p.t=T;B[m]=p;B[a]=null;this.sel=-1;this.last=[a,m];this.lock=T+.35;beep(230,.09,'triangle',.26,150,.12);
    let n=0;for(const [dx,dy] of D4){const e=q(x+dx,y+dy),w=q(x+2*dx,y+2*dy);if(e&&e.s===o&&!e.k&&w&&w.s===s){const i=(y+dy)*TN+x+dx,[cx,cy]=this.mid(i);B[i]=null;this.taget.push({...e,n:i,t:T+.16});n++;fx.burst(cx,cy,18,o===this.konge?['#fff','#d6f0f7','#c3d5dc']:['#1a2329','#46545d','#fff'],420,10);beep(1500,.12,'triangle',.12,900,.1);fx.ring(cx,cy,'#fff',70,12)}}
    if(n){score[s]+=n;this.punch[s]=0;fx.shake=5+n*3;tune([600,800],.07);if(n>1)fx.pop(s?null:n+' på én gang!',s?n+' på én gang!':null,74,1.1)}
    if(p.k&&(x===0||y===0||x===8||y===8)){this.slut(s,m,'Kongen slap ud!');return}
    if(s!==this.konge&&this.fanget(m)){const k=B.findIndex(q=>q&&q.k);B[k].fanget=true;this.slut(s,k,'Kongen er fanget!');return}
    this.turn=o;
    // samme stilling tre gange giver uafgjort, og den, der ikke kan flytte, har tabt
    const key=o+B.map(q=>q?q.k?'k':q.s:'-').join('');if((this.set[key]=(this.set[key]||0)+1)>=3){this.done=true;fx.pop('Samme stilling igen','Samme stilling igen',58,1.6);finish(2);return}
    if(!B.some((q,i)=>q&&q.s===o&&this.kan(i).length)){this.slut(s,m,'Ingen træk!');return}
    const k=B.findIndex(q=>q&&q.k),fri=this.veje(k);if(s===this.konge&&fri){fx.pop(this.konge?(fri>1?'Dobbelt udvej!':'Pas på kongen!'):null,this.konge?null:(fri>1?'Dobbelt udvej!':'Pas på kongen!'),60,1.2);beep(700,.12,'triangle',.18,900,.15)}
  },
  veje(k){return this.kan(k).filter(n=>n%TN===0||n%TN===8||n<TN||n>=72).length},
  // på tronen skal alle fire sider være dækket, ved siden af den tre, og ellers to over for hinanden
  fanget(m){
    const k=this.b.findIndex(q=>q&&q.k),x=k%TN,y=k/TN|0,a=1-this.konge,f=(dx,dy)=>{const i=x+dx,j=y+dy;if(i<0||j<0||i>8||j>8)return false;const n=j*TN+i;return this.b[n]?this.b[n].s===a:false};
    if(!D4.some(([dx,dy])=>(y+dy)*TN+x+dx===m))return false;
    if(k===TM||D4.some(([dx,dy])=>(y+dy)*TN+x+dx===TM))return D4.every(([dx,dy])=>(y+dy)*TN+x+dx===TM||f(dx,dy));
    const dx=m%TN-x,dy=(m/TN|0)-y;return f(dx,dy)&&f(-dx,-dy);
  },
  slut(s,n,msg){this.done=true;this.vinder=s;const [x,y]=this.mid(n);fx.shake=16;fx.confetti(x,y,70,rnd(0,6),1000);fx.ring(x,y,SUN,180,26);fx.pop(msg,msg,msg.length>14?66:80,2);tune([392,523,659,784,1047],.1);finish(s);overIn=2.4},
  update(){},tick(dt){barTick(this,dt);this.taget=this.taget.filter(q=>T-q.t<.6)},
  // en glassten: t er 'hvid', 'sort' eller 'konge'; lyset kommer fra øverst til venstre og samler sig nederst til højre
  sten(x,y,r,t,o={}){
    const F={hvid:['#8fa9b5','#c3d5dc','#f7fcfd','rgba(255,255,255,.95)','rgba(214,240,247,.5)'],sort:['#05080a','#1a2329','#46545d','rgba(150,190,210,.55)','rgba(30,50,60,.35)'],konge:['#6d0512','#c4122a','#ff5a5f','rgba(255,190,150,.85)','rgba(255,60,50,.4)']}[t],l=o.lift||0;
    oval(x+5+l*.5,y+9+l,r*1.02,r*.92,'rgba(50,25,5,.36)');oval(x+r*.42+l*.5,y+r*.62+l,r*.62,r*.44,F[4],.7);
    c.save();c.translate(x,y);
    disc(0,2,r,F[0]);let g=c.createRadialGradient(r*.32,r*.42,r*.05,0,0,r);g.addColorStop(0,F[2]);g.addColorStop(.55,F[1]);g.addColorStop(1,F[0]);disc(0,0,r,g);
    // lys, der samles i bunden af stenen
    c.strokeStyle=F[3];c.lineCap='round';c.lineWidth=r*.1;c.globalAlpha=.7;c.beginPath();c.arc(0,0,r*.8,.25,1.35);c.stroke();c.globalAlpha=1;
    if(t==='konge'){star(0,r*.05,r*.42,'rgba(90,0,12,.45)');star(0,0,r*.42,'#ffd977')}
    // blankt genskin
    g=c.createLinearGradient(0,-r*.9,0,r*.05);g.addColorStop(0,'rgba(255,255,255,'+(t==='sort'?.6:.95)+')');g.addColorStop(1,'rgba(255,255,255,0)');oval(-r*.12,-r*.42,r*.66,r*.42,g,-.25);oval(-r*.42,-r*.5,r*.19,r*.1,'#fff',-.7);disc(r*.5,-r*.42,r*.06,'rgba(255,255,255,.8)');
    c.restore();
  },
  slags(p){return p.k?'konge':p.s===this.konge?'hvid':'sort'},
  draw(){
    const {C,X,Y}=this,E=TN*C;
    bg('tafl',()=>{
      c.fillStyle='#6fbf4a';c.fillRect(0,0,W,H);for(let i=0;i<14;i++){c.fillStyle=i%2?'#79ca52':'#6fbf4a';c.fillRect(0,i*76,W,76)}
      c.fillStyle='rgba(40,20,0,.3)';rr(X-32,Y-14,E+76,E+66,34);c.fill();c.fillStyle='#5c3511';rr(X-36,Y-30,E+72,E+76,34);c.fill();c.fillStyle='#a8672c';rr(X-36,Y-38,E+72,E+72,34);c.fill();
      // flettet bånd på rammen
      c.lineWidth=5;for(const k of [0,1])for(const v of [0,1])for(const q of [0,1]){c.strokeStyle=k?'#e5aa55':'#d08f3c';c.beginPath();for(let a=0;a<=E;a+=6){const z=Math.sin(a*TAU/88+k*Math.PI)*6,f=(q?E+17:-20)+z;v?c.lineTo(X+f,Y+a):c.lineTo(X+a,Y+f)}c.stroke()}
      for(let j=0;j<TN;j++)for(let i=0;i<TN;i++){const kant=i===0||j===0||i===8||j===8;c.fillStyle=(i+j)%2?(kant?'#f3cf7a':'#efd2a0'):(kant?'#fadd92':'#f9e3bb');c.fillRect(X+i*C,Y+j*C,C+.5,C+.5)}
      c.strokeStyle='rgba(120,70,20,.28)';c.lineWidth=2.5;for(let i=0;i<=TN;i++){c.beginPath();c.moveTo(X+i*C,Y);c.lineTo(X+i*C,Y+E);c.moveTo(X,Y+i*C);c.lineTo(X+E,Y+i*C);c.stroke()}
      const [x,y]=this.mid(TM);c.fillStyle='#c98700';rr(x-29,y-29,58,58,9);c.fill();c.fillStyle='#ffe25c';rr(x-26,y-26,52,52,7);c.fill();c.strokeStyle='#c98700';c.lineWidth=4;c.lineJoin='miter';for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,-3);c.lineTo(-10,-20);c.lineTo(10,-20);c.closePath();c.stroke();c.restore()}
      c.fillStyle='rgba(60,30,5,.22)';c.fillRect(X,Y,E,8);c.fillRect(X,Y,8,E);
    });
    if(this.last)for(const n of this.last){const [x,y]=this.mid(n);c.fillStyle='rgba(255,154,31,.3)';c.fillRect(x-C/2+2,y-C/2+2,C-4,C-4)}
    const tur=this.turn;
    if(this.sel>=0&&!this.done){const [x,y]=this.mid(this.sel);c.fillStyle='rgba(255,255,255,.65)';c.fillRect(x-C/2+2,y-C/2+2,C-4,C-4);const h=this.drag?this.at(this.drag):-1;
      for(const n of this.kan(this.sel)){const [a,b]=this.mid(n),ud=this.b[this.sel].k&&(n%TN===0||n%TN===8||n<TN||n>=72);if(n===h){c.fillStyle='rgba(31,165,82,.5)';rr(a-C/2+4,b-C/2+4,C-8,C-8,10);c.fill()}if(ud)star(a,b,17+3*Math.sin(T*7),'#ff9a1f',T);else disc(a,b,9+1.5*Math.sin(T*5+n),'#1fa552')}}
    const kn=this.b.findIndex(q=>q&&q.k),[kx,ky]=this.mid(kn),fare=!this.done&&tur!==this.konge&&this.veje(kn)>0;
    for(const q of this.taget){const [x,y]=this.mid(q.n),z=clamp((T-q.t)/.4,0,1);c.globalAlpha=1-z;c.save();c.translate(x,y-z*30);c.rotate(z*3);c.scale(1-z*.5,1-z*.5);this.sten(0,0,25,this.slags(q));c.restore();c.globalAlpha=1}
    let top=null;
    for(let n=0;n<81;n++){
      const p=this.b[n];if(!p)continue;let [x,y]=this.mid(n);const q=smooth((T-p.t)/.28),ind=elastic((T-p.t0)/.7),r=p.k?28:25,t=this.slags(p);
      if(n===this.sel&&this.drag&&Math.hypot(this.drag.x-this.drag.x0,this.drag.y-this.drag.y0)>8){const d=this.drag,s=p.s;top=()=>this.sten(d.x,d.y+(s?16:-16),r*1.12,t,{lift:18});continue}
      if(q<1&&p.t>0){x=lerp(X+(p.fx+.5)*C,x,q);y=lerp(Y+(p.fy+.5)*C,y,q)}
      const won=this.done&&this.vinder===p.s&&!p.fanget,hop=won?Math.abs(Math.sin(T*8+n))*9:p.k&&fare?Math.abs(Math.sin(T*8))*7:n===this.sel?6:q<1&&p.t>0?Math.sin(q*Math.PI)*8:0;
      const rys=p.fanget?Math.sin(T*40)*3:0,f=()=>{c.save();c.translate(x+rys,y-hop);c.scale(ind,ind);this.sten(0,0,r,t,{lift:hop});c.restore()};
      if(q<1&&p.t>0)top=f;else f();
      if(p.k&&fare){c.globalAlpha=.5+.4*Math.sin(T*8);c.strokeStyle='#ff9a1f';c.lineWidth=5;c.beginPath();c.arc(x,y-hop,r+7,0,TAU);c.stroke();c.globalAlpha=1}
    }
    if(top)top();
    // hver spiller kan se, hvilke sten de har, og hvad de skal
    both(s=>{const k=s===this.konge;c.fillStyle='rgba(92,53,17,.9)';rr(k?175:215,839,k?400:320,46,23);c.fill();this.sten(k?200:240,860,16,k?'hvid':'sort');if(k)this.sten(236,860,16,'konge');text(k?'Få kongen ud til kanten':'Fang den røde konge',k?408:388,863,k?25:24,'#fff')});
    bars(this);
  },
  scene(){
    c.fillStyle='#5c3511';rr(-140,-62,280,146,14);c.fill();for(let i=0;i<4;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#efd2a0':'#f9e3bb';c.fillRect(-132+i*66,-58+j*66,66,66)}
    const u=T%4,q=smooth((u-.8)/.4),z=u>1.25?clamp((u-1.25)/.4,0,1):0,v=(x,y,t,l=0)=>this.sten(x,y-l,26,t,{lift:l});
    v(-99,-25,'sort');v(-99,41,'konge',u>1.3?Math.abs(Math.sin(u*7))*8:0);v(-33,41,'hvid');if(z<1){c.globalAlpha=1-z;c.save();c.translate(33,41-z*36);c.scale(1-z*.4,1-z*.4);v(0,0,'sort');c.restore();c.globalAlpha=1}else if(u>3.5){c.globalAlpha=(u-3.5)*2;v(33,41,'sort');c.globalAlpha=1}const y=u>3.6?1-smooth((u-3.6)/.4):q;v(99,lerp(-25,41,y),'hvid',Math.sin(y*Math.PI)*8);
  }
};
