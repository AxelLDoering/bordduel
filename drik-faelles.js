// ---------- Drukspil: fælles ramme ----------
// 2-8 spillere med navn og farve, regelside, beskeder om hvem der drikker, vandpauser og stilling til sidst.
const DRF=[['Blå','#1d6bf0','#0f3f9e','#6fb0ff'],['Rød','#f0402e','#9c1c10','#ff8a6b'],['Gul','#ffc21f','#b87e00','#ffe88a'],['Grøn','#2fbd5f','#0c6a38','#8df0ae'],['Lilla','#9b4be0','#582092','#d3a6ff'],['Orange','#ff8a1f','#b34c0c','#ffc58a'],['Pink','#ff6fae','#b32a68','#ffc2dc'],['Tyrkis','#19b8b0','#07655f','#8ff0ea']];
const dr={tot:0,vand:0,rem:0,
  hent(){const s=save.fest;this.p=s&&Array.isArray(s.p)&&s.p.length>1?s.p.slice(0,8).filter(q=>q&&DRF[q.f]).map(q=>({f:q.f,n:String(q.n||'').slice(0,10)})):[{f:0,n:''},{f:1,n:''},{f:2,n:''}];if(this.p.length<2)this.p=[{f:0,n:''},{f:1,n:''}];this.alk=!(s&&s.alk===false)},
  gem(){save.fest={p:this.p,alk:this.alk};store()},
  navn(i){return this.p[i].n||DRF[this.p[i].f][0]},
  t(n){return this.alk?n+' tår':n+' point'},
  tx(s){return this.alk?s:s.replace(/tår/g,'point')},
  liste(L){const n=L.map(i=>this.navn(i));return n.length<2?n[0]||'':n.slice(0,-1).join(', ')+' og '+n[n.length-1]}
};
// figur i spillerens farve med hver sin pynt på hovedet
function drFig(f,x,y,r,o={}){
  const [,A,B,L]=DRF[f],t=T+f*1.3;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);if(!o.flad)oval(r*.1,r*.45,r*1.02,r*.88,'rgba(10,0,30,.25)');c.lineCap=c.lineJoin='round';
  if(f===0||f===7){c.strokeStyle=B;c.lineWidth=r*.17;c.beginPath();for(const k of [-.55,0,.5]){c.moveTo(0,-r*.8);c.quadraticCurveTo(k*r*.3,-r*1.2,(k+Math.sin(t*2.6)*.14)*r*.8,-r*1.32)}c.stroke()}
  if(f===1||f===5)for(const k of [-1,1]){oval(k*r*.55,-r*.8,r*.25,r*.3,B,k*.5);oval(k*r*.55,-r*.84,r*.22,r*.26,A,k*.5)}
  if(f===2||f===6){c.fillStyle=f===2?'#f0402e':'#1d6bf0';c.beginPath();c.moveTo(-r*.42,-r*.78);c.lineTo(0,-r*1.6);c.lineTo(r*.42,-r*.78);c.fill();disc(0,-r*1.6,r*.15,'#fff');disc(-r*.08,-r*1.05,r*.08,'#fff');disc(r*.12,-r*1.25,r*.06,'#fff')}
  if(f===3)for(const k of [-1,1]){c.strokeStyle=B;c.lineWidth=r*.1;c.beginPath();c.moveTo(k*r*.25,-r*.85);c.lineTo(k*r*.5,-r*1.3);c.stroke();disc(k*r*.5,-r*1.34,r*.15,SUN)}
  if(f===4){c.fillStyle='#fff3cf';for(const k of [-1,1]){c.beginPath();c.moveTo(k*r*.3,-r*.85);c.lineTo(k*r*.75,-r*1.35);c.lineTo(k*r*.75,-r*.5);c.fill()}}
  disc(0,r*.15,r,B);const g=c.createRadialGradient(-r*.35,-r*.45,r*.1,0,0,r*1.05);g.addColorStop(0,L);g.addColorStop(.55,A);g.addColorStop(1,A);disc(0,0,r,g);oval(-r*.45,-r*.62,r*.24,r*.12,'rgba(255,255,255,.65)',-.6);face(r,0,{...o,ph:f*.7},0);
  c.restore();
}
function drKul(s,x,y,r){const col=s===1||s===2?'#e8323c':'#1c2433';if(s===1){slimSym(1,x,y,r,col);return}c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();
  if(s===2){c.moveTo(0,-r*1.1);c.lineTo(r*.8,0);c.lineTo(0,r*1.1);c.lineTo(-r*.8,0);c.fill()}
  if(s===0){c.moveTo(0,-r*1.05);c.bezierCurveTo(r*1.6,r*.1,r*.7,r*1,0,r*.4);c.bezierCurveTo(-r*.7,r*1,-r*1.6,r*.1,0,-r*1.05);c.fill();c.beginPath();c.moveTo(0,r*.1);c.lineTo(r*.32,r);c.lineTo(-r*.32,r);c.fill()}
  if(s===3){for(const [a,b] of [[0,-.5],[-.52,.22],[.52,.22]]){c.beginPath();c.arc(a*r,b*r,r*.48,0,TAU);c.fill()}c.beginPath();c.moveTo(0,-r*.1);c.lineTo(r*.32,r);c.lineTo(-r*.32,r);c.fill()}
  c.restore()}
