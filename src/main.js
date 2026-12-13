// main.js
'use strict';
const el=id=>document.getElementById(id);
const app=el('app'),view=el('view'),tools=el('tools'),veil=el('veil'),touch=el('touch');
const artIcons={
 scenic:'<path d="M2 20 10 6l5 8 3-5 5 11H2Z"/><circle cx="18" cy="4" r="2"/><path d="m7 11 3 2 3-2"/>',
 display:'<rect x="2" y="4" width="20" height="13" rx="1.5"/><path d="M12 17v3M8 20h8"/>',
 arcade:'<path d="M5 13h14l3 5v3H2v-3l3-5zM2 18h20M12 13V7M6 16h2m9 0h1"/><circle cx="12" cy="4" r="3"/>',
 versus:'<circle cx="9" cy="7.5" r="4"/><path d="M2 21v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2zM16 4a4 4 0 0 1 0 7.6M18 14.5a5 5 0 0 1 4 5V21h-3"/>',
 training:'<path d="M5 5v14m-3-9v4m6-7v10m8-10v10m3-12v14m3-9v4M8 12h8M2 12h3m14 0h3" stroke-width="2.8"/>',
 full:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
 exit:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
 sound:'<path d="M4 9h3l5-5v16l-5-5H4z" fill="currentColor"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
 gamepad:'<path d="M8 6h8c3 0 4 2 5 6l1 5c.4 3-2.8 4-4.5 2l-2.6-3H9l-2.7 3c-2 2-4.9.8-4.2-2.4l1-5C4 8 5 6 8 6Z"/><path d="M8 9v4m-2-2h4m5 1h.1m2.2-2h.1"/>',
 pause:'<path stroke-width="4.5" d="M8 5v14M16 5v14"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
 up:'<path d="M12 20V4M5 11l7-7 7 7"/>',down:'<path d="M12 4v16m-7-7 7 7 7-7"/>',
 reset:'<path d="M4 4v6h6M5 9a8 8 0 1 1 0 7"/>',
 left:'<path d="M20 12H4m7 7-7-7 7-7"/>',right:'<path d="M4 12h16m-7-7 7 7-7 7"/>'
};
const icon=name=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24">'+artIcons[name]+'</svg>';
const action=(id,label,cl='btn')=>'<button class="'+cl+'" data-do="'+id+'">'+label+'</button>';
const tool=(id,label,svg)=>'<button class="tool" data-do="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(svg)+'</button>';
const face=n=>'<span class="face'+(n>=6?' legend':n>=4?' extra':'')+'" style="--x:'+(n%2*100)+'%;--y:'+(n===2||n===3||n>=8?100:0)+'%"></span>';
const key=s=>'<kbd>'+s+'</kbd>';
const modes=['arcade','versus','training'],difficulty=['Easy','Medium','Hard'];
const moveNames=['Light punch','Heavy punch','Light kick','Heavy kick','Special 1','Special 2','Super','Throw','Weapon'];
const dummies=['Stand','Block','Jump','Easy CPU','Medium CPU','Hard CPU'];
let screen='',mode='arcade',level=1,stage=10,ids=[0,1],picking=0,selected=0,ladder=[],index=0;
let reel=null, b=null,modal='',returnModal='',guideTab=0,guideFighter=0,lastFocus=null,padUI=false,loading=false;
let toastTimer,acc=0,then=0;
function notice(s){clearTimeout(toastTimer);el('status').textContent=s;toastTimer=setTimeout(()=>el('status').textContent='',2300);}
function buttons(){
  const fs=document.fullscreenElement;
  const volume=tool('audio',sound.muted?'Enable sound':'Mute sound',sound.muted?'mute':'sound');
  const full=document.fullscreenEnabled?tool('fullscreen',fs?'Exit fullscreen':'Fullscreen',fs?'exit':'full'):'';
  tools.innerHTML=screen==='playing'?(b.training?tool('reset','Reset positions (Backspace)','reset'):'')+
    tool('guide','Moves and controls (C)','list')+tool('pause','Pause (Esc)','pause')+volume+full:(screen==='home'?'<button class="tool display" data-do="tour" aria-label="Arenas" title="Preview arenas (X)">'+icon('scenic')+'<span>Arenas</span></button><button class="tool display" data-do="graphics" aria-label="Graphics" title="Graphics (Z)">'+icon('display')+'<span>Graphics</span></button>':screen==='select'||screen==='tour'?tool('graphics','Graphics','display'):'')+volume+full;
}
function change(s){
  screen=s;app.className=s;modal='';veil.hidden=true;veil.innerHTML='';touch.innerHTML='';
  tools.inert=view.inert=false;touch.inert=false;view.innerHTML='';buttons();clearInput();acc=0;
}
// A fixed dry-brush silhouette, with a different set of bristles for each menu strip.
function stroke(seed){
  const rnd=()=>((seed=Math.imul(seed,16807)>>>0)%1000)/1000;
  let lines='';
  for(let j=0;j<115;j++){
    const x=rnd()*56,y=3+rnd()*74,w=390-x-rnd()*44;
    lines+='<path d="M'+x+' '+y+'l'+w+' -3 -'+w+' '+(3+rnd()*5)+'Z"/>';
  }
  return '<svg class="stroke" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">'+lines+'<path d="M36 5 388 2 356 73 17 78Z"/></svg>';
}
function hints(){
  const keys=padUI?key('D-pad'):key(icon('up'))+key(icon('down'));
  return '<div class="hints"><span>'+keys+' Select</span><span>'+key(padUI?'×':'Enter')+' Confirm</span><i></i>'+action('guide',icon('gamepad')+' Controls','')+'</div>';
}
function select(n,quiet=false){
  if(!quiet&&n!==selected)sound.play('hover');
  selected=n;view.querySelectorAll('.mode').forEach((v,i)=>{v.classList.toggle('selected',i===selected);v.setAttribute('aria-pressed',i===selected);});
}
function home(){
  b=null;change('home');
  let sparks='';
  for(let i=0;i<35;i++)sparks+='<b style="left:'+Math.random()*97+'%;top:'+(47+Math.random()*63)+'%;animation-delay:-'+(Math.random()*6)+'s;animation-duration:'+(3+Math.random()*4)+'s"></b>';
  view.innerHTML='<div id="sparks">'+sparks+'</div><img class="logo" alt="Rift Rush" src="'+embeddedArt.logo+'" draggable="false"><nav aria-label="Game mode" class="modes">'+
    modes.map((m,i)=>action(m,stroke(i+3)+'<span class="item">'+icon(m)+'<span>'+m+'</span></span>','mode')).join('')+'</nav>'+hints();
  view.querySelectorAll('.mode').forEach((btn,i)=>{
    btn.addEventListener('pointermove',()=>select(i));
    btn.addEventListener('focus',()=>select(i));
  });
  select(selected,true);
}
// A quiet look at the same animated environments used in combat.
function drawTour(){
  if(screen!=='tour')return;
  sizeGame();
  world.style.transform='none';
  drawStage(stages[stage][0]);
  ctx.clearRect(0,0,1280,720);
  weather.draw(stage);
}
async function tour(offset=0){
  if(screen!=='tour'){
    if(loading)return;
    loading=true;if(!artProgress.done)syncLoader(true);const loaded=await ready;loading=false;syncLoader(false);
    if(screen!=='home')return;
    if(!loaded){notice('Could not load the arenas. Refresh to retry.');return;}
    change('tour');
  }
  stage=(stage+offset+stages.length)%stages.length;
  view.innerHTML=action('back',icon('back')+'<span>Back</span>','back')+
    '<section class="tourHud"><div class="tourNav">'+tool('prev','Previous arena','left')+
    '<div aria-live="polite"><small>ARENA '+String(stage+1).padStart(2,'0')+' / '+stages.length+'</small><h1>'+stages[stage][1]+'</h1></div>'+
    tool('forward','Next arena','right')+'</div>'+action('practice','Train here','btn primary')+'</section>';
  drawTour();
}
function chips(id,array,sel,title=''){
  return '<div class="choice">'+(title?'<span>'+title+'</span>':'')+array.map((t,i)=>action(id+'-'+i,t,'chip'+(sel===i?' active':''))).join('')+'</div>';
}
function pickFighter(n){
  ids[picking]=n;
  const p=roster[n];
  view.querySelectorAll('.pick').forEach((e,i)=>{e.classList.toggle('chosen',i===n);e.setAttribute('aria-pressed',i===n);});
  el('bio').style.setProperty('--tint',p.color);
  el('bio').innerHTML='<div class="focusArt">'+face(n)+'</div><div class="profile"><h2>'+p.name+'</h2><h3>'+p.style+'</h3><p>'+p.story+'</p></div>';
  showStage();
}
function showStage(){
  const n=mode==='arcade'?route[ids[picking]]:stage;
  const pic=pictures[stages[n][0]];
  if(pic)el('scenery').style.setProperty('--scene','url("'+pic.src+'")');
}
function arenas(){
  return '<div class="arenas" role="group" aria-label="Arena">'+stages.map(([id,name],i)=>
    action('stage-'+i,'<img alt="" src="'+pictures[id].src+'"><span>'+name+'</span>','arena'+(i===stage?' current':''))).join('')+'</div>';
}
function choose(){
  change('select');
  const title=mode==='arcade'?'Arcade &nbsp; / &nbsp; 6 fights':mode==='versus'?'Local versus &nbsp; / &nbsp; Player '+(picking+1):'Training &nbsp; / &nbsp; '+(picking?'Partner':'Player 1');
  view.innerHTML=action('back',icon('back')+'<span>Back</span>','back')+
    '<section class="chooser"><div class="eyebrow">'+title+'</div><h1>'+(picking?'Choose your rival':'Choose your fighter')+'</h1>'+
    '<div class="roster"><div class="picks">'+roster.map((p,i)=>action('pick-'+i,face(i)+(picking&&ids[0]===i?'<span class="tag">P1</span>':'')+'<strong>'+p.name+'</strong>','pick')).join('')+
    '</div><div id="bio" class="bio" aria-live="polite"></div></div><div class="settings">'+(mode==='arcade'?chips('level',difficulty,level,'Difficulty'):arenas())+
    '</div><div class="row">'+action('guide','Move list','btn')+action('preview','Power demo','btn')+action('confirm',mode==='arcade'?'Start arcade':picking?'Start '+(mode==='training'?'training':'fight'):'Confirm','btn primary')+'</div></section>';
  pickFighter(ids[picking]);
}
const arcadeStage=i=>i===0?10:i===4?11:route[ladder[i]];
function confirmPick(){
  if(mode!=='arcade'&&!picking){
    picking=1;if(ids[1]===ids[0])ids[1]=(ids[0]+1)%roster.length;choose();return;
  }
  index=0;
  if(mode==='arcade'){
    ladder=ladderFor(ids[0]);
  }
  begin();
}
async function begin(solo=false){
  if(loading)return;
  const baseScreen=screen;
  loading=true;
  if(!artProgress.done)syncLoader(true);
  const loaded=await ready;loading=false;syncLoader(false);
  if(baseScreen!==screen)return;
  if(!loaded){notice('Arena art could not load. Refresh to retry.');return;}
  if(!solo&&mode==='arcade'){ids[1]=ladder[index];stage=arcadeStage(index);}
  const hero=ids[picking],target=ids[1-picking]===hero?(hero+1)%roster.length:ids[1-picking];
  const demoStage=solo&&mode==='arcade'?route[hero]:stage;
  reel=new PowerDemo(solo?[hero,target]:ids,demoStage,solo,eventFX);
  change('demo');sizeGame();showPower();
}
function demoKey(i){
  const two=mode==='versus'&&(reel.solo?picking:reel.side);
  return [(two?keys2:keys1)[9+i],pads[9+i]];
}
function showPower(){
  clearFX();
  const hero=roster[reel.ids[reel.side]],a=hero.moves[reel.move],num=reel.side*3;
  const who=reel.solo?'':reel.side===0?'P1 · ':mode==='versus'?'P2 · ':mode==='arcade'?'CPU · ':'Partner · ';
  const labels=['Special 1','Special 2','Super'];
  const k=demoKey(reel.move);
  view.innerHTML='<section class="reel" style="--power:'+hero.color+'">'+
    '<div class="reel-meter"><i></i></div>'+
    action('back',icon('back')+'<span>Fighters</span>','back')+
    '<div class="demo-heading" aria-live="polite"><div class="eyebrow">'+who+hero.name+' &nbsp; / &nbsp; '+labels[reel.move]+'</div>'+
    '<h1>'+a[0]+'</h1><div class="power-keys">'+key(k[0])+'<span>or</span>'+key(k[1])+(reel.move===2?'<span>Full meter</span>':'')+'</div></div>'+
    '<div class="reel-bottom"><div class="reel-cast">'+reel.ids.map((id,i)=>reel.solo&&i?'':action('clip-'+(i*3),face(id)+'<span>'+roster[id].name+'</span>','demo-hero'+(i===reel.side?' watching':''))).join('')+'</div>'+
    '<div class="reel-moves">'+hero.moves.map(([name],i)=>action('clip-'+(num+i),'<small>'+labels[i]+'</small>'+name,'demo-move'+(i===reel.move?' watching':''))).join('')+'</div>'+
    action('skip',(reel.solo?'Back to select':'Fight now')+' '+key(padUI?'×':'Enter'),'btn primary skip')+'</div></section>';
  render(reel.sim,index);
}
function advanceReel(dt){
  if(document.hidden)return;
  acc+=dt;
  if(acc<1000/60)return;
  while(acc>=1000/60){
    acc-=1000/60;
    const changed=reel.step();
    if(changed==='start'){startFight();return;}
    if(changed==='cut')showPower();
    tickFX();
  }
  render(reel.sim,index);
  const progress=(reel.clip+reel.frame/reel.duration)/reel.total;
  view.querySelector('.reel-meter i').style.transform='scaleX('+progress+')';
}
function startFight(){
  if(screen!=='demo')return;
  if(reel.solo){choose();return;}
  reel=null;
  b=new Battle(ids.slice(),mode,level,stage,eventFX);clearFX();change('playing');sizeGame();addTouch();
  if(b.training)notice('Y for weapon   ·   S + Y to swap   ·   C for moves');
  render(b,index);
}
function result(){
  change('result');const k=b.winner,w=b.fighters[k],win=k===0,finished=index===5&&win;
  if(win||mode==='versus')sound.play('victory');
  const status=mode==='arcade'?'Arcade &nbsp; / &nbsp; Fight '+(index+1)+' of 6':'Local versus &nbsp; / &nbsp; Player '+(k+1);
  const msg=mode!=='arcade'?'':finished?w.spec.ending:!win?'Retry this fight to continue your run.':index===4?'The last gate opens. Your own echo steps through.':'Next up · '+roster[ladder[index+1]].name+' at '+stages[arcadeStage(index+1)][1];
  view.innerHTML='<section class="result-box"><div class="eyebrow">'+status+'</div>'+face(w.id)+'<h1>'+(mode==='arcade'&&finished?'Rift sealed':w.spec.name+' wins')+'</h1><h3>'+b.fighters[0].wins+' &nbsp;–&nbsp; '+b.fighters[1].wins+'</h3>'+(msg?'<p>'+msg+'</p>':'')+'<div class="row">'+
    (mode!=='arcade'?action('replay','Rematch','btn primary'):!win?action('replay','Retry fight','btn primary'):finished?action('new','New run','btn primary'):action('next','Next fight','btn primary'))+
    action('newpick','Fighter select')+action('home','Main menu')+'</div></section>';
}
function dialog(title,body,kind){
  if(!modal)lastFocus=document.activeElement;
  view.inert=tools.inert=touch.inert=true;clearInput();modal=kind;veil.hidden=false;
  veil.innerHTML='<section class="sheet" role="dialog" aria-modal="true" aria-label="'+title+'"><header><h2>'+title+'</h2>'+tool('close','Close','close')+'</header>'+body+'</section>';
  const first=veil.querySelector('.primary')||veil.querySelector('.active')||veil.querySelector('button');
  first.focus({preventScroll:true});
}
function closeModal(){
  if((modal==='guide'||modal==='graphics')&&returnModal==='pause'){pause();return;}
  modal='';veil.hidden=true;veil.innerHTML='';view.inert=tools.inert=touch.inert=false;acc=0;
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  clearInput();
}
function pause(){
  if(!b||screen!=='playing')return;
  let options='';
  if(b.training)options='<div class="toptions">Practice speed'+action('speed',Math.round(b.speed*100)+'%','chip')+'</div><div class="toptions">Training dummy'+action('dummy',dummies[b.dummy],'chip active')+'</div><div class="toptions">Show hitboxes'+action('boxes',b.boxes?'On':'Off','chip')+'</div>'+(b.boxes?'<p>Green shows where you can be hit. Red shows an active attack.</p>':'');
  dialog('Paused',options+'<div class="pausemenu">'+action('close','Resume','btn primary')+action('guide','Moves & controls')+action('graphics','Graphics & effects')+action('replay',b.training?'Reset training':'Restart fight')+action('newpick','Fighter select')+action('home','Main menu')+'</div>','pause');
}
function graphics(focus=''){
  if(modal!=='graphics')returnModal=modal;
  const w=outputWidth(),h=w*9/16;
  dialog('Graphics & effects',
    '<h3>Fight resolution</h3>'+chips('quality',['Auto','1080p','1440p','4K UHD','8K UHD'],prefs.quality)+
    '<div class="displaySize">'+icon('display')+'<b>'+w+' × '+h+'</b><span>16 : 9</span></div>'+
    '<p>Auto follows your display up to 4K. 8K needs a powerful GPU. The game scales the art to fit the selected resolution.</p>'+
    '<div class="toptions">Arena scenery'+chips('scenes',['Still','Cinematic'],prefs.scenes)+'</div>'+
    '<div class="toptions">Blood effects'+chips('blood',['Off','Light','Full'],prefs.blood)+'</div>'+
    '<p>Only damaging weapon hits draw blood. Full adds fading floor marks. Light shows fewer drops.</p>'+
    '<div class="toptions">Camera motion'+chips('motion',['Off','On'],prefs.motion)+'</div>'+
    '<div class="row">'+action('close','Done','btn primary')+'</div>','graphics');
  if(focus)veil.querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:true});
}
const keys1=['A D','W','S','F','G','V','B','R','T','Q','E','Space','H','Y'];
const keys2=['← →','↑','↓','J','K','N','M','U','I','O','P','Right Shift','L','/'];
const pads=['Stick / D-pad','Up','Down','□','△','×','○','L1','R1','L2','R2','R3','L3','L1 + □'];
const rows=['Move','Jump','Crouch',...moveNames.slice(0,4),'Block','Dash',...moveNames.slice(4)];
const keyGroup=str=>str.includes(' ')&&!['Right Shift','Stick / D-pad','L1 + □'].includes(str)?str.split(' ').map(key).join(''):key(str);
function guide(tab,who){
  if(modal!=='guide')returnModal=modal;
  guideTab=tab;guideFighter=who;
  let body=chips('tab',['Keyboard','DualSense','Move list','Techniques'],tab);
  if(tab<2){
    const pad=tab===1;
    body+='<div class="keyrow head"><span>Action</span><span>'+(pad?'Gamepad':'Player 1')+'</span><span>'+(pad?'Input':'Player 2')+'</span></div>';
    body+=rows.map((row,i)=>'<div class="keyrow"><span>'+row+'</span><span>'+(pad?['Direction','Direction','Direction','Face','Face','Face','Face','Bumper','Bumper','Trigger','Trigger','Stick click','Stick click','Hold L1'][i]:keyGroup(keys1[i]))+'</span><span>'+keyGroup(pad?pads[i]:keys2[i])+'</span></div>').join('');
    body+=pad?'<p>Connect a DualSense and press × to activate it. The first two active standard gamepads control P1 and P2. Options pauses the fight. Use R3 by pressing the right stick.</p>':'<p>Press Y for a weapon strike, or hold S and tap Y to swap weapons. See Techniques for arm breaks and air combos. Press Esc to pause or C for moves. In training, Backspace resets positions.</p>';
  }else if(tab===3){
    body+='<h3>All fighters</h3><p>Try these in Training. Set the dummy to Block to practice throws or Easy CPU to practice parries.</p>';
    for(const [name,tip,k] of [
      ['Weapon strike','Nova Blade has long reach. Star Hammer crushes guards. Prism Claws hit twice. All share a 5.5 second cooldown.','Y / L1 + □'],
      ['Swap weapon','Crouch and use Weapon to cycle between the three. Swapping keeps the cooldown.','Down + Y / L1 + □'],
      ['Arm break','Use a low throw at close range. Weakens normal punches for 4 seconds. Kicks stay at full power.','Down + H / L3'],
      ['Side swap','Throw backward to switch sides, even from a corner.','Back + H / L3'],
      ['Cartwheel','Spin forward and launch the rival.','Down + B / ○'],
      ['Spin kick','Turn into a long mid kick.','Forward + B / ○'],
      ['Guard crush','Break through a held block. A timed parry still wins.','Back + G / △'],
      ['Sky punch','Jump and strike forward in the air.','Air + G / △'],
      ['Air chase','Launch with Down + heavy punch. Tap jump on impact, then heavy punch for an air smash.','S + G, W, G'],
      ['Air dash','Dash once before landing.','Air + T / R1'],
      ['Throw','Stand close. Beats a held guard.','H / L3'],
      ['Parry','Tap block just before a strike to gain meter and interrupt it. Supers and throws beat a parry.','R / L1'],
      ['Backstep','Hold away from the rival and dash. The first few frames evade attacks.','Back + T / R1'],
      ['Launcher','Crouch and use heavy punch to knock your rival upward.','Down + G / △'],
      ['Dive kick','Jump, then tap heavy kick near the top of your jump.','Air + B / ○'],
      ['Elbow','Hold toward a nearby rival and tap heavy punch.','Forward + G / △'],
      ['Sweep','Crouch and tap light kick to strike low.','Down + V / ×']
    ])body+='<div class="keyrow move"><span>'+name+'<small>'+tip+'</small></span><span>'+k+'</span></div>';
    body+='<p>Keys above show Player 1 and DualSense. See Keyboard for Player 2.</p>';
  }else{
    const p=roster[who];
    body+=chips('hero',roster.map(q=>q.name),who);
    body+='<h3>Combos</h3><p>Land each hit in order. Tap the next button as the last strike connects. Completing a combo adds 9 damage.</p>';
    body+=p.combos.map(([name,seq])=>'<div class="keyrow move"><span>'+name+'</span><span>'+keyGroup(seq)+'</span></div>').join('');
    body+='<h3>Specials & super</h3>'+p.moves.map(([name,type,tip],i)=>'<div class="keyrow move"><span>'+name+'<small>'+tip+'</small></span><span>'+key(attacks[4+i])+'</span></div>').join('');
    const p2=(screen==='playing'&&mode==='versus'&&ids[1]===who&&ids[0]!==who);
    body+='<p>Fill the super meter by landing hits, blocking or taking damage. Training refills it automatically.</p><h3>Button key</h3><div class="keyrow head"><span>Code</span><span>Keyboard</span><span>DualSense</span></div>';
    body+=attacks.map((a,i)=>'<div class="keyrow"><span>'+a+' · '+moveNames[i]+'</span><span>'+key([...(p2?keys2:keys1)].filter((_,i)=>i>2&&i!==7&&i!==8)[i])+'</span><span>'+key(pads.filter((_,i)=>i>2&&i!==7&&i!==8)[i])+'</span></div>').join('');
  }
  dialog(tab===2?'Move list':tab===3?'Techniques':'Controls',body,'guide');
}

