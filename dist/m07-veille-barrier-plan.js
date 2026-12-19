export const VEILLE_PANEL_ID='veille-porte-condamnee';
export const VEILLE_THRESHOLD=Object.freeze({dx:24.35,half:2.31,depth:.19,top:2.75,reach:2.45});
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export function m07VeilleDoorBodies(ch,centreZ,floor){
 const q=VEILLE_THRESHOLD,x=ch.x+q.dx,z=centreZ,y=floor-.045;
 const solid=(id,hx,hz,dy,height,dz=0)=>({id,x,z:z+dz,y:y+dy,hx,hz,height,surface:'metal',kind:'mur poste VEILLE',noMantle:true,navPad:.07});
 return [
  solid(VEILLE_PANEL_ID,q.depth,q.half+.022,0,q.top+.07),
  solid('veille-dormant-nord',.29,.34,0,3.55,-2.61),
  solid('veille-dormant-sud',.29,.34,0,3.55,2.61),
  solid('veille-linteau',.27,2.58,q.top+.02,1.52)
 ];
}
export function m07VeilleStrike(panel,p,forward,range=VEILLE_THRESHOLD.reach){
 if(!panel||!p||!forward||Math.abs((p.elevation||0)-panel.y)>1.3)return null;
 const n=Math.hypot(forward.x,forward.z);
 if(!Number.isFinite(n)||n<.05)return null;
 const fx=forward.x/n,fz=forward.z/n;
 const face=panel.x+(p.x<panel.x?-1:1)*(panel.hx+.027);
 const d=(face-p.x)/fx,z=p.z+d*fz;
 if(!Number.isFinite(d)||d<0||d>range||Math.abs(z-panel.z)>panel.hz-.055)return null;
 return {x:face,y:(p.elevation||0)+(p.crouched?.73:1.13),z};
}
export function m07VeilleBlast(panel,e){
 if(!panel||e?.type!=='charge-blast'||!Number.isFinite(e.radius)||e.radius<=0||![e.x,e.y,e.z].every(Number.isFinite))return null;
 const p={x:panel.x+(e.x<panel.x?-1:1)*(panel.hx+.045),y:clamp(e.y,panel.y+.13,panel.y+panel.height-.13),
  z:clamp(e.z,panel.z-panel.hz+.09,panel.z+panel.hz-.09)};
 return Math.hypot(e.x-p.x,e.y-p.y,e.z-p.z)<=e.radius?p:null;
}
export const veilleCanBreak=kind=>kind==='kick'||kind==='punch'||kind==='explosion';
