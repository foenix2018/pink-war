// North of the playable bridge: a built terrace on a continuous, submerged
// bedrock shelf. One elevation datum for the street, foundations and facades.
export const NORTH_DISTRICT=Object.freeze({
 street:16.55,bed:-42,x:4,z:-158,w:211,d:43,
 // Programme distribution: logistics near the road, fabrication and pumps
 // farther back, habitation behind the covered gallery, relay off the axis.
 sites:Object.freeze([
  [-83,-151,30,17,7.8,'depot',3.3,.52],
  [-49,-151,29,18,8.7,'workshop',5.9,.45],
  [-14,-150,32,19,10.2,'hall',4.6,.59],
  [27,-149,36,17,8.8,'housing',5.2,.43],
  [66,-151,29,18,7.3,'pump',4.2,.57],
  [-46,-172,26,12,12.0,'pump',3.0,.47],
  [-8,-172.2,32,12.7,14.4,'workshop',4.1,.57],
  [29,-171.3,30,12.4,11.3,'housing',4.0,.53],
  [91,-162.5,12,14,9.2,'depot',3.5,.44],
 ].map(Object.freeze)),
 ordres:Object.freeze({x:71,z:-172,w:16,d:13,top:33.4})
});

export function northDistrictRock(T,{compact=false}={}){
 const D=NORTH_DISTRICT,n=compact?44:72;
 const p=[],indices=[],uv=[],rgb=[];
 const rings=[
  [D.bed,1.10,1.61,8.5,6.6],[-30,1.10,1.50,7.8,8.0],[-16,1.09,1.40,6.6,7.2],
  [-2,1.072,1.30,6.2,4.7],[8,1.046,1.19,4.9,4.2],[15.95,1.017,1.06,2.4,.36],[16.41,1.008,1.025,1.9,0]
 ];
 // Sample the perimeter of an elongated rounded shelf, with a different
 // layer slip at each height. The uppermost contour always encloses the street.
 for(const [j,[y,sx,sz,fault,h]] of rings.entries())for(let i=0;i<n;i++){
  const t=(i+(i%3===2?.22:0))*Math.PI*2/n,c=Math.cos(t),s=Math.sin(t);
  const a=Math.sign(c)*Math.abs(c)**.36,b=Math.sign(s)*Math.abs(s)**.39;
  const cut=Math.cos(t*8.6+j*.37)*.48+Math.sin(t*21.2-j*.68)*.22+Math.cos(t*4.9+j*.48)*.31;
  const x=D.x+D.w*.56*a*sx+b*cut*fault+(rings.length-1-j)*.76;
  const z=D.z+D.d*.63*b*sz+a*cut*fault*.90+b*1.7*Math.sin(t*6.8);
  const Y=y+h*(cut*.68+Math.sin(t*4.2-j)*.39),k=p.length/3,m=.77+cut*.17+Math.sin(t*3.1+j*.73)*.105;
  p.push(x,Y,z);uv.push((x+z*.52)/6,Y/5);rgb.push(m*.92,m*.97,m*1.04);
  if(j){const back=j*n+(i+n-1)%n;indices.push(back-n,back,k-n,back,k,k-n);}
 }
 const top=p.length/3,bottom=top+1;
 p.push(D.x,16.41,D.z,D.x,D.bed,D.z);
 uv.push(0,0,0,0);rgb.push(.90,.93,.97,.56,.58,.63);
 for(let i=0;i<n;i++){
  const a=(rings.length-1)*n+i,b=(rings.length-1)*n+(i+1)%n;
  indices.push(top,b,a,bottom,i,(i+1)%n);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.computeVertexNormals();
 return g;
}

// The base facades use the same chipped concrete, dark steel and amber
// entrance lighting as the actual refuge, not an independent city palette.
const themes={
 depot:{wall:'northConcrete',roof:'northZinc',apron:'m12Plinth'},
 workshop:{wall:'m12Marine',roof:'northRoof',apron:'m12Cement'},
 hall:{wall:'northConcrete',roof:'northZinc',apron:'m12Plinth'},
 housing:{wall:'northRender',roof:'northRoof',apron:'m12Cement'},
 pump:{wall:'m12Marine',roof:'northZinc',apron:'m12Plinth'},
};
export function paintNorthDistrict({box,prism,beam,light=()=>{}},{compact=false}={}){
 const D=NORTH_DISTRICT,y0=D.street;
 const rail=(x,z,w,y=y0)=>{box(x,y+.91,z,w,.085,.085,'m12Trim');for(let i=-w/2+.24;i<w/2;i+=compact?3.7:2.55)box(x+i,y+.42,z,.075,.87,.13,'dark');};
 // The whole footprint physically sits on the cap. A narrow more lightly
 // colored strip walks the public-facing ledge with recognisable thresholds.
 box(D.x,y0-.24,D.z,D.w,.48,D.d,'northAsphalt');
 for(const [x,w] of [[-85,29],[-49,34],[-12,36],[28,38],[69,42],[100,13]]){
  box(x,y0+.065,-138.8,w,.13,4.0,'m12Plinth');
  box(x,y0-.35,-136.63,w,.48,.56,'m12Cement');
  rail(x,-136.97,w);
 }
 for(const [i,x] of [-98,-80,-55,-31,-10,13,35,60,83,103].entries()){
  const b=y0-3.4-(i%3)*.51;
  prism(x,-137.01,.92,[[ -.83,b],[.83,b],[1.22,y0],[ -1.22,y0]],'m12Plinth');
  if(i%2===0){box(x,y0+1.31,-137.58,.22,2.52,.23,'dark');box(x,y0+2.56,-137.37,1.03,.22,.46,'m12Trim');box(x,y0+2.45,-137.31,.69,.08,.19,'northGlow');}
 }
 // Service entrance and drainage bays below the street. Joints are
 // structural, spaced to the bay widths, and never crossed into a grid.
 for(const x of [-60,-53,-46,-6,.5,7,50,57,64]){
  box(x,y0-2.85,-135.97,3.8,2.05,.34,'northRoof');
  box(x,y0-4.02,-135.78,4.1,.34,.56,'m12Cement');
  for(const z of [-135.72]){
   for(let j=0;j<4;j++)box(x,y0-3.44+j*.42,z,3.39,.097,.083,'m12Trim');
  }
 }
 for(const [i,[x,z,w,d,h,kind,rise,bias]] of D.sites.entries()){
  const theme=themes[kind],f=z+d*.50,r=z-d*.50,e=y0+.36,roof=e+h;
  const X=(u)=>x+w*u;
  const length=kind==='hall'?8:kind==='pump'?6:4,fx=w*(bias-.5);
  const canopyY=e+(kind==='hall'?4.7:kind==='housing'?3.5:3.88);
  box(x,y0+.178,z,w+.92,.45,d+.91,theme.apron);
  // A real undercut eave, not a rectangular cap.
  let arch=kind==='hall'||kind==='workshop';
  const outer=arch?Array.from({length:9},(_,j)=>{
   const u=j/8;return [(u-.5)*(w+1.25),roof+rise*Math.pow(Math.sin(Math.PI*u),.88)];
  }):[[-w*.5-.61,roof+.04],[-w*.5-.37,roof+.42],[fx,roof+rise],[w*.5+.40,roof+.31],[w*.5+.64,roof+.02]];
  const peak=arch?outer.map(([u,v])=>[u*.965,v-.17]):outer.map(([u,v])=>[u*.956,v-.18]);
  prism(x,z,d,[[ -w/2,e],[w/2,e],...peak.toReversed()],theme.wall);
  prism(x,z,d+.96,[...outer,...outer.toReversed().map(([u,v])=>[u,v-.38])],theme.roof);
  const ribs=compact?5:7;
  for(let j=0;j<ribs;j++){
   const zz=z-d*.46+(d*.92)*j/(ribs-1);
   prism(x,zz,.092,[...outer.map(([u,v])=>[u,v+.104]),...outer.toReversed().map(([u,v])=>[u,v-.017])],'m12Trim');
  }
  for(const side of [-1,1]){
   const xx=X(side*.46);
   box(xx,e+h*.47,f+.059,.44,h*.92,.28,'m12Cement');
   box(X(side*.5),roof-.14,z,.27,.39,d+1.0,'northZinc');
   box(X(side*.496),e+h*.42,f+.22,.15,h*.86,.18,'northZinc');
   beam([X(side*.496),e+.43,f+.23],[X(side*.496),e+.17,f+.61],.15,'northZinc');
  }
  const coffering=kind==='pump'||kind==='depot';
  for(let j=0;j<length;j++){
   const u=(j+.5)/length-.50,xx=X(u),bw=w/length;
   if(coffering&&j%3===0){
    box(xx,e+2.04,f+.085,bw*.69,3.83,.176,'northRoof');
    for(let k=0;k<4;k++)box(xx,e+.58+k*.81,f+.182,bw*.60,.091,.073,'m12Trim');
   }else{
    // A bronze reveal, an inset pane, and a small lit interior behind the pane.
    const ey=e+(kind==='hall'?5.46:4.83),hh=kind==='hall'?2.63:1.75;
    box(xx,ey,f+.104,bw*.87,hh+.29,.24,'northRoof');
    box(xx,ey,f+.24,bw*.73,hh,.066,((i*3+j*13)%7<2)?'northWindow':'northGlass');
    box(xx,ey,f+.29,.086,hh,.051,'m12Trim');
    box(xx,ey-hh*.48,f+.308,bw*.73,.10,.079,'m12Trim');
    if(kind==='housing')box(xx,ey+2.77,f+.018,bw*.73,1.22,.13,(j%3===1)?'northWindow':'northGlass');
   }
  }
  // The upper walls explain the use of each building. Broad trim breaks
  // the scale from the bridge; louvers sit in metal housings, not painted dots.
  const fascia=e+h-.57;
  box(x,fascia,f+.044,w-.87,.19,.23,'m12Trim');
  box(x,e+.48,f+.06,w-.58,.50,.23,'m12Plinth');
  for(const a of [-1,1]){
   const column=x+a*w*.286;
   if(kind==='hall'||kind==='workshop'){
    const v=e+h+rise*.36;
    box(column,v,f+.078,w*.136,1.51,.19,'northRoof');
    if(kind==='hall'){
     box(column,v,f+.23,w*.116,1.13,.098,'northWindow');
     box(column,v,f+.29,.11,1.27,.089,'northZinc');
    }else{
     for(let q=0;q<5;q++)box(column,v-.55+q*.272,f+.224,w*.114,.091,.156,'northZinc');
     box(column+w*.048,v,f+.24,.087,1.34,.1,'m12Trim');
    }
   }else if(kind==='depot'||kind==='pump'){
    box(column,e+2.01,f+.132,w*.117,3.54,.18,'northRoof');
    box(column-w*.058,e+1.93,f+.27,.121,3.27,.095,'m12Trim');
   }else{
    // Raised shutters, their sills and rain hoods distinguish habitation.
    for(const t of [-1,1]){
     box(column+t*.94,e+7.61,f+.16,.17,1.29,.21,'northZinc');
     box(column+t*.58,e+8.29,f+.29,1.65,.147,.31,'m12Trim');
    }
   }
   for(const [j,zx] of [z-d*.26,z+d*.19].entries()){
    const sx=x+a*(w*.5+.09);
    box(sx,e+3.98,zx,.20,1.87,d*.169,'northRoof');
    box(sx+a*.148,e+3.99,zx,.087,1.39,d*.132,kind==='housing'&&j===0?'northWindow':'northGlass');
    box(sx+a*.212,e+3.25,zx,.145,.12,d*.153,'m12Trim');
   }
  }
  const offset=kind==='housing'?-w*.22:kind==='pump'?w*.19:0;
  const ax=x+offset, cw=kind==='hall'?w*.81:kind==='workshop'?w*.72:w*.52, cf=f+2.43;
  const breakY=kind==='depot'?.37:kind==='pump'?.21:0;
  prism(ax,f+1.06,2.79,[[-cw/2,canopyY],[cw/2,canopyY],[cw/2,canopyY+.29],[cw*.10,canopyY+.28+breakY],[-cw/2,canopyY+.28]],'northZinc');
  box(ax,canopyY+.07,cf,cw,.306,.23,'m12Trim');
  box(ax,e+.013,f+.87,cw+.52,.16,2.77,'m12Plinth');
  box(ax,e+1.83,f+.207,kind==='hall'?5.23:3.29,3.55,.231,'northRoof');
  box(ax,e+1.87,f+.345,kind==='hall'?4.61:2.86,3.19,.091,kind==='depot'?'m12Marine':'northGlass');
  box(ax,canopyY-.048,f+.94,cw*.61,.07,.092,'northGlow');
  for(const a of [-1,1]){
   const j=ax+a*(cw*.48);
   box(j,(e+canopyY)*.5,cf-.18,.20,canopyY-e,.27,'dark');
   box(j,e+.36,cf-.18,.43,.72,.44,'m12Plinth');
   beam([j,canopyY-.98,cf-.18],[j,canopyY-.096,cf-.98],.17,'m12Trim');
  }
  if(justFront(z))light(ax,canopyY-.48,f+1.94,0xffbb78,23,10);
  if(i===2){
   // The refuge's arc motif appears once, at the civic hall, as three
   // nested folded roof profiles rather than floating neon signage.
   for(const v of [.70,.79,.90]){
    const crown=Array.from({length:9},(_,k)=>{
     const u=k/8;return [(u-.5)*w*v,e+3.45+5.25*Math.pow(Math.sin(Math.PI*u),.76)*v];
    });
    prism(x,f+.41,.11,[...crown,...crown.toReversed().map(([u,a])=>[u,a-.17])],v===.79?'northGlow':'m12Trim');
   }
  }
 }
 // A covered link below roof level, anchored at both service buildings.
 for(const [a,b,z] of [[-69,-63,-151],[2,9,-150],[45,52,-151]]){
  const x=(a+b)*.5,w=b-a;
  box(x,y0+.15,z,w,.34,4.2,'m12Plinth');
  box(x,y0+4.89,z,w+.46,.27,4.6,'northZinc');
  box(x,y0+3.01,z-1.91,w,2.88,.17,'northGlass');
  for(const j of [a+.24,x,b-.24])for(const s of [-1,1])box(j,y0+2.42,z+s*1.93,.19,4.67,.22,'m12Trim');
 }
 // The relay is still recognizable as an ORDRE retrofit, but the equipment
 // now branches from a broad service base and its mast is properly guyed.
 const {x,z,w,d,top}=D.ordres;
 const b=y0+.38;
 box(x,y0+.166,z,w+1,.49,d+1,'m12Plinth');
 prism(x,z,d,[[ -8,b],[8,b],[7,b+8.8],[5.3,b+20.4],[-5.3,b+20.4],[-7,b+8.8]],'m12Marine');
 box(x,b+9.58,z+d/2+.135,12.3,5.1,.22,'northRoof');
 box(x,b+9.66,z+d/2+.254,11.2,2.11,.152,'northGlass');
 for(const s of [-1,1]){
  beam([x+s*7.7,b+.18,z+d/2+.23],[x+s*5.22,b+20.1,z+d/2+.23],.63,'m12Cement');
  box(x+s*3.7,b+9.68,z+d/2+.36,.15,2.18,.19,'m12Trim');
  beam([x+s*5.3,b+19.81,z],[x,b+top-.45,z],.20,'m12Trim');
 }
 box(x,b+20.4,z,12,.44,d*.96,'northZinc');
 box(x,b+(20.4+top)*.5,z,.55,top-20.4,.51,'northZinc');
 box(x,b+top-.095,z,1.92,.17,.23,'northRelay');
 box(x,b+20.89,z,1.1,.21,5.7,'northRelay');
 return {height:y0,buildings:D.sites.length+1,foundationBelowLake:D.bed};
}
const justFront=z=>z>-159;

// Batch actual profiled shells and metal roof pieces by material. Texture
// dimensions are in metres, not stretched over each complete facade.
export function createNorthProfiles(T,root,mats){
 const batches=new Map();
 function prism(x,z,d,line,key){
  const path=line.map(([u,v])=>new T.Vector2(u,v)),tris=T.ShapeUtils.triangulateShape(path,[]);
  let p=batches.get(key);
  if(!p)batches.set(key,p={xyz:[],uv:[]});
  const add= (a,b,c,edge=false)=>{
   for(const [u,v,t] of [a,b,c]){p.xyz.push(x+u,v,z+t);p.uv.push((x+u+t*.42)*(edge?.31:.25),v*.25+t*.24);}
  };
  const Z=d/2,l=(i,t)=>[line[i][0],line[i][1],t];
  const forward=(a,b,c)=> (line[b][0]-line[a][0])*(line[c][1]-line[a][1])-(line[b][1]-line[a][1])*(line[c][0]-line[a][0])>0;
  for(const [i,j,k] of tris){const [a,b,c]=forward(i,j,k)?[i,j,k]:[i,k,j];add(l(a,Z),l(b,Z),l(c,Z));add(l(a,-Z),l(c,-Z),l(b,-Z));}
  const positive=T.ShapeUtils.area(path)>0;
  for(let i=0;i<line.length;i++){
   const n=(i+1)%line.length,[j,k]=positive?[i,n]:[n,i];
   add(l(j,Z),l(j,-Z),l(k,-Z),true);add(l(j,Z),l(k,-Z),l(k,Z),true);
  }
 }
 return {prism,build(){
  let triangles=0;
  for(const [key,p] of batches){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2));geo.computeVertexNormals();
   const m=new T.Mesh(geo,mats[key]);m.name='AEGIS / quartier nord — '+key;m.receiveShadow=true;m.castShadow=true;root.add(m);triangles+=p.xyz.length/9;
  }
  return {triangles,batches:batches.size};
 }};
}
