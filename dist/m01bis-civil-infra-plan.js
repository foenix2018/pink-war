// Surveyed against the metre-space M01bis floor and existing prop footprints.
// These are side structures, not new mission rooms; the open axis remains intact.
const freeze=list=>Object.freeze(list.map(Object.freeze));
export const M01_INFRA=Object.freeze({
 yard:Object.freeze({x:-15.54,z:13,y:.008,yaw:Math.PI/2,w:11.2,d:4.54,h:3.98,posts:freeze([[-4.92,1.47],[4.92,1.47]])}),
 hangar:Object.freeze({x:-10.90,z:-27.97,y:.012,yaw:Math.PI/2,w:6.98,d:3.63,h:3.86,posts:freeze([[-2.78,1.45],[3.14,1.45]])}),
 street:Object.freeze({x:49.44,z:-47.82,y:.063,yaw:0,w:10.45,d:2.61,h:3.22,posts:freeze([[-4.78,.53],[4.78,.53]])}),
 viaduct:Object.freeze({x:73.15,z:-96.52,y:.020,yaw:0,w:4.88,d:2.46,h:3.62,posts:freeze([[-2.08,.94],[2.08,.94],[-2.08,-1.02],[2.08,-1.02]])})
});
export function m01InfraPoint(s,u,v){
 const c=Math.cos(s.yaw),n=Math.sin(s.yaw);
 return [s.x+u*c+v*n,s.z-u*n+v*c];
}
export const INFRA_FOOTPRINTS=Object.freeze(Object.fromEntries(Object.entries(M01_INFRA).map(([k,s])=>[k,freeze(s.posts.map(([u,v])=>[...m01InfraPoint(s,u,v),.205,.205]))])));
