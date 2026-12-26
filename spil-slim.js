// ---------- Slimalarm ----------
// Én ser maskinen her på iPad'en. De andre har håndbogen på en anden enhed (haandbog.html) og må ikke se skærmen.
const SLIMQR='1fc61fa7f 104930d41 175d6785d 175f0675d 1756f7a5d 1058c9d41 1fd55557f 1951a00 17c28a77c eb29ea6f 4e8e91d6 dae9f81f 16c55073b 1e102f247 2cd744c2 c83e1dcc 2d0685b1 19928326d 15eb244f6 1601c3cfd 1eb275b8 1322f3a4d 114140c06 1321d4d8e 14600a5f2 101fd15 1fca79756 105cfcf1f 1759f21fb 175daf99f 1758740e4 1040e785c 1fd57a72a'.split(' ');
// navn, sekunder, fejl i alt, nye dele, antal dele, ekstra: k = slimklatter
const SLIMBANE=[
  ['Brødristeren',240,3,['ventil','foder'],2],['Elkedlen',270,3,['blink'],3],['Støvsugeren',255,3,['stjerner'],3],['Tuba-maskinen',300,3,['bryg'],4],['Isautomaten',285,3,['termo'],4],
  ['Kuk-uret',270,3,['ur'],4],['Radioen',330,3,['kontakt'],5],['Barnevognen',330,3,['barn'],5],['Badekarret',320,3,['roer'],5],['Popcornkanonen',350,3,[],6],
  ['Snottegeneratoren',330,3,[],6,1],['Vaffeltårnet',300,3,[],6,1],['Bøvsemotoren',345,3,[],7,1],['Sokkesorteren',320,3,[],7,1],['Mareridtsmixeren',295,3,[],7,1],
  ['Slimdampskibet',340,3,[],8,1],['Prutteorglet',315,3,[],8,1],['Den store Blob',290,3,[],8,1],['Moderslimet',265,3,[],8,1],['Verdens ende',265,2,[],8,1]
];
const SLIMFARVE=[['#ff8a3d','#b34c0c'],['#4aa8e8','#1d6596'],['#e8447a','#8f1c44'],['#8f6be0','#4d2f9c'],['#12a08f','#07594f']];
const slim={name:'Slimalarm',solo:true,rule:'',goal:0,tile:['#3f2a78','#20124a','#b6f04a'],
  init(){this.S=save.slim&&Array.isArray(save.slim.s)?save.slim:{n:1,s:[]};this.S.n=clamp(this.S.n|0,1,20);this.tryk=[];this.ro=!!this.S.ro;this.til(save.slim?'kort':'bog');this.klat=[];this.fing={}},
  gem(){this.S.ro=this.ro;save.slim=this.S;store()},
  til(ph){this.ph=ph;this.t=0;this.fing={}},
  // ---- en ny maskine ----
  byg(b){
    const L=SLIMBANE[b],kendt=SLIMBANE.slice(0,b+1).flatMap(q=>q[3]),R=(a,b)=>a+(Math.random()*(b-a+1)|0),vaelg=a=>a[Math.random()*a.length|0];
    this.b=b;this.max=Math.round(L[1]*(this.ro?1.6:1));this.tid=this.max;this.fejl=0;this.liv=L[2];const M=this.M=slimBog(this.nr);
    const sn=vaelg([...'AEUKRTBHX'])+R(1,9)+vaelg([...'KRTBHXPN'])+R(1,9);this.f={sn,bat:R(0,4),mrk:R(0,3),ant:R(0,1)===1};
    const typer=L[3].slice(),rest=shuffle(kendt.filter(k=>!typer.includes(k)));while(typer.length<L[4]){if(!rest.length)rest.push(...shuffle(kendt.filter(k=>k!=='barn')));typer.push(rest.shift())}
    this.D=shuffle(typer).map(type=>({type,ok:false,an:9,ry:0,...this.ny(type,M,R,vaelg)}));this.stil();this.klat=[];this.naeste=L[5]?R(25,45):1e9;this.lyd=0;
  },
  ny(type,M,R,vaelg){
    if(type==='ventil'){const v=[0,1,2].map(()=>({f:R(0,3),s:R(0,3),n:R(1,4)}));if(v.every(q=>M.ventil[q.f][q.s]===q.n))v[0].n=v[0].n%4+1;return{v}}
    if(type==='foder'){return{v:[0,1,2].map(()=>({o:R(1,3),t:R(0,2),p:R(0,2),b:R(0,2),f:R(0,3),ok:0})),valgt:0}}
    if(type==='blink')return{n:R(1,4),m:R(1,4)};
    if(type==='stjerner'){const k=vaelg(M.stjerner),i=shuffle(k.slice());return{k,on:i.slice(0,2)}}
    if(type==='bryg')return{q:vaelg(M.bryg),i:0};
    if(type==='termo'){for(;;){const q=vaelg(M.termo),n=R(20,89),s=slimTermo(q,n);if(n%10&&Number.isInteger(s)&&s>0&&s<100&&s!==n)return{q,n,s}}}
    if(type==='ur')return{t:R(1,12),s:R(0,3),tak:R(0,1),v:0};
    if(type==='kontakt'){const s=slimKontakt(M,this.f),v=s.map(()=>R(0,1)===1);if(v.every((x,i)=>x===s[i]))v[R(0,4)]^=1;return{v:v.map(Boolean)}}
    if(type==='barn')return{sov:R(14,24),graed:0,s:0};
    // vandrør: rigtige stykker på vejen, tilfældige udenfor
    const k=R(0,3),vej=M.roer[k],sd=slimSider(vej),F=[...Array(12)].map(()=>({b:R(0,1),a:R(0,3)}));vej.forEach(([x,y],i)=>{F[x+y*4]={b:(sd[i][0]+sd[i][1])%2,a:R(0,3)}});
    const m={k,F};if(this.vand(m).ok)F[0+vej[0][1]*4].a^=1;return m;
  },
  sider(q){return q.b?[q.a%4,(q.a+1)%4]:[q.a%2,q.a%2+2]},
  // følg vandet; det skal løbe præcis som på tegningen
  vand(m){const vej=this.M.roer[m.k];let x=0,y=vej[0][1],ind=3;const v=[];for(let i=0;i<13;i++){if(x>3&&ind===3)break;if(x<0||y<0||y>2||x>3)return{ok:false,v};const s=this.sider(m.F[x+y*4]);if(!s.includes(ind))return{ok:false,v};v.push([x,y]);const u=s[0]===ind?s[1]:s[0];x+=[0,1,0,-1][u];y+=[-1,0,1,0][u];ind=(u+2)%4}return{ok:v.join()===vej.join(),v}},
  // delenes plads på maskinen
  stil(){
    const n=this.D.length,en=n<4,k=en?(n<3?1.5:1.25):1,ra=en?n:Math.ceil(n/2),h=178*k+10,top=900-ra*h;this.top=top;
    this.D.forEach((m,i)=>{m.z=k;const sid=!en&&n%2&&i===n-1;m.x=en||sid?375:i%2?553:197;m.y=top+h*((en?i:i>>1)+.5)});
  },
  dele(){return this.D.filter(m=>m.type!=='barn')},
  loest(){return this.dele().filter(m=>m.ok).length},
  fejlen(m,hvad){
    if(this.ph!=='spil')return;this.fejl++;this.tid=Math.max(0,this.tid-10);this.hvad=hvad;m.ry=.6;m.fj=1;fx.shake=16;fx.burst(m.x,m.y,16,['#b6f04a','#7ed321','#fff'],420,11,500);fx.pop(this.fejl<this.liv?'Fejl! −10 sek.':null,null,76,1);beep(180,.4,'sawtooth',.18,70);if(this.fejl>=this.liv)this.bum('For mange fejl')
  },
  klar(m){m.ok=true;m.an=0;tune([660,880,1175],.08);fx.ring(m.x,m.y,'#b6f04a',150,14);fx.burst(m.x,m.y,18,['#b6f04a',SUN,'#fff'],460,10);if(this.dele().every(q=>q.ok))this.vundet()},
  vundet(){const n=this.stj=this.fejl?Math.max(1,3-this.fejl):3,ny=this.b+2;this.S.s[this.b]=Math.max(this.S.s[this.b]|0,n);this.S.n=Math.max(this.S.n,Math.min(20,ny));this.gem();this.til('sejr');this.klat=[];tune([523,659,784,1047,784,1047,1319],.11);fx.pops=[]},
  bum(h){this.hvorfor=h;this.mangler=this.dele().filter(m=>!m.ok).map(m=>SLIMDEL[m.type]);this.til('bum');fx.pops=[];fx.shake=34;beep(120,1.2,'sawtooth',.25,35);beep(700,.7,'sine',.2,60,.1);fx.burst(375,500,90,['#b6f04a','#7ed321','#e3ff9c'],1100,26,700);this.plet=[...Array(26)].map(()=>({x:rnd(-20,770),y:rnd(-20,1000),r:rnd(60,170),d:rnd(0,.35),v:rnd(8,50)}))},
  // ---- berøring ----
  knapper(){
    const B=(a,t,x,y,w,h=70)=>({a,t,x,y,w,h}),L=[];
    if(this.ph==='bog')L.push(B('ud','Tilbage',92,42,150,56),B('kort','Håndbogen er åben!',375,930,420,84));
    if(this.ph==='kort')L.push(B('ud','Tilbage',92,42,150,56),B('bog','Håndbog',650,42,170,56),B('ro',this.ro?'Rolig: til':'Rolig: fra',375,948,240,62));
    if(this.ph==='start')L.push(B('kort','Baner',92,42,150,56),B('go','Start!',375,900,320,96));
    if(this.ph==='spil')L.push(B('pause','Pause',92,42,150,56));
    if(this.ph==='pause')L.push(B('videre','Fortsæt',375,600,340,86),B('kort','Forlad maskinen',375,710,340,76));
    if(this.ph==='sejr'&&this.t>1)L.push(B(this.b<19?'naeste':'kort',this.b<19?'Næste maskine':'Alle baner',375,800,360,88),...(this.b<19?[B('kort2','Baner',375,905,220,66)]:[]));
    if(this.ph==='bum'&&this.t>1.3)L.push(B('igen','Prøv igen',375,800,340,88),B('kort2','Baner',375,905,220,66));
    return L;
  },
  goer(a){
    beep(520,.07,'triangle',.18,780);
    if(a==='ud')act('menu');if(a==='bog')this.til('bog');if(a==='kort'||a==='kort2'){if(!save.slim)this.gem();this.D=null;this.til('kort')}
    if(a==='ro'){this.ro=!this.ro;this.gem()}
    if(a==='go'){this.byg(this.b);this.til('tael');this.cd=2.1}
    if(a==='pause')this.til('pause');if(a==='videre')this.til('spil');
    if(a==='igen'){this.byg(this.b);this.til('tael');this.cd=2.1}
    if(a==='naeste')this.start(this.b+1);
  },
  start(b){let n;do n=10+(Math.random()*90|0);while(n===this.nr);this.nr=n;this.b=b;this.til('start')},
  down(p){
    if(this.ph==='tael')return;const k=this.knapper().find(b=>hit(b,p));if(k){this.fing[p.id]={k};return}
    if(this.ph==='kort'){for(let i=0;i<20;i++){const [x,y]=this.bp(i);if(Math.hypot(p.x-x,p.y-y)<62){if(i<this.S.n){beep(560,.08,'triangle',.2,840);this.start(i)}else beep(200,.12,'square',.1,150)}}return}
    if(this.ph!=='spil')return;
    // slimklatter skal gnubbes væk, før man kan trykke under dem
    if(this.klat.some(q=>q.a>.25&&Math.hypot(p.x-q.x,p.y-q.y)<q.r)){this.fing[p.id]={gnub:1,x:p.x,y:p.y};return}
    for(const m of this.D){const x=(p.x-m.x)/m.z+170,y=(p.y-m.y)/m.z+89;if(x>=0&&x<=340&&y>=0&&y<=178&&!m.ok){this.roer(m,x,y);return}}
  },
  move(p){
    const f=this.fing[p.id];if(!f||!f.gnub)return;const d=Math.hypot(p.x-f.x,p.y-f.y);f.x=p.x;f.y=p.y;
    for(const q of this.klat)if(q.a>0&&Math.hypot(p.x-q.x,p.y-q.y)<q.r+20){q.a-=d/620;if(Math.random()<.3)fx.burst(p.x,p.y,1,['#b6f04a','#e3ff9c'],200,8,500);if(q.a<=.25){q.a=0;beep(500,.12,'sine',.2,1100)}}
  },
  up(p,cancel){const f=this.fing[p.id];delete this.fing[p.id];if(f&&f.k&&!cancel){const k=this.knapper().find(b=>b.a===f.k.a);if(k&&hit(k,p))this.goer(k.a)}},
  tik(f=600){beep(f,.05,'triangle',.18,f*1.3)},
  roer(m,x,y){
    const M=this.M,R=(a,b,r=34)=>Math.hypot(x-a,y-b)<r,tjek=R(302,128,38);
    if(m.type==='ventil'){m.v.forEach((q,i)=>{if(R(52+i*88,80,46)){q.n=q.n%4+1;q.w=0;this.tik(400+q.n*90)}});if(tjek)m.v.every(q=>M.ventil[q.f][q.s]===q.n)?this.klar(m):this.fejlen(m,'Ventilerne stod forkert')}
    if(m.type==='foder'){m.v.forEach((q,i)=>{if(R(64+i*106,56,50)&&!q.ok){m.valgt=i;this.tik()}});for(let i=0;i<4;i++)if(R(50+i*80,146,38)){const q=m.v[m.valgt];if(slimFoder(M,q)===i){q.ok=1;q.w=0;this.tik(800);const n=m.v.findIndex(a=>!a.ok);if(n<0)this.klar(m);else m.valgt=n}else this.fejlen(m,'Et monster fik forkert mad')}}
    if(m.type==='blink')for(let i=0;i<4;i++)if(R(208+i%2*76,50+(i>>1)*78,38))M.blink[m.n-1][m.m-1]===i?this.klar(m):this.fejlen(m,'Forkert knap ved blinklyset');
    if(m.type==='stjerner'){const a=Math.floor((x-82)/44),b=Math.floor((y-9)/40);if(a<0||a>3||b<0||b>3)return;const i=a+b*4;if(m.on.includes(i))return;if(m.k.includes(i)){m.on.push(i);this.tik(900);if(m.on.length===4)this.klar(m)}else this.fejlen(m,'Forkert felt på stjernekortet')}
    if(m.type==='bryg')for(let i=0;i<5;i++)if(R(38+i*66,108,34)){if(m.q.op[m.i]===i){m.i++;this.tik(500+m.i*150);if(m.i===3)this.klar(m)}else{m.i=0;this.fejlen(m,'Forkert ingrediens i brygget')}}
    if(m.type==='termo'){[-10,-1,1,10].forEach((d,i)=>{if(R(38+i*62,142,31)){m.n=clamp(m.n+d,0,99);m.w=0;this.tik(400+m.n*6)}});if(tjek)m.n===m.s?this.klar(m):this.fejlen(m,'Termometeret stod forkert')}
    if(m.type==='ur'){if(R(186,130,32)){m.v--;this.tik(450)}if(R(241,130,29)){m.v++;this.tik(650)}else if(tjek)((m.t-1+m.v)%12+12)%12+1===slimUr(M,m)?this.klar(m):this.fejlen(m,'Uret gik forkert')}
    if(m.type==='kontakt'){for(let i=0;i<5;i++)if(Math.abs(x-32-i*52)<26&&y>18&&y<166){m.v[i]=!m.v[i];this.tik(m.v[i]?800:450)}if(tjek){const s=slimKontakt(M,this.f);m.v.every((q,i)=>q===s[i])?this.klar(m):this.fejlen(m,'Kontakterne stod forkert')}}
    if(m.type==='barn'&&m.graed>0)for(let i=0;i<4;i++)if(R(216+i%2*72,50+(i>>1)*78,36)){if(M.barn[m.s]===i){m.graed=0;m.sov=rnd(24,38);m.glad=2;tune([880,1175],.09);fx.burst(m.x,m.y,8,['#ff8fc0','#fff'],240,8)}else this.fejlen(m,'Slimbarnet fik forkert legetøj')}
    if(m.type==='roer'){const a=Math.floor((x-44)/52),b=Math.floor((y-11)/52);if(a>=0&&a<4&&b>=0&&b<3){const q=m.F[a+b*4];q.a=(q.a+1)%4;q.w=0;m.vis=0;this.tik(560)}else if(tjek){const v=this.vand(m);m.vis=1.6;m.vv=v.v;v.ok?this.klar(m):this.fejlen(m,'Vandet løb forkert')}}
  },
  // ---- tid ----
  update(dt){
    this.t+=dt;
    if(this.ph==='tael'){const a=Math.ceil(this.cd/.7);if(this.cd===2.1)beep(440,.14,'triangle',.2);this.cd-=dt;const b=Math.ceil(this.cd/.7);if(a!==b)beep(b>0?440:880,.14,'triangle',.2);if(this.cd<=0){this.til('spil');fx.pop('Snak sammen!',null,84,.9)}return}
    if(this.D)for(const m of this.D){m.an+=dt;m.ry=Math.max(0,m.ry-dt);if(m.vis)m.vis=Math.max(0,m.vis-dt);if(m.glad)m.glad=Math.max(0,m.glad-dt);if(m.w!==undefined)m.w+=dt;for(const L of [m.v,m.F])if(Array.isArray(L))for(const q of L)if(q&&q.w!==undefined)q.w+=dt}
    if(this.ph!=='spil')return;
    const f=Math.ceil(this.tid);this.tid-=dt;const g=Math.ceil(this.tid);if(f!==g&&g>0){if(g<=10)beep(980,.09,'square',.13);else if(g<=30)beep(760,.06,'triangle',.16);else if(g%2===0)beep(330,.03,'triangle',.06)}
    if(this.tid<=0){this.tid=0;this.bum('Tiden løb ud');return}
    for(const m of this.D)if(m.type==='barn'){if(m.graed>0){m.graed-=dt;if(m.graed<=0){m.graed=0;m.sov=rnd(24,38);this.fejlen(m,'Slimbarnet græd for længe');if(this.ph!=='spil')return}}else{m.sov-=dt;if(m.sov<=0){m.graed=30;m.s=Math.random()*6|0;beep(900,.25,'sine',.2,500);beep(900,.3,'sine',.2,420,.28)}}}
    this.naeste-=dt;if(this.naeste<=0){this.naeste=rnd(38,60);const L=this.D.filter(m=>!m.ok);const m=L[Math.random()*L.length|0];this.klat=this.klat.filter(q=>q.a>0);if(m){this.klat.push({x:m.x+rnd(-40,40),y:m.y+rnd(-15,15),r:88*Math.min(1.25,m.z),a:1,t:T,f:rnd(0,6)});beep(300,.3,'sine',.25,90);fx.burst(m.x,m.y,12,['#b6f04a','#7ed321'],300,12,600)}}
  },
  // ---- tegning ----
  bp(i){return[95+i%5*140,238+(i/5|0)*166]},
  bund(){bg('slim',()=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5b3fa6');g.addColorStop(1,'#2c1a5e');c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<9;i++)for(let j=0;j<12;j++){c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=3;rr(i*90-20+(j%2)*45,j*90-10,82,82,16);c.stroke()}})},
  // slim, der driver ned fra oven
  drys(y=0,n=9){for(const [dy,col] of [[9,'#5da312'],[0,'#b6f04a']]){c.fillStyle=col;c.beginPath();c.moveTo(-5,-20);for(let i=0;i<=n;i++){const x=i*W/n,h=y+22+(i*37%23)+Math.sin(T*1.3+i*1.7)*9+dy;c.quadraticCurveTo(x-W/n*.5,y+6+dy,x-W/n*.18,h);c.quadraticCurveTo(x,h+16,x+W/n*.18,h)}c.lineTo(W+5,-20);c.fill()}},
  // maskinen som figur; uro fra 0 til 1
  figur(x,y,z,b,uro=0,slut=0){
    const [A,B]=SLIMFARVE[b%5],ry=uro*3.5;c.save();c.translate(x+(RM?0:Math.sin(T*47)*ry),y+(RM?0:Math.cos(T*39)*ry));c.scale(z,z*(1+Math.sin(T*(3+uro*9))*.02));oval(0,82,105,16,'rgba(10,0,40,.3)');
    for(const k of [-1,1]){c.fillStyle=B;rr(k*56-15,55,30,28,8);c.fill()}
    const t=b%4;c.lineCap='round';
    if(t===0){c.fillStyle='#c6cfd8';c.beginPath();c.moveTo(-42,-112);c.lineTo(42,-112);c.lineTo(16,-68);c.lineTo(-16,-68);c.fill();oval(0,-112,42,11,'#8b98a5');oval(0,-112,34,7,'#7ed321')}
    if(t===1){for(const k of [-1,1]){c.strokeStyle='#8b98a5';c.lineWidth=7;c.beginPath();c.moveTo(k*30,-66);c.lineTo(k*52,-108);c.stroke();disc(k*52,-110,11,(T*2+k)%1<.5?'#ff5a4a':SUN)}}
    if(t===2){c.fillStyle='#8b98a5';rr(18,-118,34,60,8);c.fill();c.fillStyle='#c6cfd8';rr(12,-124,46,16,7);c.fill();for(let i=0;i<3;i++){const q=(T*.6+i/3)%1;c.globalAlpha=1-q;disc(35+Math.sin(q*6)*9,-126-q*42,7+q*13,'#d9f7a0');c.globalAlpha=1}}
    if(t===3){c.fillStyle='#8b98a5';c.fillRect(-5,-100,10,40);const w=Math.cos(T*(7+uro*20))*58;oval(w*.5,-102,Math.abs(w)*.5,9,'#ff5a4a');oval(-w*.5,-102,Math.abs(w)*.5,9,SUN);disc(0,-102,9,'#fff')}
    c.fillStyle=B;rr(-95,-62,190,134,36);c.fill();c.fillStyle=A;rr(-95,-70,190,130,36);c.fill();c.fillStyle='rgba(255,255,255,.22)';rr(-80,-62,120,16,8);c.fill();
    for(const k of [-1,1])for(const q of [-48,42])disc(k*80,q,5,B);
    // ansigt
    const rk=uro>.65,gl=slut>0;for(const k of [-1,1]){if(gl){c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.arc(k*34,-14,15,Math.PI,0);c.stroke()}else{const e=rk?23:19;disc(k*34,-18,e,'#fff');disc(k*34+Math.sin(T*(1+uro*6))*6,-18+Math.cos(T*.8)*3,rk?6:9,INK)}}
    c.fillStyle='#2b1147';c.beginPath();if(gl){c.arc(0,18,26,0,Math.PI);c.fill()}else if(rk){for(let i=0;i<=8;i++)c.lineTo(-30+i*7.5,24+(i%2?7:-7));c.lineWidth=7;c.strokeStyle='#2b1147';c.lineJoin='round';c.stroke()}else{c.lineWidth=7;c.strokeStyle='#2b1147';c.arc(0,16,20,.2,Math.PI-.2);c.stroke()}
    if(uro>.4&&!gl){const q=(T*1.3)%1;c.globalAlpha=1-q;disc(74,-30+q*50,8,'#bfe9ff');c.globalAlpha=1}
    c.restore();
  },
  rund(x,y,r,t,col,deep,fg='#fff',size=26){disc(x,y+5,r,deep);disc(x,y,r,col);if(t==='ok'){c.strokeStyle=fg;c.lineWidth=7;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-11,y+1);c.lineTo(x-3,y+10);c.lineTo(x+12,y-9);c.stroke()}else text(t,x,y+1,size,fg)},
  del(m){
    const M=this.M,z=m.ok&&m.an<.5?1+.06*Math.sin(m.an*TAU*2)*(1-m.an*2):1;c.save();c.translate(m.x+(m.ry>0?Math.sin(T*70)*m.ry*14:0),m.y);c.scale(m.z*z,m.z*z);c.translate(-170,-89);
    const gr=m.type==='barn'&&m.graed>0;c.fillStyle='rgba(20,5,50,.35)';rr(4,8,334,176,22);c.fill();c.fillStyle='#8492a3';rr(2,3,336,176,22);c.fill();c.fillStyle=gr&&Math.sin(T*9)>0?'#ffd9e6':'#e9eef4';rr(2,0,336,174,22);c.fill();
    for(const [a,b] of [[14,13],[14,162]])disc(a,b,4,'#a9b5c2');disc(324,16,10,'#6b7887');disc(324,15,8,m.ok?'#46d62a':m.ry>0?'#ff3b30':'#c23a3a');if(m.ok)disc(321,12,3,'#fff');
    const tjek=()=>this.rund(302,128,27,'ok','#2fbd5f','#0c6a38');
    if(m.type==='ventil'){m.v.forEach((q,i)=>{const x=52+i*88,F=SLIMVF[q.f],a=-Math.PI/2+(q.n-1)*Math.PI/2-(1-elastic(q.w===undefined?1:q.w/.5))*1.57;text(F[0],x,17,17,'#4d5a68');disc(x,86,42,F[2]);disc(x,81,42,F[1]);for(let n=0;n<4;n++)text(n+1,x+Math.cos(n*Math.PI/2-Math.PI/2)*31,81+Math.sin(n*Math.PI/2-Math.PI/2)*31,14,q.f===1?INK:'#fff');c.save();c.translate(x,81);c.rotate(a);c.fillStyle='#fff';rr(-8,-10,32,20,9);c.fill();c.restore();disc(x,81,19,'#fff');slimSym(q.s,x,81,11,'#2b1147');text('står på '+q.n,x,146,18,INK)});tjek()}
    if(m.type==='foder'){m.v.forEach((q,i)=>{const x=64+i*106;if(m.valgt===i&&!m.ok){c.fillStyle='#ffe89a';rr(x-48,4,96,106,18);c.fill()}slimMonster(x,66-(q.ok&&q.w<.5?Math.sin(q.w*TAU)*12:0),31,q,q.ok)});for(let i=0;i<4;i++){const x=50+i*80;disc(x,147,30,'#8492a3');disc(x,143,30,'#fff');slimMad(i,x,143,18)}}
    if(m.type==='blink'){const cyk=m.n*.6+.9+m.m*.6+1.9,q=(T+m.x)%cyk,A=q<m.n*.6&&q%.6<.34,qq=q-m.n*.6-.9,B=qq>=0&&qq<m.m*.6&&qq%.6<.34;[[52,A,SUN,'#6b5a14',0],[126,B,'#6fb0ff','#22406b',2]].forEach(([x,on,a,b,s])=>{if(on&&!m.ok){c.globalAlpha=.35;disc(x,82,46,a);c.globalAlpha=1}disc(x,87,33,'#4d5a68');disc(x,82,33,on&&!m.ok?a:b);slimSym(s,x,82,14,on&&!m.ok?'#fff':'rgba(255,255,255,.25)')});for(let i=0;i<4;i++)this.rund(208+i%2*76,48+(i>>1)*78,30,'ABCD'[i],'#8f6be0','#4d2f9c')}
    if(m.type==='stjerner'){c.fillStyle='#1c1140';rr(76,3,188,168,16);c.fill();for(let i=0;i<16;i++){const x=104+i%4*44,y=29+(i>>2)*39;if(m.on.includes(i))star(x,y,17+Math.sin(T*4+i)*1.5,SUN,Math.sin(T+i)*.2);else{disc(x,y,15,'#3a2a70');disc(x,y,3,'#8f7fd0')}}}
    if(m.type==='bryg'){c.fillStyle='#2b1147';rr(28,8,190,48,14);c.fill();text(m.q.n,123,33,34,'#b6f04a');for(let i=0;i<3;i++){disc(244+i*25,33,9,i<m.i||m.ok?'#46d62a':'#b8c2cd')}for(let i=0;i<5;i++){slimFlaske(i,38+i*66,110,29);text(SLIMING[i],38+i*66,155,17,INK)}}
    if(m.type==='termo'){const w=m.w!==undefined&&m.w<.3?1.1:1;c.fillStyle='#2b1147';rr(26,12,150,88,18);c.fill();c.save();c.translate(101,58);c.scale(w,w);text(m.n+'°',4,0,60,'#ff9a4a');c.restore();c.fillStyle='#fff';rr(192,12,88,88,18);c.fill();slimSym(m.q.k===undefined?0:this.symK(m),236,56,28,'#8f6be0');[-10,-1,1,10].forEach((d,i)=>this.rund(38+i*62,140,27,(d>0?'+':'−')+Math.abs(d),'#4aa8e8','#1d6596','#fff',22));tjek()}
    if(m.type==='ur'){const t=((m.t-1+m.v)%12+12)%12+1,x=86,y=88;if(m.tak){c.fillStyle='#d98200';c.beginPath();for(let i=0;i<32;i++){const r=i%2?70:80,a=i/32*TAU;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}disc(x,y,72,'#ff9a1f');disc(x,y,61,'#fffdf2');for(let i=1;i<=12;i++)text(i,x+Math.sin(i/12*TAU)*48,y-Math.cos(i/12*TAU)*48,16,INK);const a=t/12*TAU-Math.PI/2;c.lineCap='round';c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*30,y+Math.sin(a)*30);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-38);c.stroke();disc(x,y,7,'#f0402e');c.fillStyle='#fff';rr(178,14,72,72,16);c.fill();slimSym(m.s,214,50,24,'#e8447a');this.rund(186,130,25,'−','#4aa8e8','#1d6596','#fff',34);this.rund(241,130,25,'+','#4aa8e8','#1d6596','#fff',34);tjek()}
    if(m.type==='kontakt'){m.v.forEach((v,i)=>{const x=32+i*52;c.fillStyle='#4d5a68';rr(x-20,22,40,112,18);c.fill();text(v?'OP':'NED',x,v?112:44,14,'#dfe6ee');const y=v?50:106;disc(x,y+5,19,v?'#0c6a38':'#7a2a20');disc(x,y,19,v?'#46d62a':'#f0705e');text(i+1,x,152,22,INK)});tjek()}
    if(m.type==='barn'){const x=70,y=96+(gr?Math.sin(T*22)*3:Math.sin(T*2)*2);oval(x,150,52,12,'rgba(12,61,39,.2)');disc(x,y+6,46,'#5da312');disc(x,y,46,'#b6f04a');oval(x-18,y-26,12,7,'rgba(255,255,255,.7)',-.5);c.lineCap='round';c.strokeStyle=INK;c.lineWidth=5;for(const k of [-1,1]){c.beginPath();if(gr){c.moveTo(x+k*24,y-14);c.lineTo(x+k*10,y-6);c.lineTo(x+k*24,y)}else if(m.glad)c.arc(x+k*17,y-4,8,Math.PI,0);else c.arc(x+k*17,y-8,8,.2,Math.PI-.2);c.stroke()}
      if(gr){c.fillStyle='#5a0f1c';c.beginPath();c.ellipse(x,y+20,13,12+Math.sin(T*18)*3,0,0,TAU);c.fill();for(const k of [-1,1]){const q=(T*2+k*.25+1)%1;c.globalAlpha=1-q;disc(x+k*(26+q*22),y+q*26,6,'#6fb0ff');c.globalAlpha=1}disc(146,40,33,'#fff');disc(112,62,6,'#fff');slimSym(m.s,146,40,18,'#e8447a');c.strokeStyle=m.graed<10?'#f0402e':'#2fbd5f';c.lineWidth=6;c.beginPath();c.arc(146,40,33,-Math.PI/2,-Math.PI/2+TAU*m.graed/30);c.stroke()}
      else{c.beginPath();c.arc(x,y+14,8,.2,Math.PI-.2);c.stroke();if(!m.glad){const q=(T*.5)%1;c.globalAlpha=1-q;text('z',x+44+q*18,y-34-q*24,20+q*14,'#5a6b7a');c.globalAlpha=1}}
      for(let i=0;i<4;i++){const a=216+i%2*72,b=48+(i>>1)*78;disc(a,b+5,32,'#8492a3');disc(a,b,32,gr?'#fff':'#d3dae2');c.globalAlpha=gr?1:.4;slimTing(i,a,b,19);c.globalAlpha=1}}
    if(m.type==='roer'){const vej=M.roer[m.k],ind=vej[0][1],ud=vej[vej.length-1][1];c.fillStyle='#cfd8e2';rr(42,9,212,160,10);c.fill();for(let i=0;i<12;i++){const q=m.F[i],x=70+i%4*52,y=37+(i>>2)*52,vaad=(m.vis>0||m.ok)&&(m.vv||[]).some(v=>v[0]===i%4&&v[1]===i>>2);c.fillStyle='#fff';rr(x-24,y-24,48,48,8);c.fill();const an=(q.w!==undefined&&q.w<.18?-(1-q.w/.18)*Math.PI/2:0);slimRoer(x,y,48,this.sider({b:q.b,a:0}),(q.b?q.a:q.a%2)*Math.PI/2+an,vaad?'#4ab8ff':'#9fb2c2',vaad?'#1d6596':'#5b6f80')}for(const [x,y,k] of [[33,37+ind*52,1],[262,37+ud*52,1]]){c.fillStyle='#1d8fe0';c.beginPath();c.moveTo(x-9,y-12);c.lineTo(x+10,y);c.lineTo(x-9,y+12);c.fill()}c.fillStyle='#fff';rr(276,34,48,52,12);c.fill();slimSym(m.k,300,60,17,'#8f6be0');tjek()}
    if(m.ok){c.fillStyle='rgba(70,214,42,.2)';rr(2,0,336,174,22);c.fill();const k=elastic(m.an/.6);c.save();c.translate(170,87);c.rotate(-.12);c.scale(k,k);label('Klaret!',0,0,50,'#fff','#0c6a38');c.restore()}
    c.restore();
  },
  // termometerets symbol: reglernes rækkefølge i håndbogen er blandet, så symbolet er pladsen
  symK(m){return this.M.termo.indexOf(m.q)},
  skilt(y){
    const f=this.f;c.fillStyle='rgba(20,5,50,.35)';rr(24,y-30,702,72,20);c.fill();c.fillStyle='#d99a00';rr(24,y-34,702,72,20);c.fill();c.fillStyle=SUN;rr(24,y-38,702,70,20);c.fill();
    text('Serienr.',86,y-3,18,'#7a5600');c.fillStyle='#fffdf2';rr(130,y-28,122,50,10);c.fill();text(f.sn,191,y-2,33,INK);
    text(f.bat?'':'Ingen batterier',360,y-2,20,'#7a5600');for(let i=0;i<f.bat;i++){const x=300+i*44;c.fillStyle='#3a3f4c';rr(x-13,y-22,26,42,6);c.fill();c.fillStyle='#ff7a1f';c.fillRect(x-13,y-10,26,12);c.fillStyle='#3a3f4c';c.fillRect(x-5,y-27,10,6)}
    slimMrk(f.mrk,520,y-3,24);if(f.ant){c.strokeStyle='#4d5a68';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(640,y+24);c.lineTo(655,y-44);c.stroke();disc(656,y-48,9,'#f0402e');c.fillStyle='#4d5a68';rr(618,y+8,44,20,7);c.fill()}else text('Ingen antenne',640,y-2,18,'#7a5600');
  },
  ur(x,y,z){const t=Math.max(0,Math.ceil(this.tid)),nød=this.tid<30&&this.ph==='spil',p=nød?1+.07*Math.max(0,Math.sin(T*TAU)):1;c.save();c.translate(x,y);c.scale(z*p,z*p);c.fillStyle='#120830';rr(-112,-42,224,84,22);c.fill();text((t/60|0)+':'+String(t%60).padStart(2,'0'),0,3,70,nød?'#ff5a4a':'#b6f04a');c.restore()},
  draw(){
    this.bund();const ph=this.ph;
    if(ph==='bog'){
      this.drys(20);label('Slimalarm',375,130,82,'#b6f04a','#1c1140');c.fillStyle='#fffdf2';rr(40,205,670,650,36);c.fill();
      wrap('Den ene passer maskinen på iPad\'en. De andre har håndbogen på en anden enhed. Kig ikke på hinandens skærm. Snak sammen!',375,270,600,25,INK);
      const n=SLIMQR.length,s=8,x0=375-n*s/2,y0=350;c.fillStyle='#fff';rr(x0-22,y0-22,n*s+44,n*s+44,18);c.fill();c.fillStyle='#1c1140';SLIMQR.forEach((r,j)=>{const b=parseInt(r.slice(0,-5)||'0',16),l=parseInt(r.slice(-5),16);for(let i=0;i<n;i++){const k=n-1-i,on=k<20?l>>k&1:b>>(k-20)&1;if(on)c.fillRect(x0+i*s,y0+j*s,s+.4,s+.4)}});
      text('Skan koden med den anden enheds kamera, eller skriv:',375,660,23,INK);text('axelldoering.github.io/bordduel/haandbog.html',375,700,25,'#6b3fd0');wrap('Den skal bruge internet første gang. Man kan være flere om håndbogen.',375,775,560,22,'#4d5a68');
    }
    if(ph==='kort'){
      this.drys(80);c.fillStyle='#b6f04a';c.fillRect(0,-20,W,100);label('Slimalarm',375,48,52,'#fff','#1c1140');
      for(let i=0;i<20;i++){const [x,y]=this.bp(i),aab=i<this.S.n,nu=i===this.S.n-1&&!this.S.s[i],j=nu?Math.abs(Math.sin(T*3))*7:0;c.fillStyle='rgba(15,5,45,.4)';rr(x-62,y-58,124,146,24);c.fill();c.fillStyle=aab?(nu?'#7a5fd0':'#6147b5'):'#43308a';rr(x-62,y-66,124,146,24);c.fill();if(nu){c.strokeStyle='#b6f04a';c.lineWidth=5;c.stroke()}
        if(aab)this.figur(x,y-10-j,.44,i,0,this.S.s[i]?1:0);else{c.strokeStyle='#8a78cc';c.lineWidth=7;c.beginPath();c.arc(x,y-20,14,Math.PI,0);c.stroke();c.fillStyle='#8a78cc';rr(x-22,y-20,44,34,8);c.fill()}
        text(i+1,x-44,y-46,20,aab?'#fff':'#8a78cc');if(aab)for(let k=0;k<3;k++)star(x-28+k*28,y+52,12,k<(this.S.s[i]|0)?SUN:'rgba(255,255,255,.2)')}
      text(this.ro?'Rolig giver jer 60 % mere tid':'Er det svært? Slå Rolig til, så får I mere tid',375,890,22,'#d5c8ff');
    }
    if(ph==='start'){
      const L=SLIMBANE[this.b];this.drys(20);label(L[0],375,150,L[0].length>14?56:66,'#fff','#1c1140');this.figur(375,330,1.35,this.b,.2);
      const t=Math.round(L[1]*(this.ro?1.6:1));text(`${L[4]} dele · ${t/60|0}:${String(t%60).padStart(2,'0')} · ${L[2]} fejl, og den sprænger`,375,490,26,'#e6dcff');
      if(L[3].length)text('Nyt: '+L[3].map(k=>SLIMDEL[k]).join(' og '),375,535,28,'#b6f04a');else if(L[5]&&this.b===10)text('Nyt: Slimklatter! Gnub dem væk med fingeren',375,535,28,'#b6f04a');
      c.fillStyle='#fffdf2';rr(175,580,400,230,36);c.fill();text('Stil håndbogen på nr.',375,625,28,INK);const z=1+Math.sin(T*4)*.03;c.save();c.translate(375,718);c.scale(z,z);label(this.nr,0,0,130,SUN,'#6b3fd0');c.restore();
    }
    if(ph==='tael'){this.figur(375,420,1.7,this.b,.5);const n=Math.max(1,Math.ceil(this.cd/.7)),z=elastic(1-(this.cd/.7-(n-1)));c.save();c.translate(375,730);c.scale(z,z);label(n,0,0,190,SUN,'#1c1140');c.restore()}
    if(ph==='spil'||ph==='pause'||ph==='sejr'&&this.t<1||ph==='bum'&&this.t<.5){
      const uro=clamp(1-this.tid/this.max,0,1),[A,B]=SLIMFARVE[this.b%5],top=this.top;
      // maskinens krop og slimtank, der fyldes, mens tiden går
      c.fillStyle='rgba(15,5,45,.4)';rr(10,top-22,730,1040-top,40);c.fill();c.fillStyle=B;rr(10,top-30,730,1060-top,40);c.fill();c.fillStyle=A;rr(10,top-40,730,1060-top,40);c.fill();
      const hi=top-40-100;if(hi>120){const y=112,h=hi-26;c.fillStyle=B;rr(300,y-10,410,h+50,34);c.fill();c.fillStyle='#d8f3ff';rr(312,y,386,h+20,26);c.fill();c.save();rr(312,y,386,h+20,26);c.clip();const s=y+h+20-(h+10)*uro;c.fillStyle='#7ed321';c.beginPath();c.moveTo(300,1000);for(let x=300;x<=710;x+=14)c.lineTo(x,s+Math.sin(x*.03+T*3)*6);c.lineTo(710,1000);c.fill();for(let i=0;i<7;i++){const q=(T*(.25+uro*.5)+i*.37)%1;disc(330+i*56,lerp(y+h+20,s,q),5+i%3*3,'#b6f04a')}c.fillStyle='rgba(255,255,255,.5)';rr(330,y+14,14,h-14,7);c.fill();c.restore();this.figur(155,y+h*.62,Math.min(1.2,h/190),this.b,uro)}
      this.ur(375,48,.98);for(let i=0;i<this.liv;i++){const x=530+i*42,v=i<this.liv-this.fejl;slimSym(1,x,52,16,'#120830');slimSym(1,x,47,16,v?'#ff5a7a':'rgba(255,255,255,.18)')}text('Nr. '+this.nr,692,49,25,'#fff');
      if(ph!=='pause')for(const m of this.D)this.del(m);this.skilt(948);
      for(const q of this.klat)if(q.a>0){const k=elastic((T-q.t)/.5);c.save();c.globalAlpha=Math.min(1,q.a*1.6);c.translate(q.x,q.y);c.scale(k,k);for(const [d,col] of [[8,'#5da312'],[0,'#9be034']]){c.fillStyle=col;c.beginPath();for(let i=0;i<=20;i++){const a=i/20*TAU,r=q.r*(1+.13*Math.sin(a*5+q.f)+.03*Math.sin(T*3+a*3));c.lineTo(Math.cos(a)*r,Math.sin(a)*r+d)}c.fill()}oval(-q.r*.35,-q.r*.45,q.r*.25,q.r*.12,'rgba(255,255,255,.6)',-.5);text('Gnub mig væk!',0,6,22,'#2f5a08');c.restore()}
      if(this.tid<30&&ph==='spil'){c.globalAlpha=.14+.12*Math.sin(T*TAU);c.strokeStyle='#ff3b30';c.lineWidth=36;c.strokeRect(0,0,W,H);c.globalAlpha=1}
    }
    if(ph==='pause'){c.fillStyle='rgba(28,17,64,.93)';c.fillRect(0,0,W,H);label('Pause',375,330,100,'#fff','#120830');text('Maskinen er skjult, og uret står stille',375,440,26,'#d5c8ff');text('Håndbog nr. '+this.nr,375,490,30,'#b6f04a')}
    if(ph==='sejr'&&this.t>=1){
      if(this.t%.4<.02)fx.confetti(rnd(100,650),1000,10,-Math.PI/2,1100);c.save();c.translate(375,0);rays(0,340,900,'#b6f04a',.18,16,.4);c.restore();label('Slimet er stoppet!',375,110,68,'#fff','#1c1140');this.figur(375,350-Math.abs(Math.sin(T*5))*22,1.6,this.b,0,1);
      for(let i=0;i<3;i++){const k=elastic((this.t-1.2-i*.28)/.6),on=i<this.stj;star(255+i*120,565+6,54*(on?k:1),on?'#b87e00':'rgba(0,0,0,.25)');star(255+i*120,565,54*(on?k:1),on?SUN:'rgba(255,255,255,.18)')}
      text(`Tid tilbage: ${Math.ceil(this.tid)/60|0}:${String(Math.ceil(this.tid)%60).padStart(2,'0')}   Fejl: ${this.fejl}`,375,670,30,'#e6dcff');if(this.b===19)text('I har klaret alle 20 maskiner. Sejt!',375,715,28,'#b6f04a');
    }
    if(ph==='bum'){
      for(const [d,col] of [[14,'#5da312'],[0,'#8fdc2a']])for(const q of this.plet){const k=clamp((this.t-q.d)/.35,0,1),r=q.r*outBack(k);disc(q.x,q.y+d+Math.min(this.t,4)*q.v,r,col)}
      if(this.t>.5){c.globalAlpha=clamp((this.t-.5)*3,0,1);c.fillStyle='#8fdc2a';c.fillRect(0,0,W,H);for(let i=0;i<9;i++){const y=(T*26+i*131)%1160-80;oval(40+i*88%720,y,30+i%3*16,44+i%4*12,'#a6ec45')}c.globalAlpha=1;
        const k=elastic((this.t-.6)/.8);c.save();c.translate(375,190);c.scale(k,k);c.rotate(-.05);label('SPLAT!',0,0,150,'#fff','#2f5a08');c.restore();blob(270,430+Math.sin(T*3)*6,74,0,{rot:0,mood:'svimmel'});blob(480,430+Math.cos(T*3)*6,74,1,{rot:0,mood:'svimmel'});for(const x of [270,480]){oval(x,372,56,18,'#b6f04a');oval(x-34,392,11,24,'#b6f04a');oval(x+30,396,9,28,'#b6f04a')}
        label(this.hvorfor,375,570,46,'#fff','#2f5a08');if(this.hvad&&this.fejl>=this.liv)text(this.hvad,375,625,26,'#24480a');wrap('I manglede: '+this.mangler.join(', '),375,690,640,25,'#24480a')}
    }
    for(const b of this.knapper()){const ned=Object.values(this.fing).some(f=>f.k&&f.k.a===b.a),st=/go|kort$|videre|igen|naeste/.test(b.a)&&b.h>76;knap(b,st?SUN:'#fff',st?'#b87e00':'rgba(20,5,50,.45)',INK,ned,b.h>90?44:b.h>76?33:25)}
  },
  scene(){this.figur(0,8,.92,0,.75);for(let i=0;i<5;i++){const q=(T*.7+i*.21)%1;c.globalAlpha=1-q;disc(-90+i*45,-60+q*130*(i%2?1:.7),9-q*4,'#b6f04a');c.globalAlpha=1}text('0:'+String(9-(T|0)%10).padStart(2,'0'),108,-62,34,'#ff5a4a')}
};
