import {attachWaterFilms} from './water-films.js?v=pw-water-2';
// Dark cloud strata and pavement streaks use a pair of small atlases; neither
// repeats the scene, adds a reflection camera, nor changes the collision map.
export function makeStreetAtmosphere(T,low=false,webgpu=false){
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const texture=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
 const sky=make(low?512:768,256),sg=sky.getContext('2d');
 const buffer=sg.createImageData(sky.width,sky.height);
 for(let y=0;y<sky.height;y++)for(let x=0;x<sky.width;x++){
  const u=x/sky.width,v=y/sky.height,
  cloud=(.36*Math.sin(40*u+22*v)+.25*Math.sin(91*u+31*v+Math.sin(17*u)*2.1)+.14*Math.sin(167*u-13*v)),
  horizon=Math.exp(-Math.pow((v-.54)*3.1,2)),tone=19+25*horizon+Math.max(0,cloud+.21)*12;
  const i=(y*sky.width+x)*4;
  buffer.data[i]=tone*.89;buffer.data[i+1]=tone*.99;buffer.data[i+2]=tone*1.17;buffer.data[i+3]=255;
 }
 sg.putImageData(buffer,0,0);
 const background=new T.Mesh(new T.SphereGeometry(58,24,16),new T.MeshBasicMaterial({map:texture(sky),side:T.BackSide,depthWrite:false,toneMapped:false,fog:false}));
 background.renderOrder=-60;background.frustumCulled=false;
 const gnd=make(256,512),g=gnd.getContext('2d');
 let seed=41234;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function streak(x,z,rx,rz,rgb,a){
  g.save();g.translate((x+7.82)/15.64*gnd.width,(z+42.42)/122.18*gnd.height);
  g.scale(rx/15.64*gnd.width,rz/122.18*gnd.height);
  const aoi=g.createRadialGradient(0,0,.03,0,0,1);
  aoi.addColorStop(0,`rgba(${rgb},${a})`);aoi.addColorStop(1,`rgba(${rgb},0)`);
  g.fillStyle=aoi;g.fillRect(-1,-1,2,2);g.restore();
 }
 for(const z of [71,53,36.8,20.8,5.4,-12,-28]){
  for(let n=0;n<40;n++){
   const k=rng();streak(-6.32+(rng()-.5)*(.5+k),z-k*3.1,.08+rng()*.49,.10+rng()*.18,'142,190,224',.12*(1-k));
   streak(6.32+(rng()-.5)*(.5+k),z-k*3.1,.08+rng()*.49,.10+rng()*.18,'232,181,125',.11*(1-k));
  }
 }
 for(let i=0;i<124;i++){
  const x=(rng()-.5)*13,z=78-rng()*120;
  streak(x,z,.13+rng()*.67,.12+rng()*.99,i%4?'22,31,37':'161,184,199',.08+rng()*.14);
 }
 const roadTexture=texture(gnd);roadTexture.anisotropy=low?4:8;roadTexture.minFilter=T.LinearMipmapLinearFilter;
 // Keep this single soft wash between the asphalt and its raised kerbs.
 const wet=new T.Mesh(new T.PlaneGeometry(15.64,122.18),new T.MeshBasicMaterial({map:roadTexture,transparent:true,opacity:.65,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 wet.rotation.x=-Math.PI*.5;wet.position.set(0,.034,18.67);
 const group=new T.Group();group.add(background,wet);group.visible=false;
 const films=attachWaterFilms(T,group,{webgpu,low,flow:.24,tone:0x293d49,sky:0x8eabc5,opacity:.62,name:'N02bis / eau au pied des bordures',
  sites:[[-6.33,35.65,.65,1.65],[6.58,20.2,.51,1.98],[-6.12,53.79,.72,1.22],[6.56,-10.2,.63,1.38],[-6.63,-25.34,.59,1.14]].map(([x,z,rx,rz],i)=>({x,z,rx,rz,y:.039,angle:.085*i}))});
 return {group,update(x,z,time=0){background.position.set(x,0,z);films.update(time);}};
}
