import {DATA} from './m09-layout.js';
const specs=[
 {id:'pavilion',turn:.36,reach:20.9,w:7.7,d:4.29,drop:5.25,color:0x9ecc9e},
 {id:'research',turn:.53,reach:23.7,w:8.1,d:4.5,drop:5.95,color:0xc2dfa4},
];
const shape=[[-.98,-.40],[-.65,-1],[.37,-.98],[.91,-.69],[1,.25],[.64,.86],[-.28,1],[-.84,.77]];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function m09PropagationBays(platforms=DATA.plan.platforms){
 return specs.flatMap(s=>{
  const p=platforms.find(p=>p.id===s.id);if(!p)return [];
  const c=Math.cos(s.turn),t=Math.sin(s.turn),x=p.x+s.reach*c,z=p.z+s.reach*t;
  const rings=[
   [-2.25,.67,.59,-.60],[-3.72,1,.95,0],[-4.12,1.03,1.04,.12],[-s.drop-1.42,.87,.82,.59],[-s.drop-2.20,.66,.58,.68]
  ].map(([h,W,D,u])=>shape.map(([a,b])=>[x+(a*s.w/2*W+u)*c-b*s.d/2*D*t,p.y+h,z+(a*s.w/2*W+u)*t+b*s.d/2*D*c]));
  return [{...s,p,rings,x,z,c,t}];
 });
}
export function attachM09PropagationBays(T,root,{low}={}){
 const models=[],owned=[],counts={bays:0,panes:0,planters:0,triangles:0};
 for(const p of m09PropagationBays()){
  const m=(color,extra={})=>{const x=new T.MeshStandardMaterial({color,roughness:.65,metalness:.15,...extra});owned.push(x);return x;};
  const M={
   steel:m(0x5d706b,{metalness:.43}),rim:m(0x879a8a),roof:m(0x59645f),glass:m(p.color,{roughness:.19,transparent:true,opacity:.27,depthWrite:false,forceSinglePass:true,side:T.DoubleSide}),
   light:m(0xa6c87d,{emissive:0xabe86c,emissiveIntensity:.71}),pink:m(0xb64580,{emissive:0xdc508c,emissiveIntensity:.60}),
   leaves:m(0x52814d,{side:T.DoubleSide,roughness:.83,metalness:.03,emissive:0x294a13,emissiveIntensity:.34})
  };
  const b=new Map(),add=(k,...a)=>{if(!b.has(k))b.set(k,[]);b.get(k).push(...a.flat());};
  const quad=(k,a,b,c,d)=>{add(k,a,b,c);add(k,a,c,d);};
  const R=p.rings;
  for(let i=1;i<R.length;i++)for(let j=0;j<shape.length;j++){
   const k=(j+1)%shape.length,a=R[i-1][j],b=R[i-1][k],c=R[i][k],d=R[i][j];
   if(i!==3||j===0||j===1){quad(i===1?'roof':i===2?'rim':'steel',a,b,c,d);continue;}
   const mid=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v);
   const length=Math.hypot(a[0]-b[0],a[2]-b[2]),dx=(b[2]-a[2])/length,dz=-(b[0]-a[0])/length;
   const at=(u,v,offset=0)=>{const a=mid(u,v);return[a[0]+dx*offset,a[1],a[2]+dz*offset];};
   const cells=length>3.1?2:1;
   for(let f=0;f<cells;f++){
    const L=f/cells,U=(f+1)/cells,l=L+.055/cells,r=U-.055/cells;
    quad('steel',at(L,0),at(U,0),at(U,.13),at(L,.13));
    quad('steel',at(L,.87),at(U,.87),at(U,1),at(L,1));
    quad('rim',at(L,.13),at(l,.13),at(l,.87),at(L,.87));
    quad('rim',at(r,.13),at(U,.13),at(U,.87),at(r,.87));
    quad('glass',at(l,.13,-.11),at(r,.13,-.11),at(r,.87,-.11),at(l,.87,-.11));
    quad('light',at(l,.14,-.38),at(r,.14,-.38),at(r,.17,-.38),at(l,.17,-.38));
    const s=(L+U)/2;
    quad('steel',at(l,.70,-.47),at(r,.70,-.47),at(r,.83,-.47),at(l,.83,-.47));
    for(let n=0;n<(low?3:5);n++){
     const x=s+(n-(low?1:2))*.075/cells;
     const leaf=(w,v,o)=>at(x+w/cells,v,o);
     add('leaves',leaf(-.02,.72,-.44),leaf(-.096,.53-n*.035,-.56),leaf(.025,.61,-.39));
     add('leaves',leaf(.00,.72,-.45),leaf(.10,.51-n*.048,-.55),leaf(-.027,.61,-.38));
    }
    counts.planters++;counts.panes++;
   }
  }
  for(const [i,mode] of [[0,'roof'],[4,'steel']]){
   const r=R[i];for(let j=1;j<r.length-1;j++){if(i===0)add(mode,r[0],r[j+1],r[j]);else add(mode,r[0],r[j],r[j+1]);}
  }
  for(const [key,a] of b){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(a.flatMap((v,i)=>i%3===0?[(a[i]+a[i+2])*.34,a[i+1]*.43]:[]),2));
   g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,M[key]);
   o.name='M09 / serre suspendue sous '+p.p.id+' / '+key;o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);models.push(o);counts.triangles+=a.length/9;
  }
  counts.bays++;
 }
 return {stats:counts,dispose(){for(const o of models){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
