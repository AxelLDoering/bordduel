// ---------- styring ----------
// fanerne i menuen. Et nyt spil tilføjes her og i index.html og sw.js
const FANER=[
  ['Fart',[hockey,tron,react,tank,tov,quiz,rumd,sumo,bordfod,racer]],
  ['Kugler',[billard,golf,krokket,kegle,art,slot]],
  ['Taktik',[fire,dots,othello,tafl,mm,skib,tkrig,myre,robot,skak,dam,backg,oe,handel,kamp]],
  ['Hygge',[stiger,vend,tegn,bygger,byer,ordd]],
  ['Sammen',[bold,flugt,koek,station,dyb,slim]],
  ['Alene',[mj,kb]],
  ['Drukspil',[meyer,kongen,ananas,aldrig,pegpaa,sandhed,hjulet,heste,roedsort,finger,sidst,krusglid]]
];
const GAMES=FANER.flatMap(f=>f[1]);
let G=null,state='menu',score=[0,0],ready=[false,false],winner=-1,overIn=0,last=0,K=1,box={s:1,ox:0,oy:0,rot:false},quality=2;
function point(s){score[s]++;if(G.goal&&score[s]>=G.goal)finish(s)}
// 0 og 1: spilleren vandt, 2: uafgjort, 3: fælles spil slut
function finish(s){if(winner>=0)return;winner=s;overIn=1.7}
function layout(){
  // Spillet er altid 3:4. Pauseknappen får en stribe, hvor der er mest plads: ved siden af (iPad) eller for enden (telefon)
  const solo=G&&G.solo,iw=innerWidth,ih=innerHeight,rot=iw>ih&&!solo,A=rot?ih:iw,B=rot?iw:ih; // A går på tværs, B på langs
  const s1=Math.min((A-46)/W,B/H),s2=Math.min(A/W,(B-100)/H),ende=!solo&&s2>s1,s=solo?Math.min(A/W,B/H):ende?s2:s1;
  const a0=ende||solo?(A-W*s)/2:(A-46-W*s)/2,b0=(B-H*s)/2,bred=W*s,lang=H*s;
  box=rot?{s,rot,ox:b0,oy:a0}:{s,rot,ox:a0,oy:b0};
  const st=$('stage'),pa=$('pause');st.style.transform=rot?`translate(${b0+lang}px,${a0}px) rotate(90deg) scale(${s})`:`translate(${a0}px,${b0}px) scale(${s})`;
  // plads uden for banen, målt i spillets egne enheder; klar- og pauseskærmen bruger den på langs
  st.style.setProperty('--ex',Math.max(0,b0-30)/s+'px');st.className=s<.72?'lille':'';
  const pa1=ende?A/2:a0+bred+(A-a0-bred)/2,pb=ende?b0+lang+Math.min(b0/2,44):B/2;
  pa.style.left=(rot?B-pb:pa1)+'px';pa.style.top=(rot?pa1:pb)+'px';pa.className=rot===ende?'lod':'';
  const kx=(rot?Math.max(a0,A-a0-bred):Math.max(a0,A-a0-bred))/s+4,ky=b0/s+4;kant={kx,ky};const k=$('kant');k.width=Math.ceil((W+2*kx)/KD);k.height=Math.ceil((H+2*ky)/KD);k.style.cssText=`left:${-kx}px;top:${-ky}px;width:${W+2*kx}px;height:${H+2*ky}px`;kantN=0;
  $('vend').hidden=!(solo&&iw>ih&&ih<520&&!vendOk);
  const q=s<.72?quality*1.5:quality,d=Math.min(q,devicePixelRatio||1)*s;cv.width=Math.round(W*d);cv.height=Math.round(H*d);
}
// farverne langs spillets kanter trækkes blødt ud, så hele skærmen er fyldt
const KD=26;let kant={kx:0,ky:0},kantN=0,vendOk=false;
const kantS=document.createElement('canvas');kantS.width=4;kantS.height=4;
function tegnKant(){
  if(kantN++%3)return;const e=$('kant'),g=e.getContext('2d'),q=kantS.getContext('2d'),w=e.width,h=e.height,x=kant.kx/KD,y=kant.ky/KD,b=W/KD,l=H/KD,p=Math.max(2,cv.width/W*5|0),cw=cv.width,ch=cv.height;
  // hver kant koges ned til få farver i to trin, så mål og streger ikke bliver til striber
  const kog=(sx,sy,sw,sh,lodret,dx,dy,dw,dh)=>{q.imageSmoothingQuality=g.imageSmoothingQuality='high';if(lodret)q.drawImage(cv,sx,sy,sw,sh,0,0,1,4);else q.drawImage(cv,sx,sy,sw,sh,0,0,4,1);if(lodret)g.drawImage(kantS,0,0,1,4,dx,dy,dw,dh);else g.drawImage(kantS,1,0,2,1,dx,dy,dw,dh)};
  kog(0,0,cw*.3,p,false,0,0,w,y+1);kog(0,ch-p,cw*.3,p,false,0,y+l-1,w,y+2);
  kog(0,0,p,ch,true,0,y,x+1,l);kog(cw-p,0,p,ch,true,x+b-1,y,x+2,l);
  if(state==='play'){g.fillStyle='rgba(8,20,30,.16)';g.fillRect(0,0,w,h)}
}
function pos(e){const {s,ox,oy,rot}=box;return rot?{id:e.pointerId,x:(e.clientY-oy)/s,y:(ox+H*s-e.clientX)/s}:{id:e.pointerId,x:(e.clientX-ox)/s,y:(e.clientY-oy)/s}}

