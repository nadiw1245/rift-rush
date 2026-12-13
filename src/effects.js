// effects.js
'use strict';
// All motion uses the same fixed tick as combat. The HUD stays outside the camera transform.
let stageScene=null,focusX=640,zoom=1,punchIn=0,spotlight=null,crack=null,drops=[],stains=[];
function resetCamera(){focusX=640;zoom=1;punchIn=0;spotlight=crack=null;}
function clearBlood(){drops=[];stains=[];}
function halo(x,y,r,c1,c2){
  const aura=ctx.createRadialGradient(x,y,0,x,y,r);
  aura.addColorStop(0,c1);aura.addColorStop(1,c2);ctx.fillStyle=aura;
  ctx.fillRect(x-r,y-r,r*2,r*2);
}
function actionFX(type,e){
  if(type==='super'){
    spotlight={p:e,ttl:26};punchIn=.05;
  }
  if(type==='break'){crack={...e,ttl:24};punchIn=.105;}
  if(type==='hit'){
    punchIn=e.lethal?.136:e.weapon||e.big?.076:e.damage>8?.043:.014;
    if(prefs.blood&&e.weapon&&e.damage>0&&e.wound)woundFX(e);
  }
}
// A cosmetic random stream keeps the blood setting independent of CPU decisions.
let spraySeed=287543;
function variation(){
  spraySeed=(Math.imul(1664525,spraySeed)+1013904223)>>>0;
  return spraySeed/4294967296;
}
function woundFX(e){
  const light=prefs.blood===1,slice=e.wound==='slice',blunt=e.wound==='impact';
  const angle=blunt?.18:slice?-.39:e.part===2?-.52:.51;
  const base=blunt?3:slice?16:8;
  const count=Math.max(1,Math.round(base*(light?.38:1)*(.8+.4*variation())));
  const tilt=angle+.25*(variation()-.5);
  const length=blunt?3:slice?24:11;
  for(let i=0;i<count;i++){
    const distance=length*(variation()-.42);
    const arc=tilt+(variation()+variation()-1)*(blunt?1.45:.88);
    const speed=(blunt?4.2:slice?11.4:8.9)*(.15+variation()**1.45);
    const size=(light?.72:1)*(blunt?.82:1)*(.62+variation()**2*2.25);
    const x=e.x+e.side*Math.cos(tilt)*distance,y=e.y+Math.sin(tilt)*distance+(variation()-.5)*7;
    drops.push({x,y,dx:e.side*(Math.cos(arc)*speed+.4),dy:Math.sin(arc)*speed+variation()*2.6,
      r:size,age:0,drag:.924+.05*variation(),depth:variation()*17-5,
      color:variation()<.55?'#8c0c19':variation()<.6?'#b1111f':'#5a0710'});
  }
}
function advanceActionFX(){
  punchIn*=.87;
  if(spotlight&&--spotlight.ttl<1)spotlight=null;
  if(crack&&--crack.ttl<1)crack=null;
  drops=drops.filter(d=>{
    d.age++;d.x+=d.dx;d.y+=d.dy;d.dx*=d.drag;d.dy=d.dy*d.drag-.54;
    if(d.x<0||d.x>1280)return false;
    if(d.y> -d.depth)return d.age<60;
    if(prefs.blood===2&&d.r>1.47){
      const life=150+Math.floor(variation()*95);
      stains.push({x:d.x,y:d.depth,r:d.r*1.32,t:life,life,color:d.color,seed:variation()*rad});
    }
    return false;
  });
  if(stains.length)stains=stains.filter(d=>--d.t>0).slice(-45);
}
function drawBlood(ground){
  const list=ground?stains:drops;
  if(!prefs.blood||!list.length||ground&&prefs.blood!==2)return;
  ctx.save();
  for(const d of list){
    if(ground){
      ctx.globalAlpha=.74*clamp(d.t/91,0,1);
      const x=d.x,y=floor+d.y,spread=.6+.4*clamp((d.life-d.t)/5,0,1);
      ctx.fillStyle='#4a0712';ctx.beginPath();
      for(let i=0;i<17;i++){
        const a=rad*i/17,r=spread*d.r*(1.1+.36*Math.sin(6*a+d.seed)+.2*Math.sin(3*a-d.seed));
        ctx.lineTo(x+Math.cos(a)*r*1.77,y+Math.sin(a)*r*.49);
      }
      ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.fillStyle=d.color;
      ctx.ellipse(x,y-.28,d.r*spread,d.r*.27,-.06,0,rad);
      for(let j=0;j<2;j++){
        const a=d.seed+j*1.14,sx=x+Math.cos(a)*2.6*d.r,sy=y+Math.sin(a)*1.05*d.r;
        ctx.moveTo(sx+.94,sy);ctx.ellipse(sx,sy,.94,.55,-.19,0,rad);
      }
      ctx.fill();
    }else{
      // Taper the trail along its velocity and let fine mist fade before reaching the floor.
      const size=d.r,tail=clamp(Math.hypot(d.dx,d.dy)*1.14,1.5,13);
      ctx.save();ctx.translate(d.x,floor-d.y);ctx.rotate(Math.atan2(-d.dy,d.dx));
      ctx.globalAlpha=.96*clamp(((size<1.47?14:54)-d.age)/8,0,1);
      ctx.fillStyle=d.color;ctx.beginPath();ctx.moveTo(-tail,0);
      ctx.quadraticCurveTo(0,-size*1.75,size,0);
      ctx.quadraticCurveTo(0,size*1.55,-tail,0);ctx.fill();
      if(size>1.6){
        ctx.fillStyle='#dc535552';ctx.beginPath();ctx.ellipse(-.35,-.47,.81,.34,0,0,rad);ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}
function movieCamera(b){
  if(reduce||b.boxes||b.preview){world.style.transform='none';return;}
  const [p,q]=b.fighters;
  const gap=Math.abs(q.x-p.x),near=clamp((680-gap)/490,0,1),air=clamp(1-Math.max(p.y,q.y)/195,0,1);
  const target=1+near*.12*air;
  zoom+=(target-zoom)*.12;
  focusX+=((p.x+q.x)/2-focusX)*.16;
  if(Math.abs(focusX-(p.x+q.x)/2)<.025)focusX=(p.x+q.x)/2;
  if(Math.abs(zoom-target)<.00002)zoom=target;
  if(punchIn<.00002)punchIn=0;
  const z=zoom+Math.min(punchIn,near*.138);
  const border=640/z;
  const cx=clamp(focusX,border,1280-border);
  world.style.transform='translate('+((640-cx*z)/12.8)+'%,'+((457-457*z)/7.2)+'%) scale('+z+')';
  ctx.translate(640,457);ctx.scale(z,z);ctx.translate(-cx,-457);
}
function atmosphere(b){
  weather.draw(b.stage);
  if(spotlight&&!reduce){
    ctx.fillStyle='#09041595';ctx.fillRect(0,0,1280,720);
    halo(spotlight.p.x,floor-155,340,spotlight.p.spec.color+'aa','#1d082000');
  }
}
function injuryFlash(){
  if(!crack)return;
  const {x,y,ttl}=crack;
  ctx.save();ctx.translate(x,floor-y);
  ctx.globalAlpha=clamp(ttl*.11,0,1);
  halo(0,0,135,'#65caff99','#11337700');
  ctx.lineJoin='bevel';
  for(let j=0;j<7;j++){
    ctx.rotate(rad/7);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(32,-7);ctx.lineTo(40,8);
    ctx.lineTo(67,3);ctx.lineTo(126-ttl*1.55,16);
    ctx.lineWidth=6;ctx.strokeStyle='#154d78';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#fffde5';ctx.stroke();
  }
  ctx.restore();
}
function drawRelicHUD(p,at,side,base){
  const charged=!p.recast,sign=p.i?-1:1;
  const x=at(47),y=base-48;
  ctx.save();ctx.translate(x,y);
  ctx.scale(sign,1);
  poly([-8,15,4,-15,245,-15,233,15],'#090719cc');
  poly([-8,15,-6,11, -6+239*(1-p.recast/330),11,-8+239*(1-p.recast/330),15],charged?p.spec.color:'#b7acc9');
  ctx.restore();
  textAt(relics[p.relic][0].toUpperCase(),at(57),y-3,21,charged?'#fff':'#d4cfe2',side,3);
  textAt(charged?'READY':(p.recast/60).toFixed(1)+'s',at(262),y-3,19,charged?'#86ffe5':'#eee',p.i?'left':'right',3);
  if(p.injury)textAt('ARM BREAK  '+(p.injury/60).toFixed(1)+'s',at(310),109,22,'#ff7a78',side,4);
}
function panelPortrait(p,x,y,w,h){
  const pic=p.id<4?pictures.portraits:p.id<6?pictures.rivals:pictures.legends,s=pic.naturalWidth*.5;
  const sourceY=(p.id===2||p.id===3||p.id>=8)?s:0;
  ctx.save();
  ctx.translate(x,y);ctx.beginPath();ctx.moveTo(41,0);ctx.lineTo(w,0);ctx.lineTo(w-41,h);ctx.lineTo(0,h);ctx.closePath();ctx.clip();
  ctx.drawImage(pic,p.id%2*s,sourceY+s*.12,s-1,s*h/w,0,0,w,h);
  ctx.fillStyle=grad(h*.32,h*.68,'#08021500','#080215f9');ctx.fillRect(0,0,w,h);
  ctx.restore();
}
function matchup(b){
  const u=clamp((100-b.delay)/9,0,1);
  const slide=(1-u)**3*415;
  ctx.save();ctx.globalAlpha=Math.min(u*2,(b.delay-59)*.18,1);
  for(const p of b.fighters){
    ctx.save();if(p.i){ctx.translate(1280,0);ctx.scale(-1,1);}
    ctx.translate(-slide,0);
    poly([-3,213,649,190,566,482,-2,498],'#0c081d');
    poly([0,216,637,197,561,476,0,490],p.spec.color);
    panelPortrait(p,-36,214,647,257);
    ctx.restore();
    textAt(p.spec.name.toUpperCase(),p.i?1135+slide:145-slide,428,76,'white',p.i?'right':'left',9);
  }
  textAt('VS',640,338,125,'#ffda27','center',15);
  ctx.restore();
}
function cutIn(b){
  if(crack&&!reduce&&b.phase==='active'){
    ctx.save();
    const u=clamp((24-crack.ttl)/9,0,1);
    ctx.globalAlpha=Math.min(1,crack.ttl/5);
    ctx.translate(640,221);ctx.rotate(-.066);
    poly([-194,-47,200,-47,162,43,-223,43],'#ff344f');
    poly([-208,-41,218,-45,171,38,-225,40],'#100820');
    ctx.save();ctx.translate(-134,-1);ctx.rotate(-.64);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,side);ctx.translate(u*7,0);ctx.rotate(u*.12);
      ctx.beginPath();ctx.moveTo(2,-9);ctx.lineTo(25,-10);
      ctx.bezierCurveTo(35,-26,55,-12,47,0);ctx.bezierCurveTo(54,17,34,20,25,10);
      ctx.lineTo(4,8);ctx.lineTo(11,2);ctx.lineTo(-1,0);ctx.lineTo(7,-4);ctx.closePath();
      ctx.fillStyle='#c9f7ff';ctx.fill();ctx.strokeStyle='#32bfff';ctx.lineWidth=2;ctx.stroke();ctx.restore();
    }
    ctx.restore();
    textAt('ARM BREAK',38,-13,38,'#fff','center',0);
    textAt('PUNCH POWER  −50%',35,19,22,'#ff8e8e','center',0);
    ctx.restore();
  }
  if(!spotlight||reduce||b.phase!=='active')return;
  const {p,ttl}=spotlight;
  ctx.save();ctx.globalAlpha=Math.min(1,ttl/7);
  if(p.i){ctx.translate(1280,0);ctx.scale(-1,1);}
  ctx.translate(-500*Math.pow(Math.max(0,(ttl-19)/7),3),0);
  poly([0,148,920,142,781,163,1050,160,670,270,0,286],p.spec.color);
  poly([0,155,908,150,729,180,1009,166,647,257,0,280],'#080719');
  panelPortrait(p,-52,152,399,123);
  ctx.restore();
  textAt(p.spec.moves[2][0].toUpperCase(),p.i?918:362,209,53,'#fff',p.i?'right':'left',6);
}

// Glowing arcs stay aligned to each move's live frames, including multi-hit resets.
function arcTrail(cx,cy,r,from,to,thick,color){
  const x=(a,l)=>cx+Math.cos(a)*l,y=(a,l)=>cy+Math.sin(a)*l;
  ctx.beginPath();
  for(let i=0;i<=25;i++){
    const a=from+(to-from)*i/25;
    ctx.lineTo(x(a,r),y(a,r));
  }
  for(let i=25;i>=0;i--){
    const a=from+(to-from)*i/25,inset=thick*Math.sin(i*Math.PI/25);
    ctx.lineTo(x(a,r-inset),y(a,r-inset));
  }
  ctx.fillStyle=color;ctx.fill();
}
function paintMove(p,a,n){
  const c=p.spec.color;
  if(p.injury&&n===0){
    const v=p.spec.height;
    halo(-.115*v,-.59*v,51,'#64cdf990','#259ddd00');
    poly([-49,-.7*v,-27,-.635*v,-35,-.636*v,-16,-.57*v,-34,-.613*v,-29,-.61*v],'#fff0bf');
  }
  if(!a)return;
  const d=a.frame-a.start;
  if(a.key==='WP'&&d<a.live+10){
    summoned(p,a,d,c);return;
  }
  if(d< -3||d>=a.live+4)return;
  const f=(d+3)/(a.live+7);
  ctx.save();
  ctx.globalAlpha=Math.sin(Math.PI*f);
  if(['spin','cart','overhead','lift','fly','HK','dive'].includes(a.type)){
    const kick=['spin','cart','HK'].includes(a.type);
    const cw=['overhead','dive'].includes(a.type)?1:-1;
    const start=(cw===1?-2.24:2.35)+cw*f*1.7,end=start+cw*1.65;
    const h=a.type==='overhead'?145:a.type==='fly'?104:kick?159:137;
    arcTrail(4,-h,a.reach+16,start,end,kick?34:23,c+'be');
    arcTrail(4,-h,a.reach+19,start+.05,end,6,'#fff8d0');
    arcTrail(4,-h,a.reach+31,start+.28,end-.18,3,c);
  }
  ctx.restore();
}
function summoned(p,a,d,c){
  const u=clamp((d+7)/10,0,1),tail=clamp((d-a.live)/10,0,1);
  ctx.save();ctx.globalAlpha=Math.min(1,a.frame/4,1-tail);
  if(a.type==='claws'){
    const v=clamp((d<10?d+4:d-6)/9,0,1);
    const angle=d<10?-.47:.47;
    ctx.translate(136,-181);ctx.rotate(angle);halo(36,0,148,c+'ac',c+'00');
    for(let i=-1;i<=1;i++){
      const y=i*33;
      arcTrail(-76,y+88,134,3.93+.73*v,5.85+.41*v,16,c);
      poly([-23,y+4,35,y-14,124-v*7,y+15,34,y-1,-11,y+16],c);
      poly([10,y+2,37,y-9,121-v*7,y+14,42,y-2],'#fffafa');
    }
  }else{
    // Weapon silhouettes form out of light at the hands, then dissolve on recovery.
    const maul=a.type==='hammer';
    const turn=-1.44+u*(maul?1.61:1.59)+tail*.69;
    const x=16+u*83,y=-p.spec.height*(.97-u*.46);
    if(d>=-6){
      arcTrail(48,-149,maul?247:316,-1.89,turn+.68,52,c+'ae');
      arcTrail(48,-149,maul?256:323,-1.74,turn+.76,8,'#fffef6');
    }
    ctx.translate(x,y);ctx.rotate(turn);ctx.scale(.88+u*.12,1);
    halo(135,0,169,c+'aa',c+'00');
    poly([-50,0,-27,-10,92,-9,106,0,92,9,-27,10],'#140e28');
    poly([-42,0,-24,-5,100,-5,100,5,-24,5],c);
    poly([-39,0,97,-2,101,2,-28,3],'#fffcea');
    if(maul){
      poly([48,-99,99,-120,157,-98,173,-65,157,-41,157,35,180,67,155,117,43,117,21,68,50,31,50,-32,24,-59],'#100c25');
      poly([52,-94,99,-112,150,-94,164,-64,146,-39,147,40,172,70,152,109,50,109,29,69,59,35,59,-35,32,-59],c);
      poly([60,-89,96,-100,145,-84,121,-44,121,42,155,78,143,95,55,95,45,72,76,34,76,-32],'#2a2247');
      poly([53,-93,98,-112,151,-94,135,-79,98,-91,66,-79],'#fff');
      poly([31,71,100,88,172,71,152,111,49,111],'#fff5b5');
      poly([65,0,99,-39,135,0,99,39],c);poly([82,0,99,-23,117,0,99,23],'#fff');
    }else{
      poly([44,0,27,-63,66,-30,163,-18,295,0,185,24,70,26,33,58],'#16102a');
      poly([47,0,37,-50,64,-24,161,-14,288,0,182,19,67,23,42,46],c);
      poly([67,-19,146,-9,285,0,139,1,79,12],'#fff');
      poly([68,14,142,5,264,1,164,12],c+'9a');
      poly([47,0,68,-21,84,0,68,22],'#fff4bd');poly([54,0,68,-13,77,0,68,13],'#543fa1');
    }
  }
  ctx.restore();
}
