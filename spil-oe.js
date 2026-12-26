// ---------- Ø-riget ----------
// 15 øer med sejlruter. Hver ø giver guld i begyndelsen af ens tur. Tag den andens hovedø, eller få 12 øer.
const OE_PRIS={sol:2,havn:5,taarn:6},OE_RUNDER=20,OE_MAAL=12;
const oe={name:'Ø-riget',rule:'Dine øer giver guld til soldater, havne og tårne. Træk fra din ø til en anden for at sejle og angribe. Tag den andens hovedø, eller få 12 af de 15 øer. Efter 20 runder vinder det rigeste rige.',goal:0,tile:['#1fa3d8','#0b5c86','#fff'],
  init(){
    this.turn=this.first=1-(this.first||0);stor.init(this);this.nr=(this.nr||0)+1;this.runde=1;this.guld=[4,4];this.guld[1-this.first]+=3;this.valgt=this.maal=-1;this.antal=1;this.skib=this.kamp=null;this.fing=null;this.flyv=[];
    const j=()=>rnd(-11,11),v=shuffle([1,1,1,2,2,1]),P=[[375,752],[168,728],[588,716],[278,632],[474,612],[88,592],[664,584]].map((p,i)=>[p[0]+(i?j():0),p[1]+(i?j():0)]);
    const mk=(x,y,v,o,n)=>({x,y,v,o,n,brugt:0,havn:false,taarn:false,puls:9,r:Array.from({length:11},()=>rnd(.86,1.12)),art:Math.random()*4|0});
    this.O=P.map((p,i)=>mk(p[0],p[1],i?v[i-1]:3,i?-1:0,i?v[i-1]+(i>2?2:1):8));this.O.push(mk(375,500,3,-1,7));for(let i=6;i>=0;i--){const a=this.O[i],b=mk(W-a.x,H-a.y,a.v,i?-1:1,a.n);b.r=a.r;b.art=a.art;this.O.push(b)}
    // ø i og ø 14-i er hinandens spejlbilleder
    this.E=[[0,1],[0,2],[0,3],[0,4],[1,5],[1,3],[2,6],[2,4],[3,5],[3,4],[4,6],[3,7],[4,7]];this.E.push(...this.E.map(([a,b])=>[14-a,14-b]),[5,8],[6,9]);
    this.N=this.O.map((_,i)=>this.E.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]));for(const i of [0,14]){this.O[i].taarn=true;this.O[i].hoved=true}
    this.taend();this.nyRunde();
  },
  taend(){for(const s of [0,1])score[s]=this.O.filter(o=>o.o===s).length},
  indt(s){return this.O.reduce((a,o)=>a+(o.o===s?o.v+(o.havn?1:0):0),0)},
  nyRunde(){const s=this.turn;this.valgt=this.maal=-1;this.nyTur=T;for(const o of this.O){o.brugt=0;if(o.o===s)this.flyv.push({x:o.x,y:o.y,t:-Math.random()*.25,s})}this.guld[s]+=this.indt(s);tune([660,880],.07)},
  kan(i){const o=this.O[i];return Math.max(0,Math.min(o.n-1,o.n-o.brugt))},
  // naboer; med havn når skibene to ruter væk
  naar(i){const R=new Set(this.N[i]);if(this.O[i].havn)for(const k of this.N[i])for(const m of this.N[k])R.add(m);R.delete(i);return R},
  paa(p){let b=-1,d=52;this.O.forEach((o,i)=>{const q=Math.hypot(o.x-p.x,o.y-p.y);if(q<d){d=q;b=i}});return b},
  fri(){return!this.done&&!this.skib&&!this.kamp},
  down(p){if(!this.fri()||stor.down(this,p)||this.fing)return;const i=this.paa(p);this.fing={id:p.id,i,x:p.x,y:p.y,x0:p.x,y0:p.y}},
  move(p){if(stor.move(this,p))return;if(this.fing&&this.fing.id===p.id){this.fing.x=p.x;this.fing.y=p.y}},
  up(p,cancel){
    if(stor.up(this,p,cancel))return;const f=this.fing;if(!f||f.id!==p.id)return;this.fing=null;if(cancel||!this.fri())return;const i=f.i,j=this.paa(f),mig=k=>k>=0&&this.O[k].o===this.turn;
    if(i>=0&&j>=0&&i!==j&&mig(i)){this.valgt=i;this.sigt(j);return}
    if(i!==j)return;if(this.valgt>=0&&i>=0&&i!==this.valgt&&this.maal<0&&this.kan(this.valgt)&&this.naar(this.valgt).has(i)&&!mig(i)){this.sigt(i);return}
    this.maal=-1;this.valgt=mig(i)?i:-1;if(mig(i))beep(520,.06,'triangle',.16,620);
  },
  sigt(j){const k=this.kan(this.valgt);if(!k||!this.naar(this.valgt).has(j)){beep(160,.14,'sawtooth',.1);this.maal=-1;this.nej=T;return}this.maal=j;this.antal=k;beep(600,.07,'triangle',.18,800)},
  knapper(){
    if(!this.fri())return[];const y=854,h=58,g=this.guld[this.turn];
    if(this.maal>=0){const f=this.O[this.maal].o!==this.turn;return[{id:'mindre',x:230,y,w:62,h,t:'−',fs:38,off:this.antal<2},{id:'mere',x:376,y,w:62,h,t:'+',fs:36,off:this.antal>=this.kan(this.valgt)},{id:'sejl',x:500,y,w:150,h,t:f?'Angrib!':'Sejl!',fs:28,col:SUN},{id:'fortryd',x:655,y,w:128,h,t:'Fortryd',fs:23}]}
    const L=[];if(this.valgt>=0){const o=this.O[this.valgt];L.push({id:'sol',x:228,y,w:128,h,t:'Soldat '+OE_PRIS.sol,off:g<OE_PRIS.sol,col:'#d9f7c4'},{id:'havn',x:366,y,w:124,h,t:o.havn?'Har havn':'Havn '+OE_PRIS.havn,off:o.havn||g<OE_PRIS.havn,col:'#cdeaff'},{id:'taarn',x:498,y,w:124,h,t:o.taarn?'Har tårn':'Tårn '+OE_PRIS.taarn,off:o.taarn||g<OE_PRIS.taarn,col:'#ffe3c2'})}
    L.push({id:'slut',x:645,y,w:142,h,t:'Slut tur',fs:26,col:SUN});return L;
  },
  valgKnap(id){
    const s=this.turn,o=this.O[this.valgt];
    if(id==='slut')return this.slut();if(id==='mindre')return void this.antal--;if(id==='mere')return void this.antal++;if(id==='fortryd'){this.maal=-1;return}
    if(id==='sejl'){this.flyt(this.valgt,this.maal,this.antal);return}
    this.guld[s]-=OE_PRIS[id];o.puls=0;if(id==='sol'){o.n++;o.brugt++}else o[id]=true;fx.ring(o.x,o.y,'#fff',70,9);fx.burst(o.x,o.y,8,[SUN,'#fff'],220,7);if(id!=='sol')tune([440,660],.07);
  },
  flyt(i,j,n){const a=this.O[i],b=this.O[j];a.n-=n;a.brugt=Math.min(a.brugt,a.n);const d=Math.hypot(a.x-b.x,a.y-b.y);this.skib={i,j,n,t:0,tid:.35+d/330,s:this.turn};this.valgt=this.maal=-1;beep(200,.5,'triangle',.14,420)},
  slut(){
    const s=this.turn;this.valgt=this.maal=-1;if(s!==this.first){if(this.runde>=OE_RUNDER){const v=[0,1].map(k=>this.indt(k)*3+score[k]);this.vind(v[0]===v[1]?2:v[0]>v[1]?0:1);return}this.runde++}
    this.turn=1-s;this.nyRunde();if(s!==this.first&&this.runde===OE_RUNDER)fx.pop('Sidste runde!','Sidste runde!',76,1.4);
  },
  vind(s){this.done=true;finish(s);overIn=2.6;if(s<2){this.punch[s]=0;tune([523,659,784,1047],.1);for(const o of this.O)if(o.o===s)fx.confetti(o.x,o.y,9,rnd(0,6),520)}},
  update(dt){
    for(const o of this.O)o.puls+=dt;for(const f of this.flyv)f.t+=dt;this.flyv=this.flyv.filter(f=>f.t<.7);
    const k=this.skib;if(k){k.t+=dt;if(k.t<k.tid)return;this.skib=null;const o=this.O[k.j];if(o.o===k.s){o.n+=k.n;o.brugt+=k.n;o.puls=0;beep(400,.1,'triangle',.2,560)}else{this.kamp={j:k.j,a:k.n,s:k.s,t:0,A:1,D:1,vis:0,nr:0};if(!o.n)this.erobr()}return}
    const m=this.kamp;if(!m)return;m.t+=dt;const fart=Math.max(.3,1-m.nr*.06),o=this.O[m.j];
    if(m.vis===0&&m.t>.42*fart){do{m.A=1+Math.random()*6|0;m.D=1+Math.random()*6|0}while(m.A===m.D&&!o.taarn);m.vis=1;m.t=0;const v=m.A>m.D;m.v=v;if(v)o.n--;else m.a--;fx.shake=5;beep(v?330:180,.1,'square',.1,120);fx.burst(o.x+(v?18:-18),o.y,7,['#fff',v?(o.o<0?'#8a8f98':COL[o.o]):COL[m.s]],240,7)}
    else if(m.vis===1&&m.t>.4*fart){m.vis=0;m.t=0;m.nr++;if(!o.n)this.erobr();else if(!m.a){this.kamp=null;tune([300,220,160],.1);fx.pop(o.o===0?'Holdt stand!':null,o.o===1?'Holdt stand!':null,64,1);o.puls=0}}
  },
  erobr(){
    const m=this.kamp,o=this.O[m.j],gl=o.o;this.kamp=null;o.o=m.s;o.n=o.brugt=m.a;o.taarn=false;o.puls=0;this.taend();this.punch[m.s]=0;fx.ring(o.x,o.y,COL[m.s],120,16);fx.confetti(o.x,o.y,22,rnd(0,6),560);tune([523,659,784],.08);
    if(o.hoved&&gl>=0||score[m.s]>=OE_MAAL)this.vind(m.s);
  },
  tick(dt){stor.tick(this,dt)},
  form(o,R,dy=0){c.beginPath();const n=o.r.length;const P=o.r.map((k,i)=>{const a=i/n*TAU;return[o.x+Math.cos(a)*R*k*1.08,o.y+dy+Math.sin(a)*R*k*.9]});for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;i?0:c.moveTo((P[n-1][0]+a[0])/2,(P[n-1][1]+a[1])/2);c.quadraticCurveTo(a[0],a[1],mx,my)}c.closePath()},
  pynt(o,R){
    const palme=(x,y,k)=>{c.strokeStyle='#8a5312';c.lineWidth=4*k;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5*k,y-9*k,x+2*k,y-19*k);c.stroke();c.strokeStyle='#1f8f3f';c.lineWidth=5*k;for(const a of [-2.9,-2.2,-1,-.2]){c.beginPath();c.moveTo(x+2*k,y-19*k);c.quadraticCurveTo(x+2*k+Math.cos(a)*9*k,y-26*k,x+2*k+Math.cos(a)*15*k,y-17*k);c.stroke()}};
    const bjerg=(x,y,k)=>{c.fillStyle='#7c6f8e';c.beginPath();c.moveTo(x-17*k,y);c.lineTo(x,y-28*k);c.lineTo(x+17*k,y);c.fill();c.fillStyle='#5d5170';c.beginPath();c.moveTo(x,y-28*k);c.lineTo(x+17*k,y);c.lineTo(x+3*k,y);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(x-6*k,y-18*k);c.lineTo(x,y-28*k);c.lineTo(x+6*k,y-18*k);c.lineTo(x,y-14*k);c.fill()};
    const gran=(x,y,k)=>{c.fillStyle='#6b3d12';c.fillRect(x-2*k,y-6*k,4*k,7*k);for(const [w,q] of [[11,5],[8,13]]){c.fillStyle=q>9?'#23a050':'#167a3a';c.beginPath();c.moveTo(x-w*k,y-q*k);c.lineTo(x,y-(q+14)*k);c.lineTo(x+w*k,y-q*k);c.fill()}};
    const {x,y}=o,F=[palme,bjerg,gran,palme][o.art];F(x-R*.62,y-R*.12,.95);if(o.v>1)F(x+R*.62,y-R*.2,.85);
  },
  draw(){
    const O=this.O,s=this.turn;
    bg('oe'+this.nr,()=>{
      c.fillStyle='#0f7fb4';c.fillRect(0,0,W,H);stor.boelger(180,820,'#27a9dd','#55c3ec',this.nr);for(const o of O){c.fillStyle='rgba(150,235,255,.45)';this.form(o,o.hoved?74:64,3);c.fill()}
      c.lineCap='round';c.setLineDash([2,13]);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=5;for(const [a,b] of this.E){c.beginPath();c.moveTo(O[a].x,O[a].y);c.lineTo(O[b].x,O[b].y);c.stroke()}c.setLineDash([]);
      for(const o of O){const R=o.hoved||o.v>2?55:47;c.fillStyle='rgba(0,50,90,.3)';this.form(o,R,11);c.fill();c.fillStyle='#d9a94e';this.form(o,R,6);c.fill();c.fillStyle='#ffe6a0';this.form(o,R);c.fill();c.fillStyle='#3aa845';this.form(o,R-9,1);c.fill();c.fillStyle='#6ccf55';this.form(o,R-10,-3);c.fill()}
      for(const y of [0,820]){c.fillStyle='#0b5c86';c.fillRect(0,y,W,180);c.fillStyle='#ffe6a0';c.fillRect(0,y?820:174,W,6)}
    });
    const val=this.valgt>=0?this.valgt:this.fing&&this.fing.i>=0&&O[this.fing.i].o===s?this.fing.i:-1,R=val>=0&&this.fri()?this.naar(val):new Set(),k=val>=0?this.kan(val):0;
    O.forEach((o,i)=>{const r=o.hoved||o.v>2?55:47;
      if(o.o>=0){c.strokeStyle=COL[o.o];c.lineWidth=7;this.form(o,r+2,1);c.stroke()}
      if(k&&R.has(i)){c.strokeStyle=o.o===s?'#fff':SUN;c.globalAlpha=.55+.4*Math.sin(T*6);c.lineWidth=6;this.form(o,r+12,2);c.stroke();c.globalAlpha=1}
      if(i===val){c.strokeStyle='#fff';c.lineWidth=7;this.form(o,r+9+Math.sin(T*6)*2,2);c.stroke()}
      stor.vend(this,o.x,o.y,()=>{const q={...o,x:0,y:0};this.pynt(q,r);
        if(o.havn){c.fillStyle='#8a5312';c.fillRect(r-13,8,30,7);c.fillRect(r-6,8,4,15);c.fillRect(r+9,8,4,15);stor.skib(r+7,-1,.42,o.o)}
        if(o.taarn){c.fillStyle='#8b93a6';c.fillRect(-r+3,-2,22,30);c.fillStyle='#b9c0d0';c.fillRect(-r+3,-2,15,30);c.fillStyle='#8b93a6';for(const a of [0,9,18])c.fillRect(-r+1+a,-9,7,9);c.fillStyle='#2f3445';c.fillRect(-r+11,12,7,16)}
        if(o.hoved){c.fillStyle=SUN;c.beginPath();c.moveTo(-17,-31);c.lineTo(-20,-50);c.lineTo(-9,-41);c.lineTo(0,-54);c.lineTo(9,-41);c.lineTo(20,-50);c.lineTo(17,-31);c.fill()}
        const z=1+.35*Math.exp(-6*o.puls)*Math.cos(o.puls*18),col=o.o<0?'#8a8f98':COL[o.o],dk=o.o<0?'#565b66':DARK[o.o];c.save();c.scale(z,z);disc(0,4,23,dk);disc(0,0,23,col);oval(-8,-13,8,4,'rgba(255,255,255,.5)',-.5);text(o.n,0,1,o.n>9?26:30,'#fff');c.restore();
        for(let m=0;m<o.v;m++)stor.moent((m-(o.v-1)/2)*15,34,7.5)});
    });
    // sigtepil
    const f=this.fing,til=this.maal>=0?O[this.maal]:f&&f.i>=0&&O[f.i].o===s&&Math.hypot(f.x-f.x0,f.y-f.y0)>25?f:null;
    if(til&&val>=0){const a=O[val],d=Math.hypot(til.x-a.x,til.y-a.y)||1,ux=(til.x-a.x)/d,uy=(til.y-a.y)/d;c.lineCap='round';for(const [o,col,w] of [[5,DARK[s],16],[0,'#fff',14]]){c.strokeStyle=c.fillStyle=col;c.lineWidth=w;c.setLineDash([1,24]);c.lineDashOffset=-T*60;c.beginPath();c.moveTo(a.x+ux*36,a.y+uy*36+o);c.lineTo(til.x-ux*46,til.y-uy*46+o);c.stroke();c.setLineDash([]);c.beginPath();const ex=til.x-ux*30,ey=til.y-uy*30+o;c.moveTo(ex,ey);c.lineTo(ex-ux*26-uy*18,ey-uy*26+ux*18);c.lineTo(ex-ux*26+uy*18,ey-uy*26-ux*18);c.fill()}}
    if(this.skib){const q=this.skib,a=O[q.i],b=O[q.j],e=smooth(q.t/q.tid),x=lerp(a.x,b.x,e),y=lerp(a.y,b.y,e);stor.vend(this,x,y,()=>{stor.skib(0,-4+Math.sin(T*7)*2,1.15,q.s,Math.sin(T*5)*.06);disc(24,14,15,DARK[q.s]);disc(24,12,15,'#fff');text(q.n,24,13,20,DARK[q.s])})}
    if(this.kamp){const m=this.kamp,o=O[m.j];stor.vend(this,o.x,clamp(o.y,300,700),()=>{const z=m.nr||m.vis?1:elastic(m.t/.4);c.scale(z,z);c.fillStyle='rgba(6,40,70,.35)';rr(-112,-48,224,112,26);c.fill();c.fillStyle='#fffdf2';rr(-112,-56,224,112,26);c.fill();const rul=!m.vis,df=o.o;
      for(const [x,n,sp,ant,tab] of [[-54,m.A,m.s,m.a,m.vis&&!m.v],[54,m.D,df,o.n,m.vis&&m.v]]){stor.terning(x,-14,25,rul?1+(Math.floor(T*18)+(x>0?3:0))%6:n,rul?Math.sin(T*20+x)*.4:0,sp<0?'#8a8f98':COL[sp],'#fff');text(ant,x,34,26,tab?'#e02020':INK)}text('mod',0,-12,17,'#7a8a80');if(o.taarn)text('+ tårn',0,34,16,'#7a8a80')})}
    for(const q of this.flyv)if(q.t>0){const e=smooth(q.t/.7),x=lerp(q.x,q.s?W-80:80,e),y=lerp(q.y,q.s?146:854,e);stor.moent(x,y-Math.sin(e*Math.PI)*40,12)}
    both(s=>{const me=s===this.turn;stor.moent(62,854,27);text(this.guld[s],100,856,38,'#fff','left');
      if(!me||this.done)text(`+${this.indt(s)} guld hver runde`,430,856,24,'rgba(255,255,255,.8)');
      else if(!this.fri())text(this.kamp?(this.O[this.kamp.j].taarn?'Tårnet vinder, når terningerne er ens':'Højeste terning vinder'):'Skibene sejler …',430,856,24,'#fff');
      else if(this.maal>=0)text(this.antal,303,856,40,'#fff');
      else if(this.valgt<0){c.font='700 22px '+FONT;wrap('Tryk på en af dine øer, eller træk til en anden ø',360,855,330,21,'#fff')}});
    stor.knapper(this);bars(this,this.kamp?'Kamp!':'Runde '+this.runde+' af '+OE_RUNDER);
  },
  scene(){
    const u=T%4;c.save();rr(-150,-92,300,190,20);c.clip();c.save();c.translate(-375,0);stor.boelger(-92,98,'#27a9dd','#55c3ec',3);c.restore();c.restore();
    const O=oe.S||(oe.S=[[-82,30,0,0],[84,-22,1,1]].map(([x,y,o,art])=>({x,y,o,art,v:2,r:[1,.94,1.08,.98,1.1,.92,1.04,1,.95,1.08,.97]}))),taget=u>2.3;
    O.forEach((o,i)=>{const s=i&&taget?0:o.o;c.fillStyle='#d9a94e';oe.form(o,46,7);c.fill();c.fillStyle='#ffe6a0';oe.form(o,46);c.fill();c.fillStyle='#6ccf55';oe.form(o,37,-2);c.fill();c.strokeStyle=COL[s];c.lineWidth=6;oe.form(o,47,1);c.stroke();oe.pynt(o,50);blob(o.x,o.y,17,s,{rot:0,noShadow:true,mood:i&&taget?'jubel':'glad'})});
    if(!taget){const e=smooth(u/2.2);stor.skib(lerp(-50,46,e),lerp(8,-8,e)+Math.sin(T*6)*2,1.1,0,Math.sin(T*4)*.06)}
  }
};
