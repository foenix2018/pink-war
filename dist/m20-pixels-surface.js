import {strataNoise} from './campaign-massif-sculpt.js?v=cretes-1';
const cap=x=>Math.min(1,Math.max(0,x));
const byte=x=>Math.round(cap(x)*255);
export function postCreditFloorGrade(x,z){
 const a=strataNoise(x,z,3.8,480),b=strataNoise(x+.14*z,z,1.56,382),grain=strataNoise(x,z,.11,490);
 const heel=Math.exp(-((x+(a-.5)*.51)**2)*1.12)*.15;
 const fleck=Math.max(0,grain-.72)*.11,stain=Math.pow(Math.max(0,.42-b),1.2)*.24;
 return {value:.45+.12*a+.10*b+heel+fleck-stain,rough:.91-.28*heel+.08*a};
}
export function attachPixelFloor(T,parent,{x=0,z,w,d,compact=false}){
 const g=new T.PlaneGeometry(w,d,compact?9:17,compact?11:21).rotateX(-Math.PI/2);
 const p=g.attributes.position,data=[];
 for(let i=0;i<p.count;i++){
  const p1=postCreditFloorGrade(x+p.getX(i),z+p.getZ(i)),f=p1.value;
  data.push(f*.91,f*.98,f*1.00);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(data,3));
 const texW=64,rough=new Uint8Array(texW*texW*4);
 for(let iy=0;iy<texW;iy++)for(let ix=0;ix<texW;ix++){
  const p2=postCreditFloorGrade(x+(ix/(texW-1)-.5)*w,z+(.5-iy/(texW-1))*d);
  rough.set([255,byte(p2.rough),255,255],(iy*texW+ix)*4);
 }
 const map=new T.DataTexture(rough,texW,texW,T.RGBAFormat);map.needsUpdate=true;
 map.magFilter=map.minFilter=T.LinearFilter;
 const material=new T.MeshStandardMaterial({name:'Annexe / béton usé au passage',vertexColors:true,
  roughness:1,roughnessMap:map,metalness:.035,color:0x9ca5a5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new T.Mesh(g,material);mesh.name=material.name;mesh.position.set(x,-.003,z);mesh.receiveShadow=true;parent.add(mesh);
 return {dispose(){mesh.removeFromParent();g.dispose();material.dispose();map.dispose();}};
}

export function renderPixelPlantroom(A,V,{box,rail,mat,compact=false}){
 // Earthing plate under the old workstation: no new objects enter the CRT shot.
 const {black,slate,enamel,steel,copper,polish}=mat;
 for(const side of [-1,1]){
  const x=side*2.83;
  box(A,slate,x,.38,-2.61,.62,.40,.19);
  for(const z of [-2.57,-1.98]){
   box(A,black,x,.079,z,.64,.053,.059);
   box(A,steel,x,.112,z,.58,.019,.042);
  }
  rail(A,copper,[[x,.22,-2.50],[x,.138,-2.44],[x-side*.29,.138,-2.44],[x-side*.42,.071,-2.41]],.019);
 }
 // Unequal ventilation zones hang on the corridor's existing top service strip.
 const zs=[6.38,4.14,2.14,-1.42];
 for(const [i,z] of zs.entries()){
  const high=z<0?3.73:3.34,x=z<0?-1.57:(i%2===0?-1.04:1.04);
  box(V,slate,x,high,z,.86,.21,1.09);
  box(V,enamel,x,high-.113,z,.77,.041,.96);
  for(let n=0;n<(compact?7:10);n++)box(V,black,x,high-.134,z-.40+n*(compact?.124:.087),.66,.015,.025);
  for(const a of [-.35,.35])box(V,polish,x+a,high-.14,z+.43,.049,.015,.057);
 }
 return {earthBonds:2,plenumPanels:zs.length};
}
