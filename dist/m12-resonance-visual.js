import {createCompanionModel} from './companion-model.js';

export const RESONANCE_HOME=Object.freeze({x:5,y:16,z:-44});
const pi=Math.PI,tau=2*pi;
const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
// The two effects have different rhythms and silhouettes. None of these
// presentation values alters the combat ward or amplification rules.
export function resonanceVisualState({age=0,mode='off',reduced=false}={}){
 const a=Math.max(0,age),on=mode==='sync'||mode==='assault';
 const drive=mode==='assault'?1:smooth(1.05,3.8,a);
 const calm=mode==='memory',power=on?drive:0;
 const rose=mode==='assault'?1:on?smooth(.38,2.4,a):0,blue=mode==='assault'?1:on?smooth(1.88,4.7,a):0;
 return {visible:on||calm,power,rose,blue,domeRadius:.20+5.80*rose,
  turn:reduced||calm?.28:a*.78,pulse:reduced||calm?.54:.54+.30*Math.sin(a*2.7),
  spread:calm?.92:(1.78-.80*drive),height:2.34+.09*drive,
  memory:calm?1-smooth(6.7,9.3,a):0};
}
function membrane(T,steps=36,rows=12){
 const xyz=[],rgb=[],uv=[],idx=[];
 for(let j=0;j<=rows;j++){
  const v=j/rows,b=v*Math.PI*.5,brightness=.48+Math.sin(b)*.36;
  for(let i=0;i<=steps;i++){
   const u=i/steps,a=u*tau,r=Math.sin(b);
   xyz.push(Math.cos(a)*r,Math.cos(b)*.81,Math.sin(a)*r);
   // Muted apex; bright tension zone around shoulder-height only.
   const band=brightness*(.73+.27*Math.sin(a*5+b*7)**2)*smooth(.03,.20,v)*(1-.91*smooth(.84,1,v));
   rgb.push(.94*band,.37*band,.59*band);
   uv.push(u,v);
   if(i&&j){const q=j*(steps+1)+i,k=q-steps-1;idx.push(q,k,q-1,k,k-1,q-1);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function seamRibbon(T,low=false){
 const xyz=[],idx=[],rows=low?20:34,lanes=8;
 for(let lane=0;lane<lanes;lane++){
  for(let j=0;j<=rows;j++){
   const q=j/rows,b=.20+q*1.35;
   for(const side of [-1,1]){
    const a=lane*tau/lanes+.25*Math.sin(q*2.7)+side*.008*Math.sin(pi*q);
    xyz.push(Math.sin(b)*Math.cos(a),.812*Math.cos(b),Math.sin(b)*Math.sin(a));
   }
   if(j){const k=(lane*(rows+1)+j)*2;idx.push(k-2,k-1,k,k-1,k+1,k);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function createResonanceVisual(T,parent,{low=false}={}){
 const root=new T.Group();root.name='N12 / Première Résonance';parent.add(root);
 const models=[true,false].map(flag=>{
  const g=new T.Group();g.name=flag?'GAB-1 / ancrage protecteur':'CAR-14 / phase optique';root.add(g);return {g,actor:createCompanionModel(T,g,flag)};
 });
 const source=new T.Group();source.name='GAB-1 / membrane de protection';root.add(source);
 const transparency={transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,toneMapped:false};
 const mat=new T.MeshBasicMaterial({...transparency,opacity:.10,vertexColors:true,blending:T.AdditiveBlending});
 const seamMat=new T.MeshBasicMaterial({...transparency,color:0xff7bb7,opacity:.30,blending:T.AdditiveBlending});
 const skin=new T.Mesh(membrane(T,low?28:40,low?8:14),mat);source.add(skin);
 const ribs=new T.Mesh(seamRibbon(T,low),seamMat);source.add(ribs);
 skin.renderOrder=3;ribs.renderOrder=4;
 const shardGeom=new T.OctahedronGeometry(1,0),blue=new T.MeshBasicMaterial({...transparency,color:0x68cfff,opacity:.62,blending:T.AdditiveBlending});
 const wave=new T.InstancedMesh(shardGeom,blue,low?36:62);wave.name='CAR-14 / grains de phase';wave.frustumCulled=false;wave.renderOrder=4;root.add(wave);
 const amber=new T.PointLight(0xff709e,0,9,2);root.add(amber);
 const cyan=new T.PointLight(0x5daaff,0,7,2);root.add(cyan);
 const temp=new T.Object3D();let last=null;
 function update(dt,description={}){
  const {center=RESONANCE_HOME,reduced=false,age=0}=description;
  const s=resonanceVisualState(description);last=s;root.visible=s.visible;if(!s.visible)return;
  root.position.set(center.x,center.y,center.z);
  source.visible=s.rose>.002;source.scale.setScalar(s.domeRadius);ribs.rotation.y=s.turn*.14;
  mat.opacity=.092*s.rose;seamMat.opacity=(.20+s.pulse*.15)*s.rose;
  for(const [i,o] of models.entries()){
   const k=i===0?-1:1;
   o.g.position.set(k*s.spread,s.height+Math.sin(s.turn*2+k)*.10,(i===0?-.44:.43)+Math.sin(s.turn+k)*.20);
   o.g.lookAt(center.x-k*.66,center.y+s.height,center.z-.45);o.g.scale.setScalar(1.30);
   o.actor.update(description.mode==='memory'?0:dt,{pulse:(i===0?s.rose:s.blue)*s.pulse});
  }
  wave.visible=s.blue>.005;blue.opacity=s.blue*(.52+s.pulse*.22);
  if(wave.visible){
   for(let i=0;i<wave.count;i++){
    const u=i/wave.count,a=u*tau*2.7-(reduced?0:age*1.65),r=.54+2.35*u;
    temp.position.set(models[1].g.position.x+Math.cos(a)*r,2.35-u*.42+Math.sin(a*1.7)*.34,models[1].g.position.z+Math.sin(a)*r);
    temp.scale.set(.025+.028*u,.044+.045*u,.014+.017*u);
    temp.rotation.set(-a*.4,u*4,a);temp.updateMatrix();wave.setMatrixAt(i,temp.matrix);
   }
   wave.instanceMatrix.needsUpdate=true;
  }
  amber.position.copy(models[0].g.position);amber.intensity=25*s.rose;
  cyan.position.copy(models[1].g.position);cyan.intensity=18*s.blue;
 }
 update(0);
 return{update,stats:()=>last,dispose(){root.removeFromParent();for(const m of models)m.actor.dispose();for(const g of [skin.geometry,ribs.geometry,shardGeom])g.dispose();for(const m of [mat,seamMat,blue])m.dispose();wave.dispose();}};
}
