// ---------- Slimalarm: det, maskinen og håndbogen er fælles om ----------
// Et håndbogsnummer (10-99) giver altid de samme regler, så iPad'en og telefonen er enige uden at være forbundet.
function slimRng(f){let a=f*2654435761>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const SLIMSYM=['stjerne','hjerte','måne','lyn','trekant','dråbe'];
const SLIMMAD=['Ost','Sok','Fisk','Sæbe'],SLIMING=['Ost','Sok','Snot','Krudt','Fisk'],SLIMTING=['Bamse','Bold','Sut','Rangle'];
const SLIMDEL={ventil:'Ventiler',foder:'Fodring',blink:'Blinklys',stjerner:'Stjernekort',bryg:'Brygget',termo:'Termometer',ur:'Uret',kontakt:'Kontakter',barn:'Slimbarnet',roer:'Vandrør'};
const SLIMMRK=['en and','en banan','en støvle','en kaktus'];
function slimBog(nr){
  const R=f=>slimRng(nr*97+f),M={nr};
  const ind=(r,n)=>r()*n|0,bl=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ind(r,i+1);[a[i],a[j]]=[a[j],a[i]]}return a},op=n=>[...Array(n).keys()];
  let r=R(1);
  // ventiler: farve x symbol giver et tal fra 1 til 4
  M.ventil=op(4).map(()=>bl(r,[1,2,3,4]));
  // fodring: første regel, der passer
  r=R(2);const par=bl(r,[[['o',1],['t',0]],[['o',2],['b',1]],[['p',1],['t',1]],[['p',2],['b',0]],[['o',3],['p',0]],[['t',2],['b',1]],[['b',2],['p',1]]]).slice(0,2),en=[],br={};
  for(const q of bl(r,[['o',1],['o',2],['o',3],['t',0],['t',1],['t',2],['p',0],['p',1],['p',2],['b',0],['b',1],['b',2]]))if(!br[q[0]]&&en.length<3){br[q[0]]=1;en.push([q])}
  const mad=[...bl(r,op(4)),...bl(r,op(4))];M.foder=[...par,...en,[]].map((k,i)=>({k,mad:mad[i]}));
  // blinklys: antal blink i venstre x højre lampe giver en knap
  r=R(3);M.blink=op(4).map(()=>bl(r,op(4)));
  // stjernekort: otte kort på 4x4, hvor to stjerner altid peger på ét bestemt kort
  r=R(4);M.stjerner=[];while(M.stjerner.length<8){const k=bl(r,op(16)).slice(0,4).sort((a,b)=>a-b);if(M.stjerner.every(q=>q.filter(x=>k.includes(x)).length<2))M.stjerner.push(k);else if(r()<.002)M.stjerner=[]}
  // brygget: navne, der ligner hinanden
  r=R(5);M.bryg=bl(r,['Snask','Snusk','Snaks','Slask','Smask','Snurk','Slurk','Slubs','Snøft','Smøft','Slims','Snims']).slice(0,8).sort().map(n=>({n,op:bl(r,op(5)).slice(0,3)}));
  // termometer: et symbol giver en regneopgave
  r=R(6);M.termo=bl(r,op(6)).map(k=>({k,a:[7,12,15,18,21][ind(r,5)]}));
  // uret: et symbol giver antal timer; takket ramme betyder dobbelt
  r=R(7);{const t=bl(r,[1,2,3,4,5]),f=bl(r,[1,1,-1,-1]);M.ur={t:op(4).map(i=>t[i]*f[i]),dob:ind(r,2)}}
  // kontakter: regler om maskinens skilt
  r=R(8);M.kontakt=bl(r,op(8)).slice(0,5).map(k=>({k,x:k===4?ind(r,4):0,op:r()<.5}));
  // slimbarnet: et symbol giver et stykke legetøj
  r=R(9);{const t=[...bl(r,op(4)),...bl(r,op(4))];M.barn=op(6).map(i=>t[i])}
  // vandrør: fire tegninger af vej gennem 4x3 felter
  r=R(10);M.roer=[];while(M.roer.length<4){let x=0,y=ind(r,3);const v=[[x,y]],set=new Set([x+y*4]);let ok=true;while(ok){const n=bl(r,[[1,0],[0,1],[0,-1],[-1,0],[1,0]]).map(d=>[x+d[0],y+d[1]]).filter(([a,b])=>a>=0&&b>=0&&b<3&&(a<4)&&!set.has(a+b*4));if(x===3&&(r()<.6||!n.length))break;if(!n.length){ok=false;break}[x,y]=n[0];set.add(x+y*4);v.push([x,y])}if(ok&&v.length>5&&v.length<11&&!M.roer.some(q=>q.join()===v.join()))M.roer.push(v)}
  return M;
}
// ---- reglerne som tekst og som svar ----
const slimTraek=([f,v])=>({o:['','har ét øje','har to øjne','har tre øjne'],t:['har horn','har antenner','har hår'],p:['er ensfarvet','er prikket','er stribet'],b:['har spidse tænder','rækker tunge','smiler']})[f][v];
const slimFoder=(M,m)=>M.foder.find(r=>r.k.every(([f,v])=>m[f]===v)).mad;
const slimTermoTekst=q=>[`Læg ${q.a} til`,`Træk ${q.a} fra`,'Byt om på de to cifre','Læg de to cifre sammen','Gå op til det næste tal i 10-tabellen','Halvér tallet'][q.k];
const slimTermo=(q,n)=>[n+q.a,n-q.a,n%10*10+(n/10|0),(n/10|0)+n%10,(n/10|0)*10+10,n/2][q.k];
const slimUr=(M,m)=>((m.t-1+M.ur.t[m.s]*(m.tak===M.ur.dob?2:1))%12+12)%12+1;
const slimFakta=[f=>f.sn[3]%2===0,f=>'AEIU'.includes(f.sn[0]),f=>f.bat>2,f=>f.bat%2===1,(f,x)=>f.mrk===x,f=>+f.sn[1]>5,f=>+f.sn[1]>+f.sn[3],f=>f.ant];
const slimFaktaTekst=q=>['serienummeret ender på et lige tal','serienummeret begynder med en vokal','der er mere end 2 batterier','der er et ulige antal batterier','klistermærket er '+SLIMMRK[q.x],'det første tal i serienummeret er større end 5','det første tal i serienummeret er større end det sidste','maskinen har en antenne'][q.k];
const slimKontakt=(M,f)=>M.kontakt.map(q=>slimFakta[q.k](f,q.x)?q.op:!q.op);

