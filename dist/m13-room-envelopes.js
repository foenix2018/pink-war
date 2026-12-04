import {Assembly} from './geo.js';
// Existing HVAC covers are at ±.29w. All profiles stay inboard of those
// covers; the original clearance and room slab remain intact.
export function laboratoryRoofProfile(room,Y){
 const {id,x,z,w,d,h}=room,base=Y+h+.695;
 const profiles={
  bio:[[-.223,0],[-.182,1.43],[-.106,3.8],[.065,4.58],[.174,3.05],[.223,0]],
  archives:[[-.206,0],[-.206,2.1],[-.154,2.84],[.06,2.84],[.126,2.30],[.216,0]],
  stase:[[-.203,0],[-.164,1.55],[-.08,4.42],[0,2.69],[.098,4.96],[.168,2.11],[.203,0]]
 };
 const depth=id==='stase'?.428:.453,shift=id==='archives'?-.51:.18;
 return {profile:profiles[id].map(([a,b])=>[x+a*w,base+b]),z1:z-d*depth+shift,z2:z+d*depth+shift,base,id};
}
export function attachLabEnvelopes(T,root,rooms,Y,mats,{compact=false}={}){
 const group=new T.Group();group.name='M13 / enveloppes du complexe suspendu';root.add(group);
 const model=new Assembly();
 const add=(g,key)=>{model.add(g,mats[key],undefined,false);g.dispose();};
 const faces=[];
 const sheet=(key,polys)=>{
  const p=[],uv=[];
  for(const rows of polys)for(const i of rows.length===3?[0,1,2]:[0,1,2,0,2,3]){
   const v=rows[i];p.push(...v);uv.push((v[0]+v[2])/2,v[1]/1.25);
  }
  if(!p.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,key);
 };
 for(const r of rooms){
  const {id,profile,z1,z2,base}=laboratoryRoofProfile(r,Y),
   top=id==='bio'?'white':id==='archives'?'steel':'dark',body=id==='stase'?'polymer':'steel',surfaces=[],closures=[],strip=[];
  for(let i=0;i<profile.length-1;i++){
   const [[a,A],[b,B]]=profile.slice(i,i+2),front=[[a,base,z2],[b,base,z2],[b,B,z2],[a,A,z2]];
   if(a!==b||A!==B)surfaces.push([[a,A,z1],[a,A,z2],[b,B,z2],[b,B,z1]]);
   if(a!==b){
    if(A===base)front.pop();else if(B===base)front.splice(2,1);
    closures.push(front,front.map(([x,y])=>[x,y,z1]).reverse());
   }
   const low=Math.min(A,B),length=b-a;
   if(length>1&&low-base>1.8){
    for(const s of [-1,1]){
     const z=s>0?z2+.012:z1-.012,L=a+.18,R=b-.18,y=low-.54;
     const plate=[[L,y,z],[R,y,z],[R,y+.205,z+s*.11],[L,y+.205,z+s*.11]];
     strip.push(s>0?plate:plate.reverse());
    }
   }
   if(a!==b&&(!compact||i%2===0)){
    const g=new T.BoxGeometry(.091,.088,z2-z1+.09).translate(a,A+.041,(z1+z2)/2);add(g,'steel');
   }
  }
  sheet(top,surfaces);sheet(body,closures);sheet('blue',strip);
  faces.push({id,bands:surfaces.length});
 }
 model.build(group,{name:group.name});for(const item of model.items)item.geometry.dispose();model.items.length=0;
 return {stats:{faces,batches:group.children.length},dispose(){for(const m of group.children)m.geometry.dispose();group.removeFromParent();}};
}
