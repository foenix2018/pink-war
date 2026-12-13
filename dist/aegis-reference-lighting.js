import {COURTYARD_SHAFT as SHAFT} from './aegis-resistance-layout.js';
import {pavementTone,pavementGrain} from './aegis-pavement.js?v=vent-1';

const cap=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const f=cap((x-a)/(b-a));return f*f*(3-2*f);};

// The aprons are bounded by the existing levels; no altered circulation,
// furniture, or collision volumes. Nothing here represents standing water.
export const AEGIS_REFERENCE_ZONES=Object.freeze([
 Object.freeze({id:'cour',x1:-8.97,x2:10.35,z1:24.2,z2:36.94,y:-4.550,finish:0x646367}),
 Object.freeze({id:'galerie',x1:-26.65,x2:25.92,z1:11.44,z2:16.96,y:.068,finish:0x5e6467}),
 Object.freeze({id:'foyer',x1:-4.41,x2:4.41,z1:-.6,z2:11.33,y:.074,finish:0x626366}),
]);

export function createAegisReferenceLighting(T,root,{low=false,steel,metal,dark,pink,warm,neutralWork,box,beam,fixture,lamps}){
 const architecture=new T.Group(),atmosphere=new T.Group();
 architecture.name='AEGIS / cour, galerie et accueil';atmosphere.name='AEGIS / lumière du puits';
 root.add(architecture,atmosphere);
 const own=[],keep=x=>(own.push(x),x);
 const brass=keep(new T.MeshStandardMaterial({color:0x85715c,roughness:.64,metalness:.36}));
 const downlight=keep(new T.MeshBasicMaterial({color:0xffe3c0,toneMapped:false}));
 const grain=keep(pavementGrain(T,{compact:low}));
 function finishFloor(P){
  const xyz=[],uv=[],color=[],indices=[],N=Math.ceil((P.x2-P.x1)/1.36),M=Math.ceil((P.z2-P.z1)/1.29);
  for(let iz=0;iz<=M;iz++)for(let ix=0;ix<=N;ix++){
   const x=P.x1+(P.x2-P.x1)*ix/N,z=P.z1+(P.z2-P.z1)*iz/M,L=pavementTone(x,z);
   const d=Math.min(x-P.x1,P.x2-x,z-P.z1,P.z2-z);
   const R=Math.hypot(x-SHAFT.x,(z-SHAFT.z)*.95),hot=P.id==='cour'?Math.exp(-R*R/26)*.23:0;
   const streak=(.022*Math.sin(x*.42+z*.58)+.014*Math.cos(x*.72-z*.29));
   xyz.push(x,P.y,z);uv.push((x+z*.18)*.63,(x*.22-z)*.63);
   color.push(.80*L+streak+hot,.79*L+streak+hot*.81,.82*L+streak+hot*.59,smooth(0,.72,d));
   if(ix&&iz){const c=iz*(N+1)+ix,a=c-N-1;indices.push(a-1,c-1,a,a,c-1,c);}
  }
  const g=keep(new T.BufferGeometry());
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(color,4));g.setIndex(indices);g.computeVertexNormals();
  const props={color:P.finish,map:grain,bumpMap:grain,bumpScale:.015,vertexColors:true,
   roughness:P.id==='cour'?.58:.54,metalness:.15,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1};
  const m=keep(low?new T.MeshStandardMaterial(props):new T.MeshPhysicalMaterial({...props,clearcoat:.31,clearcoatRoughness:.29}));
  const obj=new T.Mesh(g,m);obj.name='AEGIS / sol minéral de la '+P.id;obj.receiveShadow=true;obj.renderOrder=1;
  obj.userData.noWorldShadow=true;architecture.add(obj);
 }
 for(const z of AEGIS_REFERENCE_ZONES)finishFloor(z);

 // A slender bronze rim lives at the actual rock throat, with open sky at
 // the centre. Relief and dark backing make it read as mounted on the rock.
 const throat=SHAFT.throat-.16, cx=SHAFT.x,cz=SHAFT.z;
 for(const [radius,tube,height,material] of [[3.23,.121,throat,dark],[3.12,.049,throat-.134,brass],[3.04,.025,throat-.181,downlight]]){
  const g=keep(new T.TorusGeometry(radius,tube,low?5:8,low?40:66)),m=new T.Mesh(g,material);
  m.rotation.x=Math.PI*.5;m.position.set(cx,height,cz);m.name='AEGIS / collerette du puits';atmosphere.add(m);
 }
 for(let i=0,n=low?8:12;i<n;i++){
  const a=i*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a);
  beam(steel,[cx+c*3.18,throat+.042,cz+s*3.18],[cx+c*3.80,throat-.27,cz+s*3.80],.065);
 }
 // Broad diffuse curtains, with fading edges and staggered shafts. Built
 // from normals/materials common to GL and GPU, not a screen overlay.
 const rays=[],colors=[],ids=[],n=low?5:9;
 for(let i=0;i<n;i++){
  const a=i*Math.PI/n+.16,p=Math.cos(a),q=Math.sin(a),nX=-q,nZ=p;
  for(let j=0;j<=10;j++)for(let k=0;k<=12;k++){
   const t=j/10,u=k/6-1,y=SHAFT.treeFloor+.32+t*(throat-SHAFT.treeFloor-.53);
   const w=3.44-.95*t,offset=.112*Math.sin(i*2.6+t*.1);
   const x=cx-.52*(1-t)+p*u*w+nX*offset,z=cz+.19*(1-t)+q*u*w+nZ*offset;
   const side=1-smooth(.34,1,Math.abs(u)),height=smooth(0,.33,t)*(1-smooth(.89,1,t));
   const plumes=.72+.28*Math.sin(u*12.55+i*1.65);
   rays.push(x,y,z);colors.push(1.0,.786,.55,side*height*plumes*(low?.052:.039));
   if(j&&k){const b=(i*11+j)*13+k,a=b-13;ids.push(a-1,b-1,a,a,b-1,b);}
  }
 }
 const fogG=keep(new T.BufferGeometry());fogG.setAttribute('position',new T.Float32BufferAttribute(rays,3));
 fogG.setAttribute('color',new T.Float32BufferAttribute(colors,4));fogG.setIndex(ids);
 const haze=keep(new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,toneMapped:false,forceSinglePass:true}));
 const beamlet=new T.Mesh(fogG,haze);beamlet.name='AEGIS / lumière poussiéreuse du puits';beamlet.renderOrder=2;beamlet.userData.noWorldShadow=true;atmosphere.add(beamlet);
 const focus=new T.SpotLight(0xffd3ac,0,25,.44,.82,1.78);
 focus.name='AEGIS / lumière sur le cerisier';focus.position.set(cx,throat-.24,cz);focus.target.position.set(cx-.33,SHAFT.treeFloor+.8,cz+.16);
 atmosphere.add(focus,focus.target);

 // Gold wash on the rock-side pillars and skirt strips below two galleries.
 for(const [x,z,y] of [[-8.9,17.06,-.24],[1.1,17.06,-.24],[20.5,17.06,-.24],[-16.1,23.1,-4.76],[13.88,29.33,-4.76]]){
  if(y>-.6){
   box(dark,x,y-.13,z+.014,1.36,.17,.36);
   box(metal,x,y-.255,z+.08,1.19,.064,.212);
   box(pink,x,y-.298,z+.099,.99,.035,.141);
   lamps.push({x,y:y-.49,z:z+.47,color:0xec9cac,intensity:21});
  }
 }
 // A clear canopy covers the service-side lane, leaving the railing and
 // the view into the atrium open. Tie beams attach to the facade, not the air.
 for(const [x,w] of [[-22.18,7.91],[-14.13,7.78],[-6.02,7.95],[2.11,7.85],[10.18,7.82],[18.19,7.89],[24.19,3.64]]){
  box(dark,x,3.83,13.39,w,.198,3.76);
  box(metal,x,3.71,15.15,w-.08,.264,.22);
  box(steel,x,3.495,15.113,w-.09,.07,.075);
  for(const a of [-1,1]){
   const j=x+a*(w*.46);
   box(dark,j,3.62,13.36,.229,.305,3.80);
   beam(steel,[j,3.66,11.59],[j,3.19,11.59],.076);
   box(metal,j,3.21,11.58,.27,.42,.18);
  }
  fixture(x,3.557,13.46,w>5?1.88:1.21,0xffe3c1,warm,false);
  box(dark,x,3.744,12.09,w-.26,.097,.17);
  box(pink,x,3.658,12.09,Math.min(w*.33,2.41),.036,.075);
  lamps.push({x,y:3.41,z:13.46,color:0xffdbb0,intensity:53});
 }
 for(const x of [-23.6,-16,-8.2,-.35,8.6,16.7,24.1]){
  box(dark,x,.014,16.64,2.74,.022,.089);
  box(brass,x,.029,16.66,2.57,.008,.017);
  box(warm,x-.86,.026,16.60,.111,.015,.088);
  fixture(x,-.63,17.13,1.70,0xffcfac,warm,false);
  lamps.push({x,y:-.78,z:17.38,color:0xffcfa4,intensity:47});
 }
 for(const s of [-1,1]){
  const x=s*4.11;
  beam(dark,[x,3.49,-9.91],[x,3.49,10.91],.083);
  for(const z of [-8.4,-4.5,.1,4.83,9.45]){
   box(metal,x,3.565,z,.28,.235,.26);
   box(dark,x,3.41,z,.31,.091,1.36);
   box(pink,x,3.348,z,.097,.039,1.18);
   if(z>3||z<-.75)lamps.push({x:x*.93,y:3.18,z,color:0xf2a5b5,intensity:8});
  }
  for(const z of [3.26,6.21,9.31]){
   fixture(s*2.26,3.34,z,1.04,0xffd9b0,warm,false);
  }
 }
 // Two unequal longitudinal runs and staggered structural joints. No
 // repeated full-width checkerboard. Thin inlays stay at the floor surface.
 const seam=keep(new T.MeshStandardMaterial({color:0x424548,roughness:.80,metalness:.09}));
 for(const [x,u,v] of [[-2.62,-.43,10.93],[2.87,-.43,8.63],[1.26,8.65,10.96]]){
  box(seam,x,.079,(u+v)/2,.022,.007,v-u);
 }
 for(const [x,z,w] of [[-3.36,2.94,1.63],[.04,4.55,5.24],[3.62,6.32,1.46],[-.38,9.67,3.29]]){
  box(seam,x,.079,z,w,.007,.021);
 }
 for(const [x,z,len] of [[-8.01,27.02,4.22],[-8.03,33.02,5.03],[8.54,27.82,5.39],[8.47,34.91,2.96]]){
  box(brass,x,SHAFT.treeFloor+.057,z,.033,.011,len);
 }
 // Brass skirt and four canopy glints echo the court's full plan without
 // growing off-centre obstructions into its circulation.
 for(const s of [-1,1])for(const [z,l] of [[25.77,2.2],[32.99,3.1],[35.79,1.62]]){
  box(dark,s*6.15,SHAFT.treeFloor+.011,z,.077,.014,l);
  box(brass,s*6.183,SHAFT.treeFloor+.026,z,.019,.016,l-.16);
 }
 const skim=!low?new T.SpotLight(0xedb17a,0,24,.54,.78,2):null;
 if(skim){
  skim.name='AEGIS / lumière rasante sur la voûte';
  skim.position.set(-9.11,-.52,17.31);skim.target.position.set(-12.01,7.98,26.44);
  atmosphere.add(skim,skim.target);
  box(dark,-9.11,-.33,17.01,.61,.31,.41);
  box(metal,-9.11,-.40,17.25,.47,.29,.33);
  box(warm,-9.11,-.34,17.396,.35,.11,.029);
 }
 let lastCutaway=false;
 return {update(player){
   const inside=player&&Math.hypot(player.x-cx,player.z-cz)<28&&player.elevation>-7.8;
   focus.intensity=inside&&!lastCutaway?(low?66:104):0;
   if(skim)skim.intensity=inside&&!lastCutaway?620:0;
  },setCutaway(on){lastCutaway=!!on;atmosphere.visible=!lastCutaway;},stats:()=>({zones:AEGIS_REFERENCE_ZONES.length,collar:true,rayPlanes:n,galleryBays:7}),
  dispose(){focus.dispose?.();skim?.dispose?.();architecture.removeFromParent();atmosphere.removeFromParent();for(const o of own)o.dispose();}
 };
}
