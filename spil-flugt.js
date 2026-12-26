// ---------- Flugten fra øen ----------
// Syv gåder og en flåde. Den ene side har låsen, den anden har sporene, og rollerne skifter. Alle løsninger er tilfældige.
const flugtNavn=['fisken','palmen','solen','muslingen','krabben','stjernen','månen','båden'],flugtF=[['rød','#f0402e','#9c1c10','rødt','røde'],['blå','#1d6bf0','#0f3f9e','blåt','blå'],['gul','#ffcf14','#b87e00','gult','gule'],['hvid','#ffffff','#a9b5ae','hvidt','hvide'],['sort','#33333f','#0d0d16','sort','sorte']];
const flugtStor=s=>s[0].toUpperCase()+s.slice(1),flugtTal=n=>Math.random()*n|0;
function flugtSym(i,x,y,r){
  c.save();c.translate(x,y);c.scale(r/30,r/30);c.lineCap=c.lineJoin='round';
  if(i===0){for(const [d,a,b] of [[4,'#0b6f8f','#0b6f8f'],[0,'#22b8dd','#ff9a1f']]){c.fillStyle=b;c.beginPath();c.moveTo(10,d);c.lineTo(29,-15+d);c.quadraticCurveTo(23,d,29,15+d);c.fill();oval(-5,d,22,14.5,a)}c.strokeStyle='#9be9fb';c.lineWidth=3;c.beginPath();c.arc(-4,0,8,-1,1);c.stroke();disc(-16,-4,4.4,'#fff');disc(-17,-4,2.2,INK)}
  if(i===1){c.strokeStyle='#7a470c';c.lineWidth=9;c.beginPath();c.moveTo(4,28);c.quadraticCurveTo(-4,8,0,-8);c.stroke();c.strokeStyle='#c98d4e';c.lineWidth=5;c.stroke();for(const [d,q] of [[3,'#0c6a38'],[0,'#2fbd5f']])for(const [a,b] of [[-27,4],[27,4],[-23,-20],[23,-20],[0,-31]]){c.strokeStyle=q;c.lineWidth=8;c.beginPath();c.moveTo(0,-9+d);c.quadraticCurveTo(a*.6,b*.5-14+d,a,b+d);c.stroke()}disc(-4,-4,4,'#7a470c');disc(5,-4,4,'#7a470c')}
  if(i===2){for(const [d,q] of [[3,'#d98200'],[0,'#ffb01f']]){c.strokeStyle=q;c.lineWidth=7;for(let k=0;k<8;k++){const a=k*TAU/8;c.beginPath();c.moveTo(Math.cos(a)*21,Math.sin(a)*21+d);c.lineTo(Math.cos(a)*27,Math.sin(a)*27+d);c.stroke()}}disc(0,3,16,'#d98200');disc(0,0,16,SUN);oval(-5,-6,5,3,'#fff6b8',-.6)}
  if(i===3){for(const [d,q] of [[4,'#b03a72'],[0,'#ff8fc0']]){c.fillStyle=q;c.beginPath();c.moveTo(0,23+d);c.lineTo(-27,-2+d);c.quadraticCurveTo(-26,-24+d,0,-25+d);c.quadraticCurveTo(26,-24+d,27,-2+d);c.closePath();c.fill();rr(-10,16+d,20,9,4);c.fill()}c.strokeStyle='#ffd3e6';c.lineWidth=3.5;for(const a of [-17,-6,6,17]){c.beginPath();c.moveTo(a*.2,16);c.lineTo(a,-15);c.stroke()}}
  if(i===4){c.strokeStyle='#8f1c10';c.lineWidth=5;for(const k of [-1,1])for(const j of [0,1,2]){c.beginPath();c.moveTo(k*14,8+j*3);c.lineTo(k*(27-j*4),12+j*6);c.stroke()}c.lineWidth=6;for(const k of [-1,1]){c.beginPath();c.moveTo(k*15,-2);c.lineTo(k*23,-14);c.stroke();disc(k*23,-18,8,'#ff5a3c');c.fillStyle='#8f1c10';c.beginPath();c.moveTo(k*23,-17);c.lineTo(k*17,-28);c.lineTo(k*27,-28);c.fill()}oval(0,8,19,14,'#8f1c10');oval(0,4,19,14,'#ff5a3c');for(const k of [-1,1]){disc(k*7,-4,5,'#fff');disc(k*7,-3,2.4,INK)}}
  if(i===5){star(0,4,29,'#5b2da8');star(0,0,29,'#a86bf0');star(-2,-3,14,'#d3a6ff')}
  if(i===6){for(const [d,q] of [[4,'#5a6f9a'],[0,'#cfe0ff']]){c.fillStyle=q;c.beginPath();c.arc(0,d,25,-1.15,1.15,true);c.arc(13,d,20,1.35,-1.35);c.closePath();c.fill()}disc(-15,-2,3.4,'#9db4de');disc(-9,12,2.6,'#9db4de')}
  if(i===7){c.fillStyle='#7a470c';c.beginPath();c.moveTo(-28,11);c.lineTo(28,11);c.lineTo(18,26);c.lineTo(-18,26);c.fill();c.fillStyle='#d98a3a';c.beginPath();c.moveTo(-28,8);c.lineTo(28,8);c.lineTo(18,21);c.lineTo(-18,21);c.fill();c.strokeStyle='#7a470c';c.lineWidth=4;c.beginPath();c.moveTo(0,8);c.lineTo(0,-28);c.stroke();c.fillStyle='#f0402e';c.beginPath();c.moveTo(4,-27);c.lineTo(24,1);c.lineTo(4,1);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(-4,-21);c.lineTo(-20,1);c.lineTo(-4,1);c.fill()}
  c.restore();
}
// et felt af træ, sten eller papir
function flugtKort(x,y,w,h,r,a,b){c.fillStyle='rgba(10,30,20,.25)';rr(x-w/2+4,y-h/2+11,w,h,r);c.fill();c.fillStyle=b;rr(x-w/2,y-h/2+6,w,h,r);c.fill();c.fillStyle=a;rr(x-w/2,y-h/2,w,h,r);c.fill()}
const flugtPerm=a=>a.length<2?[a]:a.flatMap((v,i)=>flugtPerm(a.filter((_,j)=>j!==i)).map(p=>[v,...p]));

