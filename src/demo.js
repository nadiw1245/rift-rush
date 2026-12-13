// demo.js
'use strict';
// Every power plays through the normal combat engine in a fresh, disposable match.
// No inputs, health, timers or meter from this scene enter the real fight.
class PowerDemo {
  constructor(ids,stage,solo,emit){
    this.ids=ids.slice();
    this.stage=stage;
    this.solo=solo;
    this.emit=emit;
    this.total=solo?3:6;
    this.seek(0);
  }
  seek(n){
    this.clip=(n+this.total)%this.total;
    this.side=Math.floor(this.clip/3);
    this.move=this.clip%3;
    this.key=['S1','S2','EX'][this.move];
    this.frame=0;
    this.duration=this.move===2?111:86;
    const sim=this.sim=new Battle(this.ids,'versus',0,this.stage,this.emit);
    sim.phase='active';
    sim.preview=true;
    const hero=sim.fighters[this.side];
    const type=hero.spec.moves[this.move][1];
    const distance=({upper:174,polar:331,rise:255,gale:352,rush:440,slide:422,blitz:610,warp:620,orb:436,reel:400,aerial:403,samba:452,palm:377,cast:235,knee:358,elbow:225,flurry:387,chi:385})[type]||523;
    sim.fighters[0].x=640-distance/2;
    sim.fighters[1].x=640+distance/2;
    hero.meter=100;
  }
  step(){
    if(this.frame===this.duration){
      if(this.clip+1===this.total&&!this.solo)return 'start';
      this.seek(this.clip+1);
      return 'cut';
    }
    const inputs=[neutral(),neutral()];
    if(this.frame===10)inputs[this.side].press=[this.key];
    this.sim.step(inputs);
    this.frame++;
    return 'play';
  }
}
if(typeof module!=='undefined')module.exports=PowerDemo;
