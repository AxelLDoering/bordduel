// Taktiske spil: fire på stribe, Othello, sænke slagskibe og artilleri

// ---------- Fire på stribe ----------
const fire={name:'Fire på stribe',rule:'Skift til at slippe en brik ned i en af de syv rækker. Den første med fire på stribe vandret, lodret eller skråt vinder.',goal:0,pause:[700,838],tile:['#ffd21f','#c98700',INK],
  C:88,X:67,Y:236,
  init(){barInit(this);this.b=new Int8Array(42).fill(-1);this.t=new Float64Array(42);this.turn=this.first=1-(this.first||0);this.id=null;this.col=-1;this.line=null;this.hx=375;this.lock=0},
  colAt(x){return clamp(Math.floor((x-this.X)/this.C),0,6)},
  down(p){if(this.id===null&&!this.done){this.id=p.id;this.col=this.colAt(p.x)}},
  move(p){if(p.id===this.id)this.col=this.colAt(p.x)},
  up(p,cancel){if(p.id!==this.id)return;this.id=null;const k=this.col;this.col=-1;if(!cancel&&k>=0&&T>this.lock)this.play(k)},
  play(i){
    if(this.done)return;let j=5;while(j>=0&&this.b[j*7+i]>=0)j--;if(j<0){beep(150,.15,'sawtooth',.12);return}
    const s=this.turn,n=j*7+i;this.b[n]=s;this.t[n]=T;this.lock=T+.3;beep(300,.1,'triangle',.2,200);setTimeout(()=>{if(G===this){beep(170,.08,'triangle',.25,120);fx.shake=Math.max(fx.shake,3)}},330+j*40);
    for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){const L=[n];for(const k of [-1,1]){let x=i+dx*k,y=j+dy*k;while(x>=0&&x<7&&y>=0&&y<6&&this.b[y*7+x]===s){L.push(y*7+x);x+=dx*k;y+=dy*k}}if(L.length>=4)this.line=(this.line||[]).concat(L)}
    if(this.line){this.done=true;score[s]=1;this.punch[s]=0;this.wt=T+.6;overIn=0;finish(s);overIn=2.6}
    else if(this.b.every(q=>q>=0)){this.done=true;finish(2)}else this.turn=1-s;
  },
  update(){},
  tick(dt){barTick(this,dt);const k=this.col>=0?this.col:3;this.hx=lerp(this.hx,this.X+(k+.5)*this.C,1-Math.exp(-18*dt));if(this.line&&this.wt&&T>this.wt){this.wt=0;tune([523,659,784],.08);for(const n of this.line)fx.confetti(this.X+(n%7+.5)*this.C,this.Y+((n/7|0)+.5)*this.C,10,rnd(0,6),420)}},
  draw(){
    const {C,X,Y}=this;
    bg('fire',()=>{c.fillStyle='#ffe25c';c.fillRect(0,0,W,H);for(let i=0;i<9;i++){c.fillStyle=i%2?'#ffdd45':'#ffe778';c.fillRect(i*84,0,84,H)}
      c.fillStyle='rgba(12,61,39,.22)';rr(X-22,Y+22,7*C+44,6*C+44,40);c.fill();for(const x of [X-8,X+7*C-26]){c.fillStyle='#0c6a38';rr(x,Y+6*C-20,34,78,12);c.fill()}
      c.fillStyle='#07321e';rr(X-10,Y-10,7*C+20,6*C+20,30);c.fill()});
    if(this.col>=0){c.fillStyle='rgba(255,255,255,.2)';c.fillRect(X+this.col*C,Y,C,6*C)}
    const brik=(x,y,s,mood,r=36)=>{disc(x,y+5,r,DARK[s]);disc(x,y,r,COL[s]);disc(x,y,r*.84,LITE[s]);disc(x,y+1,r*.8,COL[s]);c.save();c.translate(x,y);const a=s?Math.PI:0;c.rotate(a);face(r*.72,s,{mood,ph:x*.01+y*.02},a);c.restore()};
    for(let n=0;n<42;n++){const s=this.b[n];if(s<0)continue;const j=n/7|0,x=X+(n%7+.5)*C,y1=Y+(j+.5)*C,q=bounce((T-this.t[n])/(.55+j*.06)),w=this.line&&T>this.t[n]+.5&&this.line.includes(n);brik(x,lerp(Y-46,y1,q),s,this.line?(this.line[0]>=0&&this.b[this.line[0]]===s?'jubel':'ked'):'glad',w?36+3*Math.sin(T*10):36)}
    // forpladen med huller
    const holes=(dy,col)=>{c.fillStyle=col;rr(X-20,Y-20+dy,7*C+40,6*C+40,36);for(let i=0;i<7;i++)for(let j=0;j<6;j++){const x=X+(i+.5)*C,y=Y+(j+.5)*C;c.moveTo(x+35,y);c.arc(x,y,35,0,TAU,true)}c.fill('evenodd')};
    holes(6,'#0c6a38');holes(0,'#22a957');c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=6;c.beginPath();c.moveTo(X+20,Y-12);c.lineTo(X+7*C-60,Y-12);c.stroke();
    if(this.line&&T>this.t[this.line[0]]+.5)for(const n of this.line){c.strokeStyle=SUN;c.lineWidth=8;c.beginPath();c.arc(X+(n%7+.5)*C,Y+((n/7|0)+.5)*C,38,0,TAU);c.stroke()}
    if(!this.done&&T>this.lock)brik(this.hx,Y-58+Math.sin(T*4)*5,this.turn,'glad',34);
    bars(this);
  },
  scene(){
    const u=T%4.2,cols=[[0,1,0],[1,1,0],[2,1,0],[3,1,0],[0,0,1],[1,0,1],[2,0,1]],C=54;let k=0;
    c.fillStyle='#07321e';rr(-112,-56,224,116,16);c.fill();[[0,1,0],[0,0,1],[1,1,0],[1,0,1],[2,1,0],[2,0,1],[3,1,0]].forEach(([i,j,s],n)=>{const q=(u-n*.4)/.5;if(q<=0)return;const x=(i-1.5)*C,y=lerp(-96,(j-.5)*C+2,bounce(q));disc(x,y,23,COL[s]);c.save();c.translate(x,y);face(17,s,{mood:u>3&&!s?'jubel':u>3?'ked':'glad',ph:n},0);c.restore()});
    c.fillStyle='#22a957';rr(-118,-62,236,128,20);for(let i=0;i<4;i++)for(let j=0;j<2;j++){const x=(i-1.5)*C,y=(j-.5)*C+2;c.moveTo(x+21,y);c.arc(x,y,21,0,TAU,true)}c.fill('evenodd');
  }
};

