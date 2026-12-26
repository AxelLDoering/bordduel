// Håndbogen til Slimalarm. Siden kører på en telefon og skal kun kende nummeret, som maskinen viser.
let nr=10,del=null,M;try{nr=clamp(parseInt(sessionStorage.getItem('slimnr'))||10,10,99)}catch(e){}
let billeder=[];
// et lille billede i teksten: w x h i punkter, tegnet når siden er sat ind
function pic(w,h,fn){billeder.push([w,h,fn]);return `<canvas data-p="${billeder.length-1}" style="width:${w}px;height:${h}px" aria-hidden="true"></canvas>`}
const sym=(i,r=15)=>pic(r*2.6,r*2.6,()=>slimSym(i,r*1.3,r*1.3,r,'#6b3fd0'));
const cap=s=>s[0].toUpperCase()+s.slice(1);
const IKON={ventil(){disc(0,0,30,'#0c6a38');disc(0,-4,30,'#2fbd5f');disc(0,-4,14,'#fff');slimSym(0,0,-4,9,INK)},foder(){slimMonster(0,2,24,{o:3,t:0,p:1,b:0,f:0})},blink(){disc(-18,0,17,SUN);disc(18,0,17,'#22406b');slimSym(0,-18,0,8,'#fff')},
  stjerner(){c.fillStyle='#1c1140';rr(-34,-32,68,64,12);c.fill();for(const [x,y] of [[-18,-16],[6,-4],[18,16],[-10,18]])star(x,y,9,SUN)},bryg(){slimFlaske(2,0,6,27)},termo(){c.fillStyle='#2b1147';rr(-36,-24,72,48,12);c.fill();text('47°',2,1,30,'#ff9a4a')},
  ur(){disc(0,0,32,'#ff9a1f');disc(0,0,25,'#fffdf2');c.strokeStyle=INK;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,-16);c.lineTo(0,0);c.lineTo(11,6);c.stroke()},kontakt(){[-22,0,22].forEach((x,i)=>{c.fillStyle='#4d5a68';rr(x-9,-28,18,56,9);c.fill();disc(x,i%2?-17:17,8,i%2?'#46d62a':'#f0705e')})},
  barn(){disc(0,4,28,'#5da312');disc(0,0,28,'#b6f04a');disc(-10,-4,4,INK);disc(10,-4,4,INK);oval(0,11,7,8,'#5a0f1c')},roer(){slimRoer(-24,0,48,[3,2]);slimRoer(24,0,48,[1,2])}};
