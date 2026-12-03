const stages=[
 [-1,9.92,12,-32],
 [1,10.05,-5,-42],
 [-1,10.12,-31,5],
 [1,10.40,-24,8],
 [-1,10.31,-13,-54],
 [1,9.98,-60,-22]
];
const names=['M12_NEVE','M12_SANA','M12_MILO'];
export function createVesperLife(T,root,{compact=false,medical=null}={}){
 const group=new T.Group();group.name='Vesper / trajets piétons';root.add(group);
 let disposed=false,performers=[],geometries=new Set(),materials=new Set();
 let family=[];
 const ready=import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL('./assets/m12-resonance/civils-aegis.glb',import.meta.url).href)).then(g=>{
  g.scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);materials.add(o.material);}});
  if(disposed){clear();return;}
  const routes=compact?5:stages.length;
  if(medical){
   for(const [i,n] of ['M12_SANA','M12_MILO'].entries()){
    const o=g.scene.getObjectByName(n)?.clone(true);if(!o)continue;
    o.name=i===0?'Mère / silhouette':'Père / silhouette';medical.add(o);
    family.push({o,left:o.getObjectByName(n+'_ElbowL'),chest:o.getObjectByName(n+'_Chest')});
   }
  }
  for(let i=0;i<routes;i++){
   const name=names[i%names.length],source=g.scene.getObjectByName(name),actor=source?.clone(true);if(!actor)continue;
   group.add(actor);
   const bone=Object.fromEntries(['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR'].map(id=>[id,actor.getObjectByName(name+'_'+id)]));
   if(Object.values(bone).some(x=>!x))continue;
   performers.push({actor,bone,body:bone.Pelvis.position.y,route:stages[i]});
  }
 }).catch(()=>{});
 function clear(){for(const g of geometries)g.dispose();for(const m of materials)m.dispose();geometries.clear();materials.clear();}
 function update(index,seconds,f,reduced){
  for(const [i,a] of family.entries()){
   const side=i===0?-1:1,lean=f.signal*.20;
   a.o.position.set(side*3.59,.01,-9.41+(i===0?0:.32));
   a.o.rotation.y=-side*1.35;
   if(a.left)a.left.rotation.x=-.14-lean*3.2;
   if(a.chest)a.chest.rotation.x=.07+lean;
  }
  group.visible=index<4;
  if(!group.visible)return;
  for(const [i,p] of performers.entries()){
   const [side,lane,from,to]=p.route,sign=Math.sign(to-from),distance=Math.abs(to-from);
   const speed=(i%2?.73:1.04)*(1+f.worldCut*.40),shift=(index*3.1+(reduced?0:seconds))*speed;
   const move=shift%distance,turn=f.worldCut*(i%2?-1:1)*.52;
   p.actor.position.set(side*(lane+turn*.42),.012,from+move*sign);
   p.actor.rotation.y=(sign<0?Math.PI:0)+turn;
   const k=move*6.2+i*.4,bob=reduced?0:Math.abs(Math.sin(k*2))*.018;
   const b=p.bone;b.Pelvis.position.y=p.body+bob;b.Chest.rotation.x=.055+f.worldCut*.11;b.Head.rotation.y=.15*Math.sin(index+turn+i);
   for(const [z,s] of [[-1,'L'],[1,'R']]){
    const swing=reduced?0:Math.sin(k)*z;
    b['Thigh'+s].rotation.x=-.30*swing;
    b['Knee'+s].rotation.x=.20*Math.max(0,swing);
    b['Upper'+s].rotation.x=.19*swing-.06;
    b['Elbow'+s].rotation.x=-.16-.09*Math.abs(swing);
    b['Foot'+s].rotation.x=-.10*swing;
   }
  }
 }
 return{ready,update,stats:()=>performers.length,dispose(){disposed=true;group.removeFromParent();for(const p of family)p.o.removeFromParent();clear();}};
}
