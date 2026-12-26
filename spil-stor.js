// Fælles hjælpere til de store turbaserede spil. Skal indlæses før spil-oe, -bygger, -handel, -byer, -ord og -kamp.
const stor={
  init(g){barInit(g);g.vt=g.turn;g.tryk=null;g.nyTur=T},
  tick(g,dt){barTick(g,dt);g.vt+=(g.turn-g.vt)*(1-Math.exp(-9*dt));if(Math.abs(g.vt-g.turn)<.002)g.vt=g.turn},
  // tegner noget på brættet, så det vender rigtigt for den, der har turen
  vend(g,x,y,fn){c.save();c.translate(x,y);c.rotate(g.vt*Math.PI);fn();c.restore()},
  // tegner i den ene spillers eget koordinatsystem
  side(s,fn){c.save();if(s){c.translate(W,H);c.rotate(Math.PI)}fn();c.restore()},
  // knapper: g.knapper() giver [{id,x,y,w,h,t,col,deep,fg,fs,off}] set fra den, der har turen
  down(g,p){if(g.tryk||g.done)return false;const q=own(p,g.turn),b=g.knapper().find(b=>Math.abs(q.x-b.x)<b.w/2+3&&Math.abs(q.y-b.y)<b.h/2+6);if(!b)return false;g.tryk={p:p.id,id:b.id,inde:true,b,s:g.turn};return true},
  move(g,p){if(!g.tryk||g.tryk.p!==p.id)return false;const q=own(p,g.tryk.s),b=g.tryk.b;g.tryk.inde=Math.abs(q.x-b.x)<b.w/2+18&&Math.abs(q.y-b.y)<b.h/2+18;return true},
  up(g,p,cancel){const t=g.tryk;if(!t||t.p!==p.id)return false;g.tryk=null;if(cancel||!t.inde||t.s!==g.turn||g.done)return true;const b=g.knapper().find(b=>b.id===t.id);if(b&&b.off)beep(160,.12,'sawtooth',.1);else if(b){beep(480,.06,'triangle',.18,640);g.valgKnap(b.id)}return true},
  knapper(g){if(g.done)return;stor.side(g.turn,()=>{for(const b of g.knapper()){c.globalAlpha=b.off?.45:1;const ned=g.tryk&&g.tryk.id===b.id&&g.tryk.inde;stor.knap(b,ned)}c.globalAlpha=1})},
  knap(b,ned){const d=ned?5:0,r=Math.min(20,b.h/2),x=b.x-b.w/2,y=b.y-b.h/2;c.fillStyle=b.deep||'rgba(5,30,20,.45)';rr(x,y+6,b.w,b.h,r);c.fill();c.fillStyle=b.col||'#fff';rr(x,y+d,b.w,b.h,r);c.fill();
    if(b.tegn){c.save();c.translate(b.x,b.y+d);b.tegn();c.restore()}else stor.passer(b.t,b.x,b.y+d+1,b.w-14,b.fs||24,b.fg||INK)},
  // tekst, der skrumper, hvis den er for bred
  passer(s,x,y,w,size,col,align){c.font='700 '+size+'px '+FONT;const m=c.measureText(s).width;text(s,x,y,m>w?size*w/m:size,col,align)},
  moent(x,y,r,t){disc(x,y+r*.2,r,'#b87900');disc(x,y,r,SUN);c.strokeStyle='#e0a400';c.lineWidth=r*.16;c.beginPath();c.arc(x,y,r*.72,0,TAU);c.stroke();oval(x-r*.35,y-r*.42,r*.26,r*.13,'rgba(255,255,255,.8)',-.6);if(t!==undefined)text(t,x,y+r*.08,r*1.15,'#7a4b00')},
  terning(x,y,r,n,a,col='#fff',prik='#2a1a4d'){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='rgba(10,20,40,.35)';rr(-r+r*.12,-r+r*.25,r*2,r*2,r*.5);c.fill();c.fillStyle='rgba(0,0,0,.25)';rr(-r,-r+r*.14,r*2,r*2,r*.5);c.fill();c.fillStyle=col;rr(-r,-r,r*2,r*1.96,r*.5);c.fill();const d=r*.5;for(const [px,py] of [[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]][n])disc(px*d,py*d,r*.19,prik);c.restore()},
  // tilfældighed med frø, så baggrunde kan gentegnes ens
  froe(n){let a=n*7919+13;return()=>{a=(a*16807)%2147483647;return a/2147483647}},
  boelger(y0,y1,a,b,n=1){const r=stor.froe(n);c.fillStyle=a;c.fillRect(0,y0,W,y1-y0);c.strokeStyle=b;c.lineWidth=4;c.lineCap='round';for(let i=0;i<(y1-y0)/9;i++){const x=r()*W,y=y0+r()*(y1-y0),w=9+r()*7;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w/2,y-7,x,y);c.quadraticCurveTo(x+w/2,y+7,x+w,y);c.stroke()}},
  skib(x,y,k,s,a=0){c.save();c.translate(x,y);c.scale(k,k);c.rotate(a);oval(0,17,34,9,'rgba(0,30,70,.25)');c.fillStyle='#6b3d12';c.beginPath();c.moveTo(-32,2);c.lineTo(32,2);c.quadraticCurveTo(24,20,12,20);c.lineTo(-14,20);c.quadraticCurveTo(-28,18,-32,2);c.fill();c.fillStyle='#a8672a';c.fillRect(-31,0,62,6);c.fillStyle='#5a3210';c.fillRect(-2,-40,4,42);const vaj=RM?0:Math.sin(T*3)*3,col=s<0?'#2b2b38':COL[s],lit=s<0?'#4a4a5c':LITE[s];c.fillStyle=col;c.beginPath();c.moveTo(3,-38);c.quadraticCurveTo(34+vaj,-24,26,-6);c.lineTo(3,-6);c.fill();c.fillStyle=lit;c.beginPath();c.moveTo(-4,-32);c.quadraticCurveTo(-25-vaj,-18,-22,-6);c.lineTo(-4,-6);c.fill();if(s<0){disc(14,-20,6,'#fff');c.fillStyle='#fff';c.fillRect(10,-17,8,6);disc(12,-20,1.8,'#2b2b38');disc(16,-20,1.8,'#2b2b38')}c.restore()}
};