const TIP={ventil:'Husk at trykke på fluebenet, når alle tre ventiler står rigtigt.',foder:'Begynd altid med regel 1 for hvert monster, og stop ved den første, der passer.',blink:'Der er en lang pause, før lamperne begynder forfra.',stjerner:'To stjerner er nok til at finde det rigtige kort.',bryg:'Navnene ligner hinanden. Få det stavet!',termo:'Regn kun én gang. Bliver tallet lavere end 10, er det også fint.',ur:'Kig på den korte, tykke viser.',kontakt:'Serienummer, batterier, klistermærke og antenne sidder på det gule skilt nederst på maskinen.',barn:'Det bliver aldrig færdigt og græder igen senere. I har 30 sekunder hver gang.',roer:'Pilene viser, hvor vandet løber ind og ud. Rør uden for vejen er ligegyldige.'};
const SIDE={
  ventil:()=>`<p>Find ventilens farve til venstre og dens tegn foroven. Drej ventilen hen på tallet.</p><table><tr><th></th>${[0,1,2,3].map(s=>`<th>${sym(s)}</th>`).join('')}</tr>${M.ventil.map((r,f)=>`<tr><th class="f" style="background:${SLIMVF[f][1]};color:${f===1?INK:'#fff'}">${SLIMVF[f][0]}</th>${r.map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</table>`,
  foder:()=>`<p>Hvert monster skal have én slags mad. Brug den første regel, der passer.</p><ol>${M.foder.map((r,i)=>`<li><b class="nr">${i+1}</b><span>${r.k.length?'Monstret '+r.k.map(slimTraek).join(' og '):'Alle andre'}</span><strong>${SLIMMAD[r.mad]}</strong>${pic(40,40,()=>slimMad(r.mad,20,20,16))}</li>`).join('')}</ol>`,
  blink:()=>`<p>Tæl, hvor mange gange den venstre lampe blinker, og så den højre. Tryk på bogstavet.</p><table><tr><th></th>${[1,2,3,4].map(n=>`<th>Højre ${n}</th>`).join('')}</tr>${M.blink.map((r,i)=>`<tr><th>Venstre ${i+1}</th>${r.map(n=>`<td>${'ABCD'[n]}</td>`).join('')}</tr>`).join('')}</table>`,
  stjerner:()=>`<p>To stjerner lyser på maskinen. Find kortet, hvor begge er med, og tryk på de to stjerner, der mangler.</p><div class="kort">${M.stjerner.map(k=>`<div>${pic(132,132,()=>{c.fillStyle='#1c1140';rr(0,0,132,132,14);c.fill();for(let i=0;i<16;i++){const x=21+i%4*30,y=21+(i>>2)*30;k.includes(i)?star(x,y,14,SUN):disc(x,y,4,'#8f7fd0')}})}</div>`).join('')}</div>`,
  bryg:()=>`<p>Find navnet på brygget. Tryk på ingredienserne i rækkefølge.</p><ul>${M.bryg.map(q=>`<li><span><b>${q.n}</b></span><strong>${q.op.map(i=>SLIMING[i]).join(', ')}</strong></li>`).join('')}</ul>`,
  termo:()=>`<p>Find tegnet ved siden af termometeret. Regn på tallet, det viser fra start, og stil det på svaret.</p><ul>${M.termo.map((q,i)=>`<li>${sym(i)}<span>${slimTermoTekst(q)}</span></li>`).join('')}</ul>`,
  ur:()=>`<p>Find tegnet ved siden af uret. Stil den korte viser så mange timer frem eller tilbage.</p><ul>${M.ur.t.map((t,i)=>`<li>${sym(i)}<span>${Math.abs(t)} ${Math.abs(t)===1?'time':'timer'} ${t>0?'frem':'tilbage'}</span></li>`).join('')}</ul><p style="margin-top:14px"><b>Undtagelse:</b> Er kanten på uret ${M.ur.dob?'takket som et tandhjul':'glat og rund'}, skal I gå dobbelt så mange timer.</p>`,
  kontakt:()=>`<p>Kontakterne har numre fra 1 til 5. Passer sætningen ikke, skal kontakten stå modsat.</p><ol>${M.kontakt.map((q,i)=>`<li><b class="nr">${i+1}</b><span><b>${q.op?'OP':'NED'}</b>, hvis ${slimFaktaTekst(q)}</span></li>`).join('')}</ol><p style="margin-top:14px">Vokaler er A, E, I og U. Lige tal er 2, 4, 6 og 8. Nul batterier er et lige antal.</p>`,
  barn:()=>`<p>Når slimbarnet græder, viser det et tegn i en boble. Giv det legetøjet, før tiden løber ud.</p><ul>${M.barn.map((t,i)=>`<li>${sym(i)}<span>${cap(SLIMSYM[i])}</span><strong>${SLIMTING[t]}</strong>${pic(44,44,()=>slimTing(t,22,22,16))}</li>`).join('')}</ul>`,
  roer:()=>`<p>Find maskinens tegn. Drej rørene, så vandet løber præcis samme vej som på tegningen. Tryk så på fluebenet.</p><div class="kort" style="grid-template-columns:1fr">${M.roer.map((v,k)=>`<div>${sym(k)}${pic(250,170,()=>{const S=50,ox=25,oy=10;for(let i=0;i<12;i++){c.fillStyle='#fff';rr(ox+i%4*S+2,oy+(i>>2)*S+2,S-4,S-4,7);c.fill()}const sd=slimSider(v);v.forEach(([x,y],i)=>slimRoer(ox+x*S+S/2,oy+y*S+S/2,S,sd[i],0,'#4ab8ff','#1d6596'));for(const [x,y] of [[12,v[0][1]],[238,v[v.length-1][1]]]){c.fillStyle='#1d8fe0';c.beginPath();const Y=oy+y*S+S/2;c.moveTo(x-8,Y-10);c.lineTo(x+8,Y);c.lineTo(x-8,Y+10);c.fill()}})}</div>`).join('')}</div>`
};
function vis(top=true){
  M=slimBog(nr);billeder=[];$('hjem').hidden=!del;$('titel').hidden=!!del;
  $('main').innerHTML=del?`<section class="side"><h2>${SLIMDEL[del]}</h2>${SIDE[del]()}<p class="tip"><b>Tip:</b> ${TIP[del]}</p></section>`
    :`<h1>Håndbogen</h1><p class="intro">Skriv nummeret, som maskinen viser, øverst til højre. Spørg, hvilke dele der er på maskinen, og find dem her. Kig ikke på iPad'en!</p><div id="dele">${Object.keys(SLIMDEL).map(k=>`<button data-d="${k}">${pic(92,84,()=>{c.translate(46,42);IKON[k]()})}${SLIMDEL[k]}</button>`).join('')}</div>`;
  const d=Math.min(3,devicePixelRatio||1);for(const e of document.querySelectorAll('canvas[data-p]')){const [w,h,fn]=billeder[e.dataset.p];e.width=w*d;e.height=h*d;c=e.getContext('2d');c.scale(d,d);fn()}
  if(top)scrollTo(0,0);
}
const gaa=d=>{del=d;try{history.pushState({del:d},'')}catch(e){}vis()};
$('main').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)gaa(b.dataset.d)});
$('hjem').addEventListener('click',()=>gaa(null));
addEventListener('popstate',e=>{del=e.state&&e.state.del||null;vis()});
const N=$('nr');N.value=nr;N.addEventListener('focus',()=>{N.value=''});
N.addEventListener('input',()=>{N.value=N.value.replace(/\D/g,'');const n=+N.value;if(n>9&&n<100){nr=n;try{sessionStorage.setItem('slimnr',n)}catch(e){}N.blur();vis(false)}});
N.addEventListener('blur',()=>{N.value=nr});
vis();if(document.fonts&&document.fonts.ready)Promise.all([document.fonts.load('700 30px Fredoka'),document.fonts.load('500 18px Fredoka')]).then(()=>vis(false)).catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
