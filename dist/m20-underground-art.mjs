import {LOWER,UPPER,SHAFT} from './m20-underground.mjs?v=1';
export async function loadPrimeVault(loader,name){
 if(!['lift','vault'].includes(name))throw Error('Élément souterrain inconnu');
 const res=await fetch(new URL('./n20-assets/'+name+'.bin',import.meta.url));
 if(!res.ok||!res.body)throw Error('Impossible de charger '+name+' ('+res.status+')');
 const file=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 return (await loader.parseAsync(file,'')).scene;
}
export function mountPrimeAccess(T,scene){
 const root=new T.Group();root.name='Raccord de service · monte-charge';scene.add(root);
 const plate=new T.MeshStandardMaterial({color:0x303743,roughness:.67,metalness:.62});
 const dark=new T.MeshStandardMaterial({color:0x1b2029,roughness:.81,metalness:.39});
 const edge=new T.MeshStandardMaterial({color:0x765d46,roughness:.54,metalness:.41});
 const led=new T.MeshBasicMaterial({color:0x8bc4e9,toneMapped:false});
 const add=(w,h,d,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o;};
 add(6.7,.31,3.8,145,LOWER-.155,-55.15,plate);
 for(const x of [141.6,148.4])add(.28,4.8,2.4,x,LOWER+2.4,-55.14,dark);
 add(7,.25,2.4,145,LOWER+4.8,-55.14,plate);
 for(const x of [142.05,147.95]){
  add(.12,.06,2.4,x,LOWER+.026,-55.14,edge);
  add(.13,.14,2.1,x,LOWER+4.59,-55.14,led);
 }
 add(5.2,.23,5.75,SHAFT.x,UPPER-.116,-45.42,plate);
 for(const x of [143.23,146.77]){
  add(.10,.024,2.5,x,UPPER+.012,-46.93,edge);
  add(.06,.018,1.30,x,UPPER+.014,-47.54,led);
 }
 for(const [x,z,c,i] of [[145,-55,0xb0deff,80],[137,-67,0x899cff,125],[153,-82,0xc35ca2,140],[145,-88,0x88abc3,150]]){
  const light=new T.PointLight(c,i,23,2);light.position.set(x,LOWER+5.0,z);root.add(light);
 }
 return root;
}
