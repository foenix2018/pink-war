import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const STASE_CAGES_280=Object.freeze([
 Object.freeze({id:'stase-assistance',label:'Réserve de soins',x:-88,z:-39.25,y:8,facing:-1,loot:'heal'}),
 Object.freeze({id:'stase-maintenance',label:'Réserve énergétique',x:-65.25,z:-22,y:8,facing:-1,loot:'cell'})
]);
const GATE_Z=2.035,SWING=.26;
// Quarter-turn-free reversal: both axes share the sign for the 180° rotation.
export function cagePoint(s,x,z){return {x:s.x+x*s.facing,z:s.z+z*s.facing};}
export function createStaseCageState280(){
 const bays=STASE_CAGES_280.map(s=>({...s,started:null,released:false}));let pending=null;
 function colliders(){
  const body=(s,tag,x,z,hx,hz,y,height)=>({kind:'grille-stase-'+tag,id:s.id+'-'+tag,...cagePoint(s,x,z),hx,hz,y:s.y+y,height,surface:'metal'});
  return bays.flatMap(s=>[
   body(s,'ouest',-2.36,0,.088,2.035,0,3.26),body(s,'est',2.36,0,.088,2.035,0,3.26),
   body(s,'fond',0,-2.035,2.38,.088,0,3.26),body(s,'toit',0,0,2.36,2.035,3.19,.13),
   body(s,'haut',0,GATE_Z,1.02,.083,2.86,.43),
   body(s,'retour-g',-1.69,GATE_Z,.67,.085,0,3.26),body(s,'retour-d',1.69,GATE_Z,.67,.085,0,3.26),
   ...(s.started===null?[body(s,'porte',0,GATE_Z,1.02,.083,0,2.88)]:s.released?[body(s,'battant',-.99,GATE_Z-.99,.076,.99,0,2.88)]:[]),
   body(s,'armoire',0,-1.56,.60,.44,0,1.51),
   ...[-1.78,1.78].map((x,i)=>body(s,'caisse-'+i,x,-1.61,.27,.325,0,.69))
  ]);
 }
 function target(p,dir,range=1.69){
  if(!p||!dir||!Number.isFinite(p.elevation))return null;
  const n=Math.hypot(dir.x,dir.z);if(n<.4)return null;
  const fx=dir.x/n,fz=dir.z/n;
  let closest=Infinity,result=null;
  for(const s of bays){
   if(fz*s.facing>-.26)continue;
   const {z}=cagePoint(s,0,GATE_Z),t=(z-p.z)/fz;
   if(s.started!==null||(p.z-z)*s.facing<.12||Math.abs(p.elevation-s.y)>.80||t<0||t>Math.min(range,closest))continue;
   const x=p.x+fx*t;if(Math.abs(x-s.x)>.995)continue;
   result={s,x,z,y:s.y+(p.crouched?.93:1.41),end:{x:x-fx*.19,y:s.y+1.12,z:z-fz*.19}};closest=t;
  }
  return result;
 }
 return {bays,colliders,target,queue(dir){pending=dir;},
  resolve(game,e,onObstacles){
   if(e.type!=='melee')return null;
   const dir=pending;pending=null;if(e.hit||!dir||game.state!=='playing')return null;
   const hit=target(game.player,dir);
   if(!hit||game.blocked?.({x:game.player.x,y:hit.y,z:game.player.z},hit.end))return null;
   const s=hit.s;s.started=game.time;
   game.pickups.push({id:game.nextId++,kind:s.loot,...cagePoint(s,.33,-.96),y:s.y,until:Infinity});
   onObstacles?.();
   return hit;
  },
  update(t,onObstacles){let changed=false;for(const s of bays)if(s.started!==null&&!s.released&&t>=s.started+SWING){s.released=true;changed=true;}if(changed)onObstacles?.();},
  angle(s,t){const p=s.started===null?0:Math.min(1,Math.max(0,(t-s.started)/SWING));return Math.PI*.5*(1-(1-p)**3);},
  reset(){pending=null;for(const s of bays){s.started=null;s.released=false;}},
  clearPending(){pending=null;}
 };
}

