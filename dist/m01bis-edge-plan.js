// Nominal metres, in the same frame as the streamed Blender sectors.
// a/b describe a boundary; the solid side of each wall is outside the playable footprint.
const wall=(a,b,h,kind='concrete',y=0)=>({a,b,h,kind,y});
export const M01_EDGE_WALLS={
 station:[
  // The yard's side lanes continue past the entrance façade, alongside the garage.
  wall([-18.13,-13.18],[-18.13,-4.99],3.05,'brick'),
  wall([18.13,-13.18],[18.13,-4.99],3.05,'brick'),
  wall([-18.13,-13.18],[-12.90,-13.18],2.65,'brick'),
  wall([12.90,-13.18],[18.13,-13.18],2.65,'brick')
 ],
 street:[
  // Opaque infill across the gaps between old façades. Leave the annex arch and fire-station passage clear.
  wall([14.92,-34.42],[64.69,-34.42],1.22,'brick'),
  wall([15.20,-48.95],[25.13,-48.95],1.86,'brick'),
  wall([30.75,-48.95],[64.77,-48.95],1.86,'brick')
 ],
 west:[
  wall([16.65,-96.30],[52.73,-96.30],2.42),
  wall([16.68,-76.13],[21.48,-76.13],2.75,'brick'),
  wall([34.51,-76.13],[52.46,-76.13],2.75,'brick')
 ],
 bridge:[
  wall([55.06,-97.88],[85.72,-97.88],2.16),
  wall([55.06,-74.34],[85.72,-74.34],2.16),
  wall([54.91,-97.85],[54.91,-88.93],2.16),
  wall([54.91,-85.72],[54.91,-74.37],2.16),
  wall([52.93,-88.98],[55.12,-88.98],2.16),
  wall([52.93,-85.64],[55.12,-85.64],2.16)
 ],
 a3:[
  wall([106.83,-98.51],[106.83,-93.57],1.12,'rail',4.80),
  wall([106.83,-91.12],[106.83,-86.13],1.12,'rail',4.80)
 ]
};
export const M01_EDGE_GROUND={
 station:[
  {x:[-18.40,-14.34],z:[-13.49,3.14],y:-.018,kind:'asphalt'},
  {x:[14.34,18.40],z:[-13.49,3.14],y:-.018,kind:'asphalt'}
 ],
 street:[
  // Shallow grounded service apron under the façades; no competition with the existing asphalt.
  {x:[12.62,72.2],z:[-56,-29.4],y:-.065,kind:'earth'}
 ],
 west:[
  {x:[14.5,53.35],z:[-109.2,-75.8],y:-.069,kind:'earth'}
 ],
 bridge:[
  {x:[52.56,55.70],z:[-89.09,-85.58],y:-.034,kind:'asphalt'},
  {x:[52.5,88.8],z:[-103.2,-70.3],y:-.055,kind:'earth'}
 ],
 a3:[
  {x:[84.8,130],z:[-105.4,-83.3],y:-.090,kind:'earth'}
 ],
 archives:[
  {x:[110.6,127.6],z:[-66.42,-64.86],y:-.032,kind:'earth'},
  {x:[117.64,120.66],z:[-42.04,-41.37],y:.006,kind:'paving'}
 ]
};
const footprint=({a,b,kind})=>[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(Math.abs(a[0]-b[0])/2,kind==='rail'?.09:.21),Math.max(Math.abs(a[1]-b[1])/2,kind==='rail'?.09:.21)];
export const M01_EDGE_COLLIDERS=Object.fromEntries(Object.entries(M01_EDGE_WALLS).map(([k,lines])=>[k,lines.map(footprint)]));
