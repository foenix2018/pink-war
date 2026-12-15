// Presentation cues only: no new shots, injury, waves, or objectives.
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));

export function guardAwareness(post,player,wall,climbing=false){
 if(!player)return null;
 const x=player.x-post.x,z=player.z-post.z,delta=(player.elevation||0)-post.y,d=Math.hypot(x,z);
 const tower=post.duty!=='radio',atLadder=tower&&climbing&&d<2.3&&delta> -3&&delta<.4;
 if(d<.10||d>(atLadder?2.3:tower?8:5.7)||Math.abs(delta)>(atLadder?3:1.55))return null;
 const yaw=wrap(Math.atan2(x,z)-post.yaw);
 if(Math.abs(yaw)>(atLadder?3.15:tower?1.82:1.45))return null;
 const from={x:post.x,y:post.y+1.49-.46*(post.crouchBlend||0),z:post.z},to={x:player.x,y:(player.elevation||0)+1.28,z:player.z};
 if(wall?.(from,to))return null;
 const pitch=clamp(Math.atan2(from.y-to.y,d),-.45,.85);
 return {yaw:clamp(yaw,-1.05,1.05),pitch,role:atLadder?'surveille l’échelle':post.duty==='radio'?'signale au poste':post.duty==='console'?'quitte le pupitre des yeux':'observe',alert:atLadder?1:.77};
}
