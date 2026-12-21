import {ridgeFull as westFull,ridgeCompact as westCompact} from './m20-blender-west-strata-data.js?v=1';
import {ridgeFull,ridgeCompact} from './m20-blender-strata-data.js?v=1';
// The baked offset is indexed by the original decorative annulus only; no
// call to a physics sampler, and the same silhouette topology/indices at both LODs.
export function applyBakedNorthernRidge(ridge,{compact=false}={}){
 return applyOffsets(ridge,compact?ridgeCompact:ridgeFull);
}
export function applyBakedWesternRidge(ridge,{compact=false}={}){
 return applyOffsets(ridge,compact?westCompact:westFull);
}
function applyOffsets(ridge,data){
 const raw=atob(data),p=ridge.pos,c=ridge.color;
 if(raw.length*3!==p.length*4||c.length!==p.length)return ridge;
 for(let q=0,r=0;r<raw.length;q+=3,r+=4){
  const u=raw.charCodeAt(r)|(raw.charCodeAt(r+1)<<8);
  const height=(u&32768?u-65536:u)/80;
  const delta=raw.charCodeAt(r+2),g=(delta&128?delta-256:delta)/350;
  const w=raw.charCodeAt(r+3)/350;
  if(height===0&&g===0&&w===0)continue;
  p[q+1]+=height;
  c[q]=Math.max(0,c[q]*(1+g)+w);
  c[q+1]=Math.max(0,c[q+1]*(1+g)+w/2.8);
  c[q+2]=Math.max(0,c[q+2]*(1+g)-w/2.6);
 }
 return ridge;
}
