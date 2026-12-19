/** Three visible game props. They share one authored encounter, not three waves. */
export const M07_ENTRY_SENSORS=Object.freeze([
 {id:'lisiere-nord',x:-87.05,z:75.1,yaw:.55,radius:3.85},
 {id:'lisiere-est',x:-80.60,z:70.45,yaw:-.59,radius:3.25},
 {id:'lisiere-haute',x:-81.15,z:63.6,yaw:1.04,radius:3.55}
].map(Object.freeze));
export const M07_SENSOR_DELAY=1.15;
export const M07_SENSOR_DONE='m07-capteur:';
export function entrySensorAt(p,height){
 if(!p||p.grounded===false||!Number.isFinite(p.elevation))return null;
 let best=null,dd=Infinity;
 for(const a of M07_ENTRY_SENSORS){
  const d=(p.x-a.x)**2+(p.z-a.z)**2;
  if(d>a.radius*a.radius||d>=dd||Math.abs(p.elevation-height(a.x,a.z))>1.18)continue;
  best=a;dd=d;
 }
 return best;
}