// Hver gåde: spor(tekst til sporsiden), laas(tekst til låsesiden), lav(), tegn(p,s,erLaas), tryk(p,s,q) hvor q er i spillerens egne koordinater
const flugtG={
  totem:{navn:'Totempælen',spor:'Fortæl den anden, hvordan figurerne skal stå',laas:'Tryk på figurerne for at bytte. Den anden har sporene',
    lav(p){
      const S=shuffle([0,1,2,3,4,5,6,7]).slice(0,4),sol=shuffle([...S]),F=[],n=i=>flugtNavn[i],pl=(a,v)=>a.indexOf(v);p.S=S;p.sol=sol;
      for(const a of S)for(const b of S)if(a!==b){
        if(pl(sol,a)+1===pl(sol,b))F.push([a,b,`${flugtStor(n(a))} er lige til venstre for ${n(b)}`,q=>pl(q,a)+1===pl(q,b)]);
        if(pl(sol,a)<pl(sol,b))F.push([a,b,`${flugtStor(n(a))} er et sted til venstre for ${n(b)}`,q=>pl(q,a)<pl(q,b)]);
        if(Math.abs(pl(sol,a)-pl(sol,b))>1)F.push([a,b,`${flugtStor(n(a))} rører ikke ${n(b)}`,q=>Math.abs(pl(q,a)-pl(q,b))>1]);
      }
      for(const a of S){const k=pl(sol,a);F.push([a,-1,k===0||k===3?`${flugtStor(n(a))} står yderst`:`${flugtStor(n(a))} står ikke yderst`,q=>[0,3].includes(pl(q,a))===(k===0||k===3)])}
      let C=flugtPerm(S);p.L=[];for(let f=0;f<40;f++){C=flugtPerm(S);p.L=[];for(const q of shuffle([...F])){const D=C.filter(q[3]);if(D.length<C.length&&p.L.length<4){C=D;p.L.push(q)}if(C.length===1)break}if(C.length===1&&p.L.length>1)break}
      if(C.length>1)p.L=sol.slice(0,3).map((v,i)=>[v,-1,`${flugtStor(n(v))} er nummer ${i+1} fra venstre`,q=>q[i]===v]);
      p.v=[0,1,2,3].map(i=>S[(S.indexOf(sol[i])+1+flugtTal(3))%4]);p.nt=[-9,-9,-9,-9];
    },
    knap:{x:375,y:915,w:250,h:72,t:'Lås op'},
    tegn(p,s,l){
      if(!l){p.L.forEach((q,i)=>{const y=670+i*76;flugtKort(375,y,640,62,20,'#fff6dc','#d9bd84');flugtSym(q[0],92,y,21);if(q[1]>=0)flugtSym(q[1],658,y,21);text(q[2],375,y+1,p.L.some(z=>z[2].length>43)?20.5:22,'#5b3a12')});return}
      for(let i=0;i<4;i++){const x=132+i*162,k=1-elastic((T-p.nt[i])/.45);flugtKort(x,745,142,196,26,'#c98d4e','#7a470c');c.fillStyle='#edc48c';rr(x-57,665,114,150,20);c.fill();c.save();c.translate(0,k*30);flugtSym(p.v[i],x,734,42);c.restore();text(i+1,x,822,22,'#5b3a12')}
      knap(this.knap,SUN,'#a06c00',INK,false,32);
    },
    tryk(p,s,q){for(let i=0;i<4;i++)if(Math.abs(q.x-132-i*162)<74&&Math.abs(q.y-745)<104){p.v[i]=p.S[(p.S.indexOf(p.v[i])+1)%4];p.nt[i]=T;beep(420+p.S.indexOf(p.v[i])*90,.08,'triangle',.2);return}if(hit(this.knap,q))return p.v.every((v,i)=>v===p.sol[i])},
    loes:p=>p.v=[...p.sol]},
  reb:{navn:'Rebbroen',spor:'Læs oppefra. Den første regel, der passer, gælder',laas:'Fortæl om rebene, og skær så det rigtige over',
    lav(p){
      const vil=flugtTal(4);for(let f=0;f<300;f++){
        const R=p.R=Array.from({length:5},()=>flugtTal(5)),n=k=>R.filter(v=>v===k).length,K=shuffle([0,1,2,3,4]),pl=()=>1+flugtTal(5),P=shuffle([
          k=>[`Er der to eller flere ${flugtF[k][4]}, så skær det sidste ${flugtF[k][4]}`,n(k)>1,R.lastIndexOf(k)],
          k=>{const a=pl();return[`Er der ingen ${flugtF[k][4]} reb, så skær reb ${a}`,n(k)===0,a-1]},
          k=>{const a=pl();return[`Er det første reb ${flugtF[k][3]}, så skær reb ${a}`,R[0]===k,a-1]},
          k=>{const a=pl();return[`Er det sidste reb ${flugtF[k][3]}, så skær reb ${a}`,R[4]===k,a-1]},
          k=>[`Er der kun ét ${flugtF[k][3]} reb, så skær det`,n(k)===1,R.indexOf(k)]]).slice(0,3).map((g,i)=>g(K[i]));
        const e=pl();P.push([`Ellers skal I skære reb ${e}`,true,e-1]);p.L=P.map(q=>q[0]);const j=P.findIndex(q=>q[1]);p.sol=P[j][2];if(j===vil)break;
      }p.cut=-1},
    tegn(p,s,l){
      if(!l){p.L.forEach((t,i)=>{const y=670+i*76;flugtKort(375,y,660,62,20,'#fff6dc','#d9bd84');disc(80,y,19,'#c98d4e');text(i+1,80,y+1,22,'#fff');text(t,392,y+1,20.5,'#5b3a12')});return}
      flugtKort(375,650,690,30,12,'#a5672a','#6b3d10');flugtKort(375,945,690,30,12,'#a5672a','#6b3d10');
      p.R.forEach((v,i)=>{const x=115+i*130,w=Math.sin(T*2+i)*5;c.lineCap='round';for(const [d,q,b] of [[5,flugtF[v][2],24],[0,flugtF[v][1],22]]){c.strokeStyle=q;c.lineWidth=b;c.beginPath();if(p.cut===i){c.moveTo(x+d,664);c.lineTo(x+d+w,740);c.moveTo(x+d,930);c.lineTo(x+d-w,850)}else{c.moveTo(x+d,664);c.quadraticCurveTo(x+d+w*2,797,x+d,930)}c.stroke()}
        if(p.cut!==i){c.strokeStyle=flugtF[v][2];c.globalAlpha=.55;c.lineWidth=3;for(let y=690;y<920;y+=24){c.beginPath();c.moveTo(x-8+w*Math.sin((y-664)/266*Math.PI),y+7);c.lineTo(x+8+w*Math.sin((y-664)/266*Math.PI),y-7);c.stroke()}c.globalAlpha=1}
        disc(x,650,17,'#6b3d10');text(i+1,x,651,22,'#fff')})},
    tryk(p,s,q){if(q.y<620||q.y>965)return;const i=Math.round((q.x-115)/130);if(i<0||i>4||Math.abs(q.x-115-i*130)>62)return;p.cut=i;return i===p.sol},nyt:true,loes:p=>p.sol},
  skrin:{navn:'Kisten',spor:'Fortæl, hvad hver figur er værd',laas:'Regn koden ud. Den anden ved, hvad figurerne er værd',
    lav(p){p.S=shuffle([0,1,2,3,4,5,6,7]).slice(0,5);p.w=shuffle([1,2,3,4,5,6,7,8,9]).slice(0,5);p.E=[];const br={};while(p.E.length<3){const a=flugtTal(5),b=flugtTal(5),o=flugtTal(3),r=[p.w[a]+p.w[b],p.w[a]-p.w[b],p.w[a]*p.w[b]][o];if(r<0||r>9||a===b||br[a+'-'+b])continue;br[a+'-'+b]=1;p.E.push([a,b,o,r])}p.sol=p.E.map(e=>e[3]);p.v=[]},
    tast:i=>[111+(i%5)*132,840+(i/5|0)*92],
    tegn(p,s,l){
      if(!l){p.S.forEach((v,i)=>{const x=i<3?165+i*210:270+(i-3)*210,y=i<3?715:870;flugtKort(x,y,184,130,26,'#fff6dc','#d9bd84');flugtSym(v,x-40,y,35);text('=',x+16,y+1,34,'#a5814a');text(p.w[i],x+56,y+2,54,'#5b3a12')});return}
      p.E.forEach((e,i)=>{const x=145+i*230;flugtKort(x,700,212,150,26,'#c98d4e','#7a470c');flugtSym(p.S[e[0]],x-60,665,25);text(['+','−','×'][e[2]],x,665,40,'#fff');flugtSym(p.S[e[1]],x+60,665,25);c.fillStyle='#4a2a08';rr(x-36,702,72,62,14);c.fill();if(p.v[i]!==undefined)text(p.v[i],x,735,48,SUN);else if(p.v.length===i){c.globalAlpha=.5+.4*Math.sin(T*6);text('?',x,735,42,'#fff');c.globalAlpha=1}});
      for(let i=0;i<10;i++){const [x,y]=this.tast(i);knap({x,y,w:112,h:72,t:i},'#fff6dc','#a5814a','#5b3a12',false,38)}
    },
    tryk(p,s,q){for(let i=0;i<10;i++){const [x,y]=this.tast(i);if(Math.abs(q.x-x)<62&&Math.abs(q.y-y)<44){p.v.push(i);beep(500+i*40,.08,'triangle',.2);if(p.v.length<3)return;const ok=p.v.every((v,k)=>v===p.sol[k]);if(!ok)p.v=[];return ok}}if(q.y<780&&p.v.length){p.v.pop();beep(300,.08,'triangle',.15,220)}}},
  lab:{navn:'Labyrinten',spor:'Du ser murene. Guid den anden hen til skatten',laas:'Gå ved at trykke på feltet ved siden af. Murene er usynlige!',
    lav(p){const N=28;p.m=Array.from({length:N},()=>[false,false]);const set=new Set([0]),st=[0];while(st.length){const a=st[st.length-1],x=a%7,y=a/7|0,V=[[1,0],[-1,0],[0,1],[0,-1]].filter(([i,j])=>x+i>=0&&x+i<7&&y+j>=0&&y+j<4&&!set.has(a+i+j*7));if(!V.length){st.pop();continue}const [i,j]=V[flugtTal(V.length)],b=a+i+j*7;if(i)p.m[Math.min(a,b)][0]=true;else p.m[Math.min(a,b)][1]=true;set.add(b);st.push(b)}p.pos=p.st=21;p.maal=6;p.xy=[0,3];p.bump=null},
    fri(p,a,b){const x=a%7,X=b%7,d=Math.abs(x-X)+Math.abs((a/7|0)-(b/7|0));return d===1&&(x!==X?p.m[Math.min(a,b)][0]:p.m[Math.min(a,b)][1])},
    P:(x,y)=>[111+x*88,662+y*88],
    tegn(p,s,l){
      flugtKort(375,794,648,376,30,'#8fd06a','#3f7f2f');for(let i=0;i<28;i++){const [x,y]=this.P(i%7,i/7|0);c.fillStyle=(i%7+(i/7|0))%2?'#a8dd82':'#9ad674';rr(x-40,y-40,80,80,12);c.fill()}
      const [gx,gy]=this.P(p.maal%7,p.maal/7|0),[sx,sy]=this.P(p.st%7,p.st/7|0);c.strokeStyle='#fff';c.lineWidth=5;c.globalAlpha=.7;c.beginPath();c.arc(sx,sy,28,0,TAU);c.stroke();c.globalAlpha=1;
      c.fillStyle='#7a470c';rr(gx-27,gy-17,54,42,8);c.fill();c.fillStyle='#d98a3a';rr(gx-27,gy-23,54,42,8);c.fill();c.fillStyle='#7a470c';c.fillRect(gx-27,gy-6,54,5);disc(gx,gy-3,7,SUN);
      const mur=(i,r)=>{const [x,y]=this.P(i%7,i/7|0);c.lineCap='round';for(const [d,q,b] of [[5,'#4b5b50',13],[0,'#dfe8e2',13]]){c.strokeStyle=q;c.lineWidth=b;c.beginPath();if(r){c.moveTo(x-44,y+44+d);c.lineTo(x+44,y+44+d)}else{c.moveTo(x+44,y-44+d);c.lineTo(x+44,y+44+d)}c.stroke()}};
      if(!l)for(let i=0;i<28;i++){if(i%7<6&&!p.m[i][0])mur(i,0);if(i<21&&!p.m[i][1])mur(i,1)}
      else{p.xy[0]=lerp(p.xy[0],p.pos%7,.3);p.xy[1]=lerp(p.xy[1],p.pos/7|0,.3);const [x,y]=this.P(...p.xy);if(p.bump&&T-p.bump[2]<.8){c.globalAlpha=1-(T-p.bump[2])/.8;mur(p.bump[0],p.bump[1]);c.globalAlpha=1}for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=p.pos%7+i,b=(p.pos/7|0)+j;if(a<0||a>6||b<0||b>3)continue;const [u,v]=this.P(a,b);disc(u,v,8+2*Math.sin(T*5),'rgba(255,255,255,.75)')}blob(x,y,27,s,{rot:0,mood:p.bump&&T-p.bump[2]<.7?'svimmel':'glad'})}
    },
    tryk(p,s,q){const x=Math.round((q.x-111)/88),y=Math.round((q.y-662)/88);if(x<0||x>6||y<0||y>3)return;const a=p.pos,b=x+y*7;if(Math.abs(a%7-x)+Math.abs((a/7|0)-y)!==1)return;if(this.fri(p,a,b)){p.pos=b;beep(480,.07,'triangle',.2,620);if(b===p.maal)return true;return}p.bump=[Math.min(a,b),a%7===x?1:0,T];p.pos=p.st;return false}},
  trom:{navn:'Trommerne',spor:'Sig farverne i rækkefølge, når de lyser',laas:'Find trommen til hver farve, og slå i samme rækkefølge',
    lav(p){p.S=shuffle([0,1,2,3,4,5,6,7]).slice(0,5);p.C=shuffle([0,1,2,3,4]);p.sol=[];while(p.sol.length<5){const v=flugtTal(5);if(v!==p.sol[p.sol.length-1])p.sol.push(v)}p.v=0;p.t0=T;p.sl=[-9,-9,-9,-9,-9]},
    D:i=>i<3?[165+i*210,800]:[270+(i-3)*210,916],
    tegn(p,s,l){
      if(!l){const u=((T-p.t0)%6.4)/.9,i=Math.floor(u),on=i<5&&u%1<.72;for(let k=0;k<5;k++)disc(255+k*60,650,k===i&&on?14:9,k===i&&on?'#fff':'rgba(255,255,255,.4)');const f=on?flugtF[p.sol[i]]:null,z=on?1+.08*Math.sin(Math.min(1,u%1/.3)*Math.PI):.94;c.save();c.translate(375,800);c.scale(z,z);if(on)rays(0,0,190,f[1],.45,12,.8);disc(0,11,104,on?f[2]:'#53624f');disc(0,0,104,on?f[1]:'#7f907a');oval(-36,-48,30,17,'rgba(255,255,255,.6)',-.6);if(on)text(flugtStor(f[0]),0,6,40,p.sol[i]===2||p.sol[i]===3?INK:'#fff');c.restore();text(on?'Nummer '+(i+1):i>=5?'Forfra om lidt …':'',375,942,26,'#fff');return}
      flugtKort(375,675,660,76,24,'#fff6dc','#d9bd84');p.C.forEach((f,i)=>{const x=115+i*130;disc(x-27,678,20,flugtF[f][2]);disc(x-27,674,20,flugtF[f][1]);flugtSym(p.S[i],x+24,675,23)});
      const O=[2,0,4,1,3];for(let i=0;i<5;i++){const [x,y]=this.D(i),k=Math.exp(-9*(T-p.sl[O[i]]));c.fillStyle='#7a2a10';c.beginPath();c.ellipse(x,y+30,82,34,0,0,Math.PI);c.lineTo(x-82,y);c.lineTo(x+82,y);c.fill();c.strokeStyle='#ffcf8a';c.lineWidth=4;c.beginPath();for(let j=0;j<4;j++){c.moveTo(x-74+j*40,y+16+(j%3?14:0));c.lineTo(x-54+j*36,y+44)}c.stroke();oval(x,y+4,86,38,'#a5672a');oval(x,y-3+k*7,82,36,'#fff0d2');flugtSym(p.S[O[i]],x,y-4+k*7,26)}
      for(let i=0;i<5;i++)disc(315+i*30,738,8,i<p.v?SUN:'rgba(255,255,255,.4)');
    },
    tryk(p,s,q){const O=[2,0,4,1,3];for(let i=4;i>=0;i--){const [x,y]=this.D(i);if(Math.abs(q.x-x)<86&&Math.abs(q.y-y-8)<52){const k=O[i];p.sl[k]=T;beep(140+k*50,.22,'sine',.4,80+k*30);if(p.C[k]!==p.sol[p.v]){p.v=0;return false}p.v++;if(p.v===5)return true;return}}}},
  vaegt:{navn:'Vægten',spor:'Du kan se, hvor meget stenene vejer',laas:'Læg sten på, så vægten passer helt præcist',
    lav(p){p.S=shuffle([0,1,2,3,4,5,6,7]).slice(0,6);p.w=shuffle([1,2,3,4,5,6,7,8,9,10,11,12]).slice(0,6);p.maal=0;p.sol=shuffle([0,1,2,3,4,5]).slice(0,3);for(const i of p.sol)p.maal+=p.w[i];p.v=[0,0,0,0,0,0];p.til=0},
    knap:{x:620,y:930,w:180,h:72,t:'Vej!'},ST:i=>[95+i*112,825],
    tegn(p,s,l){
      const sten=(x,y,i,r)=>{c.fillStyle='rgba(10,30,20,.25)';oval(x+4,y+13,r*1.05,r*.9,'rgba(10,30,20,.25)');oval(x,y+7,r*1.04,r*.92,'#6d7a74');oval(x,y,r*1.04,r*.92,'#c9d4ce');flugtSym(p.S[i],x,y,r*.58)};
      if(!l){for(let i=0;i<6;i++){const x=165+(i%3)*210,y=715+(i/3|0)*160;flugtKort(x,y,190,140,26,'#fff6dc','#d9bd84');sten(x-38,y,i,40);text(p.w[i],x+50,y-8,50,'#5b3a12');text('kilo',x+50,y+34,20,'#a5814a')}return}
      p.til=lerp(p.til,p.dom||0,.12);c.save();c.translate(375,700);c.fillStyle='#7a470c';c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.lineTo(34,70);c.lineTo(-34,70);c.fill();c.rotate(p.til*.13);c.fillStyle='#7a470c';rr(-270,-8,540,22,11);c.fill();c.fillStyle='#d98a3a';rr(-270,-12,540,20,10);c.fill();
      for(const k of [-1,1]){c.save();c.translate(k*220,-6);c.rotate(-p.til*.13);oval(0,22,106,20,'#a06c00');oval(0,14,106,20,SUN);if(k<0){c.fillStyle='#53624f';rr(-55,-42,110,58,12);c.fill();c.fillStyle='#7f907a';rr(-55,-48,110,58,12);c.fill();text(p.maal+' kg',0,-18,30,'#fff')}else p.v.map((v,i)=>v?i:-1).filter(i=>i>=0).forEach((i,n,A)=>sten((n-(A.length-1)/2)*Math.min(46,170/A.length),-10,i,25));c.restore()}
      disc(0,0,15,SUN);c.restore();for(let i=0;i<6;i++){const [x,y]=this.ST(i);disc(x,y+4,46,'rgba(10,30,20,.25)');if(!p.v[i])sten(x,y,i,43)}knap(this.knap,SUN,'#a06c00',INK,false,32);text(p.dom?p.dom>0?'For tungt!':'For let!':'Tryk på stenene',270,932,26,'#fff');
    },
    tryk(p,s,q){for(let i=0;i<6;i++){const [x,y]=this.ST(i);if(Math.hypot(q.x-x,q.y-y)<54){p.v[i]^=1;p.dom=0;beep(p.v[i]?300:420,.1,'triangle',.22,p.v[i]?200:300);return}}if(hit(this.knap,q)){const d=p.v.reduce((a,v,i)=>a+v*p.w[i],0)-p.maal;p.dom=Math.sign(d);return d===0}}},
  stjer:{navn:'Stjernehimlen',spor:'Beskriv stjernebilledet, fra stjerne 1 til 5',laas:'Tryk på de fem stjerner i den rigtige rækkefølge',
    lav(p){p.N=[];for(let i=0;i<15;i++)p.N.push([135+(i%5)*120+rnd(-28,28),672+(i/5|0)*118+rnd(-24,24),flugtTal(3)]);const K=[flugtTal(15)];while(K.length<5){const a=K[K.length-1],V=[];for(let i=0;i<15;i++)if(!K.includes(i)&&Math.abs(i%5-a%5)<2&&Math.abs((i/5|0)-(a/5|0))<2)V.push(i);if(!V.length){K.length=1;K[0]=flugtTal(15);continue}K.push(V[flugtTal(V.length)])}p.sol=K;p.v=[]},
    tegn(p,s,l){c.fillStyle='#0b1440';rr(47,614,656,364,30);c.fill();c.fillStyle='#1b2a6b';rr(47,606,656,364,30);c.fill();for(let i=0;i<40;i++)disc(60+i*97%630,618+i*61%340,1.6,'rgba(255,255,255,.45)');
      const K=l?p.v:p.sol;c.strokeStyle='#8fd8ff';c.lineWidth=6;c.lineCap=c.lineJoin='round';c.beginPath();K.forEach((k,i)=>i?c.lineTo(p.N[k][0],p.N[k][1]):c.moveTo(p.N[k][0],p.N[k][1]));c.stroke();
      p.N.forEach(([x,y,f],i)=>{const n=K.indexOf(i),r=[17,24,30][f]*(1+.07*Math.sin(T*3+i*2))*(n<0?1:[1.75,1.35,1.15][f]);star(x,y+3,r,'#0b1440',i);star(x,y,r,n>=0?SUN:['#fff','#9be9fb','#ffb0c8'][f],i);if(n>=0){disc(x,y,13,'#1b2a6b');text(n+1,x,y+1,19,'#fff')}})},
    tryk(p,s,q){let b=-1,d=52;p.N.forEach(([x,y],i)=>{const e=Math.hypot(q.x-x,q.y-y);if(e<d){d=e;b=i}});if(b<0||p.v.includes(b))return;p.v.push(b);beep(600+p.v.length*110,.14,'sine',.2);if(b!==p.sol[p.v.length-1]){p.v=[];return false}if(p.v.length===5)return true}},
  hylde:{navn:'Hulemaleriet',faelles:true,spor:'Find de 3 steder, hvor jeres billeder er forskellige',
    lav(p){p.A=Array.from({length:15},()=>flugtTal(8));p.B=[...p.A];p.sol=shuffle(p.A.map((_,i)=>i)).slice(0,3).sort((a,b)=>a-b);for(const i of p.sol)p.B[i]=(p.B[i]+1+flugtTal(7))%8;p.v=[[],[]]},
    P:i=>[125+(i%5)*125,680+(i/5|0)*116],
    tegn(p,s){(s?p.B:p.A).forEach((v,i)=>{const [x,y]=this.P(i),on=p.v[s].includes(i);flugtKort(x,y,112,100,22,on?SUN:'#e8c79a',on?'#a06c00':'#94693a');flugtSym(v,x,y,34)})},
    tryk(p,s,q){for(let i=0;i<15;i++){const [x,y]=this.P(i);if(Math.abs(q.x-x)<61&&Math.abs(q.y-y)<56){const V=p.v[s],k=V.indexOf(i);if(k>=0)V.splice(k,1);else{if(V.length>2)V.shift();V.push(i)}beep(k<0?520:360,.08,'triangle',.2);if(p.v[0].length<3||p.v[1].length<3)return;const ok=p.v.every(V=>p.sol.every(i=>V.includes(i)));if(!ok)p.v=[[],[]];return ok}}}},
  komp:{navn:'Kompasset',faelles:true,spor:'Fortæl den anden, hvor deres pil skal pege hen',
    lav(p){p.R=[0,1].map(()=>shuffle([0,1,2,3,4,5,6,7]));p.sol=[flugtTal(8),flugtTal(8)];p.v=[-1,-1];p.a=[0,0];p.L=[0,1].map(s=>{const d=1+flugtTal(3),u=flugtTal(2),fra=p.R[s][(p.sol[s]+(u?-d:d)+8)%8];return[fra,d,u]})},
    tegn(p,s){
      const L=p.L[1-s],X=226,Y=800;disc(X,Y+9,176,'#6b3d10');disc(X,Y,176,'#c98d4e');disc(X,Y,122,'#fff6dc');
      p.R[s].forEach((v,i)=>{const a=i*TAU/8-Math.PI/2;if(p.v[s]===i)disc(X+Math.cos(a)*148,Y+Math.sin(a)*148,31,SUN);flugtSym(v,X+Math.cos(a)*148,Y+Math.sin(a)*148,22)});
      if(p.v[s]>=0){let d=p.v[s]*TAU/8-p.a[s];d-=Math.round(d/TAU)*TAU;p.a[s]+=d*.2}c.save();c.translate(X,Y);c.rotate(p.a[s]);for(const [d,q] of [[5,'rgba(60,30,0,.3)'],[0,COL[s]]]){c.fillStyle=q;c.beginPath();c.moveTo(0,-102+d);c.lineTo(24,0+d);c.lineTo(-24,0+d);c.fill()}c.fillStyle='#a9b5ae';c.beginPath();c.moveTo(0,80);c.lineTo(24,0);c.lineTo(-24,0);c.fill();disc(0,0,16,INK);c.restore();
      flugtKort(562,790,296,296,28,'#fff6dc','#d9bd84');text('Den andens pil',562,672,24,'#a5814a');text(L[1]===1?'1 skridt':L[1]+' skridt',562,716,38,'#5b3a12');text(L[2]?'med uret fra':'mod uret fra',562,758,28,'#5b3a12');flugtSym(L[0],562,836,44);text(flugtStor(flugtNavn[L[0]]),562,906,26,'#5b3a12')},
    tryk(p,s,q){const x=q.x-226,y=q.y-800,r=Math.hypot(x,y);if(r<40||r>190)return;p.v[s]=(Math.round((Math.atan2(y,x)+Math.PI/2)/(TAU/8))+8)%8;beep(440+p.v[s]*40,.08,'triangle',.2);if(p.v[1-s]<0)return;const ok=p.v[0]===p.sol[0]&&p.v[1]===p.sol[1];if(!ok)p.v=[-1,-1];return ok}}
};
const flugtB=[['#7ec850','#5da83a'],['#e9c46a','#d3a744'],['#5fb7c9','#4399ad'],['#b889d8','#9a68bf'],['#e88f6a','#cc6f4b'],['#6fae8f','#528f71'],['#d98aa5','#bd6a87']];
const flugt={name:'Flugten fra øen',rule:'Vulkanen er ved at vågne! Løs syv gåder, og ro væk. Du kan se det, den anden mangler at vide, så snak sammen! Et forkert svar koster tid.',goal:0,coop:true,tile:['#ff8a3c','#a8400f','#fff'],
  TID:540,N:7,
  init(){
    const F=['hylde','komp'],E=['totem','reb','skrin','lab','trom','vaegt','stjer'];
    // én fælles gåde i midten og seks, hvor rollerne skifter; de letteste kommer først
    this.plan=shuffle([...E]).slice(0,6);this.plan.splice(3,0,F[flugtTal(2)]);this.foerst=1-(this.foerst||0);this.i=-1;this.tid=this.TID;this.ph='ind';this.t=0;this.fejl=[9,9];this.ok=9;this.antalFejl=0;this.slut=null;this.ned=[null,null];this.ro=0;this.sidst=-1;this.aare=[9,9];this.flaade=0;this.fart=0;this.naeste();
  },
  naeste(){
    this.i++;this.t=0;this.v=0;if(this.i>=this.N){this.ph='ro';this.ro=0;this.sidst=-1;fx.pop('Ro på skift!','Ro på skift!',92,1.4);return}
    this.k=this.plan[this.i];this.g=flugtG[this.k];this.laas=(this.i+(this.i>3?1:0)+this.foerst)%2;this.p={};this.g.lav(this.p);this.ph='ind';
  },
  erLaas(s){return this.g.faelles||this.laas===s},
  down(p){
    const s=sideOf(p.y),q=own(p,s);if(this.slut)return;
    if(this.ph==='ro'){if(this.t<.5)return;this.aare[s]=0;if(this.sidst===s){this.fart*=.5;beep(150,.12,'sawtooth',.08,110);return}this.sidst=s;this.ro++;this.fart=Math.min(1,this.fart+.3);beep(260+s*70,.16,'sine',.25,520+s*70);fx.burst(s?W-140:140,s?430:570,8,['#fff','#9be9fb'],260,8);if(this.ro>=30)this.vundet();return}
    if(this.ph!=='gaade'||!this.erLaas(s)||q.y<598)return;const r=this.g.tryk(this.p,s,q);if(r===true)this.klaret();else if(r===false)this.forkert(s);
  },
  move(){},up(){},
  klaret(){this.ph='ud';this.t=0;this.ok=0;score[0]=score[1]=(this.i+1)*100;fx.pop('Løst!','Løst!',120,1);tune([523,659,784,1047],.09);both(()=>fx.confetti(375,500,16,0,1));fx.confetti(375,500,22,-Math.PI/2,800);fx.confetti(375,500,22,Math.PI/2,800)},
  forkert(s){this.antalFejl++;this.tid=Math.max(1,this.tid-15);this.fejl=[0,0];fx.shake=12;fx.pop('−15 sekunder','−15 sekunder',68,.9);beep(220,.4,'sawtooth',.15,90);if(this.g.nyt){this.ph='nyt';this.t=0}},
  vundet(){const t=Math.ceil(this.tid);score[0]=score[1]=this.N*100+t;this.slut={h:'I slap væk!',p:`Der var ${Math.floor(t/60)} minutter og ${t%60} sekunder tilbage, og I fik ${score[0]} point.`,ked:false};this.ph='vundet';this.t=0;tune([523,659,784,1047,1319],.1);fx.confetti(375,500,60,-Math.PI/2,1100);finish(3);overIn=2.6},
  tabt(){this.tid=0;this.slut={h:'Vulkanen vandt!',p:`I løste ${Math.min(this.i,this.N)} af ${this.N} gåder. Prøv igen, så går det hurtigere!`,ked:true};this.ph='tabt';this.t=0;fx.shake=30;beep(120,1.4,'sawtooth',.25,30);fx.burst(375,500,60,['#ff5a1f',SUN,'#7a1c08'],900,20);finish(3);overIn=2.4},
  update(dt){
    this.t+=dt;if(this.ph==='ind'&&this.t>.55)this.ph='gaade';
    if(this.ph==='ud'){if(this.t>1.25)this.naeste();return}
    if(this.ph==='nyt'&&this.t>.9){this.g.lav(this.p);this.ph='gaade'}
    const f=Math.ceil(this.tid);this.tid-=dt;const n=Math.ceil(this.tid);if(n!==f&&(n===120||n===60)){fx.pop(n===60?'1 minut!':'2 minutter!',n===60?'1 minut!':'2 minutter!',90,1.2);fx.shake=14;beep(90,.8,'sawtooth',.2,50)}if(n!==f&&n<=10&&n>0)beep(700,.07,'square',.08);if(this.tid<=0)this.tabt();
  },
  tick(dt){for(const s of [0,1]){this.fejl[s]+=dt;this.aare[s]+=dt}this.ok+=dt;if(this.ph==='ro'||this.ph==='vundet'){this.fart*=Math.exp(-.8*dt);this.flaade+=dt*(40+this.fart*420)}},
  // øen i midten med vulkanen, der vokser sig vredere
  midt(){
    const u=1-this.tid/this.TID;c.fillStyle='#0c6f94';c.fillRect(0,452,W,96);c.fillStyle='#1b9cc4';c.fillRect(0,458,W,84);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=4;c.lineCap='round';for(let i=0;i<9;i++){const x=(i*97+T*14)%820-30,y=470+i*37%60;c.beginPath();c.arc(x,y,9,Math.PI*1.1,Math.PI*1.9);c.stroke()}
    for(let i=0;i<=this.N;i++){const x=150+i*(450/this.N),d=i<this.i||i===this.i&&this.ph==='ud',nu=i===this.i;if(i<this.N){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=5;c.setLineDash([2,12]);c.beginPath();c.moveTo(x+20,500);c.lineTo(x+450/this.N-20,500);c.stroke();c.setLineDash([])}
      if(i===this.N){flugtSym(7,x+4,498,24);continue}const r=nu?21+Math.sin(T*5)*2:17;disc(x,505,r,d?'#0c6a38':nu?'#a06c00':'#6b5a35');disc(x,500,r,d?'#2fbd5f':nu?SUN:'#d9c08a');if(d){c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(x-7,500);c.lineTo(x-2,506);c.lineTo(x+8,493);c.stroke()}}
    const t=Math.max(0,Math.ceil(this.tid)),m=(t/60|0)+':'+String(t%60).padStart(2,'0'),z=t<=60?1+.08*Math.sin(T*8):1;both(()=>{c.save();c.translate(688,500);c.scale(z,z);c.fillStyle=t<=60?'#9c1c10':'#0c5a78';rr(-50,-25,100,54,18);c.fill();c.fillStyle=t<=60?'#f0402e':'#fff';rr(-50,-29,100,54,18);c.fill();text(m,0,0,34,t<=60?'#fff':INK);c.restore()});
  },
  draw(){
    if(this.ph==='ro'||this.ph==='vundet'||this.ph==='tabt'&&this.i>=this.N){this.hav();return}
    bg('flugt'+this.i,()=>{const [a,b]=flugtB[this.i%7];c.fillStyle=a;c.fillRect(0,0,W,H);both(()=>{c.fillStyle=b;for(let i=0;i<14;i++)for(let j=0;j<8;j++)if((i+j)%2){oval(i*60+10,560+j*62,17,10,b,.6)}for(const [x,r] of [[-6,1],[756,-1]]){for(let k=0;k<3;k++){c.save();c.translate(x,1010-k*150);c.rotate(r*(.75+k*.12));for(const [d,q] of [[6,'#0c5a33'],[0,k%2?'#25a150':'#1f8f47']]){c.fillStyle=q;c.beginPath();c.moveTo(0,d);c.quadraticCurveTo(-34,-34+d,0,-88+d);c.quadraticCurveTo(34,-34+d,0,d);c.fill()}c.restore()}}})});
    both(s=>{
      const l=this.erLaas(s),e=this.ph==='ind'?outBack(this.t/.55):this.ph==='ud'&&this.t>.85?1-smooth((this.t-.85)/.4):1,ry=this.fejl[s]<.45?Math.sin(this.fejl[s]*46)*10*(1-this.fejl[s]/.45):0;c.save();c.translate(ry,(1-e)*480);
      c.fillStyle='rgba(12,40,25,.38)';rr(26,558,698,436,38);c.fill();
      c.fillStyle=this.g.faelles?'#a06c00':DARK[s];rr(66,556,618,48,24);c.fill();c.fillStyle=this.g.faelles?'#ffb01f':COL[s];rr(66,550,618,48,24);c.fill();const tx=this.g.faelles||!l?this.g.spor:this.g.laas;text(tx,375,575,tx.length>54?20:22,this.g.faelles?INK:'#fff');
      this.g.tegn(this.p,s,l);c.restore();
    });
    this.midt();if(this.ph==='tabt'){c.globalAlpha=Math.min(.75,this.t*.5+.3);c.fillStyle='#ff4a14';c.fillRect(0,0,W,H);c.globalAlpha=1}
  },
  hav(){
    bg('flugthav',()=>{const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#1488b0');g.addColorStop(1,'#25b3d3');c.fillStyle=g;c.fillRect(0,0,W,H)});
    // øen med vulkanen glider bagud (mod venstre), mens flåden sejler mod højre
    c.lineCap='round';for(let i=0;i<34;i++){const x=W+60-((i*173+this.flaade*(1+i%3*.15))%(W+120)),y=20+i*61%960;c.strokeStyle=i%3?'rgba(255,255,255,.25)':'rgba(255,255,255,.5)';c.lineWidth=5;c.beginPath();c.moveTo(x-14,y);c.quadraticCurveTo(x,y-10,x+14,y);c.stroke()}
    const ox=60-this.ro*9;disc(ox,508,150,'#c79a45');disc(ox,500,150,'#f3d58a');disc(ox,500,118,'#4dae46');disc(ox,505,70,'#6b3d2a');disc(ox,500,66,'#8a5238');disc(ox,500,34+3*Math.sin(T*7),'#ff5a1f');disc(ox,500,20,SUN);for(let i=0;i<6;i++){const q=(T*.5+i/6)%1;c.globalAlpha=(1-q)*.5;disc(ox-20-q*70,500+Math.sin(i*2+T)*30,14+q*34,'#5b4a4a')}c.globalAlpha=1;
    const X=430+Math.sin(T*1.5)*6,Y=500+Math.sin(T*2)*5;c.save();c.translate(X,Y);c.rotate(Math.sin(T*1.8)*.03);c.fillStyle='rgba(5,60,90,.35)';rr(-104,-76,220,170,20);c.fill();for(let i=0;i<5;i++){c.fillStyle='#7a470c';rr(-110,-80+i*32+6,220,30,15);c.fill();c.fillStyle=i%2?'#d98a3a':'#e59c4e';rr(-110,-80+i*32,220,30,15);c.fill()}c.fillStyle='#fff6dc';c.fillStyle='#8a5312';c.fillRect(-58,-80,12,156);c.fillRect(48,-80,12,156);
    for(const s of [0,1]){const k=this.aare[s]<.35?Math.sin(this.aare[s]/.35*Math.PI):0,d=s?-1:1;c.save();c.translate(20,d*62);c.rotate(d*(.35-k*.9)+(s?Math.PI:0));c.strokeStyle='#7a470c';c.lineWidth=11;c.beginPath();c.moveTo(0,-14);c.lineTo(0,74);c.stroke();oval(0,90,17,28,DARK[s]);oval(0,86,17,28,COL[s]);c.restore();blob(-12,d*42,33,s,{mood:this.ph==='vundet'?'jubel':this.ph==='tabt'?'ked':k?'sur':'glad'})}c.restore();
    both(s=>{const min=this.ph==='ro'&&(this.sidst!==s),k=min?1+.04*Math.sin(T*8):1;c.fillStyle='rgba(5,60,90,.3)';rr(120,700,510,22,11);c.fill();c.fillStyle=SUN;rr(120,700,Math.max(22,510*this.ro/30),22,11);c.fill();c.save();c.translate(375,845);c.scale(k,k);knap({x:0,y:0,w:420,h:150,t:min?'Ro!':'Vent …'},min?'#fff':'rgba(255,255,255,.45)','rgba(5,60,90,.45)',min?DARK[s]:'#fff',this.aare[s]<.12,62);c.restore();
      const t=Math.max(0,Math.ceil(this.tid));text((t/60|0)+':'+String(t%60).padStart(2,'0'),375,955,34,'#fff')});
  },
  scene(){
    const u=T%3;oval(4,62,122,30,'#0c6f94');oval(0,54,118,30,'#25b3d3');oval(0,44,96,22,'#c79a45');oval(0,38,96,22,'#f3d58a');c.fillStyle='#5b2f1f';c.beginPath();c.moveTo(-66,38);c.lineTo(-20,-42);c.lineTo(20,-42);c.lineTo(66,38);c.fill();c.fillStyle='#8a5238';c.beginPath();c.moveTo(-66,34);c.lineTo(-20,-42);c.lineTo(8,-42);c.lineTo(30,34);c.fill();oval(0,-42,20,7,'#ff5a1f');c.fillStyle='#ff5a1f';c.beginPath();c.moveTo(-12,-42);c.lineTo(-18,-6+Math.sin(T*3)*4);c.quadraticCurveTo(-8,4,-4,-14);c.lineTo(4,-2);c.lineTo(12,-42);c.fill();
    for(let i=0;i<5;i++){const q=(T*.6+i/5)%1;c.globalAlpha=1-q;disc(Math.sin(i*2.4)*44*q,-48-q*46,8+q*12,i%2?SUN:'#6b5a5a')}c.globalAlpha=1;blob(-82,34-Math.abs(Math.sin(T*6))*8,24,0,{rot:0,mood:'bange',noShadow:true});blob(82,34-Math.abs(Math.sin(T*6+1))*8,24,1,{rot:0,mood:'bange',noShadow:true});
  }
};
