import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {ridge06,mountainHorizon} from './campaign-massif-sculpt.js?v=cretes-1';
import {CAMPAIGN_EXTERIORS,createBeddingGrade} from './campaign-exterior-profiles.js?v=1';
import { radialGround } from './chapter-horizon.js';
import {boxUV} from './blender-models.js';
import {Assembly} from './geo.js';
import {createPylonMeshes} from './m06-horizon-pylons.js';
export const FOUNDRY_RAIL_HEAD=7.562;
// CHAPITRE 06 — what lies beyond the foundry fence: relief, ridges, forest, a working industrial skyline and a late-afternoon
// sky. The play area is flat inside ±112 m (the asphalt plane of m06-art.js); beyond it the ground rises into a quarry rim,
// slag heaps and wooded hills, with three layers of ridges lost in haze, cooling towers and chimneys breathing smoke, a
// refinery with a flare, a pylon line, a freight train on its embankment, and a low sun with clouds. All of it is static
// geometry or a few instanced meshes animated on the CPU (smoke, flare, train, aviation lights): the cost is a handful of
// draw calls, none of it casts shadows, and `low` thins the forest, the smoke and the terrain grid.
const TAU = Math.PI * 2;
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Value noise on an integer lattice (deterministic), summed over octaves.
function makeNoise(seed) {
  const r = seeded(seed), table = Float32Array.from({ length: 1024 }, () => r());
  const at = (i, j) => table[((i * 73856093) ^ (j * 19349663)) & 1023];
  const n = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    return at(i, j) * (1 - u) * (1 - v) + at(i + 1, j) * u * (1 - v) + at(i, j + 1) * (1 - u) * v + at(i + 1, j + 1) * u * v; };
  return (x, z, oct = 4) => { let s = 0, a = .5, f = 1; for (let k = 0; k < oct; k++) { s += a * n(x * f, z * f); a *= .5; f *= 2.03; } return s; };
}
export const PLAY_HALF = 112;                       // flat ground, metres from the centre
const HEAPS = Object.freeze([[-175, 95, 34, 20], [190, -120, 40, 24], [-150, -200, 30, 18], [210, 150, 26, 16], [20, -230, 36, 20]]); // x, z, radius, height

