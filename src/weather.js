// weather.js
'use strict';
// A single seamless 24 fps film supplies the moving light textures.
// A black pixel contributes zero to the screen-blended atmosphere layer.
const world=document.getElementById('world');
const weather=(()=>{
  const layer=document.getElementById('weather'),c=layer.getContext('2d');
  const film=document.getElementById('film');
  const {sin,cos,PI,abs}=Math,tau=PI*2;
  let t=0,last=-1,scene=-1,running=false,failed=false,hasFilm=false;
  const mod=(x,n)=>x-n*Math.floor(x/n);
  const rand=i=>mod(sin(i*133.37+72.31)*43618.539,1);
  const points=Array.from({length:320},(_,i)=>[rand(i),rand(i+421),rand(i+732),rand(i+1079),rand(i+1420)]);
  film.muted=true;
  function advance(ms,active,speed){
    const live=!!(active&&prefs.scenes);
    if(live)t+=ms*.001*speed;
    if(live!==running){
      running=live;
      if(!live)film.pause();
      else if(!failed)film.play().catch(err=>{if(err.name!=='AbortError')failed=true;});
    }
    if(live&&!failed&&film.playbackRate!==speed)film.playbackRate=speed;
  }
  const due=()=>last<0||t-last>=1/32;
  function light(x,y,w,h,tint,opacity=1,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);
    const a=c.createRadialGradient(0,0,0,0,0,1);
    a.addColorStop(0,tint);a.addColorStop(.45,tint+'68');a.addColorStop(1,tint+'00');
    c.fillStyle=a;c.globalAlpha=opacity;c.fillRect(-1,-1,2,2);c.restore();
  }
  function frame(sx,sy,sw,sh,x,y,w,h,opacity){
    if(!hasFilm)return;
    c.globalAlpha=opacity;c.drawImage(film,sx,sy,sw,sh,x,y,w,h);c.globalAlpha=1;
  }
  function mist(y,h,alpha,x=-10,w=1300){
    if(hasFilm)frame(1,2,766,188,x,y,w,h,alpha);
    else for(let i=0;i<6;i++)light(x+mod(t*25+i*w/6,w),y+h/2+h*.13*sin(i+t*.56),w/5,h*.38,'#c4e0f9',alpha*.43);
  }
  function falls(x,y,w,h,alpha=.46,fire=false,drift=0){
    c.save();c.translate(x,y);c.transform(1,0,drift/h,1,0,0);
    frame(fire?129:1,290,126,236,-w*.62,-.035*h,w*1.24,1.07*h,alpha);
    for(let i=0;i<18;i++){
      const [a,b,d,r]=points[i],z=mod(a+t*235/h*(.87+.2*d),1);
      c.globalAlpha=sin(z*PI)*alpha*.6;
      c.fillStyle=fire?'#ffab3d':'#def9ff';
      c.fillRect((b-.5)*w*.78,h*z*z,Math.max(.48,w*.026),h*(.02+r*.07));
    }
    c.restore();
    light(x+drift,y+h,w*1.7,w*.58,fire?'#ff550b':'#daf6ff',.19+.055*sin(3*t+x));
  }
  function pool(x,y,w,h,strength,focus,tint='#c6f3ff'){
    frame(1,193,766,94,x,y,w,h,strength);
    c.save();c.fillStyle=tint;
    for(let i=0;i<105;i++){
      const [a,b,d,e,f]=points[i];
      const z=mod(b+t*.46*f,1),v=Math.pow(sin(PI*z),3);
      const dx=(a-.5)*(32+w*.19*e),dy=d*h;
      const cx=clamp(focus+dx+sin(t*1.7+i)*11,x,x+w);
      c.globalAlpha=v*(.25+.7*f);
      c.beginPath();c.ellipse(cx,y+dy,(2+10*d)*v,.27+.65*d,0,0,tau);c.fill();
    }
    c.restore();
  }
  function sun(x,y,w,tint='#ffba47'){
    const a=.64+.12*sin(t*1.39)+.09*sin(.61*t);
    light(x,y,w,w*.9,tint,a*.45);light(x,y,w*1.65,w*.065,'#ffcc7c',a*.32);
    light(x,y,w*.18,w*.18,'#fff5a1',a*.68);
  }
  function rain(harbor){
    const wind=harbor?-.24+.037*sin(t*2):-.083+.024*sin(t);
    c.save();
    // Distant drizzle, showers and a few streaks close to the lens.
    for(let k=0,start=0;k<3;k++){
      c.beginPath();c.lineWidth=[.69,1.02,1.42][k];
      c.strokeStyle=['#a3d7ff37','#c6eaff5c','#d9eeff74'][k];
      const stop=[146,245,286][k];
      for(let j=start;j<stop;j++){
        const [a,b,d,e,f]=points[j],v=(510+k*287)*(1+.37*d);
        const x=mod(a*1340-t*v*(harbor?.22:.083)+sin(t*2+e)*8,1340)-30;
        const y=mod(b*806+t*v,806)-58,len=v*(.014+f*.021);
        c.moveTo(x,y);c.lineTo(x+wind*len,y+len);
      }
      c.stroke();start=stop;
    }
    for(let j=0;j<74;j++){
      const [a,b,d,e,f]=points[j],time=t*(1.23+e*1.6)+a,q=mod(time,1);
      const x=mod(b+Math.floor(time)*.417,1)*1280,y=harbor?479+d*240:514+d*205;
      c.strokeStyle=j%5===0?'#ffc0ea':'#bfefff';c.globalAlpha=(1-q)**1.7*.71;
      c.beginPath();c.ellipse(x,y,(.3+d*.8)*(4+18*q),.3+3*d*q,.004,0,tau);c.lineWidth=.56+.58*d;c.stroke();
      if(q<.52){
        c.fillStyle='#d0efff';
        for(let l=-1;l<=1;l++){
          const launch=(.52-q)*q*(49+d*57);
          c.fillRect(x+l*q*14,y-launch*(1-l*.23),.8+d,1+f*1.6);
        }
      }
    }
    c.restore();
  }
  function storm(){
    rain(true);
    pool(306,350,665,56,.27,749);
    const q=mod(t+6.76,9.45),bolt=Math.exp(-q*5.4);
    if(bolt>.001){
      light(690,65,730,395,'#9cb0ff',.49*bolt);
      light(650,284,290,168,'#9ee7ff',.26*bolt);
      light(646,570,130,235,'#b2e5ff',.49*bolt);
    }
    const glide=mod(t*61+364,850);
    light(190+glide,359,11,4,'#ffbe83',.92);
    light(190+glide,382,5,17,'#ffc581',.4+.13*sin(12*t));
    for(const [x,y] of [[881,80],[749,148],[523,187],[412,225],[296,239],[984,135]]){
      light(x,y,6,6,'#ff183d',.12+.88*Math.pow(.5+.5*cos(t*3.2+x),5));
    }
    mist(147,130,.14);mist(413,117,.15);
    light(1168,523,85,281,'#ff2081',.14+.07*cos(t*2.8));
    light(169,563,111,300,'#33dcff',.22+.08*sin(t*3.3));
  }
  function city(){
    rain(false);
    mist(374,145,.21);mist(512,119,.09);
    frame(1,193,766,94,0,527,1280,181,.086);
    for(const [x,y,color,level] of [[238,213,'#ff8f30',.22],[433,110,'#ff1335',.22],[1054,216,'#0feaff',.32],[882,162,'#ff3024',.15],[716,146,'#3987fc',.26]]){
      const a=(.56+.26*sin(t*3.3+x)+.16*sin(t*6.42+x))*(mod(t+x*.13,6.71)<.16?.15:1);
      light(x,y,145,96,color,a*level);light(x,573,84,204,color,a*.38);
    }
  }
  function surf(){
    sun(702,318,131);pool(99,342,1080,140,.22,705,'#ffe997');
    light(705,475,52,203,'#ffb148',.23+.09*sin(t*2));
    for(let i=0;i<3;i++){
      const z=mod(t*.178+i/3,1),yy=393+z*144;
      c.save();c.globalAlpha=.52*Math.pow(sin(z*PI),.9);
      const foam=c.createLinearGradient(0,yy-26,0,yy+12);
      foam.addColorStop(0,'#90fff800');foam.addColorStop(.85,'#d8feff47');foam.addColorStop(1,'#ffffff8b');
      c.fillStyle=foam;
      const wave=x=>yy+sin(x*.018-t*1.3+i)*4+sin(x*.046+.74*t)*1.6+sin(x*.185+t)*.85+sin(x*.37+t);
      c.beginPath();c.moveTo(104,yy-26);for(let x=104;x<1179;x+=3)c.lineTo(x,wave(x));
      c.lineTo(1179,yy-26);c.closePath();c.fill();
      c.lineWidth=.86;c.strokeStyle='#ffe9dcaa';c.beginPath();
      for(let x=104;x<1179;x+=2)c.lineTo(x,wave(x));c.stroke();
      c.fillStyle='#fffcf6c0';
      for(const [a,b,d,e] of points){
        const x=105+a*1070;
        c.beginPath();c.ellipse(x,wave(x)-b*b*18,1.6+2.4*e,.32+d*.84,0,0,tau);c.fill();
      }
      c.restore();
    }
    light(705,573,31,169,'#ffbd64',.3+.115*cos(t*2.24));
  }
  // Small, distant silhouettes. The wings fold at the elbow on the upstroke.
  function flock(y,count,span,shade='#21182b',dir=1){
    ctx.save();
    for(let i=0;i<count;i++){
      const [a,b,d,e]=points[31+i];
      const d0=mod(t*(38+e*22)+a*247+326,1640)-180;
      const x=dir===1?d0:1280-d0,cy=y+(b-.5)*68+sin(t*.87+i)*11-15*sin(d0*.003);
      if(x<0||x>1280)continue;
      const r=span*(.48+d*.69);
      const phase=t*(7.1+e*2.6)+i*3;
      const lift=sin(phase)*(.15+.85*Math.pow(.5+.5*cos(t*.92+i),2));
      const elbow=.18+.53*lift,tip=.16+.94*lift-.27*cos(phase);
      ctx.save();ctx.translate(x,cy-.85*lift);ctx.rotate(.13*sin(t*1.5+i));ctx.scale(r*dir,r);
      ctx.globalAlpha=.47+.34*d;ctx.fillStyle=shade;
      ctx.beginPath();ctx.ellipse(0,0,.32,.091,-.1,0,tau);ctx.fill();
      for(const sign of [-1,1]){
        ctx.beginPath();ctx.moveTo(-.12,.04);
        ctx.quadraticCurveTo(sign*.4,-elbow-.24,sign,-tip);
        ctx.quadraticCurveTo(sign*.41,-elbow+.01,.14,.07);ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function leaves(color,size,side=1,speed=1){
    ctx.save();
    for(let i=0;i<36;i++){
      const [a,b,d,e,f]=points[i];
      const h=(.34+d*.94)*size,phase=t*(1.9+2.6*a)+b*30;
      const y=mod(e*820+t*speed*(48+62*d),820)-100;
      const x=mod(1300*a+side*t*speed*(27+32*d)+sin(phase*.57)*34,1330)-25;
      ctx.save();ctx.translate(x,y);ctx.rotate(phase*.64);
      ctx.scale(h,Math.max(.06,abs(cos(phase)))*h);
      ctx.globalAlpha=(.42+.5*d)*clamp((630-y)/115,0,1);
      ctx.fillStyle=color[Math.floor(f*color.length)];
      ctx.beginPath();ctx.moveTo(-1,0);ctx.quadraticCurveTo(-.3,-.97,1,-.12);
      ctx.quadraticCurveTo(-.1,.7,-1,0);ctx.fill();
      ctx.strokeStyle='#ffebad9c';ctx.lineWidth=.09;ctx.beginPath();ctx.moveTo(-.8,.01);ctx.lineTo(.82,-.1);ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  function specks(color,n,dir=1){
    c.save();c.fillStyle=color;
    for(let i=0;i<n;i++){
      const [a,b,d,e,f]=points[i];
      const x=mod(1320*a+dir*t*(16+28*d)+sin(t*1.73+e*41)*14,1320)-20;
      const y=mod(750*b-t*(12+16*d),750)-15;
      const glow=(.5+.49*cos(2*t+i))*(.3+.68*e);
      c.globalAlpha=glow;c.beginPath();c.arc(x,y,.56+1.4*f,0,tau);c.fill();
      if(f>.48)light(x,y,11*d+3,11*d+3,color,glow*.52);
    }
    c.restore();
  }
  function blaze(){
    falls(184,210,102,318,.63,true,53);falls(1176,211,82,318,.66,true,-66);
    light(254,480,232,214,'#ff5009',.38+.08*sin(4.4*t));
    light(1073,508,253,180,'#ff6723',.34+.12*cos(5.1*t));
    for(const x of [212,1090])light(x,631,49,149,'#ff7123',.26+.13*sin(3*t+x));
    mist(12,204,.16,310,820);
    c.save();c.fillStyle='#ffbe45';
    for(let i=0;i<164;i++){
      const [a,b,d,e,f]=points[i];
      const q=mod(e+t*(.23+.2*f),1),v=sin(q*PI);
      const x=(i%2?1047:235)+(a-.5)*365+sin(6*q+b*9)*28+q*126,y=536-q*(166+480*b);
      c.globalAlpha=v;c.beginPath();c.ellipse(x,y,.38+1.03*d,1.7+3.1*f,.37+.31*cos(t*4+i),0,tau);c.fill();
      if(d>.72)light(x,y,10,10,'#ff710f',.75*v);
    }
    c.restore();
  }
  function polar(){
    frame(259,291,506,234,-15,-43,1310,370,.77);
    c.save();c.translate(0,720);c.scale(1,-1);
    frame(259,291,506,234,-15,-7,1310,233,.27);c.restore();
    mist(391,153,.29);mist(484,139,.12);
    c.save();
    for(let i=0;i<165;i++){
      const [a,b,d,e,f]=points[i];
      const r=.54+2.73*d*d;
      const x=mod(a*1340+t*(31+34*d)+sin(t*(.85+e)+34*b)*(13+14*f),1340)-30;
      const y=mod(b*755+t*(28+d*68)+cos(t*.74+i)*11,755)-20;
      c.globalAlpha=(.27+.49*f)*clamp((683-y)/63,0,1);
      c.fillStyle='#effdff';c.beginPath();c.ellipse(x,y,r,r*(.76+.5*abs(sin(t+e))),t+d,0,tau);c.fill();
    }
    c.restore();
  }
  function train(){
    // Track along the curved top of the Nine Arch Bridge in Ella.
    const head=depotX(t);
    function rail(x){return 308+.000064*(x-1210)*(x-1210);}
    ctx.save();ctx.beginPath();ctx.rect(500,245,744,100);ctx.clip();
    for(let i=0;i<8;i++){
      const pos=head-i*57;
      if(pos>1303||pos<434)continue;
      const x=pos,y=rail(x);
      ctx.save();ctx.translate(x,y);ctx.rotate(.000128*(x-1210));
      ctx.globalAlpha=clamp(Math.min((x-475)/78,(1264-x)/65),0,1)*.93;
      ctx.fillStyle='#182033';ctx.fillRect(-29,-3.2,58,3.6);
      ctx.fillStyle='#113664';ctx.fillRect(-27,-16,54,13.5);
      ctx.fillStyle='#dfbf77';ctx.fillRect(-27,-6,54,1.15);
      ctx.fillStyle='#2273a3';ctx.fillRect(-26,-14,52,6);
      for(let j=0;j<8;j++){ctx.fillStyle=j%3?'#081d31':'#b0d3c2';ctx.fillRect(-24+j*6.22,-13,4.2,3.8);}
      ctx.fillStyle='#9e9e91';ctx.fillRect(-27,-17,54,2.2);
      ctx.fillStyle='#f8d591';ctx.fillRect(-26,-17.2,51,.84);
      if(i===0){
        ctx.fillStyle='#186592';ctx.fillRect(13,-19,14,15);
        ctx.fillStyle='#142d45';ctx.fillRect(17,-17,10,5);
        ctx.fillStyle='#f8b54b';ctx.fillRect(26,-12,2,7);
        ctx.fillStyle='#fffadd';ctx.fillRect(27,-11,2.6,2.6);
      }
      ctx.restore();
    }
    ctx.restore();
    if(head>528&&head<1208)light(head+27,rail(head)-11,9,5,'#ffce6b',.74);
  }
  function depotX(s){return mod(s*44+419,1610)+338;}

  function draw(index){
    if(!prefs.scenes){
      layer.hidden=true;scene=-1;last=t;
      return;
    }
    // Motion and light are drawn at up to 1920x1080 then composited above the
    // full-resolution background. This bounds the cost on 4K and 8K screens.
    layer.hidden=false;
    const w=Math.min(canvas.width,1920);
    if(layer.width!==w){layer.width=w;layer.height=w*9/16;scene=-1;}
    const id=stages[index][0];
    // Silhouettes render in the main camera, including on intermediate frames.
    switch(id){
      case 'dusk':flock(177,9,9);break;
      case 'moon':leaves(['#ffe5f2','#ed88b2','#ffcdda'],5.7);break;
      case 'lion':flock(150,8,9,'#2c2323',-1);break;
      case 'ella':train();flock(164,7,7);break;
      case 'tide':flock(220,5,13,'#38222b',-1);break;
      case 'heaven':leaves(['#f68025','#be2a09','#ff3f0d'],7.6,-1);break;
      case 'sun':flock(153,7,8);leaves(['#fff39a','#f98c33','#efe191'],5.7,1,.68);break;
    }
    if(index===scene&&!due())return;
    last=t;scene=index;
    hasFilm=!failed&&!film.error&&film.readyState>=2;
    c.setTransform(w/1280,0,0,w/1280,0,0);
    c.clearRect(0,0,1280,720);c.save();c.globalCompositeOperation='lighter';
    switch(id){
      case 'harbor':storm();break;
      case 'rain':city();break;
      case 'dusk':
        sun(639,264,192);mist(220,141,.11);
        pool(515,379,218,107,.16,640,'#ffecac');
        light(640,595,71,168,'#ffa135',.16+.06*sin(3*t));
        specks('#ffdd69',25,-1);break;
      case 'moon':
        falls(286,409,31,65,.33,false,5);falls(1105,351,21,78,.31,false,-12);
        light(637,166,227,236,'#84cfff',.16+.055*sin(1.8*t));
        for(const x of [69,1210]){
          light(x,418,79,69,'#ff7614',.4+.11*sin(t*5.7+x));
          light(x,598,39,85,'#fb7812',.21+.08*sin(t*5.7+x));
        }
        mist(395,145,.21);break;
      case 'lion':
        sun(127,161,174);falls(884,360,35,80,.57,false,-11);
        mist(255,145,.23);mist(361,117,.26);specks('#ffea8c',34);break;
      case 'frost':polar();break;
      case 'forge':blaze();break;
      case 'ella':
        sun(209,202,204);mist(131,170,.24);mist(347,205,.31);
        specks('#ffef80',33);break;
      case 'tide':surf();break;
      case 'grotto':
        for(const [x,y,w,h] of [[426,375,34,92],[492,375,40,96],[612,369,41,79],[543,257,88,108],[508,193,32,59],[855,260,159,206],[1058,385,66,86],[1118,292,47,79]])falls(x,y,w,h,.61);
        mist(396,126,.41);pool(316,469,749,64,.37,812);
        light(774,216,103,329,'#66ebff',.27+.08*cos(.97*t),.28);
        for(const x of [76,1230])light(x,384,124,136,'#a227fe',.25+.17*sin(t*1.5+x));
        specks('#76ffee',63,-1);break;
      case 'heaven':
        falls(946,271,37,210,.57,false,-10);falls(1108,267,29,217,.56,false,-11);
        falls(192,363,20,99,.47,false,7);falls(655,325,13,74,.5);
        mist(281,196,.32);mist(399,156,.58);
        light(271,143,70,309,'#ffdd93',.19+.08*sin(.75*t),-.76);break;
      case 'sun':
        sun(1092,189,186);falls(898,364,63,94,.51,false,14);falls(768,348,51,71,.45);
        falls(998,291,62,68,.42);falls(764,298,88,37,.41,false,16);
        mist(267,124,.16);mist(355,146,.24);
        light(1026,292,59,308,'#ffe3a8',.17+.064*sin(t),.63);break;
    }
    c.restore();
  }
  return {draw,advance,due};
})();