// ---------- Othello ----------
const D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const othello={name:'Othello',rule:'Læg en brik, så du fanger den andens brikker mellem to af dine egne. Så skifter de farve! Prikkerne viser, hvor du kan lægge. Flest brikker vinder.',goal:0,pause:[375,155],tile:['#1fa552','#0b5a30','#fff'],
  C:76,X:71,Y:196,
  init(){barInit(this);this.b=new Int8Array(64).fill(-1);this.t=new Float64Array(64).fill(-9);this.old=new Int8Array(64).fill(-1);this.b[27]=this.b[36]=1;this.b[28]=this.b[35]=0;this.turn=this.first=1-(this.first||0);this.id=null;this.sel=-1;this.lock=0;this.tal();this.mv=this.moves(this.turn)},
  tal(){score[0]=this.b.filter(q=>q===0).length;score[1]=this.b.filter(q=>q===1).length},
  flips(n,s){if(this.b[n]>=0)return[];const out=[],x0=n%8,y0=n>>3;for(const [dx,dy] of D8){const L=[];let x=x0+dx,y=y0+dy;while(x>=0&&x<8&&y>=0&&y<8&&this.b[y*8+x]===1-s){L.push(y*8+x);x+=dx;y+=dy}if(L.length&&x>=0&&x<8&&y>=0&&y<8&&this.b[y*8+x]===s)out.push(...L)}return out},
  moves(s){const m=[];for(let n=0;n<64;n++)if(this.flips(n,s).length)m.push(n);return m},
  at(p){const i=Math.floor((p.x-this.X)/this.C),j=Math.floor((p.y-this.Y)/this.C);return i<0||j<0||i>7||j>7?-1:j*8+i},
  down(p){if(this.id===null&&!this.done){this.id=p.id;this.sel=this.at(p)}},
  move(p){if(p.id===this.id)this.sel=this.at(p)},
  up(p,cancel){if(p.id!==this.id)return;this.id=null;const n=this.sel;this.sel=-1;if(!cancel&&n>=0&&T>this.lock)this.play(n)},
  play(n){
    if(this.done)return;const s=this.turn,F=this.flips(n,s);if(!F.length){beep(150,.12,'sawtooth',.1);return}
    this.b[n]=s;this.old[n]=-1;this.t[n]=T;const x=n%8,y=n>>3;let far=0;for(const f of F){const d=Math.max(Math.abs(f%8-x),Math.abs((f>>3)-y));far=Math.max(far,d);this.b[f]=s;this.old[f]=1-s;this.t[f]=T+.08+d*.09;beep(420+d*90,.08,'triangle',.16,520+d*90,.1+d*.09)}
    beep(260,.1,'triangle',.24,180);const [X,Y]=[this.X+(x+.5)*this.C,this.Y+(y+.5)*this.C];fx.ring(X,Y,LITE[s],80,12);if(F.length>=5){fx.confetti(X,Y,24,rnd(0,6),600);this.punch[s]=0}
    this.lock=T+.35+far*.09;this.tal();let o=1-s;this.mv=this.moves(o);
    if(!this.mv.length){this.mv=this.moves(s);if(!this.mv.length){this.done=true;finish(score[0]===score[1]?2:score[0]>score[1]?0:1);return}fx.pop(s?'Ingen træk':'En tur til!',s?'En tur til!':'Ingen træk',76,1.3);o=s}
    this.turn=o;
  },
  update(){},tick(dt){barTick(this,dt)},
  draw(){
    const {C,X,Y}=this;
    bg('oth',()=>{plate(X-14,Y-14,8*C+28,8*C+28,'#0b5a30');for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#2fbd5f':'#3fcb6d';rr(X+i*C+2,Y+j*C+2,C-4,C-4,12);c.fill();c.fillStyle='rgba(255,255,255,.14)';rr(X+i*C+9,Y+j*C+6,C-30,6,3);c.fill()}});
    if(!this.done&&T>this.lock)for(const n of this.mv)disc(X+(n%8+.5)*C,Y+((n>>3)+.5)*C,9+2*Math.sin(T*5+n),this.turn?'#ffb39f':'#bcd9ff');
    if(this.sel>=0&&this.mv.includes(this.sel)){c.globalAlpha=.6;disc(X+(this.sel%8+.5)*C,Y+((this.sel>>3)+.5)*C,31,COL[this.turn]);c.globalAlpha=1}
    for(let n=0;n<64;n++){
      let s=this.b[n];if(s<0)continue;const q=(T-this.t[n])/.42,x=X+(n%8+.5)*C,y=Y+((n>>3)+.5)*C;let k=1,z=1,up=0;
      if(this.old[n]<0)z=q<9?elastic(q):1;else if(q<1){const a=clamp(q,0,1);k=Math.abs(Math.cos(a*Math.PI));up=Math.sin(a*Math.PI)*16;if(a<.5)s=1-s}
      oval(x+3,y+9+up*.6,31*z,29*z,'rgba(5,50,25,.3)');c.save();c.translate(x,y-up);c.scale(Math.max(.05,k)*z,z);disc(0,5,31,DARK[s]);disc(0,0,31,COL[s]);disc(0,0,26,LITE[s]);disc(0,1,24.5,COL[s]);const a=s?Math.PI:0;c.rotate(a);face(24,s,{mood:q>.5&&q<3?'jubel':this.turn===s?'glad':'glad',ph:n*.37},a);c.restore();
    }
    bars(this);
  },
  scene(){
    const u=T%4;for(let i=0;i<4;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#2fbd5f':'#4fd67c';rr((i-2)*60+2,(j-1)*60+4,56,56,10);c.fill()}
    const p=(i,j,s,t,flip)=>{let k=1,z=1,q=(u-t)/.45;if(flip){q=clamp(q,0,1);k=Math.max(.05,Math.abs(Math.cos(q*Math.PI)));if(q>=.5)s=1-s}else if(t>0){if(q<=0)return;z=elastic(q)}const x=(i-1.5)*60,y=(j-.5)*60+2;c.save();c.translate(x,y);c.scale(k*z,z);disc(0,5,25,DARK[s]);disc(0,0,25,COL[s]);face(20,s,{ph:i+j*2,mood:flip&&q>=1?'jubel':'glad'},0);c.restore()};
    p(0,0,0,0);p(1,0,1,1.3,true);p(2,0,1,1.55,true);p(3,0,0,.8);p(1,1,0,0);p(2,1,1,0);
  }
};

// ---------- Sænke slagskibe ----------
const skib={name:'Sænke slagskibe',rule:'Gem jeres skibe, og skyd på skift. Rammer du, må du skyde igen. I sender iPad\'en frem og tilbage, så ingen kan kigge. Den, der sænker alle fire skibe, vinder.',goal:0,pause:[706,52],tile:['#23a6d9','#0f5f86','#fff'],
  L:[4,3,3,2],
  init(){this.bo=[0,1].map(()=>({ships:[],shot:new Int8Array(64),t:new Float64Array(64)}));for(const s of [0,1])this.mix(s);this.who=0;this.ph='pas';this.nx='sted';this.pt=T;this.bt=null;this.drag=null;this.sel=-1;this.id=null;this.wait=0;this.msg=''},
  cells(k){return Array.from({length:k.n},(_,i)=>(k.y+(k.v?i:0))*8+k.x+(k.v?0:i))},
  ok(k,S){if(k.x<0||k.y<0||k.x+(k.v?1:k.n)>8||k.y+(k.v?k.n:1)>8)return false;const m=this.cells(k);return !S.some(o=>o!==k&&this.cells(o).some(n=>m.includes(n)))},
  mix(s){const S=this.bo[s].ships=[];for(const n of this.L){let k;do k={n,v:Math.random()<.5,x:Math.random()*8|0,y:Math.random()*8|0,t:T};while(!this.ok(k,S));S.push(k)}},
  knapper(){return this.ph==='pas'?[{id:'klar',x:375,y:730,w:300,h:92,t:'Jeg er klar'}]:this.ph==='sted'?[{id:'mix',x:220,y:860,w:240,h:84,t:'Bland'},{id:'gem',x:530,y:860,w:240,h:84,t:'Færdig'}]:[]},
  big(p){const i=Math.floor((p.x-103)/68),j=Math.floor((p.y-140)/68);return i<0||j<0||i>7||j>7?-1:j*8+i},
  down(p){
    if(this.id!==null||winner>=0)return;this.id=p.id;this.bt=this.knapper().find(b=>hit(b,p))||null;if(this.bt)return;
    if(this.ph==='sted'){const n=this.big(p),k=this.bo[this.who].ships.find(k=>this.cells(k).includes(n));if(k)this.drag={k,ox:k.x,oy:k.y,ov:k.v,gx:p.x,gy:p.y,dx:0,dy:0}}
    if(this.ph==='skud')this.sel=this.big(p);
  },
  move(p){if(p.id!==this.id)return;if(this.drag){this.drag.dx=p.x-this.drag.gx;this.drag.dy=p.y-this.drag.gy}if(this.ph==='skud'&&!this.bt)this.sel=this.big(p)},
  up(p,cancel){
    if(p.id!==this.id)return;this.id=null;const b=this.bt,d=this.drag,n=this.sel;this.bt=this.drag=null;this.sel=-1;
    if(d){const k=d.k,S=this.bo[this.who].ships;if(!cancel&&Math.hypot(d.dx,d.dy)<14)k.v=!k.v;else{k.x+=Math.round(d.dx/68);k.y+=Math.round(d.dy/68)}
      if(k.v!==d.ov){k.x=Math.min(k.x,8-(k.v?1:k.n));k.y=Math.min(k.y,8-(k.v?k.n:1))}if(cancel||!this.ok(k,S)){k.x=d.ox;k.y=d.oy;k.v=d.ov;beep(150,.12,'sawtooth',.1)}else{k.t=T;beep(420,.08,'triangle',.18,560)}return}
    if(cancel)return;if(b){if(hit(b,p))this.tryk(b.id);return}if(this.ph==='skud'&&n>=0)this.fyr(n);
  },
  tryk(id){
    beep(520,.07,'triangle',.18,780);this.pt=T;
    if(id==='klar')this.ph=this.nx;if(id==='mix')this.mix(this.who);
    if(id==='gem'){this.ph='pas';if(this.who===0){this.who=1;this.nx='sted'}else{this.who=0;this.nx='skud'}}
  },
  fyr(n){
    const w=this.who,B=this.bo[1-w];if(B.shot[n]||this.wait>0)return;const k=B.ships.find(k=>this.cells(k).includes(n)),x=103+(n%8+.5)*68,y=140+((n>>3)+.5)*68;B.shot[n]=k?2:1;B.t[n]=T;
    if(!k){this.msg='Plask! Ved siden af';fx.burst(x,y,20,['#fff','#bfe9ff'],360,12);fx.ring(x,y,'#fff',70,12);beep(500,.3,'sine',.2,120);this.wait=1.5;return}
    fx.burst(x,y,30,[SUN,'#ff9a1f','#fff','#f0402e'],520,15);fx.ring(x,y,SUN,110,18);fx.shake=14;beep(170,.4,'sawtooth',.22,50);this.msg='Ramt! Skyd igen';
    if(this.cells(k).every(m=>B.shot[m]===2)){k.sunk=T;score[w]++;this.msg=score[w]<4?'Sænket! Skyd igen':'Alle skibe er sænket!';tune([523,659,784],.08);for(const m of this.cells(k))fx.confetti(103+(m%8+.5)*68,140+((m>>3)+.5)*68,10,rnd(0,6),480);if(score[w]===4)finish(w)}
  },
  update(dt){if(this.wait>0){this.wait-=dt;if(this.wait<=0){this.who=1-this.who;this.ph='pas';this.nx='skud';this.pt=T;this.msg=''}}},
  skibet(k,C,X,Y,s,o={}){
    const w=(k.v?1:k.n)*C,h=(k.v?k.n:1)*C,z=o.z===undefined?1:o.z;c.save();c.translate(X+k.x*C+w/2+(o.dx||0),Y+k.y*C+h/2+(o.dy||0));c.scale(z,z);if(k.v)c.rotate(Math.PI/2);const L=k.n*C-C*.16,b=C*.7;
    const hull=(dy,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(-L/2+b*.3,-b/2+dy);c.lineTo(L/2-b*.6,-b/2+dy);c.quadraticCurveTo(L/2,-b*.2+dy,L/2,dy);c.quadraticCurveTo(L/2,b*.2+dy,L/2-b*.6,b/2+dy);c.lineTo(-L/2+b*.3,b/2+dy);c.quadraticCurveTo(-L/2,b/2+dy,-L/2,dy);c.quadraticCurveTo(-L/2,-b/2+dy,-L/2+b*.3,-b/2+dy);c.fill()};
    hull(C*.1,'rgba(5,45,70,.35)');hull(0,o.sunk?'#5b6b73':DARK[s]);c.save();c.scale(.88,.76);hull(0,o.sunk?'#83949c':COL[s]);c.restore();
    for(let i=0;i<k.n;i++){const x=(i-(k.n-1)/2)*C;if(i===(k.n>>1)){disc(x,2,C*.24,'rgba(0,0,0,.25)');disc(x,0,C*.23,'#fff');c.save();c.translate(x,0);if(k.v)c.rotate(-Math.PI/2);disc(0,0,C*.19,COL[s]);face(C*.17,s,{mood:o.sunk?'svimmel':'glad',ph:k.x+k.n},0);c.restore()}else{disc(x,0,C*.13,'#dfe9ee');c.fillStyle='#aebfc8';rr(x,-C*.04,C*.28,C*.08,2);c.fill()}}
    c.restore();
  },
  hav(C,X,Y){
    c.fillStyle='#0f5f86';rr(X-14,Y-4,8*C+28,8*C+30,26);c.fill();c.fillStyle='#fff';rr(X-14,Y-14,8*C+28,8*C+28,26);c.fill();
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){c.fillStyle=(i+j)%2?'#4cc3ec':'#5fd0f4';c.fillRect(X+i*C,Y+j*C,C+.5,C+.5)}
    c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=C*.045;c.beginPath();for(let j=0;j<8;j++)for(let i=0;i<8;i+=2){const x=X+(i+(j%2)+.3)*C+Math.sin(T*1.3+i+j)*C*.08,y=Y+(j+.55)*C;c.moveTo(x,y);c.quadraticCurveTo(x+C*.12,y-C*.12,x+C*.22,y);c.quadraticCurveTo(x+C*.32,y+C*.1,x+C*.42,y)}c.stroke();
  },
  skud(B,C,X,Y){for(let n=0;n<64;n++){if(!B.shot[n])continue;const x=X+(n%8+.5)*C,y=Y+((n>>3)+.5)*C,z=elastic((T-B.t[n])/.6);
    if(B.shot[n]===1){c.strokeStyle='#fff';c.lineWidth=C*.08;c.beginPath();c.arc(x,y,C*.2*z,0,TAU);c.stroke();disc(x,y,C*.07*z,'#fff')}
    else{const f=1+.12*Math.sin(T*12+n);star(x,y,C*.42*z*f,'#f0402e',T*.7);star(x,y,C*.28*z*f,SUN,-T*.7);disc(x,y,C*.09*z,'#fff')}}},
  draw(){
    const w=this.who,q=T-this.pt;
    if(this.ph==='pas'){
      c.fillStyle=COL[w];c.fillRect(0,0,W,H);rays(375,400,800,'#fff',.13,14,.15);const z=elastic(q/.7);blob(375,400-Math.abs(Math.sin(T*3))*18,120,w,{rot:0,lift:10,mood:'glad',look:[0,60],sy:1+.04*Math.sin(T*6)});
      c.save();c.translate(375,585);c.scale(z,z);label(NAME[w]+'s tur',0,0,76,'#fff',DARK[w]);c.restore();text('Tag iPad\'en, og hold skærmen for dig selv',375,655,28,'#fff');
    }else{
      c.fillStyle='#23a6d9';c.fillRect(0,0,W,H);c.fillStyle='#35b4e4';for(let j=0;j<11;j++){c.beginPath();c.moveTo(0,j*100+30);for(let x=0;x<=W;x+=25)c.lineTo(x,j*100+30+Math.sin(x*.02+T+j)*10);c.lineTo(W,j*100+80);c.lineTo(0,j*100+80);c.fill()}
      const mine=this.bo[w],you=this.bo[1-w];this.hav(68,103,140);
      if(this.ph==='sted'){
        label('Gem dine skibe',375,62,56,'#fff',DARK[w]);for(const k of mine.ships)if(!this.drag||this.drag.k!==k)this.skibet(k,68,103,140,w,{z:.6+.4*elastic((T-k.t)/.6)});
        if(this.drag){const d=this.drag;this.skibet(d.k,68,103,140,w,{dx:d.dx,dy:d.dy,z:1.08})}text('Træk for at flytte. Tryk for at vende.',375,745,28,'#fff');
      }else{
        label(this.msg||'Vælg et felt, og skyd',375,62,50,'#fff',DARK[w]);for(const k of you.ships)if(k.sunk||winner>=0)this.skibet(k,68,103,140,1-w,{sunk:!!k.sunk});this.skud(you,68,103,140);
        if(this.sel>=0&&!you.shot[this.sel]&&!this.wait){const x=103+(this.sel%8+.5)*68,y=140+((this.sel>>3)+.5)*68;c.fillStyle='rgba(255,255,255,.35)';c.fillRect(103,y-34,544,68);c.fillRect(x-34,140,68,544);c.strokeStyle='#f0402e';c.lineWidth=7;c.beginPath();c.arc(x,y,26+3*Math.sin(T*12),0,TAU);c.moveTo(x-40,y);c.lineTo(x-12,y);c.moveTo(x+12,y);c.lineTo(x+40,y);c.moveTo(x,y-40);c.lineTo(x,y-12);c.moveTo(x,y+12);c.lineTo(x,y+40);c.stroke()}
        this.hav(28,263,742);for(const k of mine.ships)this.skibet(k,28,263,742,w,{sunk:!!k.sunk});this.skud(mine,28,263,742);
        text('Dine skibe',140,850,28,'#fff');for(const s of [0,1]){const y=800+s*92;blob(560,y,28,s,{rot:0,noShadow:true,mood:s===w?'glad':'sover'});for(let i=0;i<4;i++)star(608+i*32,y,14,i<score[s]?SUN:'rgba(5,45,70,.35)')}
      }
    }
    for(const b of this.knapper())knap(b,b.id==='mix'?'#bfe9ff':'#fff','rgba(5,45,70,.45)',INK,this.bt===b||this.bt&&this.bt.id===b.id,36);
  },
  scene(){
    c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=6;for(let j=0;j<3;j++){c.beginPath();for(let x=-150;x<=150;x+=10)c.lineTo(x,-30+j*48+Math.sin(x*.05+T*2+j)*6);c.stroke()}
    const u=(T*.6)%1.4,b=Math.sin(T*2)*4;this.skibet({x:0,y:0,n:3,v:false},58,-140,-24+b,0,{});this.skibet({x:0,y:0,n:2,v:false},58,40,-64-b,1,{});
    if(u<1){const x=lerp(-60,98,u),y=-34-Math.sin(u*Math.PI)*60;disc(x,y,8,INK)}else{const z=elastic((u-1)/.3);star(98,-36,34*z,'#f0402e',T);star(98,-36,22*z,SUN,-T)}
  }
};

// ---------- Artilleri ----------
// Begge står på hver sin jord. Kuglen falder mod den jord, den er nærmest, og planeterne trækker i den.
const art={name:'Artilleri',rule:'Træk bagud, og slip for at skyde, ligesom med en slangebøsse. Planeterne bøjer skuddet, og jorden får huller. Først til 3 træffere vinder.',goal:3,pause:[712,500],tile:['#3c2f7d','#1f1750','#fff'],
  init(){this.punch=[9,9];this.first=1-(this.first||0);this.turn=this.first;this.x=[rnd(170,580),rnd(170,580)];
    this.h=[0,1].map(()=>{const a=rnd(0,6),b=rnd(0,6);return Float32Array.from({length:151},(_,i)=>118+34*Math.sin(i*.055+a)+20*Math.sin(i*.13+b))});this.y=[0,1].map(s=>this.gr(s,this.x[s]));this.sky();this.shot=null;this.wait=0;this.aim=null;this.ghost=[[],[]];this.hurt=[9,9];this.fired=9},
  sky(){this.pl=[{x:rnd(230,330),y:rnd(415,470),r:rnd(38,54),k:0},{x:rnd(420,520),y:rnd(530,585),r:rnd(34,50),k:1}].map(p=>({...p,t:T}))},
  gr(s,x){const q=clamp(x/5,0,149.99),i=q|0;return lerp(this.h[s][i],this.h[s][i+1],q-i)},
  pos(s){const x=this.x[s],y=H-this.y[s]-28;return s?[W-x,H-y]:[x,y]},
  down(p){if(!this.aim&&!this.shot&&this.wait<=0&&winner<0&&sideOf(p.y)===this.turn&&Math.abs(this.y[this.turn]-this.gr(this.turn,this.x[this.turn]))<4)this.aim={id:p.id,x:p.x,y:p.y,dx:0,dy:0}},
  move(p){const a=this.aim;if(a&&a.id===p.id){a.dx=a.x-p.x;a.dy=a.y-p.y}},
  up(p,cancel){const a=this.aim;if(!a||a.id!==p.id)return;this.aim=null;const v=this.vel(a);if(cancel||!v)return;const [x,y]=this.pos(this.turn);this.shot={x,y,vx:v[0],vy:v[1],t:0,s:this.turn};this.ghost[this.turn]=[];this.fired=0;fx.burst(x,y,14,['#fff',SUN],380,11);beep(180,.35,'triangle',.25,620)},
  vel(a){const d=Math.hypot(a.dx,a.dy);if(d<28)return null;const v=clamp(d*4.2,250,980);return[a.dx/d*v,a.dy/d*v]},
  step(b,h){
    b.vy+=330*clamp((b.y-500)/120,-1,1)*h;for(const p of this.pl){const dx=p.x-b.x,dy=p.y-b.y,q=dx*dx+dy*dy,d=Math.sqrt(q)||1,a=p.r*p.r*820/(q+900);b.vx+=dx/d*a*h;b.vy+=dy/d*a*h}b.x+=b.vx*h;b.y+=b.vy*h;b.t+=h;
  },
  hits(b){
    if(this.pl.some(p=>Math.hypot(p.x-b.x,p.y-b.y)<p.r+8))return 'planet';for(const s of [0,1]){const [x,y]=this.pos(s);if((s!==b.s||b.t>.35)&&Math.hypot(x-b.x,y-b.y)<38)return 'krop'}
    if(b.x>=0&&b.x<=W&&(b.y>H-this.gr(0,b.x)||b.y<this.gr(1,W-b.x)))return 'jord';if(b.x<-260||b.x>W+260||b.y<-80||b.y>H+80||b.t>10)return 'ude';
  },
  bum(k){
    const b=this.shot;this.shot=null;this.wait=1.5;if(k==='ude'){fx.pop('Væk!','Væk!',80,1);beep(400,.4,'sine',.15,100);return}
    fx.shake=20;fx.burst(b.x,b.y,40,[SUN,'#ff9a1f','#fff','#f0402e'],620,17);fx.ring(b.x,b.y,'#fff',130,24);fx.ring(b.x,b.y,SUN,80,16);beep(140,.55,'sawtooth',.25,35);
    let dead=-1;for(const s of [0,1]){const [x,y]=this.pos(s);if(Math.hypot(x-b.x,y-b.y)<72&&(dead<0||s!==b.s))dead=s}
    for(const s of [0,1]){const o=own(b,s),top=H-o.y;for(let i=0;i<=150;i++){const dx=i*5-o.x;if(Math.abs(dx)<62){const cut=Math.sqrt(62*62-dx*dx),low=top-cut;if(this.h[s][i]>low&&top<this.h[s][i]+62)this.h[s][i]=Math.max(26,low)}}}
    if(dead>=0){const w=1-dead;this.hurt[dead]=0;this.punch[w]=0;this.wait=2.2;const o=dead===b.s?'Selvmål!':'Av!';fx.pop(w?o:'Træffer!',w?'Træffer!':o,96,1.6);tune([523,659,784],.09);this.moveTo=dead;point(w)}
  },
  tick(dt){for(const s of [0,1]){this.punch[s]+=dt;this.hurt[s]+=dt;const g=this.gr(s,this.x[s]);this.y[s]=this.y[s]>g?Math.max(g,this.y[s]-420*dt):lerp(this.y[s],g,1-Math.exp(-12*dt))}this.fired+=dt},
  update(dt){
    if(this.shot){const n=6;for(let i=0;i<n&&this.shot;i++){const b=this.shot;this.step(b,dt/n);const k=this.hits(b);if(i===0)this.ghost[b.s].push([b.x,b.y]);if(k)this.bum(k)}return}
    if(this.wait>0){this.wait-=dt;if(this.wait<=0){this.turn=1-this.turn;if(this.moveTo!==undefined){const s=this.moveTo;this.x[s]=rnd(130,620);this.y[s]=this.gr(s,this.x[s])+260;this.sky();this.moveTo=undefined}}}
  },
  planet(p,z=1){const r=p.r*z,A=p.k?['#ff9a5a','#d9622b','#ffc79a']:['#54d6c2','#239c8b','#a8f3e6'];disc(p.x,p.y,r*1.35,'rgba(255,255,255,.07)');disc(p.x,p.y,r,A[1]);c.save();c.beginPath();c.arc(p.x,p.y,r,0,TAU);c.clip();disc(p.x-r*.2,p.y-r*.22,r,A[0]);if(p.k){disc(p.x-r*.3,p.y-r*.1,r*.2,A[1]);disc(p.x+r*.2,p.y+r*.35,r*.14,A[1]);disc(p.x+r*.1,p.y-r*.5,r*.12,A[1])}else{oval(p.x,p.y-r*.35,r,r*.12,A[2]);oval(p.x,p.y+r*.15,r,r*.09,A[2])}oval(p.x-r*.4,p.y-r*.5,r*.26,r*.13,'rgba(255,255,255,.6)',-.6);c.restore();if(!p.k){c.strokeStyle='#ffe25c';c.lineWidth=r*.13;c.beginPath();c.ellipse(p.x,p.y,r*1.6,r*.42,-.35,-.25,Math.PI+.25);c.stroke()}},
  draw(){
    bg('art',()=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5a45b0');g.addColorStop(.5,'#241a5c');g.addColorStop(1,'#5a45b0');c.fillStyle=g;c.fillRect(0,0,W,H);let q=9;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<90;i++)disc(r()*W,r()*H,1+r()*2.4,'rgba(255,255,255,.7)')});
    this.pl.forEach(p=>this.planet(p,elastic((T-p.t)/.8)));
    this.ghost[this.turn].forEach((q,i)=>{if(i%3===0){c.globalAlpha=.35;disc(q[0],q[1],4,LITE[this.turn]);c.globalAlpha=1}});
    both(s=>{const h=this.h[s],path=d=>{c.beginPath();c.moveTo(-20,H+30);c.lineTo(-20,H-h[0]+d);for(let i=0;i<=150;i++)c.lineTo(i*5,H-h[i]+d);c.lineTo(W+20,H-h[150]+d);c.lineTo(W+20,H+30);c.fill()};c.fillStyle='#7ee04b';path(0);c.fillStyle='#2fbd5f';path(12);c.fillStyle='#8a5a2b';path(30);c.fillStyle='#74481f';path(62)});
    for(const s of [0,1]){
      const [x,y]=this.pos(s),me=this.turn===s,a=me&&this.aim,v=a&&this.vel(a),e=this.hurt[s]<2;
      if(v){const b={x,y,vx:v[0],vy:v[1],t:0,s};for(let i=0;i<34;i++){this.step(b,1/60);if(i%3===2)disc(b.x,b.y,7-i*.12,'#fff')}const px=x-a.dx*.35,py=y-a.dy*.35;c.strokeStyle='#d9a866';c.lineWidth=9;c.beginPath();c.moveTo(x-26,y);c.lineTo(px,py);c.lineTo(x+26,y);c.stroke();disc(px,py,11,INK)}
      blob(x,y-(s?-1:1)*(me&&!this.shot&&!a&&this.wait<=0?Math.abs(Math.sin(T*5))*7:0),30,s,{mood:e?'svimmel':this.punch[s]<2?'jubel':this.shot&&this.shot.s!==s&&Math.abs(this.shot.y-y)<230?'bange':a?'sur':'glad',look:this.shot?[this.shot.x-x,this.shot.y-y]:v?v:[0,s?60:-60],sy:1-.2*Math.exp(-8*this.fired)*(me?1:0)});
    }
    if(this.shot){const b=this.shot,g=this.ghost[b.s];g.slice(-14).forEach((q,i)=>{c.globalAlpha=i/20;disc(q[0],q[1],3+i*.6,SUN)});c.globalAlpha=1;disc(b.x,b.y,13,INK);disc(b.x-1,b.y-2,11,'#40584b');disc(b.x-4,b.y-5,4,'#fff')}
    both(s=>{for(let i=0;i<3;i++){const on=i<score[s],z=on&&i===score[s]-1?wob(this.punch[s]):1;star(60+i*50,962,21*z,on?SUN:'rgba(0,0,0,.3)')}if(this.turn===s&&!this.shot&&this.wait<=0&&!this.aim)label('Træk og slip!',375,960,38+Math.sin(T*5)*2,'#fff',DARK[s])});
  },
  scene(){
    for(let i=0;i<16;i++)disc(-150+i*61%300,-95+i*37%130,2,'#fff');this.planet({x:0,y:-8,r:32,k:0});c.fillStyle='#7ee04b';c.beginPath();c.moveTo(-190,64);c.quadraticCurveTo(-90,36,0,76);c.quadraticCurveTo(100,38,190,62);c.lineTo(190,150);c.lineTo(-190,150);c.fill();c.fillStyle='#2fbd5f';c.beginPath();c.moveTo(-190,78);c.quadraticCurveTo(-90,50,0,90);c.quadraticCurveTo(100,52,190,76);c.lineTo(190,150);c.lineTo(-190,150);c.fill();
    const u=(T*.55)%1.5;blob(-112,26,30,0,{rot:0,mood:u>1.05?'jubel':'glad',look:[60,-30]});blob(112,28,30,1,{rot:0,mood:u>1?'svimmel':u>.5?'bange':'glad',look:[-60,-40]});if(u<1){for(let i=0;i<8;i++){const q=Math.max(0,u-i*.03);disc(lerp(-112,112,q),20-Math.sin(q*Math.PI)*98,9-i,i?'rgba(255,210,31,.5)':'#fff')}}else{const z=elastic((u-1)/.4)*(1.5-u)*2;star(112,14,46*z,SUN,T)}
  }
};
