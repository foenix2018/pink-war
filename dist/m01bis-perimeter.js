import {limb,merge} from './geo.js';

export const WEST_CURTAIN=Object.freeze([
 {id:'nord',a:[15.85,-106.20],b:[53.07,-106.20],h:5.25},
 {id:'ouest',a:[15.85,-106.20],b:[15.85,-76.20],h:5.08},
 {id:'est arrière',a:[53.07,-106.20],b:[53.07,-89.16],h:4.48},
 {id:'est avant',a:[53.07,-85.45],b:[53.07,-76.20],h:4.48},
 {id:'retour vitrine',a:[15.85,-76.20],b:[20.92,-76.20],h:4.48},
 {id:'retour sas',a:[35.13,-76.20],b:[53.07,-76.20],h:4.48}
].map(Object.freeze));
export const WEST_TOWERS=Object.freeze([
 {id:'nord-ouest',x:16.05,z:-105.86,h:9.75,yaw:0},
 {id:'nord',x:34.29,z:-106.30,h:9.19,yaw:0},
 {id:'nord-est',x:52.98,z:-106.06,h:10.18,yaw:-Math.PI/2},
 {id:'ouest',x:15.10,z:-79.93,h:8.58,yaw:Math.PI/2}
].map(Object.freeze));
export const HORIZON_GROUNDS=Object.freeze({
 west:Object.freeze({x:44.5,z:-129.5,w:87,d:53,y:.018}),
 bridge:Object.freeze({x:109.8,z:-87,w:39.6,d:75,y:.012})
});

export function attachGroundedHorizon(T,parent,sector){
 const s=HORIZON_GROUNDS[sector],m=new T.MeshStandardMaterial({color:0x39383d,roughness:1,metalness:0,envMapIntensity:.12});
 const geo=new T.BoxGeometry(s.w,.90,s.d);geo.translate(s.x,s.y-.45,s.z);
 const ground=new T.Mesh(geo,m);ground.name='Horizon / terrain continu · '+sector;ground.receiveShadow=true;parent.add(ground);
 return ground;
}