function back(){
  if(modal)closeModal();
  else if(screen==='demo'){reel=null;choose();}
  else if(screen==='select'&&picking){picking=0;choose();}
  else if(screen==='playing')pause();
  else if(screen!=='home')home();
}
function run(id){
  sound.wake();
  if(id!=='audio')sound.play('confirm');
  const [kind,num]=id.split('-'),v=Number(num);
  if(modes.includes(id)){mode=id;selected=modes.indexOf(id);picking=0;choose();return;}
  switch(kind){
    case 'tour':tour();break;
    case 'prev':tour(-1);break;
    case 'forward':tour(1);break;
    case 'practice':mode='training';selected=2;picking=0;choose();break;
    case 'graphics':graphics();break;
    case 'quality':case 'blood':case 'motion':case 'scenes':
      prefs[kind]=v;savePrefs();
      if(kind==='blood')clearBlood();
      if(kind==='motion')resetCamera();
      if(screen==='playing'){sizeGame();render(b,index);}
      if(screen==='tour')drawTour();
      graphics(id);break;
    case 'audio':sound.toggle();buttons();break;
    case 'fullscreen':(document.fullscreenElement?document.exitFullscreen():app.requestFullscreen()).catch(()=>notice('Fullscreen is unavailable in this view.'));break;
    case 'back':back();break;
    case 'guide':guide(screen==='home'?(padUI?1:0):2,ids[screen==='select'?picking:0]);break;
    case 'close':closeModal();break;
    case 'pause':pause();break;
    case 'pick':pickFighter(v);break;
    case 'level':level=v;choose();break;
    case 'stage':stage=v;showStage();view.querySelectorAll('.arena').forEach((a,i)=>{a.classList.toggle('current',i===v);a.setAttribute('aria-pressed',v===i);});break;
    case 'confirm':confirmPick();break;
    case 'preview':begin(true);break;
    case 'skip':startFight();break;
    case 'clip':reel.seek(v);showPower();break;
    case 'hero':guide(2,v);break;
    case 'tab':guide(v,guideFighter);break;
    case 'home':home();break;
    case 'newpick':case 'new':picking=0;choose();break;
    case 'next':index++;begin();break;
    case 'replay':if(mode==='training'){b.reset(true);clearFX();closeModal();}else begin();break;
    case 'reset':b.reset(true);clearFX();break;
    case 'speed':b.speed=b.speed===1?.5:b.speed===.5?.25:1;pause();veil.querySelector('[data-do=speed]').focus();break;
    case 'dummy':b.dummy=(b.dummy+1)%dummies.length;pause();veil.querySelector('[data-do=dummy]').focus();break;
    case 'boxes':b.boxes=!b.boxes;pause();veil.querySelector('[data-do=boxes]').focus();break;
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-do]');
  if(btn)run(btn.dataset.do);
  else if(e.target===veil)closeModal();
});
document.addEventListener('fullscreenchange',buttons);
window.addEventListener('resize',()=>{if(screen==='tour')drawTour();else if(screen==='playing'||screen==='demo'){sizeGame();render(screen==='demo'?reel.sim:b,index);}});
const held=new Set(),contacts=new Map();
const keyMaps=[
  {KeyA:'left',KeyD:'right',KeyS:'down',KeyW:'jump',KeyR:'block',KeyT:'dash',KeyF:'LP',KeyG:'HP',KeyV:'LK',KeyB:'HK',KeyQ:'S1',KeyE:'S2',Space:'EX',KeyH:'TR',KeyY:'WP'},
  {ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'jump',KeyU:'block',KeyI:'dash',KeyJ:'LP',KeyK:'HP',KeyN:'LK',KeyM:'HK',KeyO:'S1',KeyP:'S2',ShiftRight:'EX',KeyL:'TR',Slash:'WP'}
];
let pushed=[[],[]],buffered=[null,null],controller=[new Set(),new Set()];
function clearInput(){held.clear();contacts.clear();pushed=[[],[]];buffered=[null,null];touch.querySelectorAll('.on').forEach(n=>n.classList.remove('on'));}
function directions(i){
  const has=(a)=>controller[i].has(a)||Object.entries(keyMaps[i]).some(([k,act])=>act===a&&held.has(k))||[...contacts.values()].includes(i+'-'+a);
  return {axis:Number(has('right'))-Number(has('left')),down:has('down'),block:has('block')};
}
function readInput(i){
  const press=pushed[i],snapshot=buffered[i];
  pushed[i]=[];buffered[i]=null;
  const state=directions(i);
  return {...state,buffered:snapshot,
    press:state.block||snapshot?.block?press.map(k=>k==='LP'?'WP':k):press};
}
function press(i,act){
  if(!['left','right','block','down'].includes(act)&&!pushed[i].includes(act)){
    pushed[i].push(act);
    if(attacks.includes(act))buffered[i]=directions(i);
  }
}
function nav(a){
  const focus=document.activeElement;
  if(a==='back'){back();return;}
  const prev=a==='left'||a==='up',shift=prev?-1:1;
  if(modal||screen==='result'){
    const wrap=modal?veil:view;
    const opts=[...wrap.querySelectorAll('button')];
    if(a==='ok'){
      if(!opts.includes(focus))wrap.querySelector('.primary')?.click();else focus.click();
    }else{
      const pos=opts.indexOf(focus);
      opts[pos===-1?0:(pos+shift+opts.length)%opts.length]?.focus();
    }return;
  }
  if(screen==='tour'){
    if(a==='ok')run('practice');else tour(shift);
    return;
  }
  if(screen==='demo'){
    if(a==='ok')run('skip');
    else {reel.seek(reel.clip+shift);showPower();}
    return;
  }
  if(screen==='home'){
    if(a==='ok'){run(modes[selected]);return;}
    select((selected+shift+3)%3);return;
  }
  if(screen==='select'){
    if(a==='ok'){run('confirm');return;}
    if(a==='left'||a==='right')pickFighter((ids[picking]+shift+roster.length)%roster.length);
    else if(mode==='arcade')run('level-'+((level+3+shift)%3));
    else run('stage-'+((stage+stages.length+shift)%stages.length));
    sound.play('hover');
  }
}
function updateDevice(value){
  if(padUI===value)return;padUI=value;
  if(screen==='home')view.querySelector('.hints').outerHTML=hints();
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!e.repeat)sound.wake();
  updateDevice(false);
  const k=e.code;
  if(k==='Escape'){e.preventDefault();if(!e.repeat)back();return;}
  if(k==='KeyX'&&!e.repeat&&!modal&&screen==='home'){run('tour');return;}
  if(k==='KeyZ'&&!e.repeat&&!modal&&(screen==='home'||screen==='tour')){run('graphics');return;}
  if(k==='KeyP'&&screen==='select'&&!modal&&!e.repeat){run('preview');return;}
  if(k==='KeyC'&&!e.repeat){if(!modal)run('guide');else if(modal==='guide')closeModal();return;}
  if(screen==='playing'&&!modal){
    if(k==='Backspace'&&b.training&&!e.repeat){run('reset');e.preventDefault();return;}
    for(let i=0;i<2;i++){
      const act=keyMaps[i][k];if(!act)continue;
      e.preventDefault();
      if(!e.repeat&&!held.has(k)){held.add(k);press(i,act);}
    }
    return;
  }
  if(k==='Tab'&&modal){
    const btns=veil.querySelectorAll('button');
    if(e.shiftKey&&document.activeElement===btns[0]){btns[btns.length-1].focus();e.preventDefault();}
    else if(!e.shiftKey&&document.activeElement===btns[btns.length-1]){btns[0].focus();e.preventDefault();}
    return;
  }
  const a={ArrowUp:'up',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',Enter:'ok',Space:'ok'}[k];
  if(a){
    if(a==='ok'&&document.activeElement.matches('button:focus-visible:not(.pick):not(.arena)')&&!document.activeElement.classList.contains('mode')&&!modal&&screen!=='result'&&screen!=='demo')return;
    e.preventDefault();if(e.repeat&&a==='ok')return;
    if(!modal&&document.activeElement.matches('button')&&['home','select'].includes(screen))document.activeElement.blur();
    nav(a);
  }
});
window.addEventListener('keyup',e=>held.delete(e.code));
function leave(){clearInput();if(screen==='playing'&&!modal&&b?.phase!=='done')pause();}
window.addEventListener('blur',leave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});
window.addEventListener('gamepadconnected',e=>{
  notice(e.gamepad.mapping==='standard'?'Gamepad connected':'This controller needs a standard browser mapping.');
});
window.addEventListener('gamepaddisconnected',()=>{leave();notice('Gamepad disconnected');updateDevice(false);});
function pollPads(){
  let all=[];
  try{all=Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.mapping==='standard');}catch{return;}
  for(let i=0;i<2;i++){
    const gp=all[i];if(!gp){controller[i]=new Set();continue;}
    const btn=n=>gp.buttons[n]?.pressed;
    const state=new Set();
    ['LK','HK','LP','HP','block','dash','S1','S2','guide','pause','TR','EX','jump','down','left','right'].forEach((a,n)=>{if(a&&btn(n))state.add(a);});
    if(gp.axes[0]<-.44)state.add('left');else if(gp.axes[0]>.44)state.add('right');
    if(gp.axes[1]<-.54)state.add('jump');else if(gp.axes[1]>.54)state.add('down');
    for(const a of state)if(!controller[i].has(a)){
      updateDevice(true);
      if(a==='pause'){if(screen==='playing'&&!modal)pause();else if(modal)closeModal();else nav('ok');break;}
      if(a==='LP'&&screen==='home'&&!modal){run('tour');break;}
      if(a==='HP'&&screen==='home'&&!modal){run('graphics');break;}
      if(a==='HP'&&screen==='select'&&!modal){run('preview');break;}
      if(a==='guide'){if(!modal)run('guide');else closeModal();break;}
      if(screen==='playing'&&!modal){press(i,a);if(attacks.includes(a))buffered[i]=null;}
      else{
        const action={jump:'up',down:'down',left:'left',right:'right',LK:'ok',HK:'back'}[a];
        if(action)nav(action);
      }
    }
    controller[i]=state;
  }
}
function addTouch(){
  const finger=(a,label=a)=>'<button aria-label="'+a+'" data-touch="0-'+a+'">'+label+'</button>';
  touch.innerHTML='<div class="directions">'+['jump','left','down','right'].map(k=>finger(k,icon(k==='jump'?'up':k))).join('')+'</div>'+
    '<div class="strikes">'+[['S1'],['S2'],['EX'],['LP'],['HP'],['block','Guard'],['LK'],['HK'],['dash','Dash'],['WP','Gear'],['TR','Throw']].map(([k,t])=>finger(k,t)).join('')+'</div>';
}
touch.addEventListener('pointerdown',e=>{
  const btn=e.target.closest('button');if(!btn)return;e.preventDefault();btn.setPointerCapture(e.pointerId);
  contacts.set(e.pointerId,btn.dataset.touch);press(0,btn.dataset.touch.slice(2));btn.classList.add('on');sound.wake();
});
function releaseTouch(e){contacts.delete(e.pointerId);e.target.closest('button')?.classList.remove('on');}
touch.addEventListener('pointerup',releaseTouch);touch.addEventListener('pointercancel',releaseTouch);
touch.addEventListener('contextmenu',e=>e.preventDefault());
function loop(time){
  const dt=Math.min(Math.max(time-then,0),250);then=time;
  pollPads();const playing=screen==='playing'&&!modal;
  const demo=screen==='demo'&&!modal;
  const tour=screen==='tour'&&!modal;
  weather.advance(dt,(tour||demo||playing)&&!document.hidden,playing?b.speed:1);
  if(tour&&weather.due())drawTour();
  sound.music(playing||demo,demo?reel.stage:b?.stage||0);
  if(demo)advanceReel(dt);
  if(playing){
    acc+=dt*b.speed;
    if(acc<1000/60){requestAnimationFrame(loop);return;}
    while(acc>=1000/60){
      acc-=1000/60;b.step([readInput(0),readInput(1)]);tickFX();
      if(b.phase==='done'){result();break;}
    }
    if(screen==='playing')render(b,index);
  }
  requestAnimationFrame(loop);
}
// Release large drawing buffers if graphics memory runs low.
for(const surface of [canvas,backdrop]){
  surface.addEventListener('contextlost',()=>{
    if(prefs.quality>2){
      prefs.quality=1;savePrefs();sizeGame();
      backdrop.width=canvas.width;backdrop.height=canvas.height;
      notice('Graphics memory is low. Switched to 1080p.');
    }
    backgroundArt='';
  });
  surface.addEventListener('contextrestored',()=>{
    backgroundArt='';sizeGame();
    if(screen==='playing'&&b)render(b,index);
    if(screen==='tour')drawTour();
  });
}
home();requestAnimationFrame(loop);
