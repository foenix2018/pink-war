import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const m01bisStationCameras=Object.freeze({
  cour:[-89.5,2.1,33.8,-89.4,2.55,43.32],
  veille:[-88.28,1.77,58.35,-92.68,1.62,53.35],
  hangar:[-86.0,2.03,76.4,-82.0,2.25,87.6],
});
const stageNames=['cour','veille','technique','hangar'];

export function createM01bisStation(T,scene){
  const root=new T.Group();root.name='1 bis / AEGIS 07';scene.add(root);
  const solid=(color,roughness=.85,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
  const concrete=solid(0x474742,.96),panel=solid(0x343b3c,.85,.25),zinc=solid(0x636b69,.59,.63),
    brick=solid(0x502e24,.92,.05),glass=solid(0x101a1f,.28,.32),
    rubber=solid(0x201e1c,.89,.06),paint=solid(0x78504d,.82,.22),warn=solid(0x9a6f36,.84,.15),
    steel=solid(0x374047,.64,.65),green=solid(0x4b5934,.97,0,{side:T.DoubleSide}),
    oldGreen=solid(0x333e26,.995,0,{side:T.DoubleSide}), twig=solid(0x433327),
    pink=solid(0x80324c,.53,.2,{emissive:0xcf2768,emissiveIntensity:1.75}),
    amber=solid(0x825127,.5,.1,{emissive:0xffae5f,emissiveIntensity:1.65});
  const sections=new Map(),rand=(i,k=1)=>((Math.sin(i*12.9898+k*41.42)*43758.5453)%1+1)%1;
  let section,bins;
  function collect(name){
    section=new T.Group();section.name='M01bis / '+name;root.add(section);
    bins=new Map();sections.set(name,{section,bins});
  }
  function add(m,g){let b=bins.get(m);if(!b)bins.set(m,b=[]);b.push(g);}
  function box(m,x,y,z,w,h,d,yaw=0){add(m,new T.BoxGeometry(w,h,d).rotateY(yaw).translate(x,y,z));}
  function tube(m,points,r,n=5){
    const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal');
    add(m,new T.TubeGeometry(c,points.length*4,r,n,false));
  }
  function fastener(x,y,z,r=.035){
    add(zinc,new T.CylinderGeometry(r,r,.017,6).rotateX(Math.PI/2).translate(x,y,z));
  }
  function texPlane(name,painted,w,h,x,y,z,yaw=0){
    if(typeof document==='undefined')return;
    const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');if(!g)return;
    const base=painted?'#45413d':'#3b3124';g.fillStyle=base;g.fillRect(0,0,1024,512);
    for(let i=0;i<1900;i++){
      const n=rand(i,2);g.fillStyle=n>.54?'#afa69416':'#080a0b24';
      g.fillRect(rand(i,5)*1024,rand(i,7)*512,1+12*rand(i,8),1+rand(i,3)*16);
    }
    g.fillStyle=painted?'#a5545a':'#5f493e';g.fillRect(0,326,1024,186);
    g.strokeStyle='#c8c0a08a';g.lineWidth=5;g.strokeRect(21,19,982,474);
    if(painted){
      g.fillStyle='#c4c0af';g.font='800 150px sans-serif';g.fillText('AEGIS',48,198);
      g.font='800 175px monospace';g.fillText('07',731,219);
      g.font='700 51px monospace';g.fillText('STATION DE SECOURS',48,406);
    }else{
      g.fillStyle='#d5c7a6';g.font='700 74px sans-serif';g.fillText('SALLE DE VEILLE',45,121);
      g.font='600 31px monospace';g.fillText('VESPER / CANAL 07',49,176);
      g.strokeStyle='#b8aa826e';g.lineWidth=4;
      for(let i=0;i<8;i++){const x=75+i*47;g.beginPath();g.moveTo(x,215);g.lineTo(x+140,308);g.lineTo(x+65,467);g.stroke();}
      g.fillStyle='#e3d4b8';g.fillRect(610,241,281,165);g.fillStyle='#4b3b34';g.font='bold 31px monospace';g.fillText('17.11.2189',642,306);
    }
    for(let i=0;i<370;i++){
      g.fillStyle=i%2?'#17191139':'#e2ddbd19';
      g.fillRect(rand(i,11)*1024,rand(i,12)*512,1+rand(i,13)*17,1+rand(i,14)*22);
    }
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;
    const material=solid(0xffffff,.91,0,{map:t});
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),material);mesh.name=name;mesh.rotation.y=yaw;mesh.position.set(x,y,z);section.add(mesh);
  }
  function ivy(x,y,z,length,seed){
    const u=[];
    for(let j=0;j<=5;j++){const f=j/5;u.push([x+(rand(seed+j,4)-.5)*.51*f,y-length*f,z-.019*(1+Math.sin(j))]);}
    tube(twig,u,.019,5);
    for(let j=1;j<=16;j++){
      const t=j/17,k=Math.min(4,Math.floor(t*5)),a=u[k],b=u[k+1],f=t*5-k;
      const X=a[0]+(b[0]-a[0])*f,Y=y-length*t,Z=a[2]-.037,s=.10+rand(j+seed,9)*.13,side=j%2?1:-1;
      const verts=[X,Y,Z,X+s*side,Y+s*.28,Z-.07,X+s*1.72*side,Y-s*.45,Z,X+s*.58*side,Y-s*.65,Z-.03];
      const p=new T.BufferGeometry();p.setAttribute('position',new T.Float32BufferAttribute(verts,3));p.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
      p.setIndex([0,1,2,0,2,3]);p.computeVertexNormals();add(j%3?green:oldGreen,p);
    }
  }
  const water=solid(0x333943,.20,.43,{transparent:true,opacity:.43,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  function puddle(cx,cz,rx,rz,id){

    const xy=[cx,.023,cz],uv=[.5,.5],indices=[];
    for(let i=0;i<16;i++){
      const a=i/16*Math.PI*2,k=.65+rand(id*23+i,6)*.35;
      xy.push(cx+Math.cos(a)*rx*k,.023,cz+Math.sin(a)*rz*k);uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));
      indices.push(0,(i+1)%16+1,i+1);
    }
    const p=new T.BufferGeometry();p.setAttribute('position',new T.Float32BufferAttribute(xy,3));p.setAttribute('uv',new T.Float32BufferAttribute(uv,2));p.setIndex(indices);p.computeVertexNormals();
    add(water,p);
  }
  collect('cour');
  // New exterior elevation follows the real room footprint and does not cover the service opening.
  box(concrete,-90.39,4.36,44.38,12.72,1.98,1.03);
  box(steel,-90.39,5.38,44.31,13,.13,1.17);
  box(zinc,-90.31,3.54,43.79,12.79,.16,.37);
  for(const x of [-95.25,-92.8,-90.35,-87.9,-85.45]){
    box(rubber,x,4.44,43.763,1.73,.80,.135);
    box(glass,x,4.44,43.679,1.61,.71,.032);
    for(const dx of [-.79,0,.79])box(zinc,x+dx,4.44,43.627,.047,.755,.035);
    for(const dy of [-.35,.35])box(zinc,x,4.44+dy,43.63,1.68,.048,.045);
  }
  box(concrete,-91.30,2.22,43.729,9.30,1.52,.24);
  box(steel,-91.30,3.03,43.60,9.52,.09,.19);
  box(steel,-91.30,1.43,43.60,9.52,.09,.19);
  texPlane('AEGIS 07 / enseigne peinte',true,8.94,1.40,-91.30,2.22,43.596,Math.PI);
  for(const x of [-95.84,-93.57,-89.06,-86.79])for(const y of [1.50,2.95])fastener(x,y,43.587);
  for(const x of [-96.42,-86.17]){
    tube(steel,[[x,5.34,43.70],[x,2.58,43.68],[x,.42,43.67],[x-.13,.14,43.57]],.067,8);
    for(const y of [.57,1.79,3.10,4.46])box(zinc,x,y,43.67,.205,.048,.19);
  }
  box(steel,-82,2.82,42.57,3.85,.21,2.57);
  for(const side of [-1,1]){
    tube(steel,[[-82+side*1.63,2.41,43.77],[-82+side*1.63,2.81,41.45]],.061,8);
    box(steel,-82+side*1.78,2.68,41.37,.11,.21,.23);
  }
  for(const x of [-83.04,-80.96]){box(rubber,x,2.677,42.11,.60,.075,.22);box(amber,x,2.625,42.11,.49,.032,.15);}
  for(const x of [-94,-87]){box(rubber,x,3.35,43.62,.92,.13,.17);box(pink,x,3.32,43.51,.80,.05,.05);}
  for(const [i,x] of [-96.34,-95.76,-94.89,-88.05,-87.42,-85.61,-84.85].entries())ivy(x,5.38,43.53,1.18+rand(i,8)*2.65,i+3);
  const mastX=-93.09,mastZ=44.28;
  tube(steel,[[mastX,5.37,mastZ],[mastX,6.42,mastZ]],.081,8);
  const dish=new T.SphereGeometry(.68,18,8,0,Math.PI*2,0,Math.PI*.48).scale(1,.32,1).rotateX(-1.04).rotateZ(.31).translate(mastX-.08,6.34,mastZ-.13);add(zinc,dish);
  tube(steel,[[mastX,6.29,mastZ],[mastX+.18,6.49,mastZ-.43]],.036);
  for(const [i,p] of [[-90.6,38.5,3.2,1.15],[-85.65,38.75,2.7,.55],[-89.25,31.43,2.12,.85],[-94.49,40.31,1.44,.52],[-81.77,40.32,1.22,.47]].entries())puddle(...p,i+8);

  collect('veille');
  box(brick,-91.47,1.46,52.196,7.90,1.74,.073);
  box(zinc,-91.47,2.34,52.226,8.05,.078,.115);
  texPlane('Veille / tableau d’affectation',false,2.28,1.09,-92.4,1.66,52.254);
  box(steel,-92.4,2.30,52.39,1.61,.079,.26);box(amber,-92.4,2.242,52.45,1.42,.037,.14);
  tube(rubber,[[-96.47,2.77,52.23],[-92.9,2.77,52.24],[-92.65,2.65,52.23],[-92.65,2.35,52.23]],.039,6);
  box(paint,-95.46,1.48,64.18,1.54,1.81,.06);
  box(steel,-95.46,2.46,64.25,1.68,.10,.27);
  box(amber,-95.46,2.386,64.28,1.38,.043,.15);
  for(const x of [-96.12,-94.80])for(const y of [.67,2.20])fastener(x,y,64.23,.025);
  box(zinc,-86.2,2.82,72.7,1.35,.094,.19);box(pink,-86.2,2.766,72.7,1.19,.041,.108);

  collect('technique');
  for(const [i,t] of [0,.28,.58].entries()){
    tube(i===0?paint:steel,[[-96.752,1.70,44.83+t],[-96.752,2.73,44.83+t],[-96.752,3.01,45.21+t],
      [-96.752,3.03,49.57+t],[-96.76,2.83,50.02+t],[-96.76,2.43,50.02+t]],i===0?.12:.082,9);
  }
  for(const z of [45.96,47.78,49.42])box(zinc,-96.74,2.999,z,.34,.115,1.04);
  box(rubber,-94.9,3.23,49.44,1.12,.085,.23);box(pink,-94.9,3.173,49.44,.96,.030,.15);

  collect('hangar');
  for(const z of [78.2,84.8,91.4]){
    tube(steel,[[-96.74,5.30,z],[-96.74,6.59,z],[-87.75,6.59,z],[-80.34,6.59,z]],.105,8);
    tube(zinc,[[-95.88,5.32,z],[-92.68,6.53,z],[-89.98,5.85,z],[-87.79,6.53,z]],.064,8);
    tube(zinc,[[-87.79,6.53,z],[-85.0,5.85,z],[-82.77,6.53,z],[-80.34,5.69,z]],.064,8);
    tube(rubber,[[-96.70,6.27,z],[-92.0,6.19,z],[-88.8,6.20,z],[-83.05,6.27,z]],.055,7);
    box(rubber,-95.93,5.30,z,.19,.33,.84);box(pink,-95.79,5.30,z,.055,.16,.67);
  }
  for(const [i,p] of [[-93.54,90.13,2.2,.48],[-85.62,89.07,1.2,.52],[-88.1,79.7,1.7,.70]].entries())puddle(...p,i+40);

  for(const {section:group,bins:parts} of sections.values())for(const [mat,items] of parts){
    const geometries=items.map(g=>g.index?g.toNonIndexed():g);
    const geometry=mergeGeometries(geometries);
    for(const g of new Set([...items,...geometries]))g.dispose();
    const mesh=new T.Mesh(geometry,mat);mesh.receiveShadow=mat!==pink&&mat!==amber;
    mesh.userData.noWorldShadow=true;group.add(mesh);
  }
  const lamp=new T.PointLight(0xffbb78,0,12,2);lamp.name='1 bis / éclairage de la station';scene.add(lamp);
  const sources=[
    [-82,2.57,41.8,0xffac59,37,8.4],[-94.2,3.24,43.2,0xf84a81,16,6.0],
    [-92.4,2.21,52.57,0xffb975,23,6],[-94.9,3.08,49.43,0xfb4685,25,6],
    [-95.2,4.98,84.8,0xec3991,37,10]
  ];
  return {root,update(eye){
    const p=eye.position||eye,d=(p.x+88.5)**2+(p.z-61.9)**2;
    root.visible=d<86**2;
    let best=null,score=Infinity;
    if(root.visible)for(const l of sources){const s=Math.hypot(p.x-l[0],p.y-l[1],p.z-l[2])/l[5];if(s<1.6&&s<score){score=s;best=l;}}
    if(!best){lamp.intensity=0;return;}
    lamp.position.set(...best.slice(0,3));lamp.color.setHex(best[3]);lamp.distance=best[5];lamp.intensity=best[4]*(1-T.MathUtils.smoothstep(score,1.16,1.59));
  },stats:()=>({concepts:[1,2,3],sections:stageNames,objects:root.children.reduce((n,g)=>n+g.children.length,0)})};
}
