import {footprintContains,solidCollider,bodyOverlapsHeight} from './world-collision.js';
// Shared world-space checkpoint: machined tripod, rotating split halo and scanned crystal.
// Native TSL on WebGPU; the same geometry remains available in compatible mode.
export function checkpointPlacement(cp,game){
 const y=cp.elevation??cp.y??0;
 for(const [dx,dz]of [[1.6,0],[-1.6,0],[0,1.6],[0,-1.6],[2,2],[-2,2],[2,-2],[-2,-2],[0,0]]){
  const x=cp.x+dx,z=cp.z+dz;
  if(Math.abs((game.surfaceHeight?.(x,z,game.time,y+.3)??y)-y)>.3)continue;
  if((game.obstacles||[]).some(o=>solidCollider(o)&&!o.walkableSurface&&bodyOverlapsHeight({x,z,elevation:y+.1},o)&&footprintContains(o,x,z,.48)))continue;
  return{x,y,z};
 }
 return null;
}
function createCheckpointTerminal(T,scene){
 const root=new T.Group();root.name='Point de contrôle / borne AEGIS';root.visible=false;scene.add(root);
 const dark=new T.MeshStandardMaterial({color:0x263244,roughness:.72,metalness:.51});
 const steel=new T.MeshStandardMaterial({color:0x72838e,roughness:.50,metalness:.68});
 const gasket=new T.MeshStandardMaterial({color:0x111823,roughness:.92,metalness:.14});
 const panel=new T.MeshBasicMaterial({color:0xff4da6,toneMapped:false});
 const geos=new Set();
 const box=(size,xyz,m)=>{const g=new T.BoxGeometry(...size),mesh=new T.Mesh(g,m);geos.add(g);mesh.position.set(...xyz);root.add(mesh);};
 const foot=new T.CylinderGeometry(.30,.36,.10,12),mount=new T.Mesh(foot,dark);geos.add(foot);mount.position.y=.05;root.add(mount);
 for(const x of [-.19,.19]){
  box([.105,.96,.157],[x,.56,0],steel);
  box([.155,.10,.245],[x,.135,0],dark);
 }
 box([.46,.30,.24],[0,1.065,0],dark);
 box([.50,.065,.30],[0,1.233,0],steel);
 for(const side of [-1,1]){
  box([.385,.191,.033],[0,1.078,side*.123],gasket);
  box([.16,.038,.020],[-.077,1.123,side*.145],panel);
  box([.276,.025,.018],[0,1.053,side*.144],steel);
  box([.221,.015,.018],[-.027,1.009,side*.144],steel);
  box([.033,.033,.023],[.136,1.123,side*.146],panel);
 }
 let current='',lastTime=-Infinity,lastObstacles=null,lastPlayer=null;
 return{root,update(game){
  const cp=game?.checkpointPosition;
  if(!cp||!['playing','paused'].includes(game.state)){root.visible=false;current='';return;}
  const t=game.time||0,key=[cp.id,cp.x,cp.z,cp.elevation??cp.y,game.characterId].join(':');
  if(key!==current||t<lastTime||game.obstacles!==lastObstacles||game.player!==lastPlayer){
   const p=checkpointPlacement(cp,game);if(!p){root.visible=false;current='';return;}
   root.position.set(p.x,p.y,p.z);current=key;lastObstacles=game.obstacles;lastPlayer=game.player;root.userData.checkpoint={...cp};
  }
  root.visible=true;lastTime=t;panel.color.setHex(game.characterId==='lylu'?0x47bdff:0xff4da6);
 },dispose(){root.removeFromParent();for(const g of geos)g.dispose();for(const m of [dark,steel,gasket,panel])m.dispose();}};
}
export function createCheckpointBeacon(T,{scene,renderer,style}={}){
 if(style==='terminal')return createCheckpointTerminal(T,scene);
 const root=new T.Group();root.name='Point de contrôle / balise AEGIS';root.visible=false;scene.add(root);
 const owned=new Set(),geos=new Set(),mat=p=>{const m=new T.MeshStandardMaterial(p);owned.add(m);return m;};
 const steel=mat({color:0x66798b,metalness:.78,roughness:.36}),dark=mat({color:0x142534,metalness:.62,roughness:.65});
 const glow=new T.MeshBasicMaterial({color:0x47bdff,toneMapped:false});owned.add(glow);
 let clock=null,tint=null,holo;
 if(renderer?.backend?.isWebGPUBackend&&T.TSL){
  const S=T.TSL;clock=S.uniform(0);tint=S.uniform(new T.Color(0x47bdff));
  holo=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,blending:T.AdditiveBlending});
  const scan=S.sin(S.positionLocal.y.mul(54).sub(clock.mul(4))).mul(.5).add(.5).pow(12);
  const rim=S.float(1).sub(S.abs(S.normalWorld.dot(S.cameraPosition.sub(S.positionWorld).normalize()))).pow(2);
  holo.colorNode=tint.mul(S.float(.8).add(scan.mul(1.6)).add(rim));holo.opacityNode=S.float(.12).add(rim.mul(.45)).add(scan.mul(.3));
 }else holo=new T.MeshBasicMaterial({color:0x47bdff,transparent:true,opacity:.34,wireframe:false,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 owned.add(holo);
 const add=(geo,m,x=0,y=0,z=0,parent=root)=>{geos.add(geo);const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o;};
 add(new T.CylinderGeometry(.42,.49,.09,48),dark,0,.045);
 add(new T.CylinderGeometry(.33,.38,.035,48),steel,0,.108);
 for(let i=0;i<3;i++){
  const a=i*Math.PI*2/3,foot=add(new T.BoxGeometry(.16,.12,.4),steel,Math.sin(a)*.29,.12,Math.cos(a)*.29);foot.rotation.y=a;
  const fin=add(new T.CylinderGeometry(.025,.07,.64,5),dark,Math.sin(a)*.34,.45,Math.cos(a)*.34);fin.rotation.z=Math.sin(a)*-.14;fin.rotation.x=Math.cos(a)*.14;
  add(new T.SphereGeometry(.04,8,6),glow,Math.sin(a)*.34,.79,Math.cos(a)*.34);
 }
 const halo=new T.Group();halo.position.y=1.05;root.add(halo);
 for(let i=0;i<3;i++){const arc=add(new T.TorusGeometry(.47,.014,6,28,Math.PI*.47),glow,0,0,0,halo);arc.rotation.set(Math.PI/2,0,i*Math.PI*2/3);}
 const crystal=add(new T.OctahedronGeometry(.25,0),holo,0,1.13);crystal.scale.y=1.8;
 const edges=add(new T.OctahedronGeometry(.255,0),glow,0,1.13);edges.scale.y=1.8;edges.material=new T.MeshBasicMaterial({color:0x47bdff,wireframe:true,toneMapped:false});owned.add(edges.material);
 let current='',lastTime=-Infinity,lastObstacles=null,lastPlayer=null;
 return{root,update(game,dt){
  const cp=game?.checkpointPosition;if(!cp||!['playing','paused'].includes(game.state)){root.visible=false;current='';return;}
  const key=[cp.id,cp.x,cp.z,cp.elevation??cp.y,game.characterId].join(':');
  const t=game.time||0;
  if(key!==current||t<lastTime||game.obstacles!==lastObstacles||game.player!==lastPlayer){const p=checkpointPlacement(cp,game);if(!p){current='';root.visible=false;return;}root.position.set(p.x,p.y,p.z);current=key;lastObstacles=game.obstacles;lastPlayer=game.player;root.userData.checkpoint={...cp};}
  root.visible=true;lastTime=t;const color=game.characterId==='lylu'?0x47bdff:0xff4da6;
  glow.color.setHex(color);edges.material.color.setHex(color);if(tint)tint.value.setHex(color);else holo.color.setHex(color);if(clock)clock.value=t;
  crystal.rotation.y=edges.rotation.y=t*.5;halo.rotation.y=-t*.4;
 },dispose(){root.removeFromParent();for(const g of geos)g.dispose();for(const m of owned)m.dispose();}};
}
