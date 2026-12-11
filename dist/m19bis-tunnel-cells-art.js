import {TUNNEL_CELLS} from './m19bis-tunnel-plan.js';

// Rendered into the tunnel's existing material batches. Coordinates describe
// equipment against the two rear walls; only low cabinets/skids are solid.
export function addTunnelCells({box,rod,ring,y}) {
 for(const {role,x,z,side} of TUNNEL_CELLS){
  const px=(u)=>x-side*u, p=(u,v,w)=>[px(u),y+v,z+w];
  const b=(m,u,v,w,a,h,d,c=.05)=>box(m,p(u,v,w),[a,h,d],0,c);
  const r=(m,a,k,rad,end=rad)=>rod(m,p(...a),p(...k),rad,end);
  // Ceiling drop fixed to the soffit, with two looms on the rear wall.
  for(const w of [-1.25,1.25]){
   b('coal',-.32,3.55,w,.88,.18,.24);
   r('iron',[-.22,3.57,w],[-.22,8.43,w],.044);
  }
  b('coal',-.34,3.41,0,.24,.21,4.90);
  for(const w of [-2,-1,0,1,2])b('iron',-.34,3.41,w,.29,.26,.12);
  for(const w of [-.88,.88])r('coal',[.34,3.53,w],[.34,8.43,w],.030);
  b('steel',.34,3.48,0,.26,.24,2.52);
  b('workWhite',.34,3.34,0,.19,.037,2.24,0);
  if(role==='pompes'){
   // Two independent skids, shared overhead discharge and two wall sleeves.
   r('iron',[-.31,2.49,-2.62],[-.31,2.49,2.62],.137);
   for(const w of [-2.58,2.58]){
    r('iron',[-.31,2.49,w],[-.83,2.49,w],.137);
    b('steel',-.75,2.49,w,.12,.43,.43);
   }
   for(const w of [-1.05,1.05]){
    b('coal',.02,.135,w,1.14,.27,1.82);
    for(const s of [-1,1]){
     b('iron',.03,.22,w+s*.69,.92,.16,.13);
     for(const u of [-.33,.40])r('iron',[u,.24,w+s*.69],[u,.32,w+s*.69],.052);
    }
    b('pumpPaint',.08,.41,w-.24,.53,.27,.68);
    r('pumpPaint',[.08,.69,w-.68],[.08,.69,w-.06],.34);
    for(let i=0;i<6;i++)r('iron',[.08,.69,w-.64+i*.090],[.08,.69,w-.61+i*.090],.363);
    r('iron',[.08,.68,w-.08],[.08,.68,w+.18],.18);
    r('pumpPaint',[.08,.70,w+.08],[.08,.70,w+.61],.40,.33);
    r('steel',[.08,.70,w+.55],[.08,.70,w+.65],.30);
    r('iron',[.08,.70,w+.64],[.08,.70,w+.84],.17);
    r('iron',[.08,.96,w+.37],[.08,2.47,w+.37],.129);
    r('steel',[.08,1.20,w+.37],[.08,1.29,w+.37],.222);
    r('steel',[.08,1.65,w+.37],[.08,1.73,w+.37],.221);
    r('iron',[.08,2.49,w+.37],[-.33,2.49,w+.37],.133);
    r('coal',[.10,1.00,w-.38],[-.38,1.00,w-.38],.032);
    r('coal',[-.38,.99,w-.38],[-.38,3.41,w-.38],.032);
    ring('pumpPaint',.125,.025,...p(.28,1.87,w+.37),[0,Math.PI/2,0]);
    r('iron',[.08,1.87,w+.37],[.28,1.87,w+.37],.033);
   }
   b('steel',-.52,1.44,.0,.22,.52,.49);
   b('dimBlue',-.398,1.55,0,.026,.057,.14,0);
  } else {
   // Heavy worktop, braced legs, louvred backboard, vice and tagged spares.
   b('benchSteel',.015,.98,0,1.08,.12,3.58);
   for(const w of [-1.57,1.57]){
    for(const u of [-.39,.38]) b('steel',u,.45,w,.10,.9,.13);
    b('steel',0,.30,w,.96,.08,.096);
   }
   b('iron',-.33,.29,0,.18,.09,3.08);
   b('benchSteel',-.50,1.62,0,.14,1.13,3.56);
   for(let j=0;j<7;j++)b('coal',-.412,1.18+j*.145,0,.055,.050,3.36,0);
   b('pumpPaint',.27,1.13,1.34,.40,.19,.37);
   b('iron',.40,1.30,1.34,.12,.18,.40);
   b('iron',.15,1.30,1.34,.13,.18,.40);
   r('iron',[.44,1.13,1.34],[.61,1.13,1.34],.027);
   r('iron',[.60,1.13,1.15],[.60,1.13,1.55],.024);
   for(const w of [-1.32,-1.03,-.74]){
    r('iron',[-.36,1.91,w],[-.36,1.40,w-.10],.030,.020);
    ring('iron',.067,.020,...p(-.36,1.91,w),[0,Math.PI/2,0]);
   }
   b('coal',.03,.55,-1.11,.82,.77,.71);
   for(const v of [.34,.54,.74]){
    b('benchSteel',.46,v,-1.11,.076,.17,.64);
    b('iron',.515,v,-1.11,.039,.037,.24,0);
   }
   for(const w of [-.43,.44]){
    r('steel',[.08,1.05,w],[.08,1.35,w],.105);
    r('iron',[.08,1.24,w],[.08,1.31,w],.145);
   }
   b('coal',-.49,2.51,.85,.23,.49,.93);
   b('damp',-.362,2.54,.85,.04,.32,.76,0);
   for(const w of [.59,.79,.99])b('dimBlue',-.335,2.43,w,.022,.035,.065,0);
   r('coal',[-.51,2.73,.85],[-.43,3.41,.85],.042);
  }
 }
}
