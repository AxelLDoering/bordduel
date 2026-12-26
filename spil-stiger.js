// ---------- Slanger og stiger ----------
// 100 felter i zigzag fra nederste venstre hjørne. Slå 6: et slag til. Man skal ramme 100 præcist, ellers går man baglæns.
const SF=64,SX=55,SY=180,SFARV=[['#9b4be0','#582092','#d3a6ff'],['#ff6fae','#b32a68','#ffc2dc'],['#ff9a1f','#b85e00','#ffd9a0'],['#12a08f','#07594f','#8fe8da'],['#e8447a','#8f1c44','#ffb0c8'],['#5b6ee8','#2a3799','#b9c3ff'],['#8a9a1f','#4d5808','#dbe87c']];
const stFelt=n=>{if(n<1)return[27,SY+9.5*SF];const r=(n-1)/10|0,k=(n-1)%10;return[SX+((r%2?9-k:k)+.5)*SF,SY+(9.5-r)*SF]};
// tilfældigt bræt: syv af hver, uden kæder og med så få krydsninger som muligt
function stBraet(){
  const kryds=(a,b)=>{const [p,q]=[stFelt(a[0]),stFelt(a[1])],[r,s]=[stFelt(b[0]),stFelt(b[1])],o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return o(p,q,r)*o(p,q,s)<0&&o(r,s,p)*o(r,s,q)<0};
  // hvor tæt et felt ligger på en linje mellem to felter
  const naer=(n,l)=>{const p=stFelt(n),a=stFelt(l[0]),b=stFelt(l[1]),dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)};
  let bedst=null,bp=1e9;
  for(let f=0;f<60;f++){
    const L=[],br=new Set([1,100]);let ok=true;
    for(let i=0;i<14&&ok;i++){
      const stige=i%2===0,maal=[4,3,5,3,2,4,2][i>>1];ok=false;
      for(let q=0;q<90;q++){
        // lav er det laveste felt, hoej det højeste. Den første slange ligger altid tæt på mål
        const r0=Math.random()*(10-maal)|0,r1=!stige&&i===1?9:r0+maal,rl=r1-maal,lav=rl*10+1+(Math.random()*10|0),hoej=r1*10+1+(Math.random()*10|0);if(br.has(lav)||br.has(hoej)||Math.abs(stFelt(lav)[0]-stFelt(hoej)[0])>SF*3.1)continue;
        const l=stige?[lav,hoej]:[hoej,lav];if(L.some(m=>naer(lav,m.l)<46||naer(hoej,m.l)<46||naer(m.l[0],l)<46||naer(m.l[1],l)<46))continue;L.push({l,stige});br.add(lav);br.add(hoej);ok=true;break;
      }
    }
    if(!ok)continue;let p=0;for(let i=0;i<14;i++)for(let j=i+1;j<14;j++)if(kryds(L[i].l,L[j].l))p++;if(p<bp){bp=p;bedst=L;if(p<2)break}
  }
  return bedst||[[4,25],[13,46],[33,49],[42,63],[50,69],[62,81],[74,92],[99,41],[89,53],[76,58],[66,45],[54,31],[43,18],[27,5]].map((l,i)=>({l,stige:i<7}));
}
const stiger={name:'Slanger og stiger',rule:'Slå terningen, og gå mod felt 100. En stige tager dig op, og en slange tager dig ned! Slår du en sekser, får du et slag til. Du skal ramme 100 præcist, ellers går du baglæns.',goal:0,tile:['#7a4fd0','#41238a','#fff'],
  init(){
    barInit(this);this.turn=this.first=1-(this.first||0);this.L=stBraet();this.op={};this.L.forEach(q=>this.op[q.l[0]]=q);this.nr=(this.nr||0)+1;let f=0;this.L.forEach(q=>{if(!q.stige)q.f=f++});
    this.pos=[0,0];this.xy=[0,1].map(()=>stFelt(0));this.hop=[0,0];this.mood=['glad','glad'];this.ph='klar';this.t=0;this.n=6;this.tern=9;this.vej=[];this.glid=null;
  },
  down(p){if(this.ph!=='klar'||this.done||sideOf(p.y)!==this.turn)return;this.slaa(1+Math.random()*6|0)},
  move(){},up(){},
  slaa(n){this.n=n;this.ph='rul';this.t=0;this.tern=0;for(let i=0;i<7;i++)beep(260+(i%3)*130,.04,'triangle',.18,200,i*.085)},
  // felterne, man går hen over; forbi 100 går man baglæns
  rute(fra,n){const v=[];let p=fra,d=1;for(let i=0;i<n;i++){if(p===100)d=-1;p+=d;v.push(p)}return v},
  // punkt på en slange: t=0 er hovedet, t=1 halen
  slange(q,t){const a=stFelt(q.l[0]),b=stFelt(q.l[1]),dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),w=Math.sin(t*Math.PI*Math.max(2,Math.round(d/85))-(RM?0:Math.sin(T*1.6+q.f)*.7))*19*Math.min(1,Math.sin(t*Math.PI)*2.2);return[a[0]+dx*t-dy/d*w,a[1]+dy*t+dx/d*w]},
  update(dt){
    this.t+=dt;const s=this.turn;
    if(this.ph==='rul'){if(this.t<.75)return;beep(620,.08,'triangle',.25,820);this.vej=this.rute(this.pos[s],this.n);this.fra=stFelt(this.pos[s]);this.ph='gaa';this.t=-.35;return}
    if(this.ph==='gaa'){
      if(this.t<0)return;const m=stFelt(this.vej[0]),k=Math.min(1,this.t/.21);this.xy[s]=[lerp(this.fra[0],m[0],k),lerp(this.fra[1],m[1],k)];this.hop[s]=Math.sin(k*Math.PI)*26;if(k<1)return;
      this.pos[s]=score[s]=this.vej.shift();this.fra=m;this.t=0;this.hop[s]=0;beep(420+this.pos[s]*4,.07,'triangle',.2,520+this.pos[s]*4);if(this.vej.length)return;
      if(this.pos[s]===100){this.done=true;this.mood[s]='jubel';this.mood[1-s]='ked';fx.confetti(m[0],m[1],60,1.2,1000);tune([523,659,784,1047,1319],.1);finish(s);overIn=2.2;return}
      const q=this.op[this.pos[s]];if(q){this.glid=q;this.ph='glid';this.t=-.3;this.mood[s]=q.stige?'jubel':'bange';if(q.stige){fx.pop(s?null:'Op med dig!',s?'Op med dig!':null,76,1.1);tune([440,554,659,880,1109],.11)}else{fx.pop(s?'Haps!':'Åh nej!',s?'Åh nej!':'Haps!',84,1.1);beep(700,1,'sawtooth',.13,130)}}else this.videre();return;
    }
    if(this.ph==='glid'){
      if(this.t<0)return;const q=this.glid,a=stFelt(q.l[0]),b=stFelt(q.l[1]),tid=.45+Math.hypot(a[0]-b[0],a[1]-b[1])/(q.stige?420:520),k=Math.min(1,this.t/tid),e=smooth(k);
      if(q.stige){this.xy[s]=[lerp(a[0],b[0],e),lerp(a[1],b[1],e)];this.hop[s]=Math.abs(Math.sin(k*tid*13))*9}else{this.xy[s]=this.slange(q,k*k*.4+k*.6);this.hop[s]=0}
      if(k<1)return;this.pos[s]=score[s]=q.l[1];this.xy[s]=b;this.hop[s]=0;this.glid=null;this.punch[q.stige?s:1-s]=0;fx.ring(b[0],b[1],q.stige?SUN:'#fff',80,12);fx.burst(b[0],b[1],14,q.stige?[SUN,'#fff']:['#c9b48a','#fff'],320,9);if(q.stige)fx.confetti(b[0],b[1],18,rnd(0,6),560);this.videre();return;
    }
    if(this.ph==='vent'&&this.t>=0){this.mood=['glad','glad'];this.ph='klar';if(this.n===6)fx.pop(s?null:'Sekser! Slå igen',s?'Sekser! Slå igen':null,60,1.1);else this.turn=1-s}
  },
  videre(){this.ph='vent';this.t=-.45},
  tick(dt){barTick(this,dt);this.tern+=dt},
  terning(x,y,z,n,a,lys){c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);c.fillStyle='rgba(20,5,50,.35)';rr(-29,-22,62,62,16);c.fill();c.fillStyle='#c9c2dd';rr(-31,-27,62,62,16);c.fill();c.fillStyle=lys?'#fff':'#f3f0fb';rr(-31,-31,62,60,16);c.fill();
    const d=16,P=[[],[[0,0]],[[-d,-d],[d,d]],[[-d,-d],[0,0],[d,d]],[[-d,-d],[d,-d],[-d,d],[d,d]],[[-d,-d],[d,-d],[0,0],[-d,d],[d,d]],[[-d,-d],[d,-d],[-d,0],[d,0],[-d,d],[d,d]]][n];for(const [px,py] of P){disc(px,py-1,n===1?9:6.6,n===1?'#f0402e':'#2a1a4d')}c.restore()},
  stige(q){
    const a=stFelt(q.l[0]),b=stFelt(q.l[1]),dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);c.save();c.translate(a[0],a[1]);c.rotate(Math.atan2(dy,dx));c.lineCap='round';
    const vej=(ox,oy,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const y of [-15,15]){c.moveTo(-8+ox,y+oy);c.lineTo(d+8+ox,y+oy)}c.stroke()},trin=(ox,oy,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();const n=Math.round(d/27);for(let i=0;i<n;i++){const x=(i+.5)*d/n;c.moveTo(x+ox,-15+oy);c.lineTo(x+ox,15+oy)}c.stroke()};
    const r=-Math.atan2(dy,dx),sx=5*Math.cos(r)-9*Math.sin(r),sy=5*Math.sin(r)+9*Math.cos(r),kx=-3*Math.sin(r),ky=3*Math.cos(r);trin(sx,sy,'rgba(40,20,70,.22)',7);vej(sx,sy,'rgba(40,20,70,.22)',9);trin(kx,ky,'#8a5312',7);trin(0,0,'#ffc65c',7);vej(kx,ky,'#7a470c',9);vej(0,0,'#f0a02e',9);vej(0,-2,'rgba(255,240,190,.6)',2.5);c.restore();
  },
  slangeTegn(q){
    const [A,B,C]=SFARV[q.f],N=26,P=[];for(let i=0;i<=N;i++)P.push(this.slange(q,i/N));c.lineCap=c.lineJoin='round';const bredde=i=>i>N-6?Math.max(4,19*(N-i+1)/7):19;
    const lag=(ox,oy,col,k)=>{c.strokeStyle=col;c.lineWidth=19*k;c.beginPath();for(let i=0;i<=N-6;i++)i?c.lineTo(P[i][0]+ox,P[i][1]+oy):c.moveTo(P[i][0]+ox,P[i][1]+oy);c.stroke();for(let i=N-6;i<N;i++){c.lineWidth=bredde(i)*k;c.beginPath();c.moveTo(P[i][0]+ox,P[i][1]+oy);c.lineTo(P[i+1][0]+ox,P[i+1][1]+oy);c.stroke()}};
    lag(5,10,'rgba(40,20,70,.22)',1);lag(0,4,B,1);lag(0,0,A,1);for(let i=2;i<N-4;i+=2){const [x,y]=P[i];disc(x,y,4.6,C)}
    // hovedet med øjne og tunge
    const h=P[0],n=P[2],a=Math.atan2(h[1]-n[1],h[0]-n[0]),spis=this.glid===q;c.save();c.translate(h[0],h[1]);c.rotate(a);c.scale(spis?1.25:1,spis?1.25:1);
    if((T*1.1+q.f*.37)%1<.35||spis){c.strokeStyle='#ff3b4e';c.lineWidth=3.5;c.beginPath();c.moveTo(16,0);c.lineTo(28,0);c.lineTo(34,-5);c.moveTo(28,0);c.lineTo(34,5);c.stroke()}
    const r=-a,sx=3*Math.cos(r)-4*Math.sin(r),sy=3*Math.sin(r)+4*Math.cos(r);oval(2+sx,sy,20,16,B);oval(2,0,20,16,A);const bl=(T+q.f*.9)%3.7<.12;for(const k of [-1,1]){if(bl){c.strokeStyle=B;c.lineWidth=3;c.beginPath();c.moveTo(4,k*8-4);c.lineTo(4,k*8+4);c.stroke()}else{disc(4,k*8,6.4,'#fff');disc(6,k*8,3.2,INK)}}disc(16,-4,1.6,B);disc(16,4,1.6,B);c.restore();
  },
  draw(){
    bg('stige'+this.nr,()=>{
      c.fillStyle='#6b43c4';c.fillRect(0,0,W,H);for(let i=0;i<12;i++)for(let j=0;j<16;j++)if((i+j)%2)star(i*68,j*68,14,'#7550cc',i+j);
      const b=SF*10;c.fillStyle='rgba(25,8,60,.35)';rr(SX-16,SY-6,b+36,b+34,30);c.fill();c.fillStyle='#b87e00';rr(SX-16,SY-14,b+32,b+36,28);c.fill();c.fillStyle=SUN;rr(SX-16,SY-18,b+32,b+34,28);c.fill();
      c.save();rr(SX,SY,b,b,14);c.clip();for(let n=1;n<=100;n++){const [x,y]=stFelt(n),r=(n-1)/10|0;c.fillStyle=n===100?SUN:['#fffdf2','#d5f3c0','#fff0b8','#cfe8ff'][(n+r*2)%4];c.fillRect(x-SF/2,y-SF/2,SF+.6,SF+.6);text(n,x-SF/2+(n<10?13:n<100?16:20),y-SF/2+15,17,'rgba(50,30,90,.55)');c.save();c.translate(x+SF/2,y+SF/2);c.rotate(Math.PI);text(n,n<10?11:n<100?14:18,12,13,'rgba(50,30,90,.3)');c.restore()}
      const [mx,my]=stFelt(100);star(mx,my+4,20,'#d99a00');star(mx,my+1,20,'#fff');c.restore();
      disc(27,SY+9.5*SF+3,24,'#41238a');disc(27,SY+9.5*SF,24,'#8f6be0');for(const q of this.L)if(q.stige)this.stige(q);
    });
    for(const q of this.L)if(!q.stige)this.slangeTegn(q);
    const s=this.turn,D=[1-s,s];if(this.ph==='rul'||this.ph==='gaa'&&this.t<0){}
    // feltet, man lander på
    if(this.ph==='gaa'&&this.vej.length){const [x,y]=stFelt(this.vej[this.vej.length-1]);c.strokeStyle=COL[s];c.lineWidth=6;c.globalAlpha=.55+.4*Math.sin(T*12);rr(x-SF/2+4,y-SF/2+4,SF-8,SF-8,12);c.stroke();c.globalAlpha=1}
    const samme=Math.hypot(this.xy[0][0]-this.xy[1][0],this.xy[0][1]-this.xy[1][1])<20;
    for(const o of D){const [x,y]=this.xy[o],ox=samme?(o?11:-11):0,vt=o===s&&this.ph==='klar'&&!this.done,h=this.hop[o]+(vt?Math.abs(Math.sin(T*5))*6:0),ind=this.glid&&!this.glid.stige&&o===s&&this.t>0;if(vt){c.strokeStyle='#fff';c.lineWidth=5;c.globalAlpha=.85;c.beginPath();c.arc(x+ox,y+3,27+Math.sin(T*6)*3,0,TAU);c.stroke();c.globalAlpha=1}blob(x+ox,y-h,samme?18:21,o,{lift:h,rot:ind?T*9:undefined,mood:ind?'svimmel':this.mood[o]})}
    // terningen ligger hos den, der har turen
    const tk=clamp(this.tern/.75,0,1),rul=this.ph==='rul',yy=862;c.save();if(s){c.translate(W,H);c.rotate(Math.PI)}
    const klar=this.ph==='klar'&&!this.done;if(klar){const q=(T*.9)%1;c.strokeStyle='#fff';c.globalAlpha=1-q;c.lineWidth=5;c.beginPath();c.arc(375,yy,38+q*22,0,TAU);c.stroke();c.globalAlpha=1}
    if(rul){const k=1-tk;this.terning(375+Math.sin(tk*9)*90*k,yy-Math.abs(Math.sin(tk*Math.PI*3))*46*k,1+k*.25,1+(Math.floor(this.tern*17)*5+this.n)%6,k*k*11,true)}else{const w=this.tern<1.2?elastic((this.tern-.75)/.45)*.12:0;this.terning(375,yy,1+(klar?Math.sin(T*5)*.05:w),this.n,klar?Math.sin(T*3)*.08:0,klar)}
    if(klar){c.globalAlpha=.95;text('Tryk for at slå',560,yy,24,'#fff');c.globalAlpha=1}c.restore();
    bars(this,this.ph==='klar'?'Slå terningen!':this.ph==='rul'?'Ruller …':this.glid?(this.glid.stige?'Op ad stigen!':'Ned med slangen!'):'Du slog '+this.n);
  },
  scene(){
    const u=T%4;c.save();rr(-128,-84,256,168,22);c.clip();for(let i=0;i<4;i++)for(let j=0;j<3;j++){c.fillStyle=['#fffdf2','#d5f3c0','#fff0b8','#cfe8ff'][(i+j*2)%4];c.fillRect(-128+i*64,-84+j*56,64,56)}c.restore();
    c.save();c.lineCap='round';for(const [o,A,B] of [[4,'#7a470c','#8a5312'],[0,'#f0a02e','#ffc65c']]){c.strokeStyle=B;c.lineWidth=8;c.beginPath();for(let i=0;i<5;i++){const y=56-i*28+o;c.moveTo(-92+i*7,y);c.lineTo(-58+i*7,y)}c.stroke();c.strokeStyle=A;c.lineWidth=9;c.beginPath();c.moveTo(-98,72+o);c.lineTo(-62,-74+o);c.moveTo(-62,72+o);c.lineTo(-26,-74+o);c.stroke()}c.restore();
    const P=t=>[lerp(92,34,t)+Math.sin(t*7+Math.sin(T*2)*.5)*17*Math.sin(t*Math.PI),lerp(-52,62,t)];for(const [o,col] of [[5,'#582092'],[0,'#9b4be0']]){c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.lineWidth=21;c.beginPath();for(let i=0;i<=16;i++){const [x,y]=P(i/16);i?c.lineTo(x,y+o):c.moveTo(x,y+o)}c.stroke()}for(let i=2;i<16;i+=2){const [x,y]=P(i/16);disc(x,y,5,'#d3a6ff')}
    oval(92,-52,24,20,'#582092');oval(92,-56,24,20,'#9b4be0');for(const k of [-1,1]){disc(92+k*9,-60,7.5,'#fff');disc(92+k*9,-58,3.6,INK)}const k=smooth((u-.4)/1.4);blob(lerp(-80,-46,k),lerp(50,-52,k)-Math.abs(Math.sin(k*14))*6,24,0,{rot:0,noShadow:true,mood:u>1.7?'jubel':'glad'});
  }
};
