// combat.js
// Rift Rush. The combat simulation runs in fixed 1/60 s steps.
// All coordinates are in arena units (1280 across), with height measured up from the floor.
'use strict';
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const stages=[['dusk','Ember Heights'],['rain','Dynamo Row'],['moon','Moonfall Gate'],['lion','Lion Rock'],['frost','Aurora Base'],['forge','Cinder Forge'],['ella','Ella Heights'],['tide','Coral Bay'],['grotto','Starfall Cave'],['heaven','Dragon Peak'],['harbor','Storm Harbor'],['sun','Sun Palace']];
const route=[0,1,5,2,3,4,7,6,8,9];
// The last gate is the hero's own echo. Visit each opponent's home stage.
const ladderFor=hero=>[1,6,3,8,5,0].map(n=>(hero+n)%roster.length);
const attacks=['LP','HP','LK','HK','S1','S2','EX','TR','WP'];
// These summoned relics all use the same cooldown. Switching never clears it.
const relics=[
  ['Nova Blade','nova','A sweeping arc with the longest reach.'],
  ['Star Hammer','hammer','A slower downward smash that breaks a held block.'],
  ['Prism Claws','claws','Two quick strikes while rushing forward.']
];
const roster=[
  {name:'Kael',color:'#ff5926',style:'Ember karate',speed:5.5,power:1,height:305,
   story:'When the sky split above the harbor, Kael’s sister vanished. He enters the Rift Rush tournament to follow her trail through the breach.',
   ending:'A familiar red ribbon slips through the closing rift. This time Kael catches his sister’s hand and brings her home.',
   combos:[['Coal Spark','LP LP HP'],['Sun Cutter','LP LK HK'],['Cinder Rush','LK LP HP']],
   moves:[['Ember Wave','fire','Launch a fireball across the arena.'],['Blazing Fist','rush','Surge forward with a straight punch.'],['Solar Break','burst','Unleash a giant wave of fire.']]},
  {name:'Vex',color:'#28ebff',style:'Voltage kickboxing',speed:6.35,power:.94,height:295,
   story:'A courier from Dynamo Row, Vex runs messages across the blackout zone. She needs the rift’s charge to restart her neighborhood’s grid.',
   ending:'Vex feeds the last pulse into the rails. One by one, the lights of Dynamo Row flicker back to life.',
   combos:[['Short Circuit','LK LK HK'],['Live Wire','LP HP HK'],['Overdrive','LP LK HP']],
   moves:[['Flash Step','slide','Slide under high attacks with a low kick.'],['Arc Wheel','rise','Leap into a rising kick.'],['Voltage Run','blitz','Dash through the arena with a charged kick.']]},
  {name:'Atlas',color:'#ffbe23',style:'Heavyweight boxing',speed:4.55,power:1.14,height:328,
   story:'A dockworker and retired champion, Atlas saw the rift swallow his crew’s ship. He returns to the ring to bring it back.',
   ending:'A ship’s horn echoes across the harbor. Atlas grins as his crew waves from the deck, safe in their own time.',
   combos:[['Anchor Drop','LP HP HP'],['Heavy Tide','LK LP HP'],['Quake Line','LP LK HK']],
   moves:[['Iron Engine','rush','Charge into a heavy cross.'],['Sky Hammer','upper','Lift a nearby rival off the ground.'],['Fault Line','quake','Send a shockwave along the ground.']]},
  {name:'Onyx',color:'#d193ff',style:'Shadow arts',speed:6.02,power:.97,height:302,
   story:'The last keeper of Moonfall Gate, Onyx was guarding the seal when it shattered. He must face his own echo to repair it.',
   ending:'Onyx folds his shadow into the seal. Above Moonfall Gate, the two halves of the sky finally meet.',
   combos:[['Night Bloom','LP LK LP'],['Ghost Step','LK HK HP'],['Dusk Fang','LP LP HK']],
   moves:[['Ghost Coil','orb','Cast a slow orb that covers your approach.'],['Veil Strike','warp','Blink near your rival and strike.'],['Midnight Rift','storm','Release three waves of shadow.']]},
  {name:'Mira',color:'#43ffc4',style:'Monsoon dance',speed:6.6,power:.93,height:300,
   story:'When the rift silenced the wind around Lion Rock, Mira lost the rhythm of her village’s rain dance. She enters the tournament to bring the monsoon home.',
   ending:'Mira steps onto the terrace and spins. The first drops strike hot stone. In the valley below, a thousand roofs drum the beat back to her.',
   combos:[['Jasmine Step','LK LP HK'],['Crosswind','LP HP LK'],['Rain Dance','LK LK HP']],
   moves:[['Jade Gust','gust','Send a spiraling gust across the stage.'],['Gale Kick','gale','Leap forward and kick your rival into the air.'],['Monsoon Eye','cyclone','A towering cyclone launches your rival.']]},
  {name:'Rook',color:'#96ddff',style:'Glacier boxing',speed:4.8,power:1.1,height:324,
   story:'Rook kept the radio running at Aurora Base until a rift froze the entire outpost. Now he follows a faint distress call from his missing team.',
   ending:'The last ice wall shatters. Rook hears five voices calling his name over the radio. He smiles, picks up his pack and heads into the snow.',
   combos:[['Cold Snap','HP LP HP'],['Whiteout','LP HK HP'],['Snowdrift','LK HP HK']],
   moves:[['Frost Floe','floe','Skim ice shards along the floor. Jump to avoid them.'],['Polar Drive','polar','Rush forward with an icy uppercut.'],['Deep Freeze','glacier','Raise a crushing ice column at the rival’s position.']]},
  {name:'Nila',color:'#ff579b',style:'Capoeira',speed:6.9,power:.91,height:297,
   story:'The rift stole every sound from Coral Bay except one drum. Nila follows its beat across the islands, hoping to find the other musicians.',
   ending:'One last turn sends a wave across the bay. When it breaks on the sand, a hundred drums answer Nila’s call.',
   combos:[['Samba Step','LK LP LK'],['Tidal Spin','LK LK HK'],['Pink Horizon','LP HK LK']],
   moves:[['Low Tide','reel','Glide in low to sweep under a high strike.'],['Sun Dive','aerial','Vault forward into a descending kick.'],['Carnival','samba','Chain a sweep into two leaping kicks.']]},
  {name:'Bram',color:'#a2f24c',style:'Sumo wrestling',speed:4.25,power:1.17,height:331,
   story:'Bram left the ring to look after a mountain railway. When the last train disappeared into the rift, he promised to bring every passenger home.',
   ending:'Bram plants his feet and pulls the worlds together. A blue train rolls out of the morning mist, right on time.',
   combos:[['Stone Wall','LP LP HP'],['Summit Push','HP LP HK'],['Heavy Rail','LK HP HP']],
   moves:[['Iron Palm','palm','Absorb one normal hit as you charge forward.'],['Bridge Toss','cast','Catch a grounded rival through their guard and swap sides.'],['Earth Drum','fault','Stamp out a rolling wall of stone. Jump to escape.']]},
  {name:'Tala',color:'#ff8731',style:'Muay Thai',speed:5.98,power:1.03,height:292,
   story:'Tala’s first championship bell still rings in the cave where her coach vanished. She has one night to follow its echo before the gate closes.',
   ending:'A second bell rings as Tala steps through the gate. Her coach stands in her corner again, holding out a towel.',
   combos:[['Bell Ringer','LP HP LK'],['Copper Sun','LK HK HP'],['Fire Step','LK LP HK']],
   moves:[['Tiger Knee','knee','Leap in with a rising knee.'],['Brass Elbow','elbow','Step into a quick elbow strike at close range.'],['Eight Limbs','flurry','Close the gap with an elbow, knee and high kick.']]},
  {name:'Sen',color:'#7eb5ff',style:'White crane kung fu',speed:5.2,power:1.02,height:304,
   story:'Sen sealed the mountain gate fifty years ago. Now a younger version of himself has opened it from the other side.',
   ending:'Sen offers his younger self a seat and pours tea. The dragon curls around the mountain as the two men watch the last gate close.',
   combos:[['Crane Wing','LP LK LP'],['Blue Lotus','LK LP HP'],['Still Water','HP LP LK']],
   moves:[['Twin Moons','twin','Send two rings of energy at different heights.'],['Quiet Palm','chi','Step through a projectile and push your rival away.'],['Sky Mirror','zen','Summon a rising pillar of light under your rival.']]}
];
const neutral=()=>({axis:0,down:false,block:false,press:[]});
const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function hurtbox(p){
  let h=p.spec.height*(p.crouch?.59:.96);
  return {x:p.x-57,y:p.y+4,w:114,h:h-4};
}
function hitbox(p,showContact=false){
  const a=p.action;
  if(!a||a.shot||(a.hit&&!showContact)||a.frame<a.start||a.frame>=a.start+a.live)return null;
  return {x:p.x+(p.dir===1?12:-a.reach),y:p.y+a.low,w:a.reach-12,h:a.high-a.low};
}
// Startup, live frames, recovery, damage, reach, lower and upper edge, art pose
const frames={
  LP:[5,5,9,5,177,153,250,1],HP:[11,6,15,10,207,115,260,1],
  LK:[7,6,11,6,195,133,265,2],HK:[13,6,16,12,219,190,285,2],
  low:[8,6,12,7,190,10,108,2],fire:[17,2,23,13,0,0,0,1],orb:[14,2,24,12,0,0,0,1],
  rush:[12,12,19,15,190,105,235,1],slide:[9,14,17,12,174,10,112,2],
  rise:[7,14,17,14,200,57,265,2],upper:[9,9,18,17,157,62,326,7],
  warp:[15,7,20,14,186,122,252,1],burst:[18,2,26,32,0,0,0,1],
  blitz:[8,24,18,33,209,51,286,2],quake:[15,3,25,34,0,0,0,7],storm:[10,24,24,13,0,0,0,1],
  gust:[12,3,21,12,0,0,0,1],gale:[10,13,18,15,190,65,254,2],cyclone:[15,3,30,32,0,0,0,7],
  floe:[17,3,24,12,0,0,0,1],polar:[11,12,22,15,176,58,312,7],glacier:[22,5,31,35,0,0,0,7],
  reel:[10,17,16,12,193,5,106,16],aerial:[17,12,15,16,212,18,176,18],
  samba:[10,31,23,11,215,9,267,16],palm:[11,13,23,14,186,110,236,17],
  cast:[13,6,29,18,178,45,240,17],fault:[19,4,29,35,0,0,0,15],
  knee:[8,16,18,14,151,94,258,15],elbow:[6,6,18,12,151,133,242,19],
  flurry:[10,28,24,11,181,45,274,19],twin:[13,11,25,7,0,0,0,17],
  chi:[10,12,24,15,202,101,264,17],zen:[18,5,32,34,0,0,0,7],
  TR:[6,5,24,13,121,53,229,17],lift:[9,7,19,10,158,60,328,7],
  dive:[4,16,13,11,190,0,165,18],close:[7,5,16,10,151,145,235,19],
  overhead:[19,6,21,13,181,45,278,14],fly:[6,13,12,11,212,70,234,22],
  spin:[13,9,17,13,233,92,216,23],cart:[10,14,18,12,199,77,313,24],
  swap:[8,5,25,11,126,42,231,17],fracture:[12,6,26,9,131,46,230,17],
  nova:[12,9,21,16,353,35,259,14],hammer:[21,7,23,20,243,4,309,14],
  claws:[7,19,18,9,208,93,257,1]
};
function fighter(id,i,prior){
  return {id,i,spec:roster[id],x:i?925:355,y:0,vx:0,vy:0,dir:i?-1:1,hp:100,trail:100,
    stride:0,stepV:0,land:0,downTime:0,toss:0,injury:0,relic:prior?.relic??id%3,recast:0,airDash:false,leap:0,parry:0,parryCd:0,heldGuard:false,
    meter:prior?.meter||0,wins:prior?.wins||0,stun:0,guardStun:0,dash:0,dashCd:0,cd:0,
    action:null,queue:null,walk:0,crouch:false,block:false,inv:0,flash:0,chain:[],hits:0,last:-100,hurtAt:-100,
    note:'',noteTime:0,brain:{delay:18,axis:0,hold:0},history:[],damage:0};
}
class Battle{
  constructor(ids,mode,level,stage,emit=()=>{}){
    this.ids=ids; this.mode=mode; this.training=mode==='training'; this.level=level; this.stage=stage;
    this.dummy=0; this.speed=1;this.boxes=false; this.emit=emit; this.round=1;this.tick=0;this.fighters=[];
    this.reset();
  }
  reset(clear=false){
    this.fighters=this.ids.map((id,i)=>fighter(id,i,clear?null:this.fighters[i]));
    if(this.training)this.fighters[0].meter=100;
    this.phase=this.training?'active':'intro';this.delay=100;this.time=99*60;this.shots=[];
    this.freeze=0;this.winner=-1;this.finisher='';this.fightTime=0;
  }
  cpu(p,q,level){
    const b=p.brain, d=Math.abs(p.x-q.x),toward=Math.sign(q.x-p.x),r=Math.random;
    const a=neutral();
    if(--b.delay<=0){
      b.delay=[21,12,6][level]+Math.floor(r()*[20,11,7][level]); b.axis=0;
      const danger=(q.action&&d<320)||this.shots.some(s=>s.owner!==p.i&&Math.abs(s.x-p.x)<260);
      if(danger&&r()<[.17,.46,.76][level])b.hold=13+level*3;
      else if(level&&d<173&&r()<level*.12){a.down=!q.injury;a.press.push('TR');b.axis=-toward;}
      else if(level&&d<330&&!p.recast&&r()<level*.17)a.press.push('WP');
      else if(level&&d<224&&q.block&&r()<.35){b.axis=-toward;a.press.push('HP');}
      else if(d<172&&q.block&&!q.y&&level&&r()<.4*level)a.press.push('TR');
      else if(q.y>50&&d<205&&r()<.3*level){a.down=true;a.press.push('HP');}
      else if(p.y>25&&d<290)a.press.push(r()<.5?'HP':'HK');
      else if(p.meter>=100&&r()<.52)a.press.push('EX');
      else if(d>232){
        if(r()<[.12,.23,.29][level]&&!p.cd)a.press.push(r()<.6?'S1':'S2');
        else{
          b.axis=toward;
          if(r()<.13)a.press.push('jump');
          else if(d>400&&r()<.18+level*.12)a.press.push('dash');
        }
      }else if(r()<[.54,.77,.91][level]){
        const best=p.spec.combos[b.plan||0][1].split(' ');
        if(p.chain.length&&level&&r()<level*.46)a.press.push(best[p.chain.length%3]);
        else if(!p.cd&&r()<.17)a.press.push(r()<.5?'S1':'S2');
        else if(level&&r()<.24){b.axis=toward;a.down=r()<.43;a.press.push('HK');}
        else if(level&&r()<.5){b.plan=Math.floor(r()*3);a.press.push(p.spec.combos[b.plan][1].split(' ')[0]);}
        else a.press.push(attacks[Math.floor(r()*4)]);
      }else if(r()<.44)b.axis=-toward;else b.hold=12;
    }
    a.block=b.hold-->0;a.axis=a.block?0:b.axis;return a;
  }
  tell(p,label,duration=55){p.note=label;p.noteTime=duration;}
  start(p,q,key,axis=0){
    const n=attacks.indexOf(key);
    if(n<0)return;
    if(n===6&&p.meter<100){this.tell(p,'Need full super',35);return;}
    if((n===4||n===5)&&p.cd){this.tell(p,'Recharging',20);return;}
    if(key==='WP'){
      if(p.crouch){
        p.relic=(p.relic+1)%relics.length;
        this.tell(p,relics[p.relic][0],46);this.emit('equip',p);return;
      }
      if(p.recast){this.tell(p,'Weapon charging',25);return;}
      if(p.y||p.vy)return;
      p.recast=330;
    }
    if((key==='TR'||key==='S2'&&p.spec.moves[1][1]==='cast')&&p.y>0)return;
    let type=n>=4&&n<=6?p.spec.moves[n-4][1]:key;
    if(p.crouch&&key==='LK')type='low';
    if(p.crouch&&key==='HP')type='lift';
    if((p.y>0||p.vy>0)&&key==='HK')type='dive';
    if((p.y>0||p.vy>0)&&key==='HP')type='fly';
    if(type==='HP'&&axis===p.dir&&Math.abs(q.x-p.x)<201)type='close';
    if(type==='HP'&&axis===-p.dir)type='overhead';
    if(type==='HK'&&p.crouch)type='cart';
    if(type==='HK'&&axis===p.dir)type='spin';
    if(type==='TR')type=p.crouch?'fracture':axis===-p.dir?'swap':'TR';
    if(type==='WP')type=relics[p.relic][1];
    const grapple=key==='TR'||type==='cast';
    const [start,live,recover,damage,reach,low,high,pose]=frames[type];
    const big=n===6;
    const impaired=p.injury>0&&['HP','LP'].includes(key);
    p.action={type,key,start,live,recover,damage:impaired?Math.ceil(damage*.5):damage,reach,low,high,pose,frame:0,hit:false,big,
      target:q.x,grapple,shot:['fire','orb','burst','storm','quake','gust','cyclone','floe','glacier','fault','twin','zen'].includes(type)};
    p.block=false;p.crouch=['low','slide','reel'].includes(type);p.walk=0;
    const technique={lift:'Launcher',close:'Elbow',dive:'Dive kick',spin:'Spin kick',cart:'Cartwheel',fly:'Sky punch',overhead:'Guard crush'}[type];
    if(technique)this.tell(p,technique,28);
    if(key==='WP'){this.tell(p,relics[p.relic][0],55);this.emit('summon',p);}
    if(n>=4&&n<=6){
      this.tell(p,p.spec.moves[n-4][0],56);p.cd=54;
      if(big){p.meter=0;p.inv=27;this.freeze=16;this.emit('super',p);}
    }
    p.history.push([key,this.tick]);if(p.history.length>7)p.history.shift();
    this.emit('swing',p);
  }
  runMove(p,q){
    let a=p.action;const f=++a.frame,t=a.type;
    const elapsed=f-a.start;
    if(elapsed===-1&&p.y===0){
      const jump=({rise:12,gale:10,upper:7.2,polar:6,knee:10,lift:5})[t];
      if(jump)p.vy=jump;
    }
    if(t==='claws'){
      a.part=elapsed<10?0:2;
      if(elapsed===10){a.hit=false;a.landed=false;a.pose=14;}
    }
    if(t==='aerial'&&f===4&&!p.y)p.vy=14;
    if(t==='dive'&&elapsed===0)p.vy=-Math.max(7,Math.min(14,p.y/11));
    // The two combination supers have distinct strikes and recovery between contacts.
    if(t==='samba'||t==='flurry'){
      const part=elapsed>=20?2:elapsed>=10?1:0;
      if(elapsed===10||elapsed===20){a.hit=false;a.landed=false;}
      a.pose=(t==='samba'?[16,2,18]:[19,15,2])[part];a.part=part;
      a.high=a.pose===16?110:272;a.low=a.pose===16?8:53;
      if(t==='samba'&&elapsed===15)p.vy=8;
    }
    if(t==='warp'){
      if(f===9){this.emit('teleport',p);p.x=q.x-p.dir*Math.min(171,Math.abs(q.x-p.x));p.inv=7;this.emit('teleport',p);}
    }else if(!a.hit&&f<=a.start+a.live){
      const lunge={rush:17,slide:15,blitz:27,rise:7,upper:4,gale:13,polar:14,reel:14,aerial:13,claws:10,hammer:4,spin:5,cart:8,fly:7,samba:16,palm:15,cast:9,knee:15,elbow:8,flurry:15,chi:16,dive:8};
      const first=t==='aerial'?4:Math.max(1,a.start-5);
      if(lunge[t]&&f>=first){
        const phase=(f-first+1)/(a.start+a.live-first+2);
        p.x+=p.dir*lunge[t]*(.28+1.1*Math.sin(phase*Math.PI));
      }else if(f<=a.start&&!a.shot)p.x+=p.dir*(t==='HP'?5:2)*Math.sin(f/a.start*Math.PI);
    }
    if(a.shot&&(elapsed===0||(t==='storm'&&(elapsed===10||elapsed===20))||(t==='twin'&&elapsed===10))){
      const radius={fire:37,orb:40,burst:83,quake:76,storm:46,gust:52,cyclone:85,floe:45,glacier:98,fault:78,twin:36,zen:93}[t];
      const pillar=t==='glacier'||t==='zen',tall=t==='cyclone'||pillar;
      this.shots.push({x:pillar?a.target:p.x+104*p.dir,y:tall?174:t==='floe'?43:t==='quake'||t==='fault'?65:t==='twin'?(elapsed?85:205):p.y+156,
        halfHeight:tall?174:radius, vx:pillar?0:p.dir*({orb:8,cyclone:18,gust:17,floe:15,twin:16}[t]??(a.big?20:14)),
        owner:p.i,radius,a:{...a},age:0});this.emit('cast',p);
    }
    if(f>=a.start+a.live+a.recover)p.action=null;
  }
  buffer(p,input){
    if(input.press.includes('jump'))p.leap=9;
    for(const key of input.press)if(attacks.includes(key))p.queue={key,axis:input.buffered?.axis??input.axis,down:input.buffered?.down??input.down,ttl:18};
  }
  move(p,q,input){
    for(const key of ['stun','guardStun','cd','inv','flash','dashCd','noteTime','parry','parryCd','land','downTime','recast','injury','leap'])if(p[key]>0)p[key]--;
    const guardTap=input.block&&!p.heldGuard;
    p.heldGuard=input.block;
    if(p.toss){
      const u=(26- --p.toss)/26;
      p.x=p.fromX+(p.toX-p.fromX)*u*u*(3-2*u);
      p.y=4*u*(1-u)*p.arc;
      if(!p.toss){p.downTime=14;this.emit('slam',p);}
      return;
    }
    if(this.tick-p.last>54){p.chain=[];p.hits=0;}
    if(p.queue&&--p.queue.ttl<=0)p.queue=null;
    this.buffer(p,input);
    p.walk=0;
    // A successful hit can chain into a matching combo without waiting for full recovery.
    if(p.action?.landed&&p.queue&&p.action.frame>=p.action.start+4){
      const chain=p.chain.concat(p.queue.key).join(' ');
      if(p.chain.length&&p.spec.combos.some(c=>c[1].startsWith(chain)))p.action=null;
    }
    // A jump during launcher hit-stop follows the target up for an air combo.
    if(p.leap&&p.action?.type==='lift'&&p.action.landed){
      p.action=null;p.leap=0;p.vy=16;p.stepV=p.dir*5.8;
      this.tell(p,'Air chase',27);this.emit('jump',p);
    }
    if(!p.stun&&!p.action&&!p.dash&&!p.guardStun){
      p.dir=p.x<q.x?1:-1;
      p.crouch=p.y===0&&input.down;
      p.block=input.block&&p.y===0&&p.queue?.key!=='WP';
      if(p.block&&guardTap&&!p.parryCd){p.parry=6;p.parryCd=28;}
      if(!p.block){
        if(p.leap&&p.y===0){p.leap=0;
          p.vy=21;p.crouch=false;if(input.axis)p.stepV=input.axis*p.spec.speed;this.emit('jump',p);
        }
        if(input.press.includes('dash')&&!p.dashCd&&!p.crouch&&(p.y||p.vy)&&!p.airDash){
          p.airDash=true;p.vy=4;p.dash=9;p.dashDir=input.axis||p.dir;p.dashCd=17;
          this.emit('dash',p);this.tell(p,'Air dash',23);
        }else if(input.press.includes('dash')&&!p.dashCd&&!p.crouch&&!p.y&&!p.vy){
          p.dash=11;p.dashDir=input.axis||p.dir;p.dashCd=30;this.emit('dash',p);
          if(p.dashDir!==p.dir){p.inv=7;this.tell(p,'Evade',18);}
        }
        if(p.queue&&!p.dash){p.crouch=p.y===0&&!p.vy&&p.queue.down;this.start(p,q,p.queue.key,p.queue.axis);p.queue=null;}
        if(!p.crouch&&!p.dash&&!p.action){p.walk=input.axis;}
      }
    }
    // Accelerate over several frames. Preserve takeoff velocity in the air.
    const inAir=p.y>0||p.vy>0;
    const aim=p.walk*p.spec.speed*(p.walk===p.dir?1:.81);
    if(p.dash||p.stun)p.stepV=0;
    else if(inAir)p.stepV+=clamp(aim-p.stepV,-.24,.24);
    else p.stepV+=clamp(aim-p.stepV,-1.72,1.72);
    p.x+=p.stepV;
    if(!inAir)p.stride+=p.stepV*p.dir;
    if(p.dash){p.x+=p.dashDir*(5+15*Math.sin(Math.PI*(11.5-p.dash)/11));p.dash--;}
    if(p.action)this.runMove(p,q);
    p.x+=p.vx;p.vx*=.81;p.y+=p.vy;p.vy-=1.03;
    if(p.y<=0){
      if(p.vy < -5){p.land=5;this.emit('land',p);if(p.action?.type==='dive')p.action=null;}
      p.vy=0;p.y=0;p.airDash=false;
    }
    p.x=clamp(p.x,85,1195);
  }
  contact(p,q,a,x,y){
    if(q.inv||q.hp<=0||q.toss||q.downTime)return false;
    if(a.grapple&&(q.y>0||q.vy>0||q.stun||p.stun))return false;
    if(a.shot&&q.action?.type==='chi'&&q.action.frame<=19)return false;
    const crush=q.block&&!q.parry&&['overhead','hammer'].includes(a.type);
    const blocked=q.block&&!q.stun&&!a.grapple&&!crush;
    const side=Math.sign(q.x-p.x)||1;
    const special=attacks.indexOf(a.key)>3&&a.key!=='TR';
    const mid=a.part!==undefined&&a.part<2;
    if(blocked&&q.parry&&!a.big){
      q.parry=0;q.inv=10;q.guardStun=0;q.meter=clamp(q.meter+18,0,100);
      if(!a.shot){p.action=null;p.stun=21;p.vx=-side*4;p.chain=[];}
      this.tell(q,'Parry',37);this.freeze=7;
      this.emit('parry',{x,y,side,big:false,color:q.spec.color});return true;
    }
    if(!special&&!a.grapple&&q.action?.type==='palm'&&!q.action.absorbed&&q.action.frame<=22){
      q.action.absorbed=true;this.tell(q,'Armor',30);this.emit('guard',{x,y,side,big:false});return true;
    }
    let damage=0,finish=false;
    if(blocked){
      damage=special?Math.min(q.hp-1,a.big?4:2):0;
      q.guardStun=11;q.vx=side*5;q.meter=clamp(q.meter+4,0,100);
      this.tell(q,'Block',23);this.freeze=Math.max(3,this.freeze);
    }else{
      if(this.tick-p.last>54){p.hits=0;p.chain=[];}
      a.landed=true;p.hits++;p.last=this.tick;
      p.chain.push(a.key);p.chain=p.chain.slice(-3);
      const combo=p.spec.combos.find(c=>c[1]===p.chain.join(' '));
      if(combo){finish=true;this.tell(p,combo[0],62);p.chain=[];}
      damage=Math.round(a.damage*(a.big?1:p.spec.power))+(finish?9:0);
      q.stun=finish?29:a.big?24:p.spec.combos.some(c=>c[1].startsWith(p.chain.join(' ')))&&p.chain.length?19:a.damage>8?17:12;
      q.flash=6;q.block=q.crouch=false;q.dash=0;q.action=null;q.chain=[];q.hits=0;q.guardStun=0;q.stepV=0;
      q.vx=side*(finish||a.big?19:a.damage>=10?8:3.2);
      if(finish||['upper','rise','blitz','gale','polar','cyclone','glacier'].includes(a.type))q.vy=a.type==='cyclone'?16:10;
      if(mid){q.vx=side*2;q.vy=0;q.stun=16;}
      else if(a.part===2||['lift','aerial','knee','fault','zen'].includes(a.type))q.vy=a.type==='lift'?16:11;
      else if(a.type==='chi')q.vx=side*27;
      if(crush)this.tell(q,'Guard broken',39);
      if(a.type==='hammer'||a.type==='cart'){q.vy=12;q.vx=side*13;}
      if(a.type==='fly'&&q.y>0){q.vy=-9;q.vx=side*17;this.tell(p,'Air smash',41);}
      if(a.grapple){
        const swap=a.type==='cast'||a.type==='swap';
        if(swap){
          // Make enough room behind the thrower even with their back to the wall.
          p.x=side===1?Math.max(p.x,230):Math.min(p.x,1050);
        }
        q.toss=26;q.fromX=q.x;q.arc=swap?211:128;q.vx=q.vy=0;q.stun=45;
        q.toX=clamp(p.x+side*(swap?-244:365),85,1195);
        if(swap&&Math.abs(q.toX-p.x)<125)q.toX=clamp(p.x+side*290,85,1195);
        p.inv=25;this.tell(p,a.type==='swap'?'Side swap':swap?'Bridge Toss':'Throw',44);
        if(a.type==='fracture'){
          q.injury=240;q.arc=77;q.toX=clamp(p.x+side*246,85,1195);
          this.tell(p,'Arm break',54);this.tell(q,'Punch power ↓',52);
          this.freeze=16;this.emit('break',{x:q.x,y:q.y+188,side,color:p.spec.color});
        }
      }
      if(!a.big&&a.key!=='WP')p.meter=clamp(p.meter+damage+6,0,100);
      q.meter=clamp(q.meter+Math.ceil(damage*.75),0,100);
      this.freeze=Math.max(this.freeze,a.big?10:finish?8:a.damage>8?5:3);
    }
    if(damage)q.hurtAt=this.tick;
    q.hp=Math.max(0,q.hp-damage);p.damage=damage;
    // Classify injuries only after guard, parry, invulnerability and damage resolution.
    const weapon=a.key==='WP';
    const wound=weapon&&!blocked&&damage>0?({nova:'slice',claws:'scratch',hammer:'impact'}[a.type]||null):null;
    this.emit(blocked?'guard':'hit',{x,y,side,big:a.big||finish,color:p.spec.color,damage,kind:a.type,weapon,wound,part:a.part,lethal:q.hp<=0});
    return true;
  }
  step(inputs){
    if(this.phase==='done')return;
    if(this.freeze>0){
      this.freeze--;inputs.forEach((i,k)=>{if(k===1&&this.mode!=='versus')return;this.buffer(this.fighters[k],i);});
      return;
    }
    this.tick++;
    const ps=this.fighters;
    ps.forEach(p=>{p.trail=Math.max(p.hp,p.trail-.6);});
    if(this.phase==='intro'){
      if(--this.delay===32)this.emit('fight');
      if(!this.delay)this.phase='active';return;
    }
    if(this.phase==='end'){
      if(--this.delay<=0){
        if(ps.some(p=>p.wins===2)){this.phase='done';return;}
        if(this.winner!==-1)this.round++;this.reset();
      }return;
    }
    this.fightTime++;
    if(this.mode==='arcade')inputs[1]=this.cpu(ps[1],ps[0],this.level);
    if(this.training){
      inputs[1]=this.dummy>=3?this.cpu(ps[1],ps[0],this.dummy-3):neutral();
      if(this.dummy===1)inputs[1].block=true;
      if(this.dummy===2)inputs[1].press=['jump'];
      for(const p of ps){
        if(!p.hp||(this.tick-p.hurtAt>110&&!p.stun&&p.hp<100)){p.hp=p.trail=100;}
        if(p.i===0&&!p.action)p.meter=100;
      }
    }
    ps.forEach((p,i)=>this.move(p,ps[1-i],inputs[i]));
    const [l,r]=ps[0].x<=ps[1].x?ps:[ps[1],ps[0]];
    if(!l.toss&&!r.toss&&r.x-l.x<122&&Math.abs(l.y-r.y)<168){
      l.x=clamp((r.x+l.x-122)/2,85,1073);r.x=l.x+122;
    }
    // Snapshot both attacks before resolving contacts to allow simultaneous trades.
    const hits=ps.map(p=>({box:hitbox(p),a:p.action}));
    hits.forEach(({box,a},i)=>{
      const p=ps[i],q=ps[1-i];
      if(box&&intersects(box,hurtbox(q)))a.hit=this.contact(p,q,a,q.x-p.dir*41,q.y+clamp(box.y+box.h/2-q.y,38,q.spec.height*.87));
    });
    this.shots=this.shots.filter(s=>{
      s.x+=s.vx;s.age++;
      const q=ps[1-s.owner],b={x:s.x-s.radius,y:s.y-s.halfHeight,w:s.radius*2,h:s.halfHeight*2};
      if(s.a.type==='glacier'||s.a.type==='zen'){
        if(!s.a.hit&&s.age>=4&&s.age<14&&intersects(b,hurtbox(q)))s.a.hit=this.contact(ps[s.owner],q,s.a,s.x,s.y);
        return s.age<23;
      }
      if(intersects(b,hurtbox(q))&&this.contact(ps[s.owner],q,s.a,s.x,s.y))return false;
      return s.x>-100&&s.x<1380;
    });
    if(!this.training&&(--this.time===0||ps.some(p=>p.hp<=0))){
      this.phase='end';this.delay=129;this.winner=ps[0].hp===ps[1].hp?-1:ps[0].hp>ps[1].hp?0:1;
      this.finisher=this.winner===-1?'Draw':this.time===0?'Time up':'K.O.';
      if(this.winner!==-1)ps[this.winner].wins++;
      if(this.finisher==='K.O.')this.freeze=Math.max(this.freeze,15);
      this.emit('ko');this.shots=[];
    }
  }
}
if(typeof module!=='undefined')module.exports={Battle,neutral,roster,hitbox,hurtbox,attacks,frames,stages,route,ladderFor,relics};
