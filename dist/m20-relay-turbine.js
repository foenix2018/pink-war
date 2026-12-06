const modelURL=new URL('./assets/m20-relay/turbine-relais.glb?v=pbr-metal-1',import.meta.url);

export function mountRelayTurbine(T,parent,{x,y,z},{metalAtlas}={}){
 const root=new T.Group();root.name='M20 / turbine de secours';root.position.set(x,y,z);parent.add(root);
 const fallback=new T.Group();root.add(fallback);
 const metal=new T.MeshStandardMaterial({color:0x426b76,metalness:.65,roughness:.48});
 const main=new T.Mesh(new T.CylinderGeometry(.97,.82,3.8,16),metal);
 main.rotation.z=Math.PI/2;main.position.y=1.47;fallback.add(main);
 const bed=new T.Mesh(new T.BoxGeometry(4.5,.32,2.1),metal);bed.position.y=.23;fallback.add(bed);
 let loaded=false,disposed=false;
 function free(node){node.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material))m.dispose();}});}
 const ready=import('./vendor/s19-gltf-loader.js')
  .then(({GLTFLoader})=>new GLTFLoader().loadAsync(modelURL.href))
  .then(async ({scene})=>{
   await metalAtlas?.apply(scene);
   if(disposed){free(scene);return;}
   scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=false;}});
   fallback.removeFromParent();free(fallback);root.add(scene);loaded=true;
  }).catch(()=>{});
 return {ready,get loaded(){return loaded;},dispose(){disposed=true;root.removeFromParent();free(root);}};
}
