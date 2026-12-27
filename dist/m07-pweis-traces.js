// Local environmental reading: same authored physical traces, no new collision or asset.
export const SOURCE_TRACES=new Set(['doc-sentier','doc-toise']);
export const TRACE_SECONDS=1.15;
export function createTraceReader(){let reading=null;return{
 start(it){if(!it||!SOURCE_TRACES.has(it.id)||reading)return false;reading={it,left:TRACE_SECONDS};return true;},
 stop(){reading=null;},
 state(){return reading&&{...reading,progress:1-reading.left/TRACE_SECONDS};},
 update(dt,p){if(!reading)return null;const it=reading.it;if(Math.abs(p.elevation-it.y)>1.6||Math.hypot(p.x-it.x,p.z-it.z)>it.radius){reading=null;return {cancelled:true};}reading.left=Math.max(0,reading.left-Math.max(0,Math.min(.15,dt)));if(reading.left>0)return null;reading=null;return {it};}
};}
export function createTraceFX(T,scene,accent){const n=4,positions=new Float32Array(n*6),geo=new T.BufferGeometry();const attr=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);geo.setAttribute('position',attr);const mat=new T.LineBasicMaterial({color:accent,transparent:true,opacity:.55,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});const line=new T.LineSegments(geo,mat);line.name='Sphère · lecture des traces';line.frustumCulled=false;line.visible=false;scene.add(line);const a=new T.Vector3();return {update(state,sphere){line.visible=!!(state&&sphere);if(!line.visible)return;sphere.getWorldPosition(a);const {it,progress}=state;for(let i=0;i<n;i++){let k=(i/(n-1)-.5)*.8;positions.set([a.x,a.y,a.z,it.x+k,it.y+.25+(progress*1.1),it.z],i*6);}attr.needsUpdate=true;},dispose(){line.removeFromParent();geo.dispose();mat.dispose();}};}
