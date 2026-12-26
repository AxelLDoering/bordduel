// ---------- Meyer ----------
// Meldinger fra lavest til højest. Meyer er 21, lille meyer er 31, og par slår alt andet.
const DRMEY=[32,41,42,43,51,52,53,54,61,62,63,64,65,11,22,33,44,55,66,31,21];
const drMeyNavn=k=>k===20?'Meyer':k===19?'Lille meyer':k>12?'Par '+(DRMEY[k]/11):''+DRMEY[k];
const meyer=drSpil({name:'Meyer',farve:['#17794a','#07331f'],tile:['#17794a','#07331f','#fff'],
  regler:'Ryst bægeret, kig i smug, og meld mindst lige så højt som den forrige. Du må gerne lyve! Den næste tror på dig eller løfter bægeret. Taberen tager 1 tår. Meyer (21) er højest, så 31, så par. Går det om Meyer, koster det 3 tår.',
  ny(){this.krav=-1;this.fase='ryst';this.ft=0;this.slag=[2,1];this.set=false;this.kig=0;this.blind=false},
  sTid(dt){this.ft+=dt;if(this.fase==='ryster'&&this.ft>.9){this.fase='kig';this.set=false;this.ft=0;beep(200,.1,'triangle',.25,120)}
    this.kig+=((this.hold?1:0)-this.kig)*(1-Math.exp(-14*dt));if(this.kig>.6)this.set=true;
    if(this.fase==='loeft'&&this.ft>1.5){const a=this.rang(),lyver=a<this.krav,m=this.krav===20||a===20&&!lyver,n=m?3:1,fra=(this.tur+dr.p.length-1)%dr.p.length,tab=lyver?fra:this.tur;this.dom({t:lyver?'Afsløret!':'Det passede!',u:`Der lå ${drMeyNavn(a)}, og meldingen var ${this.sagt()}.`,hvem:[tab],n,f:()=>{this.tur=tab;this.ny()}})}},
  rang(){const [a,b]=this.slag;return DRMEY.indexOf(Math.max(a,b)===2&&a!==b||Math.max(a,b)===3&&Math.min(a,b)===1?Math.max(a,b)*10+1:a===b?a*11:Math.max(a,b)*10+Math.min(a,b))},
  sagt(){return (this.blind?'mindst ':'')+drMeyNavn(this.krav)},
  ryst(){this.slag=[1+Math.random()*6|0,1+Math.random()*6|0];this.fase='ryster';this.ft=0;this.blind=false;for(let i=0;i<9;i++)beep(300+Math.random()*500,.04,'triangle',.2,200,i*.09)},
  meld(k,blind){this.krav=k;this.blind=!!blind;this.fase='send';this.naeste();this.hold=null},
  sKnap(B,st){
    if(this.fase==='ryst')B('ryst','Ryst bægeret',375,810,340,88,()=>this.ryst(),st);
    if(this.fase==='kig'){B('meld',this.set?'Meld':'Kig først',this.krav>=0&&!this.set?210:375,810,290,84,()=>{if(this.set){this.fase='meld';this.hold=null}},{...st,off:!this.set});if(this.krav>=0&&!this.set)B('blind','Send blindt: mindst det',545,810,310,84,()=>this.meld(this.krav,true),{fs:23})}
    if(this.fase==='meld')DRMEY.forEach((v,k)=>{const x=k<13?95+k%7*93.3:k<19?142+(k-13)*93.3:k===19?230:520,y=k<13?330+(k/7|0)*96:k<19?530:640,w=k<19?84:270;B('m'+k,k<19?''+(k<13?v:v):drMeyNavn(k),x,y,w,80,()=>this.meld(k),{off:k<this.krav,fs:30,...(k>18?st:{}),f:()=>{if(k>=this.krav)this.meld(k)}})});
    if(this.fase==='send')B('har','Jeg har iPad\'en',375,810,360,88,()=>{this.fase='valg'},st);
    if(this.fase==='valg'){B('tro',this.krav===20?'Tror på det: 2 '+(dr.alk?'tår':'point'):'Jeg tror på det',210,810,300,88,()=>{if(this.krav===20)this.dom({t:'Klogt valg',u:'Du slap for at løfte på en Meyer.',hvem:[this.tur],n:2,f:()=>this.ny()});else{this.fase='ryst'}},{fs:26});B('loeft','Løft!',545,810,290,88,()=>{this.fase='loeft';this.ft=0;for(let i=0;i<5;i++)beep(300+i*90,.1,'triangle',.18,400+i*90,i*.2)},st)}
  },
  sDown(p){if(this.fase==='kig'&&Math.hypot(p.x-375,p.y-520)<190)this.hold=p.id},sUp(p){if(this.hold===p.id)this.hold=null},
  baeger(x,y,a,lift){c.save();c.translate(x,y-lift);c.rotate(a);if(lift<4)oval(8,118,130,30,'rgba(0,20,10,.35)');c.fillStyle='#5a2d0c';c.beginPath();c.moveTo(-86,-120);c.lineTo(86,-120);c.lineTo(122,110);c.quadraticCurveTo(0,146,-122,110);c.fill();c.fillStyle='#8a4a18';c.beginPath();c.moveTo(-86,-124);c.lineTo(86,-124);c.lineTo(116,96);c.quadraticCurveTo(0,130,-116,96);c.fill();c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.moveTo(-66,-116);c.lineTo(-34,-116);c.lineTo(-50,100);c.lineTo(-92,92);c.fill();oval(0,-124,86,20,'#a5602a');oval(0,-124,70,14,'#6b3710');star(0,0,40,SUN);c.restore()},
  sDraw(){
    this.turTekst(140,{ryst:'har bægeret',ryster:'ryster',kig:'har bægeret',meld:'melder',send:'skal have iPad\'en',valg:'bestemmer',loeft:'løfter'}[this.fase]);
    if(this.krav>=0&&this.fase!=='meld'){c.fillStyle='rgba(0,0,0,.28)';rr(125,190,500,92,30);c.fill();text(this.fase==='valg'||this.fase==='loeft'||this.fase==='send'?'Der er meldt':'Du skal melde mindst',375,214,22,'#cfeedd');text(this.sagt(),375,253,44,SUN)}
    if(this.fase==='meld'){text('Hvad vil du påstå, at du har?',375,262,28,'#fff');}
    else{oval(375,645,230,60,'rgba(0,0,0,.18)');const vis=this.fase==='kig'?this.kig:this.fase==='loeft'?smooth(this.ft/.6):0;
      if(vis>.02){const v=this.fase==='kig'?-18:0;stor.terning(315,620+v,42,this.slag[0],-.12);stor.terning(438,626+v,42,this.slag[1],.16)}
      const r=this.fase==='ryster'?Math.sin(this.ft*46)*.22*(1-this.ft):0;this.baeger(375+r*140,520,r+(this.fase==='kig'?-this.kig*.38:0),vis*(this.fase==='loeft'?260:120));
      if(this.fase==='kig')text(this.kig>.5?'Pas på, at ingen ser det!':'Hold fingeren på bægeret for at kigge',375,732,25,'#fff');if(this.fase==='send')text('Læg skærmen nedad, og send den videre',375,732,25,'#fff')}
    this.raekke();
  },
  scene(){this.baeger(-40,10,Math.sin(T*9)*.12*Math.max(0,Math.sin(T*1.4)),0);c.save();c.scale(1,1);stor.terning(92,40,26,2,.2);stor.terning(74,-26,26,1,-.2);c.restore()}
});
{const s=meyer.scene;meyer.scene=function(){c.save();c.scale(.62,.62);s.call(this);c.restore()}}

