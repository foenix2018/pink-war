import {chassisRadius} from './explosion-profile.js';
import {createVisualContactAnchor,updateVisualContactAnchor} from './visual-contact-anchor.js';

// A single additive draw for all impacts. Four original masks, computed once
// and shared in CPU memory. No shader patches, downloaded images or lights.
const TILE = 128;
let masks;
function plasmaAtlas(T) {
  const size = TILE * 2;
  if (!masks) {
    masks = new Uint8Array(size * size * 4).fill(255);
    let seed = 42;
    const field = Float32Array.from({length:4096}, () => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed / 4294967296 - .5;
    });
    function noise(x,y) {
      const i=Math.floor(x), j=Math.floor(y);
      let u=x-i, v=y-j;
      u*=u*(3-2*u); v*=v*(3-2*v);
      const a=i&63, b=(i+1)&63, c=(j&63)*64, d=((j+1)&63)*64;
      return (field[c+a]*(1-u)+field[c+b]*u)*(1-v)+(field[d+a]*(1-u)+field[d+b]*u)*v;
    }
    function write(i,value) {
      masks[4*i+3]=Math.round(255*Math.max(0,Math.min(1,value)));
    }
    for(let j=0;j<TILE;j++)for(let i=0;i<TILE;i++) {
      const x=(i+.5)*2/TILE-1, y=(j+.5)*2/TILE-1, k=i+j*size;
      const r=Math.hypot(x,y), a=Math.atan2(y,x);
      const u=x*4+noise(x*5,y*5), v=y*4+noise(y*6,x*4);
      const n=noise(u,v)+.48*noise(v*2,-u*2)+.22*noise(u*5,v*5)+.12*noise(u*11,v*11);
      const filaments=Math.abs(r-.54+.40*n);
      const edge=Math.max(0,Math.min(1,(1-r)*6));
      // Rolled, incandescent plasma front and a soft optical core.
      write(k, edge*(.85*Math.exp(-filaments*24)+.58*Math.exp(-filaments*6))*(.67+n));
      write(k+TILE, edge*(Math.exp(-r*r*5)*.44+Math.exp(-r*r*36)));
      // Thin, tapering molten ejecta and star-shaped ionisation channels.
      const along=(x+1)*.5;
      write(k+TILE*size, Math.min(1,(1-x)*12)*along**1.4*
        (.36*Math.exp(-y*y*6)+1.2*Math.exp(-y*y*100)));
      const ray=noise(12*Math.cos(a),12*Math.sin(a))+.32*noise(25*Math.cos(a),25*Math.sin(a));
      write(k+TILE*size+TILE,edge*Math.exp(-r*4.8)*Math.max(0,.15+ray*2.9)**3);
    }
  }
  const map=new T.DataTexture(masks,size,size,T.RGBAFormat);
  map.minFilter=map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