// ---- tegninger ----
function slimSym(i,x,y,r,col){
  c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();
  if(i===0){c.restore();star(x,y,r*1.1,col);return}
  if(i===1){c.moveTo(0,r*.9);c.bezierCurveTo(-r*1.6,-r*.2,-r*.7,-r*1.25,0,-r*.4);c.bezierCurveTo(r*.7,-r*1.25,r*1.6,-r*.2,0,r*.9)}
  if(i===2){c.arc(0,0,r,.6,TAU-.6);c.quadraticCurveTo(-r*.35,0,Math.cos(.6)*r,Math.sin(.6)*r)}
  if(i===3){[[.25,-1.1],[-.7,.15],[-.08,.15],[-.3,1.1],[.7,-.25],[.08,-.25]].forEach(p=>c.lineTo(p[0]*r,p[1]*r))}
  if(i===4){c.moveTo(0,-r);c.lineTo(r,r*.8);c.lineTo(-r,r*.8)}
  if(i===5){c.moveTo(0,-r*1.1);c.bezierCurveTo(r*.3,-r*.4,r*.85,0,r*.75,r*.4);c.arc(0,r*.35,r*.75,0,Math.PI);c.bezierCurveTo(-r*.85,0,-r*.3,-r*.4,0,-r*1.1)}
  c.closePath();c.fill();c.restore();
}
const SLIMMON=[['#7ee04b','#3c8f1c'],['#ff8fc0','#b8407c'],['#a98bf5','#5a3bb0'],['#ffab3d','#b86400']];
function slimMonster(x,y,r,m,glad=0){
  const [A,B]=SLIMMON[m.f];c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';
  if(m.t===0)for(const k of [-1,1]){c.fillStyle='#fff3cf';c.beginPath();c.moveTo(k*r*.3,-r*.8);c.lineTo(k*r*.85,-r*1.4);c.lineTo(k*r*.8,-r*.45);c.fill()}
  if(m.t===1)for(const k of [-1,1]){c.strokeStyle=B;c.lineWidth=r*.12;c.beginPath();c.moveTo(k*r*.25,-r*.8);c.lineTo(k*r*.5,-r*1.3);c.stroke();disc(k*r*.5,-r*1.35,r*.17,SUN)}
  if(m.t===2){c.strokeStyle=B;c.lineWidth=r*.16;c.beginPath();for(const k of [-.6,-.2,.2,.6]){c.moveTo(k*r*.7,-r*.8);c.lineTo(k*r,-r*1.35)}c.stroke()}
  disc(0,r*.12,r,B);disc(0,0,r,A);c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();
  if(m.p===1)for(const [a,b] of [[-.7,.5],[-.35,.8],[.7,.45],[.4,.8],[-.75,-.35],[.78,-.3],[0,-.82]])disc(a*r,b*r,r*.15,B);
  if(m.p===2){c.strokeStyle=B;c.lineWidth=r*.15;c.beginPath();for(const k of [-1.2,-.8,.75,1.15]){c.moveTo(-r,k*r+r*.3);c.lineTo(r,k*r-r*.3)}c.stroke()}
  c.restore();const E={1:[0],2:[-.34,.34],3:[-.5,0,.5]}[m.o],er=m.o===1?.34:m.o===2?.28:.22;for(const e of E){disc(e*r,-r*.2,er*r,'#fff');disc(e*r,-r*.17,er*r*.5,INK)}
  if(glad){c.fillStyle='#5a0f1c';c.beginPath();c.arc(0,r*.3,r*.36,0,Math.PI);c.fill()}
  else if(m.b===0){c.fillStyle='#5a0f1c';rr(-r*.42,r*.25,r*.84,r*.34,r*.1);c.fill();c.fillStyle='#fff';c.beginPath();for(let i=0;i<4;i++){const a=(-.42+i*.21)*r;c.moveTo(a,r*.25);c.lineTo(a+r*.21,r*.25);c.lineTo(a+r*.105,r*.48)}c.fill()}
  else if(m.b===1){c.strokeStyle='#5a0f1c';c.lineWidth=r*.1;c.beginPath();c.moveTo(-r*.32,r*.32);c.lineTo(r*.32,r*.32);c.stroke();c.fillStyle='#ff4d6d';rr(-r*.02,r*.34,r*.28,r*.38,r*.13);c.fill()}
  else{c.strokeStyle='#5a0f1c';c.lineWidth=r*.1;c.beginPath();c.arc(0,r*.16,r*.32,.25,Math.PI-.25);c.stroke()}
  c.restore();
}
function slimFlaske(i,x,y,r){
  const F=['#ffd21f','#6fb0ff','#7ee04b','#5b5f6b','#ff9a6b'][i];c.fillStyle='#e8f4ff';rr(x-r*.32,y-r*1.15,r*.64,r*.7,r*.15);c.fill();c.fillStyle='#a5713a';rr(x-r*.26,y-r*1.35,r*.52,r*.35,r*.1);c.fill();disc(x,y+r*.1,r*.85,'rgba(12,61,39,.3)');disc(x,y,r*.85,'#e8f4ff');disc(x,y,r*.7,F);
  c.save();c.translate(x,y);const D=INK;c.fillStyle=D;c.strokeStyle=D;c.lineWidth=r*.12;c.lineCap='round';c.beginPath();
  if(i===0){c.moveTo(-r*.4,r*.22);c.lineTo(r*.4,r*.22);c.lineTo(r*.4,-r*.05);c.lineTo(-r*.4,-r*.05);c.lineTo(r*.2,-r*.35);c.lineTo(r*.4,-r*.05);c.stroke()}
  if(i===1){c.moveTo(-r*.12,-r*.38);c.lineTo(r*.18,-r*.38);c.lineTo(r*.18,r*.1);c.lineTo(-r*.25,r*.35);c.lineTo(-r*.38,r*.15);c.lineTo(-r*.12,-r*.02);c.closePath();c.stroke()}
  if(i===2){c.moveTo(0,-r*.4);c.bezierCurveTo(r*.1,-r*.1,r*.32,0,r*.26,r*.18);c.arc(0,r*.15,r*.27,0,Math.PI);c.bezierCurveTo(-r*.32,0,-r*.1,-r*.1,0,-r*.4);c.fill()}
  if(i===3){c.arc(-r*.05,r*.08,r*.3,0,TAU);c.fill();c.beginPath();c.moveTo(r*.12,-r*.15);c.lineTo(r*.35,-r*.42);c.stroke();}
  if(i===4){c.ellipse(-r*.08,0,r*.32,r*.2,0,0,TAU);c.fill();c.beginPath();c.moveTo(r*.18,0);c.lineTo(r*.45,-r*.2);c.lineTo(r*.45,r*.2);c.fill()}
  c.restore();
}
function slimMad(i,x,y,r){
  c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';
  if(i===0){c.fillStyle='#ffc21f';c.beginPath();c.moveTo(-r,r*.6);c.lineTo(r,r*.6);c.lineTo(r,0);c.lineTo(r*.3,-r*.7);c.lineTo(-r,0);c.fill();c.fillStyle='#d99a00';disc(-r*.35,r*.3,r*.16,'#d99a00');disc(r*.35,r*.2,r*.2,'#d99a00')}
  if(i===1){c.strokeStyle='#e84a5f';c.lineWidth=r*.62;c.beginPath();c.moveTo(r*.2,-r*.6);c.lineTo(r*.2,r*.3);c.lineTo(-r*.5,r*.5);c.stroke();c.strokeStyle='#fff';c.lineWidth=r*.2;c.beginPath();c.moveTo(-r*.05,-r*.45);c.lineTo(r*.45,-r*.45);c.stroke()}
  if(i===2){oval(-r*.15,0,r*.72,r*.46,'#4aa8e8');c.fillStyle='#4aa8e8';c.beginPath();c.moveTo(r*.4,0);c.lineTo(r,-r*.5);c.lineTo(r,r*.5);c.fill();disc(-r*.5,-r*.1,r*.12,INK)}
  if(i===3){c.fillStyle='#ff9fcb';rr(-r*.85,-r*.45,r*1.7,r,r*.35);c.fill();disc(-r*.5,-r*.55,r*.26,'#fff');disc(-r*.1,-r*.7,r*.2,'#fff');disc(r*.3,-r*.55,r*.24,'#fff')}
  c.restore();
}
function slimTing(i,x,y,r){
  c.save();c.translate(x,y);c.lineCap='round';
  if(i===0){for(const k of [-1,1])disc(k*r*.6,-r*.6,r*.32,'#8a5312');disc(0,0,r*.85,'#b8732a');oval(0,r*.3,r*.42,r*.32,'#f2d3a0');disc(-r*.3,-r*.15,r*.1,INK);disc(r*.3,-r*.15,r*.1,INK);disc(0,r*.18,r*.13,INK)}
  if(i===1){disc(0,0,r*.9,'#ff5a4a');c.save();c.beginPath();c.arc(0,0,r*.9,0,TAU);c.clip();c.rotate(-.4);c.fillStyle='#fff';c.fillRect(-r,-r*.3,r*2,r*.6);c.restore();star(0,0,r*.42,'#1d6bf0');oval(-r*.35,-r*.5,r*.2,r*.1,'rgba(255,255,255,.8)',-.5)}
  if(i===2){c.strokeStyle='#6fb0ff';c.lineWidth=r*.22;c.beginPath();c.arc(0,r*.5,r*.38,0,TAU);c.stroke();oval(0,r*.05,r*.8,r*.3,'#ff8fc0');oval(0,-r*.45,r*.3,r*.42,'#f0b98a')}
  if(i===3){c.strokeStyle='#a5713a';c.lineWidth=r*.24;c.beginPath();c.moveTo(0,0);c.lineTo(r*.5,r*.9);c.stroke();disc(-r*.15,-r*.25,r*.62,'#9b4be0');star(-r*.15,-r*.25,r*.36,SUN)}
  c.restore();
}
function slimMrk(i,x,y,r){
  c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';disc(0,0,r*1.25,'#fff');
  if(i===0){oval(r*.05,r*.3,r*.75,r*.45,SUN);disc(-r*.35,-r*.3,r*.4,SUN);disc(-r*.42,-r*.4,r*.08,INK);c.fillStyle='#ff8a1f';c.beginPath();c.moveTo(-r*.7,-r*.35);c.lineTo(-r*1.05,-r*.18);c.lineTo(-r*.68,-r*.1);c.fill()}
  if(i===1){c.strokeStyle='#8a5312';c.lineWidth=r*.52;c.beginPath();c.arc(-r*.1,-r*.5,r*.95,.35,1.75);c.stroke();c.strokeStyle='#ffd21f';c.lineWidth=r*.4;c.stroke()}
  if(i===2){c.fillStyle='#1fa552';c.beginPath();c.moveTo(-r*.5,-r*.9);c.lineTo(r*.1,-r*.9);c.lineTo(r*.1,r*.1);c.lineTo(r*.8,r*.35);c.lineTo(r*.8,r*.75);c.lineTo(-r*.5,r*.75);c.fill();c.fillStyle='#0c6a38';c.fillRect(-r*.5,r*.6,r*1.3,r*.2)}
  if(i===3){c.strokeStyle='#22a957';c.lineWidth=r*.42;c.beginPath();c.moveTo(0,r*.5);c.lineTo(0,-r*.7);c.moveTo(-r*.55,-r*.3);c.lineTo(-r*.55,r*.05);c.lineTo(0,r*.05);c.moveTo(r*.55,-r*.45);c.lineTo(r*.55,-r*.1);c.lineTo(0,-r*.1);c.stroke();c.fillStyle='#c8643a';rr(-r*.5,r*.45,r,r*.5,r*.1);c.fill()}
  c.restore();
}
// et rør: hvilke sider det åbner mod. 0 op, 1 højre, 2 ned, 3 venstre
function slimRoer(x,y,s,sider,a=0,col='#8fa6b8',deep='#4d6172'){
  c.save();c.translate(x,y);c.rotate(a);c.lineCap='butt';c.lineJoin='round';const D=[[0,-1],[1,0],[0,1],[-1,0]],h=s/2;
  for(const [C,w] of [[deep,s*.44],[col,s*.3]]){c.strokeStyle=C;c.lineWidth=w;c.beginPath();c.moveTo(D[sider[0]][0]*h,D[sider[0]][1]*h);c.quadraticCurveTo(0,0,D[sider[1]][0]*h,D[sider[1]][1]*h);c.stroke()}c.restore();
}
// siderne, som hvert felt på en vej åbner mod
const slimSider=v=>v.map(([x,y],i)=>{const d=(a,b)=>b[0]>a[0]?1:b[0]<a[0]?3:b[1]>a[1]?2:0;return[i?d(v[i],v[i-1]):3,i<v.length-1?d(v[i],v[i+1]):1]});
const SLIMVF=[['Rød','#f0402e','#9c1c10'],['Gul','#ffd21f','#b88700'],['Grøn','#2fbd5f','#0c6a38'],['Blå','#1d6bf0','#0f3f9e']];
