import * as T from './vendor/three.webgpu.min.js';

// One tiny, shared pixel atlas; each equipped model has private UVs.
// The display reads the chamber count, not the reserve or a predicted reload.
const patterns=[
 '01110/11011/11011/11011/11011/11011/01110',
 '00110/01110/00110/00110/00110/00110/01111',
 '01110/11011/00011/00110/01100/11000/11111',
 '11110/00011/00011/01110/00011/00011/11110',
 '00011/00111/01111/11011/11111/00011/00011',
 '11111/11000/11000/11110/00011/11011/01110',
 '01110/11000/11000/11110/11011/11011/01110',
 '11111/00011/00110/00110/01100/01100/01100',
 '01110/11011/11011/01110/11011/11011/01110',
 '01110/11011/11011/01111/00011/00011/01110'
];
const cell=7,rows=9,width=cell*patterns.length;
let material;
function lightMaterial(){
 if(material)return material;
 const pixels=new Uint8Array(width*rows*4);
 for(let d=0;d<patterns.length;d++)for(let y=0;y<7;y++)for(let x=0;x<5;x++){
  const i=((7-y)*width+d*cell+x+1)*4;
  pixels[i]=220;pixels[i+1]=248;pixels[i+2]=255;pixels[i+3]=patterns[d][y*6+x]==='1'?255:0;
 }
 const map=new T.DataTexture(pixels,width,rows);
 map.magFilter=map.minFilter=T.NearestFilter;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
 material=new T.MeshBasicMaterial({map,toneMapped:false,alphaTest:.5});
 return material;
}
export function attachNovaAmmo(skin,{panels=null}={}){
 const vertices=[],faces=[];
 const layout=panels||[-1,1].map(side=>({center:[side*.088,.058,-.122],width:.060,height:.030}));
 for(const panel of layout)for(let i=0;i<2;i++){
  const [x,y,z]=panel.center,side=Math.sign(x)||1,w=panel.width,h=panel.height;
  const mid=z+side*(i===0?w*.25:-w*.25),left=mid+side*w*.21,right=mid-side*w*.21;
  const index=vertices.length/3;
  vertices.push(x,y-h/2,left,x,y-h/2,right,x,y+h/2,right,x,y+h/2,left);
  faces.push(index,index+1,index+2,index,index+2,index+3);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 const uv=new T.BufferAttribute(new Float32Array(32),2).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('uv',uv);geometry.setIndex(faces);geometry.boundingSphere=null;
 const mesh=new T.Mesh(geometry,lightMaterial());mesh.name='NOVA / compteur de charge';
 skin.add(mesh);
 let count=-1;
 function setAmmo(ammo){
  const next=Number.isFinite(ammo)?Math.min(99,Math.max(0,Math.floor(ammo))):0;
  if(count===next)return false;
  count=next;mesh.userData.ammo=next;
  for(let i=0;i<4;i++){
   const d=i%2===0?Math.floor(next/10):next%10,u=(d*cell+.1)/width,v=((d+1)*cell-.1)/width;
   uv.setXY(i*4,u,0);uv.setXY(i*4+1,v,0);uv.setXY(i*4+2,v,1);uv.setXY(i*4+3,u,1);
  }
  uv.needsUpdate=true;
  return true;
 }
 setAmmo(0);
 return {mesh,setAmmo,dispose(){mesh.removeFromParent();geometry.dispose();}};
}
