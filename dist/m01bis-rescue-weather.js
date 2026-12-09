// Street-only materials and rainfall. One small atlas pair, no reflected scene render.
export function makeRescueWeather(T,scene,{low=false}={}){
 const group=new T.Group();group.name='Quartier 04 / pluie et chaussée';group.visible=false;scene.add(group);
 let state=915;
 const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const W=512,H=192,L=53.8,D=15,ox=13.1,oz=-49.3;
 const u=x=>(x-ox)*W/L,v=z=>(z-oz)*H/D;
 function canvas(){const b=document.createElement('canvas');b.width=W;b.height=H;return b;}
 function approx(x,z,w,d,seed){
   const t=[];for(let i=0;i<19;i++){const a=i/19*Math.PI*2,f=.70+.30*random();
    t.push([u(x+Math.cos(a)*w*f),v(z+Math.sin(a+seed*.02)*d*f)]);
   }return t;
 }
 function fill(g,p){g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();}
 const wet=canvas(),wg=wet.getContext('2d'),glow=canvas(),lg=glow.getContext('2d');
 for(let i=0;i<108;i++){
   const x=17+random()*46,z=-46.51+9.42*random(),w=.39+1.78*random(),d=.07+.46*random();
   const a=.12+.34*random(),tone=i%4===0?'107,115,126':'46,58,68';
   const g=wg.createLinearGradient(0,v(z-d),0,v(z+d));
   g.addColorStop(0,'rgba('+tone+',0)');g.addColorStop(.38,'rgba('+tone+','+a+')');
   g.addColorStop(.69,'rgba('+tone+','+a+')');g.addColorStop(1,'rgba('+tone+',0)');
   wg.fillStyle=g;fill(wg,approx(x,z,w,d,i));wg.fill();
 }
 // The cracks run from slab joints and gutters rather than repeating over the whole street.
 for(const [x,z] of [[19.2,-37.4],[24.8,-46.58],[30.9,-41.6],[40.75,-37.0],[53,-46.4],[62.6,-40.3]]){
  for(let j=0;j<3;j++){
   const sign=j%2?1:-1;let xx=x,zz=z;
   wg.beginPath();wg.moveTo(u(xx),v(zz));
   for(let k=0;k<8;k++){xx+=(random()-.45)*.7;zz+=sign*(random()*.19+.08);wg.lineTo(u(xx),v(zz));}
   wg.strokeStyle='rgba(8,13,16,.62)';wg.lineWidth=j?1.12:.64;wg.stroke();
  }
 }
 for(const [x,z,rgb,w,d,power] of [
  [22.1,-38.7,'255,189,111',2.45,.78,.62],[38.1,-38.8,'255,183,113',2.05,.72,.47],
  [53.8,-39,'236,171,94',2.18,.74,.44],[29.6,-43.05,'238,104,165',4.05,.77,.62],
  [32.4,-45.0,'204,140,183',1.72,.44,.47],[48.5,-44.3,'163,194,228',1.35,.49,.43],
  [19.9,-44.69,'195,163,144',1.30,.53,.42],[54.1,-42.9,'169,170,213',1.21,.56,.47],
 ]){
   for(let i=0;i<150;i++){
     const a=random()*2-1,b=random()*2-1;
     const xx=u(x+w*a),yy=v(z+d*b),span=(1+random()*12)*(1-.70*Math.abs(b));
     const s=(1-Math.abs(a))*(1-Math.abs(b))*power*(.35+.65*random());
     const g=lg.createLinearGradient(xx-span,yy,xx+span,yy);
     g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(.52,'rgba('+rgb+','+s+')');g.addColorStop(1,'rgba('+rgb+',0)');
     lg.fillStyle=g;lg.fillRect(xx-span,yy,span*2,.68+random()*1.25);
   }
 }
 const geo=new T.PlaneGeometry(L,D);
 function plane(b,y,mat){const map=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace;map.anisotropy=low?2:4;
  const mesh=new T.Mesh(geo,new mat({map,transparent:true,opacity:.87,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
  mesh.rotation.x=-Math.PI*.5;mesh.position.set(40,y,-41.8);group.add(mesh);return mesh;}
 const asphaltFilm=plane(wet,.017,T.MeshStandardMaterial);
 asphaltFilm.material.roughness=.29;asphaltFilm.material.metalness=.19;
 const sheen=plane(glow,.021,T.MeshBasicMaterial);sheen.material.blending=T.AdditiveBlending;sheen.material.opacity=.82;
 const n=low?164:280,drop=new Float32Array(n*6),records=[];
 for(let i=0;i<n;i++)records.push([random(),random(),random()*10.8,5.6+random()*4]);
 const geoRain=new T.BufferGeometry();const rainPos=new T.BufferAttribute(drop,3).setUsage(T.DynamicDrawUsage);
 geoRain.setAttribute('position',rainPos);
 const rain=new T.LineSegments(geoRain,new T.LineBasicMaterial({color:0xbac8db,transparent:true,opacity:low?.24:.28,depthWrite:false}));
 rain.frustumCulled=false;group.add(rain);
 function step(x,z,seconds){
  for(let i=0;i<n;i++){
   const [f,g,h,s]=records[i],px=Math.min(64.6,Math.max(14.1,x-10+20*f)),pz=Math.min(-34.8,Math.max(-48.7,z-7+14*g));
   const y=((h-seconds*s)%10.8+10.8)%10.8,k=i*6;
   drop[k]=px+y*.049;drop[k+1]=y;drop[k+2]=pz;drop[k+3]=drop[k]+.011;drop[k+4]=y+.22;drop[k+5]=pz+.033;
  }
  rainPos.needsUpdate=true;
 }
 return {group,step};
}
