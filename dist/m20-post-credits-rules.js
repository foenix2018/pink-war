const clap=[2.6,4.05];
export const PIXELS_DURATION=55.8;
export const PIXELS_HAND_CUT=53.85;
export const POST_CREDIT_CUES=Object.freeze([{t:clap[0],name:'contact',pan:-.18},{t:clap[1],name:'contact',pan:.22},{t:7.8,name:'motor',pan:-.32},{t:36.4,name:'door',pan:.38},{t:45.8,name:'trace',pan:.25}]);
const clamp=t=>Math.max(0,Math.min(1,t));
export function ease(a,b,t){const p=clamp((t-a)/(b-a));return p*p*(3-2*p);}
export function pixelsAt(time){
 const t=Math.max(0,Math.min(PIXELS_DURATION,time||0));
 const scene=t<34.85?'terminal':t<39.65?'corridor':t<PIXELS_DURATION?'chamber':'end';
 const crt=t<8.15?'off':t<12?'cursor':t<17.3?'boot':t<26.2?'pixels':t<30.1?'guardians':t<33.8?'restore':'off';
 const dots=crt==='pixels'?[
  {color:'#ff91ba',x:248+4*ease(22,25.2,t),y:143-2*ease(22.6,25.4,t),visible:!(t>23.65&&t<24.01)},
  {color:'#8cd8ff',x:283-21*ease(19.2,22.9,t),y:146-5*ease(19.8,24,t),visible:t>=19.1&&!(t>24.21&&t<24.62)},
 ]:[];
 const black=scene==='terminal'?Math.max(1-ease(4.15,6.6,t),ease(34.15,34.8,t)):scene==='corridor'?1-ease(34.85,35.9,t):scene==='end'?1:0;
 const line=ease(46,55.55,t)*.80; // The face is still below the last illuminated slice at the hard cut.
 return {t,scene,crt,dots,black,line,hand:t>=PIXELS_HAND_CUT&&t<PIXELS_DURATION,linelight:t>45.8&&t<55.8,door:ease(36.3,39.25,t),secondary:t>52.9&&t<55.8,fan:t>=7.8&&t<33.8,bootLamp:t>5.85&&t<33.8,ended:t>=PIXELS_DURATION};
}
const cuts=[
 {t:4.15,eye:[2.15,1.63,3.55],look:[0,1.30,0],fov:51},
 {t:12,eye:[1.18,1.45,2.44],look:[0,1.41,.2],fov:48},
 {t:17.3,eye:[.36,1.47,1.56],look:[0,1.45,.2],fov:43},
 {t:25.85,eye:[.02,1.46,1.25],look:[0,1.47,.22],fov:36},
 {t:34.84,eye:[.36,1.45,1.74],look:[0,1.45,.22],fov:41},
 {t:34.85,eye:[.08,1.61,8.35],look:[0,1.6,3],fov:60},
 {t:39.65,eye:[.08,1.61,3.63],look:[0,1.7,-.9],fov:55},
 {t:44,eye:[.19,1.76,1.70],look:[0,1.58,-1.7],fov:53},
 {t:49.4,eye:[1.01,1.68,.22],look:[0,1.22,-1.9],fov:49},
 {t:55.8,eye:[.71,1.47,-.48],look:[0,1.26,-1.97],fov:44},
];
export function pixelsCamera(t,reduced=false){
 const v=clamp(t/PIXELS_DURATION)*PIXELS_DURATION;
 const next=cuts.slice(0,5).findIndex(k=>k.t>v);
 const i=v<34.85?(next<0?3:Math.max(0,next-1)):(v>=49.4?8:v>=44?7:v>=39.65?6:5);
 const a=cuts[i],b=cuts[i+1],u=ease(a.t,b.t,v);
 if(reduced){const staticShot=v<13?cuts[1]:v<34.85?cuts[3]:v<39.65?cuts[5]:cuts[8];return {...staticShot};}
 const lerp=(p,q)=>p+(q-p)*u;
 return {eye:a.eye.map((x,j)=>lerp(x,b.eye[j])),look:a.look.map((x,j)=>lerp(x,b.look[j])),fov:lerp(a.fov,b.fov)};
}