function grilleMap(T){
 const n=64,b=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,solid=Math.min(x,n-x,y,n-y)<4;const v=solid?(x<2||y<2?164:112):0;
  b.set([v,v+2,v+6,solid?255:0],i);
 }
 const t=new T.DataTexture(b,n,n);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,6);
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
export function attachStaseCages280(T,root,mats,state,{light,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / réserves grillagées';root.add(group);
 const map=grilleMap(T);
 const mat={acier:mats.steel.clone(),joint:mats.dark.clone(),opal:new T.MeshStandardMaterial({color:0xb2dfe5,emissive:0x9adddf,emissiveIntensity:.72,roughness:.55}),
  grille:new T.MeshStandardMaterial({map,alphaTest:.49,side:T.DoubleSide,roughness:.83,metalness:.43,color:0xbbc5c6,emissive:0xa2b4c1,emissiveMap:map,emissiveIntensity:.32})};
 for(const [m,c] of [[mat.acier,0xa9bbc6],[mat.joint,0x697987]]){m.color.setHex(c);m.emissive.setHex(c);m.emissiveMap=m.map;m.emissiveIntensity=.33;m.normalScale?.set(.18,.18);}
 mat.battant=mat.acier;mat.grillePorte=mat.grille;
 const gate=[],lamp=[],beams=[],objects=[],shared=new Set(),fixed=new T.Matrix4(),owned=new Set();
 const pivots=state.bays.map(s=>{const f=new T.Group(),p=cagePoint(s,-.99,GATE_Z);f.position.set(p.x,s.y,p.z);f.rotation.y=s.facing<0?Math.PI:0;group.add(f);
  const shade=cagePoint(s,0,2.43),a=light?.(shade.x,s.y+2.99,shade.z,0xacd8e6,19,6);if(a)beams.push(a);
  const m=new T.MeshStandardMaterial({color:0xe9a961,emissive:0xe69953,emissiveIntensity:.92,roughness:.60});owned.add(m);
  const o=new T.Mesh(new T.BoxGeometry(.111,.073,.018),m);o.position.set(1.86,1.59,.119);o.name='État du verrou';f.add(o);shared.add(o.geometry);lamp.push(m);return f;
 });
 let mode='native',tris=0,bytes=0,disposed=false,fallback=[];
 function mount(g,k){
  shared.add(g);
  if(k==='battant'||k==='grillePorte'){
   g.translate(.99,0,-GATE_Z);
   pivots.forEach(f=>{const o=new T.Mesh(g,mat[k]);o.userData.noWorldShadow=true;o.receiveShadow=true;f.add(o);gate.push(o);objects.push(o);});
  }else{
   const o=new T.InstancedMesh(g,mat[k],state.bays.length);
   for(const [i,s] of state.bays.entries()){fixed.makeRotationY(s.facing<0?Math.PI:0).setPosition(s.x,s.y,s.z);o.setMatrixAt(i,fixed);}
   o.computeBoundingSphere();o.name='Réserves / '+k;o.userData.noWorldShadow=true;o.receiveShadow=true;group.add(o);objects.push(o);
  }
 }
 function flat(w,h,x,y,z,yaw=0){const g=new T.PlaneGeometry(w,h);g.rotateY(yaw);g.translate(x,y,z);return g;}
 function fallbackAdd(g,k){const j=objects.length;mount(g,k);fallback.push({g,meshes:objects.slice(j)});}
 fallbackAdd(flat(4.72,3.22,0,1.62,-2.035),'grille');
 for(const a of [-1,1]){
  fallbackAdd(flat(4.07,3.22,a*2.36,1.62,0,Math.PI/2),'grille');
  fallbackAdd(flat(1.36,3.22,a*1.68,1.62,GATE_Z),'grille');
 }
 const top=flat(4.72,4.07,0,0,0);top.rotateX(-Math.PI/2);top.translate(0,3.243,0);fallbackAdd(top,'grille');
 fallbackAdd(flat(1.98,2.82,0,1.45,GATE_Z),'grillePorte');
 for(const [x,z,w,h,d,y] of [[0,-1.56,1.2,1.25,.84,.64],[-1.78,-1.61,.54,.69,.65,.345],[1.78,-1.61,.54,.69,.65,.345],[0,GATE_Z,4.8,.14,.18,3.24]])fallbackAdd(new T.BoxGeometry(w,h,d).translate(x,y,z),'acier');
 const ready=(async()=>{
  try{
   const res=await fetchImpl(new URL('./assets/m13/refit280/compact.pwm.gz',import.meta.url),{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!res.ok)throw Error('réserves indisponibles');
   const packed=new Uint8Array(await res.arrayBuffer()),raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(disposed||packed.length>16000||model.triangles<=0||model.triangles>700||model.primitives.length!==6||new Set(model.primitives.map(a=>a.material)).size!==6||model.primitives.some(a=>!Object.hasOwn(mat,a.material))){
    model.primitives.forEach(a=>a.geometry.dispose());return false;
   }
   for(const a of model.primitives)mount(a.geometry,a.material);
   for(const {g,meshes} of fallback){
    for(const o of meshes){o.removeFromParent();o.dispose?.();objects.splice(objects.indexOf(o),1);if(gate.includes(o))gate.splice(gate.indexOf(o),1);}
    g.dispose();shared.delete(g);
   }
   fallback=[];mode='blender';tris=model.triangles;bytes=packed.length;return true;
  }catch{return false;}
 })();
 function update(t){for(const [i,s] of state.bays.entries()){
  pivots[i].rotation.y=(s.facing<0?Math.PI:0)+state.angle(s,t);
  const m=lamp[i],hex=s.started===null?0xe69953:0x75dab2;
  if(m.emissive.getHex()!==hex){m.emissive.setHex(hex);m.color.setHex(hex);}
 }}
 return {ready,update,stats:()=>({mode,tris,bytes,bays:state.bays.length,batches:objects.length,opened:state.bays.filter(s=>s.started!==null).length}),dispose(){
  if(disposed)return;disposed=true;for(const l of beams)l.intensity=0;for(const o of objects)o.dispose?.();for(const g of shared)g.dispose();for(const m of new Set([...Object.values(mat),...owned]))m.dispose();map.dispose();group.clear();group.removeFromParent();
 }};
}
