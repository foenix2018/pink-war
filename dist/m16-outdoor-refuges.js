const IDS=new Set(['s16-arena-0','s16-evac-0']);
export function planOutdoorRefuges(space){
 return space.shelters.filter(p=>IDS.has(p.id)).map(p=>({...p,
  slab:space.walls.find(w=>w.id===p.id+'-ceiling'),
  door:space.doors.find(w=>w.id===p.id+'-door'),warm:p.id==='s16-evac-0',
 }));
}
export function attachOutdoorRefuges(T,space,{mats,box,beam,mesh,light,compact}){
 const geo=[],posts=planOutdoorRefuges(space);
 for(const p of posts){
  const pitch=p.warm?.18:.26,half=p.d/2+.24,eave=p.slab.y+p.slab.h+.071,ridge=eave+Math.tan(pitch)*half,roof=p.warm?'steel':'dark';
  const geom=new T.BoxGeometry(p.w+.49,.122,half/Math.cos(pitch)+.04);geo.push(geom);
  for(const s of [-1,1]){
   const o=mesh(geom,mats[roof],p.x,(eave+ridge)/2,p.z+s*half/2);
   o.rotation.x=s*pitch;
   for(let j=0;j<(compact?5:7);j++){
    const u=p.x+(p.w-.48)*(j/(compact?4:6)-.5);
    beam([u,ridge+.077,p.z],[u,eave+.077,p.z+s*half],.042,p.warm?'dark':'steel');
   }
   box(p.x,eave-.024,p.z+s*half,p.w+.42,.12,.105,'dark');
  }
  for(const s of [-1,1]){
   const x=p.x+s*(p.w/2+.13),g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([0,0,-half,0,0,half,0,ridge-eave,0],3));
   g.setAttribute('uv',new T.Float32BufferAttribute([0,0,3,0,1.5,1],2));
   g.setIndex(s>0?[0,2,1]:[0,1,2]);g.computeVertexNormals();geo.push(g);mesh(g,mats[roof],x,eave,p.z);
  }
  box(p.x,ridge+.031,p.z,p.w+.53,.13,.22,'steel');
  const d=p.door,h=d.y+d.h+.11,axis=d.axis==='x';
  const x=d.x+(axis?0:d.side*.20),z=d.z+(axis?d.side*.20:0);
  box(x,h,z,axis?3.2:.49,.066,axis?.49:3.2,'steel');
  box(x,h-.058,z,axis?1.32:.203,.046,axis?.203:1.32,'dark');
  box(x,h-.090,z,axis?1.10:.138,.029,axis?.138:1.10,'warm');
  light(x,d.y+d.h-.07,z,0xffddb4,11,5.8);
 }
 return {posts:posts.length,dispose(){for(const g of geo)g.dispose();}};
}