// A broad, soft-sided cutting stops the slope from crossing the running rails.
// It ends behind each masonry portal so that the original hillside covers the disappearing freight.
export function gradeFreightTerrain(x,z,h){
 const cross=Math.abs(z-150),side=1-smooth(5.15,16,cross);
 const west=smooth(203,191,-x)*smooth(143,171,-x);
 const east=smooth(200,188,x)*smooth(143,170,x);
 const cut=Math.max(west,east)*side;
 return h>7.06?h+(7.06-h)*cut:h;
}
export function classifyFoundryConifers(placements,low=false){
 const budget=low?26:86, maxDistance=low?78:106;
 const far=(p)=>Math.hypot(Math.max(0,Math.abs(p.x)-PLAY_HALF),Math.max(0,Math.abs(p.z)-PLAY_HALF));
 const close=new Set(placements.map((p,i)=>({i,d:far(p)})).filter(a=>a.d<=maxDistance).sort((a,b)=>a.d-b.d||a.i-b.i).slice(0,budget).map(p=>p.i));
 return placements.map((p,i)=>({...p,near:close.has(i),variant:((Math.imul(i+7,0x9e3779b1)>>>0)%3)}));
}
// Match the exact triangles of radialGround, not the smoother noise function.
export function radialMeshHeight(positions,segments,rings,x,z){
 const step=TAU/segments,theta=(Math.atan2(z,x)+TAU)%TAU;
 const j=Math.min(segments-1,Math.floor(theta/step)),next=(j+1)%segments,mid=(j+.5)*step;
 const chord=(x*Math.cos(mid)+z*Math.sin(mid))/Math.cos(step*.5);
 if(chord>positions.getX((rings-1)*segments)+1e-5)return null;
 let lo=0,hi=rings-1;
 while(lo<hi){const k=(lo+hi)>>1;if(positions.getX(k*segments)<chord)lo=k+1;else hi=k;}
 const tri=(a,b,c)=>{
  const ax=positions.getX(a),az=positions.getZ(a),bx=positions.getX(b)-ax,bz=positions.getZ(b)-az;
  const cx=positions.getX(c)-ax,cz=positions.getZ(c)-az,vx=x-ax,vz=z-az;
  const d=bx*cz-bz*cx;if(Math.abs(d)<1e-9)return null;
  const u=(vx*cz-vz*cx)/d,v=(bx*vz-bz*vx)/d,w=1-u-v;
  if(Math.min(u,v,w)<-1e-5)return null;
  return w*positions.getY(a)+u*positions.getY(b)+v*positions.getY(c);
 };
 if(lo===0)return tri(rings*segments,next,j);
 const inner=(lo-1)*segments,outer=lo*segments;
 return tri(inner+j,inner+next,outer+j)??tri(inner+next,outer+next,outer+j);
}
export function refineryFooting(sample,x,z,w,d,yaw,kind='rect'){
 const ca=Math.cos(yaw),sa=Math.sin(yaw);
 const world=(u,v)=>[x+ca*u+sa*v,z-sa*u+ca*v];
 const outline=[];
 if(kind==='round'||kind==='flare'){
  for(let i=0;i<18;i++){const a=i*TAU/18;outline.push([Math.cos(a)*w*.515,Math.sin(a)*d*.515]);}
 }else for(const [x0,z0,x1,z1] of [[-.507,-.507,-.507,.507],[-.507,.507,.507,.507],[.507,.507,.507,-.507],[.507,-.507,-.507,-.507]]){
  const n=Math.max(2,Math.ceil(Math.hypot((x1-x0)*w,(z1-z0)*d)/8));
  for(let i=0;i<n;i++)outline.push([(x0+(x1-x0)*i/n)*w,(z0+(z1-z0)*i/n)*d]);
 }
 const points=outline.map(([u,v])=>world(u,v)).map(([x,z])=>({x,z,ground:sample(x,z)}));
 const grade=sample(x,z), mean=points.reduce((s,p)=>s+p.ground,0)/points.length;
 const datum=Math.max(grade+.38,mean+.23);
 return {datum,points:points.map(p=>({...p,bottom:Math.min(datum-.68,p.ground-.83)}))};
}
export function createFoundryHorizon(T, { scene, low = false, fogColor = 0x8a5d45, sun = [-70, 45, 40] } = {}) {
  const group = new T.Group(); group.name = 'M06 / horizon'; scene.add(group);
  const noise = makeNoise(606), rng = seeded(61), disposables = [], animated = [];
  const own = o => { disposables.push(o); return o; };
  const geology=CAMPAIGN_EXTERIORS[6],bed=createBeddingGrade(T,6);
  const fog = new T.Color(fogColor).lerp(new T.Color(geology.fog),.56);

  // ---------- Terrain: flat play area, quarry rim, slag heaps, wooded hills ----------
  function height(x, z) {
    const d = Math.max(Math.abs(x), Math.abs(z)), k = smooth(PLAY_HALF, PLAY_HALF + 70, d);
    if (k <= 0) return -.2;
    const far = smooth(150, 700, Math.hypot(x, z)), n = noise(x * .006 + 11, z * .006 + 7, 5), m = noise(x * .02, z * .02, 3);
    // Rim of the quarry the foundry sits in (a rough berm at 125-145 m), then rolling hills that grow with distance.
    const rim = Math.exp(-(((d - 136 - (m-.5)*24) / 17) ** 2)) * (4 + 6 * m)*smooth(PLAY_HALF,PLAY_HALF+20,d);
    let h = -.2 + rim + k * (3 + 20 * n) + far * (95 * n * n + 30 * m) * (.35 + .65 * noise(x * .002, z * .002, 2) * 1.6);
    // The south edge (rail spur) stays low, with a gentle embankment; a river-like cut would go here later.
    h += ridge06(x,z)*smooth(PLAY_HALF+12,PLAY_HALF+102,d)*.78;
    if (z > 0) h *= 1 - .55 * smooth(0, 160, z) * smooth(260, 120, Math.abs(x));
    for (const [hx, hz, r, hh] of HEAPS) { const dd = Math.hypot(x - hx, z - hz) / r; if (dd < 1.8) h += hh * Math.exp(-dd * dd * 1.9) * (1 - .35 * Math.exp(-(((dd - .35) / .25) ** 2))); }
    return gradeFreightTerrain(x,z,h);
  }
  const rings=low?62:84,segments=low?148:224,SIZE=1550;
  const c = new T.Color(), soil = new T.Color(0x3b2d26), rust = new T.Color(0x6f4128);
  const grass = new T.Color(0x39402a), rock = new T.Color(geology.rock), soot = new T.Color(0x24201e);
  const tg = own(radialGround(T, {
    radius: SIZE, segments, uvMetres:14,
    radii: Array.from({length:rings}, (_,i) => ((i+1)/rings)**1.58),
    sample(x,z) {
      const h = height(x,z), n = noise(x*.03,z*.03,3), m = noise(x*.004+40,z*.004,3);
      const d = Math.max(Math.abs(x),Math.abs(z));
      c.copy(soil).lerp(rust,smooth(.4,.8,n)*.5).lerp(grass,smooth(.42,.62,m)*smooth(140,260,d)*(1-smooth(55,95,h)));
      c.lerp(rock,smooth(40,90,h)*.8).lerp(soot,(1-smooth(112,190,d))*.75);
      return { y:h,color:bed(c,x,h,z,d>PLAY_HALF+9) };
    },
  }));
  const surface=createGeologicalSurface(T,6,{compact:low});own(surface.texture);
  const material=surface.bind(own(new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0})),{strength:.64});
  const terrain=new T.Mesh(tg,material);terrain.name='Fonderie / terrain et scories';terrain.receiveShadow=false;group.add(terrain);

  const skyline=mountainHorizon(T,{low,seed:606,vapor:fogColor,aspect:1.12,bands:[
   {radius:1000,h:170,depth:258,tone:0x503b42,north:1.17},
   {radius:1440,h:238,depth:339,tone:0x64484c,north:1.12},
   {radius:1890,h:296,depth:399,tone:0x785755}]});
  const distant=new T.Mesh(own(skyline),own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false})));
  distant.name='Fonderie / crêtes de carrière érodées';distant.renderOrder=-4;group.add(distant);

  // ---------- Industrial skyline ----------
  const std = (color, roughness = .7, metalness = .3, extra = {}) => own(new T.MeshStandardMaterial({ color, roughness, metalness, ...extra }));
  const basic = (color, extra = {}) => own(new T.MeshBasicMaterial({ color, toneMapped: false, ...extra }));
  const concrete = std(0x8b8178, .92, .05), dark = std(0x2b2724, .8, .4), steel = std(0x6b6e72, .5, .7), brick = std(0x6e3f30, .9, .05), white = std(0xcfc8bc, .8, .05), red = std(0xb23a2e, .7, .1);
  const exactTerrain=tg.getAttribute('position');
  const industrialHeight=(x,z)=>radialMeshHeight(exactTerrain,segments,rings,x,z)??height(x,z);
  const stackSkirts=new Assembly();
  function underTower(x,z,w){
   const f=refineryFooting(industrialHeight,x,z,w,w,0,'round'),pos=[],idx=[];
   for(const p of f.points)pos.push(p.x,p.bottom,p.z,p.x,f.datum+.15,p.z);
   for(let j=0;j<f.points.length;j++){
    const a=2*j,b=2*((j+1)%f.points.length);idx.push(a,a+1,b+1,a,b+1,b);
   }
   const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setIndex(idx);g.computeVertexNormals();stackSkirts.add(g,concrete,null,false);g.dispose();
   return f.datum;
  }
  const put = (mesh, x, z, y = null) => { mesh.position.set(x, y ?? height(x, z), z); group.add(mesh); return mesh; };
  const plumeSources = [],refineries=[];
  let refineryState={blender:false,sites:0,lots:0,triangles:0,foundations:0};
  // Natural-draught cooling towers: hyperbolic shell, rim, steam.
  const towerShape = (R, H) => { const pts = []; for (let k = 0; k <= 18; k++) { const t = k / 18, y = t * H, r = R * Math.sqrt(1 + ((y - H * .7) / (H * .55)) ** 2) * .74; pts.push(new T.Vector2(r, y)); } return own(new T.LatheGeometry(pts, low ? 28 : 56)); };
  for (const [x, z, R, H] of [[-300, -330, 34, 92], [-360, -250, 30, 84], [330, -360, 36, 96], [400, -270, 30, 82]]) {
    const base=underTower(x,z,2*R*.74*Math.sqrt(1+(.7/.55)**2));
    put(new T.Mesh(towerShape(R,H),concrete),x,z,base);
    plumeSources.push([x,base+H,z,R*.7,1]);
  }
  // Chimneys with red/white bands and aviation lights.
  const lights = [];
  for (const [x, z, r, H] of [[-420, 120, 5, 118], [-390, 215, 4, 96], [260, 300, 5.5, 126], [-110, -420, 4.5, 110], [120, -440, 4, 92], [430, 40, 5, 108], [-250, 330, 3.6, 84]]) {
    const g = new T.Group(); const bands = 8;
    for (let b = 0; b < bands; b++) { const m = new T.Mesh(own(new T.CylinderGeometry(r * (1 - (b + 1) / bands * .34), r * (1 - b / bands * .34), H / bands + .05, 18)), b % 2 ? red : white); m.position.y = (b + .5) * H / bands; g.add(m); }
    const lamp = new T.Mesh(own(new T.SphereGeometry(1.1, 8, 6)), basic(0xff2a20)); lamp.position.y = H + 1.2; g.add(lamp); lights.push(lamp);
    const base=underTower(x,z,2*r+1.05);put(g,x,z,base);plumeSources.push([x,base+H,z,r*.8,2]);
  }
  const ringsGrounded=stackSkirts.build(group);
  for(const n of ringsGrounded){n.name='M06 / appuis des tours et cheminées';own(n.geometry);}
  for(const item of stackSkirts.items)item.geometry.dispose();stackSkirts.items.length=0;
  // Refinery cluster: tanks, pipe racks, columns, a flare with a flame.
  function refinery(cx, cz, ang) {
    const g = new T.Group();g.name='Raffinerie de repli'; g.position.set(cx, height(cx, cz), cz); g.rotation.y = ang; group.add(g);
    const r = seeded(Math.abs(cx * 7 + cz) | 0);
    for (let i = 0; i < 9; i++) { const R = 9 + r() * 9, H = 9 + r() * 10, t = new T.Mesh(own(new T.CylinderGeometry(R, R, H, 24)), i % 3 ? concrete : steel); t.position.set((i % 3) * 44 - 44, H / 2, Math.floor(i / 3) * 44); g.add(t);
      const roof = new T.Mesh(own(new T.CylinderGeometry(R * 1.02, R, 1.2, 24)), dark); roof.position.set(t.position.x, H + .6, t.position.z); g.add(roof); }
    for (let i = 0; i < 6; i++) { const H = 24 + r() * 26, c = new T.Mesh(own(new T.CylinderGeometry(3.4, 3.4, H, 14)), steel); c.position.set(-80 + i * 14, H / 2, -50); g.add(c); const cap = new T.Mesh(own(new T.SphereGeometry(3.4, 14, 8, 0, TAU, 0, Math.PI / 2)), steel); cap.position.set(c.position.x, H, -50); g.add(cap); }
    const rack = new T.Mesh(own(new T.BoxGeometry(150, 3, 4)), dark); rack.position.set(10, 12, -30); g.add(rack);
    for (let i = 0; i < 12; i++) { const s = new T.Mesh(own(new T.BoxGeometry(1.2, 12, 1.2)), dark); s.position.set(-60 + i * 14, 6, -30); g.add(s); }
    // Flare stack.
    const stack = new T.Mesh(own(new T.CylinderGeometry(1.1, 1.8, 70, 10)), steel); stack.position.set(90, 35, 10); g.add(stack);
    const flame = new T.Mesh(own(new T.ConeGeometry(3, 12, 10)), basic(0xffa23a, { transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); flame.position.set(90, 76, 10); g.add(flame);
    const halo = new T.Sprite(own(new T.SpriteMaterial({ map: glowTexture(), color: 0xffa040, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: .8 }))); halo.scale.set(70, 70, 1); halo.position.copy(flame.position); g.add(halo);
    animated.push(t => { const f = .85 + .15 * Math.sin(t * 13 + cx) + .1 * Math.sin(t * 29); flame.scale.set(1, f * 1.1, 1); halo.material.opacity = .55 + .25 * f; });
    // Lit windows on the process buildings: a few instanced emissive strips.
    const win = new T.InstancedMesh(own(new T.BoxGeometry(5, 1.1, .3)), basic(0xffc46a), 90); const m4 = new T.Matrix4();
    for (let i = 0; i < 90; i++) { m4.makeTranslation(-70 + (i % 18) * 8, 5 + Math.floor(i / 18) * 4, 18.2 + (r() < .15 ? -40 : 0)); win.setMatrixAt(i, m4); } g.add(win);
    const hall = new T.Mesh(own(new T.BoxGeometry(160, 22, 36)), brick); hall.position.set(-10, 11, 0); g.add(hall); hall.position.z = 0; win.position.z = 0;
    const plume=[cx+Math.cos(ang)*40,g.position.y+30,cz-Math.sin(ang)*40,6,3];plumeSources.push(plume);
    refineries.push({cx,cz,ang,g,flame,halo,plume});
    for(const o of g.children)if(o.isMesh&&o!==flame)refineryState.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.count||1);
    refineryState.sites=refineries.length;refineryState.lots+=g.children.length-2;
  }
  const glowCache = {}; function glowTexture() { if (glowCache.t) return glowCache.t; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); own(t); glowCache.t = t; return t; }
  refinery(-380, -60, .35); refinery(380, 170, -.5);

  async function prepareRefinery(M){
   try{
    const response=await fetch(new URL('./assets/m06/models/horizon-refinery.glb.gz?v=105',import.meta.url),{signal:AbortSignal.timeout?.(12000)});
    if(!response.ok||!response.body)throw Error('Raffinerie Blender '+response.status);
    const data=new Response(response.body.pipeThrough(new DecompressionStream('gzip')));
    const [bytes,{GLTFLoader}]=await Promise.all([data.arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
    const {scene:asset}=await new GLTFLoader().parseAsync(bytes,'');
    if(asset.children.length!==15||!asset.children.every(n=>n.userData.pattern&&Number.isFinite(n.userData.plan_w)))throw Error('15 emprises Blender attendues');
    const exact=tg.getAttribute('position');
    const sample=(x,z)=>radialMeshHeight(exact,segments,rings,x,z)??height(x,z);
    const temp=new Set(),orig=new Set(),fixes=[];
    const xform=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0);
    const foundationMaterial=own(M.scrapLane.clone());foundationMaterial.color.setHex(0x716b64);foundationMaterial.userData.tile=2.8;
    let lots=0,triangles=0,foundations=0;
    for(const r of refineries){
     const u=Math.cos(r.ang),s=Math.sin(r.ang);
     const world=(x,z)=>[r.cx+u*x+s*z,r.cz-s*x+u*z];
     const lot=new Assembly(),site=new T.Group();site.name='M06 / raffinerie ancrée Blender';
     const base=(foot,y=foot.datum)=>{
      const p=foot.points,index=[],positions=[];
      for(const d of p)positions.push(d.x,d.bottom,d.z,d.x,y+.045,d.z);
      for(let j=0;j<p.length;j++){
       const i=j*2,k=((j+1)%p.length)*2;
       // Double-sided footing isn't necessary: orient all walls using the signed outline.
       index.push(i,i+1,k+1,i,k+1,k);
      }
      const signed=p.reduce((a,b,i)=>{const c=p[(i+1)%p.length];return a+b.x*c.z-b.z*c.x;},0);
      if(signed<0)for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]];
      const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setIndex(index);g.computeVertexNormals();boxUV(T,g,2.8);lot.add(g,foundationMaterial,null,false);g.dispose();
      triangles+=index.length/3;foundations++;
     };
     for(const n of asset.children){
      const o=n.userData,[x,z]=world(o.plan_x,o.plan_z);
      const f=refineryFooting(sample,x,z,o.plan_w,o.plan_d,r.ang,o.pattern);
      if(o.pattern==='trestle'){
       // Pipe racks stay open: only their sixteen real posts get separate supports.
       for(const dx of [-63,-45,-27,-9,9,27,45,63])for(const dz of [-2.1,2.1]){
        const [px,pz]=world(o.plan_x+dx,o.plan_z+dz);
        const pad=refineryFooting(sample,px,pz,1.7,1.7,r.ang);
        base({...pad,points:pad.points.map(p=>({...p,bottom:Math.min(p.ground-.6,f.datum-.68)}))},f.datum);
       }
      }else base(f);
      if(o.pattern==='flare')fixes.push([r,x,z,f.datum]);
      q.setFromAxisAngle(up,r.ang);xform.compose(v.set(x,f.datum,z),q,sc);
      n.traverse(part=>{
       if(!part.isMesh)return;
       const g=part.geometry,m=M[part.material.name]||M.steel;
       temp.add(g);orig.add(part.material);
       boxUV(T,g,m.userData?.tile||2);
       lot.add(g,m,xform,false);triangles+=(g.index?.count||g.attributes.position.count)/3;
      });
     }
     lots+=lot.build(site).length;
     for(const item of lot.items)item.geometry.dispose();lot.items.length=0;
     group.add(site);
    }
    for(const [r,x,z,y] of fixes){
     group.add(r.flame,r.halo);
     r.flame.position.set(x,y+76,z);r.halo.position.copy(r.flame.position);
     r.g.removeFromParent();
    }
    for(const g of temp)g.dispose();for(const m of orig)m.dispose();
    refineryState={blender:true,sites:refineries.length,lots,triangles,foundations};
   }catch(error){console.warn('Raffinerie de repli :',error.message);}
  }

  // ---------- Pylon line with sagging wires ----------
  let legacyPylons,pylonState={blender:false,towers:6,lots:1};
  {
    const pts = [], seg = [], line = [[-480, 80], [-300, 180], [-110, 250], [90, 300], [300, 260], [480, 170]];
    const pylon = (x, z) => { const y0 = height(x, z), h = 46, w = 4.2;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) seg.push(x + sx * w, y0, z + sz * w, x + sx * 1.1, y0 + h, z + sz * 1.1);
      for (let y = 6; y < h; y += 7) { const k = w - (w - 1.1) * y / h; for (const s of [-1, 1]) seg.push(x - k, y0 + y, z + s * k, x + k, y0 + y, z + s * k, x + s * k, y0 + y, z - k, x + s * k, y0 + y, z + k); }
      for (const y of [h - 10, h - 3]) seg.push(x - 12, y0 + y, z, x + 12, y0 + y, z); };
    for (const [x, z] of line) pylon(x, z);
    for (let k = 0; k + 1 < line.length; k++) for (const [y, offs] of [[36, [-12, -6, 6, 12]], [43, [-12, 12]]]) for (const s of offs) {
      const [ax, az] = line[k], [bx, bz] = line[k + 1]; let prev = null;
      for (let i = 0; i <= 10; i++) { const t = i / 10, p = [ax + s + (bx - ax) * t, height(ax + (bx - ax) * t, az + (bz - az) * t) + y - 7 * Math.sin(Math.PI * t), az + (bz - az) * t]; if (prev) seg.push(...prev, ...p); prev = p; } }
    const g = own(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(seg, 3)); void pts;
    legacyPylons=new T.LineSegments(g,own(new T.LineBasicMaterial({color:0x1d1a1c,fog:true})));group.add(legacyPylons);
  }

  async function preparePylons(M){
    try{
       const response=await fetch(new URL('./assets/m06/models/horizon-pylons.glb.gz?v=106',import.meta.url),{signal:AbortSignal.timeout?.(12000)});
       if(!response.ok||!response.body)throw Error('Pylônes Blender '+response.status);
       const bytes=new Response(response.body.pipeThrough(new DecompressionStream('gzip')));
       const [payload,{GLTFLoader}]=await Promise.all([bytes.arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
       const {scene:asset}=await new GLTFLoader().parseAsync(payload,'');
       const state=createPylonMeshes(T,asset,{height:industrialHeight,group,M,low,own});
       legacyPylons.removeFromParent();pylonState=state;
    }catch(error){console.warn('Pylônes de repli :',error.message);}
  }

  // ---------- Freight train: existing cadence, optional authored bed ----------
  const train = new T.Group(); train.name='M06 train décoratif';group.add(train);
  const oldTrack = new T.Group();oldTrack.name='M06 voie ferrée de secours';group.add(oldTrack);
  let railState={blender:false,railHead:null,lots:0},trainDress=null;
  {
    const Z = 150, len = 1000, base=height(0,Z);
    for(const [z,y,w,h,m] of [[Z,base+1.6,14,4,std(0x4a423c,.95,0)],[Z-1.5,base+3.8,.3,.3,steel],[Z+1.5,base+3.8,.3,.3,steel]]){
      const o=new T.Mesh(own(new T.BoxGeometry(len,h,w)),m);o.position.set(0,y,z);oldTrack.add(o);
    }
    const wag = low ? 14 : 24, locoMat = std(0x7a2a24,.63,.3), cols=[0x5c4a3c,0x3d4a52,0x6f5236,0x4a3a34], box=own(new T.BoxGeometry(13,4,3));
    const loco=new T.Mesh(own(new T.BoxGeometry(18,4.6,3.2)),locoMat);loco.position.set(0,6.4,0);train.add(loco);
    const cab=new T.Mesh(own(new T.BoxGeometry(5,1.6,3)),dark);cab.position.set(6,9.5,0);train.add(cab);
    const head=new T.Mesh(own(new T.SphereGeometry(.5,8,6)),basic(0xfff1c8));head.position.set(9.3,6.8,0);train.add(head);
    const cars=new T.InstancedMesh(box,own(new T.MeshStandardMaterial({roughness:.85,metalness:.2})),wag),m4=new T.Matrix4(),c=new T.Color();
    const cx=i=>-(i+1)*14.5-2;
    for(let i=0;i<wag;i++){cars.setMatrixAt(i,m4.makeTranslation(cx(i),6.2,0));cars.setColorAt(i,c.set(cols[i%4]));}train.add(cars);
    train.position.set(-len/2,base,Z);
    animated.push(t=>{train.position.x=((t*11+300)%(len+420))-len/2-210;});
    trainDress=()=>{
     train.position.y=FOUNDRY_RAIL_HEAD;
     for(const m of [loco,cab,head])m.position.y-=3;
     for(let i=0;i<wag;i++)cars.setMatrixAt(i,m4.makeTranslation(cx(i),3.2,0));
     cars.instanceMatrix.needsUpdate=true;cars.computeBoundingSphere();
     const g=own(new T.CylinderGeometry(.52,.52,.21,low?8:12));g.rotateX(Math.PI/2);
     const wheel=new T.InstancedMesh(g,dark,8*(wag+1));let idx=0;
     const chassis=new T.InstancedMesh(own(new T.BoxGeometry(3.2,.35,1.64)),steel,2*(wag+1));let ii=0;
     for(let i=-1;i<wag;i++){
      const origin=i<0?0:cx(i);
      for(const dt of [-4.6,4.6]){
        chassis.setMatrixAt(ii++,m4.makeTranslation(origin+dt,.88,0));
        for(const a of [-.61,.61])for(const z of [-.78,.78])wheel.setMatrixAt(idx++,m4.makeTranslation(origin+dt+a,.52,z));
      }
     }
     for(const m of [wheel,chassis]){m.computeBoundingSphere();m.instanceMatrix.needsUpdate=true;train.add(m);}
    };
  }
  async function prepareRail(M){
    try{
     const response=await fetch(new URL('./assets/m06/models/horizon-rail.glb.gz?v=ballast-103',import.meta.url),{signal:AbortSignal.timeout?.(12000)});
     if(!response.ok||!response.body)throw Error('Voie Blender '+response.status);
     const data=new Response(response.body.pipeThrough(new DecompressionStream('gzip')));
     const [bytes,{GLTFLoader}]=await Promise.all([data.arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
     const {scene:asset}=await new GLTFLoader().parseAsync(bytes,'');
     if(asset.children.length!==6)throw Error('Six lots ferroviaires attendus');
     const cache=new Map(),orig=new Set();
     const loader=new T.TextureLoader();
     const getTexture=async(file,srgb)=>{
      try{
       const t=own(await loader.loadAsync(new URL('./assets/m06/models/'+file+'?v=103',import.meta.url).href));
       t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=low?2:6;
       return t;
      }catch{return null;}
     };
     const [ballastColor,ballastNormal]=await Promise.all([getTexture('ballast-color.webp',true),getTexture('ballast-normal.webp',false)]);
     let lots=0;
     const materialOf=role=>{
      if(role==='railGrass')return new T.MeshStandardMaterial({color:0x839d62,roughness:.98,metalness:0,vertexColors:true,side:T.DoubleSide});
      if(role==='railStone')return new T.MeshStandardMaterial({color:0x93948e,roughness:.92,metalness:0,vertexColors:true});
      if(role==='railGravel'){
       const m=M.scrapBallast.clone();m.color.setHex(0xc5c5b9);m.userData.tile=1.67;
       m.map=ballastColor||m.map;m.normalMap=ballastNormal||m.normalMap;m.normalScale.set(.79,.79);m.emissive.copy(m.color);m.emissiveIntensity=.075;m.emissiveMap=m.map;
       return m;
      }
      if(role==='railShoulder'){
       const m=M.scrapBallast.clone();m.color.setHex(0x958c76);m.userData.tile=2.2;m.map=ballastColor||m.map;m.normalMap=ballastNormal||m.normalMap;m.normalScale.set(.66,.66);return m;
      }
      if(role==='railSoil'){
       const m=M.scrapLane.clone();m.color.setHex(0x7d7868);m.userData.tile=2.1;return m;
      }
      const m=(M[role]||M.steel).clone();
      if(role==='concrete'||role==='scrapBallast'){m.emissive.copy(m.color);m.emissiveIntensity=.20;if(m.map)m.emissiveMap=m.map;}
      return m;
     };
     asset.traverse(o=>{
      if(!o.isMesh)return;
      const src=o.material,role=src.name;orig.add(src);
      if(!cache.has(role))cache.set(role,own(materialOf(role)));
      o.material=cache.get(role);own(o.geometry);boxUV(T,o.geometry,o.material.userData?.tile||2);
      o.castShadow=false;o.receiveShadow=false;lots++;
     });
     for(const m of orig)m.dispose();
     asset.name='M06 voie de fret Blender';group.add(asset);
     oldTrack.visible=false;
     trainDress();railState={blender:true,railHead:FOUNDRY_RAIL_HEAD,lots,ballast:!!ballastColor,ballastNormal:!!ballastNormal,grass:cache.has("railGrass")};
    }catch(error){console.warn('Voie ferrée simplifiée :',error.message);}
  }

  // ---------- Forest belt: same position seeds and fallback, optional Blender silhouettes ----------
  const forestPositions=[],legacyWood=[];
  let forestInfo={blender:false,trees:0,near:0,lots:0,triangles:0};
  {
    const count = low ? 380 : 1100, trunk = own(new T.CylinderGeometry(.35, .5, 2.4, 5)), cone = own(new T.ConeGeometry(2.8, 8, 7)), cone2 = own(new T.ConeGeometry(2.1, 6, 7));
    const mat = own(new T.MeshStandardMaterial({ roughness: .95, metalness: 0 })), a = new T.InstancedMesh(cone, mat, count), b = new T.InstancedMesh(cone2, mat, count), t = new T.InstancedMesh(trunk, std(0x2a1d16, 1, 0), count);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), c = new T.Color(); let n = 0, guard = 0;
    while (n < count && guard++ < count * 40) {
      const ang = rng() * TAU, rad = 170 + rng() * 460, x = Math.cos(ang) * rad, z = Math.sin(ang) * rad, h = height(x, z);
      if (h > 62 || noise(x * .008 + 90, z * .008, 3) < .46 || (z > 120 && Math.abs(z - 150) < 14)) continue;
      const k=.8+rng()*1.1,sy=k*(.9+rng()*.4);s.set(k,sy,k);forestPositions.push({x,z,h,k,sy});
      t.setMatrixAt(n, m4.compose(p.set(x, h + 1.2 * k, z), q.identity(), s)); a.setMatrixAt(n, m4.compose(p.set(x, h + 5.4 * k, z), q.identity(), s)); b.setMatrixAt(n, m4.compose(p.set(x, h + 9.2 * k, z), q.identity(), s));
      c.setHSL(.2 + rng() * .08, .16 + rng() * .1, .05 + rng() * .035); a.setColorAt(n, c); b.setColorAt(n, c); n++;
    }
    for (const mesh of [a, b, t]) { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; group.add(mesh); legacyWood.push(mesh); }
    t.setColorAt?.(0,c);
    forestInfo={...forestInfo,trees:n,lots:3,triangles:n*[a,b,t].reduce((sum,m)=>sum+(m.geometry.index?.count||m.geometry.attributes.position.count)/3,0)};
  }

  async function prepareForest(){
    try{
     const response=await fetch(new URL('./assets/m06/models/horizon-conifers.glb.gz?v=blender-102-aiguilles',import.meta.url),{signal:AbortSignal.timeout?.(12000)});
     if(!response.ok||!response.body)throw Error('Conifères Blender '+response.status);
     const data=new Response(response.body.pipeThrough(new DecompressionStream('gzip')));
     const [bytes,{GLTFLoader}]=await Promise.all([data.arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
     const {scene:asset}=await new GLTFLoader().parseAsync(bytes,'');
     if(asset.children.length!==6)throw Error('Six conifères colorés attendus');
     const byName=new Map(asset.children.map(n=>[n.name.replace(/_/g,' '),n]));
     const wood=new T.Group();
     wood.name='M06 / conifères irréguliers Blender';
     const layout=classifyFoundryConifers(forestPositions,low),byKind=new Map(),orig=new Set();
     for(const p of layout){
      const k=(p.near?'Proche ':'Loin ')+p.variant;
      if(!byName.has(k))throw Error('Conifère Blender absent : '+k);
      if(!byKind.has(k))byKind.set(k,[]);
      byKind.get(k).push(p);
     }
     const materialFor=new Map();
     const m=new T.Matrix4(),v=new T.Vector3(),s=new T.Vector3(),up=new T.Vector3(0,1,0),q=new T.Quaternion(),c=new T.Color();
     let triangles=0;
     for(const [k,list] of byKind){
      const node=byName.get(k);
      node.traverse(part=>{
       if(!part.isMesh)return;
       const g=part.geometry,src=part.material;
       orig.add(src);own(g);
       const key=src.name+':'+!!g.getAttribute('color');
       if(!materialFor.has(key)){
        const map=src.map||null;
        if(map){map.anisotropy=low?2:4;own(map);}
        const m=own(new T.MeshStandardMaterial({roughness:.94,metalness:0,side:T.DoubleSide,
          vertexColors:!!g.getAttribute('color'),map,color:map?0x688d61:0xffffff,
          alphaTest:map? .31:0,transparent:false}));
        materialFor.set(key,m);
       }
       const instances=new T.InstancedMesh(g,materialFor.get(key),list.length);
       for(const [i,p] of list.entries()){
        const twist=(p.x*.117+p.z*.571)%TAU;
        q.setFromAxisAngle(up,twist);
        s.set(p.k,p.sy,p.k);
        v.set(p.x,p.h-.12,p.z);instances.setMatrixAt(i,m.compose(v,q,s));
        const tint=.85+(Math.sin(p.x*24.5+p.z*31.4)*.5+.5)*.24;
        instances.setColorAt(i,c.setRGB(tint,tint,tint));
       }
       instances.name=k+' / '+src.name;instances.instanceMatrix.needsUpdate=true;instances.instanceColor.needsUpdate=true;instances.computeBoundingSphere();
       triangles+=list.length*(g.index?.count||g.attributes.position.count)/3;
       wood.add(instances);
      });
     }
     for(const mat of orig)mat.dispose();for(const mesh of legacyWood){mesh.removeFromParent();mesh.dispose();}
     group.add(wood);
     forestInfo={blender:true,trees:layout.length,near:layout.filter(p=>p.near).length,lots:wood.children.length,triangles};
    }catch(error){console.warn('Conifères de repli :',error.message);}
  }

  // ---------- Slag fractures: original vent fallback only if the authored asset is missing ----------
  let originalVents,ventState={blender:false,triangles:0,lots:0};
  {
    const vents = new T.InstancedMesh(own(new T.SphereGeometry(1, 6, 4)), basic(0xff7a24), HEAPS.length * 7), m4 = new T.Matrix4(); let i = 0;
    for (const [x, z, r, h] of HEAPS) for (let k = 0; k < 7; k++) { const a = rng() * TAU, d = rng() * r * .55, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; m4.compose(new T.Vector3(px, height(px, pz) + .4, pz), new T.Quaternion(), new T.Vector3(1.4 + rng() * 2, .5, 1.4 + rng() * 2)); vents.setMatrixAt(i++, m4); void h; }
    group.add(vents);originalVents=vents;
    ventState={...ventState,triangles:(vents.geometry.index.count/3)*vents.count,lots:1};
  }
  async function prepareSlag(){
   try{
    const response=await fetch(new URL('./assets/m06/models/horizon-fissures.glb.gz?v=104',import.meta.url),{signal:AbortSignal.timeout?.(10000)});
    if(!response.ok||!response.body)throw Error('Évents Blender '+response.status);
    const data=new Response(response.body.pipeThrough(new DecompressionStream('gzip')));
    const [bytes,{GLTFLoader}]=await Promise.all([data.arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
    const {scene:asset}=await new GLTFLoader().parseAsync(bytes,'');
    if(asset.children.length!==2||!asset.children.every(n=>n.isMesh&&n.geometry.getAttribute('color')))throw Error('Deux couches de fissures attendues');
    const exact=tg.getAttribute('position'),sampled=new Map();let triangles=0;
    for(const n of asset.children){
     const heat=n.name.toLowerCase().startsWith('chaleur');
     let mat=n.material;n.material=heat?own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:true}))
      :own(new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:.16,side:T.DoubleSide}));
     mat.dispose();
     const g=own(n.geometry),p=g.getAttribute('position');
     for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),k=x+':'+z;
      let y=sampled.get(k);
      if(y===undefined){y=radialMeshHeight(exact,segments,rings,x,z)??height(x,z);sampled.set(k,y);}
      p.setY(i,y+p.getY(i)+.053);
     }
     p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
     triangles+=(g.index?.count||p.count)/3;
    }
    asset.name='M06 / scories fissurées Blender';group.add(asset);
    originalVents.removeFromParent();originalVents.dispose();
    ventState={blender:true,triangles,lots:asset.children.length,anchors:sampled.size};
   }catch(error){console.warn('Évents de repli :',error.message);}
  }

  // ---------- Smoke plumes: drifting translucent puffs rising from the stacks and towers ----------
  {
    const per = low ? 12 : 24, total = plumeSources.length * per, puff = new T.InstancedMesh(own(new T.PlaneGeometry(2, 2)), own(new T.MeshBasicMaterial({ map:glowTexture(),color:0x6d5962,transparent:true,opacity:.36,depthWrite:false,fog:true,side:T.DoubleSide })), total);
    puff.frustumCulled = false; group.add(puff);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), wind = new T.Vector3(.6, 0, -.25);
    animated.push((t, eye) => { if (eye) q.copy(eye.quaternion); let i = 0; for (const [x, y, z, r, kind] of plumeSources) for (let k = 0; k < per; k++) {
      const u = ((t * (kind === 1 ? .018 : .024) + k / per + x * .001) % 1), rise = u * (kind === 1 ? 140 : 110), sz = r * (1.1 + u * (kind === 1 ? 4.6 : 5));
      p.set(x + wind.x * rise * 1.1 + Math.sin(k * 3.1 + x) * r * .3, y + rise, z + wind.z * rise * 1.1); s.set(sz, sz * .8, sz); puff.setMatrixAt(i++, m4.compose(p, q, s)); }
      puff.instanceMatrix.needsUpdate = true; });
  }

  const weather=new T.Group();weather.name='M06 / météo de repli';group.add(weather);
  // ---------- Sun, glow and cloud bands ----------
  {
    const dir = new T.Vector3(...sun).normalize(), at = dir.clone().multiplyScalar(1800);
    const glow = new T.Sprite(own(new T.SpriteMaterial({ map: glowTexture(), color: 0xffa860, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: .9 }))); glow.scale.set(1500, 1500, 1); glow.position.copy(at); glow.renderOrder = -6; weather.add(glow);
    const disc = new T.Mesh(own(new T.CircleGeometry(70, 32)), basic(0xfff0cf, { fog: false })); disc.position.copy(at.clone().multiplyScalar(.99)); disc.lookAt(0, 0, 0); disc.renderOrder = -5; weather.add(disc);
    // Clouds: fbm noise shaped into flat-bottomed cumulus banks, lit warm on top (low sun), shadowed underneath.
    const cloudTex = v => { const W = 512, H = 160, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), img = g.createImageData(W, H), nz = makeNoise(900 + v * 37);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const u = x / W, w = y / H, edge = Math.sin(Math.PI * u) ** .6, base = smooth(.92, .62, w), top = smooth(.02, .4, w + (nz(u * 5, 3.1, 3) - .5) * .5);
        const n = nz(u * 9 + v * 3, w * 3.2, 5), dens = smooth(.42, .62, n * edge * base * top * 1.35);
        const lit = smooth(.85, .15, w) * .7 + (n - .4) * .6, i = (y * W + x) * 4;
        img.data[i] = 120 + 135 * lit; img.data[i + 1] = 82 + 120 * lit; img.data[i + 2] = 92 + 90 * lit; img.data[i + 3] = 255 * dens * .92;
      }
      g.putImageData(img, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; own(t); return t; };
    const clouds = [0, 1, 2].map(cloudTex);
    const cloud = clouds[0];
    const tints = [0xffd2b0, 0xffc0a0, 0xe8b0b0, 0xd8b8c0];
    for (let i = 0; i < (low ? 9 : 16); i++) {
      const a = rng() * TAU, el = .05 + rng() * .22, rad = 1700, m = new T.Sprite(own(new T.SpriteMaterial({ map: clouds[i % 3], color: tints[i % 4], depthWrite: false, fog: false, transparent: true, opacity: .55 + rng() * .3 })));
      m.position.set(Math.cos(a) * rad * Math.cos(el), rad * Math.sin(el), Math.sin(a) * rad * Math.cos(el)); m.scale.set(1000 + rng() * 900, 260 + rng() * 160, 1); m.renderOrder = -7; weather.add(m);
    }
  }

  return {
    group, height, terrain, prepareRail, prepareForest, prepareSlag, prepareRefinery, preparePylons, pylonStats:()=>({...pylonState}), refineryStats:()=>({...refineryState}), slagStats:()=>({...ventState}), forestStats:()=>({...forestInfo}), railStats:()=>({...railState}),
    usePhotographicSky(){weather.visible=false;},
    update(t, eye) { for (const f of animated) f(t, eye); const on = Math.sin(t * 2.2) > .2; for (const l of lights) l.visible = on; },
    dispose() { scene.remove(group); for (const o of disposables) o.dispose?.(); }
  };
}