let busy=false,newRec=false;
// tre farvede cirkler vokser ud fra fingeren og trækker sig sammen igen
function wipe(x,y,fn){
  if(busy)return;const el=[...$('wipe').children];
  if(RM||!el[0].animate){fn();return}
  busy=true;const at=` at ${x}px ${y}px`,R=Math.hypot(innerWidth,innerHeight);beep(260,.35,'triangle',.14,900);
  el.forEach((e,i)=>e.animate([{clipPath:'circle(0px'+at+')'},{clipPath:`circle(${R}px${at})`}],{duration:380,delay:i*80,easing:'cubic-bezier(.5,0,.6,1)',fill:'both'}));
  setTimeout(()=>{fn();const m=` at ${innerWidth/2}px ${innerHeight/2}px`;
    el.forEach((e,i)=>e.animate([{clipPath:`circle(${R}px${m})`},{clipPath:'circle(0px'+m+')'}],{duration:400,delay:(2-i)*70,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'}));
    setTimeout(()=>{busy=false;el.forEach(e=>e.getAnimations().forEach(a=>a.cancel()))},560)},560);
}
function start(g,x=innerWidth/2,y=innerHeight/2){wipe(x,y,()=>{G=g;$('menu').hidden=$('sky').hidden=true;$('play').hidden=false;layout();newGame();state=g.solo?'play':'ready';K=g.solo?0:1;ready=[false,false];sheet()})}
// samarbejdsspil kan selv bestemme slutteksten: G.slut={h,p,ked}
const ende=()=>G&&G.coop&&winner===3&&G.slut&&G.slut.h?G.slut:null;
function newGame(){score=[0,0];winner=-1;overIn=0;fx.clear();G.init()}
let nyUdgave=false;
function toMenu(){if(nyUdgave){location.reload();return}state='menu';G=null;bgc={};$('play').hidden=true;$('menu').hidden=$('sky').hidden=false;showMenu()}
function sheet(){
  const el=$('sheet');$('pause').hidden=state!=='play'||G.solo;
  if(state==='play'){el.innerHTML='';return}
  const b=(a,t,k='')=>`<button data-a="${a}" class="${k}">${t}</button>`;
  el.innerHTML=[1,0].map(s=>{
    let h,p,r;
    if(state==='ready'){h=G.name;p=G.rule;r=b('ready'+s,'Klar!')+b('menu','Menu','alt')}
    if(state==='pause'){h='Pause';p=G.coop?`I har ${score[0]} ${G===koek?'kroner':G===dyb?'stjerner':'point'}`:`Du har ${score[s]}, og ${G.cpu===1-s?'computeren':NAME[1-s].toLowerCase()} har ${score[1-s]}`;if(G.cpu===s)p='Computeren venter på dig';r=b('resume','Fortsæt')+b('menu','Ud til menuen','alt')}
    if(state==='over'){h=winner===s?'Du vandt!':'Øv, du tabte';p=`${score[s]} – ${score[1-s]} i spillet. Samlet stilling: ${save.t[s]} – ${save.t[1-s]}`;r=b('again',winner<2?'Revanche':'Igen')+b('menu','Menu','alt');
      if(winner===2){h='Uafgjort!';p=`${score[s]} – ${score[1-s]}. I er lige gode!`}
      if(winner===3){h=newRec?'Ny rekord!':'Godt klaret!';p=`I fik ${score[0]} point sammen. Rekorden er ${save.rec}.`;if(ende()){h=ende().h;p=ende().p}}
      // mod computeren tæller sejren ikke med i den samlede stilling
      if(G.cpu>=0&&winner<2){p=`${score[s]} – ${score[1-s]} mod computeren. Det tæller ikke med i jeres samlede stilling.`;if(s===G.cpu)h=winner===s?'Computeren vandt':'Computeren tabte'}}
    return `<div class="half p${s}"><h2>${h}</h2><p>${enhed(p)}</p><div class="row">${r}</div></div>`;
  }).join('');
}
function act(a){
  if(busy)return;beep(520,.07,'triangle',.18,780);
  if(a.startsWith('ready')){
    const s=+a[5],b=document.querySelector(`[data-a=ready${s}]`);ready[s]=!ready[s];b.classList.toggle('on',ready[s]);b.textContent=ready[s]?'Venter …':'Klar!';
    if(ready[0]&&ready[1]){state='play';sheet();beep(300,.3,'triangle',.15,700)}
  }
  if(a==='resume'){state='play';sheet()}
  if(a==='again'){newGame();state='play';sheet()}
  if(a==='menu')wipe(innerWidth/2,innerHeight/2,toMenu);
}
function drop(){for(const id of live)G.up({id},true);live.clear()}
function pause(){if(state!=='play'||winner>=0||G.solo)return;state='pause';drop();sheet()}
const live=new Set(),press=new Map();let shown=0;
const play=$('play'),actOf=b=>b.id==='pause'?'pause':b.dataset.a;
// egne tryk i stedet for click, så begge spillere kan trykke på samme tid
play.addEventListener('pointerdown',e=>{
  const b=e.target.closest&&e.target.closest('button');
  if(b){b.classList.add('down');press.set(e.pointerId,b);return}
  if(state==='play'&&winner<0&&K<.4){live.add(e.pointerId);G.down(pos(e))}
});
addEventListener('pointermove',e=>{if(state==='play'&&live.has(e.pointerId))G.move(pos(e))});
addEventListener('pointerup',e=>{
  const b=press.get(e.pointerId);press.delete(e.pointerId);
  if(b){b.classList.remove('down');const t=document.elementFromPoint(e.clientX,e.clientY);
    // kort spærretid, så ivrige fingre ikke springer resultatet over
    if(b.isConnected&&t&&t.closest('button')===b&&performance.now()-shown>700)actOf(b)==='pause'?pause():act(actOf(b))}
  if(live.delete(e.pointerId)&&G)G.up(pos(e));
});
addEventListener('pointercancel',e=>{const b=press.get(e.pointerId);if(b)b.classList.remove('down');press.delete(e.pointerId);if(live.delete(e.pointerId)&&G)G.up({id:e.pointerId},true)});
play.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail===0&&e.pointerType===undefined||b&&e.detail===0&&!e.pointerType)actOf(b)==='pause'?pause():act(actOf(b))});
for(const t of ['touchstart','touchmove'])play.addEventListener(t,e=>e.preventDefault(),{passive:false});
for(const t of ['gesturestart','contextmenu','dblclick'])document.addEventListener(t,e=>e.preventDefault());
// tastatur til afprøvning på computer: piletaster = blå, WASD = rød
const KEYS={ArrowUp:[0,0,-1],ArrowDown:[0,0,1],ArrowLeft:[0,-1,0],ArrowRight:[0,1,0],w:[1,0,-1],s:[1,0,1],a:[1,-1,0],d:[1,1,0]};
addEventListener('keydown',e=>{
  if(e.key==='Escape')return state==='play'?pause():state==='pause'?act('resume'):0;
  const k=KEYS[e.key];if(k&&G===tron&&state==='play'){e.preventDefault();box.rot?tron.turn(k[0],k[2],-k[1]):tron.turn(k[0],k[1],k[2])}
});
addEventListener('resize',()=>{if(G)layout()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

// farvede paneler med figurerne, der glider ind over spillet
function panels(){
  if(K<=0)return;const e=state==='play'?smooth(K):outBack(K);
  both(s=>{
    const y=500+(1-e)*560,over=state==='over',flop=over&&!!ende()&&ende().ked,won=over&&!flop&&(winner===s||winner===3),lost=over&&(flop||winner===1-s),rdy=state==='ready'&&ready[s];
    c.save();c.beginPath();c.moveTo(-10,1100+y);for(let x=0;x<=W;x+=25)c.lineTo(x,y-(e<.999?10:0)+Math.sin(x*.025+T*2)*7-12);c.lineTo(W+10,1100+y);c.closePath();
    c.fillStyle=lost?DARK[s]:COL[s];c.fill();c.clip();rays(375,y+130,760,'#fff',won?.24:.1,14,won?.7:.12);
    const j=won||rdy?Math.abs(Math.sin(T*6))*26:Math.abs(Math.sin(T*2.4+s))*7;
    blob(375,y+140-j+(won?16:0),80,s,{rot:0,lift:j,crown:won,mood:over?(won?'jubel':lost?'ked':'glad'):state==='pause'?'sover':rdy?'jubel':'glad',tears:lost,look:[Math.sin(T*.9+s)*60,Math.cos(T*.7)*30],sy:1+.05*Math.sin(T*(won||rdy?12:4.8))});
    c.restore();
  });
}
let slow=0,party=0;
function frame(now){
  requestAnimationFrame(frame);const raw=(now-last)/1000||0,dt=Math.min(.05,raw);last=now;T+=dt;
  if(!G){menuFrame();return}
  // sænk opløsningen, hvis iPad'en ikke kan følge med
  if(raw>.024&&raw<.2)slow++;else slow=Math.max(0,slow-.5);if(slow>60&&quality>1){quality-=.5;slow=0;layout()}
  K=clamp(K+dt*(state==='play'?-2.8:2.6),0,1);
  if(state==='play'&&K<.25){
    if(fx.stop>0)fx.stop-=dt;
    else if(winner<0)G.update(dt);
    if(G.tick)G.tick(dt);
    if(winner>=0){overIn-=dt;if(overIn<=0){if(winner<2&&!(G.cpu>=0))save.t[winner]++;newRec=winner===3&&!ende()&&score[0]>save.rec;if(newRec)save.rec=score[0];store();drop();state='over';shown=now;K=0;tune(ende()&&ende().ked?[440,392,330,262]:[523,659,784,1047,784,1047],.11);sheet()}}
  }else if(state!=='play'&&G===react&&react.st==='go')react.at=0;
  if(state==='over'){party-=dt;if(party<=0&&winner!==2&&!(ende()&&ende().ked)){party=.35;for(const s of [0,1])if(winner===s||winner===3)fx.confetti(rnd(120,630),s?20:980,12,s?Math.PI/2:-Math.PI/2,1100)}}
  fx.update(dt);
  const k=cv.width/W;c=main;c.setTransform(k,0,0,k,0,0);
  if(fx.shake>.3)c.translate(rnd(-1,1)*fx.shake,rnd(-1,1)*fx.shake);
  G.draw();if(state==='play')fx.draw();
  c.setTransform(k,0,0,k,0,0);panels();if(state==='over')fx.draw();tegnKant();
}

// ---------- menu ----------
$('rays').innerHTML='<path fill="#ffe25c" d="'+Array.from({length:12},(_,i)=>{const a=i*TAU/12,b=a+TAU/24;return `M0 0L${100*Math.cos(a)} ${100*Math.sin(a)}L${100*Math.cos(b)} ${100*Math.sin(b)}z`}).join('')+'"/>';
$('logo').innerHTML=[...'Bordduel'].map((l,i)=>`<i style="animation-delay:${i*.06}s,${1.5+i*.09}s">${l}</i>`).join('');
const GRN=['#2fbd5f','#0c6a38','#fff'],MRK=['#0f6a3b','#07321e','#fff'],ORA=['#ff9a1f','#b85e00','#fff'],HVI=['#fffdf2','#c9d9b8',INK];
hockey.tile=GRN;tron.tile=MRK;react.tile=ORA;dots.tile=HVI;
$('games').innerHTML=GAMES.map((g,i)=>`<button id="g${i}" style="--c:${g.tile[0]};--d:${g.tile[1]};--t:${g.tile[2]};--r:${i%2?9:-9}deg;animation-delay:${.05+FANER.find(f=>f[1].includes(g))[1].indexOf(g)*.045}s"><canvas></canvas><span>${g.name}</span></button>`).join('');
// små levende scener, tegnet om midten i en ramme på cirka 300 x 220
const SCENE=[
  ()=>{ // hockey
    c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=7;c.beginPath();c.arc(0,0,62,0,TAU);c.moveTo(-26,-190);c.lineTo(26,190);c.stroke();
    const u=(T*.75)%2,d=u<1?u:2-u,e=d,px=lerp(-62,62,e),py=lerp(24,-24,e)+Math.sin(d*Math.PI)*-10,hit=x=>Math.exp(-9*Math.min(Math.abs(x),2-Math.abs(x)));
    const a=hit(u),b=hit(u-1);
    blob(-112+a*16,34-a*6,46,0,{rot:0,look:[px+112,py-34],mood:a>.4?'sur':'glad',vel:[a*1400,0]});blob(112-b*16,-22+b*6,46,1,{rot:0,look:[px-112,py+22],mood:b>.4?'sur':'glad',vel:[b*1400,0]});
    oval(px+3,py+13,21,17,'rgba(5,50,25,.3)');disc(px,py+5,20,'#c98700');disc(px,py,20,SUN);star(px,py,10,'#fff',T*4);
  },
  ()=>{ // tron
    const w=108,h=58,per=4*(w+h),at=q=>{q=((q%per)+per)%per;if(q<2*w)return[-w+q,-h];q-=2*w;if(q<2*h)return[w,-h+q];q-=2*h;if(q<2*w)return[w-q,h];q-=2*w;return[-w,h-q]};
    for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j)%2){c.fillStyle='rgba(255,255,255,.05)';c.fillRect(i*60,j*60,60,60)}
    const len=per*.34,q0=T*120,D=[0,1].map(s=>{const q=q0+s*per/2,pts=[];for(let d=len;d>=0;d-=6)pts.push(at(q-d));return[pts,at(q),at(q+8)]});
    D.forEach(([p],s)=>{tube(p,17,s);c.setLineDash([.1,32]);c.lineDashOffset=0;c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=7;c.beginPath();p.forEach((z,i)=>i?c.lineTo(z[0],z[1]):c.moveTo(z[0],z[1]));c.stroke();c.setLineDash([])});
    D.forEach(([,a,b],s)=>blob(a[0],a[1],30,s,{rot:0,look:[(b[0]-a[0])*9,(b[1]-a[1])*9],mood:'glad'}));
  },
  ()=>{ // reaktion
    const u=T%2.6,on=u>1.5,k=on?elastic((u-1.5)/.6):0,w=Math.floor(T/2.6)%2,hop=on?Math.abs(Math.sin((u-1.5)*8))*16:0;
    if(on)rays(0,20,230,'#fff',.3,12,.9);
    for(const s of [0,1])blob(s?108:-108,(on&&w===s?-hop:0)+36,42,s,{rot:0,look:[s?-60:60,0],mood:on?(w===s?'jubel':'ked'):u>.9?'bange':'glad',sweat:!on&&u>.7,lift:on&&w===s?hop:0});
    const p=on?16*Math.min(1,k):0;oval(4,66,74,30,'rgba(80,35,0,.3)');oval(0,56,66,28,'#c9d9b8');c.fillStyle='#c9d9b8';c.fillRect(-66,40,132,16);oval(0,40,66,28,'#fff');
    const a=on?'#12a84c':SUN,b=on?'#075a28':'#c98700';oval(0,32,46,19,b);c.fillStyle=b;c.fillRect(-46,4+p,92,28-p);c.fillStyle=a;c.beginPath();c.moveTo(-46,4+p);c.bezierCurveTo(-46,-46+p,46,-46+p,46,4+p);c.ellipse(0,4+p,46,19,0,0,Math.PI);c.fill();oval(-18,-18+p,13,6,'rgba(255,255,255,.75)',-.4);
    if(on){c.save();c.translate(0,-66);c.scale(k,k);label('NU!',0,0,52);c.restore()}
  },
  ()=>{ // prikker
    const A=62,u=T%7,ln=[[0,0,1,0,0],[0,0,0,1,1],[1,0,1,1,0],[0,1,1,1,1],[1,0,2,0,1],[2,0,2,1,0],[1,1,2,1,1],[2,0,3,0,0],[3,0,3,1,1],[2,1,3,1,0]],X=i=>(i-1.5)*A*1.25,Y=j=>(j-.5)*A*1.25,out=u>6.5?1-smooth((u-6.5)/.5):1;
    c.save();c.scale(out,out);
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){c.strokeStyle='#e4eedb';c.lineWidth=11;c.lineCap='round';c.beginPath();if(i<3){c.moveTo(X(i),Y(j));c.lineTo(X(i+1),Y(j))}if(!j){c.moveTo(X(i),Y(0));c.lineTo(X(i),Y(1))}c.stroke()}
    [[.5,1,3],[1.5,1,6],[2.5,0,9]].forEach(([i,o,n],q)=>{const k=elastic((u-.3-(n+1)*.4)/.7);if(k<=0)return;c.save();c.translate(X(i),0);c.scale(k*.86,k*.86);c.fillStyle=DARK[o];rr(-36,-30,72,70,18);c.fill();c.fillStyle=COL[o];rr(-36,-36,72,70,18);c.fill();face(35,o,{mood:u-.3-n*.4<1.6?'jubel':'glad',ph:q},0);c.restore()});
    ln.forEach((l,n)=>{const k=elastic((u-.3-n*.4)/.5);if(k>0)tube([[X(l[0]),Y(l[1])],[lerp(X(l[0]),X(l[2]),k),lerp(Y(l[1]),Y(l[3]),k)]],12,l[4],false)});
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){disc(X(i),Y(j)+4,13,'#07321e');disc(X(i),Y(j),13,'#1c7a4b');disc(X(i)-4,Y(j)-4,4,'#a9f0c4')}c.restore();
  }];
