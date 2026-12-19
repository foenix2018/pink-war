const mix=(a,b,t)=>a+(b-a)*t;
const step=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const hash=(k)=>{const v=Math.sin(k*457.13+0.243)*14721.729;return v-Math.floor(v);};

export function westBankSente(z){
 const t=(z+29)/32;
 return -33.2-2.24*Math.sin(t*Math.PI)+.63*Math.sin(t*Math.PI*2.7+.61)-.45*Math.exp(-((z+14.2)**2)/7);
}
export function westBankMask(x,z){
 if(x<-44||x>-27||z<-29||z>3)return 0;
 return step(-29,-25.5,z)*(1-step(-.8,3,z))*(1-step(2.4,6.1,Math.abs(x-westBankSente(z))));
}
export function westBankTone(x,z){
 const reach=westBankMask(x,z);
 const m=Math.sin(x*.72+z*1.11)*Math.cos(x*.94-z*.21);
 return {reach,moisture:reach*step(-.32,.68,m),sedge:reach*step(.21,.72,-m)};
}

function geometry(T,p,co,uv,ix,colorSize=3){
 const geo=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['color',co,colorSize],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
 geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
}
export function makeWestBankTrack(T,surface,{low=false}={}){
 const positions=[], colors=[],uv=[],ix=[];
 const rows=low?38:54,columns=7, fractions=[-1,-.77,-.46,0,.49,.79,1];
 for(let i=0;i<rows;i++){
  const z=-28.3+i/(rows-1)*29.2,center=westBankSente(z);
  const a=step(-28.5,-25.2,z)*(1-step(-3.3,1.3,z));
  const width=(1.03+.16*Math.sin(z*.68)+.12*Math.sin(z*.29)+.082*Math.cos(z*2.6))*(.15+.85*a);
  for(let j=0;j<columns;j++){
   const k=fractions[j],x=center+k*width+.048*Math.sin(z*1.94+j*.73)*a;
   const floor=surface(x,z+.038*Math.sin(i*2.17+j*.94)*a);
   const shoulder=step(.51,1,Math.abs(k));
   const dz=z+.038*Math.sin(i*2.17+j*.94)*a;
   const tilt=.022*(1-k*k)+.005;
   positions.push(x,floor+tilt,dz);
   uv.push(x/200+.5,.5-dz/200);
   const rut=.058*Math.exp(-((Math.abs(k)-.45)**2)*130);
   const dust=.239+.043*Math.sin(z*1.51+i*.75)+.023*hash(i*15+j*9)-rut;
   const worn=mix(.135,dust*.76,.38+a*.49);
   const patch=.72+.18*Math.sin(z*1.11+k*5)+.095*hash(i*41+j);
   colors.push(worn*.91,worn*.83,worn*.66,a*(1-shoulder)*Math.max(0,patch)*.78);
   if(i&&j){const q=i*columns+j;ix.push(q-columns-1,q-1,q-columns,q-columns,q-1,q);}
  }
 }
 return geometry(T,positions,colors,uv,ix,4);
}

function fittings(T,surface,water,{low}){
 const p=[],co=[],uv=[],ix=[], features=[];
 const rgb=new T.Color(),col=new T.Color();
 function push(x,y,z,c,shade=1){rgb.setHex(c).multiplyScalar(shade);p.push(x,y,z);co.push(rgb.r,rgb.g,rgb.b);uv.push(x/200+.5,.5-z/200);}
 function stone(x,z,size,k){
  const y=surface(x,z),s=p.length/3, a=hash(k+2)*6.283;
  const rings=6;
  for(let r=0;r<2;r++)for(let j=0;j<rings;j++){
   const q=a+6.283*j/rings, rad=size*(.81+.27*hash(k+7*j))*(r?.68:1);
   push(x+Math.cos(q)*rad,y+(r?size*(.35+.25*hash(k+j+27)):-size*.29),z+Math.sin(q)*rad*.73,0x657366,.71+.34*hash(k+j+r*3));
  }
  push(x-size*.17,y+size*.50,z+size*.14,0x717668,.84+.1*hash(k+4));
  for(let j=0;j<rings;j++){const a=s+j,b=s+(j+1)%rings;ix.push(a,a+rings,b,b,a+rings,b+rings,a+rings,s+12,b+rings);}
 }
 function sedge(x,z,k){
  const y=surface(x,z)-.009,c=hash(k+9)>.5?0x52603f:0x62623c;
  const count=low?5:7;
  for(let j=0;j<count;j++){
   const a=j*2.39+k,s=p.length/3,off=.025+.092*hash(k+9*j),cos=Math.cos(a),sin=Math.sin(a);
   const px=x+cos*off,pz=z+sin*off,len=.115+.16*hash(k+j*7),w=.012+.010*hash(k*22+j);
   push(px-sin*w,y,pz+cos*w,c,.57);push(px+sin*w,y,pz-cos*w,c,.63);
   push(px+cos*len*.42,y+len,pz+sin*len*.42,c,.95+.2*hash(k+j));
   ix.push(s,s+1,s+2);
  }
 }
 for(let i=0;i<(low?30:42);i++){
  const z=-27.4+i/(low?29:41)*26.1+.36*(hash(i+1)-.5),side=i%3===0?-1:1;
  const x=westBankSente(z)+side*(1.17+.31*hash(i*3+9));
  if(z<-12&&z>-16.8&&Math.abs(x+35.24)<1.17)continue;
  const y=surface(x,z);
  if(y<water(x,z)+.23)continue;
  const first=ix.length;
  stone(x,z,.075+.115*hash(i*5+1),i+13);
  features.push({first,count:ix.length-first});
 }
 for(let i=0;i<(low?26:44);i++){
  const z=-26.4+24.1*hash(114+i*3),x=westBankSente(z)+(i%4===0?-1:1)*(1.55+2.35*hash(i*3+17));
  if(z<-11.5&&z>-16.2&&Math.abs(x+35.24)<1.35)continue;
  if(surface(x,z)<water(x,z)+.26)continue;
  const first=ix.length;
  sedge(x,z,i+88);sedge(x+.12,z+.08,i+133);
  features.push({first,count:ix.length-first});
 }
 return {geo:geometry(T,p,co,uv,ix),features};
}
export function attachWestBankSente(T,scene,surface,water,trailMaterial,{low=false}={}){
 const finish=trailMaterial.clone();
 finish.transparent=true;finish.depthWrite=false;finish.polygonOffset=true;finish.polygonOffsetFactor=-1;
 const track=new T.Mesh(makeWestBankTrack(T,surface,{low}),finish);
 // Share the scan after the terrain loads it. Opacity fades the path into the surface, not a second pavement.
 track.onBeforeRender=()=>{
  if(finish.map!==trailMaterial.map||finish.normalMap!==trailMaterial.normalMap){
   finish.map=trailMaterial.map;finish.normalMap=trailMaterial.normalMap;finish.needsUpdate=true;
  }
 };
 track.name='Rive ouest · sente des vestiges';track.receiveShadow=true;scene.add(track);
 const staticProps=fittings(T,surface,water,{low}),propMaterial=new T.MeshStandardMaterial({name:'Rive ouest · minéral et carex',vertexColors:true,side:T.DoubleSide,roughness:.91});
 const mesh=new T.Mesh(staticProps.geo,propMaterial);mesh.name='Rive ouest · éclats et carex';mesh.receiveShadow=true;scene.add(mesh);
 return {track,mesh,stats:{total:staticProps.features.length,groups:1,features:staticProps.features,triangles:(mesh.geometry.index.count+track.geometry.index.count)/3}};
}
