// ---------- Grund og guld ----------
// 28 felter rundt i kanten: byer i seks farver, færger, postkort og fire hjørner. Rigest efter 25 runder vinder, eller når den anden er flad.
const BYER_FARVE=['#9b4be0','#17a5b8','#ff6fae','#ff8a1f','#45a53a','#d9a300'],BYER_RUNDER=25,BYER_START=1000,BYER_LOEN=150;
const BYER_F=[{k:'start',n:'Start'},{n:'Ribe',p:60,g:0},{k:'kort',n:'Postkort'},{n:'Varde',p:60,g:0},{k:'fae',n:'Helgenæs',p:150},{n:'Skive',p:80,g:0},{n:'Thisted',p:100,g:1},{k:'kro',n:'Kroen'},
  {n:'Viborg',p:100,g:1},{n:'Randers',p:120,g:1},{k:'kort',n:'Postkort'},{n:'Nyborg',p:140,g:2},{k:'fae',n:'Storebælt',p:150},{n:'Vejle',p:140,g:2},{k:'fest',n:'Byfest'},
  {n:'Horsens',p:160,g:2},{n:'Køge',p:180,g:3},{k:'kort',n:'Postkort'},{n:'Næstved',p:180,g:3},{n:'Roskilde',p:200,g:3},{n:'Esbjerg',p:220,g:4},{k:'taage',n:'Tåge'},
  {n:'Kolding',p:220,g:4},{n:'Aalborg',p:240,g:4},{k:'fae',n:'Bornholm',p:150},{n:'Odense',p:260,g:5},{n:'Aarhus',p:300,g:5},{n:'København',p:350,g:5}];
