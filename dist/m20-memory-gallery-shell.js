import {mountMemoryGalleryGlazing} from './m20-memory-gallery-glazing.js?v=memoires-vitrages-1';
import {loadMemoryGallery} from './m20-memory-gallery-blender.js?v=blender-memoires-galerie-1';
// Covered connector after the PINK chamber. The beams are overhead, feet
// outside the existing playable slab. Narrative rooms and stage logic stay put.
export function planM20MemoryGallery(bridges){
 const link=bridges.find(b=>b.id==='link-3');
 if(!link)return null;
 const half=link.d/2,y=link.height,stations=[-17.5,-10.50,-3.50,3.50,10.50,17.50].map(x=>link.x+x);
 const outline=[[-half-.37,-.91],[-half-.37,3.21],[-half+.16,4.0],[-half+1.50,5.02],[-half+2.60,5.28],[half-2.60,5.28],[half-1.50,5.02],[half-.16,4.0],[half+.37,3.21],[half+.37,-.91]];
 const inside=[[-half-.13,-.91],[-half-.13,3.20],[-half+.46,3.87],[-half+1.70,4.54],[-half+2.77,4.75],[half-2.77,4.75],[half-1.70,4.54],[half-.46,3.87],[half+.13,3.20],[half+.13,-.91]];
 return {link,half,y,stations,outline,inside};
}
export function attachM20MemoryGallery(T,root,bridges,mats,{loader,supports,posts}={}){
 const p=planM20MemoryGallery(bridges);
 if(!p)return {stats:{portals:0,triangles:0},dispose(){}};
 const buckets=new Map(),parts=[],owned=[];
 const tri=(k,...a)=>{if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(...a.flat());};
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d);};
 const at=(x,[z,y])=>[x,p.y+y,p.link.z+z];
 for(const x of p.stations){
  const A=x-.27,B=x+.27;
  for(let j=1;j<p.outline.length;j++){
   const k=j-1,o=p.outline,q=p.inside,k0=at(A,o[k]),k1=at(A,o[j]),u0=at(A,q[k]),u1=at(A,q[j]);
   const K0=at(B,o[k]),K1=at(B,o[j]),U0=at(B,q[k]),U1=at(B,q[j]);
   quad('face',k0,k1,u1,u0);quad('face',K0,U0,U1,K1);
   quad('edge',k0,K0,K1,k1);quad('under',u0,u1,U1,U0);
   if(j===3||j===7){
    const a=at(A-.017,q[k].map((v,i)=>.70*v+.30*o[k][i])),b=at(A-.017,q[j].map((v,i)=>.70*v+.30*o[j][i]));
    quad('pink',a,b,[b[0],b[1]+.078,b[2]],[a[0],a[1]+.078,a[2]]);
    quad('pink',[B+.017,a[1],a[2]],[B+.017,a[1]+.078,a[2]],[B+.017,b[1]+.078,b[2]],[B+.017,b[1],b[2]]);
   }
  }
  for(const s of [-1,1]){
   const x0=x-.54,x1=x+.54,z0=p.half-.16,z1=p.half+.65;
   const lo=p.y-.66,hi=p.y-.20,ZZ=z=>p.link.z+s*z;
   const a=[x0,lo,ZZ(z0)],b=[x1,lo,ZZ(z0)],c=[x1,lo,ZZ(z1)],d=[x0,lo,ZZ(z1)],up=a=>[a[0],hi,a[2]];
   quad('edge',a,b,up(b),up(a));quad('edge',b,c,up(c),up(b));quad('edge',c,d,up(d),up(c));quad('edge',d,a,up(a),up(d));
  }
 }
 for(let i=1;i<p.stations.length;i++){
  const x0=p.stations[i-1]+.275,x1=p.stations[i]-.275;
  for(const j of [2,3,4,5,6]){
   const a=p.outline[j],b=p.outline[j+1];
   const lip=([z,y])=>[z,y-.085];
   quad('roof',at(x0,a),at(x1,a),at(x1,b),at(x0,b));quad('under',at(x0,lip(a)),at(x0,lip(b)),at(x1,lip(b)),at(x1,lip(a)));
  }
 }
 const material=(color,emissive,emissiveIntensity)=>{const m=new T.MeshStandardMaterial({color,roughness:.72,metalness:.20,emissive,emissiveIntensity,side:T.DoubleSide});owned.push(m);return m;};
 const M={face:material(0x5c636e,0x523040,.22),edge:material(0x818b95,0x423b4b,.19),under:material(0x424757,0x3e283d,.24),roof:material(0x454954,0x191528,.11),pink:mats.pink};
 for(const [key,a] of buckets){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(a.flatMap((v,i)=>i%3===0?[(a[i]+a[i+2])*.34,a[i+1]*.43]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,M[key]);
  o.name='M20 / galerie des mémoires / '+key;o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);parts.push(o);
 }
 const glazing=mountMemoryGalleryGlazing(T,root,p.link);
 const kit=loadMemoryGallery(root,p,parts,loader,supports,posts);
 const stats={portals:p.stations.length,triangles:[...buckets.values()].reduce((s,a)=>s+a.length/9,0),batches:parts.length,panes:glazing.count,get blender(){return !!kit?.loaded();}};
 return {stats,ready:kit?.ready,dispose(){kit?.dispose();glazing.dispose();for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
