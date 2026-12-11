import {FRONT_PATH} from './m19bis-front-plan.js';

const DRY_MARGIN=[[-101.2,-107.8,1],[-109.1,-116.6,-1],[-122.8,-129.3,1],[-131.0,-141.7,-1]];
const blend=(a,b,t)=>a+(b-a)*t;
export function trenchCentreX(z){
 for(let i=1;i<FRONT_PATH.length;i++){
  const [a,az]=FRONT_PATH[i-1],[b,bz]=FRONT_PATH[i];
  if(z<=az&&z>=bz)return blend(a,b,(z-az)/(bz-az));
 }
 return FRONT_PATH[z>FRONT_PATH[0][1]?0:FRONT_PATH.length-1][0];
}

export function trenchDrainagePlan(height){
 return DRY_MARGIN.map(([start,end,side],i)=>{
  const cells=Math.ceil(Math.abs(end-start)*6),rows=[];
  for(let n=0;n<=cells;n++){
   const t=n/cells,z=blend(start,end,t);
   // Terrain-hugging runs broken apart around the entrances and cover.
   const x=trenchCentreX(z)+side*(3.28+(i===1?.36:0)+.09*Math.sin(z*.75));
   const width=.60+.105*Math.sin(Math.PI*t)+.06*Math.sin(z*1.76);
   rows.push({x,z,width,ground:height(x,z)});
  }
  return {id:'runoff-'+i,rows};
 });
}

export function buildFrontDrainage(T,root,height,steel){
 const runs=trenchDrainagePlan(height);
 const drainPos=[],drainCol=[],drainUV=[],drainIdx=[],meshPos=[],meshUV=[],meshIdx=[];
 const concrete=[.127,.112,.091],wall=[.065,.069,.074],bed=[.030,.045,.056],silt=[.066,.068,.058];
 const bands=[[-.50,concrete],[-.37,concrete],[-.26,wall],[-.16,bed],[.13,bed],[.24,silt],[.38,concrete],[.50,concrete]];
 for(const [run,{rows}] of runs.entries()){
  const first=drainPos.length/3;
  for(const [j,{x,z,width}] of rows.entries()){
   const t=j/(rows.length-1),cap=Math.min(1,t*18,(1-t)*18);
   for(const [k,[rel,c]] of bands.entries()){
    const X=x+width*rel*(.39+.61*cap);
    drainPos.push(X,height(X,z)+.024+.012*cap*Math.abs(rel)*2,z);
    drainUV.push(X*.66,-z*.66);
    const seam=(k<3||k>4)&&j%9===0?.52:1;
    const value=(.83+.14*Math.sin(z*2.15+1.5*k)+.064*Math.sin(z*9.1+k))*seam;
    drainCol.push(...c.map(ch=>ch*value));
   }
   if(j===0)continue;
   for(let k=0;k<bands.length-1;k++){
    const a=first+(j-1)*bands.length+k,b=a+bands.length;
    drainIdx.push(a,a+1,b,a+1,b+1,b);
   }
  }
  // Existing low lying points are marked by short inlet grilles; no raised obstacles.
  const row=rows.slice(5,-5).reduce((a,b)=>a.ground<b.ground?a:b);
  const piece=(x1,x2,z1,z2)=>{
   const q=meshPos.length/3;
   for(const [x,z] of [[x1,z1],[x2,z1],[x1,z2],[x2,z2]]){
    meshPos.push(x,height(x,z)+.058,z);meshUV.push(x*.75,-z*.75);
   }
   meshIdx.push(q,q+2,q+1,q+1,q+2,q+3);
  };
  const half=row.width*.31;
  for(let k=0;k<9;k++){
   const z=row.z-.30+k*.075;
   piece(row.x-half,row.x+half,z,z+.034);
  }
  for(const side of [-1,1]){
   const x=row.x+side*half;
   piece(x-.027,x+.027,row.z-.32,row.z+.36);
  }
 }
 const build=(pos,uv,ix,material,colors,name)=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(ix);g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);mesh.name=name;root.add(mesh);
 };
 const mat=new T.MeshStandardMaterial({roughness:.72,metalness:.14,vertexColors:true,side:T.DoubleSide});
 build(drainPos,drainUV,drainIdx,mat,drainCol,'02 / bordures et rigoles');
 build(meshPos,meshUV,meshIdx,steel,null,'02 / grilles de ruissellement');
 return {runs:runs.length,grilles:runs.length,triangles:(drainIdx.length+meshIdx.length)/3};
}
