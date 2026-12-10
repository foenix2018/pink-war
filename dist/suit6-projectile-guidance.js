// Game-only correction for the first laser pellet. Never transfers to another unit.
const MAX_GUIDE_TIME=.5;
const MAX_TURN_RATE=2.8;
export function steerSuit6Projectile(game,bullet,dt){
 const guide=bullet.suit6Guide;
 if(!guide||bullet.hostile)return;
 if(game.time>guide.until){bullet.suit6Guide=null;return;}
 const goal=guide.aim(game);
 if(!goal||game.blockedByShot(bullet,goal)){bullet.suit6Guide=null;return;}
 const dx=goal.x-bullet.x,dy=goal.y-bullet.y,dz=goal.z-bullet.z,distance=Math.hypot(dx,dy,dz);
 const speed=Math.hypot(bullet.vx,bullet.vy,bullet.vz);
 if(distance<.025||speed<.001)return;
 const x=dx/distance,y=dy/distance,z=dz/distance,vx=bullet.vx/speed,vy=bullet.vy/speed,vz=bullet.vz/speed;
 const dot=Math.max(-1,Math.min(1,x*vx+y*vy+z*vz));
 if(dot<.5){bullet.suit6Guide=null;return;}
 const angle=Math.acos(dot);
 if(angle<1e-5)return;
 const amount=Math.min(1,MAX_TURN_RATE*dt/angle),si=Math.sin(angle);
 const a=Math.sin((1-amount)*angle)/si,b=Math.sin(amount*angle)/si;
 bullet.vx=(a*vx+b*x)*speed;bullet.vy=(a*vy+b*y)*speed;bullet.vz=(a*vz+b*z)*speed;
}
export function attachSuit6Guidance(game,bullet){
 if(typeof game.suit6Guide==='function')bullet.suit6Guide={aim:game.suit6Guide,until:game.time+MAX_GUIDE_TIME};
}
