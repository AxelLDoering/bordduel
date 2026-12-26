// ---------- Kaoskøkkenet ----------
// Hver side har sine egne råvarer, så I skal række ting over disken i midten. Gæsterne sidder yderst og mister tålmodigheden.
const koekNavn={tomat:'tomat',salat:'salat',broed:'brød',boef:'bøf',fisk:'fisk',kartoffel:'kartoffel'},koekHak=['tomat','salat','kartoffel'],koekSteg=['boef','fisk','kartoffel'];
const koekKasser=[['tomat','broed','fisk'],['salat','boef','kartoffel']];
const koekRet=[[1,'Salat',['tomath','salath']],[1,'Bøfmad',['broed','boeff']],[2,'Fisk med salat',['fiskf','salath']],[2,'Tomatmad',['broed','salath','tomath']],[3,'Fisk og fritter',['fiskf','kartoffelhf']],[3,'Bøf og fritter',['boeff','kartoffelhf','tomath']],[4,'Burger',['broed','boeff','salath']],[5,'Kæmpeburger',['broed','boeff','salath','tomath']],[5,'Havmenu',['fiskf','kartoffelhf','salath']]];
const koekGaest=[['#9b4be0','#582092','#d3a6ff'],['#ff9a1f','#b85e00','#ffd08a'],['#12a08f','#07594f','#7fe0d2'],['#ff6fae','#b32a68','#ffc2dc'],['#7ea81f','#4a6a08','#d3ec86'],['#5b6ee8','#2a3799','#b9c3ff']];
const koekNoegle=v=>v.k+(v.h?'h':'')+(v.f===1?'f':v.f===2?'b':''),koekFra=n=>{const k=Object.keys(koekNavn).find(q=>n.startsWith(q)),r=n.slice(k.length);return{k,h:r.includes('h'),f:r.includes('f')?1:0}};
function koekVare(v,x,y,z=1){
  c.save();c.translate(x,y);c.scale(z,z);c.lineCap=c.lineJoin='round';const b=v.f===2;
  oval(3,9,31,25,'rgba(40,20,0,.2)');
  if(v.k==='tomat'){if(v.h)for(const [i,j] of [[-13,7],[13,7],[0,-9]]){disc(i,j+3,15,'#a81f12');disc(i,j,15,'#f0402e');disc(i,j,11,'#ff8a6b');for(let q=0;q<3;q++){const a=q*TAU/3+i;oval(i+Math.cos(a)*5.5,j+Math.sin(a)*5.5,3.6,2.6,'#ffe08a',a)}}else{disc(0,4,24,'#a81f12');disc(0,0,24,'#f0402e');oval(-9,-9,7,4,'rgba(255,255,255,.6)',-.6);star(1,-13,12,'#1fa552',.3)}}
  if(v.k==='salat'){if(v.h){for(let i=0;i<9;i++){const a=i*2.4,r=4+i*2.1;c.strokeStyle=i%2?'#3fae3a':'#9be05a';c.lineWidth=8;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r*.7,8,a,a+2);c.stroke()}}else{for(let i=0;i<8;i++){const a=i*TAU/8;disc(Math.cos(a)*16,Math.sin(a)*15+4,13,'#2c8a34')}for(let i=0;i<8;i++){const a=i*TAU/8;disc(Math.cos(a)*16,Math.sin(a)*15,13,i%2?'#5cc24a':'#74d45a')}disc(0,0,15,'#a8ea78');c.strokeStyle='#e2ffc0';c.lineWidth=3;for(const a of [-.8,0,.8]){c.beginPath();c.moveTo(0,11);c.quadraticCurveTo(a*6,0,a*13,-9);c.stroke()}}}
  if(v.k==='broed'){c.fillStyle='#a5672a';rr(-28,4,56,20,9);c.fill();c.fillStyle='#ffdf9e';rr(-27,0,54,14,6);c.fill();c.fillStyle='#d98a3a';c.beginPath();c.moveTo(-29,2);c.bezierCurveTo(-30,-32,30,-32,29,2);c.closePath();c.fill();c.fillStyle='#f0a850';c.beginPath();c.moveTo(-25,-3);c.bezierCurveTo(-24,-29,22,-29,24,-3);c.closePath();c.fill();for(const [i,j] of [[-10,-13],[3,-17],[13,-9],[-2,-8]])oval(i,j,3,2,'#fff3cf',.5)}
  if(v.k==='boef'){const A=b?['#1b1512','#3a2f29','#51443b']:v.f===1?['#3f1c0a','#7a3d18','#9c5526']:['#9c2338','#e0526b','#f58a9c'];oval(0,5,28,20,A[0]);oval(0,0,28,20,A[1]);oval(-4,-4,17,9,A[2],-.2);if(v.f===1){c.strokeStyle='#4a210c';c.lineWidth=4;for(const i of [-10,0,10]){c.beginPath();c.moveTo(i-5,8);c.lineTo(i+5,-9);c.stroke()}}}
  if(v.k==='fisk'){const A=b?['#1b1512','#3a2f29','#51443b']:v.f===1?['#a5600c','#e59c34','#ffd27a']:['#2b6c94','#6fc3ea','#c4ecff'];for(const [d,q] of [[4,A[0]],[0,A[1]]]){c.fillStyle=q;c.beginPath();c.moveTo(12,d);c.lineTo(30,-14+d);c.lineTo(30,14+d);c.fill();oval(-5,d,24,15,q)}oval(-7,5,16,6,A[2]);disc(-18,-4,4,'#fff');disc(-18,-4,2,INK);if(v.f===1){c.strokeStyle=A[0];c.lineWidth=3;for(const i of [-7,1,9]){c.beginPath();c.moveTo(i-3,6);c.lineTo(i+3,-7);c.stroke()}}}
  if(v.k==='kartoffel'){if(v.h){const A=b?['#1b1512','#3a2f29']:v.f===1?['#c98700','#ffcf3a']:['#c9b071','#fff0b8'];for(let i=0;i<7;i++){c.save();c.translate((i-3)*7.5,(i%2)*6-3);c.rotate((i-3)*.13);c.fillStyle=A[0];rr(-4.5,-18,10,42,3);c.fill();c.fillStyle=A[1];rr(-4.5,-21,10,41,3);c.fill();c.restore()}}else{oval(0,5,27,20,'#8a5a1c',-.2);oval(0,0,27,20,'#cf9a4a',-.2);oval(-8,-7,9,4,'#ecc584',-.3);for(const [i,j] of [[8,-6],[13,5],[-10,7],[1,3]])oval(i,j,2.6,1.8,'#8a5a1c')}}
  c.restore();
}
const koek={name:'Kaoskøkkenet',rule:'Træk maden hen, hvor den skal bruges. Tryk på brættet for at hakke, steg på panden, og server for gæsterne. I har hver jeres råvarer, så ræk dem over disken! Mister I tre gæster, er det slut.',goal:0,coop:true,tile:['#ffb01f','#b86a00','#fff'],
  DAGE:5,HYLDE:i=>[95+i*140,500],BRAET:[132,642],PAN:[[342,642],[536,642]],SKRALD:[676,646],KASSE:i=>[130+i*245,772],GX:[195,555],
  init(){this.dag=0;this.liv=3;this.hylde=Array(5).fill(null);this.st=[0,1].map(()=>({b:null,p:[null,null]}));this.g=[[null,null],[null,null]];this.tr=new Map();this.slut=null;this.ph='dag';this.t=0;this.lost=9;this.punch=9;this.hak=[9,9];this.servet=0;this.damp=[];this.nyDag()},
  nyDag(){this.dag++;this.ph='dag';this.t=0;this.rest=4+this.dag*2;this.nyT=.3;this.forrige='';fx.pop('Dag '+this.dag,'Dag '+this.dag,130,1.5);tune([392,523,659],.1)},
  taal(){return 82-this.dag*4},
  nyGaest(){
    const fri=[];for(const s of [0,1])for(const i of [0,1])if(!this.g[s][i])fri.push([s,i]);const plads=[2,3,4,4,4][this.dag-1],inde=4-fri.length;if(!fri.length||inde>=plads)return false;
    // fordel gæsterne ligeligt mellem siderne
    const n=[0,1].map(s=>this.g[s].filter(Boolean).length);fri.sort((a,b)=>n[a[0]]-n[b[0]]||Math.random()-.5);const [s,i]=fri[0];let R=koekRet.filter(r=>r[0]<=this.dag&&r[1]!==this.forrige);const nye=R.filter(r=>r[0]===this.dag);const r=nye.length&&Math.random()<.45?nye[Math.random()*nye.length|0]:R[Math.random()*R.length|0];this.forrige=r[1];
    this.g[s][i]={n:r[1],v:r[2].map(k=>({k,ok:false,t:9})),tid:1,t:0,f:Math.random()*koekGaest.length|0,ud:0};this.rest--;beep(880,.12,'sine',.2,1180);beep(1180,.16,'sine',.16,1180,.12);return true;
  },
  // hvad ligger der under fingeren? giver [slags, side, nummer]
  sted(p){
    for(let i=0;i<5;i++){const [x,y]=this.HYLDE(i);if(Math.abs(p.x-x)<70&&Math.abs(p.y-y)<50)return['h',-1,i]}
    const s=sideOf(p.y),q=own(p,s);if(Math.abs(q.x-this.BRAET[0])<108&&Math.abs(q.y-this.BRAET[1])<66)return['b',s,0];
    for(const i of [0,1])if(Math.hypot(q.x-this.PAN[i][0],q.y-this.PAN[i][1])<84)return['p',s,i];if(Math.hypot(q.x-this.SKRALD[0],q.y-this.SKRALD[1])<66)return['s',s,0];
    for(let i=0;i<3;i++){const [x,y]=this.KASSE(i);if(Math.abs(q.x-x)<116&&Math.abs(q.y-y)<54)return['k',s,i]}if(q.y>826)return['g',s,q.x<375?0:1];return null;
  },
  hent(l){return l[0]==='h'?this.hylde[l[2]]:l[0]==='b'?this.st[l[1]].b:l[0]==='p'?this.st[l[1]].p[l[2]]:null},
  saet(l,v){if(l[0]==='h')this.hylde[l[2]]=v;if(l[0]==='b')this.st[l[1]].b=v;if(l[0]==='p')this.st[l[1]].p[l[2]]=v},
  down(p){
    if(this.slut)return;const l=this.sted(p);if(!l)return;const v=l[0]==='k'?{k:koekKasser[l[1]][l[2]],h:false,f:0}:this.hent(l);if(!v)return;
    this.tr.set(p.id,{v,l,x:p.x,y:p.y,x0:p.x,y0:p.y,s:l[0]==='h'?-1:l[1],los:false,t:T});if(l[0]==='k')beep(520,.06,'triangle',.18,640);
  },
  move(p){const d=this.tr.get(p.id);if(!d)return;d.x=p.x;d.y=p.y;if(!d.los&&Math.hypot(p.x-d.x0,p.y-d.y0)>22){if(d.l[0]!=='k'&&this.hent(d.l)!==d.v){this.tr.delete(p.id);return}d.los=true;if(d.l[0]!=='k')this.saet(d.l,null)}},
  up(p,af){
    const d=this.tr.get(p.id);if(!d)return;this.tr.delete(p.id);
    if(!d.los){if(!af&&d.l[0]==='b'&&this.st[d.l[1]].b===d.v)this.hakke(d.l[1]);return}
    const m=af?null:this.sted(d);if(m&&this.laeg(d,m))return;this.tilbage(d);
  },
  tilbage(d){if(d.l[0]==='k')return;if(!this.hent(d.l)){this.saet(d.l,d.v);return}const i=this.hylde.indexOf(null);if(i>=0)this.hylde[i]=d.v},
  laeg(d,m){
    const v=d.v,[a,s,i]=m;if(d.s>=0&&s>=0&&s!==d.s){fx.pop(d.s?null:'Brug disken!',d.s?'Brug disken!':null,60,.8);return false}
    if(a==='h'){if(this.hylde[i]){const n=[0,1,2,3,4].filter(j=>!this.hylde[j]).sort((a,b)=>Math.abs(a-i)-Math.abs(b-i))[0];if(n===undefined)return false;this.hylde[n]=v}else this.hylde[i]=v;beep(330,.07,'triangle',.2,250);return true}
    if(a==='b'){if(this.st[s].b||v.h||!koekHak.includes(v.k))return false;v.c=0;this.st[s].b=v;beep(300,.07,'triangle',.2,240);return true}
    if(a==='p'){if(this.st[s].p[i]||v.f||!koekSteg.includes(v.k)||v.k==='kartoffel'&&!v.h)return false;v.s=v.s||0;this.st[s].p[i]=v;beep(900,.5,'sawtooth',.05,500);return true}
    if(a==='s'){beep(180,.15,'triangle',.25,90);const [x,y]=this.SKRALD;fx.burst(s?W-x:x,s?H-y:y,8,['#7f907a','#53624f'],240,8);return true}
    if(a==='g'){const g=this.g[s][i],k=koekNoegle(v);if(!g||g.ud)return false;const o=g.v.find(q=>q.k===k&&!q.ok);if(!o)return false;o.ok=true;o.t=0;g.tid=Math.min(1,g.tid+.08);beep(620,.1,'triangle',.22,820);if(g.v.every(q=>q.ok))this.faerdig(s,i,g);return true}
    return false;
  },
  hakke(s){const v=this.st[s].b;if(!v||v.h)return;v.c=(v.c||0)+1;this.hak[s]=0;beep(700,.04,'square',.1,300);const [x,y]=this.BRAET;fx.burst(s?W-x:x,s?H-y:y,5,v.k==='tomat'?['#f0402e','#ff8a6b']:v.k==='salat'?['#74d45a','#3fae3a']:['#fff0b8','#cf9a4a'],260,7);if(v.c>=4){v.h=true;beep(660,.12,'triangle',.2,990)}},
  faerdig(s,i,g){g.ud=.01;g.glad=true;const k=10+Math.round(g.tid*10)+g.v.length*3;score[0]=score[1]=score[0]+k;this.punch=0;this.servet++;const x=s?W-this.GX[i]:this.GX[i],y=s?90:910;fx.confetti(x,y,22,s?Math.PI/2:-Math.PI/2,700);fx.ring(x,y,SUN,130,16);tune([659,784,1047],.07)},
  update(dt){
    this.t+=dt;if(this.ph==='dag'){if(this.t>1.4)this.ph='aaben';else return}
    if(this.ph==='luk'){if(this.t>1.7){if(this.dag>=this.DAGE){this.slut={h:'Mesterkokke!',p:`I klarede alle fem dage, serverede for ${this.servet} gæster og tjente ${score[0]} kroner.`,ked:false};finish(3);overIn=1.2}else this.nyDag()}return}
    if(this.rest>0&&(this.nyT-=dt)<=0)this.nyT=this.nyGaest()?[9,8,7,6.5,6][this.dag-1]:.6;
    for(const s of [0,1]){
      for(const v of this.st[s].p)if(v){const f=v.f;v.s+=dt;v.f=v.s>13?2:v.s>5?1:0;if(v.f!==f){if(v.f===1)tune([880,1109],.08);else{beep(200,.6,'sawtooth',.14,80);fx.shake=6}}}
      for(const i of [0,1]){const g=this.g[s][i];if(!g)continue;g.t+=dt;for(const o of g.v)o.t+=dt;if(g.ud){g.ud+=dt;if(g.ud>1.1)this.g[s][i]=null;continue}
        const f=g.tid;g.tid-=dt/this.taal()/(1+.18*(g.v.length-2));if(f>.25&&g.tid<=.25)beep(500,.25,'square',.09,350);
        if(g.tid<=0){g.tid=0;g.ud=.01;g.sur=true;this.liv--;this.lost=0;fx.shake=18;beep(260,.5,'sawtooth',.18,70);if(this.liv<=0){this.slut={h:'Køkkenet lukker!',p:`I nåede til dag ${this.dag}, serverede for ${this.servet} gæster og tjente ${score[0]} kroner.`,ked:true};finish(3);overIn=2;return}fx.pop('Gæsten gik!','Gæsten gik!',84,1.1)}}
    }
    if(!this.rest&&!this.g[0].concat(this.g[1]).some(Boolean)){this.ph='luk';this.t=0;fx.pop(this.dag<this.DAGE?'Godt klaret!':'Alle er mætte!',this.dag<this.DAGE?'Godt klaret!':'Alle er mætte!',86,1.6);tune([523,659,784,1047],.1);if(this.liv<3){this.liv++;this.punch=0}}
  },
  tick(dt){this.lost+=dt;this.punch+=dt;this.hak[0]+=dt;this.hak[1]+=dt},
  hjerte(x,y,k,on){c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=on?'#f0402e':'rgba(255,255,255,.35)';c.beginPath();c.moveTo(0,20);c.bezierCurveTo(-34,-6,-18,-28,0,-10);c.bezierCurveTo(18,-28,34,-6,0,20);c.fill();c.restore()},
  gaest(g,x,y,z=1){
    const [A,B,C]=koekGaest[g.f],r=40,e=g.ud?1-smooth((g.ud-.55)/.5):outBack(g.t/.5),sur=g.sur||g.tid<.25&&!g.glad;c.save();c.translate(x,y+(1-e)*170-(g.glad?Math.abs(Math.sin(T*11))*14:0)+(sur?Math.sin(T*40)*1.5:0));c.scale(z,z);
    if(g.f%3===0)for(const k of [-1,1]){oval(k*18,-44,9,22,B,k*.25);oval(k*18,-47,8,20,A,k*.25);oval(k*18,-45,4,12,C,k*.25)}if(g.f%3===1){for(const k of [-1,1]){c.fillStyle=B;c.beginPath();c.moveTo(k*36,-14);c.lineTo(k*33,-50);c.lineTo(k*8,-34);c.fill();c.fillStyle=A;c.beginPath();c.moveTo(k*36,-18);c.lineTo(k*33,-52);c.lineTo(k*8,-37);c.fill()}}
    disc(0,7,r,B);const q=c.createRadialGradient(-14,-18,4,0,0,42);q.addColorStop(0,C);q.addColorStop(.6,A);q.addColorStop(1,A);disc(0,0,r,q);if(g.f%3===2){c.fillStyle='#fff';rr(-20,-62,40,26,10);c.fill();c.fillStyle='#d8dfe6';rr(-24,-42,48,11,5);c.fill()}
    face(r,0,{mood:g.glad?'jubel':g.sur?'sur':g.tid<.25?'sur':g.tid<.5?'ked':'glad',look:[60,-10],ph:g.f},0);c.restore();
  },
  draw(){
    bg('koek',()=>{
      for(let i=0;i<10;i++)for(let j=0;j<14;j++){c.fillStyle=(i+j)%2?'#fff3d4':'#ffe3a8';c.fillRect(i*75,j*75-25,75,75)}
      both(s=>{c.fillStyle='rgba(80,40,0,.18)';c.fillRect(0,566,W,270);c.fillStyle=DARK[s];c.fillRect(0,556,W,268);c.fillStyle=COL[s];c.fillRect(0,556,W,258);c.fillStyle='rgba(255,255,255,.13)';c.fillRect(0,564,W,8);
        const [bx,by]=this.BRAET;c.fillStyle='#8a5312';rr(bx-98,by-52,196,112,22);c.fill();c.fillStyle='#e8b26a';rr(bx-98,by-58,196,110,22);c.fill();c.strokeStyle='#d39a50';c.lineWidth=4;for(const y of [-30,-4,22]){c.beginPath();c.moveTo(bx-78,by+y);c.quadraticCurveTo(bx,by+y+8,bx+78,by+y);c.stroke()}
        c.fillStyle='#2f3a44';rr(256,572,368,146,30);c.fill();c.fillStyle='#4b5964';rr(256,566,368,142,30);c.fill();
        for(const [x,y] of this.PAN){c.strokeStyle='#ff7a2e';c.lineWidth=5;c.beginPath();c.arc(x,y,70,0,TAU);c.stroke()}
        const [sx,sy]=this.SKRALD;c.fillStyle='#53624f';c.beginPath();c.moveTo(sx-34,sy-26);c.lineTo(sx+34,sy-26);c.lineTo(sx+26,sy+48);c.lineTo(sx-26,sy+48);c.fill();c.fillStyle='#9fb09a';c.beginPath();c.moveTo(sx-34,sy-30);c.lineTo(sx+34,sy-30);c.lineTo(sx+26,sy+42);c.lineTo(sx-26,sy+42);c.fill();c.fillStyle='#53624f';rr(sx-40,sy-42,80,16,8);c.fill();rr(sx-12,sy-52,24,14,6);c.fill();c.strokeStyle='#7f907a';c.lineWidth=5;c.lineCap='round';for(const k of [-13,0,13]){c.beginPath();c.moveTo(sx+k,sy-14);c.lineTo(sx+k*.85,sy+28);c.stroke()}
        for(let i=0;i<3;i++){const [x,y]=this.KASSE(i);c.fillStyle='rgba(0,0,0,.25)';rr(x-108,y-34,216,84,16);c.fill();c.fillStyle='#7a470c';rr(x-108,y-42,216,84,16);c.fill();c.fillStyle='#c98d4e';rr(x-108,y-46,216,80,16);c.fill();c.fillStyle='#5b3009';rr(x-98,y-38,196,56,10);c.fill();const k=koekKasser[s][i];for(let n=0;n<4;n++)koekVare({k,h:false,f:0},x-66+n*44,y-12+(n%2)*6,.82);c.fillStyle='#fff6dc';rr(x-62,y+14,124,26,9);c.fill();text(koekNavn[k][0].toUpperCase()+koekNavn[k].slice(1),x,y+28,20,'#5b3a12')}
        c.fillStyle='#8a5312';c.fillRect(0,836,W,14);c.fillStyle='#ffcf7a';c.fillRect(0,824,W,16);
      });
      c.fillStyle='rgba(80,40,0,.3)';c.fillRect(0,440,W,124);c.fillStyle='#6b7c88';c.fillRect(0,444,W,112);c.fillStyle='#c4d2dc';c.fillRect(0,448,W,104);c.fillStyle='#e2ecf2';c.fillRect(0,448,W,7);for(let i=0;i<5;i++){const [x,y]=this.HYLDE(i);c.fillStyle='#9db0bd';rr(x-60,y-42,120,86,20);c.fill();c.fillStyle='#b4c5d0';rr(x-60,y-38,120,82,20);c.fill()}
    });
    this.hylde.forEach((v,i)=>{if(v)koekVare(v,...this.HYLDE(i),1.05)});
    both(s=>{
      const S=this.st[s];
      if(S.b){const v=S.b,[x,y]=this.BRAET,k=Math.max(0,1-this.hak[s]/.16);koekVare(v,x-22,y-4,1.35-k*.12);if(!v.h){for(let i=0;i<4;i++)disc(x-60+i*25,y+42,7,i<(v.c||0)?'#1fa552':'rgba(90,50,10,.35)')}c.save();c.translate(x+62,y-14+k*18);c.rotate(-.35+k*.35);c.fillStyle='#8fa3ae';rr(-10,-34,20,54,6);c.fill();c.fillStyle='#e8f1f6';rr(-10,-36,16,52,6);c.fill();c.fillStyle='#5b3009';rr(-9,16,16,32,7);c.fill();c.restore()}
      this.PAN.forEach(([x,y],i)=>{const v=S.p[i];if(v)for(let n=0;n<8;n++){const a=n*TAU/8+T;disc(x+Math.cos(a)*66,y+Math.sin(a)*66,8+3*Math.sin(T*13+n*2),n%2?'#ff7a2e':SUN)}c.fillStyle='#14191d';rr(x+40,y+44,16,42,8);c.fill();disc(x,y+6,62,'#0d1114');disc(x,y,62,'#29323a');disc(x,y,51,'#1b2228');
        if(v){koekVare(v,x+(v.f<2?Math.sin(T*22+i)*1.2:0),y,1.15);const u=v.s<5?v.s/5:1,b=v.s>5?clamp((v.s-5)/8,0,1):0;c.lineCap='round';c.lineWidth=10;c.strokeStyle='rgba(0,0,0,.4)';c.beginPath();c.arc(x,y,57,0,TAU);c.stroke();c.strokeStyle=v.f===2?'#7a7a7a':v.s>5?(b>.55&&Math.sin(T*16)>0?'#fff':b>.55?'#f0402e':'#3fd06a'):SUN;c.beginPath();c.arc(x,y,57,-Math.PI/2,-Math.PI/2+TAU*(v.s>5&&v.f<2?1-b*.98:u));c.stroke();
          for(let n=0;n<3;n++){const q=(T*.7+n/3+i*.2)%1;c.globalAlpha=(1-q)*(v.f===2?.7:.3);disc(x-14+n*14+Math.sin(q*6+n)*6,y-20-q*48,6+q*11,v.f===2?'#222':'#fff')}c.globalAlpha=1}});
      for(const i of [0,1]){
        const g=this.g[s][i],x=this.GX[i];if(!g){continue}const e=g.ud?1-smooth((g.ud-.55)/.5):outBack(g.t/.5);c.save();c.translate(0,(1-e)*190);const n=g.v.length,bw=n>3?232:n>2?206:176,bx=x+42;
        c.fillStyle='rgba(80,40,0,.25)';rr(bx-bw/2+4,858,bw,104,24);c.fill();c.fillStyle='#e8d9b0';rr(bx-bw/2,852,bw,102,24);c.fill();c.fillStyle='#fff';rr(bx-bw/2,846,bw,102,24);c.fill();c.beginPath();c.moveTo(bx-bw/2+4,885);c.lineTo(bx-bw/2-18,898);c.lineTo(bx-bw/2+4,908);c.fill();text(g.n,bx,866,19,INK);
        g.v.forEach((o,j)=>{const X=bx+(j-(n-1)/2)*(n>3?54:62),k=o.ok?1+.3*Math.exp(-6*o.t)*Math.cos(o.t*16):1;c.globalAlpha=o.ok?.35:1;koekVare(koekFra(o.k),X,908,(n>3?.8:.92)*k);c.globalAlpha=1;if(o.ok){c.strokeStyle='#0c6a38';c.lineWidth=9;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(X-13,908);c.lineTo(X-3,919);c.lineTo(X+15,895);c.stroke();c.strokeStyle='#2fbd5f';c.lineWidth=5;c.stroke()}
          else{const w=koekFra(o.k);if(w.f){c.fillStyle='#ff7a2e';c.beginPath();c.moveTo(X+13,946);c.quadraticCurveTo(X+28,938,X+20,922);c.quadraticCurveTo(X+10,930,X+9,938);c.quadraticCurveTo(X+8,945,X+13,946);c.fill()}}});
        this.gaest(g,x-(n>3?106:88),914);c.fillStyle='rgba(80,40,0,.25)';rr(x-126,970,290,16,8);c.fill();c.fillStyle=g.tid<.25?'#f0402e':g.tid<.5?'#ff9a1f':'#2fbd5f';rr(x-126,970,Math.max(16,290*g.tid),16,8);c.fill();c.restore();
      }
    });
    // hjerter og penge ligger på hver sin ende af disken
    for(let i=0;i<3;i++)this.hjerte(22,468+i*32,.62*(i<this.liv?1+.05*Math.sin(T*4+i):.85),i<this.liv);
    both(()=>{const z=wob(this.punch);c.save();c.translate(690,583);c.scale(z,z);c.fillStyle='#a06c00';rr(-50,-19,104,40,18);c.fill();c.fillStyle=SUN;rr(-50,-23,104,40,18);c.fill();text(score[0]+' kr',2,-2,22,INK);c.restore()});
    for(const d of this.tr.values())if(d.los){const s=sideOf(d.y);c.save();c.translate(d.x,d.y-(s?-26:26));if(s)c.rotate(Math.PI);koekVare(d.v,0,0,1.45);c.restore()}
    if(this.ph==='luk'&&this.dag<this.DAGE&&this.t<1.6)both(()=>{c.globalAlpha=Math.min(1,this.t*3);text('Klar til dag '+(this.dag+1)+' …',375,905,34,'#8a5312');c.globalAlpha=1});
  },
  scene(){
    const u=(T*.8)%2,j=Math.sin(Math.min(1,u)*Math.PI)*64,a=Math.min(1,u)*TAU;for(let n=0;n<7;n++)disc(-54+n*18,62,10+4*Math.sin(T*12+n*2),n%2?'#ff5a1f':SUN);c.fillStyle='#14191d';rr(54,26,78,18,9);c.fill();oval(0,44,74,24,'#0d1114');oval(0,34,74,24,'#29323a');oval(0,34,62,18,'#1b2228');
    c.save();c.translate(0,24-j);c.rotate(j>1?a:0);koekVare({k:'boef',f:1},0,0,1.35);c.restore();for(const s of [0,1]){const x=s?102:-102;blob(x,-8-(u<.5?8:0),30,s,{rot:0,noShadow:true,mood:'jubel',look:[-x,-j]});c.fillStyle='#d8dfe6';rr(x-21,-46,42,12,5);c.fill();c.fillStyle='#fff';disc(x-13,-58,13,'#fff');disc(x+13,-58,13,'#fff');disc(x,-64,16,'#fff');c.fillRect(x-19,-58,38,14)}
  }
};
