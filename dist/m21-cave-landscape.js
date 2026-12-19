/** Eroded desert canyon visible from the upper adit. Pure backdrop: no collision or scripts at runtime. */
const P=Math.PI,M=(a,b,t)=>a+(b-a)*t,S=(t)=>Math.max(0,Math.min(1,t));
const n=(x)=>{let a=Math.imul(x+0x9e3779b9,0x85ebca6b);a=Math.imul(a^(a>>>13),0xc2b2ae35);return((a^(a>>>16))>>>0)/4294967295;};
const stoneTones=[
 [.48,.30,.195],[.55,.355,.235],[.64,.43,.305],[.41,.295,.229],
 [.59,.405,.285],[.53,.34,.23],[.67,.484,.369],[.48,.351,.271],
];
const sun=[-.59,.58,-.59];
const meshData=()=>({pts:[],rgb:[],uv:[],idx:[]});
function vertex(dst,p,c,uv){dst.pts.push(...p);dst.rgb.push(...c);dst.uv.push(...uv);return dst.pts.length/3-1;}
function normal(a,b,c){
 const U=b.map((v,i)=>v-a[i]),V=c.map((v,i)=>v-a[i]);
 let x=U[1]*V[2]-U[2]*V[1],y=U[2]*V[0]-U[0]*V[2],z=U[0]*V[1]-U[1]*V[0];
 if(y<0){x=-x;y=-y;z=-z;}
 const L=Math.hypot(x,y,z)||1;return [x/L,y/L,z/L];
}
function face(dst,a,b,c,palette,seed,scree=0){
 const N=normal(a,b,c),dot=N.reduce((t,v,i)=>t+v*sun[i],0),lit=.65+.44*Math.max(0,dot);
 const granularity=.975+.05*n(seed),loose=[.77,.68,.554];
 const center=(a[2]+b[2]+c[2])/3,haze=S((center-97)/124)**1.04;
 const surface=palette.map((v,i)=>M(v,loose[i],.22+scree*.78)*lit*granularity);
 const side=Math.abs(N[0])>Math.abs(N[2]),top=Math.abs(N[1])>.72;
 const indices=[a,b,c].map(P=>{
  const [x,y,z]=P,gr=(.016*Math.sin(y*3.35+x*.15)+.018*Math.cos(y*7.2+z*.13));
  const color=surface.map((v,i)=>M(Math.max(0,v+gr*(i===0?1:.6)),[.87,.90,.93][i],haze*.86));
  return vertex(dst,P,color,[(side&&!top?z:x)*.146+.027*Math.sin(y*.78), (top?z:y)*.143+.037*Math.sin(x*.45+z*.16)]);
 });
 dst.idx.push(...indices);
}
function softenBakedNormals(d,amount){
 const seen=new Map(),keys=[];
 for(let i=0;i<d.pts.length;i+=3){
  const key=d.pts[i].toFixed(4)+'|'+d.pts[i+1].toFixed(4)+'|'+d.pts[i+2].toFixed(4);
  keys.push(key);
  const x=seen.get(key)??[0,0,0,0];
  for(let k=0;k<3;k++)x[k]+=d.rgb[i+k];
  x[3]++;seen.set(key,x);
 }
 for(let q=0;q<keys.length;q++){
  const t=seen.get(keys[q]);
  for(let k=0;k<3;k++)d.rgb[q*3+k]=M(d.rgb[q*3+k],t[k]/t[3],amount);
 }
}
function geo(T,data){
 const g=new T.BufferGeometry();
 for(const [key,a,size] of [['position',data.pts,3],['color',data.rgb,3],['uv',data.uv,2]])
  g.setAttribute(key,new T.Float32BufferAttribute(a,size));
 g.setIndex(data.idx);g.computeBoundingSphere();g.computeVertexNormals();
 return g;
}
function makeScree(T){
 const N=128,tap=(a,b)=>n(((a+N)%N)*829+((b+N)%N)*1927);
 const bytes=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=4*(y*N+x),X=x/N,Y=y/N;
  const detritus=(tap(x,y)+.7*tap(x-1,y)+.48*tap(x,y-1))/2.18;
  const quartz=tap(x+23,y+17)>.985?19:0;
  const chip=tap(x+53,y-37)>.947?17:0;
  const discontinuousFault=.5+.5*Math.sin(Math.PI*2*(4*X-3*Y+.116*Math.sin(Y*4*Math.PI)));
  const c=Math.floor(179+21*detritus+quartz-chip-6*discontinuousFault);
  bytes.set([Math.min(255,c+2),c,Math.max(0,c-3),255],i);
 }
 const t=new T.DataTexture(bytes,N,N);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
 t.name='Éboulis sec, silex et poussière · détail non rayé';
 return t;
}
const floorRows=[2.6,2.4,2.1,2.2,2.4,2.7,3.8,4.2,5.1,9.4];
const zRows=[89.8,94,100.8,108.8,119.4,132.6,148,167,191,224];
const spine=[-.9,1.05,3.53,4.18,-.91,-8.55,-13.1,-13.7,-9.6,-5.7];
const westWidths=[4.5,5.4,6.45,7.3,8.35,9.43,11.1,12.5,16.9,22.0];
const eastWidths=[5.7,6.1,6.65,7.3,7.44,11.7,12.5,15.2,19.5,24.5];
const terraceOffsets=[0,.42,1.26,2.07,2.31,2.92,4.98,5.36,6.20,8.72,10.38,15.6,30,51];
const westRise   =[0,.10,.55,.80,1.82,2.12,3.00,4.59,4.90,6.55,9.00,10.73,11.70,13.50];
const eastRise   =[0,.19,.57,.97,2.26,2.54,3.31,3.36,4.80,5.15,7.2,8.88,11.13,13.25];
function brokenBank(dst,low){
 const rows=low?[0,1,2,4,5,6,8,9]:[0,1,2,3,4,5,6,7,8,9];
 const beds=low?[0,1,3,4,6,7,9,10,12,13]:terraceOffsets.map((_,i)=>i);
 const valleyRows=[];
 for(const j of rows){
  const y=floorRows[j],z=zRows[j],cx=spine[j],rw=westWidths[j],re=eastWidths[j];
  valleyRows.push([[cx-rw,y,z],[cx-rw*.49,y-.44,z],[cx+.32,y-.71,z],[cx+re*.47,y-.27,z],[cx+re,y,z]]);
 }
 for(let j=1;j<valleyRows.length;j++)for(let i=1;i<5;i++){
  const a=valleyRows[j-1][i-1],b=valleyRows[j-1][i],c=valleyRows[j][i],d=valleyRows[j][i-1];
  face(dst,a,b,c,stoneTones[4],j*313+i*29,.8);face(dst,a,c,d,stoneTones[4],j*109+i*71,.72);
 }
 for(const side of [-1,1]){
  const widths=side<0?westWidths:eastWidths,base=side<0?westRise:eastRise;
  let previous=null;
  for(const [ri,j] of rows.entries()){
   const z=zRows[j],x=spine[j]+widths[j]*side,y=floorRows[j];
   // Left and right escarpments are independently eroded: long ledges, interruption
   // of the bands in some bays, gullies cut away in others.
   const wall=.72+.32*S(j/3)+.21*Math.sin((j+side*.8)*1.13)+.18*Math.cos(j*.8+side);
   const indentation=(side<0?.95:1.55)*Math.exp(-((j-(side<0?2.45:4.7))**2)/1.9);
   const row=[];
   for(const k of beds){
    const sc=k===0?0:Math.min(1,k*.18);
    const twist=(.73*Math.sin(j*1.79+k*.38+side)+.47*(n(j*537+k*83+side*7)-.5))*sc;
    const dx=terraceOffsets[k]*(1+indentation*.37)+(k>1?twist:0);
    const open=side<0&&j===0?.81:side>0&&j===1?.96:1;
    row.push([x+side*dx,y+base[k]*wall*open+twist*.31,z+(k>0?twist*.96:0)]);
   }
   if(previous)for(let k=1;k<row.length;k++){
    const layer=beds[k],seed=j*371+k*91+side;
    const c=stoneTones[layer%stoneTones.length],dust=layer===1||layer===3||layer>10?.61:.18;
    const a=previous[k-1],b=row[k-1],d=previous[k],e=row[k];
    if((k+ri+(side<0?1:0))%2===0){
     face(dst,a,b,d,c,seed,dust);face(dst,b,e,d,c,seed+19,dust);
    }else{
     face(dst,a,b,e,c,seed,dust);face(dst,a,e,d,c,seed+19,dust);
    }
   }
   previous=row;
  }
 }
}
const ranges=[
 {x:-36,z:110,rx:14,rz:14,h:14,base:8,seed:399,mesa:.63,lean:-4.8},
 {x:-22,z:128,rx:10,rz:14,h:17,base:9,seed:564,mesa:.48,lean:-2.3},
 {x:23,z:119,rx:15,rz:13,h:11.5,base:11,seed:853,mesa:.70,lean:3.1},
 {x:10,z:150,rx:14,rz:19,h:16,base:8,seed:178,mesa:.44,lean:4.1},
 {x:-13,z:160,rx:16,rz:18,h:20,base:9,seed:308,mesa:.40,lean:-3.8},
 {x:44,z:163,rx:22,rz:20,h:18,base:12,seed:624,mesa:.72,lean:3.3},
 {x:-57,z:170,rx:22,rz:16,h:21,base:13,seed:438,mesa:.55,lean:-2.9},
 {x:-9,z:199,rx:26,rz:21,h:23,base:11,seed:993,mesa:.51,lean:-5.5},
 {x:54,z:198,rx:29,rz:21,h:24,base:14,seed:748,mesa:.60,lean:-3.0},
 {x:-72,z:199,rx:28,rz:19,h:25,base:13,seed:918,mesa:.57,lean:4.9}
];
function ridge(data,p,low){
 const N=low?11:15;
 const profiles=low?[[0,1],[.31,.86],[.53,.61],[.66,.59],[.94,.37],[1,.09]]:
  [[0,1],[.13,.91],[.32,.82],[.49,.62],[.57,.58],[.72,.53],[.93,.36],[1,.11]];
 const locationNoise=Array.from({length:N},(_,i)=>n(i*923+p.seed));
 const ring=[];
 for(const [j,[level,rad]] of profiles.entries()){
  const body=j===profiles.length-1,pts=[];
  for(let i=0;i<N;i++){
   const k=i/N*Math.PI*2,theta=k+(locationNoise[i]-.5)*.24;
   const uneven=(.82+.31*locationNoise[i])*(1+.11*Math.cos(3*k+p.seed*.024));
   const flatRad=level>.62?M(rad,rad+(body?-.08:.085),p.mesa):rad;
   const foothill=(1-level)**.73,fluting=Math.sin(5*k+level*5+p.seed*.13)*(.12*foothill+.042);
   const xx=p.x+Math.cos(theta)*((flatRad+fluting)*uneven)*p.rx+level*p.lean;
   const zz=p.z+Math.sin(theta)*(flatRad+fluting*.79)*uneven*p.rz+level*(p.lean*.38);
   const serration=(locationNoise[i]-.5)*p.h*(body?.22:.075)*(level*.9+.1);
   const yy=p.base+level*p.h+serration+Math.cos(3*k+p.seed*.2)*(.16+.48*level);
   pts.push([xx,yy,zz]);
  }
  if(j){
   const prev=ring.at(-1),pal=stoneTones[(j+Math.floor(p.seed/26))%stoneTones.length];
   for(let i=0;i<N;i++){
    const k=(i+1)%N,seed=p.seed+j*359+i*31;
    const dust=j<=2?.31:j%3===0?.2:.045;
    face(data,prev[i],pts[i],pts[k],pal,seed,dust);
    face(data,prev[i],pts[k],prev[k],pal,seed+36,dust);
   }
  }
  ring.push(pts);
 }
 const top=ring.at(-1),center=[p.x+p.lean,p.base+p.h*.99,p.z+p.lean*.39];
 for(let i=0;i<N;i++)face(data,top[i],center,top[(i+1)%N],stoneTones[6],p.seed+i*873,.18);
}
function makeSky(T){
 const d=meshData();
 const planes=[
  [-290,[[ -69,[.71,.55,.37]],[18,[.86,.68,.48]],[33,[.69,.67,.62]],[56,[.38,.56,.68]],[195,[.22,.40,.61]]]],
  [290,[[ -69,[.69,.54,.42]],[18,[.75,.65,.53]],[33,[.61,.64,.65]],[56,[.38,.56,.72]],[195,[.23,.42,.67]]]]
 ];
 for(const [x,colors] of planes)for(const [y,c] of colors)vertex(d,[x,y,236],c,[0,0]);
 for(let j=1;j<5;j++)d.idx.push(j-1,j,j+5,j-1,j+5,j+4);
 return new T.Mesh(geo(T,d),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false}));
}
export function buildM21CaveLandscape(T,materials={},opts={}){
 const low=opts.low===true;
 const group=new T.Group();group.name='M21 · Canyon érodé et grandes crêtes désertiques';
 const back=meshData(),near=meshData();brokenBank(near,low);
 for(const [i,p] of ranges.entries())if(!low||i!==8&&i!==9)ridge(p.z>140?back:near,p,low);
 softenBakedNormals(near,.79);softenBakedNormals(back,.88);
 const providedMap=materials?.exteriorMap??materials?.screeMap??null;
 const shared=materials?.exteriorMaterial??null;
 const map=shared?.map??providedMap??makeScree(T);
 const mat=shared??new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide});
 const ground=new T.Mesh(geo(T,near),mat);ground.name='Canyon / escarpements et éboulis';
 const far=new T.Mesh(geo(T,back),mat);far.name='Canyon / crêtes découpées';
 const sky=makeSky(T);sky.name='Canyon / ciel et brume d’horizon';
 group.add(ground,far,sky);
 const triangles=(near.idx.length+back.idx.length+sky.geometry.index.count)/3;
 return {group,triangles,tris:triangles,textures:providedMap||shared?0:1,drawCalls:3,rayCollision:false};
}
