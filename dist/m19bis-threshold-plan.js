import { FACTORY_Y, FACTORY_Z } from './m19bis-factory-plan.js';

export const THRESHOLD = Object.freeze({
  y: FACTORY_Y, z: FACTORY_Z, start: 199.4, gate: 280.5, end: 294, halfWidth: 4.65, travel:12, panelHeight:8.8,
  control: { x: 274.2, z: FACTORY_Z - 3.18, radius: 2.25 },
  landing: { x: 288, z: FACTORY_Z, radius: 2.4 },
});
const { y,z,start,end,gate,halfWidth:w } = THRESHOLD;
const block = (id,x,h,z0,halfX,halfY,halfZ,flags = {}) => ({
  id,x,y:h-halfY,z:z0,hx:halfX,height:halfY*2,hz:halfZ,kind:'seuil',surface:'metal',...flags,
});
export const THRESHOLD_FLOOR = block('seuil-tablier', (start+end)/2,y-0.8,z,(end-start)/2,0.8,w,
  { groundSurface:true,walkableSurface:true });
export const THRESHOLD_STATIC = [
  THRESHOLD_FLOOR,
  block('seuil-pupitre',THRESHOLD.control.x,y+.70,THRESHOLD.control.z,.43,.70,.34),
  block('seuil-poste',THRESHOLD.landing.x,y+.72,z+1.72,.41,.72,.39),
  ...[-1,1].map(s=>block('seuil-garde-corps-'+s,(start+end)/2,y+.68,z+s*w,(end-start)/2,.68,.19)),
  ...[-1,1].map(s=>block('seuil-pied-arche-'+s,gate,y+5,z+s*7.65,2.4,5,3.55)),
];
export function createThresholdGate(opened = false) {
  const half=THRESHOLD.panelHeight/2;
  const panel = block('seuil-herse',gate,y+half,z,.55,half,4.65);
  let progress = 0;
  let opening = opened;
  const sync = () => { panel.y = y+THRESHOLD.travel*progress; };
  if (opened) { progress=1;sync(); }
  return {
    panel,
    get opening() { return opening; },
    get progress() { return progress; },
    get clear() { return progress >= .24; },
    open() { opening=true; },
    sync(open) { opening=open; progress=open?1:0;sync(); },
    step(dt) {
      if (!opening || progress === 1) return;
      progress=Math.min(1,progress+Math.min(.1,Math.max(0,dt||0))/3.25);
      sync();
    },
  };
}
export function thresholdWalk(x,z0) {
  return x>=start && x<=end && Math.abs(z0-z)<=w ? {id:THRESHOLD_FLOOR.id,height:y,surface:'metal'} : null;
}
export function thresholdNear(p,site) {
  return Math.hypot(p.x-site.x,p.z-site.z)<site.radius && Math.abs(p.elevation-y)<.85;
}
export function thresholdGrade(x,z0,h) {
  const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
  const cut=smooth((x-197)/17)*smooth((317-x)/26)*smooth((64-Math.abs(z0-z))/19);
  return h*(1-cut)+(-32+5*Math.sin(x*.31)*Math.cos(z0*.23))*cut;
}
