export const TUNNEL_Y=-3.11;
export const TUNNEL_CEILING=5.34;
export const TUNNEL_START=Object.freeze([27.5,-301.2]);
export const TUNNEL_PANEL=Object.freeze({x:31.2,z:-328.3,radius:1.75});
export const TUNNEL_GATE=Object.freeze({x:27.5,z:-331.75,half:4.55,height:5.25,travel:5.45});
export const TUNNEL_END=Object.freeze({x:31.8,z:-344.8,radius:2.22});
export const TUNNEL_DECKS=Object.freeze([
 {id:'entrée technique',x:27.60,z:-315.5,hx:6.25,hz:11.0},
 {id:'galerie de service',x:28.30,z:-336.37,hx:5.56,hz:11.24},
 {id:'poste des pompes',x:18.70,z:-322.8,hx:3.58,hz:3.1},
 {id:'cellule de maintenance',x:36.67,z:-315.3,hx:3.68,hz:3.11},
]);
export const TUNNEL_CELLS=Object.freeze([
 Object.freeze({role:'pompes',x:16.05,z:-322.8,side:-1}),
 Object.freeze({role:'maintenance',x:39.28,z:-315.3,side:1}),
]);
export const TUNNEL_ROUTE=Object.freeze([TUNNEL_START,[27.6,-306],[28.2,-310],[27.5,-317],[27.2,-324],[31.2,-328.3],[27.5,-330],[27.5,-336],[28.1,-341],[31.8,-344.8]]);
export const FAN_SITES=Object.freeze([{x:26.8,z:-311.4,r:2.26},{x:29.2,z:-320.8,r:1.9},{x:28.8,z:-340.5,r:2.14}]);
const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
export function tunnelGrade(x,z,base){
 const w=ease((-z-303.7)/4.3)*(1-ease((-z-348)/3.2))*ease((x-13.2)/2.4)*(1-ease((x-40.8)/2.4));
 if(w===0)return base;
 return base+(-4.65+.25*Math.sin(x*.31)*Math.cos(z*.29)-base)*w;
}
export function tunnelWalk(x,z){
 for(const p of TUNNEL_DECKS)if(Math.abs(x-p.x)<=p.hx&&Math.abs(z-p.z)<=p.hz)return {id:'galerie-technique',height:TUNNEL_Y,surface:'metal'};
 return null;
}
export function tunnelNear(player,site){
 return Math.hypot(player.x-site.x,player.z-site.z)<site.radius&&Math.abs(player.elevation-TUNNEL_Y)<.88;
}
const solid=(id,x,z,hx,hz,y,height)=>({id,x,z,hx,hz,y,height,kind:'tunnel',surface:'metal'});
export const TUNNEL_SHELL=Object.freeze([
 {x:21.35,z:-312.35,w:.68,d:16.55},
 {x:21.63,z:-326.41,w:.68,d:1.35},
 {x:33.92,z:-308.58,w:.61,d:8.30},
 {x:33.92,z:-323.26,w:.61,d:8.65},
 {x:22.45,z:-336.01,w:.71,d:19.79},
 {x:34.04,z:-333.76,w:.67,d:14.94},
 {x:34.04,z:-347.47,w:.67,d:.33},
 {x:15.10,z:-322.83,w:.64,d:6.66},
 {x:18.36,z:-319.68,w:6.75,d:.67},
 {x:18.36,z:-325.93,w:6.75,d:.69},
 {x:40.35,z:-315.23,w:.68,d:6.50},
 {x:37.20,z:-312.17,w:6.56,d:.69},
 {x:37.20,z:-318.47,w:6.56,d:.70},
 {x:28.35,z:-347.58,w:12.42,d:.76},
]);
export function tunnelCollisionParts(){
 const gate=TUNNEL_GATE;
 return [
  ...TUNNEL_DECKS.map(p=>({...solid(p.id,p.x,p.z,p.hx,p.hz,TUNNEL_Y-.32,.32),groundSurface:true,walkableSurface:true})),
  ...TUNNEL_SHELL.map((p,i)=>solid('paroi-technique-'+i,p.x,p.z,p.w*.5,p.d*.5,TUNNEL_Y,TUNNEL_CEILING-TUNNEL_Y)),
  ...TUNNEL_DECKS.map((p,i)=>solid('plafond-technique-'+i,p.x,p.z,p.hx,p.hz,TUNNEL_CEILING-.03,.68)),
  ...TUNNEL_CELLS.flatMap(({role,x,z,side})=>role==='maintenance'
   ? [solid('etabli-technique',x-side*.035,z,.58,1.79,TUNNEL_Y,1.47)]
   : [-1.05,1.05].map(dz=>solid('groupe-de-relevage',x-side*.025,z+dz,.57,.91,TUNNEL_Y,1.12))),
  solid('porte-technique-montant-g',gate.x-gate.half-.27,gate.z,.61,.49,TUNNEL_Y,6.42),
  solid('porte-technique-montant-d',gate.x+gate.half+.30,gate.z,.62,.49,TUNNEL_Y,6.42),
  solid('commande-ventilation',TUNNEL_PANEL.x+1.23,TUNNEL_PANEL.z,.51,.46,TUNNEL_Y,1.42),
  solid('terminal-seuil',TUNNEL_END.x+.93,TUNNEL_END.z+1.6,.43,.40,TUNNEL_Y,1.33),
 ];
}
export function makeTunnelVentilation(){
 const {x,z,half,height,travel}=TUNNEL_GATE,leaf=solid('vantail-technique',x,z,half,.31,TUNNEL_Y,height);
 let started=false,elapsed=0;
 function snapshot(){return {started,position:ease(elapsed/3.6),open:elapsed>=3.6};}
 function sync(){leaf.y=TUNNEL_Y+snapshot().position*travel;}
 function reset(done=false){started=done;elapsed=done?3.6:0;sync();}
 function start(){if(started)return false;started=true;return true;}
 function step(dt){if(started){elapsed=Math.min(3.6,elapsed+dt);sync();}}
 return {leaf,start,reset,step,snapshot};
}