// ---------- Kongens krus ----------
const DRKONGE=[null,
  ['Skål!','Alle skåler og drikker sammen.','alle',1],['Til dig!','Vælg en, der skal drikke.','anden',2],['Til mig!','Den, der trak kortet, drikker.','selv',2],['Gulvet er lava','Alle rører gulvet nu! Hvem var sidst?','sidst',2],['Venstre','Personen til venstre for dig drikker.','venstre',1],
  ['Makker','Vælg en makker. Når den ene drikker, drikker den anden med.','makker',0],['Mod himlen','Alle peger opad nu! Hvem var sidst?','sidst',2],['Ny regel','Find på en regel. Den gælder resten af spillet. Bryder nogen den, koster det 1 tår.','regel',0],['Rim','Sig et ord. Gå rundt og rim på det. Hvem gik i stå?','sidst',2],['Kategori','Vælg en kategori, og gå rundt. Hvem gik i stå?','sidst',2],
  ['Knægtens stilhed','Den første, der siger noget, taber. Hvem var det?','sidst',2],['Spørgedronning','Stil spørgsmål til de andre på skift. Hvem kom til at svare?','sidst',2],['Konge','','konge',0]];
const kongen=drSpil({name:'Kongens krus',farve:['#8c1c3f','#3d0719'],tile:['#8c1c3f','#3d0719','#ffd21f'],
  regler:'Træk et kort fra kredsen på skift. Hvert kort har sin egen regel: Es er skål, 2 er til en anden, 6 giver en makker, og 8 er en ny regel. De fire konger fylder kruset. Den, der trækker den sidste konge, tager 4 tår, og så er spillet slut.',
  ny(){this.b=drBunke().map((k,i)=>({...k,i,vaek:0}));this.konger=0;this.k=null;this.mak=[];this.reg=0},
  med(L){const S=new Set(L);for(let k=0;k<this.mak.length*2;k++)for(const [a,b] of this.mak){if(S.has(a))S.add(b);if(S.has(b))S.add(a)}return[...S].sort((a,b)=>a-b)},
  plads(i){const a=i/52*TAU-Math.PI/2+T*.015;return[375+Math.cos(a)*268,500+Math.sin(a)*268,a+Math.PI/2]},
  sDown(p){if(this.k)return;let m=null,d=62;for(const k of this.b)if(!k.vaek){const [x,y]=this.plads(k.i),q=Math.hypot(p.x-x,p.y-y);if(q<d){d=q;m=k}}if(m)this.traek(m)},
  traek(m){const [x,y,a]=this.plads(m.i);m.vaek=1;this.k=m;this.kt=0;this.fra=[x,y,a];beep(300,.15,'triangle',.2,600)},
  sTid(dt){if(this.k){this.kt+=dt;if(this.kt>1.5){const k=this.k;this.k=null;this.regel(k)}}},
  regel(k){
    const [t,u,type,n]=DRKONGE[k.v],me=this.tur,N=dr.p.length,vid=()=>{this.naeste()},giv=(L,n,o={})=>{L=this.med(L);this.dom({t,u:dr.tx(o.u||''),hvem:L,n,f:vid})};
    if(type==='alle')this.dom({t,u,hvem:dr.p.map((_,i)=>i),n,f:vid});
    if(type==='selv')giv([me],n,{u});if(type==='venstre')giv([(me+1)%N],n,{u});
    if(type==='anden')this.vaelg({t,u,n,f:L=>giv(L,n)});
    if(type==='sidst')this.vaelg({t,u,n,ingen:'Ingen',f:L=>L.length?giv(L,n):vid()});
    if(type==='makker')this.vaelg({t,u,ingen:'Ingen makker',f:L=>{if(L.length&&L[0]!==me){this.mak=this.mak.filter(q=>q[0]!==me);this.mak.push([me,L[0]])}vid()}});
    if(type==='regel'){this.reg++;this.dom({t,u:dr.tx(u),hvem:[me],n:0,godt:1,f:vid})}
    if(type==='konge'){this.konger++;fx.shake=10;if(this.konger<4)this.dom({t:'Konge nr. '+this.konger,u:['Kruset er en fjerdedel fuldt. Bestem en sjov måde, alle skal sige skål på.','Kruset er halvt fuldt. Alle siger din titel, når de taler til dig.','Kun én konge tilbage! Den, der trækker den, tager 4 tår.'][this.konger-1].replace('tår',dr.alk?'tår':'point'),hvem:[me],n:0,godt:1,f:vid});else this.dom({t:'Den sidste konge!',u:'Kruset er fuldt, og du skåler med alle.',hvem:[me],n:4,f:()=>this.til('slut')})}
  },
  sDraw(){
    this.turTekst(135,'trækker et kort');for(const k of this.b)if(!k.vaek){const [x,y,a]=this.plads(k.i);drKort(x,y,96,k,false,a)}
    const z=1+(this.konger?Math.sin(T*3)*.02:0);c.save();c.translate(370,505);c.scale(z,z);oval(8,88,96,20,'rgba(0,0,0,.25)');c.strokeStyle='#d99a00';c.lineWidth=18;c.beginPath();c.arc(84,6,38,-1.2,1.3);c.stroke();c.fillStyle='#b87e00';rr(-84,-88,168,180,24);c.fill();c.fillStyle='#fff3cf';rr(-70,-76,140,156,16);c.fill();c.save();rr(-70,-76,140,156,16);c.clip();const h=156*this.konger/4;c.fillStyle='#ff9a1f';c.beginPath();c.moveTo(-80,90);for(let x=-80;x<=80;x+=10)c.lineTo(x,80-h+Math.sin(x*.06+T*3)*4);c.lineTo(80,90);c.fill();c.restore();label(this.konger+'/4',0,4,46,SUN,'#8c1c3f');c.restore();
    if(this.mak.length)text('Makkere: '+this.mak.map(q=>dr.liste(q)).join(' · '),375,838,21,'#ffd6e2');this.raekke();
    if(this.k){const q=smooth(this.kt/.5),f=clamp((this.kt-.35)/.35,0,1);c.fillStyle='rgba(20,0,10,'+.6*q+')';c.fillRect(0,0,W,H);drKort(lerp(this.fra[0],375,q),lerp(this.fra[1],480,q),lerp(96,420,q),this.k,f>.5,lerp(this.fra[2],0,q),Math.cos(f*Math.PI));if(f===1)label(DRKONGE[this.k.v][0],375,770,56,SUN,'#3d0719')}
  },
  scene(){for(const [a,k] of [[-.35,{v:12,s:1}],[0,{v:13,s:0}],[.35,{v:11,s:2}]]){c.save();c.rotate(a);drKort(0,-6-(k.v===13?Math.abs(Math.sin(T*2.5))*9:0),124,k);c.restore()}}
});