const ink={
 cement:0x595753, pacing:0x6a655b, plinth:0x494541, edge:0x79756a, dust:0x6f655e, bunker:0x4d4d47,
 metal:0x393c3a, iron:0x5e625d, zinc:0x76776e, gasket:0x262a29, glass:0x323d40, glow:0xd9ad78
};
function surface(T,low){
 if(typeof document==='undefined')return null;
 const n=low?64:128,canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const c=canvas.getContext('2d');if(!c)return null;
 const data=c.createImageData(n,n);
 let seed=1209;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,weight=rng(),w=8*Math.sin(x/n*12.566)*Math.cos(y/n*6.283), speck=weight<.06?42*rng():0;
  const v=228+w+(weight-.5)*18-speck;data.data.set([v,v-2,v-5,255],i);
 }
 c.putImageData(data,0,0);
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=low?2:4;return map;
}
export function attachWestPerimeter(T,parent,{low=false}={}){
 const root=new T.Group();root.name='Enceinte 06 / murs et tours de guet';parent.add(root);
 const mats=[
  new T.MeshStandardMaterial({vertexColors:true,roughness:.89,map:surface(T,low)}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.35}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.08}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.48,emissive:0xff9a51,emissiveIntensity:.29})
 ];
 let seed=65129,batches;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(geo,key,k=0){
  if(geo.index){const non=geo.toNonIndexed();geo.dispose();geo=non;}
  const cp=new T.Color(ink[key]).multiplyScalar(.91+rng()*.16),count=geo.attributes.position.count;
  const rgb=new Float32Array(count*3);
  const a=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
  for(let i=0;i<count;i++){
   const height=.84+.16*Math.min(1,Math.max(0,a.getY(i)/2));
   rgb.set([cp.r*height,cp.g*height,cp.b*height],3*i);
   if(k===0&&uv){
    const along=Math.abs(n.getX(i))>Math.abs(n.getZ(i))?a.getZ(i):a.getX(i);
    uv.setXY(i,along*.48,Math.abs(n.getY(i))>.65?a.getZ(i)*.45:a.getY(i)*.45);
   }
  }
  batches[k].push([geo,rgb]);
 }
 function box(c,x,y,z,w,h,d,k=0){
  add(new T.BoxGeometry(w,h,d).translate(x,y,z),c,k);
 }
 function bar(c,a,b,r=.025,k=1){add(limb(a,b,r,r,low?5:8),c,k);}
 function wall(length,h){
  const n=Math.ceil(length/4.55),w=length/n;
  box('plinth',0,.19,0,length+.12,.83,1.08);
  box('bunker',0,h*.48,0,length,h*.96,.58);
  for(let i=0;i<n;i++){
   const x=-length*.5+(i+.5)*w;
   box(i%3?'cement':'pacing',x,h*.49,.04,w-.035,h*.885,.63);
   const p=x-w*.5+.07;
   box('plinth',p,h*.49,0,.21,h*.98,.82);
   box('edge',p,.28,.09,.38,.45,.95);
   if(!low||i%2===0)for(let k=0;k<4;k++){
    const u=p+.41+rng()*(w-.69),y=.48+rng()*1.7;
    box('dust',u,y,.359,.045+.10*rng(),.13+.34*rng(),.006);
   }
  }
  box('edge',0,h-.23,0,length+.10,.20,.89);
  box('cement',0,h+.075,0,length+.10,.34,.53);
  box('plinth',0,h+.28,0,length+.10,.10,.65);
 }
 function tower(h){
  const deck=h-2.55,roof=h-.06;
  box('plinth',0,.20,0,3.54,.70,3.29);
  box('bunker',0,deck*.47,0,2.50,deck*.97,2.25);
  for(const x of [-1.23,1.23])for(const z of [-1.11,1.11]){
   box('cement',x,deck*.48,z,.43,deck*.98,.42);
   box('pacing',x,.52,z,.57,.79,.60);
   bar('iron',[x,deck-.78,z],[x*1.30,deck-.12,z*1.38],.054);
  }
  for(const y of [deck*.36,deck*.68]){
   box('plinth',0,y,1.139,1.87,.073,.075);
   box('plinth',0,y,-1.139,1.87,.073,.075);
  }
  box('pacing',0,deck,0,3.48,.33,3.28);
  box('cement',0,deck+.26,0,3.25,.25,3.00);
  box('cement',0,deck+.64,1.36,3.19,.55,.18);
  box('cement',0,deck+.64,-1.36,3.19,.55,.18);
  for(const x of [-1.50,1.50]){
   box('cement',x,deck+.64,0,.19,.55,2.65);
   for(const z of [-1.31,1.31])box('iron',x,deck+1.39,z,.14,1.29,.135,1);
   box('glass',x,deck+1.43,0,.035,.92,2.44,2);
   box('iron',x,deck+1.42,0,.072,.99,.065,1);
  }
  for(const z of [-1.32,1.32]){
   box('glass',0,deck+1.43,z,2.75,.92,.035,2);
   for(const x of [-.54,.54])box('iron',x,deck+1.43,z,.068,.99,.080,1);
   for(const y of [deck+.96,deck+1.92])box('iron',0,y,z,3.00,.065,.09,1);
  }
  box('bunker',0,deck+1.50,-.85,1.32,1.12,.13);
  box('pacing',0,roof-.36,0,3.62,.36,3.46);
  box('metal',0,roof-.13,0,3.73,.14,3.54,1);
  box('iron',0,roof-.05,0,3.67,.055,3.49,1);
  for(const x of [.89,1.42]){
   bar('iron',[x,.16,-1.30],[x,deck+.43,-1.30],.028);
   for(const y of [.22,deck*.40,deck*.72,deck])bar('iron',[x,y,-1.30],[x,y,-1.109],.023);
  }
  for(let y=.30;y<deck+.27;y+=.31)bar('zinc',[.89,y,-1.30],[1.42,y,-1.30],.017);
  box('metal',-.83,deck+1.87,1.48,.22,.20,.24,1);
  box('glow',-.83,deck+1.86,1.607,.13,.085,.025,3);
  bar('iron',[.91,roof-.015,-.66],[.91,roof+.66,-.66],.021);
  bar('iron',[.69,roof+.41,-.66],[1.11,roof+.41,-.66],.013);
  box('glow',.91,roof+.67,-.66,.082,.070,.080,3);
 }
 function mount(name,x,z,yaw,build){
  const g=new T.Group();g.name=name;g.position.set(x,0,z);g.rotation.y=yaw;
  batches=[[],[],[],[]];build();
  batches.forEach((list,k)=>{
   if(!list.length)return;
   const geom=merge(list.map(([geo])=>geo)),rgb=new Float32Array(geom.attributes.position.count*3);let i=0;
   for(const [geo,c] of list){rgb.set(c,i);i+=c.length;geo.dispose();}
   geom.setAttribute('color',new T.BufferAttribute(rgb,3));
   const part=new T.Mesh(geom,mats[k]);part.receiveShadow=true;part.castShadow=k===0;g.add(part);
  });
  root.add(g);
 }
 for(const s of WEST_CURTAIN){
  const [x,z]=s.a,[u,v]=s.b,L=Math.hypot(u-x,v-z);
  mount('Mur · '+s.id,(u+x)*.5,(v+z)*.5,Math.atan2(z-v,u-x),()=>wall(L,s.h));
 }
 for(const s of WEST_TOWERS)mount('Tour · '+s.id,s.x,s.z,s.yaw,()=>tower(s.h));
 return root;
}
