const AREAS={
 0:{labels:['SECOURS','',''],order:[0]},
 1:{labels:['CENTRAL','VERROU','DERIV.'],order:[0,1]},
 2:{labels:['CONV. 1','PORTIQUE','SAS'],order:[0,1,2]},
 5:{labels:['MEDIAN','BAS','HAUT'],order:[1,0,2]},
 7:{labels:['ARCHIVES','SERVICE','ACCES'],order:[0]},
};
const ROWS=6;
const HANDOFF_LABELS=['RETOUR','PASSERELLES',''];
const FONT={
 A:[2,5,7,5,5],B:[6,5,6,5,6],C:[7,4,4,4,7],D:[6,5,5,5,6],E:[7,4,6,4,7],
 H:[5,5,7,5,5],I:[7,2,2,2,7],L:[4,4,4,4,7],M:[5,7,7,5,5],N:[5,7,7,7,5],O:[7,5,5,5,7],
 P:[6,5,6,4,4],Q:[7,5,5,7,1],R:[6,5,6,5,5],S:[7,4,7,1,7],T:[7,2,2,2,2],
 U:[5,5,5,5,7],V:[5,5,5,5,2],'.':[0,0,0,0,2],'1':[2,6,2,2,7],
};
export function creusetOrderedStation(stage,command){
 return AREAS[stage]?.order[command]??command;
}
export function creusetStationTone(stage,index,{stage:current,commands=0,readyCommand=false,route=null}){
 if(current>stage)return 2;
 if(current<stage)return 0;
 if(stage===1&&(index===0||index===2)){
  if(commands===0)return readyCommand?1:0;
  return index===(route==='stealth'?2:0)?2:0;
 }
 const order=AREAS[stage].order,position=order.indexOf(index);
 if(position<0)return 0;
 return position<commands?2:position===commands&&readyCommand?1:0;
}
function makeAtlas(T){
 const cell=64,wide=cell*3,high=20*ROWS,texels=new Uint8Array(wide*high*4);
 const labels=Object.values(AREAS).flatMap(a=>a.labels).concat(HANDOFF_LABELS);
 function pixel(col,row,v){
  if(col<0||col>=wide||row<0||row>=high)return;
  const a=((high-row-1)*wide+col)*4;texels[a]=texels[a+1]=texels[a+2]=v;texels[a+3]=255;
 }
 labels.forEach((value,i)=>{
  const left=i%3*cell,top=Math.floor(i/3)*20;
  for(let x=0;x<cell;x++)for(let y=0;y<20;y++)pixel(left+x,top+y,(y===2||y===17)&&x>1&&x<62?165:x<3||x>60||y<2||y>17?16:31);
  // A fixed mark repeats once on the casing and uses no arrow or world overlay.
  for(let j=0;j<value.length;j++){
    const rows=FONT[value[j]]??[];
    rows.forEach((bits,y)=>{for(let x=0;x<3;x++)if(bits&(4>>x))for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)
     pixel(left+4+j*(value.length>8?5:7)+x*(value.length>8?1:2)+(value.length>8?0:dx),top+5+y*2+dy,255)});
  }
 });
 const tex=new T.DataTexture(texels,wide,high);tex.colorSpace=T.SRGBColorSpace;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex;
}
export function bindCreusetStationReadouts(T,rooms,stations,height,handoffPlates=[]){
 const mat=new T.MeshBasicMaterial({map:makeAtlas(T),vertexColors:true,toneMapped:false});
 const colors=[0x8c919d,0xffd77e,0x68d8c6].map(c=>new T.Color(c)),screens=[];
 for(const [stage,k] of [[0,0],[1,3],[2,6],[5,9],[7,12]]){
  const pos=[],uv=[],idx=[],tints=[];
  for(const [n,p] of stations[stage].nodes.entries()){
   const x=p.x+(p.x>0?.30:p.x<0?-.30:0),z=p.z+.78,y=height(x,z)+1.43;
   const cell=n+k,a=cell%3/3,b=(cell%3+1)/3,d=1-Math.floor(cell/3)/ROWS,c=d-1/ROWS,i=pos.length/3;
   // Same face, bounds, and depth test as the original luminous casing.
   pos.push(x-.355,y-.145,z+.073,x+.355,y-.145,z+.073,x+.355,y+.145,z+.073,x-.355,y+.145,z+.073);
   uv.push(b,c,a,c,a,d,b,d);idx.push(i,i+2,i+1,i,i+3,i+2);
   for(let j=0;j<4;j++)tints.push(colors[0].r,colors[0].g,colors[0].b);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));geo.setIndex(idx);geo.computeBoundingSphere();
  const o=new T.Mesh(geo,mat);o.name='Creuset · afficheurs de poste '+stage;o.updateMatrix();o.matrixAutoUpdate=false;rooms[stage].add(o);
  screens.push({stage,attr:geo.attributes.color});
 }
 // The same atlas serves the two plates bolted to the stationary jambs.
 const signs=[];
 for(const slot of [3,4]){
  const plate=handoffPlates[slot];if(!plate)continue;
  const cell=slot+12,g=new T.PlaneGeometry(plate.width,.43);
  const a=cell%3/3,b=(cell%3+1)/3,d=1-Math.floor(cell/3)/ROWS,c=d-1/ROWS;
  g.attributes.uv.array.set([a,d,b,d,a,c,b,c]);
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3));
  const mesh=new T.Mesh(g,mat);mesh.name='Creuset · '+HANDOFF_LABELS[cell-15];
  mesh.rotation.y=plate.turn;mesh.position.set(plate.x,plate.y,plate.z);
  mesh.updateMatrix();mesh.matrixAutoUpdate=false;rooms[plate.room].add(mesh);
  signs.push({slot,attr:g.attributes.color});
 }
 let stateKey=-1;
 function update(state,gateMask=0){
  const key=256*state.stage+32*(state.commands??0)+8*(state.route==='stealth'?2:state.route==='bridge'?1:0)+4*Number(Boolean(state.readyCommand))+((gateMask>>3)&3);
  if(key===stateKey)return false;
  stateKey=key;
  for(const {stage,attr} of screens){
   let changed=false;
   for(let i=0;i<attr.count/4;i++){
    const c=colors[creusetStationTone(stage,i,state)],start=i*4;
    if(Math.abs(attr.getX(start)-c.r)<1e-6&&Math.abs(attr.getY(start)-c.g)<1e-6&&Math.abs(attr.getZ(start)-c.b)<1e-6)continue;
    for(let n=start;n<start+4;n++)attr.setXYZ(n,c.r,c.g,c.b);
    changed=true;
   }
   if(changed)attr.needsUpdate=true;
  }
  for(const {slot,attr} of signs){
   const c=colors[gateMask&(1<<slot)?2:1];
   if(Math.abs(attr.getX(0)-c.r)<1e-6&&Math.abs(attr.getY(0)-c.g)<1e-6)continue;
   for(let i=0;i<4;i++)attr.setXYZ(i,c.r,c.g,c.b);
   attr.needsUpdate=true;
  }
  return true;
 }
 return {update,draw:screens.length+signs.length,triangles:screens.reduce((n,s)=>n+s.attr.count/2,signs.length*2)};
}
