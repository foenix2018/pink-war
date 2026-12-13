import {frontWreckSeat} from './m19bis-front-wreck-seat.js';
import {FRONT_FIXTURE_MESH} from './m19bis-front-fixture-mesh.js';
import {dressFrontDoorway} from './m19bis-front-doorways.js';
import {buildFrontDrainage} from './m19bis-front-drainage.js';
import {installFrontShelters} from './m19bis-front-shelters.js';
import {SCOUTS,BASTIONS,scoutRoot} from './m19bis-front-combat.js?v=socles-1';
import {batchOrdreHardware} from './campaign-ordre-defenses.js';
import {metricUvs} from './m19bis-front-materials.js';
import {approvedRec04Vertices} from './rec04-approved-mesh.js';
import {buildCampaignRecMesh} from './campaign-rec-mesh.js';
import {makeOrdreDefenses} from './ordre-defense-models.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {height,CITADEL_OFFSET} from './m19bis-layout.js?v=socles-1';
import {BUNKERS,WRECKS,BROKEN_COVERS,FRONT_PATH,FRONT_EXIT,bunkerWalls,segmentDistance} from './m19bis-front-plan.js?v=recon-sol-1';

const hash=i=>{const x=Math.sin(31.3+i*78.23)*69577.4;return x-Math.floor(x);};
const twopi=2*Math.PI;
function roughBillboard(T,kind){
 const c=document.createElement('canvas');c.width=c.height=128;
 const x=c.getContext('2d');x.globalCompositeOperation='lighter';
 for(let i=0;i<36;i++){
  const r=10+25*hash(6+i*7),u=64+(hash(i*7)-.5)*64,v=64+(hash(i*7+1)-.5)*(kind==='fire'?70:40);
  const g=x.createRadialGradient(u,v,0,u,v,r);
  const density=kind==='fire'? .23 :1;
  g.addColorStop(0,kind==='fire'?`rgba(255,${75+Math.floor(hash(i)*125)},26,${density})`:`rgba(255,255,255,${.035+hash(i)*.055})`);
  if(kind==='fire')g.addColorStop(.38,'rgba(250,61,9,.105)');
  g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(u-r,v-r,r*2,r*2);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function brokenSection(T,x,y,z,w,h,d,seed){
 const p=[],indices=[],uv=[];
 for(let ring=0;ring<2;ring++){
  for(let k=0;k<8;k++){
   const off=[[-.43,-.5],[.3,-.5],[.5,-.32],[.5,.30],[.33,.5],[-.37,.5],[-.5,.22],[-.5,-.27]][k];
   p.push(x+w*(off[0]+(hash(seed+k*17)-.5)*.24*ring),y+ring*h*(.56+.43*hash(seed+6+k)),z+d*(off[1]+(hash(seed+k*2)-.5)*.32*ring));
   uv.push((x+w*off[0])*.48,(z+d*off[1])*.48+ring*h*.53);
  }
 }
 for(let k=0;k<8;k++){const n=(k+1)%8;indices.push(k,k+8,n,n,k+8,n+8);}
 for(let k=1;k<7;k++)indices.push(8,9+k,8+k);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}

export function buildFront(T,root,M,{low=false,surfaces}={}){
 const group=new T.Group();group.name='19 bis / 02 Première ligne de défense';root.add(group);
 const stripe=new T.MeshBasicMaterial({color:0x9b3264});
 const lampWarm=new T.MeshBasicMaterial({color:0xf9aa59}),
       lampCore=new T.MeshBasicMaterial({color:0xffe6bd});
 const facade=surfaces.facade;
 const pallet={...M,lampWarm,lampCore,facade,concrete:surfaces.bunker,ceramic:surfaces.rubble,rust:surfaces.plate,ash:surfaces.burnt,stripe};
 const A=new Assembly();
 let pieceMount=null;
 const metre={facade:1.55,concrete:2.55,ceramic:1.75,ash:1.70,rust:2.33};
 const add=(g,m,p,ry=0)=>{
  let t=p?matrix(p,[0,ry,0]):null;
  if(pieceMount)t=t?pieceMount.clone().multiply(t):pieceMount;
  if(metre[m]){const u=metricUvs(g,t,metre[m]);A.add(u,pallet[m],null,false);u.dispose();}
  else A.add(g,pallet[m],t,false);
  g.dispose();
 };
 const box=(m,p,w,h,d,r=0,c=.08)=>add(Math.min(w,h,d)<.12?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,c,1),m,p,r);
 const rod=(m,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?5:7),m);
 const breakAt=(m,x,y,z,w,h,d,i)=>add(brokenSection(T,x,y,z,w,h,d,i),m);
 function rebar(m,x,y,z,seed){
  const a=[x,y,z],b=[x+.24*(hash(seed)-.5),y+.21+hash(seed+26)*.34,z+.09+hash(seed+18)*.21],c=[b[0]+.37*(hash(seed+2)-.5),b[1]+.17+hash(seed+3)*.35,b[2]+.32];
  rod(m,a,b,.023,.022);rod(m,b,c,.022,.021);
 }
 let fixtureTriangles=0;
 function installFixture(x,y,z,yaw,site,casts){
  for(const [material,[positions,indices]] of Object.entries(FRONT_FIXTURE_MESH)){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setIndex(indices);g.computeVertexNormals();
   const uv=new Float32Array(positions.length/3*2);
   for(let i=0;i<positions.length/3;i++){uv[i*2]=positions[i*3]*.71;uv[i*2+1]=(positions[i*3+1]+positions[i*3+2])*.71;}
   g.setAttribute('uv',new T.BufferAttribute(uv,2));
   add(g,material,[x,y,z],yaw);fixtureTriangles+=indices.length/3;
  }
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  const local=(u,v,d)=>[x+u*cos+d*sin,y+v,z-u*sin+d*cos];
  for(const side of [-1,1]){
   rod('dark',local(.81*side,0,.03),local(1.02*side,0,.027),.023);
   rod('iron',local(1.02*side,0,.027),local(1.02*side,.44,.03),.023);
   box('iron',local(1.02*side,.19,.018),.08,.055,.057,yaw,.009);
  }
  if(casts){
   const lamp=new T.PointLight(site===0?0xffbe7d:0xffce98,site===0?16:13,7.6,2);
   lamp.position.set(...local(0,-.135,.48));group.add(lamp);
  }
 }
 const doorways=[];
 for(const [j,b] of BUNKERS.entries()){
  const by=height(b.x,b.z),walls=bunkerWalls(b,by);
  // Actual open volumes. Freight doors have jambs, roof lintels and no invisible collider across the opening.
  for(const [i,w] of walls.entries()){
   if(i===5)continue;
   const cols=i===0||i>2?Math.ceil(w.hx*2/2.82):Math.ceil(w.hz*2/2.82);
   for(let k=0;k<cols;k++){
    const X=w.x+(i===0||i>2?(-1+(k+.5)*2/cols)*w.hx:0),Z=w.z+(i===1||i===2?(-1+(k+.5)*2/cols)*w.hz:0);
    const ww=i===0||i>2?w.hx*2/cols:1.02,dd=i===1||i===2?w.hz*2/cols:1.02;
    box('facade',[X,by+b.roof*.5-.24,Z],ww-.018,b.roof-.19,dd-(i===1||i===2?.018:0),0,.031);
    if((k+i+j)%3===0)breakAt('ceramic',X,by-.46,Z,Math.min(ww+.28,1.66),.43,Math.min(dd+.21,1.43),k+i*9);
   }
  }
  box('concrete',[b.x,by+b.roof-.51,b.z+b.hd+.13],b.opening+.91,.95,1.21,0,.22);
  doorways.push(dressFrontDoorway(T,b,by,height,{add,box,rod}));
  installFixture(b.x,by+b.roof-.62,b.z+b.hd+.765,0,j,!low&&j===1);
  // A second fixture faces the trench, anchored to the near bunker side.
  const side=j===0?1:-1;
  installFixture(b.x+side*(b.hw+.515),by+b.roof-.66,b.z+1.4,side*Math.PI/2,j,j===0);
  for(let k=0;k<5;k++){
   const x=b.x+(k-2)*(b.hw*.4), y=by+b.roof;
   breakAt('concrete',x,y-.35,b.z, b.hw*.47,.65+hash(k+j*9)*.35,b.hd*2.02,k+j*12);
   box('iron',[x,y-.46,b.z],.34,.32,b.hd*1.94,0,.07);
   rebar('rust',x,y+.01,b.z+b.hd,k*5+j);
  }
  rod('rust',[b.x-b.hw+.9,by+2.9,b.z-b.hd+.65],[b.x+b.hw-.9,by+2.9,b.z-b.hd+.65],.125);
  const lx=b.x+(j===0?-3.48:3.7),lz=b.z-2.9;
  box('iron',[lx,by+3.22,lz],1.50,.15,.37,0,.043);
  box('hot',[lx,by+3.13,lz],1.32,.035,.23,0,.012);
  for(const dx of [-.61,.61])rod('iron',[lx+dx,by+3.22,lz],[lx+dx,by+b.roof-.41,lz],.034);
  const lamp=new T.PointLight(j===0?0xffba8b:0xafdbf1,8.5,7,1.8);
  lamp.position.set(lx,by+3.04,lz);group.add(lamp);
 }
 for(const [i,[x,z,w,h]] of BROKEN_COVERS.entries()){
   const y=height(x,z);
   breakAt('ceramic',x,y-.24,z,w,h+.39,1.42,i*7);
   for(let k=0;k<4;k++)rebar('rust',x+(k-1.5)*w*.19,y+h*.54,z+.27,i*9+k);
   if(i===0||i===2||i===7)box('stripe',[x-w*.1,y+h*.32,z+.70],.85,.13,.025,0,0);
 }
 // Cars are torn-down hulks, not painted solid cubes.
 const fireMounts=[];
 for(const e of WRECKS){
  const {x,z}=e,w=1.38,d=2.28,{baseline,du,dv,c,s}=frontWreckSeat(e,height);
  const across=new T.Vector3(c,du,-s).normalize(),toward=new T.Vector3(s,dv,c);
  const up=toward.clone().cross(across).normalize();
  toward.crossVectors(across,up).normalize();
  pieceMount=new T.Matrix4().makeBasis(across,up,toward).setPosition(x,baseline,z);
  fireMounts.push(new T.Vector3(0,1.12,-.62).applyMatrix4(pieceMount).toArray());
  const local=(u,h,v)=>[u,h,v];
  box('ash',local(0,.35,0),2.42,.65,4.43,0,.26);
  for(const s of [-1,1]){
   for(const v of [-1.4,1.42]){
    rod('rubber',local(s*1.07,.42,v),local(s*w,.42,v),.44,.41);
    rod('iron',local(s*w,.42,v),local(s*(w+.07),.42,v),.24,.23);
    rod('dark',local(s*w,.42,v),local(s*(w+.12),.42,v),.11,.10);
   }
   rod('rust',local(s*1.14,.65,-d+.3),local(s*1.01,.71,d-.46),.12);
   rod('iron',local(s*.99,.69,-1.23),local(s*.72,1.55,-.34),.075);
   rod('rust',local(s*.92,.66,1.4),local(s*.65,1.54,.70),.08);
   rod('iron',local(s*.73,1.54,-.34),local(s*.65,1.54,.70),.10);
   box('dark',local(s*.82,.70,d-.13),.44,.29,.12,0,.035);
  }
  rod('rust',local(-.73,1.55,-.34),local(.73,1.55,-.34),.08);
  rod('iron',local(-1.18,.34,d),local(1.09,.47,d-.15),.14);
  box('rust',local(-.28,.76,-1.69),1.57,.14,.95,.14,.06);
  box('ash',local(.30,.81,-1.51),.58,.40,.65,0,.08);
  pieceMount=null;
 }
 // Fractured aggregate piles are kept out of the clear center and the bunker mouths.
 for(let i=0;i<(low?128:220);i++){
  const z=-96-hash(i*4+21)*54,x=(hash(i*4+25)-.5)*62;
  if(segmentDistance(x,z,FRONT_PATH)<2.2||BUNKERS.some(b=>Math.abs(x-b.x)<b.hw+1&&z>b.z-b.hd-.8&&z<b.z+b.hd+5.25))continue;
  const q=.19+1.22*hash(i*4+26)**2,r=.23+hash(i*4+27)*.62,y=height(x,z);
  breakAt(i%5===0?'rust':i%3?'ceramic':'ash',x,y-.16,z,q*1.76,r*q,q*1.4,i+42);
 }
 // Contracted lengths of trench revetment with exposed anchors on the shoulders.
 for(const [i,[x,z,s]] of [[-1.8,-103,-1],[9.2,-109,1],[-1.45,-118,-1],[-9,-128,-1],[2.5,-130,1],[5.7,-136,1]].entries()){
  const y=height(x,z);
  for(let k=0;k<3;k++){
   const zz=z+(k-1)*1.3,xx=x+s*k*.17,yy=height(xx,zz);
   breakAt('iron',xx,yy-.24,zz,.42,.80,1.32,i*3+k);
   rod('rust',[xx+s*.34,yy-.13,zz+.66],[xx,yy+.78,zz+.49],.059,.046);
  }
  rebar('rust',x,y+.41,z,i);
 }
 const ex=FRONT_EXIT.x+2.35,ez=FRONT_EXIT.z+.15,ey=height(ex,ez);
 box('iron',[ex,ey+.51,ez],.73,1.14,.68,0,.12);
 box('dark',[ex,ey+1.13,ez],1.06,.24,.82,0,.082);
 box('blue',[ex,ey+1.18,ez+.424],.65,.094,.026,0,0);
 for(let i=0;i<3;i++)box(i?'blue':'rose',[ex+(i-1)*.164,ey+.77,ez+.352],.07,.042,.019,0,0);
 A.build(group);
 // Give the cast faces restrained, position-aware weathering rather than repeating stains.
 for(const mesh of A.meshes)if(mesh.material===facade){
  const pos=mesh.geometry.attributes.position,colors=new Float32Array(pos.count*3);
  const bases=BUNKERS.map(b=>height(b.x,b.z));
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i);
   const id=x<0?0:1,base=bases[id];
   const damp=Math.max(0,1-(y-base+.08)/1.07);
   const variation=.95+.043*Math.sin(x*.48+z*.70)+.027*Math.sin(z*1.17-x*.81);
   const lower=variation-.16*damp;
   colors.set([lower+.014*damp,lower+.001*damp,lower-.026*damp],i*3);
  }
  mesh.geometry.setAttribute('color',new T.BufferAttribute(colors,3));
 }
 for(const q of A.items)q.geometry.dispose();A.items.length=0;

 // Local flame cards and lofted soot. The visual light is bounded to one visible wreck on low.
 const smoke=roughBillboard(T,'smoke'),fire=roughBillboard(T,'fire'),patches=[];
 const sources=[...fireMounts,...[[-16.3,-109,4.15],[19.1,-130,4.85]].map(([x,z,dy])=>[x,height(x,z)+dy,z])];
 for(const [j,[x,y,z]] of sources.entries()){
  for(let k=0;k<(low?2:3);k++){
   const flame=new T.Sprite(new T.SpriteMaterial({map:fire,color:0xffc299,transparent:true,opacity:.91,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
   flame.position.set(x+(k-1)*.48,y+.38,z);group.add(flame);patches.push([flame,x+(k-1)*.48,y,z,j*7+k,'fire']);
  }
  const n=low?3:6;
  for(let k=0;k<n;k++){
   const sprite=new T.Sprite(new T.SpriteMaterial({map:smoke,color:0x302a31,transparent:true,opacity:.45,depthWrite:false}));group.add(sprite);
   patches.push([sprite,x,y,z,j*7+k,'smoke']);
  }
  if(j===0||!low&&j<3){
   const f=new T.PointLight(0xff7632,9.0,12,1.8);f.position.set(x,y+.9,z);group.add(f);
   patches.push([f,x,y,z,j,'light']);
  }
 }
 for(let i=0;i<(low?9:17);i++){
  const x=-34+hash(i*5)*68,z=-116-hash(i*5+1)*29,y=height(x,z)+.85;
  const card=new T.Sprite(new T.SpriteMaterial({map:smoke,color:0xaeb4c6,transparent:true,depthWrite:false,opacity:.21}));
  card.position.set(x,y,z);card.scale.set(12+hash(i)*14,4.3,1);group.add(card);patches.push([card,x,y,z,i,'mist']);
 }
 // Dark wet bottom with broken magenta reflections near the source. Never a single mirror plane.
 const wet=new T.MeshStandardMaterial({color:0x2d2330,metalness:.25,roughness:.37,emissive:0x9a1d6b,emissiveIntensity:.15,vertexColors:true,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<13;i++){
  const z=-101-i*3.1+hash(i*17),x=FRONT_PATH.reduce((a,b)=>Math.abs(a[1]-z)<Math.abs(b[1]-z)?a:b)[0]+(hash(i*9)-.5)*1.42;
  if(segmentDistance(x,z,FRONT_PATH)>2.0)continue;
  const p=[x,height(x,z)+.028,z],a=[],col=[1,.72,.92];
  for(let k=0;k<12;k++){const ang=k*twopi/12,r=.49+hash(k+i*12)*.73,xx=x+Math.sin(ang)*r,zz=z+Math.cos(ang)*r*(.8+hash(i)*1.51);p.push(xx,height(xx,zz)+.026,zz);const q=.18+hash(i+k*7)*.29;col.push(q,q,q);a.push(0,k+1,(k+1)%12+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(a);g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=new T.Mesh(g,wet);m.name='02 / reflet du circuit';group.add(m);
 }
 // Projector volume approximations: translucent tapered strips with soft radial fade.
 const beamCanvas=document.createElement('canvas');beamCanvas.width=128;beamCanvas.height=128;
 const ctx=beamCanvas.getContext('2d');
 for(let y=0;y<128;y++){const r=.10+y/127*.88, g=ctx.createLinearGradient(64-r*64,0,64+r*64,0),a=.70*(1-y/128);
  g.addColorStop(0,'rgba(145,198,255,0)');g.addColorStop(.5,`rgba(174,217,255,${a})`);g.addColorStop(1,'rgba(145,198,255,0)');ctx.fillStyle=g;ctx.fillRect(64-r*64,y,r*128,1);}
 const beamTex=new T.CanvasTexture(beamCanvas);beamTex.colorSpace=T.SRGBColorSpace;
 for(const [x,y,z,dx,dz] of [[-29,16,-174,16,31],[26,18,-184,-17,36],[56,20,-186,-25,43],[85,26,-188,-20,46]]){
   const a=new T.Vector3(x,y,z+CITADEL_OFFSET+32), b=new T.Vector3(x+dx,4,z+dz),down=b.clone().sub(a);
   const spot=new T.Mesh(new T.PlaneGeometry(8,down.length()),new T.MeshBasicMaterial({map:beamTex,transparent:true,opacity:.85,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,toneMapped:false}));
   spot.position.copy(a).lerp(b,.5);spot.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),down.normalize().negate());group.add(spot);
   const l=new T.Mesh(new T.SphereGeometry(.31,8,5),M.blue);l.position.copy(a);group.add(l);
 }
 // Reuse the game's approved recon art, including its independent optic and rotor groups.
 const src=approvedRec04Vertices();
 const drones=SCOUTS.map((site,i)=>{
  const {x,y,z}=scoutRoot(site,0,i);
  const model=buildCampaignRecMesh(T,group,{x,y,z,scale:site.scale},src,{name:'ORDRE / REC-04 en patrouille',skin:0x515466,accent:0xff609d,spinPivot:[0,1.40,-.34],headPivot:[0,1.43,.31],independentHead:true});
  return {site,...model};
 });
 // Dedicated footings from the exact envelopes shared with walking collisions.
 const bastionSeats=new Assembly();
 const seat=(g,m,p)=>{bastionSeats.add(g,m,matrix(p),false);g.dispose();};
 const bastions=BASTIONS.map(site=>{
  const depth=site.top-site.foot;
  seat(bevelBox(site.hx*2,depth,site.hz*2,.09,1),surfaces.bunker,[site.x,site.foot+depth*.5,site.z]);
  seat(bevelBox(1.98,.058,1.91,.023,1),M.iron,[site.x,site.top+.029,site.z]);
  for(const u of [-.87,.87])for(const v of [-.86,.86]){
   const x=site.x+u,z=site.z+v,y=site.top+.052;
   seat(limb([x,y,z],[x,y+.067,z],.085,.073,6),M.dark,[0,0,0]);
  }

  const prop=makeOrdreDefenses(T,['turret']),model=prop.props[0];
  model.root.position.set(site.x,site.y,site.z);model.root.rotation.y=site.x<0?.41:-.43;model.root.scale.setScalar(site.scale);
  batchOrdreHardware(T,model);group.add(prop.root);return {site,prop};
 });
 bastionSeats.build(group);for(const q of bastionSeats.items)q.geometry.dispose();bastionSeats.items.length=0;
 const indicatorGeo=new T.SphereGeometry(.11,8,6),indicatorMat=new T.MeshBasicMaterial({color:0xff4b73,toneMapped:false});
 const charges=[...SCOUTS,...BASTIONS].map(site=>{
  const light=new T.Mesh(indicatorGeo,indicatorMat);light.visible=false;group.add(light);return {site,light};
 });
 let flight=[];
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const actors={
  hit(id,t,dead){
   const b=bastions.find(x=>x.site.id===id);if(!b)return;
   b.prop.hit('turret',t);
   if(dead)while(b.prop.hit('turret',t)){}
   else if(b.prop.props[0].health===0)b.prop.props[0].health=1;
  },
  reset(cleared=false){
   for(const a of bastions){a.prop.reset();if(cleared)while(a.prop.hit('turret',-1)){}}
   flight=[];for(const d of drones){d.root.visible=!cleared;for(const o of d.bundles)o.visible=true;}
  },
  sync(snapshot,t){flight=snapshot.units;
   for(const {site,light} of charges){
    const d=flight.find(u=>u.id===site.id);
    light.visible=!!(d&&d.at!==null&&d.hp>0&&snapshot.active);
    if(light.visible){light.position.set(d.aim.x,d.aim.y+.13,d.aim.z+.51);light.scale.setScalar(.52+.70*(1-Math.min(1,d.at-t)));}
   }
  }
 };
 const drainage=buildFrontDrainage(T,group,height,pallet.rust);
 const shelters=installFrontShelters(T,group,BUNKERS,height,M.dark);
 return {group,actors,ready:shelters.ready,stats:()=>({sourceConcept:2,fixtureTriangles,fixtures:BUNKERS.length*2,bunkers:BUNKERS.length,doorways,drainage,shelters:shelters.stats(),wrecks:WRECKS.length,materialBatches:A.meshes.length,drones:drones.length,bastions:bastions.length}),update(time,combatTime=time){
  const t=reduced?.matches?1:time;
  for(const [i,d] of drones.entries()){
   const u=flight.find(q=>q.id===d.site.id),body=u?.body||scoutRoot(d.site,t,i),phase=t*.54+i*2.35;
   const down=u?.deadAt!==null&&u?.deadAt!==undefined,a=down?Math.max(0,combatTime-u.deadAt):0;
   const y=down?Math.max(height(body.x,body.z)-.15,body.y-a*a*8.6):body.y;
   d.root.visible=!(down&&u.deadAt===0);
   d.root.position.set(body.x,y,body.z);
   d.root.rotation.set(down?-.13:.05*Math.cos(phase),u?.alarm?u.yaw:Math.PI+.36*Math.sin(phase),down?Math.min(.34,a):.08*Math.sin(phase));
   if(!down)d.rotate.rotation.y=combatTime*1.3;
   d.head.rotation.x=.19*Math.cos(phase*1.4);for(const q of d.bundles)if(q.userData.glow)q.visible=!down;
  }
  for(const b of bastions){
   b.prop.update(combatTime);
   const u=flight.find(q=>q.id===b.site.id),p=b.prop.props[0];
   if(u?.alarm&&u.hp>0)p.head.rotation.y=u.yaw-p.root.rotation.y;
  }
  for(const [o,x,y,z,i,k] of patches){
   if(k==='light'){o.intensity=8+2*Math.sin(t*7.7+i)+1.2*Math.sin(t*12.7+i*2);continue;}
   if(k==='mist'){o.position.x=x+Math.sin(t*.19+i)*1.95;continue;}
   if(k==='fire'){
    const a=1+.22*Math.sin(t*9.5+i*4.3)+.19*Math.sin(t*5.2+i);
    o.position.set(x+Math.sin(t*4.7+i)*.16,y+.43+a*.24,z+.15);
    o.scale.set(1.8+a*.82,1.14+a*1.62,1);o.material.opacity=.64+.29*a;
   }else{
    const a=(t*.21+hash(i*9))%1;
    o.position.set(x+a*4.7,y+.65+a*10.1,z-a*2.9);
    const scale=1.95+a*6.4;o.scale.set(scale,scale*1.13,1);o.material.opacity=.63*Math.sin(Math.PI*a);
   }
  }
 }};
}
