import * as T from './vendor/three.webgpu.min.js';
import {sampleFabricWind} from './fabric-motion.js';
import {createFabricFinish} from './fabric-surface.js';

// Relevé de la surface réelle du corps (tenue portée), en pose de liaison et dans le repère du gréement.
// Grille de 1 cm : pour chaque case (x, y), z le plus en arrière (dos) et le plus en avant (face).
// Seuls le buste, le bassin, les jambes et l'équipement fixé dessus comptent : les bras, la tête, le jetpack, le
// harnais d'armes et les étuis sont traités à part (ils bougent ou passent par-dessus le tissu).
const PROFILE_BONES=/^(Hips|Spine|Spine1|Spine2|Neck|LeftShoulder|RightShoulder|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg)$/;
// Membres : capsule ajustée sur les vraies pièces (plaques décentrées par rapport à l'os comprises).
const LIMBS=Object.freeze({
  LeftUpLeg:['LeftLeg','leg'],RightUpLeg:['RightLeg','leg'],LeftLeg:['LeftFoot','leg'],RightLeg:['RightFoot','leg'],
  LeftFoot:['LeftToeBase','leg'],RightFoot:['RightToeBase','leg'],
  LeftArm:['LeftForeArm','arm'],RightArm:['RightForeArm','arm'],LeftForeArm:['LeftHand','arm'],RightForeArm:['RightHand','arm'],
  Head:['HeadTop_End','head']
});
function fitCapsule(points){
  // Axe passant par les centres des deux moitiés, rayons (99,5e centile + 4 mm) côté départ / côté arrivée.
  if(points.length<24)return null;
  const head=points.head,tail=points.tail,axis=new T.Vector3().subVectors(tail,head),len2=Math.max(1e-6,axis.lengthSq());
  const c0=new T.Vector3(),c1=new T.Vector3();let n0=0,n1=0;
  for(const p of points){const t=new T.Vector3().subVectors(p,head).dot(axis)/len2;if(t<.5){c0.add(p);n0++;}else{c1.add(p);n1++;}}
  if(!n0||!n1)return null;c0.divideScalar(n0);c1.divideScalar(n1);
  const dir=new T.Vector3().subVectors(c1,c0);if(dir.lengthSq()<1e-8)dir.copy(axis);dir.normalize();
  let lo=Infinity,hi=-Infinity;const proj=points.map(p=>{const t=new T.Vector3().subVectors(p,c0).dot(dir);lo=Math.min(lo,t);hi=Math.max(hi,t);return t;});
  const A=c0.clone().addScaledVector(dir,lo),B=c0.clone().addScaledVector(dir,hi),span=Math.max(1e-4,hi-lo);
  const d0=[],d1=[],q=new T.Vector3();
  points.forEach((p,i)=>{const t=(proj[i]-lo)/span;q.copy(A).addScaledVector(dir,t*span);(t<.5?d0:d1).push(p.distanceTo(q));});
  const pct=a=>{a.sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(a.length*.995))]:0;};
  const r0=pct(d0)+.004,r1=pct(d1)+.004,shrink=Math.min(r0,r1)*.5;
  // L'axe est raccourci d'un demi-rayon à chaque bout : les calottes sphériques couvrent les extrémités.
  A.addScaledVector(dir,Math.min(shrink,span*.25));B.addScaledVector(dir,-Math.min(shrink,span*.25));
  return {A:A.toArray(),B:B.toArray(),r0,r1};
}
export function measureBodyProfile(model,{exclude=[]}={}){
  const step=.01,x0=-.55,y0=0,nx=111,ny=175;
  const back=new Float32Array(nx*ny).fill(-Infinity),front=new Float32Array(nx*ny).fill(Infinity),capsules=[];
  const bones=model.actor.bones,data=model.actor.data.bones;
  const pose=bones.map(b=>[b.position.clone(),b.quaternion.clone()]);
  const skip=new Set();for(const o of exclude)o?.traverse?.(c=>skip.add(c));
  const v=new T.Vector3(),inverse=new T.Matrix4(),local=new T.Matrix4();
  const shown=o=>{for(let q=o;q&&q!==model.root;q=q.parent)if(!q.visible)return false;return true;};
  const boneName=b=>(b?.name||'').replace(/^mixamorig:?/,'');
  const rigidBone=o=>{for(let q=o.parent;q;q=q.parent)if(q.isBone)return boneName(q);return '';};
  let samples=0;const limbPoints=new Map();
  // Points extrêmes de la surface (case de 2 cm), avec l'os qui les porte : reprojetés à chaque image.
  const SURFACE_BONES=/^(Hips|Spine|Spine1|Spine2|Neck|LeftShoulder|RightShoulder|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg|LeftFoot|RightFoot|LeftToeBase|RightToeBase)$/;
  const extremes={back:new Map(),front:new Map()};
  try{
    for(let i=0;i<bones.length;i++){bones[i].position.fromArray(data[i].p);bones[i].quaternion.fromArray(data[i].q);}
    model.root.updateMatrixWorld(true);inverse.copy(model.root.matrixWorld).invert();
    model.root.traverse(o=>{
      if(!o.isMesh||o.isInstancedMesh||skip.has(o)||!shown(o))return;
      const g=o.geometry,position=g?.attributes.position;if(!position)return;
      const skinned=o.isSkinnedMesh&&g.attributes.skinIndex,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
      const rigid=skinned?'':rigidBone(o);
      if(!skinned&&!PROFILE_BONES.test(rigid)&&!LIMBS[rigid]&&!/^(LeftFoot|RightFoot|LeftToeBase|RightToeBase)$/.test(rigid))return;
      local.multiplyMatrices(inverse,o.matrixWorld);
      for(let i=0;i<position.count;i++){
        let owner=rigid;
        if(skinned){
          let best=-1,bone=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>best){best=w;bone=si.getComponent(i,k);}}
          owner=boneName(o.skeleton.bones[bone]);
          if(!PROFILE_BONES.test(owner)&&!LIMBS[owner]&&!/^(LeftToeBase|RightToeBase)$/.test(owner))continue;
          o.getVertexPosition(i,v);
        }else v.fromBufferAttribute(position,i);
        v.applyMatrix4(local);
        if(LIMBS[owner]){let list=limbPoints.get(owner);if(!list)limbPoints.set(owner,list=[]);if(list.length<60000)list.push(v.clone());}
        if(SURFACE_BONES.test(owner)){
          const key=Math.round(v.x/.02)*1000+Math.round(v.y/.02),b=extremes.back.get(key),f=extremes.front.get(key);
          if(!b||v.z>b[2])extremes.back.set(key,[v.x,v.y,v.z,owner]);
          if(!f||v.z<f[2])extremes.front.set(key,[v.x,v.y,v.z,owner]);
        }
        if(!PROFILE_BONES.test(owner))continue;
        const ix=Math.round((v.x-x0)/step),iy=Math.round((v.y-y0)/step);
        if(ix<0||iy<0||ix>=nx||iy>=ny)continue;
        const n=iy*nx+ix;if(v.z>back[n])back[n]=v.z;if(v.z<front[n])front[n]=v.z;samples++;
      }
    });
    // Capsules des membres, dans le repère de liaison (le jeu les reporte ensuite sur l'os animé).
    for(const [name,points] of limbPoints){
      const bone=bones.find(b=>boneName(b)===name),child=bones.find(b=>boneName(b)===LIMBS[name][0]);if(!bone)continue;
      points.head=new T.Vector3().setFromMatrixPosition(bone.matrixWorld).applyMatrix4(inverse);
      points.tail=child?new T.Vector3().setFromMatrixPosition(child.matrixWorld).applyMatrix4(inverse):points.head.clone().add(new T.Vector3(0,.2,0));
      const fit=fitCapsule(points);if(fit)capsules.push({bone:name,kind:LIMBS[name][1],...fit});
    }
  }finally{
    for(let i=0;i<bones.length;i++){bones[i].position.copy(pose[i][0]);bones[i].quaternion.copy(pose[i][1]);}
    model.root.updateMatrixWorld(true);
  }
  // Jambes et pieds pivotent (talon levé, semelle retournée) : leurs deux faces servent aux deux tissus.
  const LIMB_SURFACE=/UpLeg|Leg|Foot|ToeBase/;
  for(const [from,to] of [[extremes.front,extremes.back],[extremes.back,extremes.front]])
    for(const [key,e] of from)if(LIMB_SURFACE.test(e[3]))to.set('x'+key,e);
  const pack=map=>{const list=[...map.values()],points=new Float32Array(list.length*3),owners=list.map(e=>e[3]);
    list.forEach((e,i)=>{points[i*3]=e[0];points[i*3+1]=e[1];points[i*3+2]=e[2];});return {points,owners};};
  return {x0,y0,step,nx,ny,back,front,samples,capsules,surface:{back:pack(extremes.back),front:pack(extremes.front)}};
}