// ---------- Den tikkende ananas ----------
function drAnanas(x,y,r,uro=0){c.save();c.translate(x+(RM?0:Math.sin(T*50)*uro*r*.06),y);const z=1+Math.sin(T*(4+uro*16))*.03*(1+uro);c.scale(z,z);oval(r*.1,r*1.12,r*.9,r*.2,'rgba(0,0,0,.25)');for(const [a,l] of [[-.9,.8],[-.45,1.05],[0,1.2],[.45,1.05],[.9,.8]]){c.fillStyle=a%.9?'#2fbd5f':'#1c8a42';c.save();c.translate(0,-r*.85);c.rotate(a);c.beginPath();c.moveTo(-r*.17,0);c.quadraticCurveTo(-r*.16,-r*l*.6,0,-r*l);c.quadraticCurveTo(r*.16,-r*l*.6,r*.17,0);c.fill();c.restore()}
  oval(0,r*.12,r*.86,r*1.04,'#b36b00');oval(0,0,r*.86,r*1.04,'#ffb31f');c.save();c.beginPath();c.ellipse(0,0,r*.86,r*1.04,0,0,TAU);c.clip();c.strokeStyle='#e08a00';c.lineWidth=r*.05;c.beginPath();for(let i=-6;i<7;i++){c.moveTo(i*r*.34-r,-r*1.1);c.lineTo(i*r*.34+r,r*1.1);c.moveTo(i*r*.34+r,-r*1.1);c.lineTo(i*r*.34-r,r*1.1)}c.stroke();c.restore();oval(-r*.35,-r*.6,r*.2,r*.12,'rgba(255,255,255,.6)',-.6);
  for(const k of [-1,1]){disc(k*r*.3,-r*.1,r*(.19+uro*.05),'#fff');disc(k*r*.3+Math.sin(T*3)*r*.04,-r*.08,r*.09,INK)}c.strokeStyle='#5a2d00';c.lineWidth=r*.08;c.lineCap='round';c.beginPath();if(uro>.5){for(let i=0;i<7;i++)c.lineTo(-r*.27+i*r*.09,r*.34+(i%2?r*.06:-r*.06))}else c.arc(0,r*.2,r*.22,.3,Math.PI-.3);c.stroke();c.strokeStyle='#5a4632';c.lineWidth=r*.07;c.beginPath();c.moveTo(r*.1,-r*1.7);c.quadraticCurveTo(r*.5,-r*2.1,r*.62,-r*1.75);c.stroke();star(r*.62,-r*1.72,r*(.16+.07*Math.sin(T*23)),'#ff5a2a',T*7);c.restore()}