// d: penge fra/til banken, a: penge fra/til den anden, m: ryk felter, til: ryk til felt, hus: pr. hus
const BYER_KORT=[{t:'Du sælger jordbær ved vejen',d:60},{t:'Din cykel er punkteret',d:-40},{t:'Du finder en skat på stranden',d:120},{t:'Mågen tog din is, og du køber en ny',d:-20},{t:'Du vinder i bankospil i hallen',d:90},{t:'Kongen kommer på besøg. Pynt byen!',d:-80},{t:'Det er din fødselsdag. Den anden giver en gave',a:50},{t:'Du giver kage til hele bordet',a:-40},{t:'Medvind! Ryk 3 felter frem',m:3},{t:'Du glemte madpakken. Ryk 2 felter tilbage',m:-2},{t:'Ekspresbussen kører dig til Start',til:0},{t:'Byfesten kalder! Tag derhen',til:14},{t:'Stormen tager tagsten: 20 for hvert hus',hus:-20},{t:'Turisterne elsker dine huse: 25 for hvert',hus:25},{t:'Du reparerer den gamle mølle',d:-60},{t:'Loppefund! Vasen var meget værd',d:70}];
const byer={name:'Grund og guld',rule:'Slå terningerne, køb byer, og byg huse. Den anden betaler leje, når de lander hos dig! Ejer du alle tre byer i en farve, er lejen dobbelt uden huse. Rigest efter 25 runder vinder, eller når den anden går fallit.',goal:0,tile:['#ffb52e','#a86400',INK],
  C:88,X:23,Y:148,
  init(){
    this.turn=this.first=1-(this.first||0);stor.init(this);this.ejer=new Array(28).fill(-1);this.hus=new Array(28).fill(0);score=[BYER_START,BYER_START];this.pos=[0,0];this.xy=[0,1].map(()=>this.midt(0));this.hop=[0,0];this.pulje=100;this.over=[false,false];this.runde=1;this.ph='kast';this.t=0;this.A=5;this.B=2;this.tt=9;this.vis=-1;this.bk=null;this.ko=shuffle(BYER_KORT.slice());this.vej=[];this.ekstra=false;this.antalEns=0;this.fing=null;this.mynt=[];this.puls=new Array(28).fill(-9);this.nederlag=-1;
  },
  midt(i){const {C,X,Y}=this,q=i<7?[7-i,7]:i<14?[0,14-i]:i<21?[i-14,0]:[7,i-21];return[X+(q[0]+.5)*C,Y+(q[1]+.5)*C]},
  gruppe(g){return BYER_F.map((f,i)=>i).filter(i=>BYER_F[i].g===g)},
  leje(i,h=this.hus[i]){const f=BYER_F[i],s=this.ejer[i];if(f.k==='fae')return 40*Math.pow(2,Math.max(0,BYER_F.filter((q,j)=>q.k==='fae'&&this.ejer[j]===s).length-1));const alle=s>=0&&this.gruppe(f.g).every(j=>this.ejer[j]===s);return Math.round(f.p*[alle?.24:.12,.4,.85,1.5][h]/5)*5},
  huspris(i){return Math.round(BYER_F[i].p*.5/10)*10},
  kanBygge(i){return this.ejer[i]===this.turn&&BYER_F[i].g!==undefined&&this.hus[i]<3&&score[this.turn]>=this.huspris(i)},
  formue(s){return score[s]+BYER_F.reduce((a,f,i)=>a+(this.ejer[i]===s?f.p+this.hus[i]*(f.k?0:this.huspris(i)):0),0)},
  sig(t,u,i=-1){this.bk={t,u,i,s:T}},
  fly(a,b,n){for(let i=0;i<Math.min(10,2+n/30);i++)this.mynt.push({a,b,t:-i*.06})},
  kasse(s){return s?[W-655,60]:[655,940]},
  // betal; mangler der penge, sælges huse og byer til halv pris, de billigste først
  betal(s,n,til=-1){
    const solgt=[];while(score[s]<n){let b=-1;for(let i=0;i<28;i++)if(this.ejer[i]===s&&this.hus[i]&&(b<0||this.huspris(i)<this.huspris(b)))b=i;if(b>=0){this.hus[b]--;score[s]+=this.huspris(b)/2;this.puls[b]=T;solgt.push('et hus i '+BYER_F[b].n);continue}for(let i=0;i<28;i++)if(this.ejer[i]===s&&(b<0||BYER_F[i].p<BYER_F[b].p))b=i;if(b<0)break;this.ejer[b]=-1;score[s]+=BYER_F[b].p/2;this.puls[b]=T;solgt.push(BYER_F[b].n)}
    const p=Math.min(n,score[s]);score[s]-=p;if(til>=0){score[til]+=p;this.punch[til]=0;this.fly(this.xy[s],this.kasse(til),p)}else{this.pulje+=p;this.fly(this.xy[s],[375,500],p)}
    if(p<n)this.nederlag=s;beep(330,.12,'triangle',.2,220);if(solgt.length)this.bk.u='Du måtte sælge '+(solgt.length>2?solgt.length+' ting':solgt.join(' og '));return p;
  },
  faa(s,n,fra=[375,500]){score[s]+=n;this.fly(fra,this.kasse(s),n);tune([660,880],.07)},
  down(p){if(this.done||stor.down(this,p)||this.fing)return;this.fing={id:p.id,i:this.felt(p)}},
  move(p){stor.move(this,p)},
  up(p,cancel){if(stor.up(this,p,cancel))return;const f=this.fing;if(!f||f.id!==p.id)return;this.fing=null;if(cancel||this.done||(this.ph!=='byg'&&this.ph!=='kast'))return;this.vis=f.i>=0&&BYER_F[f.i].p&&this.vis!==f.i?f.i:-1;if(this.vis>=0)beep(500,.06,'triangle',.15,620)},
  felt(p){const x=Math.floor((p.x-this.X)/this.C),y=Math.floor((p.y-this.Y)/this.C);if(x<0||y<0||x>7||y>7)return-1;return y===7?7-x:x===0?14-y:y===0?14+x:x===7?21+y:-1},
  knapper(){
    const y=700,h=62,s=this.turn;
    if(this.ph==='kast')return[{id:'slaa',x:375,y,w:230,h,t:this.over[s]?'Vent på klart vejr':'Slå!',fs:this.over[s]?22:32,col:SUN}];
    if(this.ph==='koeb')return[{id:'koeb',x:268,y,w:196,h,t:'Køb for '+BYER_F[this.pos[s]].p,fs:26,col:SUN},{id:'nej',x:484,y,w:170,h,t:'Nej tak',fs:26}];
    if(this.ph==='byg'){const L=[];if(this.vis>=0&&this.ejer[this.vis]===s&&BYER_F[this.vis].g!==undefined&&this.hus[this.vis]<3)L.push({id:'hus',x:268,y,w:210,h,t:'Byg hus for '+this.huspris(this.vis),fs:23,col:'#d9f7c4',off:!this.kanBygge(this.vis)});L.push({id:'slut',x:L.length?494:375,y,w:190,h,t:this.ekstra?'Slå igen':'Slut tur',fs:27,col:SUN});return L}
    return[];
  },
  valgKnap(id){
    const s=this.turn,i=this.pos[s];this.t=0;
    if(id==='slaa'){this.vis=-1;if(this.over[s]){this.over[s]=false;this.sig('Du venter i tågen','Næste tur er det klart vejr');this.ekstra=false;this.efter(1.2);return}this.kast(1+Math.random()*6|0,1+Math.random()*6|0)}
    if(id==='koeb'){const f=BYER_F[i];score[s]-=f.p;this.ejer[i]=s;this.puls[i]=T;this.punch[s]=0;const [x,y]=this.midt(i);fx.ring(x,y,COL[s],90,12);fx.confetti(x,y,16,rnd(0,6),440);tune([523,659,784],.08);const alle=f.g!==undefined&&this.gruppe(f.g).every(j=>this.ejer[j]===s);this.sig('Du ejer '+(f.k==='fae'?'færgen '+f.n:f.n)+'!',alle?'Alle tre i farven er dine!':'',i);if(alle)fx.pop(s?null:'Hele farven!',s?'Hele farven!':null,76,1.2);this.efter(.9)}
    if(id==='nej'){this.sig('Du lader den ligge','');this.efter(.35)}
    if(id==='hus'){const v=this.vis;score[s]-=this.huspris(v);this.hus[v]++;this.puls[v]=T;const [x,y]=this.midt(v);fx.burst(x,y,14,['#fff',BYER_FARVE[BYER_F[v].g]],300,9);tune([330,440,587],.08);this.sig('Nyt hus i '+BYER_F[v].n+'!','Nu er lejen '+this.leje(v),v);this.bygget=true;this.efter(.9)}
    if(id==='slut')this.slut();
  },
  kast(a,b){this.A=a;this.B=b;this.ph='rul';this.tt=0;this.bk=null;for(let i=0;i<8;i++)beep(260+(i%3)*120,.04,'triangle',.16,200,i*.08)},
  ryk(n){const v=[];let p=this.pos[this.turn];for(let i=0;i<Math.abs(n);i++){p=(p+Math.sign(n)+28)%28;v.push(p)}this.vej=v;this.frem=n>0;this.fra=this.xy[this.turn];this.ph='gaa';this.t=-.15},
  // vent lidt, og gå så videre til byggefasen
  efter(t){this.ph='vent';this.t=-t},
  land(){
    const s=this.turn,i=this.pos[s],f=BYER_F[i],o=this.ejer[i];this.t=0;
    if(f.p){if(o<0){if(score[s]>=f.p){this.sig(f.n,'',i);this.ph='koeb';return}this.sig(f.n,'Du har ikke råd',i);return this.efter(1.2)}if(o===s){this.sig('Hjemme i '+f.n,'Her bor du gratis',i);return this.efter(.7)}const n=this.leje(i);this.sig('Leje: '+n,`${f.k?'Færgen '+f.n:f.n} tilhører ${s?'Blå':'Rød'}`,i);this.betal(s,n,o);fx.shake=4;return this.efter(1.5)}
    if(f.k==='kort'){if(!this.ko.length)this.ko=shuffle(BYER_KORT.slice());this.kort=this.ko.pop();this.ph='kort';beep(700,.1,'triangle',.18,900);return}
    if(f.k==='start'){this.sig('Lige på Start!','50 ekstra til dig');this.faa(s,50);return this.efter(1)}
    if(f.k==='kro'){this.sig('En nat på kroen','Du betaler 40 til byfestens pulje');this.betal(s,40);return this.efter(1.3)}
    if(f.k==='fest'){this.sig('Byfest!','Du vinder puljen på '+this.pulje);this.faa(s,this.pulje);this.pulje=100;fx.confetti(375,500,50,rnd(0,6),800);this.punch[s]=0;return this.efter(1.5)}
    if(f.k==='taage'){this.sig('Tåge på vejen','Du må vente én tur');this.over[s]=true;this.ekstra=false;beep(140,.6,'sine',.2,90);return this.efter(1.4)}
  },
  brugKort(){
    const s=this.turn,k=this.kort,hs=this.hus.reduce((a,h,i)=>a+(this.ejer[i]===s?h:0),0);this.kort=null;this.sig(k.t,'');
    if(k.m)return this.ryk(k.m);if(k.til!==undefined)return this.ryk((k.til-this.pos[s]+28)%28||28);let n=k.d||k.a||k.hus*hs;const u=n>0?'Du får '+n:n<0?'Du betaler '+-n:'Du har ingen huse';this.bk.u=u;
    if(k.a>0){this.betal(1-s,n,s);this.bk.u=u}else if(k.a<0)this.betal(s,-n,1-s);else if(n>0)this.faa(s,n);else if(n<0)this.betal(s,-n);this.efter(1.5);
  },
  slut(){
    const s=this.turn;this.bygget=false;this.vis=-1;this.bk=null;if(this.ekstra){this.ekstra=false;this.ph='kast';this.t=0;return}
    this.antalEns=0;if(s!==this.first){if(this.runde>=BYER_RUNDER){const v=[this.formue(0),this.formue(1)];score=v;this.vind(v[0]===v[1]?2:v[0]>v[1]?0:1);return}this.runde++;if(this.runde===BYER_RUNDER)fx.pop('Sidste runde!','Sidste runde!',76,1.4)}
    this.turn=1-s;this.ph='kast';this.t=0;this.nyTur=T;
  },
  vind(s){this.done=true;this.ph='slut';finish(s);overIn=2.8;if(s<2){this.punch[s]=0;tune([523,659,784,1047],.1);fx.confetti(375,500,70,rnd(0,6),900)}},
  update(dt){
    this.t+=dt;const s=this.turn;for(const m of this.mynt)m.t+=dt*1.6;this.mynt=this.mynt.filter(m=>m.t<1);
    if(this.ph==='rul'&&this.tt>.85){const ens=this.A===this.B;this.ekstra=ens&&++this.antalEns<3;beep(620,.08,'triangle',.2,820);if(ens&&this.ekstra)fx.pop(s?null:'To ens!',s?'To ens!':null,80,.9);this.ryk(this.A+this.B);return}
    if(this.ph==='gaa'){if(this.t<0)return;const m=this.midt(this.vej[0]),k=Math.min(1,this.t/.17);this.xy[s]=[lerp(this.fra[0],m[0],k),lerp(this.fra[1],m[1],k)];this.hop[s]=Math.sin(k*Math.PI)*20;if(k<1)return;this.pos[s]=this.vej.shift();this.fra=m;this.t=0;this.hop[s]=0;beep(420+this.pos[s]*12,.05,'triangle',.15);
      if(!this.pos[s]&&this.frem){this.faa(s,BYER_LOEN,m);this.tal={s,n:BYER_LOEN,t:T}}if(!this.vej.length)this.land();return}
    if(this.ph==='kort'&&this.t>1.5)return this.brugKort();
    if(this.ph==='vent'&&this.t>=0){if(this.nederlag>=0){this.vind(1-this.nederlag);return}if(!this.bygget&&BYER_F.some((f,i)=>this.kanBygge(i))){this.ph='byg';this.vis=-1;this.bk=null}else this.slut()}
  },
  tick(dt){stor.tick(this,dt);this.tt+=dt},
  huset(x,y,k,col='#e0402a'){c.fillStyle='#fff3d6';c.fillRect(x-7*k,y-4*k,14*k,11*k);c.fillStyle=col;c.beginPath();c.moveTo(x-10*k,y-3*k);c.lineTo(x,y-13*k);c.lineTo(x+10*k,y-3*k);c.fill();c.fillStyle='#6b3d12';c.fillRect(x-2*k,y+1*k,4*k,6*k)},
  symbol(k,x,y,z){c.save();c.translate(x,y);c.scale(z,z);
    if(k==='start'){c.fillStyle='#1fa552';c.beginPath();c.moveTo(20,0);c.lineTo(0,-18);c.lineTo(0,-8);c.lineTo(-20,-8);c.lineTo(-20,8);c.lineTo(0,8);c.lineTo(0,18);c.fill();c.scale(-1,1)}
    if(k==='kort'){c.rotate(-.1);c.fillStyle='rgba(0,0,0,.2)';rr(-21,-11,42,29,4);c.fill();c.fillStyle='#fff';rr(-21,-15,42,29,4);c.fill();c.fillStyle='#6cc1e8';c.fillRect(-17,-11,17,21);disc(-6,-5,4,SUN);c.fillStyle='#6ccf55';c.fillRect(-17,3,17,7);c.fillStyle='#e0402a';c.fillRect(9,-11,8,9);c.fillStyle='#c9c2dd';for(const q of [2,6])c.fillRect(4,q,13,2)}
    if(k==='fae'){c.fillStyle='#fff';c.fillRect(-13,-12,24,12);c.fillStyle='#24357a';for(const q of [-9,-2,5])c.fillRect(q,-8,4,4);c.fillStyle='#e0402a';c.fillRect(-4,-21,8,9);c.beginPath();c.moveTo(-22,0);c.lineTo(22,0);c.lineTo(16,13);c.lineTo(-16,13);c.fill();c.strokeStyle='#38a5ea';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-22,16);c.quadraticCurveTo(-11,10,0,16);c.quadraticCurveTo(11,22,22,16);c.stroke()}
    if(k==='kro'){c.fillStyle='#fff3d6';c.fillRect(-17,-4,34,20);c.fillStyle='#b5402a';c.beginPath();c.moveTo(-23,-3);c.lineTo(-13,-19);c.lineTo(13,-19);c.lineTo(23,-3);c.fill();c.fillStyle='#6b3d12';c.fillRect(-4,4,8,12);c.fillStyle=SUN;c.fillRect(-13,3,6,6);c.fillRect(7,3,6,6)}
    if(k==='fest'){for(let i=0;i<6;i++){c.fillStyle=PARTY[i];c.beginPath();c.moveTo(0,-20);c.lineTo(-24+i*8,2);c.lineTo(-16+i*8,2);c.fill()}c.fillStyle='#fffdf2';c.fillRect(-20,2,40,14);c.fillStyle='#e0402a';for(const q of [-20,-4,12])c.fillRect(q,2,8,14);disc(0,-21,3.5,SUN)}
    if(k==='taage'){oval(-8,-4,14,11,'#dfe8f0');oval(8,-7,13,12,'#fff');oval(0,2,22,9,'#f2f7fb');c.strokeStyle='#9fb4c4';c.lineWidth=3.5;c.lineCap='round';c.beginPath();c.moveTo(-18,13);c.lineTo(10,13);c.moveTo(-10,19);c.lineTo(19,19);c.stroke()}
    c.restore()},
  draw(){
    const {C,X,Y}=this,s=this.turn;
    bg('byer',()=>{c.fillStyle='#ffc94a';c.fillRect(0,0,W,H);for(let i=0;i<12;i++)for(let j=0;j<16;j++)if((i+j)%2)disc(i*68,j*68,17,'#ffd264');c.fillStyle='rgba(100,55,0,.28)';rr(X-9,Y+4,8*C+18,8*C+16,26);c.fill();c.fillStyle='#0c6a38';rr(X-9,Y-9,8*C+18,8*C+25,26);c.fill();c.fillStyle='#22a957';rr(X-9,Y-9,8*C+18,8*C+18,26);c.fill();
      const x=X+C+6,w=6*C-12;c.fillStyle='#1b8f49';rr(x,Y+C+6,w,w,24);c.fill();c.save();c.clip();for(let i=0;i<8;i++){c.fillStyle=i%2?'#1b8f49':'#1f984f';c.fillRect(x,Y+C+6+i*w/8,w,w/8+1)}const r=stor.froe(4);for(let i=0;i<26;i++)disc(x+r()*w,Y+C+r()*w,3+r()*4,'rgba(255,255,255,.06)');c.restore()});
    BYER_F.forEach((f,i)=>{const [x,y]=this.midt(i),o=this.ejer[i],h=C/2-2,q=T-this.puls[i],z=1+.12*Math.exp(-6*q)*Math.cos(q*18),v=this.vis===i;c.save();c.translate(x,y);c.scale(z,z);
      c.fillStyle=o>=0?DARK[o]:'rgba(5,60,30,.5)';rr(-h,-h+3,h*2,h*2,10);c.fill();c.fillStyle=o>=0?COL[o]:f.k?'#d5f0ff':'#fffdf2';if(f.k==='kort')c.fillStyle='#ffe9b0';if(f.k==='fest')c.fillStyle='#ffd3e6';if(f.k==='taage')c.fillStyle='#b9cbd8';if(f.k==='kro')c.fillStyle='#ffe0c2';if(f.k==='start')c.fillStyle='#d9f7c4';if(f.k==='fae'&&o>=0)c.fillStyle=COL[o];rr(-h,-h,h*2,h*2-1,10);c.fill();
      c.rotate(this.vt*Math.PI);const fg=o>=0?'#fff':INK;
      if(f.g!==undefined){c.fillStyle=BYER_FARVE[f.g];rr(-h+4,-h+4,h*2-8,21,7);c.fill();const n=this.hus[i];for(let k=0;k<n;k++)this.huset((k-(n-1)/2)*21,-h+18,.95);stor.passer(f.n,0,-3,h*2-8,17,fg);if(o<0){text(f.p,0,22,19,'#7a4b00')}else{text('leje',0,14,12,'rgba(255,255,255,.75)');text(this.leje(i),0,30,18,'#fff')}}
      else{this.symbol(f.k,0,-9,.98);stor.passer(f.n,0,o>=0?20:f.p?20:27,h*2-8,f.p?14:16,fg);if(f.p)text(o<0?f.p:this.leje(i),0,34,14,o<0?'#7a4b00':'#fff')}
      c.restore();
      if(v||this.ph==='byg'&&this.kanBygge(i)){c.strokeStyle=v?SUN:'#fff';c.lineWidth=v?7:5;c.globalAlpha=v?1:.55+.45*Math.sin(T*6);rr(x-h-1,y-h-1,h*2+2,h*2+2,11);c.stroke();c.globalAlpha=1}});
    // midten
    stor.vend(this,375,500,()=>{
      const kortet=(i,y)=>{const f=BYER_F[i],o=this.ejer[i];c.fillStyle='rgba(0,40,20,.35)';rr(-150,y-92,300,198,20);c.fill();c.fillStyle='#fffdf2';rr(-150,y-100,300,198,20);c.fill();c.fillStyle=f.g!==undefined?BYER_FARVE[f.g]:'#38a5ea';rr(-140,y-90,280,46,13);c.fill();text((f.k?'Færgen ':'')+f.n,0,y-66,27,'#fff');
        if(f.k){this.symbol('fae',-88,y+8,1.7);['1 færge: 40','2 færger: 80','3 færger: 160'].forEach((t,k)=>text(t,-38,y-20+k*28,20,INK,'left'))}else for(let h=0;h<4;h++){const yy=y-24+h*26,nu=o>=0&&this.hus[i]===h;if(nu){c.fillStyle='#ffeaa0';rr(-134,yy-13,268,26,8);c.fill()}if(!h)text('Uden huse',-122,yy,18,INK,'left');else for(let q=0;q<h;q++)this.huset(-110+q*24,yy+3,.95,BYER_FARVE[f.g]);text(h===0&&o<0?this.leje(i,0):this.leje(i,h),122,yy,20,INK,'right')}
        text(o<0?'Pris '+f.p:o===s?'Din':'Tilhører '+NAME[o],0,y+82,18,o<0?'#7a4b00':COL[o])};
      const b=this.bk;
      if(this.ph==='kort'&&this.kort){const k=clamp(this.t/.45,0,1),z=Math.cos(k*Math.PI);c.save();c.translate(0,-50);c.scale(Math.max(.03,Math.abs(z))*1.1,1.1);c.fillStyle='rgba(0,40,20,.35)';rr(-150,-82,300,176,18);c.fill();c.fillStyle=z>0?'#ffe9b0':'#fffdf2';rr(-150,-90,300,176,18);c.fill();if(z>0)this.symbol('kort',0,0,2.6);else{c.fillStyle='#e0402a';c.fillRect(104,-76,32,36);star(120,-58,11,SUN);text('Postkort',-132,-62,20,'#17a5b8','left');wrap(this.kort.t,0,14,260,25,INK)}c.restore()}
      else if(this.vis>=0)kortet(this.vis,-50);
      else if(this.ph==='koeb')kortet(this.pos[s],-50);
      else if(b){const z=elastic((T-b.s)/.6);c.save();c.translate(0,-80);c.scale(z,z);wrap(b.t,0,0,430,34,'#fff');if(b.u)wrap(b.u,0,74,400,23,SUN);c.restore()}
      else{text('Runde '+this.runde+' af '+BYER_RUNDER,0,-196,24,'rgba(255,255,255,.75)');if(this.ph==='byg'){wrap('Tryk på en by, der blinker, og byg et hus',0,-60,380,30,'#fff')}else if(this.ph==='kast'&&!this.over[s])text('Tryk på en by for at se dens leje',0,150,18,'rgba(255,255,255,.6)');this.symbol('fest',-60,-140,1.1);text('Pulje: '+this.pulje,30,-138,24,'#fff')}
      if(this.vis<0&&(this.ph==='kast'||this.ph==='rul'||this.ph==='gaa')&&!this.over[s]){const r=this.ph==='rul',k=clamp(this.tt/.85,0,1),j=(1-k);[[-46,this.A,0],[46,this.B,2]].forEach(([x,n,o])=>stor.terning(x+(r?Math.sin(k*9+o)*60*j:0),(b?60:10)-(r?Math.abs(Math.sin(k*Math.PI*3))*50*j:0),36,r?1+(Math.floor(this.tt*17)*5+n+o)%6:n,r?j*j*(11+o):x>0?.12:-.1,'#fff',this.A===this.B&&!r?'#e0402a':'#2a1a4d'))}
    });
    // figurerne
    const samme=Math.hypot(this.xy[0][0]-this.xy[1][0],this.xy[0][1]-this.xy[1][1])<20;for(const k of [1-s,s]){const [x,y]=this.xy[k],me=k===s&&this.ph==='kast'&&!this.done,h=this.hop[k]+(me?Math.abs(Math.sin(T*5))*6:0);c.fillStyle='rgba(255,255,255,.95)';disc(x+(samme?(k?16:-16):0),y+14*(k?-1:1)-h*(k?-1:1),20,'#fff');blob(x+(samme?(k?16:-16):0),y+14*(k?-1:1)-h*(k?-1:1),17,k,{noShadow:true,mood:this.over[k]?'svimmel':this.punch[k]<1?'jubel':'glad'})}
    for(const m of this.mynt)if(m.t>0){const e=smooth(m.t);stor.moent(lerp(m.a[0],m.b[0],e),lerp(m.a[1],m.b[1],e)-Math.sin(e*Math.PI)*50,13)}
    if(this.tal&&T-this.tal.t<1.3){const q=T-this.tal.t,[x,y]=this.midt(0);stor.vend(this,x-50,y-60,()=>{label('+'+this.tal.n,0,-q*40,44*elastic(q/.5),SUN,DARK[this.tal.s])})}
    both(k=>{text('Formue '+this.formue(k),375,884,19,'#7a4b00')});
    stor.knapper(this);bars(this,this.ph==='kast'?'Din tur!':this.ph==='koeb'?'Vil du købe?':this.ph==='byg'?'Vil du bygge?':this.ph==='kort'?'Postkort!':this.ph==='rul'?'Ruller …':this.ph==='gaa'?'Af sted!':this.ekstra?'Slå igen!':'Sådan!');
  },
  scene(){
    const u=T%4;c.save();rr(-132,-78,264,150,20);c.fillStyle='rgba(100,55,0,.3)';c.fill();c.translate(0,-7);rr(-132,-78,264,150,20);c.fillStyle='#22a957';c.fill();c.restore();
    [['#9b4be0','Ribe'],['#17a5b8','Vejle'],['#ff6fae','Køge']].forEach(([f,n],i)=>{const x=-82+i*82;c.fillStyle='#0c6a38';rr(x-37,-6,74,74,10);c.fill();c.fillStyle=i===1&&u>1.6?COL[0]:'#fffdf2';rr(x-37,-10,74,74,10);c.fill();c.fillStyle=f;rr(x-32,-5,64,20,6);c.fill();text(n,x,36,18,i===1&&u>1.6?'#fff':INK)});
    const e=smooth(u/1.4);blob(lerp(-88,0,e),14-Math.abs(Math.sin(e*Math.PI*2))*34,20,0,{rot:0,noShadow:true,mood:u>1.6?'jubel':'glad'});const z=elastic((u-1.7)/.6);if(z>0)byer.huset(30,-10,1.9*z);
    stor.terning(76,-46,19,RM?5:1+Math.floor(u<1?T*12:5)%6,u<1?T*6:.2);stor.terning(116,-34,16,RM?2:1+Math.floor(u<1?T*13:1)%6,u<1?-T*6:-.2);
  }
};
