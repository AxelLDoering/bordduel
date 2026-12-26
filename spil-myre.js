// ---------- Myrekrig ----------
// 25 x 25 felter jord. aab[i]=1 er en gang. Boerne ligger over for hinanden, og banen er ens fra begge sider.
const myreN=25,myreF=30,myreY=125,myreMAX=26;
const myreFrugt=[['#ff4d5e','#a31226'],['#ffb52e','#b86f00'],['#b56bff','#6a24ad'],['#8bd94a','#3f8a1c']];
const myre={name:'Myrekrig',rule:'Træk fingeren fra din gang ind i jorden for at grave. Arbejderne henter selv mad, når gangen når frem. Udklæk flere myrer for maden, og send soldaterne til angreb. Bid den andens dronning, til hun giver op!',goal:0,tile:['#a8683a','#5e3312','#fff'],
  init(){
    const N=myreN;this.nr=(this.nr||0)+1;this.aab=new Uint8Array(N*N);this.sten=new Uint8Array(N*N);this.mad=[];
    this.bo=[this.i(12,22),this.i(12,2)];const spej=i=>N*N-1-i;
    for(const s of [0,1])for(let x=-2;x<=2;x++)for(let y=-1;y<=1;y++)if(Math.abs(x)+Math.abs(y)<3)this.aab[this.bo[s]+x+y*N]=1;
    const fri=(i,r)=>{const x=i%N,y=i/N|0;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const u=x+a,v=y+b;if(u<0||v<0||u>=N||v>=N)continue;const j=this.i(u,v);if(this.aab[j]||this.sten[j]||this.mad.some(m=>m.i===j))return false}return true};
    for(let k=0,t=0;k<9&&t<200;t++){const i=(Math.random()*N*(N>>1))|0,x=i%N,y=i/N|0;if(!fri(i,1)||Math.abs(x-12)<4&&y<6)continue;for(const j of shuffle([i,i+1,i+N,i+N+1]).slice(0,2+k%2)){const u=j%N;if(u<x||j>=N*(N>>1))continue;this.sten[j]=this.sten[spej(j)]=1}k++}
    this.fri=fri;this.spej=spej;for(const zone of [[4,6],[4,9],[1,12],[1,12],[8,11]])this.nyMad(zone);
    this.S=[0,1].map(()=>({mad:12,hp:100,jord:14,angreb:false,maal:-1,ko:0,rug:0,tryk:[-9,-9,-9],ryst:9,bid:9}));
    this.M=[];for(const s of [0,1])for(let k=0;k<3;k++)this.klaek(s,0,true);score=[100,100];
    this.f={};this.tid=0;this.snavs=true;this.regn=0;this.lagW=0;this.bt=0;this.beregn();
  },
  i(x,y){return y*myreN+x},
  xy(i){return[(i%myreN+.5)*myreF,myreY+((i/myreN|0)+.5)*myreF]},
  nyMad(z){
    const N=myreN;for(let t=0;t<80;t++){const y=z[0]+(Math.random()*(z[1]-z[0]+1)|0),x=Math.random()*N|0,i=this.i(x,y);if(y===12&&x===12||Math.abs(x-12)<3&&y<5)continue;if(!this.fri(i,1)||!this.fri(this.spej(i),1))continue;const n=10+(Math.random()*7|0),k=Math.random()*4|0,h=Math.random()*9;for(const j of [i,this.spej(i)])this.mad.push({i:j,n,max:n,k,h,t:0,d:null});this.snavs=true;return}
  },
  // afstand fra et mål til alle felter. Soldater må grave (jord koster ekstra), arbejdere går kun i gange
  felt(maal,grav){
    const N=myreN,D=new Int16Array(N*N).fill(32000),K0=[];K0[0]=[maal];D[maal]=0;
    for(let d=0;d<K0.length;d++){const q=K0[d];if(!q)continue;for(let a=0;a<q.length;a++){const i=q[a];if(D[i]!==d)continue;const x=i%N;for(let r=0;r<4;r++){if(r===0&&x===0||r===1&&x===N-1)continue;const j=i+(r===0?-1:r===1?1:r===2?-N:N);if(j<0||j>=N*N||this.sten[j])continue;const w=this.aab[j]?1:grav?7:0;if(!w||D[j]<=d+w)continue;D[j]=d+w;(K0[d+w]=K0[d+w]||[]).push(j)}}K0[d]=null}
    return D;
  },
  beregn(){this.snavs=false;this.hjem=[0,1].map(s=>this.felt(this.bo[s],false));this.ind=[0,1].map(s=>this.felt(this.bo[s],true));for(const m of this.mad)m.d=this.felt(m.i,false);for(const s of [0,1])if(this.S[s].maal>=0)this.S[s].md=this.felt(this.S[s].maal,true);this.gammel=0},
  forbundet(s,i){return this.aab[i]&&this.hjem[s][i]<30000},
  aabn(i){
    if(this.aab[i]||this.sten[i])return false;this.aab[i]=1;this.snavs=true;const [x,y]=this.xy(i);if(fx.p.length<120)fx.burst(x,y,4,['#7a451d','#c98c55'],150,8);if(this.lag&&this.lagW===cv.width)this.malFelt(i);return true;
  },
  celle(p){const x=Math.floor(p.x/myreF),y=Math.floor((p.y-myreY)/myreF);return x<0||y<0||x>=myreN||y>=myreN?-1:this.i(x,y)},
  KN:[95,245,435,640],
  down(p){
    const s=sideOf(p.y),q=own(p,s),S=this.S[s];
    if(q.y>878){const x=q.x;let k=x<172?0:x<322?1:x<548?2:3;if(k===3)return;S.tryk[k]=T;if(k<2)return this.koeb(s,k);this.f[p.id]={s,flag:true,x0:q.x,y0:q.y,x:p.x,y:p.y,ude:false};return}
    const i=this.celle(p);if(i<0)return;this.f[p.id]={s,i,x:p.x,y:p.y,koe:[]};this.oensk(this.f[p.id],i);
  },
  move(p){
    const f=this.f[p.id];if(!f)return;if(f.flag){f.x=p.x;f.y=p.y;if(own(p,f.s).y<868)f.ude=true;return}
    // alle felter mellem forrige punkt og det nye
    const n=Math.max(1,Math.ceil(Math.hypot(p.x-f.x,p.y-f.y)/9));for(let k=1;k<=n;k++){const i=this.celle({x:lerp(f.x,p.x,k/n),y:lerp(f.y,p.y,k/n)});if(i>=0&&i!==f.i){const a=f.i,N=myreN,dx=Math.abs(a%N-i%N),dy=Math.abs((a/N|0)-(i/N|0));if(dx&&dy){const m=this.i(i%N,a/N|0);this.oensk(f,this.sten[m]?this.i(a%N,i/N|0):m)}this.oensk(f,i);f.i=i}}f.x=p.x;f.y=p.y;
  },
  up(p,cancel){
    const f=this.f[p.id];if(!f)return;delete this.f[p.id];if(!f.flag){if(f.koe.length)this.rest=(this.rest||[]).concat([f]);return}if(cancel)return;const S=this.S[f.s];
    if(!f.ude){S.angreb=!S.angreb;S.maal=-1;if(S.angreb){fx.pop(f.s?null:'Angrib!',f.s?'Angrib!':null,84,.8);tune([392,523,659],.07,'square')}else tune([523,392],.09);return}
    const i=this.celle({x:f.x,y:f.y});if(i<0||this.sten[i])return;S.maal=i;S.angreb=false;S.md=this.felt(i,true);const [x,y]=this.xy(i);fx.ring(x,y,COL[f.s],70,10);beep(660,.12,'triangle',.2,990);
  },
  oensk(f,i){if(!this.aab[i]&&!this.sten[i]&&f.koe.length<40&&f.koe[f.koe.length-1]!==i)f.koe.push(i)},
  pris:[5,8],
  koeb(s,k){const S=this.S[s],n=this.M.filter(m=>m.s===s).length+S.ko;if(S.mad<this.pris[k]||n>=myreMAX){S.ryst=0;beep(170,.12,'square',.08,120);return false}S.mad-=this.pris[k];S.ko++;(S.aeg=S.aeg&&S.ko>1?S.aeg:[]).push({k,t:0});beep(k?420:560,.1,'triangle',.2,k?620:840);return true},
  klaek(s,k,stille){const [x,y]=this.xy(this.bo[s]);this.M.push({s,k,i:this.bo[s],n:this.bo[s],x:x+rnd(-20,20),y:y+rnd(-12,12),ox:rnd(-7,7),oy:rnd(-7,7),hp:k?34:12,max:k?34:12,a:s?Math.PI/2:-Math.PI/2,t:rnd(0,9),last:0,v:0,ramt:9,foer:-1,grav:0});if(!stille){fx.burst(x,y,8,['#fff','#ffe9c9'],220,8);beep(700,.09,'triangle',.15,1000)}},
  update(dt){
    const N=myreN;this.tid+=dt;
    for(const s of [0,1]){
      const S=this.S[s];S.jord=Math.min(18,S.jord+dt*3);S.ryst+=dt;S.bid+=dt;if(S.bid>6&&S.hp<100&&this.tid<240)S.hp=Math.min(100,S.hp+dt*1.2);S.mad+=dt*.16;
      if(S.aeg&&S.aeg.length){S.aeg[0].t+=dt/1.7;if(S.aeg[0].t>=1){this.klaek(s,S.aeg.shift().k);S.ko--}}
    }
    // gravekøen: kun felter, der støder op til ens egne gange
    const G0=Object.keys(this.f).map(k=>this.f[k]).filter(f=>f.koe).concat(this.rest||[]);
    for(const f of G0){const S=this.S[f.s];let g=0;while(f.koe.length&&S.jord>=1&&g++<3){const i=f.koe[0];if(this.aab[i]){f.koe.shift();continue}const x=i%N;let ok=false;for(const j of [x?i-1:-1,x<N-1?i+1:-1,i-N,i+N])if(j>=0&&j<N*N&&this.aab[j]&&(this.hjem[f.s][j]<30000||f.sidst===j))ok=true;if(!ok){f.koe.shift();continue}
        S.jord--;this.aabn(i);f.sidst=i;f.koe.shift();beep(rnd(140,190),.05,'triangle',.14,90)}}
    if(this.rest)this.rest=this.rest.filter(f=>f.koe.length&&(f.liv=(f.liv||0)+dt)<4);
    this.gammel=(this.gammel||0)+dt;if(this.snavs&&this.gammel>.12)this.beregn();
    // mad, der er spist op, vokser frem et nyt sted hos begge
    for(const m of this.mad)m.t+=dt;const f0=this.mad.length;this.mad=this.mad.filter(m=>m.n>0);if(this.mad.length<f0)this.snavs=true;if(this.mad.length<8){this.madt=(this.madt||0)+dt;if(this.madt>4){this.madt=0;this.nyMad([1,12]);if(this.snavs)this.beregn()}}
    this.kamp(dt);for(const m of this.M)this.gaa(m,dt);
    // regnen gør begge dronninger svage, så spillet altid slutter
    if(this.tid>240){if(!this.regn){fx.pop('Det regner!','Det regner!',84,1.4);beep(300,.8,'triangle',.15,120)}this.regn+=dt;for(const S of this.S)S.hp-=dt*(.7+this.regn*.02)}
    for(const s of [0,1])score[s]=Math.max(0,Math.ceil(this.S[s].hp));
    if(this.S[0].hp<=0||this.S[1].hp<=0){const t=Math.abs(this.S[0].hp-this.S[1].hp)<.01?2:this.S[0].hp<this.S[1].hp?0:1;for(const s of [0,1])if(t===2||t===s){const [x,y]=this.xy(this.bo[s]);fx.burst(x,y,44,[COL[s],SUN,'#fff'],700,15);fx.ring(x,y,'#fff',190,24)}fx.shake=24;beep(180,.7,'sawtooth',.2,40);if(t<2)fx.pop(t?'Du vandt!':'Dronningen faldt!',t?'Dronningen faldt!':'Du vandt!',78,1.6);finish(t===2?2:1-t)}
  },
  kamp(dt){
    const M=this.M;for(const m of M){m.t+=dt;m.ramt+=dt;m.slaas=false}
    for(let a=0;a<M.length;a++)for(let b=a+1;b<M.length;b++){const p=M[a],q=M[b];if(p.s===q.s||p.hp<=0||q.hp<=0)continue;const dx=q.x-p.x,dy=q.y-p.y;if(dx*dx+dy*dy>780)continue;
      if(!p.slaas){p.slaas=p.k===1||q.k===0;p.a=Math.atan2(dy,dx);q.hp-=dt*(p.k?13:2.5);q.ramt=q.ramt>.25?0:q.ramt}if(!q.slaas){q.slaas=q.k===1||p.k===0;q.a=Math.atan2(-dy,-dx);p.hp-=dt*(q.k?13:2.5);p.ramt=p.ramt>.25?0:p.ramt}}
    for(const s of [0,1]){const [x,y]=this.xy(this.bo[s]),S=this.S[s];let n=0;for(const m of M)if(m.s!==s&&m.hp>0&&Math.hypot(m.x-x,m.y-y)<48){if(m.k&&!m.slaas){m.slaas=true;m.a=Math.atan2(y-m.y,x-m.x);S.hp-=dt*3.2;S.bid=0;if((this.bt-=dt)<0){this.bt=.35;beep(rnd(200,260),.06,'square',.07,120);fx.burst(x+rnd(-20,20),y+rnd(-14,14),3,[COL[s],'#fff'],180,7);fx.shake=Math.max(fx.shake,4)}}if(!n++){m.hp-=dt*9}}}
    for(const m of M)if(m.hp<=0){fx.burst(m.x,m.y,8,[COL[m.s],DARK[m.s],'#fff'],230,7);beep(320,.09,'triangle',.12,110)}
    this.M=M.filter(m=>m.hp>0);
  },
  gaa(m,dt){
    if(m.slaas){m.v=0;return}const S=this.S[m.s],N=myreN;
    if(m.vent>0){m.vent-=dt;m.v=0;return}
    const [tx,ty]=this.xy(m.n),X=tx+m.ox,Y=ty+m.oy,dx=X-m.x,dy=Y-m.y,d=Math.hypot(dx,dy),v=(m.k?62:m.last?58:78)*dt;m.v=1;
    if(d>v){m.x+=dx/d*v;m.y+=dy/d*v;const g=Math.atan2(dy,dx);m.a+=clamp(((g-m.a)%TAU+TAU*1.5)%TAU-Math.PI,-9*dt,9*dt);return}
    m.x=X;m.y=Y;m.foer=m.i;m.i=m.n;let D=null;
    if(!m.k){
      if(m.last){if(m.i===this.bo[m.s]){m.last=0;S.mad++;m.maal=null;const [x,y]=this.xy(m.i);fx.burst(x,y,3,[SUN,'#fff'],130,6);beep(980,.05,'triangle',.07,1240)}else D=this.hjem[m.s]}
      if(!m.last){
        const F=m.maal;if(!F||F.n<=0||!this.mad.includes(F)||!F.d||F.d[m.i]>=30000){m.maal=null;let b=1e9;for(const f of this.mad){if(!f.d||f.d[m.i]>=30000)continue;let folk=0;for(const o of this.M)if(o.maal===f&&!o.last)folk++;if(folk>=f.n)continue;const w=f.d[m.i]+f.d[this.bo[m.s]]*.6+folk*3;if(w<b){b=w;m.maal=f}}}
        if(m.maal){if(m.i===m.maal.i){m.maal.n--;m.last=1;m.frugt=m.maal.k;m.vent=.45;beep(500,.04,'triangle',.06,700);return}D=m.maal.d}
      }
    }else if(S.angreb)D=this.ind[1-m.s];else if(S.maal>=0)D=S.md;
    else if(this.hjem[m.s][m.i]>3)D=this.ind[m.s];
    if(D&&D[m.i]>(m.k&&!S.angreb?2:0)&&D[m.i]<32000){const x=m.i%N;let b=32000,L=[];for(const j of [x?m.i-1:-1,x<N-1?m.i+1:-1,m.i-N,m.i+N]){if(j<0||j>=N*N||this.sten[j]||!m.k&&!this.aab[j])continue;const w=D[j];if(w<b){b=w;L=[j]}else if(w===b)L.push(j)}
      if(!L.length)return;const j=L[Math.random()*L.length|0];if(!this.aab[j]){m.vent=.75;m.a=Math.atan2(this.xy(j)[1]-m.y,this.xy(j)[0]-m.x);m.grav=(m.grav||0)+1;if(m.grav>=2){m.grav=0;m.vent=0;this.aabn(j);m.n=j}return}m.n=j;return}
    // ingen opgave: gå lidt rundt
    const x=m.i%N,L=[x?m.i-1:-1,x<N-1?m.i+1:-1,m.i-N,m.i+N].filter(j=>j>=0&&j<N*N&&this.aab[j]&&(D||this.hjem[m.s][j]<5));m.vent=rnd(.2,1);if(L.length&&(!D||Math.random()<.4))m.n=L[Math.random()*L.length|0];
  },
  // gangene ligger på deres eget lærred, så kun de nye felter skal tegnes
  streger(g,L,w,col,dy){g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();const N=myreN;for(const i of L){const [x,y]=this.xy(i);g.moveTo(x,y+dy);g.lineTo(x+.1,y+dy);if(i%N<N-1&&this.aab[i+1]){g.moveTo(x,y+dy);g.lineTo(x+myreF,y+dy)}if(i+N<N*N&&this.aab[i+N]){g.moveTo(x,y+dy);g.lineTo(x,y+dy+myreF)}}g.stroke()},
  om(i,r){const N=myreN,x=i%N,y=i/N|0,L=[];for(let v=Math.max(0,y-r);v<=Math.min(N-1,y+r);v++)for(let u=Math.max(0,x-r);u<=Math.min(N-1,x+r);u++)if(this.aab[this.i(u,v)])L.push(this.i(u,v));return L},
  malFelt(i){const g=this.lag.getContext('2d');this.streger(g,this.om(i,1),36,'#4a260c',0);const L=this.om(i,3);this.streger(g,L,28,'#8d5a30',1);this.streger(g,this.om(i,4),21,'#a06c3f',3)},
  malLag(){if(!this.lag)this.lag=document.createElement('canvas');this.lag.width=cv.width;this.lag.height=cv.height;this.lagW=cv.width;const g=this.lag.getContext('2d');g.scale(cv.width/W,cv.width/W);const L=[];for(let i=0;i<myreN*myreN;i++)if(this.aab[i])L.push(i);this.streger(g,L,36,'#4a260c',0);this.streger(g,L,28,'#8d5a30',1);this.streger(g,L,21,'#a06c3f',3)},
  myren(x,y,a,s,k,o={}){
    const z=o.z||(k?1.12:.88),g=Math.sin((o.t||T)*(o.v?22:3))*(o.v?.4:.08);c.save();c.translate(x,y);oval(2,5,12*z,6*z,'rgba(40,18,4,.3)',a);c.rotate(a);c.scale(z,z);
    c.strokeStyle='#2b1408';c.lineWidth=2.1;c.lineCap='round';c.beginPath();for(const q of [-1,1])for(let i=-1;i<2;i++){const w=g*(i%2?q:-q);c.moveTo(i*3,q*2);c.lineTo(i*6+w*8,q*8);c.lineTo(i*8+w*12,q*11)}c.moveTo(10,-3);c.quadraticCurveTo(15,-8,18,-6+g*3);c.moveTo(10,3);c.quadraticCurveTo(15,8,18,6+g*3);c.stroke();
    if(k){c.strokeStyle='#fff3cf';c.lineWidth=2.6;const b=o.bid?Math.abs(Math.sin(T*22))*3:1;c.beginPath();c.moveTo(12,-3);c.quadraticCurveTo(19,-5,19,-b);c.moveTo(12,3);c.quadraticCurveTo(19,5,19,b);c.stroke()}
    const A=o.hvid?'#fff':COL[s],B=DARK[s];oval(-9,0,8.5,6.6,B);oval(-9,-.8,7.6,5.6,A);oval(-11,-2.6,3,1.6,'rgba(255,255,255,.55)');oval(0,0,4.6,4,B);oval(8.5,0,6.4,5.8,B);oval(8.5,-.6,5.7,5,A);for(const q of [-1,1]){disc(10.5,q*2.9,2.1,'#fff');disc(11.4,q*2.9,1.1,'#10231a')}
    if(o.last)this.baer(17,0,5,o.frugt);c.restore();
  },
  baer(x,y,r,k){const [A,B]=myreFrugt[k||0];disc(x,y+r*.18,r,B);disc(x,y,r*.95,A);disc(x-r*.3,y-r*.35,r*.25,'rgba(255,255,255,.75)')},
  dronning(s,S){
    const [x,y]=this.xy(this.bo[s]),bid=S.bid<.5;c.save();c.translate(x,y);if(s)c.rotate(Math.PI);if(bid)c.translate(Math.sin(T*50)*3,0);const p=1+Math.sin(T*2.2+s)*.03;
    oval(2,14,46,20,'rgba(40,18,4,.35)');for(const q of [-1,1]){oval(q*30,8,20*p,14*p,DARK[s]);oval(q*30,5,18*p,12*p,COL[s]);for(let i=-1;i<2;i++)oval(q*30+i*9,5,2,9,'rgba(255,255,255,.22)')}
    blob(0,-4,23,s,{rot:0,noShadow:true,crown:true,mood:bid?'bange':S.hp<35?'ked':'glad',sweat:S.hp<35});c.restore();
  },
  draw(){
    bg('myre'+this.nr,()=>{
      c.fillStyle='#b97a45';c.fillRect(0,0,W,H);let q=11+this.nr;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<150;i++){const x=r()*W,y=myreY+r()*750;oval(x,y,5+r()*17,3+r()*8,i%2?'#ad6f3c':'#c4864f',r()*3)}for(let i=0;i<70;i++)disc(r()*W,myreY+r()*750,2+r()*2.5,i%3?'#8f5a2e':'#e0ab74');
      for(let i=0;i<myreN*myreN;i++)if(this.sten[i]){const [x,y]=this.xy(i);oval(x+3,y+7,18,14,'rgba(60,28,6,.35)');oval(x,y+3,17,15,'#6c7180');oval(x,y-1,17,14.5,'#a3aab8');oval(x-5,y-6,6,3.4,'#cfd5df',-.4)}
      both(s=>{c.fillStyle='#4f9f2d';c.fillRect(0,872,W,140);c.fillStyle='#7ed04a';for(let i=0;i<48;i++){c.beginPath();c.moveTo(i*16-3,880);c.lineTo(i*16+5,866-(i*7%5)*2);c.lineTo(i*16+13,880);c.fill()}c.fillStyle=DARK[s];rr(-30,880,W+60,160,26);c.fill();c.fillStyle=COL[s];rr(-30,886,W+60,160,26);c.fill()});
    });
    if(this.lagW!==cv.width)this.malLag();c.drawImage(this.lag,0,0,W,H);
    // ønsket gravevej
    for(const k in this.f){const f=this.f[k];if(!f.koe||!f.koe.length)continue;c.globalAlpha=.5;for(const i of f.koe){const [x,y]=this.xy(i);disc(x,y,6,LITE[f.s])}c.globalAlpha=1}
    for(const s of [0,1]){const S=this.S[s];this.dronning(s,S);if(S.aeg)S.aeg.slice(0,5).forEach((e,i)=>{const [x,y]=this.xy(this.bo[s]),z=s?-1:1,w=i?0:Math.sin(T*18)*e.t*.25;oval(x+(i*15-30)*z,y+29*z,6.5,8.5,'#c9ab86',w);oval(x+(i*15-30)*z,y+28*z,6,7.8,'#fff6e6',w)})}
    for(const m of this.mad){const [x,y]=this.xy(m.i),z=elastic(m.t/.6)*(.62+.38*m.n/m.max);const n=Math.min(6,Math.ceil(m.n/2.2));c.save();c.translate(x,y);c.scale(z,z);oval(2,12,20,8,'rgba(50,22,4,.3)');for(let i=0;i<n;i++){const a=m.h+i*2.4,r=i?9.5:0;this.baer(Math.cos(a)*r,Math.sin(a)*r*.8+(i?1:-2),8.5,m.k)}c.strokeStyle='#3f8a1c';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(0,-9);c.quadraticCurveTo(3,-17,9,-17);c.stroke();c.restore()}
    for(const m of this.M){this.myren(m.x,m.y,m.a,m.s,m.k,{t:m.t,v:m.v,last:m.last,frugt:m.frugt,hvid:m.ramt<.08,bid:m.slaas||m.vent>0&&m.k})}
    for(const m of this.M)if(m.hp<m.max-.5){c.fillStyle='rgba(40,18,4,.6)';c.fillRect(m.x-10,m.y-18,20,5);c.fillStyle=LITE[m.s];c.fillRect(m.x-9,m.y-17,18*m.hp/m.max,3)}
    for(const s of [0,1]){const S=this.S[s];if(S.maal>=0){const [x,y]=this.xy(S.maal);this.flag(x,y,s,1)}}
    for(const k in this.f){const f=this.f[k];if(f.flag&&f.ude)this.flag(f.x,f.y-(f.s?-24:24),f.s,1.5)}
    if(this.regn){c.strokeStyle='rgba(170,215,255,.55)';c.lineWidth=3;c.lineCap='round';c.beginPath();for(let i=0;i<46;i++){const x=(i*97+T*90)%W,y=(i*211+T*900)%H;c.moveTo(x,y);c.lineTo(x-4,y+24)}c.stroke()}
    both(s=>this.panel(s,this.S[s]));
  },
  // i panelet er lærredet allerede vendt
  flagp(x,y,s){this.flag(x,y,s,1.35,true)},
  flag(x,y,s,z,ret){c.save();c.translate(x,y);if(s&&!ret)c.rotate(Math.PI);c.scale(z,z);oval(2,3,9,4,'rgba(40,18,4,.35)');c.strokeStyle='#5e3312';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(0,-34);c.stroke();const w=Math.sin(T*6)*3;c.fillStyle=DARK[s];c.beginPath();c.moveTo(0,-32);c.quadraticCurveTo(12,-36+w,25,-28);c.lineTo(25,-14);c.quadraticCurveTo(12,-20+w,0,-14);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(0,-34);c.quadraticCurveTo(12,-38+w,25,-30);c.lineTo(25,-16);c.quadraticCurveTo(12,-22+w,0,-16);c.fill();star(12,-26+w*.5,6,COL[s]);c.restore()},
  panel(s,S){
    const my=[0,0];for(const m of this.M)if(m.s===s)my[m.k]++;const ry=S.ryst<.35?Math.sin(S.ryst*60)*7:0;
    const y=893;for(let k=0;k<3;k++){
      const x=[95,245,435][k],w=k===2?212:138,raad=k===2||S.mad>=this.pris[k],n=T-S.tryk[k]<.12?5:0;c.fillStyle=DARK[s];rr(x-w/2,y+9,w,90,20);c.fill();c.fillStyle=k===2&&S.angreb?SUN:raad?'#fffdf2':'#c4cdd2';rr(x-w/2,y+n,w,90,20);c.fill();
      if(k<2){this.myren(x-30,y+n+34,-.5,s,k,{z:1.75});text(my[k],x+33,y+n+34,32,raad?INK:'#5d6b66');this.baer(x-16,y+n+72,8,0);text(this.pris[k],x+8,y+n+73,24,raad?INK:'#5d6b66')}
      else{this.flagp(x-72,y+n+68,s);text(S.angreb?'Angriber!':S.maal>=0?'Ved flaget':'Vogter',x+26,y+n+33,27,INK);text(S.angreb?'Tryk: hjem':'Tryk: angrib',x+26,y+n+62,18,'#4d6a59')}
    }
    c.save();c.translate(ry,0);this.baer(580,914,14,0);text(Math.floor(S.mad),615,915,36,S.ryst<.35?'#ffe27a':'#fff');c.restore();
    const bar=(x,y,w,k,a,b)=>{c.fillStyle=DARK[s];rr(x,y,w,17,8);c.fill();if(k>.02){c.fillStyle=a;rr(x+2,y+2,Math.max(13,(w-4)*k),13,6);c.fill()}text(b,x-5,y+9,17,'#fff','right')};
    bar(630,942,106,clamp(S.hp/100,0,1),S.hp<35?'#ff8fa0':'#7ee04b','Liv');bar(630,970,106,S.jord/18,'#ffc27a','Grav');
  },
  scene(){
    c.fillStyle='#4a260c';c.strokeStyle='#4a260c';c.lineCap=c.lineJoin='round';const vej=(w,col,dy)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-92,44+dy);c.quadraticCurveTo(-60,-50+dy,0,-8+dy);c.quadraticCurveTo(50,32+dy,94,-42+dy);c.stroke()};vej(62,'#5e3312',0);vej(50,'#8d5a30',2);vej(38,'#a06c3f',5);
    const p=t=>{const k=t*2;if(k<1){const a=1-k;return[a*a*-92+2*a*k*-60,a*a*44+2*a*k*-50+k*k*-8]}const u=k-1,a=1-u;return[2*a*u*50+u*u*94,a*a*-8+2*a*u*32+u*u*-42]};
    for(let i=0;i<3;i++){const t=(T*.13+i/3)%1,a=p(t),b=p(Math.min(.999,t+.02));this.myren(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]),0,i===1?1:0,{z:1.7,v:1,t:T+i,last:i!==1,frugt:i})}
    blob(-96,30,25,0,{rot:0,crown:true,noShadow:true});blob(98,-34,25,1,{rot:0,crown:true,noShadow:true,mood:'sur'});
  }
};
