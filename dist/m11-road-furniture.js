// One common collision envelope, distinct parts by neighbourhood. All profiles
// fit in the authored 2.60 × 0.80 × 1.10 m envelope of the street equipment.
const FAMILIES={
 helix:{body:'yardConcrete',head:'edge',foot:'dark',reflect:'white',
  ribs:[[.04,1.28,.39,.14],[.17,1.30,.40,.16],[.73,1.29,.374,.15],[.94,1.20,.35,.17]]},
 civic:{body:'yardConcrete',head:'concrete',foot:'dark',reflect:'line',
  ribs:[[.03,1.28,.39,.13],[.12,1.30,.40,.14],[.29,1.30,.40,.14],[.77,1.14,.258,.19],[.93,1.10,.248,.18]]},
 control:{body:'paint',head:'dark',foot:'edge',reflect:'white',
  ribs:[[.04,1.24,.39,.22],[.17,1.30,.40,.20],[.34,1.29,.376,.19],[.94,1.24,.37,.22]]},
 dam:{body:'edge',head:'steel',foot:'dark',reflect:'line',
  ribs:[[.02,1.27,.39,.16],[.13,1.30,.40,.18],[.58,1.29,.373,.20],[.88,1.29,.39,.20],[.96,1.20,.35,.20]]},
 aegis:{body:'paint',head:'steel',foot:'dark',reflect:'paintRed',
  ribs:[[.04,1.22,.39,.18],[.19,1.30,.40,.18],[.64,1.29,.372,.18],[.83,1.29,.39,.18],[.95,1.20,.35,.17]]},
};
export function roadFurnitureFamily(y){
 return y<5?'helix':y<10?'civic':y<20?'control':y<30?'dam':'aegis';
}
const cap=(family,wall)=>[
 [wall[0]+.004,wall[1],wall[2],wall[3]],
 [1.035,wall[1]-.017,wall[2]-.012,wall[3]],
 [1.10,wall[1]-(family==='civic'?.058:.104),wall[2]-.059,wall[3]-.030]
];
const ring=([y,x,z,c])=>[
 [-x+c,y,z],[x-c,y,z],[x,y,z-c],[x,y,-z+c],
 [x-c,y,-z],[-x+c,y,-z],[-x,y,-z+c],[-x,y,z-c]
];
export function roadFurnitureGeometry(T,rows,{top=true}={}){
 const positions=rows.flatMap(ring).flat(),idx=[];
 for(let a=0;a<rows.length-1;a++)for(let i=0;i<8;i++){
  const p=a*8+i,q=a*8+(i+1)%8;
  idx.push(p,q,q+8,p,q+8,p+8);
 }
 if(top){const t=(rows.length-1)*8;for(let i=1;i<7;i++)idx.push(t,t+i,t+i+1);}
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setIndex(idx);const out=g.toNonIndexed();g.dispose();out.computeVertexNormals();
 // Construction batches re-project these UVs metrically on scanned materials.
 const v=[];for(let i=0;i<out.attributes.position.count;i++)v.push(out.attributes.position.getX(i),out.attributes.position.getY(i));
 out.setAttribute('uv',new T.Float32BufferAttribute(v,2));
 return out;
}

export function buildM11RoadFurniture(T,kit,sites,{low=false}={}){
 const families={},meshTriangles=[],set=(mat,rows,p,top)=>{const g=roadFurnitureGeometry(T,rows,{top});meshTriangles.push(g.attributes.position.count/3);kit.add(g,mat,p);};
 for(const [x,z,y] of sites){
  const family=roadFurnitureFamily(y),f=FAMILIES[family],end=f.ribs.at(-1),at=[x,y,z];
  families[family]=(families[family]||0)+1;
  kit.sector('Mobilier de voirie / '+family);
  for(const s of [-1,1])kit.box([x+s*.91,y+.034,z],[.34,.068,.70],f.foot);
  set(f.body,f.ribs,at,false);
  set(f.head,cap(family,end),at,true);
  // Narrow moulded seam avoids a coplanar edge at the joint with the lid.
  const lining=[[end[0]-.028,end[1]+.006,end[2]+.006,end[3]],
                [end[0]+.005,end[1]+.006,end[2]+.006,end[3]]];
  set(f.foot,lining,at,false);
  if(family==='dam'||family==='aegis'){
   // Two service faces rather than pretending all barriers face one way.
   for(const front of [-1,1]){
    kit.box([x,y+.56,z+front*.385],[1.56,.36,.028],f.foot);
    for(const s of [-1,1]){
     kit.box([x+s*.469,y+.56,z+front*.398],[.30,.077,.004],'white');
     kit.box([x+s*.99,y+.78,z+front*.389],[.22,.114,.019],f.foot);
     kit.box([x+s*.99,y+.78,z+front*.398],[.14,.063,.004],f.reflect);
    }
    kit.box([x,y+.68,z+front*.398],[.72,.035,.004],f.head);
   }
  }else if(family==='civic'){
   // The front and back are inclined cast surfaces. The inlaid chevrons
   // follow the slope, not a floating band across a square plinth.
   for(const front of [-1,1])for(const side of [-1,1]){
    const reflect=y0=>.40-.142*(y0-.29)/.48+.003;
    const a=side*.51,b=a+side*.11,c=a+side*.29;
    const pts=[[a,.48],[b,.48],[c,.66],[a+side*.18,.66]].map(([u,w])=>[x+u,y+w,z+front*reflect(w)]);
    if(front*side<0)pts.reverse();
    kit.quad(...pts,f.reflect);
   }
  }else{
   const face=family==='helix'?.375:.374,yy=family==='helix'?.68:.70;
   for(const s of [-1,1])for(const end of [-1,1]){
    kit.box([x+end*.96,y+yy,z+s*(face+.008)],[.25,.134,.02],f.foot);
    kit.box([x+end*.96,y+yy+.003,z+s*(face+.019)],[.172,.061,.010],f.reflect);
   }
  }
  if(!low&&family==='aegis'){
   for(const side of [-1,1])kit.box([x+side*.91,y+.972,z-.15],[.19,.034,.075],'gold');
  }
 }
 return {families,count:sites.length,profileTriangles:meshTriangles.reduce((a,b)=>a+b,0)};
}
