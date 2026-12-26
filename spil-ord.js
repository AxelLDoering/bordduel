// ---------- Ordduel ----------
// 11×11 felter. Ordlisten ligger i spil-ord-data.js. Navnet er ordd, fordi ord er for kort og let at støde sammen med.
const ORDD_POSE='EEEEEEEEAAAARRRRNNNNTTTTDDDSSSLLLIIIGGKKMMOOVVFFBBUUHHÅÆØPJYC??',ORDD_ALF='ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ',ORDD_P={E:1,A:1,R:1,N:1,T:1,S:1,L:1,I:1,D:2,O:2,G:3,K:3,M:3,F:3,U:3,V:4,B:4,H:4,P:4,Ø:5,Å:5,Y:5,Æ:6,J:6,C:9,'?':0},ORDD_X=67,ORDD_Y=192,ORDD_C=56;
// W: ord ×3, w: ord ×2, L: bogstav ×3, l: bogstav ×2. Et kvart bræt, der spejles
const ORDD_BRAET=['W..l.L','.w..l.','..w..l','l..L..','.l..l.','L.l..*'],ORDD_FELT={W:['#ff8a4c','3×','ord'],w:['#ffc0a0','2×','ord'],L:['#4fa8e8','3×','bogst.'],l:['#b5def7','2×','bogst.'],'*':['#ffd21f','','']};
const ordd={name:'Ordduel',rule:'Læg bogstaver, så de danner danske ord på 2 til 8 bogstaver, der hænger sammen med dem på brættet. Hvert bogstav giver point, og farvede felter ganger op. Alle syv på én gang giver 30 ekstra. Flest point vinder.',goal:0,tile:['#f3e3bd','#a8854a',INK],
  init(){
    if(!this.ord){const S=this.ord=new Set();let p='',i=0;const d=ORDD_LISTE,n=d.length;while(i<n){let j=i+1;while(j<n&&d.charCodeAt(j)>57)j++;p=p.slice(0,+d[i])+d.slice(i+1,j);S.add(p);i=j}}
    this.turn=this.first=1-(this.first||0);stor.init(this);this.B=new Array(121).fill(null);this.pose=shuffle(ORDD_POSE.split(''));this.H=[[],[]];this.lagt=[];this.pas=0;this.bytter=null;this.vaelger=null;this.fing=null;this.sv=null;this.nej=-9;this.vundet=[];this.nr=0;this.runde=0;for(const s of [0,1])this.traek(s);this.tjek();
  },
  traek(s){while(this.H[s].length<7&&this.pose.length)this.H[s].push({b:this.pose.pop(),s,t:T+this.H[s].length*.06,n:++this.nr})},
  bonus(i){const x=i%11,y=i/11|0;return ORDD_BRAET[y>5?10-y:y][x>5?10-x:x]},
  // brikkens plads på hylden i ejerens eget koordinatsystem
  hylde(k){return[48+k*61,856]},
  vis(q){return q.b==='?'?q.v||'':q.b},
  feltXY(i){return[ORDD_X+(i%11+.5)*ORDD_C,ORDD_Y+((i/11|0)+.5)*ORDD_C]},
  felt(p){const x=Math.floor((p.x-ORDD_X)/ORDD_C),y=Math.floor((p.y-ORDD_Y)/ORDD_C);return x<0||y<0||x>10||y>10?-1:y*11+x},
  down(p){
    if(this.done||this.sv||stor.down(this,p)||this.fing)return;const s=this.turn,q=own(p,s);
    if(this.vaelger){const x=Math.floor((q.x-(375-3*78))/78),y=Math.floor((q.y-330)/72),k=y*6+x;if(x>=0&&x<6&&y>=0&&ORDD_ALF[k]&&k<29){this.vaelger.v=ORDD_ALF[k];this.vaelger=null;beep(560,.08,'triangle',.2,760);this.tjek()}return}
    const k=this.H[s].findIndex((_,k)=>{const [x,y]=this.hylde(k);return Math.abs(q.x-x)<31&&Math.abs(q.y-y)<38});
    if(this.bytter){if(k>=0){const n=this.H[s][k].n;this.bytter.has(n)?this.bytter.delete(n):this.bytter.add(n);beep(440,.05,'triangle',.15)}return}
    if(k>=0){this.fing={id:p.id,q:this.H[s][k],fra:k,x:p.x,y:p.y,x0:p.x,y0:p.y};return}
    const i=this.felt(p),l=this.lagt.find(l=>l.i===i);if(l)this.fing={id:p.id,q:l.q,fraI:i,x:p.x,y:p.y,x0:p.x,y0:p.y};else if(this.valgt)this.fing={id:p.id,felt:i,x:p.x,y:p.y,x0:p.x,y0:p.y};
  },
  move(p){if(stor.move(this,p))return;const f=this.fing;if(f&&f.id===p.id){f.x=p.x;f.y=p.y;if(Math.hypot(p.x-f.x0,p.y-f.y0)>12)f.traek=true}},
  // punktet midt på den brik, man trækker: lidt over fingeren
  spids(f){return{x:f.x,y:f.y-(this.turn?-34:34)}},
  up(p,cancel){
    if(stor.up(this,p,cancel))return;const f=this.fing,s=this.turn;if(!f||f.id!==p.id)return;this.fing=null;if(cancel||this.done)return;
    if(!f.traek){ // tryk: vælg en brik, og tryk så på et felt
      if(f.q&&f.fraI===undefined){this.valgt=this.valgt===f.q?null:f.q;beep(460,.05,'triangle',.15);return}if(f.fraI!==undefined){this.hjem(f.fraI);this.tjek();return}if(this.valgt&&f.felt>=0)this.placer(this.valgt,f.felt);return}
    if(!f.q)return;const m=this.spids(f),i=this.felt(m),q=own(p,s);
    if(i>=0&&!this.B[i]&&!this.lagt.some(l=>l.i===i&&l.q!==f.q)){if(f.fraI!==undefined){this.lagt=this.lagt.filter(l=>l.q!==f.q);this.H[s].push(f.q)}this.placer(f.q,i);return}
    if(f.fraI!==undefined){this.hjem(f.fraI);this.tjek();return}
    if(q.y>800){const k=clamp(Math.round((q.x-48)/61),0,this.H[s].length-1);this.H[s].splice(f.fra,1);this.H[s].splice(k,0,f.q)}
  },
  placer(q,i){if(this.B[i]||this.lagt.some(l=>l.i===i)){beep(160,.1,'sawtooth',.1);return}const s=this.turn;this.H[s].splice(this.H[s].indexOf(q),1);this.lagt.push({i,q});q.t=T;this.valgt=null;beep(240,.07,'triangle',.25,170);if(q.b==='?'&&!q.v)this.vaelger=q;this.tjek()},
  hjem(i){const k=this.lagt.findIndex(l=>l.i===i);if(k<0)return;const q=this.lagt.splice(k,1)[0].q;if(q.b==='?')q.v='';q.t=T;this.H[this.turn].push(q);beep(300,.06,'triangle',.15,240)},
  alleHjem(){for(const l of this.lagt.slice())this.hjem(l.i);this.tjek()},
  // regner lagte brikker ud: {fejl} eller {ord:[…],p}
  regn(){
    const L=this.lagt;if(!L.length)return{fejl:''};const M=new Map(L.map(l=>[l.i,l.q])),at=(x,y)=>x<0||y<0||x>10||y>10?null:M.get(y*11+x)||this.B[y*11+x],X=L.map(l=>l.i%11),Y=L.map(l=>l.i/11|0);
    const vand=Y.every(y=>y===Y[0]),lod=X.every(x=>x===X[0]);if(!vand&&!lod)return{fejl:'Læg på én linje'};
    const tom=this.B.every(b=>!b);if(tom&&!M.has(60))return{fejl:'Begynd på stjernen'};if(tom&&L.length<2)return{fejl:'Mindst 2 bogstaver'};
    if(!tom&&!L.some(({i})=>{const x=i%11,y=i/11|0;return[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const u=x+a,v=y+b;return u>=0&&v>=0&&u<11&&v<11&&this.B[v*11+u]})}))return{fejl:'Rør et andet ord'};
    const laes=(x,y,dx,dy)=>{while(at(x-dx,y-dy)){x-=dx;y-=dy}const w={t:'',F:[],p:0};let g=1;while(at(x,y)){const i=y*11+x,q=at(x,y),ny=M.has(i),b=ny?this.bonus(i):'.';w.t+=this.vis(q);w.F.push(i);w.p+=ORDD_P[q.b]*(b==='L'?3:b==='l'?2:1);g*=b==='W'?3:b==='w'||b==='*'?2:1;x+=dx;y+=dy}w.p*=g;return w};
    const dx=vand&&(L.length>1||at(X[0]-1,Y[0])||at(X[0]+1,Y[0]))?1:0,h=laes(X[0],Y[0],dx,1-dx);if(!L.every(l=>h.F.includes(l.i)))return{fejl:'Der er hul i ordet'};
    const O=[h];for(const l of L){const w=laes(l.i%11,l.i/11|0,1-dx,dx);if(w.F.length>1)O.push(w)}return{ord:O,p:O.reduce((a,w)=>a+w.p,0)+(L.length===7?30:0)};
  },
  tjek(){this.res=this.regn()},
  knapper(){
    if(this.sv||this.done)return[];const y=856,h=58;
    if(this.vaelger)return[{id:'fortrydj',x:375,y:718,w:180,h:50,t:'Fortryd',fs:23}];
    if(this.bytter)return[{id:'byttil',x:548,y,w:122,h,t:this.bytter.size?'Byt '+this.bytter.size:'Vælg …',fs:24,col:SUN,off:!this.bytter.size||this.bytter.size>this.pose.length},{id:'fortrydb',x:676,y,w:122,h,t:'Fortryd',fs:23}];
    if(this.lagt.length)return[{id:'laeg',x:548,y,w:122,h,t:'Læg!',fs:28,col:SUN,off:!!this.res.fejl},{id:'hent',x:676,y,w:122,h,t:'Tag hjem',fs:22}];
    return[{id:'byt',x:548,y,w:122,h,t:'Byt',fs:25,off:!this.pose.length},{id:'pas',x:676,y,w:122,h,t:'Pas',fs:25}];
  },
  valgKnap(id){
    const s=this.turn;if(id==='fortrydj'){const l=this.lagt.find(l=>l.q===this.vaelger);this.vaelger=null;if(l)this.hjem(l.i);this.tjek()}
    if(id==='hent')this.alleHjem();if(id==='byt'){this.valgt=null;this.bytter=new Set()}if(id==='fortrydb')this.bytter=null;
    if(id==='byttil'){const ud=this.H[s].filter(q=>this.bytter.has(q.n));this.H[s]=this.H[s].filter(q=>!this.bytter.has(q.n));this.bytter=null;this.traek(s);for(const q of ud)this.pose.push(q.b);shuffle(this.pose);this.pas++;this.naeste()}
    if(id==='pas'){this.pas++;fx.pop(s?null:'Pas',s?'Pas':null,80,.8);this.naeste()}
    if(id==='laeg'){
      const lang=this.res.ord.find(w=>w.t.length>8),d=lang||this.res.ord.find(w=>!this.ord.has(w.t.toLowerCase()));
      if(d){this.nej=T;this.fejlord=lang?'Højst 8 bogstaver':`»${d.t}« kender jeg ikke`;fx.shake=6;beep(150,.25,'sawtooth',.14,100);return}
      const r=this.res;for(const l of this.lagt)this.B[l.i]=l.q;const n=this.lagt.length;this.lagt=[];this.pas=0;score[s]+=r.p;this.punch[s]=0;this.sv={r,t:0,s,syv:n===7,F:new Set(r.ord.flatMap(w=>w.F))};this.sidste=this.sv.F;tune([523,659,784].concat(r.p>19?[1047]:[]),.08);for(const i of this.sv.F){const [x,y]=this.feltXY(i);fx.burst(x,y,4,[SUN,'#fff'],260,7)}if(n===7)fx.confetti(375,500,60,rnd(0,6),900);
    }
  },
  naeste(){if(this.pas>=4||(!this.pose.length&&this.H.some(h=>!h.length))){this.slutspil();return}this.turn=1-this.turn;this.nyTur=T;this.valgt=null;this.tjek()},
  slutspil(){for(const s of [0,1])score[s]=Math.max(0,score[s]-this.H[s].reduce((a,q)=>a+ORDD_P[q.b],0));this.done=true;finish(score[0]===score[1]?2:score[0]>score[1]?0:1);overIn=2.6},
  update(dt){const v=this.sv;if(!v)return;v.t+=dt;if(v.t>1.5){this.sv=null;this.traek(this.turn);this.naeste()}},
  tick(dt){stor.tick(this,dt)},
  brik(q,x,y,z,rot,o={}){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.fillStyle='rgba(70,40,0,.3)';rr(-26,-20+(o.loft||0),54,54,10);c.fill();c.fillStyle=o.ny?'#d99a00':'#b8935a';rr(-26,-22,52,52,10);c.fill();c.fillStyle=o.lys?SUN:o.ny?'#fff6c8':'#fff3d6';rr(-26,-26,52,51,10);c.fill();c.fillStyle='rgba(255,255,255,.6)';rr(-21,-23,42,5,2.5);c.fill();
    const t=this.vis(q);if(q.b==='?'&&!t)star(0,0,16,'#e0402a');else{text(t,-2,1,34,q.b==='?'?'#e0402a':'#3a2408');if(q.b!=='?')text(ORDD_P[q.b],18,16,13,'#8a5312')}c.restore();
  },
  draw(){
    const C=ORDD_C,X=ORDD_X,Y=ORDD_Y,s=this.turn,rot=this.vt*Math.PI;
    bg('ordd',()=>{c.fillStyle='#2f9c8a';c.fillRect(0,0,W,H);const r=stor.froe(3);for(let i=0;i<46;i++){c.save();c.translate(r()*W,r()*H);c.rotate(r()*6);text(ORDD_ALF[r()*29|0],0,0,40+r()*40,'rgba(255,255,255,.07)');c.restore()}
      c.fillStyle='rgba(0,50,45,.35)';rr(X-13,Y,11*C+26,11*C+26,26);c.fill();c.fillStyle='#8a5a2b';rr(X-13,Y-13,11*C+26,11*C+34,26);c.fill();c.fillStyle='#b97a3e';rr(X-13,Y-13,11*C+26,11*C+26,26);c.fill();c.fillStyle='#e8d3a4';rr(X-3,Y-3,11*C+6,11*C+6,14);c.fill();
      for(let i=0;i<121;i++){const [x,y]=this.feltXY(i),f=ORDD_FELT[this.bonus(i)];c.fillStyle=f?f[0]:'#f7ebcb';rr(x-C/2+2,y-C/2+2,C-4,C-4,8);c.fill()}});
    for(let i=0;i<121;i++){const f=ORDD_FELT[this.bonus(i)];if(!f||this.B[i])continue;const [x,y]=this.feltXY(i);c.save();c.translate(x,y);c.rotate(rot);if(!f[1])star(0,1,19,'#fff');else{const m=this.bonus(i)==='W'||this.bonus(i)==='L'?'#fff':'#5a3a20';text(f[1],0,-7,21,m);text(f[2],0,12,13,m)}c.restore()}
    this.B.forEach((q,i)=>{if(!q)return;const [x,y]=this.feltXY(i),v=this.sv&&this.sv.F.has(i),z=v?1+.16*Math.max(0,Math.sin((this.sv.t*7-(i%11+(i/11|0))*.35))):1;this.brik(q,x,y,z,rot,{lys:v})});
    const ryst=T-this.nej<.4?Math.sin(T*60)*5:0,f=this.fing,drag=f&&f.traek&&f.q;
    for(const l of this.lagt){if(drag&&f.q===l.q)continue;const [x,y]=this.feltXY(l.i);this.brik(l.q,x+ryst,y,1+.15*(1-elastic((T-l.q.t)/.4)),rot,{ny:true})}
    if(this.lagt.length&&this.res.p&&!this.sv){const h=this.res.ord[0].F,[x,y]=this.feltXY(h[s?0:h.length-1]);stor.vend(this,x,y,()=>{disc(27,29,19,DARK[s]);disc(27,27,19,COL[s]);stor.passer(this.res.p,27,28,30,21,'#fff')})}
    if(this.valgt&&!drag&&f===null){const m=.5+.5*Math.sin(T*5);c.strokeStyle='rgba(255,255,255,'+(.35+.4*m)+')';c.lineWidth=6;rr(X-3,Y-3,11*C+6,11*C+6,14);c.stroke()}
    if(drag){const m=this.spids(f),i=this.felt(m);if(i>=0&&!this.B[i]){const [x,y]=this.feltXY(i);c.strokeStyle=COL[s];c.lineWidth=5;rr(x-C/2+2,y-C/2+2,C-4,C-4,8);c.stroke()}}
    both(k=>{c.fillStyle='#8a5a2b';rr(12,826,470,66,14);c.fill();c.fillStyle='#b97a3e';rr(12,820,470,64,14);c.fill();
      this.H[k].forEach((q,j)=>{if(drag&&f.q===q)return;const [x,y]=this.hylde(j),op=k===s&&(this.valgt===q||this.bytter&&this.bytter.has(q.n))?14:0,z=elastic((T-q.t)/.5);c.globalAlpha=k===s?1:.8;this.brik(q,x,y-4-op,1.06*z,0,{lys:op>0});c.globalAlpha=1});
      if(k!==s||this.sv)text(this.pose.length+' i posen',612,856,24,'rgba(255,255,255,.85)')});
    if(drag){const m=this.spids(f);this.brik(f.q,m.x,m.y,1.25,s?Math.PI:0,{ny:true,loft:9})}
    if(this.vaelger)stor.side(s,()=>{c.fillStyle='rgba(0,50,45,.45)';rr(118,262,514,510,30);c.fill();c.fillStyle='#fffdf2';rr(118,254,514,506,30);c.fill();text('Hvad skal jokeren være?',375,295,28,INK);for(let k=0;k<29;k++)c.save(),c.translate(375-3*78+(k%6+.5)*78,330+((k/6|0)+.5)*72),c.fillStyle='#b8935a',rr(-30,-25,60,58,11),c.fill(),c.fillStyle='#fff3d6',rr(-30,-29,60,57,11),c.fill(),text(ORDD_ALF[k],0,1,34,'#3a2408'),c.restore()});
    if(this.sv)stor.vend(this,375,500,()=>{const v=this.sv,z=elastic(v.t/.6)*(v.t>1.3?(1.5-v.t)*5:1);c.scale(z,z);label('+'+v.r.p,0,-10,130,'#fff',DARK[v.s]);const t=v.syv?'Alle syv! +30':v.r.ord[0].t;label(t,0,82,46,SUN,DARK[v.s])});
    if(T-this.nej<1.8&&this.lagt.length)stor.vend(this,375,500,()=>{const q=T-this.nej,z=elastic(q/.5);c.scale(z,z);c.fillStyle='rgba(60,10,10,.35)';rr(-230,-38,460,90,28);c.fill();c.fillStyle='#fff';rr(-230,-46,460,90,28);c.fill();stor.passer(this.fejlord,0,0,420,32,'#c43020')});
    stor.knapper(this);bars(this,this.sv?'Flot!':this.bytter?'Hvilke skal væk?':this.lagt.length?this.res.fejl?this.res.fejl:this.res.p+' point!':'Læg et ord!');
  },
  scene(){
    const u=T%4;c.fillStyle='#8a5a2b';rr(-128,-30,256,88,16);c.fill();c.fillStyle='#e8d3a4';rr(-128,-38,256,88,16);c.fill();for(let i=0;i<4;i++){c.fillStyle=i===3?'#ff8a4c':'#f7ebcb';rr(-120+i*61,-30,57,72,9);c.fill()}text('3×',91,-2,24,'#fff');text('ord',91,20,15,'#fff');
    'SPIL'.split('').forEach((b,i)=>{const q=(u-.3-i*.35)/.45;if(q<=0)return;const e=outBack(q);ordd.brik({b},-91+i*61,lerp(-120,6,e),1.06,0,{lys:u>2.2&&Math.sin(T*9-i)>0})});if(u>2.2)label('+24',0,-62,46*elastic((u-2.2)/.6),SUN,'#8a5312');
  }
};