const ananas=drSpil({name:'Ananasbomben',farve:['#ff8a1f','#a3330a'],tile:['#ff8a1f','#b34c0c','#fff'],
  regler:'I får en kategori. Sig noget, der passer, tryk på skærmen, og send ananassen videre. Man må ikke gentage et ord. Den, der sidder med ananassen, når den springer, tager 2 tår.',
  ny(){this.kat=this.pose();this.fase='klar'},pose(){if(!this.ps||!this.ps.length)this.ps=shuffle(DRTXT.kat.slice());return this.ps.pop()},
  sKnap(B,st){if(this.fase==='klar'){B('start','Tænd lunten!',375,830,340,88,()=>{this.fase='tik';this.lunte=this.max=rnd(14,38);this.tk=0},st);B('ny','Ny kategori',375,925,240,56,()=>{this.kat=this.pose()},{fs:24})}},
  sTid(dt){if(this.fase!=='tik')return;this.lunte-=dt;this.tk-=dt;if(this.tk<=0){this.tk=clamp(this.lunte/this.max*.9,.16,.9);beep(820,.05,'square',.12,500)}if(this.lunte<=0){fx.shake=30;fx.burst(375,480,70,['#ffb31f','#ff5a2a','#fff','#2fbd5f'],1000,20,500);beep(140,1,'sawtooth',.25,35);this.fase='klar';const i=this.tur;this.kat=this.pose();this.dom({t:'BUM!',u:'Ananassen sprang i dine hænder.',hvem:[i],n:2})}},
  sDown(){if(this.fase==='tik'){this.naeste();this.tik(500+this.tur*70);this.hp=T}},
  sDraw(){const uro=this.fase==='tik'?1-this.lunte/this.max:0;this.turTekst(135,this.fase==='tik'?'har ananassen!':'begynder');c.fillStyle='#fffdf2';rr(65,185,620,100,34);c.fill();stor.passer(this.kat,375,237,580,46,'#a3330a');drAnanas(375,570+(this.hp?-Math.max(0,1-(T-this.hp)*5)*30:0),this.fase==='tik'?125:112,Math.min(1,uro*1.1));if(this.fase==='tik'){text('Sig et ord, og tryk for at sende den videre',375,790,27,'#fff');this.raekke()}},
  scene(){drAnanas(0,30,54,.5+.5*Math.sin(T*1.5))}
});

