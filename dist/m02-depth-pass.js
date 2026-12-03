import {merge} from './geo.js';

const settings=Object.freeze({
 marche:{pair:[-25,8],height:6.48,width:.69,face:'brick',band:1.04},
 dispensaire:{pair:[14.3,25.9],height:2.96,width:.34,face:'ivory',band:.81},
 couloir:{pair:[13.4,39.1],height:2.77,width:.23,face:'ivory',band:.52},
 radio:{pair:[29.8,38.3],height:2.82,width:.38,face:'technical',band:.88},
 'monte-charge':{pair:[41.25,44.7],height:2.77,width:.25,face:'technical',band:.74},
 tour:{pair:[-8.5,9.3],height:6.22,width:.80,face:'helix',band:.87},
 coffre:{pair:[-36.5,-17],height:4.15,width:.52,face:'technical',band:.95},
 quai:{pair:[18.1,42.4],height:7.25,width:1.17,face:'freight',band:1.15},
});
export function m02DepthPlan(rooms,obstacles,skylight){
 const ducts=[],wallBands=[];
 for(const r of rooms){
  const cfg=settings[r.id];if(!cfg)continue;
  for(const x of cfg.pair){
   const z1=r.z1+1.15,z2=r.z2-1.15;
   if(r.id==='marche'&&x-cfg.width/2<skylight.x2&&x+cfg.width/2>skylight.x1&&z1<skylight.z2&&z2>skylight.z1)continue;
   ducts.push({id:r.id,x,z:(z1+z2)/2,z1,z2,y:cfg.height,w:cfg.width,ceiling:r.ceiling,lining:cfg.face});
  }
  for(const o of obstacles.filter(o=>o.extension&&o.kind==='wall'&&(o.y||0)===0&&o.height>2.65)){
   const wide=o.hx>o.hz,along=wide?'x':'z',across=wide?'z':'x',span=wide?o.hx:o.hz,depth=wide?o.hz:o.hx;
   const lo=wide?r.x1:r.z1,hi=wide?r.x2:r.z2,front=wide?r.z1:r.x1,back=wide?r.z2:r.x2;
   let side=0;
   if(Math.abs(o[across]-front)<.07)side=1;
   if(Math.abs(o[across]-back)<.07)side=-1;
   if(!side)continue;
   const a=Math.max(o[along]-span+.21,lo+.60),b=Math.min(o[along]+span-.21,hi-.60);
   if(b-a<1.38)continue;
   wallBands.push({room:r.id,side,wide,normal:o[across]+side*depth,a,b,face:cfg.face,band:cfg.band});
  }
 }
 return {ducts,wallBands};
}
// Close only the visible gaps between background buildings; no new walkable footprint.
export function m02SkylineTier(x,z,w,h,i){
 const variant=i%4,cap=variant===0?2.3:variant===1?4.7:3.3;
 return {
  plinth:{x,y:1.2,z,w:w+1.45,h:2.55,d:w+1.45},
  trunk:{x,y:h*.435-.13,z,w,h:h*.87,d:w*(variant===1?.83:1)},
  crown:{x:x+w*.08,y:h*.87+cap*.5,z:z-w*.07,w:w*.67,h:cap,d:w*.75},
  rail:{x,y:h*.87+.055,z,w:w+1.05,h:.41,d:w+1.05},
  stacks:variant<2?[{x:x+w*.22,y:h*.87+cap+2.85,z:z-w*.16,w:.62,h:5.7,d:.61}]:[],
 };
}

export function createM02DepthPass(T,parent,rooms,obstacles,skylight,{low=false}={}){
 const group=new T.Group();group.name='M02 / profondeur et réseaux visibles';parent.add(group);
 const P=m02DepthPlan(rooms,obstacles,skylight),materials=[],maps=[],bins=new Map();
 const make=(color,roughness=.91,metalness=.1)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});materials.push(m);return m;};
 const join=make(0x596877,.70,.41),edge=make(0x879697,.78,.35),vent=make(0x222e35,.86,.27);
 const skins={brick:make(0xb9a893),ivory:make(0x8daba8,.86,.08),technical:make(0x3f5362,.72,.26),helix:make(0x738a99,.64,.28),freight:make(0x625448,.90,.24)};
 let loaded=false;
 new T.TextureLoader().load('./assets/cc0-m02-env/bas-niveaux-brique-humide.webp',t=>{
  t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:4;skins.brick.map=t;skins.brick.needsUpdate=true;maps.push(t);loaded=true;
 });
 function box(m,x,y,z,w,h,d){
  if(Math.min(w,h,d)<.002)return;
  const g=new T.BoxGeometry(w,h,d);
  if(m===skins.brick){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4);uv.setXY(i,uv.getX(i)*(f<2?d:w)/1.34,uv.getY(i)*(f===2||f===3?d:h)/1.34);}}
  g.translate(x,y,z);if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);
 }
 for(const d of P.ducts){
  const H=d.id==='couloir'||d.id==='monte-charge'?.13:d.id==='marche'||d.id==='quai'?.45:.24;
  box(vent,d.x,d.y,d.z,d.w,H,d.z2-d.z1);
  box(skins[d.lining],d.x,d.y-H*.5-.045,d.z,d.w*.83,.067,d.z2-d.z1-.09);
  for(let z=d.z1+.65;z<d.z2-.44;z+=low?2.84:2.1){
   box(edge,d.x,d.y,z,d.w+.104,H+.082,.086);
   const bridge=d.ceiling-(d.y+H/2);
   if(bridge>.04)for(const q of [-1,1])box(join,d.x+q*d.w*.23,d.y+H/2+bridge/2,z,.06,bridge,.066);
   for(let i=0;i<4;i++)box(vent,d.x,d.y-H*.5-.077,z+(i-1.5)*.064,d.w*.53,.018,.024);
  }
 }
 for(const p of P.wallBands){
  const mat=skins[p.face],B=(m,u,y,w,h,t)=>box(m,p.wide?u:p.normal+p.side*(.023+t/2),y,p.wide?p.normal+p.side*(.023+t/2):u,p.wide?w:t,h,p.wide?t:w);
  const n=Math.max(1,Math.ceil((p.b-p.a)/(low?4.55:3.60))),step=(p.b-p.a)/n;
  for(let i=0;i<n;i++){
   const u=p.a+(i+.5)*step;
   B(mat,u,p.band*.53,step-.07,p.band,.035);
   B(edge,u,p.band+.071,step-.052,.059,.074);
   B(join,u,p.band*.21,step-.09,.06,.049);
   if(p.face!=='brick')for(const s of [-1,1])B(vent,u+s*(step/2-.157),p.band*.73,.045,.044,.055);
   else if(i%2===0)B(vent,u,p.band*.61,step*.56,.08,.026);
  }
 }
 let count=0,triangles=0;
 for(const [m,parts] of bins){
  count+=parts.length;
  const g=merge(parts),o=new T.Mesh(g,m);o.userData.noWorldShadow=true;o.receiveShadow=true;group.add(o);triangles+=g.attributes.position.count/3;
  parts.forEach(g=>g.dispose());
 }
 return {stats:()=>({batches:bins.size,pieces:count,triangles,ducts:P.ducts.length,wallBands:P.wallBands.length,loaded})};
}
