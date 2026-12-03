// ORDRE is deliberately a data sculpture, not a human head. The face is
// cut from luminous sections with visible separation between contours.
export function createOrdreProjection(T,{low=false}={}){
 const root=new T.Group();root.name='ORDRE / visage de contrôle';
 const rows=low?38:54,cols=low?36:50;
 const clay=new T.Color(0x641d2f),bright=new T.Color(0xff6572),edge=new T.Color(0xff8f89),color=new T.Color();
 const cPos=[],cCol=[],cIndex=[],vertexBase=[];
 const gaussian=(x,y,x0,y0,a,b)=>Math.exp(-((x-x0)**2/(a*a)+(y-y0)**2/(b*b)));
 const shape=(u,v)=>{
  const w=1.89*Math.pow(Math.max(.0,1-v*v),.34)*(v<-.28?1+(v+.28)*.43:1);
  const x=u*w,y=v*2.15;
  const cheek=gaussian(x,y,.95,-.23,.42,.48)+gaussian(x,y,-.95,-.23,.42,.48);
  const sockets=gaussian(x,y,.63,.40,.45,.22)+gaussian(x,y,-.63,.40,.45,.22);
  const ridge=gaussian(x,y,.64,.76,.44,.17)+gaussian(x,y,-.64,.76,.44,.17);
  const nose=.63*gaussian(x,y,0,.03,.26,.60)+.31*gaussian(x,y,0,-.28,.32,.20);
  const lipY=-.69+.065*x*x, mouth=gaussian(x,y,0,lipY,.72,.10);
  const volume=.32+.60*Math.max(0,1-u*u)+.18*cheek-.17*sockets+.20*ridge+nose-.11*mouth;
  const light=Math.max(.07,Math.min(1,.38+.13*cheek+.40*ridge+.27*gaussian(x,y,0,-.07,.38,.43)-.47*sockets-.38*mouth));
  return{x,y,z:volume,light,lipY};
 };
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=2*i/cols-1,v=2*j/rows-1,s=shape(u,v);
  const wave=Math.cos(j*.88+u*.36)**2,grid=(Math.abs(u)>.77)?.07:0;
  color.copy(clay).lerp(bright,s.light*(.67+.29*wave)).lerp(edge,grid);
  cPos.push(s.x,s.y,s.z);cCol.push(color.r,color.g,color.b);
  const lipWeight=Math.exp(-((s.x/.71)**2+((s.y-s.lipY+.072)/.26)**2))*(s.y<s.lipY?.21:-.06);
  vertexBase.push({y:s.y,z:s.z,w:lipWeight});
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  // Sparse unlit seams are physical breaks between projected sections.
  if((j+3)%9===0&&Math.abs(i-cols*.5)>3)continue;
  const a=j*(cols+1)+i,b=a+1,c=a+cols+1;cIndex.push(a,b,c,b,c+1,c);
 }
 const meshGeo=new T.BufferGeometry();
 meshGeo.setAttribute('position',new T.Float32BufferAttribute(cPos,3));
 meshGeo.setAttribute('color',new T.Float32BufferAttribute(cCol,3));meshGeo.setIndex(cIndex);
 meshGeo.computeBoundingSphere();meshGeo.boundingSphere.radius+=.35;
 const opticMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.88,side:T.DoubleSide,toneMapped:false,depthWrite:false,forceSinglePass:true});
 const face=new T.Mesh(meshGeo,opticMat);face.name='ORDRE / trame volumétrique';face.renderOrder=3;root.add(face);
 const eyes=new T.MeshBasicMaterial({color:0xffc7ba,transparent:true,opacity:.88,toneMapped:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 const ripples=new T.MeshBasicMaterial({color:0xf68b8a,transparent:true,opacity:.28,toneMapped:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 const owned=[meshGeo];
 for(const q of [-1,1]){
  const coords=[],idx=[];
  for(let i=0;i<=20;i++){
   const k=i/20,u=q*(.15+.46*k),v=.177+.042*Math.sin(k*Math.PI)-.022*k;
   const band=.016*Math.sin(k*Math.PI)+.003;
   for(const w of [-1,1]){
    const s=shape(u,v+w*band);coords.push(s.x,s.y,s.z+.055);
   }
   if(i){const a=i*2;idx.push(a-2,a-1,a,a-1,a+1,a);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(idx);owned.push(geo);
  const o=new T.Mesh(geo,eyes);o.renderOrder=4;root.add(o);
 }
 // Outer light guide sections are ribbon facets without a physical hitbox.
 const rPos=[],rIdx=[];
 for(const q of [-1,1])for(let s=0;s<4;s++){
  const center=.27+s*.66;
  for(let i=0;i<=17;i++){
   const f=i/17,theta=(-.94+f*1.72),a=2.05+s*.12;
   const x=q*Math.cos(theta)*a+q*.17,y=Math.sin(theta)*(2.38+s*.08),z=-.23+.07*s;
   const r=.038*(.47+Math.sin(f*Math.PI));
   const offset=.19*Math.sin(f*3.1+center);
   const v=rPos.length/3;
   rPos.push(x,y+offset-r,z,x+q*.04,y+offset+r,z+.03);
   if(i)rIdx.push(v-2,v-1,v,v-1,v+1,v);
  }
 }
 const ribbons=new T.BufferGeometry();ribbons.setAttribute('position',new T.Float32BufferAttribute(rPos,3));ribbons.setIndex(rIdx);owned.push(ribbons);
 const guide=new T.Mesh(ribbons,ripples);guide.name='ORDRE / segments de projection';guide.renderOrder=2;root.add(guide);
 let sleep=false,previous=-1,last={speaker:false,phase:'veille'};
 function phase(off){sleep=!!off;}
 function update(t,cue={},{near=true,reduced=false}={}){
  const pulse=reduced?0:Math.sin(t*1.83)*.026;
  const level=sleep?.20:(cue.level??.64),open=near&&!sleep?(cue.lip??0):0;
  opticMat.opacity=sleep?.24:.82*level+.15+pulse*level;
  eyes.opacity=sleep?.13:Math.min(1,.47+.50*level+(cue.speaking?.10:0));
  ripples.opacity=sleep?.06:(.14+level*.24)*(cue.reply?.85:1);
  guide.scale.set(1+.013*pulse,1+.019*pulse,1);
  if(Math.abs(open-previous)>.015){
   const p=meshGeo.attributes.position;
   for(let i=0;i<vertexBase.length;i++){
    const a=vertexBase[i];
    p.setY(i,a.y-a.w*open);p.setZ(i,a.z+Math.abs(a.w)*open*.11);
   }
   p.needsUpdate=true;previous=open;
  }
  last={speaker:!!cue.speaking,phase:sleep?'affaibli':cue.reply?'écoute':cue.speaking?'parole':'veille',open:previous,facets:meshGeo.index.count/3};
 }
 update(0);
 return{root,phase,update,stats:()=>last,dispose(){for(const g of owned)g.dispose();for(const m of [opticMat,eyes,ripples])m.dispose();root.removeFromParent();}};
}
