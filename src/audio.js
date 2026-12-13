// audio.js
'use strict';
// Oscillators and a short noise buffer keep the soundtrack and hits self-contained.
const sound=(()=>{
  let ctx,out,noise,beat=0,next=0,paused=false,muted=false;
  try{muted=localStorage.riftSound==='off';}catch{}
  function wake(){
    if(!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();out=ctx.createGain();out.gain.value=muted?0:.46;out.connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate*.55,ctx.sampleRate);
      let data=noise.getChannelData(0);
      for(let n=0;n<data.length;n++)data[n]=Math.random()*2-1;
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function tone(start,end,length,power,type='sine',offset=0){
    if(!ctx||muted)return;
    const now=ctx.currentTime+offset,g=ctx.createGain(),n=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
    if(type==='noise'){
      n.buffer=noise;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(start,now);
      filter.frequency.exponentialRampToValueAtTime(end,now+length);n.connect(filter);filter.connect(g);
    }else{
      n.type=type;n.frequency.setValueAtTime(start,now);n.frequency.exponentialRampToValueAtTime(end,now+length);
      n.connect(g);
    }
    g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(power,now+.005);g.gain.exponentialRampToValueAtTime(.001,now+length);
    g.connect(out);n.start(now);n.stop(now+length+.01);
  }
  function play(event,info){
    if(!ctx||muted)return;
    switch(event){
      case 'hover':tone(680,910,.065,.085,'square');break;
      case 'confirm':tone(393,430,.1,.18,'square');tone(790,940,.16,.15,'square',.06);break;
      case 'swing':case 'jump':case 'dash':tone(2400,150,.16,.26,'noise');break;
      case 'break':tone(5800,260,.16,.72,'noise',.045);tone(1200,140,.075,.73,'noise');tone(83,34,.44,.88);tone(920,300,.09,.33,'triangle',.07);break;
      case 'equip':tone(510,1140,.18,.18,'sine');tone(760,1700,.18,.12,'sine',.05);break;
      case 'summon':tone(490,3200,.28,.49,'noise');tone(810,1940,.32,.14,'triangle');tone(78,36,.35,.4);break;
      case 'parry':tone(880,1760,.22,.36,'triangle');tone(1320,2640,.27,.24,'sine',.02);break;
      case 'slam':tone(95,31,.33,.92);tone(1300,60,.23,.62,'noise');break;
      case 'land':tone(320,58,.13,.22,'noise');break;
      case 'guard':tone(380,190,.1,.27,'triangle');tone(8500,200,.12,.35,'noise');break;
      case 'hit':{
        const hard=info.damage>9||info.big,detune=.94+.12*Math.random();
        tone(5800,92,hard?.33:.135,.77,'noise');tone((hard?133:188)*detune,34,hard?.34:.23,.93);
        tone(340,36,.115,.33,'triangle');
        if(hard){tone(2100,190,.22,.43,'noise',.035);tone(81,31,.36,.58,'sine',.062);}
        if(info.weapon){tone(1730,450,.18,.22,'triangle');tone(2760,1770,.21,.08,'sine');}
        break;
      }
      case 'teleport':case 'cast':tone(1300,48,.27,.23,'sawtooth');break;
      case 'super':tone(110,970,.38,.19,'sawtooth');tone(350,3200,.3,.45,'noise');break;
      case 'ko':tone(170,32,.88,.5,'triangle');tone(2300,30,.49,.6,'noise');break;
      case 'fight':tone(175,70,.37,.46,'sawtooth');tone(880,440,.37,.26,'triangle');break;
      case 'victory':[261,330,392,523,784].forEach((v,i)=>tone(v,v,.48,.22,'square',i*.107));break;
    }
  }
  function music(playing,stage){
    if(muted||!ctx||!playing||document.hidden){next=0;return;}
    if(next<ctx.currentTime-.1)next=ctx.currentTime;
    if(next>ctx.currentTime+.04)return;
    const delay=Math.max(0,next-ctx.currentTime),i=beat%16,bar=(beat>>4)%4;
    const bass=[55,41.2,49,36.71][bar]*[1,1.122,1.335,1.498,1.189,.891,1.059,1.26,.944,1.414,.84,1.587][stage];
    if(i%4===0)tone(146,39,.185,.34,'sine',delay);
    if(i%4===2)tone(7800,1900,.083,.09,'noise',delay);
    if(i%8===4)tone(3200,280,.14,.18,'noise',delay);
    if([0,3,6,8,10,14].includes(i))tone(bass*2,bass*1.97,.2,.095,'triangle',delay);
    if(i%2===0){
      const pitch=bass*[4,6,8,12,8,6,12,8][(i>>1)+stage&7];
      tone(pitch,pitch,.21,.031,'square',delay);
    }
    next+=15/[126,136,117,129,123,140,115,132,112,125,143,118][stage];beat++;
  }
  return {wake,play,music,get muted(){return muted;},toggle(){
    wake();muted=!muted;if(out)out.gain.value=muted?0:.46;
    try{localStorage.riftSound=muted?'off':'on';}catch{}if(!muted)play('confirm');
  }};
})();
