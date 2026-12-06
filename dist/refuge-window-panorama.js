// Treat the photograph as a distant plane viewed through the real glazing,
// not as an image printed directly on the glass. Reproject its crop from
// the eye-to-window distance using the authored quad's physical UV bounds.
export const REFUGE_WINDOW_PLATE='vesper-horizon-window.webp';
export const REFUGE_GLAZING=Object.freeze({left:-10.8,bottom:1.2,width:21.6,height:2.359,z:-11.57});
const fallback={x:.91,y:.91,u:.045,v:.045};
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function refugeWindowCrop(eye,overview=false){
 const w=REFUGE_GLAZING;
 if(overview||!eye||eye.z<=w.z)return fallback;
 const depth=Math.max(.46,eye.z-w.z);
 // The plate has a 3:1 aspect ratio. The projection deliberately covers a
 // larger field than the player's lens so the visible pane has no image edge.
 const horizontal=1/(4.95*depth),vertical=horizontal*3;
 return {
  x:w.width*horizontal,y:w.height*vertical,
  u:.50+clamp(eye.x*.004,-.055,.055)+(w.left-eye.x)*horizontal,
  v:.34+(w.bottom-eye.y)*vertical
 };
}
function setCrop(map,crop){
 map.repeat.set(crop.x,crop.y);map.offset.set(crop.u,crop.v);
}
export function setupRefugeWindowMap(map){if(map)setCrop(map,fallback);}
export function moveRefugeWindowMap(map,camera){
 if(map&&camera)setCrop(map,refugeWindowCrop(camera.position,camera.isOrthographicCamera));
}
