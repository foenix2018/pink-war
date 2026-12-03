import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {INTERCHANGE_SHOW as SITE,INTERCHANGE_SECTIONS as SECTIONS,interchangeAt} from './m03-interchange.js';

export function createInterchangeArt(T,world,{low=false,M,characterId='ghju'}={}){
 const root=new T.Group();root.name='M03 / bretelle hors voie · scène de séparation';world.add(root);
 const opposite=characterId==='lylu'?'ghju':'lylu',tint=opposite==='ghju'?0xff68b0:0x65b7ff;
 const mats=[],geos=new Set(),sections=[],tmp=new T.Object3D();
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?8:12);geos.add(box);geos.add(cyl);
 const pbr=(color,r=.63,m=.21)=>{const a=new T.MeshStandardMaterial({color,roughness:r,metalness:m});mats.push(a);return a;};
 const frame=pbr(0x536575,.42,.71),road=pbr(0x353942,.95,.07),stone=pbr(0x777e81,.88,.015),gutter=pbr(0x3e454b,.57,.45),rock=pbr(0x776a64,.91,.11),rail=pbr(0x87939d,.44,.69);
 const dashed=pbr(0xcac0a6,.91,.03);
 const hazard=new T.MeshBasicMaterial({color:0xe49363,toneMapped:false});mats.push(hazard);
 stone.side=T.DoubleSide;
 if(M?.concrete?.map){stone.map=M.concrete.map;stone.normalMap=M.concrete.normalMap;stone.roughnessMap=M.concrete.roughnessMap;}
 if(M?.asphalt?.map)road.map=M.asphalt.map;
 const groups=()=>new Map();
 function add(g,geo,mat,xyz,s,q){
  if(!g.has(mat))g.set(mat,[]);
  tmp.position.set(...xyz);tmp.scale.set(...s);
  if(q)tmp.quaternion.copy(q);else tmp.quaternion.identity();tmp.updateMatrix();
  g.get(mat).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(tmp.matrix));
 }
 const slab=(g,m,x,y,z,w,h,d)=>add(g,box,m,[x,y,z],[w,h,d]);
 function bar(g,a,b,w,d,m,geo=box){
  const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
  add(g,geo,m,a.map((v,i)=>(v+b[i])/2),[w,v.length(),d],q);
 }
 function contours(w,sliver,f){
  const left=-w*.5,right=w*.5,points=[[left,-2.36],[right,-2.33],[right-(f?.46:0),-.76],[right+(f?.13:0),.38],[right,.89],[right-(f?.13:0),2.33],[left,2.24],[left+(sliver?.18:0),.88],[left-(sliver?.14:0),-.46]];
  const xyz=[],indices=[],uv=[];
  for(const [j,y] of [0,-.64,-.91].entries()){
   const scale=j===2?.87:j===1?.93:1;
   for(const [x,z] of points){xyz.push(x*scale,y,z*scale);uv.push(x*.21,z*.21);}
  }
  const n=points.length;
  for(let i=1;i<n-1;i++){indices.push(0,i,i+1,2*n,2*n+i+1,2*n+i);}
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const k=(i+1)%n,base=n*j;indices.push(base+i,base+k,base+i+n,base+k,base+k+n,base+i+n);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
 }
 function emit(g,parent){
  for(const [m,list] of g){
   const geo=mergeGeometries(list);list.forEach(g=>g.dispose());if(!geo)continue;
   geos.add(geo);const o=new T.Mesh(geo,m);o.name='Bretelle / finitions groupées';parent.add(o);
  }
 }
 const still=groups();
 for(const x of [103.9,122.7,129.15]){
  slab(still,gutter,x,.34,SITE.z,1.88,.68,2.63);
  const a=[x,.66,SITE.z],b=[x,7.63,SITE.z];
  bar(still,a,b,.58,1.24,stone);
  for(const s of [-1,1]){
   bar(still,[x,7.25,SITE.z+s*.18],[x,9.20,SITE.z+s*1.52],.49,.47,stone);
   slab(still,gutter,x,9.35,SITE.z+s*1.47,1.11,.26,.61);
   slab(still,rail,x,9.58,SITE.z+s*1.47,1.46,.17,.69);
  }
 }
 for(const s of [-1,1]){
  const z=SITE.z+s*2.7;
  bar(still,[104.35,9.92,z],[103.74,16.42,z],.086,.096,frame,cyl);
  bar(still,[103.74,16.42,z],[104.2,17.04,z-s*1.3],.057,.069,frame);
  slab(still,hazard,104.25,17.02,z-s*1.29,.21,.072,.15);
  bar(still,[123.61,9.8,z],[123.58,14.38,z],.059,.071,frame,cyl);
 }
 emit(still,root);
 for(const [i,s] of SECTIONS.entries()){
  const rootPiece=new T.Group();rootPiece.position.set(s.x,SITE.y,SITE.z);rootPiece.name=s.id;root.add(rootPiece);
  const g=groups(),body=contours(s.w,i===3,s.falls);
  add(g,body,stone,[0,0,0],[1,1,1]);body.dispose();
  slab(g,road,0,.026,0,s.w-.18,.065,4.27);
  for(const side of [-1,1]){
   const z=side*2.18;
   slab(g,gutter,0,.06,z,s.w-.12,.17,.31);
   bar(g,[-s.w*.5+.14,.77,z],[s.w*.5-.16,.77,z],.058,.09,rail);
   bar(g,[-s.w*.5+.14,.48,z],[s.w*.5-.16,.48,z],.048,.078,frame);
   bar(g,[-s.w*.5+.12,-.49,z*.88],[s.w*.5-.13,-.49,z*.88],.083,.095,frame);
   for(let x=-s.w*.5+.31;x<s.w*.5-.16;x+=1.02){
    bar(g,[x,.14,z],[x+.08,.82,z],.034,.06,rail);
    if(Math.round(x*1.9)%3===0)slab(g,hazard,x,.62,z+.057,.14,.059,.03);
   }
   for(let x=-s.w*.47;x<s.w*.44;x+=.96){
    slab(g,frame,x,-.762,z*.7,.056,.177,.79);
    bar(g,[x,-.70,z*.71],[x+.38,-.50,z*.88],.044,.05,frame);
   }
  }
  for(let x=-s.w*.42;x<s.w*.43;x+=1.41)slab(g,dashed,x,.069,0,.52,.008,.075);
  if(s.falls){
   for(const k of [-1.4,-.78,-.26,.55,1.38])bar(g,[-s.w*.5-.19,-.23,k],[-s.w*.5+.18,-.21,k-.08],.022,.025,rail,cyl);
   slab(g,rock,s.w*.34,-.143,1.23,s.w*.29,.219,.43);
  }
  emit(g,rootPiece);sections.push({mesh:rootPiece,s});
 }
 const dimCanvas=document.createElement('canvas');dimCanvas.width=dimCanvas.height=128;
 const c=dimCanvas.getContext('2d'),g=c.createRadialGradient(64,64,3,64,64,62);
 for(const [i,v] of [[0,'#d7c6bb'],[.47,'#d7c6bb99'],[.74,'#c7a69d40'],[1,'#c7a69d00']])g.addColorStop(i,v);
 c.fillStyle=g;c.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(dimCanvas);map.colorSpace=T.SRGBColorSpace;
 const dustMaterial=new T.MeshBasicMaterial({map,color:0x929ca6,transparent:true,opacity:.32,depthWrite:false,forceSinglePass:true});
 mats.push(dustMaterial);
 const puff=new T.PlaneGeometry(1,1);geos.add(puff);
 const puffs=Array.from({length:low?7:13},(_,i)=>{
  const o=new T.Mesh(puff,dustMaterial);o.visible=false;o.renderOrder=2;root.add(o);return o;
 });
 const chunksG=new T.DodecahedronGeometry(1,0);geos.add(chunksG);
 const fragments=new T.InstancedMesh(chunksG,rock,low?15:32);fragments.name='Bretelle / éclats scénarisés';root.add(fragments);fragments.frustumCulled=false;
 const façade=new T.PointLight(0xffc594,84,21,2);façade.position.set(105.4,12.4,-59.5);root.add(façade);
 const rim=new T.PointLight(tint,0,5.3,1.8);root.add(rim);
 let loaded=false,disposed=false,soldier=null,last=null,staged=null,from=null;
 const ready=import('./level2-player.js').then(({installPinkWarsSoldier})=>installPinkWarsSoldier(T,world,opposite)).then(async r=>{
  if(disposed){r.dispose();return;}
  soldier=r;soldier.model.root.name='Shadow Unit / silhouette de l’autre bretelle';soldier.model.root.visible=false;
  await Promise.all([r.model.shadowUnit.gear.ready,r.model.shadowUnit.suit.ready]);
  if(disposed)return;loaded=true;
 }).catch(e=>console.warn('N03 / silhouette de la bretelle',e));
 function trigger(t){if(from!==null||staged===true)return;from=t;}
 function restore(broken,t){from=null;staged=!!broken;update(t,0,null,{broken});}
 function update(time,dt,eye,{broken=false,reduced=false,player}={}){
  const age=from===null?null:Math.max(0,time-from),cue=interchangeAt(age,{collapsed:broken||staged,characterId,reduced});
  const visible=!player||player.x>52&&player.z<-33;
  root.visible=visible;façade.intensity=cue.done?32:84;
  for(const [i,{mesh,s}] of sections.entries()){
   const f=cue.segments[i];mesh.position.set(s.x+(s.falls?Math.abs(f.turn)*.62:0),SITE.y-f.drop,SITE.z+f.depth);
   mesh.rotation.set(f.turn*.19,0,-f.turn);
  }
  const tim=age??0;
  dustMaterial.opacity=.46*cue.dust;
  for(const [i,o] of puffs.entries()){
   o.visible=visible&&cue.dust>.005;
   if(!o.visible)continue;
   const drift=reduced?0:tim*.31,profile=1+(i%3)*.52;
   o.position.set(105.4+i*.83+drift+Math.cos(i*21.6)*1.85,2.05+(i%4)*1.27+Math.min(4.4,tim*.53),SITE.z+Math.sin(i*3.91)*(2.1+tim*.16));
   if(eye?.quaternion)o.quaternion.copy(eye.quaternion);
   o.scale.set((3.75+tim*.59)*profile,(2.75+tim*.37)*profile,1);
  }
  fragments.visible=visible&&cue.impact&&!reduced;
  if(fragments.visible){
   for(let i=0;i<fragments.count;i++){
    const q=(i*.713)%1,p=(i*.459)%1,a=Math.max(0,tim-.74-((i%5)*.12));
    tmp.position.set(106.5+q*10.4+(p-.26)*a,Math.max(.15,SITE.y-.4-i%3*.34-2.96*a*a),SITE.z+Math.sin(i*7.9)*(.78+a*.63));
    tmp.rotation.set(i+a*2.25,i*.71+a,2*i-a);tmp.scale.setScalar(.17+q*.53);tmp.updateMatrix();fragments.setMatrixAt(i,tmp.matrix);
   }
   fragments.instanceMatrix.needsUpdate=true;
  }
  if(soldier){
   const m=soldier.model,o=m.root;
   o.visible=visible&&cue.contact&&loaded;
   if(o.visible){
    o.position.set(cue.heroX,SITE.y+.06,SITE.z+.54);
    o.rotation.y=.94+(reduced?0:Math.min(tim*.077,.46));
    m.animate(time,tim<5.1&&!reduced,0,0,0,Math.max(dt,.016),{unarmed:true});
    m.gun.visible=false;
    rim.position.set(o.position.x-1,SITE.y+2.35,o.position.z+1.6);rim.intensity=18;
   }else rim.intensity=0;
  }
  last={loaded,active:cue.active,collapsed:cue.done,actor:!!soldier?.model.root.visible,hero:cue.hero,
   visible,segments:sections.length,dust:+cue.dust.toFixed(2),age};
  if(cue.done&&!cue.active&&from!=null){from=null;staged=true;}
 }
 update(0,0,null);
 return{ready,trigger,restore,update,stats:()=>last,dispose(){disposed=true;soldier?.dispose();root.removeFromParent();fragments.dispose();map.dispose();for(const m of mats)m.dispose();for(const g of geos)g.dispose();}};
}
