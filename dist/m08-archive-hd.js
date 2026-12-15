// JANUS, archives HELIX. Coordinates are shared by the authored fittings and
// their soft light volumes; no full-screen post-process or second render.
export const ARCHIVE_HD_LAMPS=Object.freeze([-92,-80,-68,-56].flatMap((z,i)=>
 [-84,-68,-52].map((x,j)=>Object.freeze({x,y:7.818,z,beam:(i+j)%3!==1,spread:[1.18,1.28,1.38][(i+j)%3]}))));

export function rackStatusLights(o,index){
 const x=o.x+(index%2===0?1:-1)*o.hx*.77;
 const z=o.z+o.hz+.004;
 return {x,z,y:.54+(index%3)*.10};
}

// Printer-stamped grille and maintenance fasteners on the cabinet end
// panel: one small tiling source, no individual hole meshes.
export function makeArchiveGrille(T){
 const w=128,h=192,data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x),edge=Math.min(x,w-1-x),end=Math.min(y,h-1-y);
  const bay=edge>14&&end>18,slot=bay&&(y%7>2&&y%7<6)&&x%18>2;
  const bolt=(edge-8)**2+(end-10)**2<7;
  const f=slot?22:bolt?118:edge<3?79:bay?64:48;
  const n=((x*29+y*67+x*y*3)%11)-5;
  data[i]=f+n;data[i+1]=f+n+4;data[i+2]=f+n+9;data[i+3]=255;
 }
 const m=new T.DataTexture(data,w,h);
 m.colorSpace=T.SRGBColorSpace;m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter;m.needsUpdate=true;
 return m;
}

export function renderArchiveHD(T,M,racks,piece){
 for(const z of [-92,-80,-68,-56]){
  // Shallow cable trays suspended from the slab. The lamps remain attached
  // to their original hangers; the tray follows the feed ends.
  piece(M.archiveGirder,-67.78,8.48,z+.49,54.1,.20,.43);
  for(const s of [-1,1])piece(M.archiveRail,-67.78,8.52,z+.49+s*.218,54.1,.093,.055);
  for(const x of [-92,-82,-70,-57,-45]){
   piece(M.archiveRail,x,8.69,z+.49,.084,.26,.12);
   piece(M.archiveGirder,x,8.934,z+.49,.31,.064,.30);
  }
  for(const x of [-84,-68,-52]){
   const s=x<-70?-1:1;
   piece(M.archiveGirder,x+s*.70,8.144,z+.251,.10,.41,.070);
   piece(M.archiveRail,x+s*.70,8.53,z+.34,.117,.11,.44);
  }
 }
 for(const [i,o] of racks.entries()){
  const {x,y,z}=rackStatusLights(o,i);
  // Actual maintenance light in a steel recess, close to the floor.
  piece(M.archiveGirder,x,y-.12,z+.005,.182,.34,.075);
  piece(M.archiveRail,x,y-.066,z+.046,.147,.206,.026);
  piece(M.archiveSignal,x,y-.058,z+.073,.029,.17,.011);
  for(const a of [-1,1])piece(M.archiveRail,x+a*.062,y+.06,z+.073,.014,.025,.014);
  for(const side of [-1,1]){
   const ze=o.z+side*o.hz;
   piece(M.archiveGirder,o.x,.15,ze,o.hx*1.52,2.52,.038);
   for(const a of [-1,1]){
    piece(M.archiveGrille,o.x+a*.41,.24,ze+side*.026,.75,2.19,.010);
    piece(M.archiveRail,o.x+a*.84,.24,ze+side*.030,.019,2.19,.025);
   }
   for(const e of [.25,2.43])piece(M.archiveRail,o.x,e,ze+side*.031,1.63,.036,.029);
   piece(M.archiveRail,o.x,o.height-.033,ze-side*.037,o.hx*1.78,.036,.055);
  }
 }
 return {trays:4,feeds:ARCHIVE_HD_LAMPS.length,rackSignals:racks.length};
}

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function attachArchiveBeams(T,parent,low){
 const w=32,h=64,data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,c=1-Math.abs(2*u-1);
  const a=smooth(c)**1.68*smooth(v/.09)*smooth((1-v)/.53);
  const idx=4*(y*w+x);data[idx]=data[idx+1]=data[idx+2]=255;data[idx+3]=Math.round(255*a);
 }
 const map=new T.DataTexture(data,w,h);
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 const points=[],uv=[],indices=[];
 const beams=ARCHIVE_HD_LAMPS.filter((a,i)=>a.beam&&(!low||[0,2,4,6,8,10].includes(i)));
 for(const {x,y,z,spread} of beams){
  const upper=.65,lower=spread+.57,bottom=y-(low?4.7:5.8);
  // Three low-alpha intersecting slices with matching source and light axis.
  // Finite length and depth testing keep the haze in front of opaque objects only.
  for(const angle of [0,Math.PI/3,Math.PI*2/3]){
   const dx=Math.cos(angle),dz=Math.sin(angle),i=points.length/3;
   points.push(x-dx*upper,y,z-dz*upper,x+dx*upper,y,z+dz*upper,
    x-dx*lower,bottom,z-dz*lower,x+dx*lower,bottom,z+dz*lower);
   uv.push(0,0,1,0,0,1,1,1);indices.push(i,i+2,i+1,i+1,i+2,i+3);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeBoundingSphere();
 const m=new T.MeshBasicMaterial({map,color:0x9acde8,side:T.DoubleSide,transparent:true,opacity:low?.068:.080,
  blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true,toneMapped:true});
 const mesh=new T.Mesh(g,m);mesh.visible=false;mesh.renderOrder=1;mesh.name='HELIX / diffusion sous les luminaires';mesh.userData.noWorldShadow=true;
 parent.add(mesh);
 return {update(zone){mesh.visible=zone==='archives';},count:beams.length,triangles:indices.length/3,dispose(){mesh.removeFromParent();g.dispose();m.dispose();map.dispose();}};
}