/**
 * Cape et tabard tissés, attachés au squelette natif de Pink War.
 * Coordonnées exprimées dans le repère d'origine du soldat (~2 m avant échelle).
 */
export function addCapeToOriginalSoldier(model, profile, {front=false}={}) {
  const columns=24, rows=40;
  const vertices=(columns+1)*(rows+1);
  const positions=new Float32Array(vertices*3);
  const uv=new Float32Array(vertices*2), indices=[];

  for(let j=0;j<=rows;j++) {
    for(let i=0;i<=columns;i++) {
      const n=j*(columns+1)+i;
      uv[n*2]=i/columns;
      uv[n*2+1]=1-j/rows;
      if(j<rows&&i<columns) {
        const below=n+columns+1;
        indices.push(n, below, n+1, n+1, below, below+1);
      }
    }
  }

  // Woven black fabric, authored locally; the neon piping is real geometry.
  const size=128, pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4;
    const diagonal=((x+y)%12<2)||((x-y+size)%12<2);
    const thread=(x%3===0||y%3===0)?3:0;
    const c=diagonal?54:29+thread;
    pixels.set([c,c,c+2,255],i);
  }
  const texture=new T.DataTexture(pixels,size,size);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(3,9);texture.needsUpdate=true;
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  const pipingHex=profile.masculine?0x62b8ff:0xff1688;

  const geometry=new T.BufferGeometry();
  const vertexAttribute=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',vertexAttribute);
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  geometry.setIndex(indices);

  const fabric=createFabricFinish(T,{map:texture,color:0xb6bbc7,roughness:.84,
    sheenColor:profile.masculine?0x7599b3:0xb17d99});
  fabric.bumpMap=texture;fabric.bumpScale=.0012;
  const cloth=new T.Mesh(geometry,fabric);
  cloth.name=(front?'Shadow / tabard frontal tissé, bordure ':'Shadow / cape dorsale tissée, bordure ')+(profile.masculine?'bleue':'rose');
  cloth.castShadow=true;
  cloth.receiveShadow=true;
  cloth.frustumCulled=false;

  // Bordures en vraies lignes 3D : restent lisibles lorsque la cape est vue de profil.
  const borderMaterial=new T.LineBasicMaterial({
    color:pipingHex,transparent:false,depthTest:true,toneMapped:false,linewidth:1
  });
  function border(count, name) {
    const data=new Float32Array(count*3);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage));
    const line=new T.Line(g,borderMaterial);
    line.name=name;
    line.frustumCulled=false;
    cloth.add(line);
    return {data,geometry:g};
  }
  const leftEdge=border(rows+1,'Liseré '+(profile.masculine?'bleu':'rose')+' gauche');
  const rightEdge=border(rows+1,'Liseré '+(profile.masculine?'bleu':'rose')+' droit');
  const lowerEdge=border(columns+1,'Ourlet '+(profile.masculine?'bleu':'rose'));
  const ribbonMaterial=new T.MeshBasicMaterial({color:pipingHex,side:T.DoubleSide,toneMapped:false});
  const ribbons=[rows+1,rows+1,columns+1].map(count=>{
    const g=new T.BufferGeometry(),a=new Float32Array(count*6),indices=[];
    for(let i=0;i<count-1;i++){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
    g.setAttribute('position',new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage));g.setIndex(indices);
    const mesh=new T.Mesh(g,ribbonMaterial);mesh.frustumCulled=false;cloth.add(mesh);return {g,a};
  });

  // Back cloak after the concept art: falls to the ankles and opens wide (torn hem cut by the fabric's alpha).
  const direction=front?-1:1,topHeight=front?1.055:1.50,length=front?.80:1.27;
  // Cross-sections of the fitted cuirass, waist and belt in the rig's bind
  // frame. The cloth wraps around them instead of hanging on a distant plane.
  const sections=[
    [.95,.184,.127],[1.06,.182,.130],[1.17,.148,.108],
    [1.27,.168,.118],[1.32,.184,.130],[1.39,.211,.140],[1.48,.220,.141]
  ];
  function surface(y,x){
    let a=sections[0],b=a;
    for(let i=1;i<sections.length;i++){
      b=sections[i];if(y<=b[0])break;a=b;
    }
    const t=a===b?0:T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);
    const width=T.MathUtils.lerp(a[1],b[1],t),depth=T.MathUtils.lerp(a[2],b[2],t);
    let d=depth*Math.sqrt(Math.max(.12,1-(x/width)**2))+.004;
    if(curtain){
      // Tenue réelle : le tissu tombe en rideau depuis le point le plus saillant situé au-dessus (omoplates,
      // plaques, ceinture, fessiers), à 8 mm de la surface ; il ne revient jamais à l'intérieur du corps.
      const ix=Math.round((x-curtain.x0)/curtain.step),iy=Math.round((Math.min(y,topHeight)-curtain.y0)/curtain.step);
      if(ix>=0&&ix<curtain.nx&&iy>=0&&iy<curtain.ny){const c=curtain.depth[iy*curtain.nx+ix];if(c>-1)d=Math.max(d,c+.008);}
    }
    return direction*d;
  }
  let curtain=null;
  function setBodyProfile(profile){
    if(!profile){curtain=null;return;}
    const {nx,ny,x0,y0,step}=profile,source=direction>0?profile.back:profile.front;
    const raw=new Float32Array(nx*ny).fill(-Infinity),depth=new Float32Array(nx*ny).fill(-Infinity);
    const top=Math.min(ny-1,Math.round((topHeight-y0)/step));
    for(let ix=0;ix<nx;ix++){
      // Profondeur extérieure (vers le dehors du tissu), cumulée du haut du tissu vers le bas.
      let run=-Infinity;
      for(let iy=top;iy>=0;iy--){const n=iy*nx+ix,z=source[n];if(Number.isFinite(z))run=Math.max(run,direction*z);raw[n]=run;}
    }
    // Élargi de 3 cm de chaque côté : une plaque voisine ne passe pas entre deux colonnes du tissu.
    for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){let m=-Infinity;for(let k=-3;k<=3;k++){const j=ix+k;if(j>=0&&j<nx)m=Math.max(m,raw[iy*nx+j]);}depth[iy*nx+ix]=m;}
    curtain={nx,ny,x0,y0,step,depth};
    // Capsules ajustées sur les pièces réelles de la tenue, portées par leur os.
    fitted=[];
    for(const c of profile.capsules||[]){
      const bone=model.actor.bones.find(b=>b.name.replace(/^mixamorig:?/,'')===c.bone),index=model.actor.bones.indexOf(bone);if(index<0)continue;
      fitted.push({...c,boneObject:bone,inverse:new T.Matrix4().fromArray(model.actor.data.bones[index].inverse),
        A:new T.Vector3().fromArray(c.A),B:new T.Vector3().fromArray(c.B),skin:new T.Matrix4(),start:new T.Vector3(),end:new T.Vector3()});
    }
    fittedLegs=fitted.filter(c=>c.kind==='leg');fittedArms=fitted.filter(c=>c.kind!=='leg');
    // Surface vivante : points extrêmes du côté du tissu, regroupés par os.
    const side=profile.surface?.[direction>0?'back':'front'];live=null;
    if(side?.points?.length){
      const byBone=new Map();
      side.owners.forEach((name,i)=>{let g=byBone.get(name);if(!g)byBone.set(name,g=[]);g.push(i);});
      const groups=[];
      for(const [name,idx] of byBone){
        const bone=model.actor.bones.find(b=>b.name.replace(/^mixamorig:?/,'')===name),index=model.actor.bones.indexOf(bone);if(index<0)continue;
        const pts=new Float32Array(idx.length*3);idx.forEach((k,j)=>pts.set(side.points.subarray(k*3,k*3+3),j*3));
        groups.push({bone,inverse:new T.Matrix4().fromArray(model.actor.data.bones[index].inverse),pts,skin:new T.Matrix4()});
      }
      live={groups,grid:new Float32Array(LIVE_NX*LIVE_NY),wide:new Float32Array(LIVE_NX*LIVE_NY)};
    }
  }
  // Grille de la surface vivante (repère du personnage) : 2 cm, x de −0,6 à 0,6 m, y de −0,2 à 1,9 m.
  const LIVE_STEP=.02,LIVE_X0=-.6,LIVE_Y0=-.2,LIVE_NX=61,LIVE_NY=106;
  let live=null;const liveVector=new T.Vector3();
  function rebuildLiveSurface(){
    const {grid,wide,groups}=live;grid.fill(-Infinity);
    for(const g of groups){
      g.skin.multiplyMatrices(inverseRoot,g.bone.matrixWorld).multiply(g.inverse);const e=g.skin.elements,p=g.pts;
      for(let i=0;i<p.length;i+=3){
        const x=p[i],y=p[i+1],z=p[i+2];
        const wx=e[0]*x+e[4]*y+e[8]*z+e[12],wy=e[1]*x+e[5]*y+e[9]*z+e[13],wz=e[2]*x+e[6]*y+e[10]*z+e[14];
        const ix=Math.round((wx-LIVE_X0)/LIVE_STEP),iy=Math.round((wy-LIVE_Y0)/LIVE_STEP);
        if(ix<0||iy<0||ix>=LIVE_NX||iy>=LIVE_NY)continue;
        const n=iy*LIVE_NX+ix,d=direction*wz;if(d>grid[n])grid[n]=d;
      }
    }
    // Élargie d'une case : aucun trou entre deux points relevés.
    for(let iy=0;iy<LIVE_NY;iy++)for(let ix=0;ix<LIVE_NX;ix++){
      let m=-Infinity;
      for(let dy=-1;dy<=1;dy++){const y=iy+dy;if(y<0||y>=LIVE_NY)continue;for(let dx=-1;dx<=1;dx++){const x=ix+dx;if(x<0||x>=LIVE_NX)continue;const v=grid[y*LIVE_NX+x];if(v>m)m=v;}}
      wide[iy*LIVE_NX+ix]=m;
    }
  }
  function aboveLiveSurface(p){
    const ix=Math.round((p.x-LIVE_X0)/LIVE_STEP),iy=Math.round((p.y-LIVE_Y0)/LIVE_STEP);
    if(ix<0||iy<0||ix>=LIVE_NX||iy>=LIVE_NY)return false;
    const d=live.wide[iy*LIVE_NX+ix];if(d===-Infinity)return false;
    if(direction*p.z<d+.006)p.z=direction*(d+.006);
    return true;
  }
  let fitted=[],fittedLegs=[],fittedArms=[];
  // The top seam is buried under the lower/front and scapular/back plates.
  const anchor=new T.Group();
  anchor.name=front?'Tabard / fixation sous le sternum':'Cape / fixation sous les plaques dorsales';
  const bodyIndex=model.actor.bones.indexOf(model.body);
  const bindInverse=new T.Matrix4().fromArray(model.actor.data.bones[bodyIndex].inverse);
  const frame=bindInverse.clone().multiply(new T.Matrix4().makeTranslation(0,topHeight,surface(topHeight,0)));
  frame.decompose(anchor.position,anchor.quaternion,anchor.scale);
  model.body.add(anchor);
  anchor.add(cloth);
  cloth.position.set(0,0,0);
  cloth.rotation.set(0,0,0);

  const hip=model.actor.bone('Hips'),hipIndex=model.actor.bones.indexOf(hip);
  const hipBindInverse=new T.Matrix4().fromArray(model.actor.data.bones[hipIndex].inverse);
  const jetPivot=new T.Vector3(),jetFrame=new T.Matrix4(),jetOffset=new T.Vector3();
  const inverseRoot=new T.Matrix4(),bodySkin=new T.Matrix4(),hipSkin=new T.Matrix4(),toAnchor=new T.Matrix4();
  // Le buste plie sur quatre os (bassin, bas, milieu et haut du dos) : le tissu les suit comme la peau du corps,
  // interpolé entre les hauteurs de liaison de ces os, au lieu d'un seul mélange poitrine / bassin.
  const torso=['Hips','Spine','Spine1','Spine2'].map(name=>{
    const bone=name==='Spine2'?model.body:model.actor.bone(name),index=model.actor.bones.indexOf(bone);
    if(!bone||index<0)return null;
    const inverse=new T.Matrix4().fromArray(model.actor.data.bones[index].inverse);
    const height=new T.Vector3().applyMatrix4(inverse.clone().invert()).y;
    return {bone,inverse,height,skin:new T.Matrix4()};
  });
  const spineChain=torso.every(Boolean)&&torso.every((t,i)=>i===0||t.height>torso[i-1].height)?torso:null;
  const torsoPoint=new T.Vector3();
  function skinTorso(p,y){
    const c=spineChain;
    if(y<=c[0].height){p.applyMatrix4(c[0].skin);return;}
    for(let i=1;i<c.length;i++){
      if(y<=c[i].height||i===c.length-1){
        const w=T.MathUtils.clamp((y-c[i-1].height)/(c[i].height-c[i-1].height),0,1);
        torsoPoint.copy(p).applyMatrix4(c[i-1].skin);p.applyMatrix4(c[i].skin).lerp(torsoPoint,1-w);return;
      }
    }
  }
  const point=new T.Vector3(),upperPoint=new T.Vector3(),lowerPoint=new T.Vector3();
  // Four inexpensive capsules keep the free fabric outside the moving legs.
  // No raycasts, triangle traversal or per-vertex allocations in the XR loop.
  // Rayons relevés sur la tenue 6 (plaques comprises, 99e centile autour de l'os), du haut vers le bas du segment.
  const capsules=[];
  for(const side of ['Left','Right'])for(const [a,b,r0,r1] of [
    ['UpLeg','Leg',.172,.152],['Leg','Foot',.145,.126],['Foot','ToeBase',.128,.11]
  ]){
    const A=model.actor.bone(side+a),B=model.actor.bone(side+b);if(!A||!B)continue;
    capsules.push({a:A,b:B,r0,r1,start:new T.Vector3(),end:new T.Vector3()});
  }
  // Marge (positive = à l'intérieur) du point (x, y, z) dans la capsule effilée c.
  function capsuleDepth(c,x,y,z,tMin=0){
    const sx=c.end.x-c.start.x,sy=c.end.y-c.start.y,sz=c.end.z-c.start.z,den=sx*sx+sy*sy+sz*sz;
    const t=den<1e-10?0:Math.min(1,Math.max(tMin,((x-c.start.x)*sx+(y-c.start.y)*sy+(z-c.start.z)*sz)/den));
    const dx=x-(c.start.x+sx*t),dy=y-(c.start.y+sy*t),dz=z-(c.start.z+sz*t);
    return c.r0+(c.r1-c.r0)*t-Math.sqrt(dx*dx+dy*dy+dz*dz);
  }
  // Sortie de la capsule le long de la ligne de poussée (axe z), dans le sens donné : vrai point de sortie même
  // quand le membre est presque parallèle à la poussée (avant-bras tendu, genou levé).
  function exitAlongZ(c,x,y,z,sign,tMin=0){
    let inside=z,outside=z,step=.01;
    for(let k=0;k<80;k++){outside+=sign*step;if(capsuleDepth(c,x,y,outside,tMin)<=0)break;inside=outside;step=Math.min(.03,step*1.25);}
    for(let k=0;k<6;k++){const mid=(inside+outside)*.5;if(capsuleDepth(c,x,y,mid,tMin)>0)inside=mid;else outside=mid;}
    return outside+sign*.005;
  }
  function pushOut(p,c,tMin){
    if(capsuleDepth(c,p.x,p.y,p.z,tMin)<=0)return;
    p.z=exitAlongZ(c,p.x,p.y,p.z,direction,tMin);
  }
  function avoidLegs(p,tMin=0){
    if(fittedLegs.length){
      for(const c of fittedLegs){
        // Pied qui se pose, orteils relevés : l'ourlet se drape devant lui au lieu de glisser sous la semelle.
        const low=Math.min(c.start.y,c.end.y),y=p.y,under=c.bone.endsWith('Foot')&&y<low&&low-y<.2;
        if(under)p.y=low;
        pushOut(p,c,c.bone.endsWith('UpLeg')?tMin:0);
        if(under)p.y=y;
      }
      return;
    }
    for(const {start:a,end:b,r0,r1} of capsules){
      const dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy;
      const t=den<1e-10?0:T.MathUtils.clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/den,tMin,1);
      const x=a.x+dx*t,y=a.y+dy*t,z=T.MathUtils.lerp(a.z,b.z,t),r=r0+(r1-r0)*t;
      const d2=(p.x-x)**2+(p.y-y)**2;
      if(d2<r*r){
        const boundary=z+direction*(Math.sqrt(r*r-d2)+.005);
        p.z=direction>0?Math.max(p.z,boundary):Math.min(p.z,boundary);
      }
    }
  }

  // Bras (plaques Ultimate comprises) : capsules 3D. Le tissu reste du côté où il se trouvait à l'image
  // précédente (dans le dos d'un bras qui recule, derrière un avant-bras qui vise), sans jamais traverser le corps.
  const arms=[];
  for(const side of ['Left','Right']){
    const arm=model.actor.bone(side+'Arm'),fore=model.actor.bone(side+'ForeArm'),hand=model.actor.bone(side+'Hand');
    if(!arm||!fore||!hand)continue;
    arms.push({a:arm,b:fore,r0:.172,r1:.118,start:new T.Vector3(),end:new T.Vector3()});
    arms.push({a:fore,b:hand,r0:side==='Left'?.148:.126,r1:side==='Left'?.13:.112,start:new T.Vector3(),end:new T.Vector3()});
    arms.push({a:hand,b:hand,hand:fore,r0:.085,r1:.075,start:new T.Vector3(),end:new T.Vector3()});
  }
  // Casque : sphère autour de la tête (le haut du tissu ne passe pas dans le casque quand la tête bascule).
  const headBone=model.actor.bone('Head');
  if(headBone)arms.push({a:headBone,b:headBone,head:true,r0:.15,r1:.15,start:new T.Vector3(),end:new T.Vector3()});
  const lastZ=new Float64Array(vertices);let hasLast=false;
  const closest=new T.Vector3(),segment=new T.Vector3();
  function avoidArms(p,k,baseZ){
    for(const c of fittedArms.length?[...fittedArms,...arms.filter(a=>a.hand)]:arms){
      if(capsuleDepth(c,p.x,p.y,p.z)<=0)continue;
      // Côté du membre où se trouvait le tissu à l'image précédente (centre de la capsule à cette hauteur).
      segment.subVectors(c.end,c.start);const den=segment.lengthSq();
      const t=den<1e-10?0:T.MathUtils.clamp(((p.x-c.start.x)*segment.x+(p.y-c.start.y)*segment.y+(p.z-c.start.z)*segment.z)/den,0,1);
      closest.copy(c.start).addScaledVector(segment,t);
      const side=(hasLast?lastZ[k]:p.z)-closest.z;
      const inner=c.kind!=='head'&&!c.head&&side*direction<0?exitAlongZ(c,p.x,p.y,p.z,-direction):null;
      p.z=inner!==null&&(inner-baseZ)*direction>=-.006?inner:exitAlongZ(c,p.x,p.y,p.z,direction);
    }
  }
  // Jetpack NPS-03 : le tissu passe dessous, jamais à travers (boîte du module, repère de sa fixation).
  const jetLocal=new T.Matrix4(),jetInverse=new T.Matrix4(),jetPoint=new T.Vector3();let jetActive=false,jetBox=null,jetSource=null;
  // The actual stowed display's cached envelope follows the same chest bone.
  // Keep the cloak beneath the magnetised prop without touching its design.
  const carryLocal=new T.Matrix4(),carryInverse=new T.Matrix4(),carryPoint=new T.Vector3();let carryBox=null;
  function underDorsal(p){
    carryPoint.copy(p).applyMatrix4(carryInverse);const b=carryBox;
    if(carryPoint.x<b.min.x||carryPoint.x>b.max.x||carryPoint.y<b.min.y||carryPoint.y>b.max.y||carryPoint.z<b.min.z)return;
    carryPoint.z=b.min.z;p.copy(carryPoint.applyMatrix4(carryLocal));
  }
  // Boîte réelle du module (toutes ses pièces visibles, hors flammes et fumée), dans le repère de sa fixation.
  function measureJetpack(mount){
    const box=new T.Box3(),local=new T.Matrix4(),inverse=new T.Matrix4().copy(mount.matrixWorld).invert(),b=new T.Box3();
    mount.traverse(o=>{
      if(!o.isMesh||o.isInstancedMesh||/flame|impulsion|smoke|Jetpack \//i.test(o.name))return;
      let shown=true;for(let q=o;q&&q!==mount;q=q.parent)if(!q.visible){shown=false;break;}if(!shown)return;
      o.geometry.computeBoundingBox?.();if(!o.geometry.boundingBox)return;
      b.copy(o.geometry.boundingBox).applyMatrix4(local.multiplyMatrices(inverse,o.matrixWorld));box.union(b);
    });
    return box.isEmpty()?null:box.expandByScalar(.012);
  }
  function underJetpack(p){
    jetPoint.copy(p).applyMatrix4(jetInverse);const b=jetBox;
    if(jetPoint.x<b.min.x||jetPoint.x>b.max.x||jetPoint.y<b.min.y||jetPoint.y>b.max.y||jetPoint.z<b.min.z||jetPoint.z>b.max.z)return;
    jetPoint.z=b.min.z;p.copy(jetPoint.applyMatrix4(jetLocal));
  }

  // Animations continues amorties (mouvement d'ensemble + vague se propageant
  // le long du tissu). Le haut reste parfaitement fixe sous le bloc dorsal.
  const sway=new Float32Array(rows+1);
  const swayVelocity=new Float32Array(rows+1);
  const billow=new Float32Array(rows+1);
  const billowVelocity=new Float32Array(rows+1);
  // Tenue 6 (décembre 2026) : mouvement avant / arrière fluide. Le tissu reçoit l'inertie réelle du porteur
  // (accélération de l'attache, exprimée dans le repère du personnage) : il traîne quand le héros démarre,
  // bascule vers l'avant quand il freine, s'écarte dans les virages. Les entrées de locomotion sont lissées,
  // l'intégration est faite en sous-pas (≤ 1/120 s) pour rester douce à 20–30 images/s, et le tissu repoussé
  // par une jambe se relâche progressivement au lieu de claquer.
  const legPush=new Float64Array(vertices);
  // Part « inertie » de l'écartement, simulée à part : vers l'extérieur elle s'applique APRÈS les jambes
  // (le tissu se décolle des cuisses), vers le corps AVANT les jambes (jamais à travers elles).
  const swing=new Float64Array(rows+1),swingVelocity=new Float64Array(rows+1);
  const anchorWorld=new T.Vector3(),anchorPrevious=new T.Vector3(),anchorVelocity=new T.Vector3();
  const anchorAccel=new T.Vector3(),rootQuaternion=new T.Quaternion(),rootScale=new T.Vector3(),scratch=new T.Vector3(),scratchQ=new T.Quaternion();
  let hasAnchorHistory=false,velocityPrimed=false;
  let velocitySmooth=0,lateralSmooth=0,turnSmooth=0,accelForward=0,accelLateral=0,accelVertical=0;
  let previousTime=null, activitySmooth=.12;
  const fabricWind={};
  // Cape qui flotte (décembre 2026) : la partie libre du tissu (sous la charnière y = 0,95 m, ceinture : la taille suit le bassin) est une corde de
  // ROPE_N nœuds simulée dans le repère du personnage (x latéral, y vertical, o = vers l'extérieur du tissu) :
  // gravité, traînée de l'air relatif (course, pas de côté, chute), force d'inertie (démarrage, freinage, virage)
  // et longueur conservée. En course l'ourlet se soulève et part loin derrière ; au repos il retombe le long du corps.
  const ROPE_N=24,hingeV=T.MathUtils.clamp((topHeight-.95)/length,0,.6),ropeLen=length*(1-hingeV),ropeSeg=ropeLen/(ROPE_N-1);
  const rope={x:new Float64Array(ROPE_N),y:new Float64Array(ROPE_N),o:new Float64Array(ROPE_N),px:new Float64Array(ROPE_N),py:new Float64Array(ROPE_N),po:new Float64Array(ROPE_N)};
  for(let i=0;i<ROPE_N;i++){rope.y[i]=rope.py[i]=-i*ropeSeg;}
  const anchorVelLocal=new T.Vector3();let airForward=0,airLateral=0,airVertical=0,flutter=0;
  function stepRope(dt,givenForward,givenLateral,givenVertical,pitch){
    // Vent relatif : vitesse mesurée de l'attache (le héros se déplace vraiment) ou, si la racine est fixe
    // (aperçus, tenues), la vitesse de locomotion annoncée.
    const mf=-anchorVelLocal.z,ml=anchorVelLocal.x,mv=anchorVelLocal.y;
    const f=Math.abs(mf)>=Math.abs(givenForward)*.5?mf:givenForward,l=Math.abs(ml)>=Math.abs(givenLateral)*.5?ml:givenLateral;
    const v=Math.abs(mv)>Math.abs(givenVertical)*.5?mv:givenVertical;
    const kIn=1-Math.exp(-dt*7);
    airForward+=(f-airForward)*kIn;airLateral+=(l-airLateral)*kIn;airVertical+=(v-airVertical)*kIn;
    flutter+=(Math.min(1,Math.hypot(airForward,airLateral,airVertical*.6)/5.5)-flutter)*(1-Math.exp(-dt*3));
    const drag=1.7,g=9.81,settle=4.2; // settle : frottement interne du tissu (amortit les oscillations, ne change pas l'angle)
    // Resolve airflow in the cloth frame. At high pitch it runs along
    // the legs instead of lifting the hem straight through the exhaust.
    const c=Math.cos(pitch),s=Math.sin(pitch);
    const windX=-airLateral,windY=-airVertical*c+airForward*s;
    const windO=(airForward*c+airVertical*s)*direction+.22;
    const pseudoX=-accelLateral+turnSmooth*airForward*.9,pseudoY=-accelVertical,pseudoO=accelForward*direction;
    const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps;
    for(let step=0;step<steps;step++){
      for(let i=1;i<ROPE_N;i++){
        // Le bas, plus libre, prend plus le vent (surface plus large, moins tenu).
        const free=.75+.45*i/(ROPE_N-1);
        const vx=(rope.x[i]-rope.px[i])/h,vy=(rope.y[i]-rope.py[i])/h,vo=(rope.o[i]-rope.po[i])/h;
        const ax=drag*free*(windX-vx)-settle*vx+pseudoX,ay=-g+drag*free*(windY-vy)-settle*vy+pseudoY,ao=drag*free*(windO-vo)-settle*vo+pseudoO;
        rope.px[i]=rope.x[i];rope.py[i]=rope.y[i];rope.po[i]=rope.o[i];
        rope.x[i]+=vx*h+ax*h*h;rope.y[i]+=vy*h+ay*h*h;rope.o[i]+=vo*h+ao*h*h;
      }
      // Longueurs conservées par projection symétrique (stable ; la projection « en chaîne » faisait battre l'ourlet).
      for(let it=0;it<10;it++){
        rope.x[0]=rope.y[0]=rope.o[0]=0;
        for(let i=1;i<ROPE_N;i++){
          const dx=rope.x[i]-rope.x[i-1],dy=rope.y[i]-rope.y[i-1],dz=rope.o[i]-rope.o[i-1],len=Math.hypot(dx,dy,dz)||1e-6,d=(len-ropeSeg)/len;
          const wa=i===1?0:.5,wb=i===1?1:.5;
          rope.x[i-1]+=dx*d*wa;rope.y[i-1]+=dy*d*wa;rope.o[i-1]+=dz*d*wa;
          rope.x[i]-=dx*d*wb;rope.y[i]-=dy*d*wb;rope.o[i]-=dz*d*wb;
        }
        // Jamais vers l'intérieur du corps ; l'ourlet ne remonte pas au-dessus de ≈ 75° de la verticale.
        for(let i=1;i<ROPE_N;i++){
          if(rope.o[i]<0){rope.o[i]=0;if(rope.po[i]<0)rope.po[i]=0;}
          if(rope.y[i]>-.012*i)rope.y[i]=-.012*i;
        }
      }
      // Le tissu ne s'allonge pas sous son propre poids : aucun nœud plus bas que sa position de repos.
      for(let i=1;i<ROPE_N;i++)if(rope.y[i]<-i*ropeSeg){rope.y[i]=-i*ropeSeg;if(rope.py[i]<rope.y[i])rope.py[i]=rope.y[i];}
    }
  }
  function resetRope(){for(let i=0;i<ROPE_N;i++){rope.x[i]=rope.px[i]=0;rope.o[i]=rope.po[i]=0;rope.y[i]=rope.py[i]=-i*ropeSeg;}airForward=airLateral=airVertical=flutter=0;}
  const ropeOut={x:0,y:0,o:0};
  function ropeOffset(v){
    const sNorm=(v-hingeV)/(1-hingeV);if(sNorm<=0){ropeOut.x=ropeOut.y=ropeOut.o=0;return ropeOut;}
    const f=Math.min(ROPE_N-1-1e-6,sNorm*(ROPE_N-1)),i=Math.floor(f),w=f-i;
    ropeOut.x=rope.x[i]+(rope.x[i+1]-rope.x[i])*w;
    ropeOut.y=rope.y[i]+(rope.y[i+1]-rope.y[i])*w+sNorm*ropeLen;
    ropeOut.o=rope.o[i]+(rope.o[i+1]-rope.o[i])*w;
    return ropeOut;
  }
  function trackInertia(dt){
    anchor.getWorldPosition(anchorWorld);
    model.root.matrixWorld.decompose(scratch,rootQuaternion,rootScale);
    const scale=Math.max(1e-4,rootScale.y);
    if(!hasAnchorHistory||dt<=1e-5||anchorWorld.distanceTo(anchorPrevious)>2.5*scale){
      // Premier rendu ou téléportation (réapparition, changement de scène) : aucune secousse.
      anchorPrevious.copy(anchorWorld);anchorVelocity.set(0,0,0);anchorVelLocal.set(0,0,0);hasAnchorHistory=true;velocityPrimed=false;return;
    }
    scratch.subVectors(anchorWorld,anchorPrevious).divideScalar(dt*scale);
    anchorPrevious.copy(anchorWorld);
    if(!velocityPrimed){anchorVelocity.copy(scratch);velocityPrimed=true;return;}
    anchorAccel.subVectors(scratch,anchorVelocity).divideScalar(dt);
    anchorVelocity.copy(scratch);
    anchorVelLocal.copy(scratch).applyQuaternion(scratchQ.copy(rootQuaternion).invert());
    // Accélération dans le repère du personnage (avant = −z local), bornée et lissée.
    anchorAccel.applyQuaternion(rootQuaternion.invert()).clampLength(0,30);
    const k=1-Math.exp(-dt*9);
    accelForward+=(-anchorAccel.z-accelForward)*k;
    accelLateral+=(anchorAccel.x-accelLateral)*k;
    accelVertical+=(anchorAccel.y-accelVertical)*k;
  }
  function update(time,motion='idle',wind=.6,{symmetric=false,velocity=0,lateral=0,turn=0,vertical=0}={}) {
    const dt=previousTime==null?.016:Math.max(0,Math.min(.06,time-previousTime));
    previousTime=time;
    const targetActivity=
      motion==='run'||motion==='runFire'?1:
      motion==='walk'||motion==='walkFire'||motion==='crouchWalk'?.52:
      motion==='jump'?.76:.12;
    // Pas de rupture de vitesse lors des changements marche/course/repos.
    activitySmooth+=(targetActivity-activitySmooth)*(1-Math.exp(-dt*3.1));
    const inputBlend=1-Math.exp(-dt*5.5);
    velocitySmooth+=(velocity-velocitySmooth)*inputBlend;
    lateralSmooth+=(lateral-lateralSmooth)*inputBlend;
    turnSmooth+=(turn-turnSmooth)*inputBlend;
    model.root.updateMatrixWorld(true);
    const pitch=symmetric?0:(model.jumpPose?.jetPitch||0);
    if(!symmetric){trackInertia(dt);if(dt>1e-6)stepRope(dt,velocity,lateral,vertical,pitch);}
    const strength=Math.max(0,Math.min(1,wind))*(.32+.68*activitySmooth);
    // Inertie : démarrer pousse l'ourlet vers l'arrière, freiner le projette vers l'avant (dans le sens de
    // `direction`, positif = vers l'extérieur du tissu). Chute : le tissu flotte un peu plus loin du corps.
    const inertiaDepth=symmetric?0:T.MathUtils.clamp(accelForward*.0018*direction+Math.max(0,-accelVertical-2)*.0006,-.02,.05);
    const inertiaSide=symmetric?0:T.MathUtils.clamp(-accelLateral*.0045,-.10,.10);
    const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps;
    for(let step=0;step<steps;step++){
      const t=time-dt+h*(step+1);
      for(let j=1;j<=rows;j++) {
        const v=j/rows,lag=Math.pow(v,1.50);
        // Ondulation retardée depuis l'attache : l'ourlet garde son inertie.
        const targetSway=lag*(
          (.011+.072*strength)*Math.sin(t*(1.0+activitySmooth)-v*3.0) +
          .010*Math.sin(t*.52-v*1.4)-Math.max(-.08,Math.min(.08,lateralSmooth*.012+turnSmooth*.035))+inertiaSide);
        const targetBillow=lag*(
          .012+.045*strength +
          (.008+.045*strength)*Math.sin(t*(1.22+activitySmooth*.65)-v*3.6));
        // Ressort amorti avec transmission vers les rangées inférieures (bas plus souple, plus lent).
        const spring=17-6*v, damping=6.4-2.2*v, transfer=10;
        const lateralForce=(targetSway-sway[j])*spring-swayVelocity[j]*damping+
          (sway[j-1]-sway[j])*transfer;
        const depth=(targetBillow-billow[j])*spring-billowVelocity[j]*damping+
          (billow[j-1]-billow[j])*transfer;
        swayVelocity[j]+=lateralForce*h;
        billowVelocity[j]+=depth*h;
        sway[j]+=swayVelocity[j]*h;
        billow[j]+=billowVelocity[j]*h;
        // Jamais plaqué à travers l'armure : légère pression contre le corps tolérée seulement.
        if(billow[j]<-.012){billow[j]=-.012;if(billowVelocity[j]<0)billowVelocity[j]*=.3;}
        // Balancier d'inertie : pendule amorti (≈ 0,5 Hz pour l'ourlet), transmis de rangée en rangée.
        const swingForce=(lag*inertiaDepth-swing[j])*(15-5*v)-swingVelocity[j]*(4.6-1.4*v)+(swing[j-1]-swing[j])*10;
        swingVelocity[j]+=swingForce*h;swing[j]+=swingVelocity[j]*h;
      }
    }
    sway[0]=0;billow[0]=0;swayVelocity[0]=0;billowVelocity[0]=0;swing[0]=0;swingVelocity[0]=0;
    const pushRelease=Math.exp(-dt*7);

    inverseRoot.copy(model.root.matrixWorld).invert();
    // Keep the cloth solver in the tilted pilot's frame. All collision
    // capsules, the armour surface and the jetpack use this same frame.
    if(pitch){
      jetPivot.setFromMatrixPosition(hip.matrixWorld).applyMatrix4(inverseRoot);
      jetFrame.makeRotationX(-pitch);
      jetOffset.copy(jetPivot).applyMatrix4(jetFrame).negate().add(jetPivot);
      inverseRoot.premultiply(jetFrame.setPosition(jetOffset));
    }
    bodySkin.multiplyMatrices(inverseRoot,model.body.matrixWorld).multiply(bindInverse);
    hipSkin.multiplyMatrices(inverseRoot,hip.matrixWorld).multiply(hipBindInverse);
    if(spineChain)for(const t of spineChain)t.skin.multiplyMatrices(inverseRoot,t.bone.matrixWorld).multiply(t.inverse);
    toAnchor.copy(anchor.matrixWorld).invert().multiply(model.root.matrixWorld);
    if(pitch)toAnchor.multiply(jetFrame.invert());
    for(const c of capsules){
      c.start.setFromMatrixPosition(c.a.matrixWorld).applyMatrix4(inverseRoot);
      c.end.setFromMatrixPosition(c.b.matrixWorld).applyMatrix4(inverseRoot);
    }
    for(const c of fitted){
      c.skin.multiplyMatrices(inverseRoot,c.boneObject.matrixWorld).multiply(c.inverse);
      c.start.copy(c.A).applyMatrix4(c.skin);c.end.copy(c.B).applyMatrix4(c.skin);
    }
    const useLive=live&&!symmetric&&anchor.visible;
    if(useLive)rebuildLiveSurface();
    for(const c of arms){
      c.start.setFromMatrixPosition(c.a.matrixWorld).applyMatrix4(inverseRoot);
      if(c.head){c.start.y+=.06;c.end.copy(c.start);}
      else if(c.hand){c.end.setFromMatrixPosition(c.hand.matrixWorld).applyMatrix4(inverseRoot);c.end.sub(c.start).multiplyScalar(-.45).add(c.start);}
      else c.end.setFromMatrixPosition(c.b.matrixWorld).applyMatrix4(inverseRoot);
    }
    const jet=!front&&!symmetric?model.jetpackFX?.root:null;
    jetActive=false;
    if(jet){let shown=true;for(let q=jet;q&&q!==model.root;q=q.parent)if(!q.visible){shown=false;break;}
      if(shown){
        const signature=jet.children.length+':'+(jet.children[0]?.children.length||0);
        if(!jetBox||jetSource!==signature){jetBox=measureJetpack(jet);jetSource=signature;}
        if(jetBox){jetLocal.multiplyMatrices(inverseRoot,jet.matrixWorld);jetInverse.copy(jetLocal).invert();jetActive=true;}
      }}
    const gear=!front&&!symmetric?model.shadowUnit?.gear:null,rack=gear?.rackAnchor;
    carryBox=rack?.visible?gear?.getDorsalBounds?.():null;
    if(carryBox){carryLocal.multiplyMatrices(inverseRoot,rack.matrixWorld);carryInverse.copy(carryLocal).invert();}
    if(symmetric)for(let i=0;i<2;i++)for(const end of ['start','end']){
      const a=capsules[i][end],b=capsules[i+2][end];
      const x=(Math.abs(a.x)+Math.abs(b.x))*.5,y=(a.y+b.y)*.5,z=(a.z+b.z)*.5;
      a.set(-x,y,z);b.set(x,y,z);
    }

    for(let j=0;j<=rows;j++) {
      const v=j/rows,lag=Math.pow(v,1.4);
      const y=topHeight-length*v;
      const release=T.MathUtils.smoothstep(1.22-y,0,.30);
      const width=front?(.171-.047*v):(.392+.342*Math.pow(v,1.15));
      for(let i=0;i<=columns;i++) {
        const u=i/columns,edge=2*u-1,n=(j*(columns+1)+i)*3;
        // Deux plis verticaux amples, sans vibrations rapides.
        const fold=(symmetric?.0025*Math.sin(v*Math.PI)*Math.cos(edge*Math.PI*2):
          Math.sin(u*Math.PI*3.2+v*1.8-time*.72)*(.0035+.005*strength)*lag)*release;
        // Broad resting pleats and the reference's three delayed ripples.
        // Apply these before leg collision so wind cannot push cloth through armour.
        const pleat=Math.cos(u*Math.PI*8)*(.008+.008*v)*lag;
        sampleFabricWind(u,v,time,strength,fabricWind);
        const x=edge*width*.5;
        const z=surface(curtain?y:Math.max(.95,y),x);
        point.set(x,y,z);
        if(y>=1.06){
          // Share the bend between chest and pelvis. A crouch must not make
          // the whole metre of cape rotate as a rigid extension of the chest.
          if(spineChain&&curtain)skinTorso(point,y);
          else{
            const chestWeight=T.MathUtils.smoothstep(y,1.06,front?1.32:1.39);
            upperPoint.copy(point).applyMatrix4(bodySkin);
            lowerPoint.copy(point).applyMatrix4(hipSkin);
            point.copy(lowerPoint).lerp(upperPoint,chestWeight);
          }
        }else{
          point.set(x,1.06,surface(1.06,x)).applyMatrix4(hipSkin);
          point.y+=y-1.06;
          point.z+=z-surface(1.06,x);
        }
        const baseZ=point.z;
        if(!symmetric){
          point.x+=(sway[j]+fold+fabricWind.x*.18)*release;
          point.y+=(.008*lag*Math.sin(time*1.05-v*2.9+edge*1.1)*(strength+.10)+fabricWind.y*.18)*release;
        }
        point.z+=direction*(billow[j]+Math.min(0,swing[j])+fold*.45+pleat+(symmetric?0:fabricWind.z*.24))*release;
        if(!symmetric&&v>hingeV){
          const r=ropeOffset(v),sNorm=(v-hingeV)/(1-hingeV);
          // Claquement du tissu au vent de la course : ondes qui descendent vers l'ourlet, bords plus vifs.
          const snap=flutter*sNorm*sNorm*(.05*Math.sin(time*8.4-v*11+u*2.6)+.022*Math.sin(time*13.1+u*9-v*5));
          point.x+=r.x+flutter*sNorm*sNorm*.03*edge*Math.sin(time*9.3+v*7.5);
          point.y+=r.y;
          point.z+=direction*(r.o+Math.max(-r.o,snap));
        }
        // Plis et vent ne creusent jamais le tissu sous la surface relevée du corps.
        if((point.z-baseZ)*direction<-.006)point.z=baseZ-direction*.006;
        // Sol d'abord : relever l'ourlet après les collisions le ferait rentrer dans un pied posé.
        point.y=Math.max(.055,point.y);
        if(j>0){
          // Jambe : poussée immédiate (pas de pénétration), relâchement amorti (pas de claquement).
          // Au-dessus du bassin, seule la moitié basse de la cuisse compte (genou levé, saut).
          const before=point.z;avoidLegs(point,y<1.06?0:.45);
          const needed=Math.max(0,(point.z-before)*direction),pushed=Math.max(needed,legPush[n/3]*pushRelease);
          point.z=before+direction*pushed;
          // Le relâchement ne doit pas ramener le tissu dans la jambe ou la botte qu'il vient de contourner.
          if(pushed>needed)avoidLegs(point,y<1.06?0:.45);
          legPush[n/3]=(point.z-before)*direction;
        }
        if(swing[j]>0)point.z+=direction*swing[j]*release;
        // La couture du haut (rangée 0) reste glissée sous les plaques : c'est l'attache.
        if(useLive&&j>0)aboveLiveSurface(point);
        if(!symmetric&&j>0)avoidArms(point,n/3,baseZ);
        if(jetActive&&j>0){
          // Jetpack plaqué sur le dos : la cape glisse sous le module mais jamais dans les plaques. Là où la
          // surface du corps n'est pas relevée, on ne la repousse pas vers le corps (elle reste cachée par le module).
          const keepX=point.x,keepY=point.y,keepZ=point.z;underJetpack(point);
          if(useLive){if(!aboveLiveSurface(point))point.set(keepX,keepY,keepZ);}
          else if((point.z-keepZ)*direction<0)point.set(keepX,keepY,keepZ);
        }
        if(carryBox&&j>0){
          underDorsal(point);
          // Keep the lower fabric on the outside of its body surface.
          if(useLive)aboveLiveSurface(point);
          if((point.z-baseZ)*direction<-.006)point.z=baseZ-direction*.006;
        }
        lastZ[n/3]=point.z;
        point.applyMatrix4(toAnchor).toArray(positions,n);
      }
    }
    hasLast=!symmetric;
    geometry.attributes.position.needsUpdate=true;
    geometry.computeVertexNormals();
    // Les liserés 3D suivent précisément la géométrie déformée.
    for(let j=0;j<=rows;j++){
      const a=j*(columns+1)*3,b=(j*(columns+1)+columns)*3;
      leftEdge.data.set(positions.subarray(a,a+3),j*3);
      rightEdge.data.set(positions.subarray(b,b+3),j*3);
    }
    for(let i=0;i<=columns;i++){
      const a=(rows*(columns+1)+i)*3;
      lowerEdge.data.set(positions.subarray(a,a+3),i*3);
    }
    const strips=[leftEdge,rightEdge,lowerEdge];
    for(let k=0;k<strips.length;k++){
      const strip=strips[k],{g,a}=ribbons[k];
      strip.geometry.attributes.position.needsUpdate=true;
      for(let i=0;i<strip.data.length/3;i++){
        const p=i*3,n=i*6;
        for(let side=0;side<2;side++){
          a[n+side*3]=strip.data[p]+(k<2?(side-.5)*.005:0);
          a[n+side*3+1]=strip.data[p+1]+(k===2?(side-.5)*.005:0);
          a[n+side*3+2]=strip.data[p+2]+(front?-.001:.001);
        }
      }
      g.attributes.position.needsUpdate=true;
    }
  }
  update(0,'idle',.60);

  return {
    anchor,update,setBodyProfile,
    inertia(){return {forward:accelForward,lateral:accelLateral,vertical:accelVertical};},
    flow(){const n=ROPE_N-1;return {x:rope.x[n],y:rope.y[n],o:rope.o[n],air:airForward,flutter};},
    dispose(){
      for(const strip of [leftEdge,rightEdge,lowerEdge])strip.geometry.dispose();
      for(const {g} of ribbons)g.dispose();ribbonMaterial.dispose();
      anchor.removeFromParent();
      borderMaterial.dispose(); geometry.dispose();fabric.dispose();texture.dispose();
    }
  };
}