// ---------- Jeg har aldrig ----------
const drPose=n=>function(){if(!this.ps||!this.ps.length)this.ps=shuffle(DRTXT[n].slice());return this.ps.pop()};
function drSeddel(t,o,y=440,h=330,z=38){const k=elastic(o/.6);c.save();c.translate(375,y);c.rotate(-.02+(1-k)*.2);c.scale(k,k);c.fillStyle='rgba(0,0,0,.25)';rr(-315,-h/2+12,630,h,38);c.fill();c.fillStyle='#fffdf2';rr(-315,-h/2,630,h,38);c.fill();wrap(t,0,0,540,z,INK);c.restore()}
const aldrig=drSpil({name:'Jeg har aldrig',farve:['#2b6fd6','#12275e'],tile:['#2b6fd6','#163a86','#fff'],
  regler:'Læs sætningen højt. Alle, der HAR gjort det, tager 1 tår. Man bestemmer selv, om man vil fortælle historien bagefter.',pose:drPose('aldrig'),
  ny(){this.tx=this.pose();this.st=0},sTid(dt){this.st+=dt},vid(){this.naeste();this.ny()},
  sKnap(B,st){B('hv','Hvem har gjort det?',375,740,400,90,()=>this.vaelg({t:'Hvem har gjort det?',u:'Tryk på alle, der har.',n:1,multi:true,ingen:'Ingen har',f:L=>L.length?this.dom({t:L.length===dr.p.length?'Alle sammen!':L.length===1?'Kun én!':'Afsløret!',u:L.length===1?'Nu vil vi høre historien.':'',hvem:L,n:1,f:()=>this.vid()}):this.dom({t:'Artige folk',u:'Ingen har gjort det. Så slipper alle.',godt:1,f:()=>this.vid()})}),{...st,fs:33});B('ny','Spring over',375,840,220,56,()=>this.vid(),{fs:24})},
  sDraw(){this.turTekst(135,'læser op');label('Jeg har aldrig …',375,235,48,SUN,'#12275e');drSeddel(dr.tx(this.tx),this.st);this.raekke()},
  scene(){drFig(0,-62,14,42,{mood:'bange'});drFig(6,58,14,42,{mood:'jubel'});c.fillStyle='#fff';rr(-30,-80,76,46,18);c.fill();text('?!',8,-56,32,'#2b6fd6')}
});

