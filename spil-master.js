// ---------- Mastermind ----------
// Begge laver en kode til den anden. Så gættes der runde for runde, og den, der knækker koden i færrest gæt, vinder.
const MF=[['#f0402e','#9c1c10','#ff9c86'],['#1d6bf0','#0f3f9e','#7db6ff'],['#ffcf14','#b87e00','#fff0a0'],['#1fa552','#0c5a33','#8be8ac'],['#9b4be0','#582092','#d3a6ff'],['#f4f7f5','#98a8a0','#fff']];
const marmor=(x,y,r,i,z=1)=>{
  if(z<=0)return;r*=z;const [a,b,l]=MF[i];oval(x+r*.16,y+r*.34,r*1.02,r*.92,'rgba(40,25,0,.28)');disc(x,y+r*.12,r,b);const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r);g.addColorStop(0,l);g.addColorStop(.55,a);g.addColorStop(1,a);disc(x,y,r,g);oval(x-r*.36,y-r*.46,r*.26,r*.15,'rgba(255,255,255,.85)',-.6);
};
// sorte: rigtig farve på rigtig plads. hvide: rigtig farve på forkert plads
function pinde(kode,gaet){let s=0,h=0;const k=[],q=[];kode.forEach((v,i)=>{if(v===gaet[i])s++;else{k.push(v);q.push(gaet[i])}});for(const v of q){const i=k.indexOf(v);if(i>=0){h++;k.splice(i,1)}}return[s,h]}
const mm={name:'Mastermind',rule:'Lav en hemmelig kode til den anden. Knæk så den kode, du selv får! Sort prik: rigtig farve på rigtig plads. Hvid prik: rigtig farve, men forkert plads.',goal:0,pause:[375,500],tile:['#8b4fd6','#4c2183','#fff'],
  MAX:8,
  init(){this.ph='kode';this.who=0;this.kode=[null,null];this.inp=[this.tom(),this.tom()];this.g=[[],[]];this.pt=[0,0];this.done=false;this.ned=[null,null];this.ryst=[9,9];this.t0=T;this.slut=0},
  tom(){return{v:[-1,-1,-1,-1],t:[-9,-9,-9,-9]}},
  slot:i=>[205+i*80,790],pal:i=>[110+i*106,890],TJEK:{x:620,y:790,w:178,h:70},
  tur(s){return !this.done&&!this.slut&&(this.ph==='kode'?this.who===s:this.g[s].length<=this.g[1-s].length)},
  down(p){
    const s=sideOf(p.y),q=own(p,s),n=this.inp[s];if(!this.tur(s))return;
    for(let i=0;i<6;i++){const [x,y]=this.pal(i);if(Math.hypot(q.x-x,q.y-y)<52){const k=n.v.indexOf(-1);if(k<0){this.ryst[s]=0;return}n.v[k]=i;n.t[k]=T;beep(420+i*70,.09,'triangle',.2,520+i*70);return}}
    for(let i=0;i<4;i++){const [x,y]=this.slot(i);if(Math.hypot(q.x-x,q.y-y)<42&&n.v[i]>=0){n.v[i]=-1;beep(360,.08,'triangle',.16,240);return}}
    if(hit(this.TJEK,q)){this.ned[s]=p.id;if(n.v.includes(-1)){this.ryst[s]=0;beep(190,.16,'sawtooth',.1,130);return}this.klar(s)}
  },
  move(){},up(p){for(const s of [0,1])if(this.ned[s]===p.id)this.ned[s]=null},
  klar(s){
    const v=this.inp[s].v;this.inp[s]=this.tom();
    if(this.ph==='kode'){this.kode[1-s]=v;tune([520,390],.08);if(s===0)this.who=1;else{this.ph='gaet';fx.pop('Knæk koden!','Knæk koden!',84,1.2);tune([392,523,659],.09)}return}
    const [a,b]=pinde(this.kode[s],v);this.g[s].push({v,a,b,t:T});for(let i=0;i<4;i++)beep(i<a?760+i*90:i<a+b?520:200,.1,'triangle',.16,i<a?900+i*90:i<a+b?560:160,.3+i*.12);
    if(this.g[0].length===this.g[1].length)this.slut=1;
  },
  update(dt){
    if(!this.slut)return;this.slut-=dt;if(this.slut>0)return;this.slut=0;const l=[0,1].map(s=>this.g[s][this.g[s].length-1].a===4);if(!l[0]&&!l[1]&&this.g[0].length<this.MAX)return;
    this.done=true;for(const s of [0,1])if(l[s]){score[s]=1;fx.confetti(375,s?250:750,40,s?Math.PI/2:-Math.PI/2,900)}fx.pop(l[0]?'Knækket!':'Koden var …',l[1]?'Knækket!':'Koden var …',78,2);finish(l[0]===l[1]?2:l[0]?0:1);overIn=3.2;
  },
  tick(dt){for(const s of [0,1]){this.pt[s]=lerp(this.pt[s],this.tur(s)?1:0,1-Math.exp(-9*dt));this.ryst[s]+=dt}},
  prikker(x,y,a,b,t,r=8){for(let i=0;i<4;i++){const px=x+(i%2)*r*2.5,py=y+(i>>1)*r*2.5,z=i<a+b?elastic((T-t-.3-i*.12)/.5):0;disc(px,py,r*.62,'rgba(90,55,20,.3)');if(z>0){disc(px,py+2,r*z,i<a?'#000':'#a08a6a');disc(px,py,r*z,i<a?'#1c1c22':'#fff')}}},
  draw(){
    bg('mm',()=>{c.fillStyle='#7a3fc4';c.fillRect(0,0,W,H);for(let i=0;i<12;i++)for(let j=0;j<16;j++)if((i+j)%2)disc(i*68,j*68,15,'#8447d0');both(s=>{c.fillStyle='rgba(30,5,60,.35)';rr(16,532,718,470,40);c.fill();c.fillStyle=DARK[s];rr(16,522,718,470,40);c.fill();c.fillStyle=COL[s];rr(16,514,718,468,40);c.fill();c.fillStyle='#c98d4e';rr(32,530,686,212,26);c.fill();c.fillStyle='#edc48c';rr(32,530,686,204,26);c.fill();
      c.fillStyle='#c98d4e';rr(48,848,654,98,48);c.fill();c.fillStyle='#edc48c';rr(48,844,654,96,48);c.fill();
      for(let i=0;i<this.MAX;i++){const x=46+(i>>2)*334,y=539+(i%4)*48;c.fillStyle='rgba(120,70,20,.16)';rr(x,y,324,42,16);c.fill();text(i+1,x+24,y+22,22,'#9a6430');for(let k=0;k<4;k++)disc(x+70+k*46,y+21,8,'rgba(90,50,10,.28)')}})});
    both(s=>{
      const on=this.pt[s],me=this.tur(s),n=this.inp[s],kode=this.ph==='kode',sov=kode&&!me;
      this.g[s].forEach((g,i)=>{const x=46+(i>>2)*334,y=539+(i%4)*48+21;g.v.forEach((v,k)=>marmor(x+70+k*46,y,17,v,elastic((T-g.t-k*.05)/.5)));this.prikker(x+270,y-10,g.a,g.b,g.t)});
      const m=kode?(me?'Lav en kode til den anden':this.kode[1-s]?'Kig væk, mens den anden laver sin kode':'Kig væk!'):this.done?'Det var koden':me?'Gæt '+(this.g[s].length+1)+' af '+this.MAX:'Venter på den anden …';
      c.save();c.globalAlpha=lerp(.4,1,on);const ry=this.ryst[s]<.4?Math.sin(this.ryst[s]*50)*9*(1-this.ryst[s]/.4):0;c.translate(ry,0);c.fillStyle='#c98d4e';rr(156,750,338,84,42);c.fill();c.fillStyle='#edc48c';rr(156,746,338,84,42);c.fill();
      const vis=this.done?this.kode[s]:n.v;for(let i=0;i<4;i++){const [x,y]=this.slot(i);disc(x,y,31,'rgba(90,50,10,.3)');if(vis[i]>=0)marmor(x,y,31,vis[i],elastic((T-(this.done?this.t0:n.t[i]))/.45));else if(me&&n.v.indexOf(-1)===i){c.strokeStyle='#fff';c.lineWidth=4;c.globalAlpha=.55+.4*Math.sin(T*6);c.beginPath();c.arc(x,y,31,0,TAU);c.stroke();c.globalAlpha=lerp(.4,1,on)}}
      c.restore();c.globalAlpha=lerp(.4,1,on);
      if(!this.done){const ful=!n.v.includes(-1);knap({...this.TJEK,t:kode?'Gem':'Tjek'},ful&&me?SUN:'rgba(255,255,255,.55)','rgba(0,0,0,.25)',INK,this.ned[s]!==null,32);for(let i=0;i<6;i++){const [x,y]=this.pal(i);marmor(x,y+(me?Math.sin(T*2.4+i)*2.5:0),38,i)}}
      c.globalAlpha=1;blob(92,792-(me?Math.abs(Math.sin(T*4))*5:0),36,s,{rot:0,noShadow:true,mood:this.done?(winner===s?'jubel':winner===2?'glad':'ked'):sov?'sover':me?'glad':'sover',look:[50,sov?40:-20]});
      text(this.slut?'Koderne tjekkes …':m,375,963,23,'#fff');
    });
  },
  scene(){const u=T%4,K=[0,2,3,1];c.fillStyle='#4c2183';rr(-128,-62,256,136,28);c.fill();c.fillStyle='#edc48c';rr(-128,-70,256,134,28);c.fill();for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=-92+i*42,y=-34+r*62,z=r?elastic((u-.4-i*.35)/.5)*(u>3.7?(4-u)/.3:1):1;disc(x,y,12,'rgba(90,50,10,.3)');marmor(x,y,18,r?K[i]:[4,2,5,1][i],z)}this.prikker(82,-46,2,0,-9,9);if(u>1.9&&u<3.7)this.prikker(82,16,4,0,T-u+1.6,9)}
};
