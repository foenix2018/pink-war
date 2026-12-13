import {limb,merge} from './geo.js';

// Metres, exact centre of the moving Archives leaves. These are fixed fittings;
// columns stay outside the playable opening x=117.78–120.52.
export const GREENHOUSE_ENTRY=Object.freeze({x:119.15,z:-41.51,left:117.48,right:120.82});
const color={stone:0x9d9890,seal:0x363c3b,steel:0x64837b,steelDark:0x465f56,
 zinc:0x959b91,copper:0x857864,glass:0xb4ccc0,light:0xd9e8d2};

export function attachGreenhouseEntrance(T,building,{low=false}={}){
 const group=new T.Group();group.name='Grande Serre / entrée et pignon vitré';building.add(group);
 const batches=[[],[],[],[]],materials=[
  new T.MeshStandardMaterial({vertexColors:true,roughness:.79}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.60,metalness:.27}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.42,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.44,emissive:0xd7e9bc,emissiveIntensity:.32})
 ];
 const {x,z,left,right}=GREENHOUSE_ENTRY;
 function add(geo,c,k){
  if(geo.index){const a=geo.toNonIndexed();geo.dispose();geo=a;}
  const cp=new T.Color(color[c]),p=geo.attributes.position,rgb=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const tone=.89+.09*Math.sin(p.getX(i)*3.11+p.getY(i)*1.13+p.getZ(i)*2.22)**2;
   rgb.set([cp.r*tone,cp.g*tone,cp.b*tone],3*i);
  }
  batches[k].push([geo,rgb]);
 }
 function box(c,u,y,w,dx,h,d,k=0){add(new T.BoxGeometry(dx,h,d).translate(u,y,w),c,k);}
 const bar=(c,a,b,r=.028,k=1)=>add(limb(a,b,r,r,low?5:7),c,k);
 const pipe=(c,pts,r=.028,k=1)=>pts.slice(1).forEach((q,i)=>bar(c,pts[i],q,r,k));
 function pane(a,b,c,d){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([a,b,c,a,c,d].flat(),3));
  g.computeVertexNormals();add(g,'glass',2);
 }
 // Twin structural collars hug the old concrete and keep the gate faces free.
 for(const u of [left,right]){
  box('stone',u,.15,z,.449,.29,.68);
  box('steelDark',u,1.81,z,.262,3.55,.615,1);
  box('seal',u,1.84,z-.348,.297,3.58,.074);
  box('steel',u,1.84,z-.397,.224,3.49,.059,1);
  box('zinc',u,1.80,z+.363,.284,3.47,.062,1);
  for(const yy of [.40,1.37,2.44,3.33]){
   box('steelDark',u,yy,z-.432,.32,.034,.030,1);
   bar('zinc',[u+.075,yy,z-.447],[u+.075,yy,z-.474],.020);
  }
 }
 box('steelDark',x,3.48,z,3.66,.225,.66,1);
 for(const side of [-1,1]){
  const w=z+side*.363;
  box('zinc',x,3.507,w,3.65,.114,.081,1);
  box('seal',x,3.399,w,3.41,.054,.072);
  for(const u of [x-.91,x+.91]){
   box('steelDark',u,3.335,w,1.106,.084,.173,1);
   box('light',u,3.295,w,1.012,.025,.104,3);
  }
 }
 // Maintenance fittings on the greenhouse side. Nothing in the aisle or the
 // swept volume of the existing sliding leaves.
 const w=z+.232;
 for(const [u,side] of [[116.15,-1],[122.15,1]]){
  box('steelDark',u,1.52,w,.94,1.18,.24,1);
  box('steel',u,1.54,w+.139,.835,1.023,.053,1);
  box('seal',u,1.97,w+.169,.673,.058,.027);
  for(const v of [-.357,.357])for(const y of [1.102,1.96])bar('zinc',[u+v,y,w+.166],[u+v,y,w+.196],.019);
  pipe('zinc',[[u+side*.228,1.285,w+.166],[u+side*.228,1.285,w+.224],[u+side*.228,1.464,w+.224],[u+side*.228,1.464,w+.166]],.018);
  pipe('copper',[[u-side*.205,.92,w],[u-side*.205,.58,w],[u-side*.347,.43,w],[u-side*.74,.43,w]],.042);
  pipe('steel',[[u+side*.164,2.099,w],[u+side*.164,2.560,w],[u+side*.365,2.751,w],[u+side*.979,2.751,w]],.037);
  for(const yy of [2.28,2.52])box('zinc',u+side*.164,yy,w-.041,.161,.037,.172,1);
 }
 // Glazed return mounted above the concrete, braced into the first roof rib.
 const arch=u=>5.39+Math.sqrt(Math.max(0,1-((u-119.2)/9)**2))*4.40;
 const v=[110.68,111.94,113.32,114.72,116.15,117.62,119.12,120.64,122.11,123.57,125.06,126.55,128.04];
 const y0=4.75,f=-41.52;
 box('steelDark',119.36,y0,f,17.41,.161,.345,1);
 for(let i=0;i<v.length-1;i++){
  const a=v[i],b=v[i+1],A=arch(a),B=arch(b);
  bar('steelDark',[a,A,f],[b,B,f],.097);
  bar('zinc',[a,A-.105,f+.146],[b,B-.105,f+.146],.032);
  bar('steelDark',[a,y0,f],[a,A,f],.050);
  bar('zinc',[a,A-.13,f],[a,A-.13,-41.24],.036);
  const u=a+.042,t=b-.042;
  if(i===5||i===6){
   // Pair of high ventilating panels, slats are short and visibly bolted.
   const m=(u+t)/2;
   box('steelDark',m,6.574,f,t-u,.87,.15,1);
   for(let j=0;j<5;j++)box('steel',m,6.274+j*.151,f+.093,t-u-.082,.043,.095,1);
   pane([u,y0+.093,f],[t,y0+.093,f],[t,6.095,f],[u,6.095,f]);
   pane([u,7.045,f],[t,7.045,f],[t,arch(t)-.132,f],[u,arch(u)-.132,f]);
  }else if(i===3||i===10){
   pane([u,y0+.093,f],[t,y0+.093,f],[t,y0+1.49,f],[u,arch(u)-.132,f]);
  }else{
   pane([u,y0+.093,f],[t,y0+.093,f],[t,arch(t)-.132,f],[u,arch(u)-.132,f]);
  }
 }
 bar('steelDark',[128.04,y0,f],[128.04,arch(128.04),f],.050);
 for(let k=0;k<batches.length;k++){
  const batch=batches[k];if(!batch.length)continue;
  const g=merge(batch.map(([q])=>q)),rgb=new Float32Array(g.attributes.position.count*3);
  let off=0;for(const [q,d] of batch){rgb.set(d,off);off+=d.length;q.dispose();}
  g.setAttribute('color',new T.BufferAttribute(rgb,3));
  const mesh=new T.Mesh(g,materials[k]);mesh.name=['Soubassement et joints','Ossature et conduites','Pignon vitré de la serre','Éclairage de seuil'][k];mesh.castShadow=false;mesh.receiveShadow=k<2;group.add(mesh);
 }
 return group;
}