// ---------- Peg på ----------
const pegpaa=drSpil({name:'Peg på',farve:['#12a08f','#04413a'],tile:['#12a08f','#07594f','#fff'],
  regler:'Læs spørgsmålet højt. Når der er talt ned, peger alle på den, der passer bedst. Den, flest peger på, tager 2 tår. Står det lige, drikker alle, der fik flest.',pose:drPose('hvem'),
  ny(){this.tx=this.pose();this.st=0;this.ned=0},vid(){this.naeste();this.ny()},
  sTid(dt){this.st+=dt;if(this.ned>0){const a=Math.ceil(this.ned/.8);this.ned-=dt;const b=Math.ceil(this.ned/.8);if(a!==b)beep(b>0?440:880,.15,'triangle',.22);if(this.ned<=0){this.ned=-1;fx.pop('PEG!',null,170,1.4)}}else if(this.ned<0){this.ned-=dt;if(this.ned<-2.4){this.ned=0;this.vaelg({t:'Hvem fik flest?',u:'Tryk på den, flest pegede på.',n:2,multi:true,ingen:'Ingen',f:L=>L.length?this.dom({t:'Folket har talt',hvem:L,n:2,f:()=>this.vid()}):this.vid()})}}},
  sKnap(B,st){if(!this.ned){B('go','Tæl ned!',375,740,320,90,()=>{this.ned=2.4;beep(440,.15,'triangle',.22)},st);B('ny','Spring over',375,840,220,56,()=>this.vid(),{fs:24})}},
  sDraw(){this.turTekst(135,'læser op');label('Hvem …',375,235,54,SUN,'#04413a');drSeddel(this.tx+'?',this.st);if(this.ned>0){const n=Math.ceil(this.ned/.8),z=elastic(1-(this.ned/.8-(n-1)));c.save();c.translate(375,740);c.scale(z,z);label(n,0,0,150,SUN,'#04413a');c.restore()}this.raekke()},
  scene(){drFig(5,0,24,44,{mood:'bange'});for(const [x,y,a] of [[-108,-30,.45],[108,-30,Math.PI-.45],[0,-84,Math.PI/2]]){c.save();c.translate(x+Math.cos(a)*Math.sin(T*6)*7,y+Math.sin(a)*Math.sin(T*6)*7);c.rotate(a);c.fillStyle='#ffd9b0';rr(-24,-15,34,32,12);c.fill();rr(2,-13,34,13,6);c.fill();c.restore()}}
});

