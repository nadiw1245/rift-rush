// render.js
'use strict';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const backdrop=document.getElementById('backdrop'),bg=backdrop.getContext('2d',{alpha:false});
let backgroundArt='';
// Paint the environment only on a stage or resolution change. The compositor moves it.
function drawStage(id){
  if(backgroundArt===id&&backdrop.width===canvas.width)return;
  backdrop.width=canvas.width;backdrop.height=canvas.height;
  const r=canvas.width/1280;bg.setTransform(r,0,0,r,0,0);
  bg.imageSmoothingQuality='high';
  bg.drawImage(pictures[id],0,0,1280,720);
  const shade=bg.createLinearGradient(0,0,0,720);
  shade.addColorStop(0,'#060314a0');shade.addColorStop(.23,'#08041b09');shade.addColorStop(.71,'#08041b03');shade.addColorStop(1,'#07021989');
  bg.fillStyle=shade;bg.fillRect(0,0,1280,720);
  backgroundArt=id;
}
const pictures={};
const artKeys=[...stages.map(([key])=>key),'portraits','rivals','legends',...Array.from({length:5},(_,i)=>['extra'+i,'guard'+i]).flat(),...roster.flatMap(f=>[f.name.toLowerCase(),f.name.toLowerCase()+'2',f.name.toLowerCase()+'3'])];
const artProgress={loaded:0,total:artKeys.length,done:false};
const loaderEl=document.getElementById('loader');
function syncLoader(blocking=null){
  if(!loaderEl)return;
  if(blocking!==null)loaderEl.classList.toggle('blocking',blocking);
  const pct=Math.min(100,Math.round((artProgress.loaded/artProgress.total)*100));
  const bar=loaderEl.querySelector('.loader-bar i');
  const cnt=loaderEl.querySelector('.loader-count');
  if(bar)bar.style.transform='scaleX('+(pct/100)+')';
  if(cnt)cnt.textContent=pct+'%';
  if(artProgress.done){
    loaderEl.classList.add('done');
    loaderEl.classList.remove('blocking');
    setTimeout(()=>{if(artProgress.done)loaderEl.hidden=true;},280);
  }else if(loaderEl.hidden){
    loaderEl.hidden=false;
  }
}
function loadImage(pic,url,attempt=0){
  pic.src=attempt?url+'?r='+attempt:url;
  return pic.decode().catch(()=>new Promise((ok,fail)=>{
    if(pic.complete){if(pic.naturalWidth)ok();else fail();return;}
    pic.onload=ok;pic.onerror=fail;
  })).catch(err=>{
    if(attempt<2)return new Promise(r=>setTimeout(r,350*(attempt+1))).then(()=>loadImage(pic,url,attempt+1));
    throw err;
  });
}
function fetchArt(name){
  const pic=new Image();pictures[name]=pic;
  return loadImage(pic,embeddedArt[name]).then(()=>{artProgress.loaded++;syncLoader();});
}
syncLoader(false);
const ready=Promise.all(artKeys.map(fetchArt)).then(
  ()=>{artProgress.done=true;syncLoader(false);return true;},
  ()=>{artProgress.done=true;syncLoader(false);return false;}
);
// Source bounds and horizontal body pivot for the nine individually drawn poses.
const poses=[
 [[48,11,290,388,145],[420,39,405,355,165],[852,11,396,384,124],[49,503,274,295,138],[464,417,310,379,151],[864,417,340,381,186],[63,841,241,289,124],[427,820,316,427,169],[913,808,259,440,129]],
 [[58,4,288,383,144],[432,24,393,361,159],[869,7,375,378,118],[69,523,244,283,116],[486,419,282,382,143],[872,432,339,370,187],[84,842,231,309,111],[433,845,336,401,179],[903,836,264,412,135]],
 [[42,11,279,379,139],[407,43,422,349,173],[875,11,368,380,117],[43,493,274,278,128],[468,417,287,357,145],[885,432,310,345,171],[86,812,241,311,119],[421,807,327,437,166],[900,791,269,454,132]],
 [[10,8,336,380,177],[417,47,411,339,189],[849,8,398,378,140],[43,493,296,293,155],[437,419,347,369,186],[845,419,353,367,200],[29,823,324,332,182],[433,808,359,430,192],[872,809,334,434,202]],
 [[59,14,281,373,140],[425,44,381,343,150],[873,14,374,373,120],[64,539,241,273,126],[464,442,304,361,151],[871,446,343,357,190],[70,866,243,291,125],[425,843,342,404,166],[906,835,265,413,133]],
 [[41,7,282,385,144],[406,32,421,360,162],[876,8,367,386,107],[42,490,276,285,140],[460,417,300,358,148],[884,426,313,352,168],[82,817,241,300,120],[422,804,322,441,165],[898,789,273,456,138]],
 [[41,6,297,396,149],[424,17,366,385,145],[882,4,358,397,112],[40,503,241,322,121],[444,433,327,382,164],[872,435,349,379,192],[64,861,238,319,119],[411,849,352,403,183],[869,839,299,413,150]],
 [[32,8,280,384,140],[398,24,419,372,166],[862,8,374,387,117],[28,492,301,289,151],[446,411,307,371,154],[857,433,341,350,188],[72,814,254,324,127],[398,807,333,439,173],[869,796,301,450,151]],
 [[50,8,293,380,147],[417,35,382,353,152],[882,12,359,376,112],[52,535,239,276,120],[461,427,306,375,153],[879,434,334,368,184],[76,870,225,292,113],[414,837,347,406,180],[899,826,277,420,139]],
 [[33,13,316,377,158],[416,57,394,333,156],[876,13,366,377,115],[33,498,290,296,145],[447,424,339,365,170],[895,434,308,355,169],[50,836,284,323,142],[425,811,366,429,190],[913,807,295,439,148]]
];
// Walk cycle (3), running dash, wind-up, heavy cross, raised knee and low sweep.
const motion=[
 [[111,11,226,414,112],[559,12,216,406,109],[960,13,292,405,143],[1351,41,380,375,194],[25,471,320,393,160],[441,481,436,382,168],[921,452,301,418,132],[1331,557,435,313,132]],
 [[100,14,220,415,114],[563,14,192,408,101],[985,16,266,404,129],[1386,44,337,381,175],[77,460,317,412,161],[461,482,402,390,156],[939,448,272,424,128],[1356,566,377,307,113]],
 [[110,11,246,424,116],[573,14,174,418,87],[931,14,307,415,150],[1339,43,379,371,196],[49,470,337,400,166],[456,489,430,385,172],[982,453,238,423,91],[1301,553,458,311,133]],
 [[65,11,263,415,145],[507,12,248,414,141],[930,15,319,409,172],[1347,49,366,361,199],[37,460,341,411,179],[431,474,413,398,166],[897,445,317,426,143],[1268,560,490,303,173]],
 [[103,20,211,401,115],[539,19,193,402,109],[903,19,297,402,143],[1298,68,410,342,200],[49,495,313,362,159],[450,492,390,369,173],[924,458,272,403,122],[1293,580,437,279,141]],
 [[111,20,222,382,109],[541,16,184,381,91],[880,22,317,375,145],[1311,60,430,331,213],[27,486,346,372,168],[446,479,432,379,177],[940,452,255,406,108],[1292,554,456,302,144]],
 [[91,10,211,420,106],[559,10,187,414,94],[957,11,282,409,141],[1383,39,343,386,175],[65,464,304,406,152],[461,479,397,391,159],[952,451,272,419,122],[1358,564,372,309,112]],
 [[105,29,225,398,113],[574,25,186,402,93],[951,29,285,397,143],[1357,88,395,330,201],[31,477,346,380,173],[439,478,428,379,171],[967,457,252,409,113],[1320,561,427,300,128]],
 [[114,12,200,412,100],[553,17,167,407,84],[928,16,284,404,142],[1344,65,354,359,181],[47,478,308,392,154],[446,486,388,384,155],[934,456,251,414,113],[1340,575,378,301,113]],
 [[90,22,222,398,111],[550,21,192,399,96],[931,25,321,395,161],[1335,79,394,318,201],[46,490,361,373,181],[459,496,410,367,164],[970,458,228,405,103],[1321,571,427,296,128]]
];
const extraPoses=[
 [[10,58,371,353,151],[465,29,393,323,181],[903,52,345,362,162],[1297,312,467,114,234]],
 [[11,486,359,380,146],[472,451,390,345,179],[902,486,334,380,157],[1279,763,486,114,243]],
 [[20,65,382,350,155],[463,31,399,286,184],[905,68,337,348,158],[1329,319,434,104,217]],
 [[21,509,380,356,154],[452,471,402,298,185],[907,509,334,356,157],[1318,776,442,100,221]],
 [[19,50,381,367,155],[463,26,414,322,190],[927,51,333,366,157],[1322,288,427,135,214]],
 [[14,494,407,372,165],[458,457,430,305,198],[919,500,335,366,157],[1319,743,440,133,220]],
 [[9,25,363,394,147],[470,10,384,364,177],[903,25,338,394,159],[1280,313,486,119,243]],
 [[8,486,359,381,146],[440,450,421,349,194],[898,487,348,380,164],[1287,748,479,126,240]],
 [[9,49,372,367,151],[471,26,401,336,184],[902,47,338,371,159],[1295,307,472,121,236]],
 [[10,508,355,359,144],[466,456,395,336,182],[903,507,338,360,159],[1311,758,455,119,228]]
];
let height=720,floor=600,shake=0,flash=0,particles=[],shock=null;
const rad=Math.PI*2;
const defaultMotion=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1;
const prefs={quality:0,blood:2,motion:defaultMotion,scenes:defaultMotion};
try{
  const data=JSON.parse(localStorage.riftVisuals||'{}');
  for(const [k,max] of Object.entries({quality:4,blood:2,motion:1,scenes:1}))
    if(Number.isInteger(data[k]))prefs[k]=clamp(data[k],0,max);
}catch{}
let reduce=!prefs.motion;
function savePrefs(){
  reduce=!prefs.motion;
  try{localStorage.riftVisuals=JSON.stringify(prefs);}catch{}
}
function outputWidth(){
  const width=Math.min(innerWidth,innerHeight*16/9)*(window.devicePixelRatio||1);
  return [width>2600?3840:width>2000?2560:width<1100?1280:1920,1920,2560,3840,7680][prefs.quality];
}
function sizeGame(){
  const width=outputWidth(),ratio=width/1280;
  if(canvas.width!==width||canvas.height!==width*9/16){canvas.width=width;canvas.height=width*9/16;}
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality=width>=3840?'high':'medium';
}
function textAt(value,x,y,size,fill='#fff9eb',align='center',edge=5,font='Rush'){
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=(font==='Rush'?'':'700 ')+size+'px '+font+', sans-serif';
  ctx.lineJoin='round';ctx.strokeStyle='#0d0619';ctx.lineWidth=edge;
  if(edge)ctx.strokeText(value,x,y);ctx.fillStyle=fill;ctx.fillText(value,x,y);
}
function poly(points,color){
  ctx.fillStyle=color;ctx.beginPath();
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();ctx.fill();
}
function grad(y,h,c1,c2){
  const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);return g;
}
let stageKey='';
function clearFX(){clearBlood();resetCamera();particles=[];shake=flash=0;shock=null;}
function eventFX(event,e){
  sound.play(event,e);actionFX(event,e);
  if(event==='super'){flash=9;shock={x:e.x,y:e.y+150,color:e.spec.color,t:17};}
  if(event==='ko')flash=6;
  if(event==='land'||event==='slam'){
    if(event==='slam')shake=11;
    for(let i=0;i<(event==='slam'?22:9);i++)particles.push({x:e.x+Math.random()*95-47,y:1,dx:Math.random()*14-7,dy:Math.random()*5,t:8,color:'#ffefd1ac'});
  }
  if(event==='hit'||event==='guard'||event==='parry'){
    const blocked=event!=='hit';
    shake=blocked?3:e.big?14:7;
    if(e.big&&!blocked)flash=5;
    shock={x:e.x,y:e.y,cut:e.wound==='slice'||e.wound==='scratch',angle:e.kind==='claws'&&e.part!==2?-.51:.39,side:e.side,color:event==='parry'?'#fbff88':blocked?'#43faff':e.big?e.color:'#ffbf18',t:e.big?12:8};
    for(let i=0;i<(shock.cut?5:e.big?41:21);i++){
      const a=Math.random()*rad,v=Math.random()*21+3;
      particles.push({x:e.x,y:e.y,dx:Math.cos(a)*v,dy:Math.sin(a)*v,t:6+Math.random()*11,color:i%2?'#fffadc':shock.color});
    }
  }
  if(['dash','jump','teleport'].includes(event))for(let i=0;i<14;i++)
    particles.push({x:e.x,y:e.y+Math.random()*(event==='teleport'?280:18),dx:Math.random()*16-8,dy:Math.random()*5,t:9,color:e.spec.color});
}
function tickFX(){
  advanceActionFX();
  for(const s of particles){s.t--;s.x+=s.dx;s.y+=s.dy;s.dy-=.64;s.dx*=.94;}
  particles=particles.filter(s=>s.t>0);shake*=.82;if(shock&&--shock.t<=0)shock=null;if(flash>0)flash--;
}
function paintFX(){
  if(shock){
    ctx.save();ctx.translate(shock.x,floor-shock.y);
    ctx.globalAlpha=Math.min(1,shock.t/7);ctx.strokeStyle=shock.color;ctx.lineWidth=shock.t*1.1;
    if(shock.cut){
      ctx.scale(shock.side,1);ctx.rotate(shock.angle);
      const l=65-shock.t*3;
      poly([-l,0,2,-shock.t*.53,l,0,-2,shock.t*.38],'#fff4cd');
    }else{
      ctx.beginPath();ctx.arc(0,0,113-shock.t*6,0,rad);ctx.stroke();
      for(let i=0;i<11;i++){ctx.rotate(rad/11);poly([6,-10,shock.t*(i%2?10:6),0,6,10],i%2?shock.color:'#fffbe9');}
    }
    ctx.restore();
  }
  for(const s of particles){
    ctx.globalAlpha=Math.min(s.t/7,1);ctx.strokeStyle=s.color;ctx.lineWidth=s.t*.38;
    ctx.beginPath();ctx.moveTo(s.x,floor-s.y);ctx.lineTo(s.x+s.dx*1.85,floor-s.y-s.dy*1.85);ctx.stroke();
  }
  ctx.globalAlpha=1;
  if(!reduce&&flash){ctx.fillStyle='rgba(255,242,214,'+flash/29+')';ctx.fillRect(0,0,1280,height);}
}
function poseFor(p,b){
  if((b.phase==='end'&&!b.freeze)||b.phase==='done'){
    if(b.winner===-1)return 0;
    if(p.i===b.winner)return b.delay>112?0:8;
    return b.finisher==='K.O.'?(b.delay>101?5:20):3;
  }
  if(p.downTime||p.toss>0&&p.toss<16)return 20;
  if(p.stun)return p.stun<6&&!p.y?3:5;
  if(p.block)return p.crouch?3:4;
  if(p.dash)return p.dashDir===p.dir?12:4;
  if(p.action){
    const a=p.action,t=a.type,d=a.frame-a.start,low=['low','slide','reel'].includes(t);
    if(a.grapple&&a.hit)return d<6?17:d<13?3:d<21?7:13;
    if(t==='overhead'||t==='hammer'||t==='nova'){
      if(d<0)return d<-a.start*.68?13:21;
      return d<a.live?14:d<a.live+7?3:13;
    }
    if(t==='cart')return d<0?3:d<a.live?24:d<a.live+8?3:0;
    if(t==='spin')return d<0?(d<-6?13:15):d<a.live?23:d<a.live+8?15:0;
    if(t==='fly')return d<0||d>=a.live?6:22;
    if(t==='fault')return d<0?15:d<9?3:0;
    if(d<0){
      if(t==='lift'||t==='upper'||t==='knee'||low||t==='samba')return 3;
      if(t==='aerial')return a.frame<4?3:6;
      if(t==='dive')return 6;
      if(d< -6&&['rush','polar','blitz','flurry'].includes(t))return 12;
      return a.pose===2||t==='gale'?15:13;
    }
    if(d<a.live+2){
      if(low)return 16;
      if(a.part!==undefined&&d%10>6&&a.part<2)return a.part?15:13;
      return t==='HP'||t==='rush'?14:a.pose;
    }
    if(p.land||low&&d<a.live+10)return 3;
    if(p.y>2)return 6;
    if(d<a.live+7)return a.pose===2||a.pose===18?15:13;
    return 0;
  }
  if(p.crouch||p.land)return 3;
  if(p.y>2)return p.vy>17?15:6;
  if(Math.abs(p.stepV)>.6)return [9,10,11,10][Math.floor(Math.abs(p.stride)/30)%4];
  return 0;
}
function sprite(p,b){
  const n=poseFor(p,b),over=(b.phase==='end'&&!b.freeze)||b.phase==='done',a=over?null:p.action;
  const pro=n>=21,extra=n>=17&&n<21,stance=n===0;
  const sheet=(pro?expertPoses:extra?extraPoses:n>=9?motion:poses)[p.id];
  const [sx,sy,w,h,pivot]=stance?guards[p.id]:sheet[pro?n-21:extra?n-17:n>=9?n-9:n];
  const scale=stance?p.spec.height/h:pro?p.spec.height*[1.15,.87,.92,1.05][n-21]/h:
      p.spec.height/(n===20?w*.89:extra?sheet[2][3]*1.07:sheet[0][3]);
  const img=pictures[stance?'guard'+Math.floor(p.id/2):extra?'extra'+Math.floor(p.id/2):p.spec.name.toLowerCase()+(pro?'3':n>=9?'2':'')];
  const inv=!over&&p.inv>0;
  const sprint=!over&&(p.dash||a&&['rush','blitz','slide','polar','gale','reel','samba','flurry','knee','aerial','chi','fly','claws'].includes(a.type)&&a.frame<a.start+a.live&&!a.hit);
  const alt=p.i&&b.ids[0]===b.ids[1];
  const lost=over&&b.winner!==-1&&p.i!==b.winner&&b.finisher==='K.O.';
  const fall=clamp((129-b.delay)/28,0,1);
  let x=p.x,y=p.y;
  if(lost){x=clamp(x-65*fall*p.dir,132,1148);y=p.y*(1-fall)+80*4*fall*(1-fall);}
  else if(over)y*=1-clamp((129-b.delay)/12,0,1);
  if(n===20)x=clamp(x,scale*w*.49,1280-scale*w*.49);
  ctx.save();ctx.translate(x,floor-y);ctx.scale(p.dir,1);
  if(lost&&fall<1){
    ctx.translate(88*fall,-45*fall);ctx.rotate(-fall*1.35);
  }else if(!over&&p.toss){
    const u=(26-p.toss)/26;
    if(n===20){ctx.translate(0,-20);ctx.rotate(1.45*(1-u));}
    else {ctx.translate(58*u,0);ctx.rotate(-2.04*u);}
  }else if(!over&&p.stun&&n===5)ctx.rotate(-Math.min(.16,p.stun*.009));
  if(n===0&&!reduce){
    // Small weight shift about the planted foot. No vertical drift at rest.
    ctx.rotate(.013*Math.sin(b.tick*(.05+p.spec.speed*.005)+p.i*2));
  }
  if(n===6)ctx.rotate(clamp(p.vy*.008,-.13,.13));
  if(n===2&&a&&['rise','gale'].includes(a.type))ctx.rotate(-.19);
  if(a&&!a.shot&&!a.grapple&&!sprint&&!p.y&&n!==3){
    const d=a.frame-a.start;
    const strength=a.key==='LP'?7:14;
    const drive=d<0?-.52*Math.sin(Math.PI*a.frame/a.start):Math.max(0,1-d/(a.live+5));
    ctx.translate(strength*drive,0);
  }
  if(p.block&&!over){
    ctx.strokeStyle=p.parry?'#ffe86c':'#81eaffb8';ctx.lineWidth=p.parry?7:3;
    ctx.beginPath();ctx.arc(-9,p.crouch?-96:-161,p.crouch?115:149,-.91,.86);ctx.stroke();
  }
  const draw=(x=0)=>ctx.drawImage(img,sx-2,sy-2,w+4,h+4,x-(pivot+2)*scale,-(h+2)*scale,(w+4)*scale,(h+4)*scale);
  if(sprint||inv){
    const back=p.dash&&p.dashDir!==p.dir?1:-1;
    ctx.globalAlpha=.15;draw(65*back);ctx.globalAlpha=.29;draw(33*back);ctx.globalAlpha=1;
  }
  if(p.flash>=3&&!over)ctx.filter='brightness(3) saturate(.4)';
  else if(alt)ctx.filter='hue-rotate(156deg) saturate(1.4)';
  if(inv||a?.big){ctx.shadowColor=p.spec.color;ctx.shadowBlur=28;}
  draw();
  ctx.filter='none';ctx.shadowBlur=0;
  if(!over)paintMove(p,a,n);
  if(a&&a.frame>=a.start-3&&a.frame<a.start+a.live+4){
    if(['gale','blitz','rise','samba','flurry','knee','aerial','reel','palm','chi'].includes(a.type)){
      const pulse=(a.frame-a.start)%10*.1-.31;
      if(a.type==='reel'||a.pose===16)ctx.translate(0,98);
      ctx.lineWidth=7;ctx.strokeStyle=p.spec.color;ctx.beginPath();ctx.arc(33,-180,166,-.8+pulse,.45+pulse);ctx.stroke();
      ctx.strokeStyle='#eaffff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(33,-180,180,-.61+pulse,.25+pulse);ctx.stroke();
    }
    if(a.type==='polar'){
      for(let j=0;j<3;j++)crystal(82+j*24,-326+j*16,11,57,0.4);
    }
  }
  ctx.restore();
}
function crystal(x,y,w,h,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  poly([-w,0,-w*.84,-h*.61,0,-h,w,-h*.38,w*.7,0],'#4ca3ff');
  poly([0,-h,w,-h*.38,w*.7,0,0,-h*.17],'#b0f6ff');
  poly([-w*.85,-h*.61,0,-h,0,-h*.17],'#e6fdff');
  poly([-w,0,-w*.85,-h*.61,0,-h*.17,w*.7,0],'#237beb');ctx.restore();
}
function drawProjectile(s,b){
  const type=s.a.type;
  if(type==='zen'||type==='twin'){
    const large=type==='zen',r=large?94:38;
    ctx.save();ctx.translate(s.x,floor-s.y);
    ctx.globalAlpha=large?clamp((23-s.age)/8,0,1):1;
    if(large){
      ctx.scale(Math.min(1,s.age/4),1);
      ctx.fillStyle=grad(-260,440,'#7cbeff20','#74dfffda');ctx.fillRect(-85,-260,170,434);
      for(let j=-5;j<=5;j++){
        const ht=360-90*Math.cos(j*.78+s.age*.33);
        poly([j*15-7,174,j*15,174-ht,j*15+8,174],j%2?'#64adff':'#edfaff');
      }
    }
    for(let i=0;i<(large?6:2);i++){
      ctx.beginPath();ctx.ellipse(0,large?160-((i*61+s.age*9)%366):0,r-i*3,large?19:35-i*9,large?0:s.age*.19,0,rad);
      ctx.fillStyle='#69d9ff66';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=i%2?'#ffeb8b':'white';ctx.stroke();
    }
    ctx.restore();return;
  }
  if(type==='fault'){
    ctx.save();ctx.translate(s.x,floor);ctx.scale(Math.sign(s.vx),1);
    for(let i=0;i<6;i++){
      const y=-Math.abs(Math.sin(s.age*.17+i))*95-32;
      const x=60-i*34;
      poly([x-35,0,x-15,y-24,x+26,y+13,x+17,0],i%2?'#46262c':'#7d4439');
      poly([x-34,0,x-15,y-24,x+26,y+14,x-8,y+5],'#b4fa7b');
      poly([x+17,0,x+28,y+11,x+41,0],'#feee82');
    }
    ctx.restore();return;
  }
  if(type==='glacier'||type==='floe'){
    const large=type==='glacier';
    ctx.save();ctx.translate(s.x,floor-s.y+s.halfHeight);ctx.scale(s.vx<0?-1:1,1);
    const h=large?360*Math.min(1,s.age/5):100;
    ctx.globalAlpha=large?clamp((23-s.age)/10,0,1):1;
    ctx.fillStyle='#a2ebff88';ctx.beginPath();ctx.ellipse(0,0,s.radius*1.3,16,0,0,rad);ctx.fill();
    for(let i=-2;i<=2;i++)crystal(i*s.radius*.38,0,s.radius*.34,h*(1-Math.abs(i)*.21),i*.11+(large?0:.5));
    ctx.restore();return;
  }
  if(type==='gust'||type==='cyclone'){
    const big=type==='cyclone';
    ctx.save();ctx.translate(s.x,floor-s.y);ctx.scale(Math.sign(s.vx),1);
    if(!big)ctx.rotate(.32);
    for(let j=0;j<10;j++){
      const y=(j-4.5)*s.halfHeight*.185,r=s.radius*(1.4-j*.072);
      ctx.beginPath();ctx.ellipse(0,y,r,r*.23,.12*Math.sin(j+s.age*.2),0,rad);
      ctx.fillStyle='#14ebad30';ctx.fill();
      const angle=s.age*.31+j*2.4;ctx.strokeStyle=j%3===0?'#f5ffe6':'#38ffb8';
      ctx.lineWidth=big?6:3;ctx.beginPath();ctx.ellipse(0,y,r,r*.28,-.15,angle,angle+3.8);ctx.stroke();
      poly([Math.cos(angle)*(r+17),y-10,Math.cos(angle)*r,y,Math.cos(angle)*(r+7),y+4],'#f7fc80');
    }
    ctx.restore();return;
  }
  const color=b.fighters[s.owner].spec.color;
  ctx.save();ctx.translate(s.x,floor-s.y);ctx.scale(Math.sign(s.vx),1);
  ctx.fillStyle=color+'55';ctx.beginPath();ctx.arc(0,0,s.radius*1.15,0,rad);ctx.fill();
  for(let i=0;i<8;i++){
    const y=Math.sin(s.age*.6+i)*s.radius*.86;
    poly([0,y-13,-s.radius*(2+Math.sin(i+s.age*.2)),y*.5,0,y+13],i%2?color:'#fff6bc');
  }
  for(let i=0;i<3;i++){
    ctx.fillStyle=[color,'#ffffdd',color][i];ctx.beginPath();ctx.arc(0,0,s.radius*(1-i*.31),0,rad);ctx.fill();
  }
  ctx.restore();
}
function debugBox(b,color){
  if(!b)return;
  ctx.strokeStyle=color;ctx.lineWidth=3;ctx.fillStyle=color+'38';
  ctx.fillRect(b.x,floor-b.y-b.h,b.w,b.h);ctx.strokeRect(b.x,floor-b.y-b.h,b.w,b.h);
}
function bars(p,b){
  const flip=p.i===1,accent=flip?'#43efff':'#ff5749',name=p.spec.name.toUpperCase();
  const id=flip?(b.mode==='versus'?'P2':b.training&&b.dummy<3?'DUMMY':'CPU'):'P1';
  ctx.save();if(flip){ctx.translate(1280,0);ctx.scale(-1,1);}
  poly([23,21,127,21,108,120,5,120],'#0c0818');
  poly([26,24,124,24,105,116,9,116],accent);
  ctx.save();ctx.beginPath();ctx.moveTo(29,28);ctx.lineTo(120,28);ctx.lineTo(102,112);ctx.lineTo(14,112);ctx.closePath();ctx.clip();
  const portrait=p.id<4?pictures.portraits:p.id<6?pictures.rivals:pictures.legends,tile=portrait.width/2;
  ctx.drawImage(portrait,(p.id%2)*tile,(p.id===2||p.id===3||p.id>=8)?tile:0,tile-1,tile-1,12,20,112,112);ctx.restore();
  poly([121,52,583,52,568,93,112,93],'#110919');
  poly([126,56,577,56,565,87,119,87],'#813343');
  ctx.save();ctx.beginPath();ctx.moveTo(127,58);ctx.lineTo(574,58);ctx.lineTo(564,85);ctx.lineTo(120,85);ctx.clip();
  ctx.fillStyle='#ff7143';ctx.fillRect(120,56,4.56*p.trail,32);
  ctx.fillStyle=grad(58,28,'#fff568','#ff9e00');ctx.fillRect(120,56,4.56*p.hp,32);
  ctx.fillStyle='#ffffff6b';ctx.fillRect(120,58,4.56*p.hp,4);
  for(let i=1;i<10;i++){let x=120+i*45.6;poly([x,56,x+2,56,x-5,88,x-7,88],'#22092744');}
  ctx.restore();
  if(!b.training)for(let i=0;i<2;i++){
    const x=550-26*i;
    poly([x-12,106,x,94,x+12,106,x,118],'#110820');
    poly([x-8,106,x,98,x+8,106,x,114],p.wins>i?'#ffdc23':'#716078');
  }
  const base=height-42;
  poly([39,base,364,base,352,base+25,28,base+25],'#0e091c');
  ctx.save();ctx.beginPath();ctx.moveTo(42,base+4);ctx.lineTo(357,base+4);ctx.lineTo(349,base+21);ctx.lineTo(34,base+21);ctx.clip();
  ctx.fillStyle='#433454';ctx.fillRect(30,base,340,26);
  ctx.fillStyle=grad(base,22,'#fff',p.meter===100?'#ffcf19':accent);ctx.fillRect(34,base,3.25*p.meter,25);
  for(let j=1;j<=4;j++){let x=40+63*j;poly([x,base,x+4,base,x-6,base+26,x-10,base+26],'#100620');}
  ctx.restore();ctx.restore();
  const side=flip?'right':'left',at=x=>flip?1280-x:x;
  textAt(id,at(136),35,23,accent,side);
  textAt(name,at(id==='DUMMY'?214:id==='CPU'?184:172),31,38,'#fff',side,6);
  textAt(p.meter===100?'SUPER READY':'SUPER',at(44),base-16,27,p.meter===100?'#ffdd24':'#fff',side);
  textAt(Math.floor(p.meter)+'%',at(353),base-14,21,'#fff',flip?'left':'right',4);
  drawRelicHUD(p,at,side,base);
  if(p.cd>0)textAt('SPECIAL   '+(p.cd/60).toFixed(1)+'s',at(130),109,18,'#fff',side,4);
  if(p.noteTime>0&&b.phase==='active')textAt(p.note.toUpperCase(),at(56),150,39,'#ffda26',side,6);
  if(p.hits>1&&b.tick-p.last<54&&b.phase==='active')textAt(p.hits+' HITS',at(56),195,44,'#fff',side,7);
}
function banner(title,subtitle){
  ctx.save();ctx.translate(640,height*.405);ctx.rotate(-.055);
  const w=title.length*30+65;
  poly([-w+5,-41,w+26,-62,w-6,-30,w+41,-29,w-25,43,-w-35,60,-w-8,21,-w-49,25],'#0c061dee');
  textAt(title,0,3,108,'#ff4425','center',12);textAt(title,0,-4,108,grad(-54,93,'#fffcd7','#ffbc00'),'center',5);
  if(subtitle)textAt(subtitle,0,80,36,'#fff','center',7);
  ctx.restore();
}
function render(b,index){
  floor=Math.round(height*(b.preview?.768:.84));
  const id=stages[b.stage][0];
  if(stageKey!==id||stageScene!==b.fighters){
    document.getElementById('scenery').style.setProperty('--scene','url("'+pictures[id].src+'")');
    stageKey=id;stageScene=b.fighters;clearFX();
  }
  drawStage(id);ctx.clearRect(0,0,1280,720);
  ctx.save();
  movieCamera(b);
  atmosphere(b);
  if(!reduce&&shake>1)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  for(const p of b.fighters){
    if([0,1,2,4,7,8,9,10,11].includes(b.stage)&&!p.y&&!b.preview){
      ctx.save();ctx.translate(0,2*floor);ctx.scale(1,-1);
      ctx.globalAlpha=b.stage===4?.24:.155;ctx.beginPath();ctx.rect(0,floor-118,1280,118);ctx.clip();
      if(!p.inv&&!p.dash&&!p.action)sprite(p,b);
      ctx.restore();
    }
    ctx.save();ctx.translate(p.x,floor+3);ctx.scale(1,.16);
    halo(0,0,167-p.y*.13,'#060210cc','#06021000');ctx.restore();
    if(!p.y){ctx.fillStyle='#08041457';ctx.beginPath();ctx.ellipse(p.x,floor+1,85,9,0,0,rad);ctx.fill();}
  }
  drawBlood(true);
  for(const p of b.fighters.slice().sort((a,c)=>Number(!!a.action)-Number(!!c.action)))sprite(p,b);
  for(const s of b.shots)drawProjectile(s,b);
  paintFX();drawBlood(false);injuryFlash();
  if(b.boxes){
    for(const p of b.fighters){debugBox(hurtbox(p),'#37ffbf');debugBox(hitbox(p,true),'#ff3954');}
    for(const s of b.shots)if(!['glacier','zen'].includes(s.a.type)||(s.age>=4&&s.age<14))debugBox({x:s.x-s.radius,y:s.y-s.halfHeight,w:2*s.radius,h:2*s.halfHeight},'#ff3954');
  }
  ctx.restore();
  if(b.preview)return;
  cutIn(b);
  for(const p of b.fighters)bars(p,b);
  poly([580,17,700,17,684,94,640,111,596,94],'#0d071ced');
  textAt(b.training?'∞':String(Math.ceil(b.time/60)).padStart(2,'0'),640,52,b.training?64:74,'#fff','center',3,b.training?'Inter':'Rush');
  textAt(b.training?'TRAINING':'ROUND '+b.round,640,96,23,'#ffdf26','center',5);
  if(b.mode==='arcade')textAt('FIGHT '+(index+1)+' / 6',640,126,21,'#fff','center',4);
  if(b.training){
    if(b.speed<1)textAt(Math.round(b.speed*100)+'% SPEED',640,126,21,'white','center',4);
    const p=b.fighters[0];
    const last=p.history.filter(e=>b.tick-e[1]<204).map(e=>e[0]).join('   ');
    textAt(last||'PRACTICE',640,height-101,25,'#ffdf26','center',5);
    textAt('DAMAGE  '+p.damage+'     /     '+['STAND','BLOCK','JUMP','EASY CPU','MEDIUM CPU','HARD CPU'][b.dummy],640,height-75,19,'#fff','center',4);
  }
  if(b.phase==='intro'&&b.delay>59&&!reduce)matchup(b);
  else if(b.phase==='intro')banner(b.delay>32?'ROUND '+b.round:'FIGHT!',b.delay>32?stages[b.stage][1].toUpperCase():'');
  if(b.phase==='end'&&!b.freeze)banner(b.finisher.toUpperCase(),b.winner===-1?'REPLAY ROUND':b.fighters[b.winner].spec.name.toUpperCase()+' WINS');
}