const DRV=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function drKort(x,y,h,k,vis=true,a=0,sx=1){
  const w=h*.7,r=h*.09;c.save();c.translate(x,y);c.rotate(a);c.scale(Math.max(.02,Math.abs(sx)),1);c.fillStyle='rgba(10,0,30,.3)';rr(-w/2+h*.02,-h/2+h*.045,w,h,r);c.fill();c.fillStyle='#fff';rr(-w/2,-h/2,w,h,r);c.fill();
  if(!vis){c.fillStyle='#d9267a';rr(-w/2+h*.045,-h/2+h*.045,w-h*.09,h*.91,r*.7);c.fill();star(0,0,h*.17,SUN)}
  else{const col=k.s===1||k.s===2?'#e8323c':'#1c2433';text(DRV[k.v],-w/2+h*.13,-h/2+h*.14,h*.17,col);drKul(k.s,-w/2+h*.13,-h/2+h*.29,h*.055);if(k.v>10){drFig([4,6,2][k.v-11],0,h*.06,h*.19,{flad:1,mood:'jubel'});if(k.v===13){c.fillStyle=SUN;c.beginPath();for(const [a,b] of [[-.16,-.14],[-.2,-.32],[-.08,-.22],[0,-.36],[.08,-.22],[.2,-.32],[.16,-.14]])c.lineTo(a*h,b*h);c.fill()}}else{drKul(k.s,0,h*.04,h*.18)}c.save();c.rotate(Math.PI);text(DRV[k.v],-w/2+h*.13,-h/2+h*.14,h*.17,col);c.restore()}
  c.restore();
}
const drBunke=()=>shuffle([...Array(52)].map((_,i)=>({v:i%13+1,s:i/13|0})));
// et ølkrus set fra siden
function drKrus(x,y,r,f=0,a=0){c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#cfe3ee';c.lineWidth=r*.24;c.beginPath();c.arc(r*.72,r*.1,r*.42,-1.3,1.4);c.stroke();c.fillStyle='rgba(10,0,30,.25)';rr(-r*.7,-r*.7,r*1.5,r*1.75,r*.2);c.fill();c.fillStyle='#e6f3fa';rr(-r*.75,-r*.8,r*1.5,r*1.75,r*.2);c.fill();c.fillStyle='#ffb31f';rr(-r*.62,-r*.55,r*1.24,r*1.38,r*.14);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.fillRect(-r*.42,-r*.3,r*.14,r*.9);c.fillRect(-r*.1,-r*.3,r*.14,r*.9);for(let i=0;i<4;i++){const q=(T*.5+i*.27)%1;disc((-.3+i*.22)*r,r*(.75-q*1.2),r*.05,'#ffe9b0')}for(const [b,d,e] of [[-.5,-.72,.32],[-.12,-.85,.38],[.32,-.74,.34],[.6,-.6,.22]])disc(b*r,d*r,e*r,'#fff');if(f!==false&&DRF[f])disc(0,r*.3,r*.26,DRF[f][1]);c.restore()}

// ---- rammen om hvert spil ----
function drSpil(def){
  const g={solo:true,rule:'',goal:0,farve:['#7a2f8f','#34114a'],
    init(){dr.hent();this.ov=null;this.pr={};this.vt=0;this.til(this.uden?'regler':'hold')},
    til(ph){this.ph=ph;this.pt=0;this.pr={}},
    begynd(){this.taar=dr.p.map(()=>0);this.tur=Math.random()*dr.p.length|0;this.ov=null;this.til('spil');this.ny()},
    naeste(){this.tur=(this.tur+1)%dr.p.length},
    // besked: hvem drikker hvor meget
    dom(o){this.ov={type:'dom',o,t:0};if(o.hvem&&o.n){for(const i of o.hvem){this.taar[i]+=o.n;dr.tot+=o.n}}else if(o.hvem===undefined&&o.n)dr.tot+=o.n;o.godt?tune([660,880,1175],.08):beep(330,.35,'triangle',.22,160)},
    vaelg(o){this.ov={type:'vaelg',o,t:0,sel:[]};this.tik(700)},
    luk(svar){const v=this.ov;this.ov=null;if(v&&v.o.f)v.o.f(svar);if(!this.ov&&this.ph==='spil'&&dr.alk&&dr.tot-dr.vand>=(this.uden?14:dr.p.length*6)){dr.vand=dr.tot;this.ov={type:'dom',t:0,o:{t:'Vandpause!',u:'Alle drikker et glas vand, før spillet går videre.',vand:1,godt:1}};tune([523,659],.12)}},
    tik(f=600){beep(f,.05,'triangle',.18,f*1.3)},
    knapper(){
      const L=[],B=(a,t,x,y,w,h,f,o={})=>L.push({a,t,x,y,w,h,f,...o}),v=this.ov,st={col:SUN,deep:'#b87e00'};
      if(v&&this.ph==='spil'){
        if(v.t<.25)return L;
        if(v.type==='dom')B('ok',v.o.knap||'Videre',375,800,320,88,()=>this.luk(),st);
        else{const n=dr.p.length,m=n>4?Math.ceil(n/2):n;dr.p.forEach((q,i)=>{const ra=i/m|0,ant=ra?n-m:m;B('p'+i,'',375+(i%m-(ant-1)/2)*Math.min(165,640/ant),(n>4?510:575)+ra*165,150,150,()=>{if(v.o.multi){const k=v.sel.indexOf(i);k<0?v.sel.push(i):v.sel.splice(k,1);this.tik(k<0?820:480)}else this.luk([i])},{fig:i})});
          if(v.o.multi)B('ok',v.sel.length?'Færdig':v.o.ingen||'Ingen',375,815,320,84,()=>this.luk(v.sel.slice().sort()),st);else if(v.o.ingen)B('ok',v.o.ingen,375,815,300,74,()=>this.luk([]))}
        return L;
      }
      B('ud','Tilbage',92,42,150,56,()=>{this.navnVaek();act('menu')});
      if(this.ph==='hold'){
        dr.p.forEach((q,i)=>{const x=197+i%2*356,y=258+(i>>1)*138;B('s'+i,'',x,y,336,122,()=>this.omdoeb(i),{sp:i})});
        if(dr.p.length<8){const i=dr.p.length;B('plus','',197+i%2*356,258+(i>>1)*138,336,122,()=>{const f=[0,1,2,3,4,5,6,7].find(f=>!dr.p.some(q=>q.f===f));dr.p.push({f,n:''});dr.gem();this.tik(800)},{plus:1})}
        B('alk',dr.alk?'Vi drikker tår':'Vi samler point',197,805,336,68,()=>{dr.alk=!dr.alk;dr.gem()},{fs:25});B('regler','Videre',553,805,336,84,()=>{dr.gem();this.til('regler')},st);
      }
      if(this.ph==='regler')B('go','Spil!',375,880,320,92,()=>this.begynd(),{...st,fs:42});
      if(this.ph==='spil'){B('slut','Slut',668,42,130,56,()=>{if(this.uden){act('menu')}else this.til('slut')});this.sKnap&&this.sKnap(B,st)}
      if(this.ph==='slut'){B('igen','Spil igen',375,860,320,86,()=>this.begynd(),st);B('hold','Skift spillere',375,950,260,58,()=>this.til('hold'),{fs:24})}
      return L;
    },
    // navnet skrives i et rigtigt tekstfelt
    omdoeb(i){
      this.navnVaek();const e=document.createElement('div');e.id='drnavn';e.innerHTML='<b></b><input maxlength="10" autocomplete="off" autocapitalize="words" aria-label="Navn"><div><button>Fjern</button><button>Gem</button></div>';
      e.style.cssText='position:absolute;left:50%;top:14%;width:min(420px,86vw);margin-left:calc(min(420px,86vw)/-2);background:#fffdf2;border-radius:28px;padding:20px;box-shadow:0 10px 0 rgba(20,5,50,.5);z-index:3;display:grid;gap:14px;text-align:center;font-size:24px';
      const [b,inp,d]=e.children,q=dr.p[i];b.textContent='Hvad hedder '+DRF[q.f][0]+'?';inp.value=q.n;inp.placeholder=DRF[q.f][0];inp.style.cssText='font:700 30px Fredoka,sans-serif;height:60px;border:4px solid '+DRF[q.f][1]+';border-radius:18px;text-align:center;width:100%;-webkit-user-select:text;user-select:text;background:#fff;color:#0c3d27';
      d.style.cssText='display:flex;gap:12px;justify-content:center';[...d.children].forEach((k,j)=>{k.type='button';k.style.cssText='min-height:56px;padding:0 26px;border-radius:28px;background:'+(j?'#ffd21f':'#ece6da')+';color:#0c3d27'});
      if(dr.p.length<3)d.children[0].style.display='none';
      for(const n of ['pointerdown','pointerup','touchstart','touchmove','touchend','click'])e.addEventListener(n,v=>v.stopPropagation());
      const gem=()=>{q.n=inp.value.trim().slice(0,10);dr.gem();this.navnVaek()};d.children[1].addEventListener('click',gem);inp.addEventListener('keydown',v=>{v.stopPropagation();if(v.key==='Enter')gem()});
      d.children[0].addEventListener('click',()=>{dr.p.splice(i,1);dr.gem();this.navnVaek()});$('play').appendChild(e);inp.focus();
    },
    navnVaek(){const e=$('drnavn');if(e)e.remove()},
    down(p){
      if($('drnavn')){this.navnVaek();return}
      const b=this.knapper().find(b=>Math.abs(p.x-b.x)<b.w/2+5&&Math.abs(p.y-b.y)<b.h/2+5);if(b){this.pr[p.id]=b.a;return}
      if(this.ph==='spil'&&!this.ov&&p.y>80&&this.sDown)this.sDown(p);
    },
    move(p){if(this.pr[p.id]===undefined&&this.ph==='spil'&&this.sMove)this.sMove(p)},
    up(p,cancel){const a=this.pr[p.id];delete this.pr[p.id];if(a===undefined){if(this.ph==='spil'&&this.sUp)this.sUp(p,cancel);return}if(cancel)return;const b=this.knapper().find(b=>b.a===a);if(b&&Math.abs(p.x-b.x)<b.w/2+18&&Math.abs(p.y-b.y)<b.h/2+18){beep(520,.07,'triangle',.18,780);b.f()}},
    update(dt){this.pt+=dt;if(this.ov)this.ov.t+=dt;else if(this.ph==='spil'&&this.sTid)this.sTid(dt)},
    draw(){
      const [A,B]=this.farve;bg('dr'+this.name+(dr.alk?1:0),()=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,A);g.addColorStop(1,B);c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<9;i++)for(let j=0;j<12;j++)if((i+j)%2){c.save();c.translate(i*94,j*92);c.rotate((i*7+j*3)%6);c.globalAlpha=.07;(i+j*3)%4<2?disc(0,0,16,'#fff'):star(0,0,20,'#fff');c.restore()}c.globalAlpha=1});
      if(this.ph==='hold'){
        label('Hvem er med?',375,130,64,'#fff',B);text('Tryk på en figur for at skrive navnet',375,181,22,'rgba(255,255,255,.8)');wrap(dr.alk?'For voksne. Tag det roligt, og drik kun, hvis du har lyst. Vand og sodavand tæller lige så meget som øl.':'Uden alkohol: I samler strafpoint i stedet. Den med færrest vinder.',375,925,620,23,'rgba(255,255,255,.9)');
      }
      if(this.ph==='regler'){label(this.name,375,150,this.name.length>16?52:66,'#fff',B);c.save();c.translate(375,320);c.scale(1.15,1.15);this.scene();c.restore();c.fillStyle='#fffdf2';rr(50,470,650,320,36);c.fill();wrap(dr.alk?this.regler:this.regler.replace(/\btår\b/g,'point'),375,632,580,27,INK)}
      if(this.ph==='spil')this.sDraw();
      if(this.ph==='slut'){
        label('Stillingen',375,130,72,'#fff',B);const O=dr.p.map((_,i)=>i).sort((a,b)=>this.taar[a]-this.taar[b]),mx=Math.max(1,...this.taar);O.forEach((i,k)=>{const y=225+k*74,q=clamp(this.pt*2-k*.15,0,1);c.fillStyle='rgba(0,0,0,.22)';rr(60,y-30,630,62,31);c.fill();c.fillStyle=DRF[dr.p[i].f][1];rr(60,y-30,Math.max(62,(150+480*this.taar[i]/mx)*smooth(q)),62,31);c.fill();drFig(dr.p[i].f,92,y-2,24,{flad:1,mood:k===0?'jubel':k===O.length-1?'svimmel':'glad'});text(dr.navn(i),132,y+2,27,'#fff','left');text(dr.t(this.taar[i]),670,y+2,27,'#fff','right')});
      }
      const v=this.ov;
      if(v&&this.ph==='spil'){
        c.fillStyle='rgba(20,5,40,'+Math.min(.8,v.t*4)+')';c.fillRect(0,0,W,H);const k=elastic(v.t/.6);c.save();c.translate(375,480);c.scale(k,k);c.translate(-375,-480);c.fillStyle='rgba(0,0,0,.35)';rr(45,122,660,776,46);c.fill();c.fillStyle='#fffdf2';rr(45,110,660,776,46);c.fill();
        const o=v.o,col=o.godt?'#1fa552':'#d9267a';let z=60;c.font='700 60px '+FONT;const m=c.measureText(o.t).width;if(m>590)z=60*590/m;label(o.t,375,185,z,col,'#fff');
        if(v.type==='vaelg'){wrap(o.u||'',375,n4()?300:330,570,27,INK);if(o.n)text(o.dele?'Giver '+dr.t(o.n)+' ud':dr.t(o.n)+(o.multi?' hver':''),375,n4()?395:460,34,col)}
        else{const L=o.hvem||[];if(o.vand){const j=Math.sin(T*3)*8;c.fillStyle='#e6f3fa';rr(300,300+j,150,220,24);c.fill();c.fillStyle='#6fc6ff';rr(314,350+j,122,156,16);c.fill();for(let i=0;i<4;i++)disc(335+i*27,480-((T*60+i*40)%120)+j,6,'#d8f3ff');wrap(o.u,375,630,560,28,INK)}
          else{const r=L.length>5?38:L.length>3?48:L.length>1?64:88,g=Math.min(r*2.7,590/Math.max(1,L.length));L.forEach((i,j)=>{const x=375+(j-(L.length-1)/2)*g;drFig(dr.p[i].f,x,360-Math.abs(Math.sin(T*(o.godt?6:3)+j))*(o.godt?16:5),r,{mood:o.godt?'jubel':'svimmel'})});if(!L.length&&!o.godt)drKrus(375,350,80,false,Math.sin(T*3)*.12);if(!L.length&&o.godt)star(375,350,90,SUN,Math.sin(T*2)*.2);
            if(L.length&&L.length<8)text(dr.liste(L),375,490,Math.min(36,900/dr.liste(L).length+12),INK);if(o.n){c.save();c.translate(375,575);const q=1+Math.sin(T*5)*.03;c.scale(q,q);label((L.length>1?'':'')+dr.t(o.n)+(L.length>1?' hver':''),0,0,70,SUN,'#7a2f8f');c.restore()}wrap(o.u||'',375,o.n?682:610,570,27,INK)}}
        c.restore();
      }
      function n4(){return dr.p.length>4}
      if(!v||v.t>.25||this.ph!=='spil')for(const b of this.knapper())this.tegnKnap(b);
      this.sOver&&this.ph==='spil'&&!v&&this.sOver();
    },
    tegnKnap(b){
      const ned=Object.values(this.pr).includes(b.a),d=ned?5:0;
      if(b.hest!==undefined)return;
      if(b.fig!==undefined){const i=b.fig,v=this.ov,on=v&&v.sel.includes(i),z=on?1.12:1;if(on){c.fillStyle='#ffe89a';rr(b.x-74,b.y-72,148,150,26);c.fill()}drFig(dr.p[i].f,b.x,b.y-12+d-(on?Math.abs(Math.sin(T*6))*7:0),42*z,{mood:on?'bange':'glad'});stor.passer(dr.navn(i),b.x,b.y+56+d,140,25,INK);return}
      if(b.sp!==undefined||b.plus){const x=b.x-b.w/2,y=b.y-b.h/2;c.fillStyle='rgba(10,0,30,.3)';rr(x,y+8,b.w,b.h,30);c.fill();if(b.plus){c.fillStyle='rgba(255,255,255,.2)';rr(x,y+d,b.w,b.h,30);c.fill();text('+ Tilføj spiller',b.x,b.y+d,28,'#fff')}else{const q=dr.p[b.sp];c.fillStyle='#fffdf2';rr(x,y+d,b.w,b.h,30);c.fill();drFig(q.f,x+66,b.y+5+d-Math.abs(Math.sin(T*2.4+b.sp))*5,37);stor.passer(dr.navn(b.sp),x+226,b.y+2+d,190,33,DRF[q.f][2])}return}
      c.globalAlpha=b.off?.4:1;stor.knap(b.fs?b:{...b,fs:b.h>80?36:26},ned);c.globalAlpha=1;
    },
    // figurerne på række nederst med ring om den, der har turen
    raekke(y=930,r=30){const n=dr.p.length,g=Math.min(100,690/n);dr.p.forEach((q,i)=>{const x=375+(i-(n-1)/2)*g,me=i===this.tur;if(me){c.fillStyle='rgba(255,255,255,.95)';rr(x-g/2+3,y-r-26,g-6,r*2+58,20);c.fill()}drFig(q.f,x,y-(me?Math.abs(Math.sin(T*5))*7:0),me?r:r*.8,{mood:me?'glad':'sover'});stor.passer(dr.navn(i),x,y+r+17,g-10,19,me?INK:'rgba(255,255,255,.85)')})},
    turTekst(y=130,t='har turen'){const s=dr.navn(this.tur)+' '+t;let z=46;c.font='700 46px '+FONT;const m=c.measureText(s).width;if(m>640)z*=640/m;label(s,375,y,z,'#fff',DRF[dr.p[this.tur].f][2])}
  };
  return Object.assign(g,def);
}
