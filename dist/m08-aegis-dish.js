import {parsePWM} from './blender-models.js';
import {fetchPinkBinary} from './pink-binary-payload.js';

export const AEGIS_VARIANTS=Object.freeze({
 compact:Object.freeze({bytes:175092,file:'aegis-relay-compact.pwm.gz'}),
 detail:Object.freeze({bytes:395996,file:'aegis-relay-detail.pwm.gz'})
});
export const AEGIS_DISH_SIGN=Object.freeze({x:89.50,y:6.303,z:-86.475,w:.91,h:.143,yaw:0});
export function createAegisDish(T,parent,pose,{low=false,M,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='AEGIS / parabole de transmission';group.position.set(pose.x,pose.y||0,pose.z);parent.add(group);
 const fallback=new T.Group();fallback.name='AEGIS / parabole de repli';group.add(fallback);
 const own=new Set(),temp=new Set(),state={ready:false,fallback:true,triangles:0,materials:0};
 let stopped=false;
 function mesh(g,m,o,p,set){
  const n=new T.Mesh(g,m);if(p)n.position.set(...p);n.receiveShadow=true;o.add(n);set.add(g);return n;
 }
 const foot=mesh(new T.CylinderGeometry(1.37,1.43,.2,18),M.aegisBase,fallback,[0,.1,0],temp);
 mesh(new T.CylinderGeometry(.54,.72,1.38,14),M.aegisGunmetal,fallback,[0,.88,0],temp);
 mesh(new T.BoxGeometry(1.73,.19,.59),M.aegisSteel,fallback,[0,1.59,-.10],temp);
 mesh(new T.BoxGeometry(1.14,.45,.27),M.aegisGunmetal,fallback,[-.5,.27,1.37],temp);
 for(const x of [-.78,.78])mesh(new T.BoxGeometry(.23,.64,.45),M.aegisGunmetal,fallback,[x,1.92,-.13],temp);
 const dish=new T.Group();dish.position.set(0,2.157,-.22);dish.rotation.x=Math.PI*.3;fallback.add(dish);
 const profile=Array.from({length:10},(_,i)=>{const r=i/9*1.89;return new T.Vector2(r,.055+.162*r*r);});
 const mat=M.aegisFace.clone();mat.side=T.DoubleSide;temp.add(mat);
 mesh(new T.LatheGeometry(profile,32),mat,dish,[0,0,0],temp);
 const rim=mesh(new T.TorusGeometry(1.903,.052,6,40),M.aegisSteel,dish,[0,.63,0],temp);rim.rotation.x=Math.PI/2;
 const shaft=mesh(new T.CylinderGeometry(.199,.143,.48,10),M.aegisGunmetal,dish,[0,1.19,0],temp);
 mesh(new T.CylinderGeometry(.062,.062,.025,10),M.aegisCyan,dish,[0,1.442,0],temp);
 for(let i=0;i<3;i++){
  const a=.58+i*Math.PI*2/3,from=new T.Vector3(1.56*Math.cos(a),.47,1.56*Math.sin(a)),to=new T.Vector3(0,1.06,0),d=to.clone().sub(from);
  const mid=from.clone().lerp(to,.5);
  const strut=mesh(new T.CylinderGeometry(.034,.040,d.length(),7),M.aegisSteel,dish,mid.toArray(),temp);
  strut.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
 }
 function clearFallback(){for(const q of temp)q.dispose();temp.clear();fallback.clear();fallback.removeFromParent();}
 const ready=(async()=>{
  const pick=low?AEGIS_VARIANTS.compact:AEGIS_VARIANTS.detail;
  const url=new URL('./assets/m08/models/'+pick.file+'?v=2',import.meta.url);
  const data=await fetchPinkBinary(url,{fetchImpl,expectedBytes:pick.bytes,valid:b=>String.fromCharCode(...b.slice(0,4))==='PWM1'});
  if(stopped)return;
  const parts=parsePWM(T,data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength));
  if(!parts.primitives.length||parts.primitives.some(p=>!M[p.material])){
   parts.primitives.forEach(p=>p.geometry.dispose());throw new Error('Matériau AEGIS manquant');
  }
  for(const p of parts.primitives){
   const o=mesh(p.geometry,M[p.material],group,null,own);o.name='Blender / AEGIS / '+p.material;
  }
  state.ready=true;state.fallback=false;state.triangles=parts.triangles;state.materials=parts.primitives.length;
  clearFallback();
 })().catch(e=>{if(!stopped)console.warn('AEGIS / modèle détaillé indisponible :',e);});
 return {ready,stats:()=>({...state}),dispose(){if(stopped)return;stopped=true;group.removeFromParent();clearFallback();for(const q of own)q.dispose();own.clear();}};
}
