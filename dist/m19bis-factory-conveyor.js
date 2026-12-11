import {fetchPinkBinary} from './pink-binary-payload.js';

const url=new URL('./assets/m19bis/conveyor-drive.glb.gz',import.meta.url);
export const CONVEYOR_DRIVE_BYTES=44364;
export const INFEED_DRIVES=Object.freeze([145.1,155.65]);
export const INFEED_POSTS=Object.freeze([143.45,148.72,153.99,159.26]);
export const INFEED_END=159.43;

export function mountConveyorDrives(T,parent,z,y,fallback){
 let loaded=0;
 const ready=Promise.all([
  fetchPinkBinary(url,{expectedBytes:CONVEYOR_DRIVE_BYTES,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70}),
  import('./vendor/s19-gltf-loader.js')
 ]).then(async([bytes,{GLTFLoader}])=>{
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
  scene.updateMatrixWorld(true);
  const parts=[];scene.traverse(o=>{if(o.isMesh)parts.push(o);});
  if(parts.length!==2||parts.some(o=>!o.name.startsWith('ConveyorDrivePart')))return;
  const sites=[-1,1].flatMap(side=>INFEED_DRIVES.map(x=>({x,z:z+side*8.01})));
  for(const o of parts){
   const mesh=new T.InstancedMesh(o.geometry,o.material,sites.length);
   for(const [i,p] of sites.entries()){
    const t=new T.Matrix4().makeTranslation(p.x,y+.22,p.z);
    mesh.setMatrixAt(i,t.multiply(o.matrixWorld));
   }
   mesh.name='09 / motoréducteurs du convoyeur';mesh.computeBoundingSphere();parent.add(mesh);
  }
  fallback.visible=false;loaded=sites.length;
 }).catch(()=>{});
 return {ready,count:()=>loaded};
}

export function detailFactoryInfeed(z,y,{box,rod}){
 let rollers=0;
 for(const side of [-1,1]){
  const rz=z+side*8.01;
  // Two bearer beams and braced feet, inside the original conveyor volume.
  for(const s of [-1,1]){
   const zz=rz+s*1.14;
   box('serviceSteel',[151.39,y+1.079,zz],[16.08,.27,.15],0,.055);
   box('iron',[151.39,y+.829,zz],[16.08,.13,.09],0,0);
   for(const x of INFEED_POSTS){
    box('serviceSteel',[x,y+.089,zz],[.48,.15,.29],0,.04);
    box('serviceSteel',[x,y+.53,zz],[.17,.92,.17],0,.034);
    rod('iron',[x,y+.19,zz],[x+Math.min(.94,INFEED_END-x),y+.91,zz],.043);
    for(const k of [-1,1])rod('iron',[x+k*.15,y+.151,zz],[x+k*.15,y+.208,zz],.034);
   }
  }
  for(const x of INFEED_POSTS)box('iron',[x,y+.845,rz],[.14,.16,2.38],0,.033);
  for(let i=0;i<34;i++){
   const x=143.55+i*.464;
   rod(i%5?'serviceSteel':'steel',[x,y+1.183,rz-1.10],[x,y+1.183,rz+1.10],.083);
   if(i%3===0)for(const d of [-1,1])rod('iron',[x,y+1.183,rz+d*1.052],[x,y+1.183,rz+d*1.18],.099);
   rollers++;
  }
  for(const x of INFEED_DRIVES){
   box('iron',[x,y+.146,rz],[1.24,.292,.68],0,.052);
   box('serviceSteel',[x-.62,y+.43,rz],[.23,.54,.35],0,.046);
   rod('dark',[x+.24,y+.501,rz],[x+.43,y+.284,rz+side*.57],.050);
   rod('dark',[x+.43,y+.284,rz+side*.57],[x+.43,y+.266,rz+side*.87],.050);
  }
  rod('iron',[143.5,y+.26,rz+side*.87],[INFEED_END,y+.26,rz+side*.87],.058);
  // Fixed suspension straps span from the runway into the existing ceiling
  // beams at the front rather than dangling at the end of one tube.
  for(const x of [144.7,153.0,158.7]){
   for(const offset of [-1.10,.99]){
    box('serviceSteel',[x,y+11.60,rz+offset],[.47,.33,.41],0,.052);
    rod('serviceSteel',[x,y+11.73,rz+offset],[x,y+20.92,rz+offset],.080);
    box('iron',[x,y+20.98,rz+offset],[.44,.15,.41],0,.032);
   }
   box('serviceSteel',[x,y+20.99,z+side*6.92],[.48,.23,18.05],0,.068);
  }
 }
 return rollers;
}
