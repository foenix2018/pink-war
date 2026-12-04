import {Assembly,limb} from './geo.js';

// The medical and repair spaces are podiums beneath much taller occupied
// towers. Their street elevations, not a roof hidden inside those towers,
// need their own silhouette. The axes below are the existing opening edges.
export function m03ServiceEnvelopePlans(){
 return [
  {id:'annexe',wall:-11.45,side:1,opening:[24,33.5],anchors:[23.52,33.98],projection:3.64,finish:'paint',
   skin:[[22.98,7.34],[24.20,7.96],[26.04,8.67],[28.75,8.90],[31.50,8.56],[33.38,7.89],[34.52,7.34]]},
  {id:'atelier',wall:17.9,side:-1,opening:[22,31],anchors:[21.57,31.43],projection:3.12,finish:'roof',
   skin:[[21.1,5.04],[24.66,6.75],[25.16,5.34],[28.30,6.77],[28.85,5.36],[31.9,6.48]]}
 ];
}

export function m03EnvelopeFaces(p){
 const faces=[],put=(finish,normal,...points)=>faces.push({finish,normal,points});
 const delta=p.id==='annexe'?-.51:.16,t=.20;
 const pt=([z,y],out=0,under=0)=>[p.wall+p.side*out,y+(out>1?delta:0)-under,z];
 for(let i=1;i<p.skin.length;i++){
  const a=p.skin[i-1],b=p.skin[i],m=p.id==='atelier'&&i%2===0?'dark':p.finish;
  put(m,[0,1,0],pt(a),pt(a,p.projection),pt(b,p.projection),pt(b));
  put(m,[0,-1,0],pt(a,0,t),pt(b,0,t),pt(b,p.projection,t),pt(a,p.projection,t));
  put('dark',[p.side,0,0],pt(a,p.projection),pt(a,p.projection,t),pt(b,p.projection,t),pt(b,p.projection));
 }
 for(const [a,dir] of [[p.skin[0],-1],[p.skin.at(-1),1]]){
  put('dark',[0,0,dir],pt(a),pt(a,0,t),pt(a,p.projection,t),pt(a,p.projection));
 }
 return faces;
}

export function buildM03ServiceEnvelopes(T,parent,{M,low=false}){
 const group=new T.Group();group.name='M03 / dispensaire et atelier / façades';parent.add(group);
 const assembly=new Assembly(),families=new Map();let panels=0;
 const bar=(m,a,b,r)=>{const g=limb(a,b,r,r,4);assembly.add(g,m,null,!low);g.dispose();};
 for(const p of m03ServiceEnvelopePlans()){
  for(const {finish,normal,points} of m03EnvelopeFaces(p)){
   if(!families.has(finish))families.set(finish,{p:[],uv:[]});
   const data=families.get(finish);
   for(let i=1;i<points.length-1;i++){
    let q=[points[0],points[i],points[i+1]];
    const [a,b,c]=q,u=b.map((v,j)=>v-a[j]),v=c.map((v,j)=>v-a[j]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    if(n.reduce((z,x,j)=>z+x*normal[j],0)<0)q=q.reverse();
    for(const [x,y,z] of q){data.p.push(x,y,z);data.uv.push((Math.abs(normal[0])>.5?z:x)*.40,(normal[1]?z:y)*.40);}
    panels++;
   }
  }
  for(const [i,z] of p.anchors.entries()){
   const [q,r]=i===0?p.skin.slice(0,2):p.skin.slice(-2);
   const y=q[1]+(r[1]-q[1])*(z-q[0])/(r[0]-q[0])- .22;
   const a=[p.wall+p.side*.04,y-1.10,z],b=[p.wall+p.side*(p.projection-.58),y+(p.id==='annexe'?-.51:.16),z];
   bar(M.dark,a,[a[0],y+.09,z],.085);
   bar(M.galva,a,b,.08);
   bar(M.galva,[a[0],y-.02,z],b,.06);
  }
 }
 for(const [k,{p,uv}] of families){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  const mat=k==='roof'?M.container[0]:M[k];
  assembly.add(g,mat,null,!low);g.dispose();
 }
 assembly.build(group,{name:group.name});
 for(const item of assembly.items)item.geometry.dispose();
 assembly.items.length=0;
 const triangles=group.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0);
 return {buildings:2,triangles,panels,batches:group.children.length};
}