const footprint={m12:.45, bloom:.8, vortex:1.04, groza40:.94, lance:1.26, iem:1.1};
const LIFE=.38;
// Preserve the approved plasma atlas and palette. Weight the first compact
// compression, not the number of sparks: fewer far-reaching rays on mobile.
export function impactVisualProfile(e,low=false){
 const power=Math.max(.55,Math.min(1.25,Number(e.power)||1));
 const chassis=chassisRadius(e.targetForm,e.targetScale);
 const size=(footprint[e.weapon]??1)*Math.sqrt(power)*Math.max(.66,Math.min(1.28,Math.sqrt(chassis/3.5)));
 const heavy=chassis>=4.5;
 return {size,heavy,rays:e.weapon==='m12'?4:low?(heavy?8:6):(heavy?13:10),hold:heavy?.18:.145};
}
export function createEnemyLaserBurst(T,group,low=false) {
  const capacity=low?6:12, jets=low?10:19;
  const slots=Array.from({length:capacity},()=>({
    age:LIFE, center:new T.Vector3(), normal:new T.Vector3(), u:new T.Vector3(), v:new T.Vector3(),
    contact:null,primary:new T.Vector3(),primaryNormal:new T.Vector3(),primaryU:new T.Vector3(),primaryV:new T.Vector3(),
    color:new T.Color(), rays:Array.from({length:jets},()=>({axis:new T.Vector3(),width:new T.Vector3()}))
  }));
  const tex=plasmaAtlas(T);
  const material=new T.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,blending:T.AdditiveBlending,
    side:T.DoubleSide,forceSinglePass:true,toneMapped:false,depthWrite:false,fog:false});
  const geometry=new T.BufferGeometry(), limit=capacity*(6+jets*2);
  function attribute(name,stride){
    const attr=new T.BufferAttribute(new Float32Array(limit*4*stride),stride);
    attr.setUsage(T.DynamicDrawUsage);geometry.setAttribute(name,attr);return attr;
  }
  const pos=attribute('position',3), uv=attribute('uv',2), colors=attribute('color',4);
  const indices=[];
  for(let i=0;i<4*limit;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3);
  geometry.setIndex(indices);
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Laser / plasma sur blindage'; mesh.frustumCulled=false; mesh.visible=false;
  mesh.userData.noProjectileContact=true;
  group.add(mesh);
  const white=new T.Color(0xfffaff), hot=new T.Color(0xffba57), up=new T.Vector3(0,1,0), right=new T.Vector3(1,0,0);
  const axis=new T.Vector3(), side=new T.Vector3(), center=new T.Vector3();
  let cursor=0,count=0,active=0;

  function emit(e,tint) {
    const s=slots[cursor];cursor=(cursor+1)%capacity;
    const response=impactVisualProfile(e,low);
    s.size=response.size;s.hold=response.hold;s.heavy=response.heavy;
    s.age=0;s.phase=Math.random()*Math.PI*2;
    s.normal.copy(e.normal||up);
    if(!(s.normal.lengthSq()>.001) || !Number.isFinite(s.normal.lengthSq()))s.normal.copy(up);
    s.normal.normalize();
    s.u.crossVectors(Math.abs(s.normal.y)>.96?right:up,s.normal).normalize();
    s.v.crossVectors(s.normal,s.u);
    s.center.set(e.x,e.y,e.z).addScaledVector(s.normal,.036);
    s.contact=createVisualContactAnchor(e,s.center,s.normal);s.primary.copy(s.center);s.primaryNormal.copy(s.normal);s.primaryU.copy(s.u);s.primaryV.copy(s.v);
    // Saturated vapour keeps even a pale beam recognisable against a white core.
    s.color.copy(tint).multiply(tint);
    s.count=response.rays;
    for(let i=0;i<s.count;i++){
      const ray=s.rays[i], angle=s.phase+i*2.4+Math.random()*.55;
      const cos=Math.cos(angle), sin=Math.sin(angle);
      ray.axis.copy(s.u).multiplyScalar(cos).addScaledVector(s.v,sin)
        .addScaledVector(s.normal,.15+Math.random()*.95).normalize();
      ray.width.copy(s.v).multiplyScalar(cos).addScaledVector(s.u,-sin);
      ray.life=.12+.18*Math.random();ray.speed=(s.heavy?1.9:2.6)+Math.random()*3.1;
      ray.thick=.007+.012*Math.random();
    }
  }

  // Local half-axes keep the burst in world space, including oblique and vertical shots.
  function quad(tile,p,u,v,w,h,c,alpha) {
    const x=(tile&1)*.5,y=(tile>>1)*.5,pad=.25/TILE;
    for(let i=0;i<4;i++){
      const a=i===1||i===2, b=i>1, dx=a?w:-w, dy=b?h:-h;
      pos.setXYZ(count,p.x+dx*u.x+dy*v.x,p.y+dx*u.y+dy*v.y,p.z+dx*u.z+dy*v.z);
      uv.setXY(count,x+(a ? .5-pad : pad),y+(b ? .5-pad : pad));
      colors.setXYZW(count++,c.r,c.g,c.b,alpha);
    }
  }
  function update(dt,game=null) {
    count=active=0;
    for(const s of slots){
      if(s.age>=LIFE)continue;
      s.age+=dt;
      if(s.age>=LIFE){s.contact=null;continue;}
      active++;
      const t=s.age,k=s.size,flash=Math.max(0,1-t/s.hold),gas=Math.max(0,1-t/(s.heavy?.28:.235));
      const contact=updateVisualContactAnchor(s.contact,game,dt,t<=s.hold);
      if(contact){s.primary.copy(contact.point);s.primaryNormal.copy(contact.normal);
        s.primaryU.copy(s.u).applyAxisAngle(up,contact.yawDelta);s.primaryV.copy(s.v).applyAxisAngle(up,contact.yawDelta);}

      if(gas>0){
        const radius=k*(.13+.31*(1-Math.exp(-22*t)));
        const angle=s.phase+t*2.5;
        axis.copy(s.primaryU).multiplyScalar(Math.cos(angle)).addScaledVector(s.primaryV,Math.sin(angle));
        side.copy(s.primaryV).multiplyScalar(Math.cos(angle)).addScaledVector(s.primaryU,-Math.sin(angle));
        center.copy(s.primary).addScaledVector(s.primaryNormal,k*.35*t);
        quad(0,center,axis,side,radius,radius*.92,s.color,gas*1.35);
        quad(0,center,side,axis,radius*.72,radius*.8,s.color,gas*gas);
        quad(1,center,s.primaryU,s.primaryV,radius*1.5,radius*1.5,s.color,gas*.88);
        if(flash>0){
          quad(3,center,axis,side,k*.43,k*.43,s.color,flash*.58);
          quad(1,center,s.primaryU,s.primaryV,k*.66,k*.048,s.color,flash*.68);
          quad(1,center,s.primaryU,s.primaryV,k*.32,k*.32,white,flash*1.8);
        }
      }
      for(let i=0;i<s.count;i++){
        const ray=s.rays[i];
        if(t>=ray.life)continue;
        const fade=1-t/ray.life;
        const d=k*ray.speed*(1-Math.exp(-7*t))/7;
        const length=Math.min(d,k*(.019+.30*fade**2));
        center.copy(s.center).addScaledVector(ray.axis,d-length*.5);
        center.y-=3.9*t*t;
        quad(2,center,ray.axis,ray.width,length*.5,k*ray.thick,i%4?s.color:hot,fade);
        center.addScaledVector(ray.axis,length*.43);
        quad(1,center,ray.axis,ray.width,length*.23+k*.008,k*.009,i%4?white:hot,Math.sqrt(fade));
      }
    }
    mesh.visible=count>0;
    geometry.setDrawRange(0,count/4*6);
    if(count) {
      pos.needsUpdate=true;
      uv.needsUpdate=true;
      colors.needsUpdate=true;
    }
  }
  return {emit,update,get active(){return active;},get attached(){return slots.filter(s=>s.age<LIFE&&s.contact?.attached).length;},
    contacts:()=>slots.filter(s=>s.age<LIFE).map(s=>({age:s.age,anchor:s.primary.toArray(),ejection:s.center.toArray(),attached:!!s.contact?.attached})),
    reset(){cursor=active=0;mesh.visible=false;for(const s of slots){s.age=LIFE;s.contact=null;}},
    dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();tex.dispose();}};
}
