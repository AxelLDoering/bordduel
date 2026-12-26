// ---------- Krokket ----------
// Enkel havekroket: port 1-6 i rækkefølge (begge retninger er tilladt), og til sidst pinden i midten.
// Ekstra slag for at komme gennem sin port eller ramme den andens kugle (én gang mellem to porte).
const KP=[375,500],PB=36,KBANE=[56,694,112,888];// pinden, halv portbredde, plænens inderside x0,x1,y0,y1
const KSTD=[[555,655,2],[375,800,4],[195,655,6],[195,345,6],[375,200,0],[555,345,2]];// x, y, retning i ottendedele
const krokket={name:'Krokket',rule:'Først stiller I portene op, som I vil. Skyd så din kugle gennem port 1 til 6, og ram til sidst pinden i midten. Gennem en port eller et hit på den andens kugle giver et ekstra slag!',goal:0,tile:['#5fbf3a','#2c6e17','#fff'],
  R:15,
  init(){
    barInit(this);this.first=1-(this.first||0);this.turn=this.first;this.ph='stil';this.klar=[false,false];this.ned=[null,null];this.tag={};
    const g=save.kro;this.P=(Array.isArray(g)&&g.length===6&&g.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))?g:KSTD).map(([x,y,a])=>({x,y,a:((Math.round(a)%8)+8)%8}));if(!this.P.every((p,i)=>this.ok(i,p.x,p.y)))this.P=KSTD.map(([x,y,a])=>({x,y,a}));
    this.P.forEach((p,i)=>{p.va=p.a;p.t=T+i*.07;p.vx=p.x;p.vy=p.y});
    this.k=[0,1].map(s=>({s,x:375,y:s?430:570,vx:0,vy:0,nr:0,gate:0,ud:false,ut:0}));this.aim=null;this.rul=false;this.vent=0;this.sidste=false;this.slag=null;
  },
  ok(i,x,y){return x>=KBANE[0]+58&&x<=KBANE[1]-58&&y>=KBANE[2]+58&&y<=KBANE[3]-58&&Math.hypot(x-KP[0],y-KP[1])>=98&&Math.hypot(x-375,y-430)>=70&&Math.hypot(x-375,y-570)>=70&&this.P.every((p,j)=>j===i||Math.hypot(p.x-x,p.y-y)>=100)},
  KKLAR:{x:560,y:945,w:210,h:66},KBLAND:{x:190,y:945,w:210,h:66},
  bland(){for(let f=0;f<60;f++){const g=this.P;this.P=g.map(()=>({x:-999,y:-999}));let ok=true;for(let i=0;i<6&&ok;i++){ok=false;for(let q=0;q<80;q++){const x=rnd(115,635),y=rnd(172,828);if(this.ok(i,x,y)){this.P[i]={x,y,a:Math.random()*8|0,t:T+i*.05};ok=true;break}}}if(ok){this.P.forEach((p,i)=>{p.vx=g[i].vx;p.vy=g[i].vy;p.va=p.a;p.t=-9});return}this.P=g}},
  // ---------- opstilling ----------
  down(p){
    if(this.ph==='stil'){
      const s=sideOf(p.y),q=own(p,s);if(hit(this.KKLAR,q)){this.ned[s]={id:p.id,k:'klar'};beep(520,.07,'triangle',.18,780);return}if(hit(this.KBLAND,q)){this.ned[s]={id:p.id,k:'bland'};beep(520,.07,'triangle',.18,780);return}
      let b=62,n=-1;this.P.forEach((o,i)=>{const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<b&&!Object.values(this.tag).some(t=>t.i===i)){b=d;n=i}});if(n>=0){this.tag[p.id]={i:n,ox:p.x-this.P[n].x,oy:p.y-this.P[n].y,x:p.x,y:p.y,m:false,ok:true};beep(420,.06,'triangle',.16,560)}return;
    }
    if(!this.aim&&!this.rul&&!this.done&&this.vent<=0)sigte.start(this,p);
  },
  move(p){
    if(this.ph!=='stil'){sigte.move(this,p);return}const t=this.tag[p.id];if(!t)return;if(!t.m&&Math.hypot(p.x-t.x,p.y-t.y)<12)return;t.m=true;this.klar=[false,false];
    const o=this.P[t.i],x=clamp(p.x-t.ox,KBANE[0]+58,KBANE[1]-58),y=clamp(p.y-t.oy,KBANE[2]+58,KBANE[3]-58);o.vx=x;o.vy=y;t.ok=this.ok(t.i,x,y);if(t.ok){o.x=x;o.y=y}
  },
  up(p,cancel){
    if(this.ph==='stil'){
      for(const s of [0,1]){const n=this.ned[s];if(!n||n.id!==p.id)continue;this.ned[s]=null;const q=own(p,s);if(cancel||!hit(n.k==='klar'?this.KKLAR:this.KBLAND,q))return;if(n.k==='bland'){if(!Object.keys(this.tag).length){this.bland();this.klar=[false,false];tune([392,523,440,587],.05)}}else{this.klar[s]=!this.klar[s];if(this.klar[0]&&this.klar[1])this.start()}return}
      const t=this.tag[p.id];if(!t)return;delete this.tag[p.id];if(!t.m&&!cancel){const o=this.P[t.i];o.a=(o.a+1)%8;o.va=o.a-1+(o.va%1);this.klar=[false,false];beep(560,.08,'triangle',.18,760)}else if(t.m)beep(t.ok?330:200,.09,'triangle',.2,t.ok?250:140);return;
    }
    const a=this.aim;if(!a||a.id!==p.id)return;this.aim=null;const v=sigte.vel(a,1080);if(cancel||!v)return;const b=this.k[this.turn],m=Math.hypot(v[0],v[1]);this.slag={x:b.x,y:b.y,ux:v[0]/m,uy:v[1]/m,k:v[2],v,t:0,ok:false};this.rul=true;this.ekstra=false;
  },
  start(){this.ph='spil';this.tag={};save.kro=this.P.map(p=>[Math.round(p.x),Math.round(p.y),p.a]);store();this.krok=true;fx.pop('Skyd til port 1','Skyd til port 1',70,1.4);tune([392,523,659],.09)},
  // ---------- spillet ----------
  ben(p){const a=p.a*Math.PI/4,x=-Math.sin(a)*PB,y=Math.cos(a)*PB;return[[p.x+x,p.y+y],[p.x-x,p.y-y]]},
  pind(k,x,y,r){const dx=k.x-x,dy=k.y-y,d=Math.hypot(dx,dy)||1;if(d>=this.R+r)return 0;const ux=dx/d,uy=dy/d,v=k.vx*ux+k.vy*uy;k.x=x+ux*(this.R+r);k.y=y+uy*(this.R+r);if(v<0){k.vx-=1.6*v*ux;k.vy-=1.6*v*uy;if(v<-60)beep(1300,.05,'triangle',clamp(-v/3000,.05,.2),900);return -v+1}return 1},
  update(dt){
    if(this.ph==='stil')return;if(this.vent>0){this.vent-=dt;return}if(!this.rul)return;const q=this.slag;q.t+=dt;if(!q.ok){if(q.t<.13)return;q.ok=true;const b=this.k[this.turn];b.vx=q.v[0];b.vy=q.v[1];beep(300,.08,'triangle',.32,170);beep(900,.04,'square',.08,500);fx.burst(b.x,b.y,7,['#fff','#c9f28a'],240,8)}
    const n=8,h=dt/n,R=this.R,[x0,x1,y0,y1]=KBANE,K=this.k;
    for(let i=0;i<n;i++){
      for(const k of K){
        if(k.ud)continue;const p=this.P[k.nr];let u0=0,ca,sa;if(p){ca=Math.cos(p.a*Math.PI/4);sa=Math.sin(p.a*Math.PI/4);u0=(k.x-p.x)*ca+(k.y-p.y)*sa}
        k.x+=k.vx*h;k.y+=k.vy*h;let w=0;if(k.x<x0+R){k.x=x0+R;w=Math.abs(k.vx);k.vx=w*.6}if(k.x>x1-R){k.x=x1-R;w=Math.abs(k.vx);k.vx=-w*.6}if(k.y<y0+R){k.y=y0+R;w=Math.abs(k.vy);k.vy=w*.6}if(k.y>y1-R){k.y=y1-R;w=Math.abs(k.vy);k.vy=-w*.6}if(w>60)beep(170,.06,'triangle',clamp(w/4500,.03,.2),110);
        for(const o of this.P)for(const [x,y] of this.ben(o))if(this.pind(k,x,y,6)>60)o.ryst=T;
        if(this.pind(k,KP[0],KP[1],11)){this.pt=T;if(k.nr===6){this.maal(k);continue}}
        const v=Math.hypot(k.vx,k.vy),u=Math.max(0,v*Math.exp(-.75*h)-62*h);if(v>0){k.vx*=u/v;k.vy*=u/v}
        // gennem porten: kuglen skal krydse mellem benene og helt ud på den anden side
        if(p){const u1=(k.x-p.x)*ca+(k.y-p.y)*sa,l=-(k.x-p.x)*sa+(k.y-p.y)*ca;if((u0<0)!==(u1<0))k.gate=k.gate?0:Math.abs(l)<PB?(u1<0?-1:1):0;if(k.gate&&u1*k.gate>13)this.igennem(k,p)}
      }
      const [a,b]=K;if(!a.ud&&!b.ud){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d<R*2){const ux=dx/d,uy=dy/d,o=(R*2-d)/2;a.x-=ux*o;a.y-=uy*o;b.x+=ux*o;b.y+=uy*o;const v=(a.vx-b.vx)*ux+(a.vy-b.vy)*uy;if(v>0){const m=v*.95;a.vx-=m*ux;a.vy-=m*uy;b.vx+=m*ux;b.vy+=m*uy;beep(1000,.05,'triangle',clamp(v/2500,.05,.28),700);fx.burst((a.x+b.x)/2,(a.y+b.y)/2,8,['#fff',SUN],280,7);if(this.krok){this.krok=false;this.ekstra=true;const s=this.turn;fx.pop(s?'Av!':'Ramt! Ekstra slag',s?'Ramt! Ekstra slag':'Av!',58,1.2)}}}}
    }
    if(K.every(k=>k.ud||Math.hypot(k.vx,k.vy)<6)&&q.t>.4)this.slutSlag();
  },
  igennem(k,p){
    k.nr++;k.gate=0;const s=k.s;score[s]=k.nr;this.punch[s]=0;p.ryst=T;fx.ring(p.x,p.y,COL[s],100,16);fx.confetti(p.x,p.y,22,Math.atan2(k.vy,k.vx),620);tune([660,880,1100],.07);if(s===this.turn){this.ekstra=true;this.krok=true}
    const m=k.nr===6?'Nu pinden!':'Port '+k.nr+'!';fx.pop(s?null:m,s?m:null,84,1.1);
  },
  maal(k){k.nr=7;k.ud=true;k.ut=T;k.vx=k.vy=0;const s=k.s;score[s]=7;this.punch[s]=0;fx.confetti(KP[0],KP[1],50,rnd(0,6),900);fx.ring(KP[0],KP[1],SUN,150,20);tune([523,659,784,1047,1319],.08);fx.pop(s?null:'I mål!',s?'I mål!':null,100,1.4)},
  slutSlag(){
    this.rul=false;this.slag=null;for(const k of this.k)k.vx=k.vy=0;const s=this.turn,o=1-s,f=this.first,ud=this.k.map(k=>k.ud);
    // den, der begyndte, har haft et slag mere. Derfor får den anden en sidste tur
    const slut=v=>{this.done=true;finish(v);overIn=2};if(ud[0]&&ud[1])return slut(2);if(ud[1-f])return slut(1-f);
    if(this.ekstra&&!ud[s])return;if(this.sidste)return slut(f);this.turn=o;this.krok=true;this.ekstra=false;if(ud[f]){this.sidste=true;this.vent=1.2;fx.pop(o?null:'Sidste chance!',o?'Sidste chance!':null,72,1.6)}
  },
  tick(dt){
    barTick(this,dt);for(const p of this.P){const i=this.P.indexOf(p),d=Object.values(this.tag).some(t=>t.i===i&&t.m),e=1-Math.exp(-14*dt);if(!d){p.vx=lerp(p.vx,p.x,e);p.vy=lerp(p.vy,p.y,e)}p.va=lerp(p.va,p.a,e)}
  },
  // ---------- tegning ----------
  bue(p,i,lys,fejl){
    const z=p.t<0?1:elastic((T-p.t)/.6),a=p.va*Math.PI/4,r=T-(p.ryst||-9),sk=r<.6?Math.sin(r*40)*4*(1-r/.6):0;if(z<=0)return;c.save();c.translate(p.vx,p.vy);c.rotate(a);c.scale(z,z);const f=fejl?'#ff5a48':'#fff',m=fejl?'#9c1c10':'#aebdb4';
    c.lineCap='round';c.strokeStyle='rgba(5,60,20,.32)';c.lineWidth=11;c.beginPath();const w=Math.cos(a),q=Math.sin(a),sx=8*w+16*q,sy=-8*q+16*w;c.moveTo(0,-PB);c.quadraticCurveTo(sx*1.5,sy*1.5,0,PB);c.stroke();
    for(const y of [-PB,PB]){disc(0,y,9,'rgba(5,60,20,.4)');disc(0,y,6.5,m)}const hx=-12*q+sk,hy=-12*w;// buen løftes mod toppen af skærmen
    for(const [d,col,lw] of [[2.5,m,11],[0,f,9]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(d*q,-PB+d*w);c.bezierCurveTo(hx+d*q,-PB+hy+d*w,hx+d*q,PB+hy+d*w,d*q,PB+d*w);c.stroke()}
    if(lys!==undefined){c.strokeStyle=COL[lys];c.lineWidth=9;c.setLineDash([12,12]);c.lineCap='butt';c.beginPath();c.moveTo(0,-PB);c.bezierCurveTo(hx,-PB+hy,hx,PB+hy,0,PB);c.stroke();c.setLineDash([])}c.restore();
  },
  skilt(p,i){const a=p.va*Math.PI/4,x=p.vx-Math.sin(a)*(PB+25),y=p.vy+Math.cos(a)*(PB+25),z=p.t<0?1:elastic((T-p.t)/.6);if(z<=0)return;disc(x+3,y+5,17*z,'rgba(5,60,20,.3)');disc(x,y+2,17*z,'#c98700');disc(x,y,17*z,SUN);c.save();c.translate(x,y);if(this.ph==='spil'&&this.turn)c.rotate(Math.PI);c.scale(z,z);text(i+1,0,1,24,INK);c.restore();
    if(this.ph==='spil')for(const s of [0,1])if(this.k[s].nr>i){disc(x+(s?12:-12),y+15,7.5,'#fff');disc(x+(s?12:-12),y+15,5.5,COL[s])}},
  koelle(x,y,ux,uy,d,s){c.save();c.translate(x-ux*d,y-uy*d);c.rotate(Math.atan2(uy,ux));c.lineCap='round';c.strokeStyle='rgba(5,60,20,.25)';c.lineWidth=12;c.beginPath();c.moveTo(-26,16);c.lineTo(-120,62);c.stroke();c.strokeStyle='#b57a35';c.lineWidth=9;c.beginPath();c.moveTo(-26,0);c.lineTo(-124,44);c.stroke();c.strokeStyle=COL[s];c.lineWidth=13;c.beginPath();c.moveTo(-88,28);c.lineTo(-124,44);c.stroke();
    c.fillStyle='#8a5a2b';rr(-54,-15,54,36,8);c.fill();c.fillStyle='#e5aa55';rr(-54,-19,54,34,8);c.fill();c.fillStyle=COL[s];c.fillRect(-14,-19,7,34);c.fillRect(-47,-19,7,34);c.fillStyle='rgba(255,255,255,.35)';rr(-50,-15,46,6,3);c.fill();c.restore()},
  draw(){
    bg('krokket',()=>{
      c.fillStyle='#3f9a25';c.fillRect(0,0,W,H);for(let i=0;i<90;i++){const x=(i*197)%750,y=(i*331)%1000;disc(x,y,5+(i%4),i%2?'#4bab2e':'#378c1f')}const [x0,x1,y0,y1]=KBANE,w=x1-x0,h=y1-y0;
      c.fillStyle='rgba(5,60,20,.35)';rr(x0-20,y0-4,w+46,h+36,40);c.fill();c.fillStyle='#b9c4bd';rr(x0-22,y0-16,w+44,h+42,38);c.fill();c.fillStyle='#fff';rr(x0-22,y0-22,w+44,h+42,38);c.fill();c.fillStyle='#8a5a2b';for(let i=0;i<5;i++)for(const y of [y0-11,y1+9])disc(x0+w*(i+.5)/5,y,3.5,'#c2ccc6');
      c.save();rr(x0,y0,w,h,20);c.clip();for(let i=0;i<9;i++){c.fillStyle=i%2?'#7ccf4a':'#8edb5a';c.fillRect(x0,y0+i*h/9,w,h/9+1)}c.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<4;i++)c.fillRect(x0+(i*2+.5)*w/8,y0,w/8,h);
      for(let i=0;i<70;i++){const x=x0+(i*173)%w,y=y0+(i*271)%h;c.strokeStyle='rgba(30,110,20,.35)';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(x-4,y-6);c.lineTo(x,y);c.lineTo(x+4,y-6);c.stroke()}
      for(const [x,y,k] of [[95,160,0],[655,150,1],[92,842,1],[660,846,0],[80,520,2],[668,585,2]]){for(let q=0;q<5;q++){const a=q*TAU/5;disc(x+Math.cos(a)*7,y+Math.sin(a)*7,5,['#fff','#ff9fc8','#c9a6ff'][k])}disc(x,y,4.5,SUN)}
      c.strokeStyle='rgba(5,60,20,.2)';c.lineWidth=14;rr(x0-3,y0-3,w+6,h+6,22);c.stroke();c.restore();
    });
    const stil=this.ph==='stil',s=this.turn,me=this.k[s],TG=Object.values(this.tag);
    // ruten fra port til port
    c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=5;c.lineCap='round';c.setLineDash([.1,17]);c.lineDashOffset=-T*24;c.globalAlpha=stil?1:.5;c.beginPath();this.P.forEach((p,i)=>i?c.lineTo(p.vx,p.vy):c.moveTo(p.vx,p.vy));c.lineTo(...KP);c.stroke();c.setLineDash([]);c.lineDashOffset=0;c.globalAlpha=1;
    const maal=!stil&&!this.done&&!me.ud?(me.nr<6?this.P[me.nr]:{vx:KP[0],vy:KP[1]}):null;if(maal){const q=(T*.9)%1;c.strokeStyle=COL[s];c.globalAlpha=1-q;c.lineWidth=8*(1-q)+2;c.beginPath();c.arc(maal.vx,maal.vy,34+q*34,0,TAU);c.stroke();c.globalAlpha=1}
    for(const t of TG)if(t.m){const p=this.P[t.i];disc(p.vx,p.vy,58,t.ok?'rgba(255,255,255,.25)':'rgba(240,64,46,.3)')}
    // pinden
    const pr=T-(this.pt||-9),pk=pr<.6?Math.sin(pr*38)*5*(1-pr/.6):0;c.strokeStyle='rgba(5,60,20,.3)';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(...KP);c.lineTo(KP[0]+22,KP[1]+20);c.stroke();disc(KP[0],KP[1]+3,12,'#8a5a2b');
    const kugl=k=>{
      let x=k.x,y=k.y,z=1;if(k.ud){z=1-clamp((T-k.ut)/.5,0,1);y-=(1-z)*60;if(z<=0)return}const m=k.s===s&&!stil&&!this.rul&&!this.done&&this.vent<=0;if(m&&!this.aim){c.strokeStyle='#fff';c.globalAlpha=.8;c.lineWidth=5;c.beginPath();c.arc(x,y,26+Math.sin(T*6)*4,0,TAU);c.stroke();c.globalAlpha=1}
      blob(x,y,this.R*1.1*z,k.s,{mood:k.ud?'jubel':Math.hypot(k.vx,k.vy)>420?'bange':'glad',look:m&&maal?[maal.vx-x,maal.vy-y]:[KP[0]-x,KP[1]-y],vel:[k.vx*2,k.vy*2]});
    };
    kugl(this.k[1-s]);kugl(me);
    this.P.forEach((p,i)=>{const t=TG.find(t=>t.i===i);this.bue(p,i,maal===p?s:undefined,t&&t.m&&!t.ok)});this.P.forEach((p,i)=>this.skilt(p,i));
    for(let i=0;i<5;i++){const y=KP[1]-i*9;disc(KP[0]+pk*i/5,y,11,['#f0402e','#fff','#1d6bf0','#fff',SUN][i])}disc(KP[0]+pk,KP[1]-38,7,'#fff0a0');
    const a=this.aim&&!this.rul,v=a&&sigte.vel(this.aim,1080);if(v){const m=Math.hypot(v[0],v[1]),ux=v[0]/m,uy=v[1]/m;for(let i=1;i<10;i++)disc(me.x+ux*(22+i*(9+v[2]*18)),me.y+uy*(22+i*(9+v[2]*18)),6.5-i*.45,'#fff');sigte.kraft(me.x,me.y,v[2],s);this.koelle(me.x,me.y,ux,uy,24+v[2]*62,s)}
    const q=this.slag;if(q&&q.t<.4){const k=q.t<.13?1-(q.t/.13)**2:-.12;c.globalAlpha=q.t<.25?1:1-(q.t-.25)/.15;this.koelle(q.x,q.y,q.ux,q.uy,20+k*62*q.k,s);c.globalAlpha=1}
    if(stil)both(o=>{c.fillStyle=DARK[o];rr(20,898,710,200,40);c.fill();c.fillStyle=COL[o];rr(20,906,710,200,40);c.fill();const n=this.ned[o];knap({...this.KBLAND,t:'Bland'},'#fff','rgba(0,0,0,.3)',INK,n&&n.k==='bland',30);knap({...this.KKLAR,t:this.klar[o]?'Venter …':'Klar!'},this.klar[o]?SUN:'#fff','rgba(0,0,0,.3)',INK,n&&n.k==='klar',30);c.fillStyle='rgba(12,61,39,.78)';rr(135,846,480,42,21);c.fill();text('Træk i en port for at flytte den. Tryk for at dreje',375,868,20,'#fff')});
    else bars(this,this.rul?'Triller …':me.nr<6?(this.ekstra?'Ekstra! Port ':'Skyd til port ')+(me.nr+1):'Ram pinden!');
  },
  scene(){
    const u=T%3,q=smooth((u-.4)/1.3);oval(0,56,150,36,'#2c6e17');oval(0,50,146,33,'#8edb5a');const bx=lerp(-104,104,q),by=44-Math.abs(Math.sin(q*9))*2,foran=bx>0;const bue=()=>{for(const [d,col,w] of [[4,'#aebdb4',12],[0,'#fff',10]]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(-40+d,52);c.lineTo(-40+d,2);c.quadraticCurveTo(-40+d,-42,0+d,-42);c.quadraticCurveTo(40+d,-42,40+d,2);c.lineTo(40+d,52);c.stroke()}};
    bue();blob(bx,by,25,(T/3|0)%2,{rot:0,look:[60,0],mood:u>1?'jubel':'glad'});c.strokeStyle='#fff';c.lineWidth=10;c.beginPath();c.moveTo(-40,52);c.lineTo(-40,6);c.stroke();for(let i=0;i<4;i++){c.fillStyle=['#f0402e','#fff','#1d6bf0',SUN][i];c.fillRect(112,34-i*17,12,17)}disc(118,-18,9,SUN);
    if(u>1.75){const k=elastic((u-1.75)/.5);disc(0,-8,24*k,'#c98700');disc(0,-11,24*k,SUN);if(k>.2)text('1',0,-9,32*k,INK)}
  }
};
