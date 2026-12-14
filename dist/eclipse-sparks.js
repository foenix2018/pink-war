import {createEclipseGlow} from './eclipse-glow.js';
// Short stylized arcs on the fictional phase blade; one shared path and no new lights.
export function createEclipseSparks(T,initialColor=0xff87d8){
 const root=new T.Group();root.name='ÉCLIPSE / décharges continues';
 const glow=createEclipseGlow(T,initialColor);root.add(glow.root);
 const paths=3,segments=7,positions=new Float32Array(paths*segments*6);
 const geometry=new T.BufferGeometry(),attribute=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',attribute);
 const outer=new T.LineBasicMaterial({color:initialColor,transparent:true,opacity:.74,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const core=new T.LineBasicMaterial({color:0xffeafa,transparent:true,opacity:.49,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 for(const m of [outer,core]){const l=new T.LineSegments(geometry,m);l.frustumCulled=false;root.add(l);}
 let last=-1;
 function update(t,amount=1,color){
  glow.update(t,amount,color);root.visible=amount>.055;if(!root.visible)return;
  root.scale.set(.55+.45*amount,amount,.55+.45*amount);if(color)outer.color.set(color);
  const tick=Math.floor(Math.max(0,t)*23);
  if(tick===last)return;last=tick;
  let seed=(11701+tick*262139)>>>0,i=0;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let n=0;n<paths;n++){
   const height=.05+n*.064+rand()*.028,angle=rand()*Math.PI*2;
   let x=Math.cos(angle)*.014,y=height,z=Math.sin(angle)*.012;
   for(let j=1;j<=segments;j++){
    const u=j/segments,d=.016+Math.sin(u*Math.PI)*(.039+rand()*.029);
    const a=angle+(rand()-.5)*1.44;
    const nx=Math.cos(a)*d,ny=height+u*.077+(rand()-.5)*.021,nz=Math.sin(a)*d;
    positions[i++]=x;positions[i++]=y;positions[i++]=z;positions[i++]=nx;positions[i++]=ny;positions[i++]=nz;
    x=nx;y=ny;z=nz;
   }
  }
  attribute.needsUpdate=true;
 }
 root.visible=false;
 return {root,update,dispose(){root.removeFromParent();glow.dispose();geometry.dispose();outer.dispose();core.dispose();}};
}
