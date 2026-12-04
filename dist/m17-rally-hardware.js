import {Assembly,limb,matrix} from './geo.js';

// Physical scenery anchored to the existing public-address portico. These
// models do not add sound sources, control logic or gameplay obstacles.
export function rallyHardwarePlan(feature){
 const {x,y,z}=feature;
 return {
  horns:[-1,1].map(side=>({
   side,mast:[x+side*2.6,y+3.48,z],throat:[x+side*2.13,y+3.416,z+.41],
   speaker:[x+side*2.13,y+3.47,z+.46],yaw:side*.165
  })),
  lamps:[-1.86,-.93,0,.93,1.86].map(u=>({x:x+u,y:y+4.24,z:z+1.96,attachmentY:y+4.324}))
 };
}

function hornShell(T,sections){
 const p=[],uv=[],faces=[];
 for(const [z,x,y,c] of sections){
  const ring=[[-x+c,y],[x-c,y],[x,y-c],[x,-y+c],[x-c,-y],[-x+c,-y],[-x,-y+c],[-x,y-c]];
  for(const [a,b] of ring){p.push(a,b,z);uv.push(a/(x*2)+.5,b/(y*2)+.5);}
 }
 for(let r=1;r<sections.length;r++)for(let i=0;i<8;i++){
  const j=(r-1)*8+i,k=(r-1)*8+(i+1)%8;
  faces.push(j,k+8,k,j,j+8,k+8);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(faces);const out=g.toNonIndexed();g.dispose();out.computeVertexNormals();
 return out;
}

export function createRallyHardware(T,parent,mats,feature,{compact=false}={}){
 const group=new T.Group();group.name='AEGIS / diffusion publique et éclairage du portique';parent.add(group);
 const brackets=new Assembly(),plan=rallyHardwarePlan(feature),list=[];
 const metal=new T.MeshStandardMaterial({color:0x82919a,metalness:.41,roughness:.48,emissive:0x243241,emissiveIntensity:.35});
 const inner=new T.MeshStandardMaterial({color:0x2d3f48,metalness:.22,roughness:.79});
 const lens=new T.MeshBasicMaterial({color:0xd9ac7e,toneMapped:false});
 const add=(g,m,p=null,rot=[0,0,0])=>{brackets.add(g,m,p?matrix(p,rot):null,false);g.dispose();};
 const box=(s,p,m,rot)=>add(new T.BoxGeometry(...s),m,p,rot);
 const rod=(a,b,r,m)=>add(limb(a,b,r,r,compact?6:9),m);
 for(const {side,mast,throat,speaker,yaw} of plan.horns){
  const [x,y,z]=speaker,c=Math.cos(yaw),s=Math.sin(yaw);
  const local=(u,v,w)=>[x+u*c+w*s,y+v,z+w*c-u*s];
  const rot=[0,yaw,0];
  const from=[...mast],upper=[mast[0],mast[1]+.208,mast[2]+.025];
  rod(from,throat,.073,metal);
  rod(upper,local(0,.141,-.07),.051,mats.steel);
  box([.24,.34,.18],local(0,0,-.179),inner,rot);
  add(hornShell(T,[[-.209,.151,.117,.037],[-.105,.178,.134,.044],
    [.09,.276,.179,.062],[.286,.352,.222,.081],[.325,.359,.231,.082]]),metal,speaker,rot);
  add(hornShell(T,[[.325,.359,.231,.082],[.326,.322,.194,.073],[.289,.309,.181,.064],[.128,.175,.094,.035]]),inner,speaker,rot);
  box([.292,.173,.027],local(0,0,.129),inner,rot);
  box([.640,.387,.022],local(0,-.011,.303),inner,rot);
  for(let i=0;i<(compact?4:6);i++){
   const v=-.125+i*(compact?.085:.050);
   box([.512,.017,.024],local(0,v,.327),metal,rot);
  }
  for(const v of [-1,1])box([.082,.041,.046],local(side*.23,v*.147,.356),mats.steel,rot);
  rod([mast[0]+side*.12,feature.y+.55,mast[2]-.16],[mast[0]+side*.12,feature.y+3.89,mast[2]-.16],.028,inner);
  for(const h of [1.32,2.48,3.54])box([.077,.095,.081],[mast[0]+side*.12,feature.y+h,mast[2]-.16],metal);
  box([.36,.137,.36],[mast[0],feature.y+.47,mast[2]],inner);
 }
 for(const p of plan.lamps){
  box([.235,.11,.185],[p.x,p.attachmentY,p.z],mats.steel);
  box([.350,.114,.248],[p.x,p.y,p.z+.033],inner);
  box([.245,.020,.169],[p.x,p.y-.061,p.z+.036],lens);
  for(const q of [-1,1])box([.041,.124,.258],[p.x+q*.163,p.y,p.z+.033],metal);
 }
 const {x,y,z}=feature;
 rod([x-2.29,y+4.354,z+1.77],[x+2.29,y+4.354,z+1.77],.032,inner);
 for(const m of brackets.build(group)){m.receiveShadow=true;list.push(m);}
 return {stats:()=>({horns:plan.horns.length,lamps:plan.lamps.length,
  triangles:list.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)}),
  dispose(){for(const m of list)m.geometry.dispose();for(const m of [metal,inner,lens])m.dispose();group.removeFromParent();}
 };
}