// ---------- Sandhed eller mission ----------
const sandhed=drSpil({name:'Sandhedsprøven',farve:['#c2307a','#4a0b2e'],tile:['#c2307a','#6d1040','#fff'],
  regler:'Når det er din tur, vælger du sandhed eller mission. Vil du ikke svare eller udføre den, tager du 2 tår. Klarer du den, giver du 1 tår til en anden.',
  ny(){this.val=null;this.st=0;this.hr=this.hr||{}},vid(){this.naeste();this.ny()},sTid(dt){this.st+=dt},
  tag(k){if(!this.hr[k]||!this.hr[k].length)this.hr[k]=shuffle(DRTXT[k].slice());this.val=k;this.tx=this.hr[k].pop();this.st=0;beep(500,.2,'triangle',.2,900)},
  sKnap(B,st){if(!this.val){B('s','Sandhed',200,560,290,250,()=>this.tag('sandhed'),{col:'#6fb0ff',deep:'#1d4f9c',fs:44});B('m','Mission',550,560,290,250,()=>this.tag('mission'),{col:'#ffb31f',deep:'#b36b00',fs:44});B('t','Overrask mig',375,770,300,72,()=>this.tag(Math.random()<.5?'sandhed':'mission'),{fs:28})}
    else{B('ja','Klaret!',545,760,280,88,()=>this.vaelg({t:'Flot klaret!',u:'Hvem skal drikke for dig?',n:1,f:L=>this.dom({t:'Værsgo!',hvem:L,n:1,f:()=>this.vid()})}),st);B('nej','Springer over',205,760,300,88,()=>this.dom({t:'Kylling!',u:'Det er helt i orden at sige nej.',hvem:[this.tur],n:2,f:()=>this.vid()}),{fs:30})}},
  sDraw(){this.turTekst(160,this.val?'':'vælger');if(this.val){label(this.val==='sandhed'?'Sandhed':'Mission',375,245,52,SUN,'#4a0b2e');drSeddel(dr.tx(this.tx),this.st,480,340)}else drFig(dr.p[this.tur].f,375,320-Math.abs(Math.sin(T*3))*12,72,{mood:'bange'});this.raekke()},
  scene(){c.save();c.rotate(-.12);c.fillStyle='#1d4f9c';rr(-116,-54,104,120,20);c.fill();c.fillStyle='#6fb0ff';rr(-116,-62,104,120,20);c.fill();text('?',-64,2,80,'#fff');c.restore();c.save();c.rotate(.12+Math.sin(T*4)*.04);c.fillStyle='#b36b00';rr(12,-54,104,120,20);c.fill();c.fillStyle='#ffb31f';rr(12,-62,104,120,20);c.fill();text('!',64,2,80,'#fff');c.restore()}
});
