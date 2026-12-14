const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const eased=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};

export function sourceCliffRelief({x,z,y,cliff,slope,river,path,cave,built,grain}){
 if(built||path<=3.5||river<=6.5||cave<=6||slope<=.48)return {dy:0,mix:0};
 const apron=eased(cliff-13,cliff-8,z)*(1-eased(cliff-.4,cliff+3,z));
 const influence=apron*eased(.48,.88,slope)*eased(3.5,6.8,path)*eased(6.5,10,river)*eased(6,10,cave);
 if(influence===0)return {dy:0,mix:0};
 // Tilted strata interrupt an otherwise continuous bank, then disappear before any approach.
 const height=y+x*.18+Math.sin(x*.19+2)*.94;
 const seam=eased(.52,.96,Math.sin(height*1.76+grain*1.28)*.5+.5);
 const fluting=Math.sin(x*.76+Math.sin(z*.39)*.58)*.44;
 return {dy:clamp(influence*(seam*.49+(grain-.56)*.32+fluting*.27),-.42,.55),mix:influence*(.22+seam*.61)};
}

// Geometry shading only: the terrain height supplied by the campaign remains the collision authority.
export function shapeSourceStone(T,g,{seed=3,noise}){
 const p=g.attributes.position,colors=new Float32Array(p.count*3);
 const hue=new T.Color(0x85867d),dust=new T.Color(0x9b947e),wet=new T.Color(0x555d5a),c=new T.Color();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=noise(2.7*x+seed,2.4*z+1.9*y);
  const twist=y+x*.22-z*.13;
  const layer=.5+.5*Math.sin(twist*16+1.2*n),split=Math.max(0,Math.abs(.84*x+.41*z)-.66);
  const factor=.89+(n-.42)*.19+layer*.075-split*.43;
  const h=clamp((y*.46+x*.075-z*.052)*(1+.12*n),-.48,.45);
  p.setXYZ(i,x*factor,h,z*factor);
  c.copy(hue).lerp(dust,clamp(n*.58+layer*.23)).lerp(wet,(1-eased(-.21,.36,h))*.42);
  c.multiplyScalar(.84+.19*n+.16*layer);
  colors[3*i]=c.r;colors[3*i+1]=c.g;colors[3*i+2]=c.b;
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingSphere();return g;
}

// The mesh keeps the authored water level and lateral extent. Cross-sections encode true terrain clearance.
export function sourceWaterRibbon(T,points,{halfWidth,heightAt,groundAt,lanes=9}){
 const pos=[],uv=[],depth=[],idx=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
  const tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1,nx=-tz/l,nz=tx/l,y=heightAt(p.z),w=halfWidth(p.z);
  for(let j=0;j<lanes;j++){
   const k=j/(lanes-1),off=(2*k-1)*w,x=p.x+nx*off,z=p.z+nz*off;
   pos.push(x,y,z);uv.push(k,p.s/7);depth.push(clamp(y-groundAt(x,z),-.85,4));
   if(i&&j){const q=i*lanes+j;idx.push(q-lanes-1,q-lanes,q-1,q-lanes,q,q-1);}
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('waterBedDepth',new T.Float32BufferAttribute(depth,1));
 g.setIndex(idx);g.computeVertexNormals();return g;
}
