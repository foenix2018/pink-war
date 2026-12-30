import {EVAC_PAD as P} from './m16-evac-plan.js';
// Original héliport of N16; Goéland arrives from outside the stage.
export const EVAC_DURATION=28;
export const EVAC_SHOTS=Object.freeze([{id:'portails',start:0,end:2.8},{id:'armee',start:2.8,end:5.25},{id:'ghju',start:5.25,end:7.9},{id:'lylu',start:7.9,end:9.75},{id:'gaby-course',start:9.75,end:11.5},{id:'couverture',start:11.5,end:13.6},{id:'arrimage',start:13.6,end:17.2},{id:'envol',start:17.2,end:22.3},{id:'plongee',start:22.3,end:28}]);
export const EVAC_LINES=Object.freeze([{start:5.4,end:7.75,who:'GHJU',text:'LYLU… ils sont trop nombreux !'},{start:7.96,end:9.65,who:'LYLU',text:'Shaheen ! On arrive !'},{start:9.9,end:11.45,who:'GABY',text:'Cours, je te suis !'},{start:11.65,end:13.25,who:'GABY',text:'On vous couvre !'},{start:14.05,end:16.5,who:'CARA',text:'Allez ! On vous rejoint !'}]);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},mix=(a,b,u)=>a+(b-a)*u;
export function localWorld(x,y,z){return [P.x+x,P.h+y,P.z+z];}
export const PORTAL_SITES=Object.freeze([-4.4,0,4.4].map((x,i)=>({x,z:-22-i*.16,start:i*.3-.25,id:'evac-breach-'+i})));
export function evacPlan(time){
 const t=clamp(time,0,EVAC_DURATION),shot=EVAC_SHOTS.find(q=>t<q.end)||EVAC_SHOTS.at(-1),u=ease((t-shot.start)/(shot.end-shot.start));
 const lift=ease((t-16.7)/10.5),up=24*lift,away=39*lift,descend=ease((t-9.4)/4.3);
 const aircraft={x:0,y:mix(13.5,6.12,descend)+up,z:mix(6.5,0,descend)+away,pitch:-.025-.07*lift,roll:0,rotor:t*36};
 // Both humans sprint along the original approach, Gaby flies alongside LYLU.
 // Ease in/out only; constant travel through the dialogue shots.
 const pace=t0=>{const d=clamp(t0-5.0,0,8.35),r=.62,total=8.35-r;return d<r?d*d/(2*r*total):d>8.35-r?1-(8.35-d)**2/(2*r*total):(d-r*.5)/total;};
 const run=pace(t),speed=(pace(t+.015)-pace(t-.015))/.03*16.52,turn=ease((t-4.9)/.35),grip=ease((t-13.7)/1.35);
 const actors=[{id:'ghju',x:-.78,z:mix(-16.8,-.28,run)+away,y:up,yaw:Math.PI*turn,grip,walking:t>5&&t<13.35,speed,headYaw:shot.id==='ghju'?mix(.20,-.26,u):0},{id:'lylu',x:.78,z:mix(-16.5,-.28,run)+away,y:up,yaw:Math.PI*turn,grip,walking:t>5&&t<13.35,speed,headYaw:shot.id==='lylu'?mix(-.26,.19,u):shot.id==='gaby-course'?.14:0}];
 const robots=Array.from({length:15},(_,i)=>{const p=PORTAL_SITES[i%3],row=Math.floor(i/3),born=2.805+([.14,0,.26][i%3])+row*.36,age=Math.max(0,t-born),x=p.x+(row-2)*.42,cap=mix(-8.1,-2.5,ease((t-16.5)/4.3))-row*.60,z=Math.min(cap,p.z+age*1.72);return {x,z,visible:t>=born,form:i===5||i===10?'brute':'synth',phase:i*.41,yaw:Math.PI,born};});
 let cam,look,fov;
 if(shot.id==='portails'){cam=[mix(-.6,.6,u),1.42,-12.7-u*.7];look=[0,1.5,-22];fov=56;}
 else if(shot.id==='armee'){const lead=robots[1],z=lead.z;cam=[mix(lead.x+.13,-.7,u),mix(1.87,1.46,u),z+mix(1.85,5.6,u)];look=[lead.x,mix(1.73,.68,u),z];fov=mix(34,58,u);}
 else if(shot.id==='ghju'){const a=actors[0];cam=[a.x-.34+u*.04,1.65,a.z+.97-u*.10];look=[a.x,1.61,a.z];fov=mix(34,30,u);}
 else if(shot.id==='lylu'){const a=actors[1];cam=[a.x+.33-u*.04,1.72,a.z+.97-u*.10];look=[a.x,1.70,a.z];fov=mix(34,30,u);}
 else if(shot.id==='gaby-course'){const a=actors[1];cam=[a.x+.92,1.76,a.z+2.9];look=[a.x+.48,1.17,a.z];fov=43;}
 else if(shot.id==='couverture'){cam=[mix(-4.9,-4.1,u),2.1,-3.0];look=[0,1.4,-6.8];fov=61;}
 else if(shot.id==='arrimage'){cam=[-4.25+u*.55,1.95+up,1.75+away];look=[0,1.34+up,-.15+away];fov=46;}
 else if(shot.id==='envol'){cam=[mix(-10,-19,u),mix(3.2,12,u)+up*.5,mix(4.5,11,u)+away*.45];look=[0,3.55+up,away];fov=mix(62,52,u);}
 else {cam=[mix(-12,-7,u),mix(67,80,u),away*.5+3];look=[0,6,away*.5];fov=mix(60,55,u);}
 const cover=ease((t-15.7)/2.0),rejoin=ease((t-10.65)/2.4),spheres=[-1,1].map((s,i)=>{
  const follow=actors[i?0:1],x0=i?-1.8:1.75,z0=follow.z-.18;
  return {x:mix(x0,mix(s*2.35,s*1.85,cover),rejoin),y:mix(1.52,mix(1.50,up+1.52,cover),rejoin),z:mix(z0,mix(-5.6,-.1+away,cover),rejoin),shoot:t>=10.3&&t<16.75,side:s,color:i?0x50baff:0xff78bc};
 });
 return {t,shot:shot.id,aircraft,actors,robots,spheres,cam,look,fov,line:EVAC_LINES.find(x=>t>=x.start&&t<x.end)||null,fade:t>27.15?ease((t-27.15)/.85):0};
}
