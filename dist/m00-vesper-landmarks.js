import {VESPER_AVENUE} from './m00-vesper-plan.js';

// From 01-vesper.webp: an inhabited crossing makes the street a two-level
// city, and the distant cylindrical exchange ends its long perspective.
const CROSSINGS=[
 {id:'Vesper Central',x:[-16.2,15.7],z:-67.55,deck:13.05,w:5.15,pier:10.47,shoulder:5.93,lift:7.69},
 {id:'Voie haute du nord',x:[-13.6,17.1],z:-133.0,deck:18.11,w:4.63,pier:10.86,shoulder:6.25,lift:10.18}
];
const TOWER={x:.4,z:-165.3,y:-.18,outer:8.5,
 rings:[[0,8.5],[1.35,8.45],[3.43,6.53],[10.67,6.05],[35.8,5.55],[40.6,5.62],[44.2,6.75],[46.65,7.53],[48.9,7.53],[49.94,8.19],[50.91,7.17],[51.8,6.67]]};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const smooth=(t)=>t*t*(3-2*t);
export function vesperLandmarkPlan(){
 return {crossings:CROSSINGS.map(a=>({...a,x:[...a.x]})),exchange:{...TOWER,rings:TOWER.rings.map(r=>[...r])}};
}

export function buildVesperLandmarks(T,root,M,{compact=false}={}){
 const {crossings,exchange}=vesperLandmarkPlan(), parts=[], meshes=[], counts={crossings:0,exchange:1,panes:0,triangles:0,batches:0};
 let sector=new Map();
 function tri(key,...p){if(!sector.has(key))sector.set(key,[]);sector.get(key).push(...p.flat());}
 function q(key,a,b,c,d){tri(key,a,b,c);tri(key,a,c,d);}
 function flush(title){
  for(const [key,p] of sector){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.34,p[i+1]*.34]:[]),2));
   g.computeVertexNormals();g.computeBoundingSphere();
   const o=new T.Mesh(g,M[key]);o.name=title+' / '+key;o.userData.noWorldShadow=true;root.add(o);meshes.push(o);parts.push(g);counts.triangles+=p.length/9;
  }
  sector=new Map();
 }
 const slab=(a,b,c,d,h,key,underside=key)=>{
  const fall=p=>[p[0],p[1]-h,p[2]],aa=fall(a),bb=fall(b),cc=fall(c),dd=fall(d);
  q(key,a,b,c,d);q(underside,dd,cc,bb,aa);
  q(key,aa,bb,b,a);q(key,bb,cc,c,b);q(key,cc,dd,d,c);q(key,dd,aa,a,d);
 };
 function buildingJoin(x,z){
  return VESPER_AVENUE.buildings.find(o=>Math.abs(x-o.x)<o.w/2&&Math.abs(z-o.z)<o.d/2);
 }
 function crossing(p,i){
  const [l,r]=p.x,z=p.z,y=p.deck,h=p.w/2;
  const start=[l,r].map(x=>buildingJoin(x,z));
  if(start.some(v=>!v))throw Error('Vesper: une passerelle ne rejoint pas sa maçonnerie.');
  // A continuous deep concrete slab, with light stone fascias following
  // a shallower haunch at mid-span. No freestanding deck or hidden box.
  slab([l,y,z+h],[r,y,z+h],[r,y,z-h],[l,y,z-h],.25,'limestone','trim');
  const yy=u=>y-.48-.66*Math.pow(Math.abs(u*2-1),2);
  for(const side of [-1,1]){
   const Z=z+side*(h-.10);
   for(let j=0;j<12;j++){
    const a=j/12,b=(j+1)/12;
    const A=[l+(r-l)*a,yy(a),Z],B=[l+(r-l)*b,yy(b),Z];
    const trim=k=>[k[0],y,k[2]];
    const p0=[A,B,trim(B),trim(A)],p1=side===1?p0:[...p0].reverse();
    q('limestone',...p1);
    const inside=k=>[k[0],k[1],k[2]-side*.23];
    q('trim',...((side===1?[B,A,inside(A),inside(B)]:[A,B,inside(B),inside(A)])));
   }
  }
  // Twin flared pier tops, grown from the pedestrian side of the road.
  // The cantilevers span the traffic; the feet never enter its lanes.
  for(const s of [-1,1]){
   for(const shift of [-.51,.51]){
    const rings=[[.14,s*p.pier, .73,.64],[2,s*p.pier,.65,.60],[p.lift,s*(p.pier-.17),.47,.43],
     [y-4.9,s*(p.pier-.49),.46,.44],[y-2.40,s*p.shoulder,.49,.59],[y-.45,s*(p.shoulder-1.10),.54,.74]]
      .map(([Y,x,w,d])=>{
       const center=z+shift+(Y/(y-.45))*shift*1.72;
       return [[-1,-.48],[-.65,-1],[.62,-1],[1,-.48],[1,.55],[.66,1],[-.63,1],[-1,.52]]
        .map(([u,v])=>[x+u*w,Y,center+v*d]);
      });
    for(let k=1;k<rings.length;k++)for(let j=0;j<8;j++){
     const n=(j+1)%8;q(j===1||j===5?'limestone':'steel',rings[k-1][j],rings[k][j],rings[k][n],rings[k-1][n]);
    }
   }
  }
  // Polygonal canopy and a glazed gallery, with genuine recessed panes.
  for(const side of [-1,1]){
   const n=compact?(i===0?10:8):(i===0?14:12),Z=z+side*(h-.21);
   for(let j=0;j<n;j++){
    const x=l+(r-l)*j/n,X=l+(r-l)*(j+1)/n, dip=(a)=>i===0? .33*Math.cos((a-.5)*Math.PI):.17*Math.sin(a*Math.PI);
    const O=(u,H,v=0)=>[x+(X-x)*u,y+H+dip((j+u)/n),Z+side*v];
    const face=(material,p)=>q(material,...(side===1?p:[...p].reverse()));
    face('trim',[O(0,.15),O(1,.15),O(1,.35),O(0,.35)]);
    face('steel',[O(0,1.90),O(1,1.90),O(1,2.14),O(0,2.14)]);
    face('steel',[O(0,.35),O(.055,.35),O(.055,1.90),O(0,1.90)]);
    face('steel',[O(.945,.35),O(1,.35),O(1,1.90),O(.945,1.90)]);
    face('trim',[O(.055,.35),O(.945,.35),O(.945,.43,-.21),O(.055,.43,-.21)]);
    face((j+i)%5===0?'dusk':j%3===0?'aqua':'warm',[O(.055,.43,-.21),O(.945,.43,-.21),O(.945,1.90,-.21),O(.055,1.90,-.21)]);
    ++counts.panes;
   }
  }
  const cap=([u,H,v])=>[l+(r-l)*u,y+H,z+h*v];
  // Three facets across the canopy, a visible low fold instead of a flat slab.
  const profile=[[-1,2.11],[-.71,2.54],[-.14,2.74],[.63,2.60],[1,2.13]];
  for(let j=1;j<profile.length;j++){
   const [v,H]=profile[j-1],[V,K]=profile[j];q(j===2?'dusk':'steel',cap([0,H,v]),cap([0,K,V]),cap([1,K,V]),cap([1,H,v]));
  }
  flush(p.id+' / viaduc des circulations');counts.crossings++;
 }
 crossings.forEach(crossing);

 const {x,z,y,rings}=exchange,n=compact?24:40,angle=k=>Math.PI*2*k/n;
 const P=([Y,R],a)=>[x+R*Math.sin(a),y+Y,z+R*Math.cos(a)];
 for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
  const A=angle(j),B=angle(j+1),a=P(rings[i-1],A),b=P(rings[i-1],B),c=P(rings[i],B),d=P(rings[i],A);
  if(i===8){
   const f=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v),recess=([xx,h,zz])=>[xx+(x-xx)*.022,h,zz+(z-zz)*.022];
   q('trim',f(0,0),f(.08,0),f(.08,1),f(0,1));q('trim',f(.92,0),f(1,0),f(1,1),f(.92,1));
   q(j%4===0?'dusk':j%3===0?'aqua':'warm',recess(f(.08,.06)),recess(f(.92,.06)),recess(f(.92,.94)),recess(f(.08,.94)));
   ++counts.panes;
  }else q(i===1||i===2||i===3?'limestone':i===10?'aqua':i===4&&j%3===0||i>=11?'steel':i===9||i===7?'trim':'dusk',a,b,c,d);
 }
 const top=rings.at(-1),roof=[x,y+top[0],z];
 for(let k=0;k<n;k++)tri('steel',roof,P(top,angle(k)),P(top,angle(k+1)));
 // Separated antenna shafts on the real roof outline. Split radii give a
 // tapering, stepped lattice silhouette rather than a single mast cylinder.
 for(const [dx,dz,b] of [[-2.55,1.35,6.6],[.26,.15,9.3],[2.25,-2.14,5.7]]){
  const foot=[roof[0]+dx,roof[1]-.02,roof[2]+dz];
  for(let s=0;s<4;s++){
   const a=s*Math.PI/2+.24,B=(s+1)*Math.PI/2+.24;
   const V=(r,h,A)=>[foot[0]+r*Math.sin(A),foot[1]+h,foot[2]+r*Math.cos(A)];
   q('trim',V(.52,0,a),V(.52,0,B),V(.29,b*.60,B),V(.29,b*.60,a));
   q('steel',V(.27,b*.58,a),V(.27,b*.58,B),V(.11,b,B),V(.11,b,a));
   q('warm',V(.12,b-.19,a),V(.12,b-.19,B),V(.112,b,B),V(.112,b,a));
  }
 }
 flush('Vesper / échangeur de la Couronne');counts.batches=meshes.length;
 return {stats:counts,dispose(){for(const o of meshes)o.removeFromParent();for(const g of parts)g.dispose();}};
}