[hockey,tron,react,dots].forEach((g,i)=>g.scene=SCENE[i]);
// kun spillene på den valgte fane vises og tegnes. "Alle" viser det hele i en liste, der kan rulles
let fane=0;
$('faner').innerHTML=[...FANER.map(f=>f[0]),'Alle'].map((n,i)=>`<button id="f${i}">${n}</button>`).join('');
function visFane(n){fane=clamp(n|0,0,FANER.length);save.fane=fane;const L=fane<FANER.length?FANER[fane][1]:GAMES;GAMES.forEach((g,i)=>$('g'+i).hidden=!L.includes(g));for(let i=0;i<=FANER.length;i++)$('f'+i).className=i===fane?'on':'';$('games').className=fane<FANER.length?(L.length<5?'faa':L.length<10?'nogle':''):'alle';$('games').scrollTop=0}
for(let i=0;i<=FANER.length;i++)$('f'+i).addEventListener('click',()=>{unlock();beep(440+i*60,.07,'triangle',.18,600+i*60);visFane(i);store()});
visFane(save.fane===undefined?FANER.length:save.fane);
const tiles=GAMES.map((g,i)=>$('g'+i).firstChild),av=[$('a0'),$('a1')];
function fit(e){const d=Math.min(2,devicePixelRatio||1),w=Math.round(e.clientWidth*d),h=Math.round(e.clientHeight*d);if(e.width!==w||e.height!==h){e.width=w;e.height=h}c=e.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.translate(w/2,h/2);return[w,h]}
let tick2=0;
function menuFrame(){
  // hver scene tegnes hvert andet billede, så menuen er let at vise
  tick2^=1;const top=$('games').getBoundingClientRect();tiles.forEach((e,i)=>{if((i&1)!==tick2||$('g'+i).hidden)return;if(fane===FANER.length){const r=e.getBoundingClientRect();if(r.bottom<top.top||r.top>top.bottom)return}const [w,h]=fit(e),k=Math.min(w/350,h/205);c.scale(k,k);c.translate(0,6);c.lineCap=c.lineJoin='round';GAMES[i].scene()});
  av.forEach((e,s)=>{const [w]=fit(e),k=w/100,lead=save.t[s]>save.t[1-s],j=Math.abs(Math.sin(T*3+s*1.6))*5;c.scale(k,k);blob(0,14-j,29,s,{rot:0,noShadow:true,crown:lead,look:[s?-50:50,20],mood:lead?'jubel':'glad'})});
  c=main;
}
GAMES.forEach((g,i)=>$('g'+i).addEventListener('click',e=>{unlock();const r=e.currentTarget.getBoundingClientRect();start(g,r.left+r.width/2,r.top+r.height/2)}));
for(const n of ['pointerdown','pointerup'])$('vend').addEventListener(n,e=>{e.stopPropagation();if(n==='pointerup'){vendOk=true;$('vend').hidden=true}});
$('snd').addEventListener('click',()=>{save.snd=!save.snd;store();showMenu();unlock();beep(660,.1)});
let arm=0;
$('reset').addEventListener('click',()=>{const b=$('reset');if(arm){clearTimeout(arm);arm=0;save.t=[0,0];store();showMenu();b.textContent='Nulstil stilling'}else{b.textContent='Tryk igen for at nulstille';arm=setTimeout(()=>{arm=0;b.textContent='Nulstil stilling'},3000)}});
showMenu();
if(document.fonts&&document.fonts.load)document.fonts.load('700 40px Fredoka').catch(()=>{});
requestAnimationFrame(frame);
// Appen vågner tit op uden at blive genindlæst, når den ligger på hjemmeskærmen. Derfor spørges der efter en ny udgave,
// hver gang den vises, og menuen genindlæses, når den er hentet. Et spil i gang bliver aldrig afbrudt.
if('serviceWorker' in navigator){
  const sw=navigator.serviceWorker;let sidst=Date.now(),havde=!!sw.controller;
  sw.register('sw.js').then(r=>{const spoerg=()=>{if(document.hidden||Date.now()-sidst<20000)return;sidst=Date.now();r.update().catch(()=>{})};document.addEventListener('visibilitychange',spoerg);setInterval(spoerg,600000)}).catch(()=>{});
  sw.addEventListener('controllerchange',()=>{if(!havde){havde=true;return}if(state==='menu'&&!busy)location.reload();else nyUdgave=true});
}
if(self.caches)caches.keys().then(k=>{const n=k.filter(q=>q.startsWith('bordduel-')).sort().pop();if(n)$('udg').textContent='Udgave '+n.split('-').pop()}).catch(()=>{});
