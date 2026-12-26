import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {compactFixedVertices} from './fixed-vertex-packing.js';

export const ARCHIVE_ROOMS=Object.freeze({
 refuge:{width:18.8,depth:18.4,ceiling:6.62,name:'AEGIS / cour du refuge'},
 ordre:{width:13.6,depth:13.2,ceiling:4.48,name:'Vesper / supervision du réseau'},
 janus:{width:11.2,depth:15,ceiling:4.42,name:'JANUS / interconnexion'},
 caserne:{width:10.4,depth:11.8,ceiling:3.58,name:'AEGIS 07 / salle radio'},
});
const take={
 refuge:{eye:[5.6,2.14,7.17],focus:[-.89,1.96,-5.75],fov:66},
 ordre:{eye:[4.65,2.38,4.67],focus:[-.36,1.94,-4.24],fov:67},
 janus:{eye:[.35,1.77,5.62],focus:[-.15,1.43,-4.75],fov:66},
 caserne:{eye:[3.72,1.79,4.87],focus:[-.77,1.54,-2.52],fov:65},
};
const ramps={floor:[0x677577,.91,0],joint:[0x233640,.92,0],enamel:[0xb8c9c7,.77,.04],stone:[0xaaa18d,.86,.025],blue:[0x4c6a76,.75,.13],grey:[0x7d9192,.78,.17],dark:[0x293d44,.58,.29],metal:[0x8a9b9e,.47,.44],copper:[0x9e6643,.55,.42],paper:[0xd6cbb0,.90,.01],wood:[0x9a775e,.79,.02],glass:[0x638d92,.29,.12],light:[0xccf2ed,.40,.03],amber:[0xffb871,.50,.02],cyan:[0x7ed7d9,.44,.03],cloth:[0x586562,.93,.01]};
export function createPrologueArchive(T,id,{furnished=true,compact=true,playable=false,makeCanvas=()=>document.createElement('canvas')}={}){
 const p=ARCHIVE_ROOMS[id];if(!p)throw new Error('Dossier inconnu');
 const scene=new T.Scene(),group=new T.Group();scene.add(group);group.name=p.name;
 const cam=take[id],camera=new T.PerspectiveCamera(cam.fov,1120/625,.06,110);
 camera.position.set(...cam.eye);camera.lookAt(...cam.focus);
 scene.background=new T.Color(0x10232b);scene.add(new T.HemisphereLight(0xcfe8e9,0x535f60,1.55));
 const daylight=new T.DirectionalLight(id==='janus'?0xefffff:0xffe6c6,1.40);daylight.position.set(-4,7,5);scene.add(daylight);
 const fill=new T.PointLight(id==='janus'?0xadf6ff:0xffca91,10,19,2);fill.position.set(0,p.ceiling-.58,-1.34);scene.add(fill);
 let parts=0,triangleCount=0;
 const batches=new Map(),fixed=[],extras=[],maps=[];
 const mats=Object.fromEntries(Object.entries(ramps).map(([k,[color,roughness,metalness]])=>[k,new T.MeshStandardMaterial({color,roughness,metalness})]));
 let retired=false;
 // Use the game's existing photographs only in the civilian playable room.
 // No new mesh, UV seam, object, or cinematic material is introduced.
 const metric=new Map();if(playable&&id==='caserne'){
  const loader=new T.TextureLoader(),cache=new Map();
  function map(file,srgb){const k=file+'|'+srgb;if(cache.has(k))return cache.get(k);const t=loader.load(new URL('./assets/'+file,import.meta.url).href,ready=>{if(retired)ready.dispose();},undefined,()=>{});t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;cache.set(k,t);maps.push(t);return t;}
  function finish(keys,files,scale){const diffuse=map(files[0],true),normal=files[1]&&(!compact||keys.includes('stone'))?map(files[1],false):null,rough=files[2]&&(!compact||keys.includes('stone'))?map(files[2],false):null;for(const k of keys){const m=mats[k];m.map=diffuse;if(normal){m.normalMap=normal;m.normalScale.set(.15,.15);}if(rough)m.roughnessMap=rough;metric.set(k,scale);m.needsUpdate=true;}}
  finish(['stone','floor'],['cc0/vesper-concrete_diff_512.jpg','cc0/concrete_floor_normal_512.jpg','cc0/concrete_floor_rough_512.jpg'],.57);
  finish(['enamel','grey'],['cc0/vesper-paint_diff_512.jpg'],.58);
  finish(['wood'],['m18/mat-bois-c-m.webp','m18/mat-bois-n.webp','m18/mat-bois-r-m.webp'],.74);
  finish(['metal'],['hideout/steel-color.jpg'],.86);
  mats.stone.color.setHex(0xd2cfc8);mats.wood.color.setRGB(1.26,1.05,.80);mats.enamel.color.setRGB(1.18,1.18,1.16);
  scene.children.find(o=>o.isHemisphereLight).intensity=2.1;daylight.intensity=2.0;fill.intensity=12;
 }
 for(const [k,n] of [['light',.78],['amber',.69],['cyan',.46],['glass',.11]]){mats[k].emissive.setHex(ramps[k][0]);mats[k].emissiveIntensity=n;}
 function shade(k,g,x,y,z,ry=0){
  if(ry)g.rotateY(ry);g.translate(x,y,z);
  if(!batches.has(k))batches.set(k,[]);batches.get(k).push(g);parts++;
 }
 const box=(k,x,y,z,w,h,d)=>shade(k,new T.BoxGeometry(w,h,d),x,y,z);
 function cable(k,coords,r=.041){
  const v=coords.map(a=>new T.Vector3(...a));shade(k,new T.TubeGeometry(new T.CatmullRomCurve3(v,false,'centripetal'),compact?9:15,r,compact?5:7),0,0,0);
 }
 function mark(x,y,z,w,h,body,style='paper'){
  const c=makeCanvas();c.width=640;c.height=256;const ctx=c.getContext('2d');if(!ctx)return;
  ctx.fillStyle=style==='paper'?'#d9d4bd':'#162b33';ctx.fillRect(0,0,c.width,c.height);
  ctx.strokeStyle=style==='paper'?'#858e85':'#456d72';ctx.lineWidth=2;
  for(let i=1;i<12;i++){let px=i*52;ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,256);ctx.stroke();}
  for(let j=1;j<6;j++){let py=j*43;ctx.beginPath();ctx.moveTo(0,py);ctx.lineTo(640,py);ctx.stroke();}
  ctx.fillStyle=style==='paper'?'#2d4d55':'#b8e3df';ctx.font='bold 34px monospace';ctx.fillText(body,29,60);
  if(style==='paper'){
   ctx.strokeStyle='#496d72';ctx.lineWidth=9;
   for(let i=0;i<5;i++){const y=102+i*23,x=36+i*11;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+147,y+6);ctx.lineTo(x+198,y-27);ctx.lineTo(x+342,y-8);ctx.lineTo(x+493,y-28);ctx.stroke();}
   ctx.fillStyle='#bc6349';ctx.fillRect(282,140,21,21);ctx.fillStyle='#35555a';ctx.font='22px monospace';ctx.fillText('PLAN DE SERVICE',38,233);
  }else{
   ctx.strokeStyle='#48d4c7';ctx.lineWidth=5;ctx.beginPath();
   for(let i=0;i<31;i++){const x=28+i*19,y=155+21*Math.sin(i*.72)+8*Math.cos(i*1.83);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
   ctx.fillStyle='#e2c58a';ctx.font='22px monospace';ctx.fillText('ARCHIVE LOCALE  /  LIAISON',28,230);
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;maps.push(map);
  const own=new T.MeshBasicMaterial({map,toneMapped:style==='paper'}),g=new T.PlaneGeometry(w,h);
  const o=new T.Mesh(g,own);o.position.set(x,y,z);group.add(o);extras.push(o);
 }
 const w=p.width,d=p.depth,h=p.ceiling;
 // First pass: base shell. The prepared shots use the same camera as the finished rooms.
 box('floor',0,-.071,0,w,.14,d);box('enamel',0,h+.075,0,w,.15,d);
 for(const s of [-1,1])box('enamel',s*(w/2+.102),h/2,0,.202,h,d);
 box('enamel',0,h/2,-d/2,.99*w,h,.19);
 if(furnished){
  const div=id==='janus'?8:7,depthCount=id==='janus'?11:8;
  for(let i=0;i<div;i++)for(let j=0;j<depthCount;j++){
   const x=(i+.5-div/2)*w/div,z=(j+.5-depthCount/2)*d/depthCount;
   box(id==='caserne'?'stone':i%3===0?'grey':'floor',x,.006,z,w/div-.027,.013,d/depthCount-.029);
  }
  for(const s of [-1,1]){
   const x=s*(w/2-.056);
   box('dark',x,.102,0,.11,.203,d-.06);
   box(id==='caserne'?'wood':'blue',x,.654,0,.084,.886,d-.14);
   box('metal',x-s*.049,1.115,0,.066,.059,d-.10);
   for(let j=0;j<7;j++){
    const z=(j-3)*d/7;
    box(id==='caserne'?'stone':'enamel',x,2.44,z,.084,h-1.42,d/7-.08);
    box('grey',x-s*.034,h-.34,z,.073,.261,d/7-.091);
    box('grey',s*w*.235,h-.151,z,w*.443,.095,d/7-.057);
   }
  }
  for(let j=0;j<4;j++){
   const z=(j-1.5)*d*.224;
   box('metal',0,h-.232,z,w-.316,.107,.173);
   for(const s of [-1,1]){
    box('dark',s*w*.249,h-.317,z,w*.383,.152,.213);
    box('light',s*w*.249,h-.407,z,w*.329,.035,.149);
   }
  }
  if(id==='refuge'){
   // An original underground courtyard: functional doors on both sides,
   // covered common benches and an open walking axis.
   for(const side of [-1,1]){
    const x=side*7.31;
    for(const z of [-5.79,-.67,4.59]){
     const fx=x-side*.35;
     box('dark',fx,1.354,z,.195,2.705,2.03);
     box('wood',fx-side*.134,1.278,z,.103,2.55,1.83);
     box('metal',fx-side*.199,1.06,z+.548,.063,.193,.057);
     box('glass',fx-side*.213,1.778,z,.026,.376,1.37);
     for(const j of [-1,1]){
      const zz=z+j*1.86;
      box('metal',fx,1.795,zz,.128,1.197,1.51);
      box('glass',fx-side*.083,1.795,zz,.054,1.039,1.34);
      box('dark',fx-side*.123,1.78,zz,.037,1.013,.071);
     }
    }
    const roof=x-side*1.36;
    box('metal',roof,3.257,0,3.75,.228,16.91);
    box('wood',roof,3.109,0,3.51,.063,16.69);
    for(const z of [-7.81,-3.91,0,3.91,7.81]){
     box('dark',x-side*2.83,1.617,z,.162,3.20,.174);
     box('grey',x-side*2.83,.133,z,.298,.251,.298);
     box('dark',roof,3.067,z,3.56,.146,.119);
    }
    for(const z of [-4.6,.25,5.25])box('light',roof,3.035,z,.116,.044,2.91);
    for(const z of [-2.49,2.47]){
     const u=x-side*1.50;
     box('wood',u,.536,z,.563,.082,2.48);
     box('wood',u+side*.22,.814,z,.092,.426,2.49);
     for(const dz of [-.87,.87]){
      box('dark',u,.248,z+dz,.147,.471,.106);
      box('dark',u+side*.212,.634,z+dz,.071,.271,.111);
     }
    }
   }
   for(const s of [-1,1]){
    const x=s*5.77,z=-6.93;
    box('blue',x,.942,z,1.57,1.711,.42);
    box('metal',x,.31,z+.259,1.48,.113,.62);
    box('metal',x,.848,z+.259,1.48,.113,.62);
    box('metal',x,1.409,z+.259,1.48,.113,.62);
    for(const y of [.51,1.05,1.60])for(let i=0;i<3;i++){
     const u=x-.405+i*.405;
     box(i===1?'paper':'enamel',u,y,z+.347,.341,.251,.435);
     box('grey',u,y+.021,z+.571,.137,.063,.027);
    }
   }
   box('dark',0,1.65,-d/2+.207,3.91,3.244,.252);
   box('blue',0,1.606,-d/2+.359,3.65,3.083,.062);
   for(const s of [-1,1]){
    box('glass',s*.813,1.947,-d/2+.408,1.477,.535,.031);
    box('metal',s*.154,1.292,-d/2+.42,.103,.273,.045);
   }
   mark(0,3.698,-d/2+.39,3.74,.61,'AEGIS / ACCUEIL','screen');
   box('wood',2.92,1.745,-d/2+.25,2.90,1.273,.105);
   mark(2.92,1.746,-d/2+.326,2.72,1.12,'COUR DU REFUGE');
   // Shared table for the archive composition; never fills the route between doors.
   box('wood',-2.85,.806,-.35,1.89,.103,1.47);
   for(const x of [-3.61,-2.09])for(const z of [-.91,.20])box('metal',x,.365,z,.081,.695,.085);
   box('paper',-2.96,.879,-.46,.599,.045,.434);
   box('blue',-2.34,.922,-.07,.227,.146,.183);
  }else if(id==='ordre'){
   // An original fictional operations room. Screens are decorative, not a control system.
   box('dark',0,2.64,-d/2+.24,11.50,3.54,.236);
   box('grey',0,.497,-d/2+.33,11.08,.90,.261);
   const monitorZ=-d/2+.375;
   for(const [x,title] of [[-3.57,'TRANSPORTS'],[0,'ÉTAT DU RÉSEAU'],[3.57,'SOINS']]){
    box('blue',x,2.79,monitorZ,3.27,2.64,.114);
    mark(x,2.79,monitorZ+.067,3.08,2.43,title,'screen');
   }
   for(const u of [-4.47,-2.62,-.87,.87,2.62,4.47]){
    box('amber',u,.765,monitorZ+.11,.108,.055,.036);
   }
   for(const z of [-2.27,.68])for(const x of [-3.48,0,3.48]){
    box('dark',x,.462,z,1.94,.75,.70);
    box('grey',x,.857,z+.10,2.29,.131,1.01);
    box('blue',x,1.211,z-.28,1.051,.473,.115);
    mark(x,1.211,z-.216,.94,.363,z<0?'CONSOLE':'LIAISON','screen');
    for(let i=0;i<6;i++)box('cyan',x-.39+i*.14,.939,z+.35,.064,.041,.086);
    box('cloth',x,.485,z+.975,.565,.106,.551);
    box('cloth',x,.849,z+1.178,.547,.427,.094);
    for(const s of [-1,1])for(const d of [-.144,.14])box('metal',x+s*.201,.242,z+1.01+d,.038,.451,.040);
    cable('dark',[[x+.84,.81,z-.16],[x+.91,.50,z-.25],[x+.94,.101,z-.22]],.028);
   }
   for(const s of [-1,1]){
    box('metal',s*6.38,1.63,-3.62,.31,2.60,.91);
    for(const z of [-2.55,3.56]){
     box('dark',s*(w/2-.13),2.01,z,.128,3.23,1.54);
     box('blue',s*(w/2-.214),1.69,z,.057,2.57,1.36);
     box('metal',s*(w/2-.258),1.12,z+.47,.049,.195,.057);
    }
   }
  }else if(id==='janus'){
   const rack=(x,z,j)=>{
    box('dark',x,1.56,z,1.12,2.98,1.166);
    box('metal',x,3.073,z,1.194,.098,1.211);
    box('grey',x,.145,z,1.152,.219,1.192);
    const s=Math.sign(x),face=x-s*.585;
    for(const k of [-.51,.51])box('metal',face-s*.038,1.674,z+k,.058,2.81,.062);
    for(let i=0;i<13;i++){
     const y=.53+i*.177;
     box(i%4===0?'blue':'dark',face-s*.023,y,z,.078,.141,.948);
     box('metal',face-s*.072,y-.025,z,.018,.036,.68);
     for(const dz of [-.27,-.17,.23,.33])box(i%4===0&&dz>.2?'amber':'cyan',face-s*.084,y+.034,z+dz,.012,.029,.035);
    }
    box('paper',face-s*.069,2.94,z,.022,.121,.537);
    box('metal',x,3.355,z,.73,.081,.48);
    cable(j%2?'copper':'blue',[[x,3.095,z-.20],[x,3.41,z-.2],[x-s*.29,3.66,z-.20],[x-s*.63,3.67,z-.4]],.031);
   };
   for(const s of [-1,1]){
    for(let j=0;j<7;j++)rack(s*3.13,-5.65+j*1.62,j);
    box('metal',s*2.52,3.739,-.41,.63,.102,13.47);
    for(let j=0;j<(compact?16:21);j++)box('dark',s*2.52,3.816,-6.66+j*(compact?.782:.585),.589,.067,.067);
    for(const k of [-.23,0,.23])box(k===0?'copper':'blue',s*(2.52+k),3.832,-.41,.056,.055,12.81);
   }
   box('dark',0,2.003,-d/2+.157,3.56,3.62,.175);
   box('glass',0,2.027,-d/2+.275,3.23,3.313,.092);
   box('metal',0,1.775,-d/2+.334,.087,3.407,.067);
   mark(0,3.79,-d/2+.295,3.04,.59,'HELIX / JANUS','screen');
  }else{
   // Radio desk and registrar sit on the side of the main approach, with room to work.
   for(const x of [-3.23,-.76]){
    box('dark',x,.41,-2.36,.533,.75,1.51);
    box('wood',x+.087,.836,-2.33,2.32,.104,1.62);
    box('grey',x+.09,.644,-2.965,2.18,.347,.153);
    box('dark',x+.07,1.378,-3.015,1.18,.677,.058);
    mark(x+.07,1.378,-2.985,1.11,.604,x< -2?'CANAL 07':'PLAN LOCAL','screen');
    box('dark',x+.07,1.08,-3.04,.144,.337,.17);
    box('dark',x+.07,.898,-3.04,.365,.035,.22);
    box('dark',x+.17,.915,-2.12,.52,.056,.224);
    for(let j=0;j<8;j++)box('paper',x-.015+j*.052,.949,-2.10,.030,.018,.045);
    box('paper',x-.529,.908,-1.89,.414,.036,.488);
    for(let j=0;j<5;j++)box('blue',x-.549,.928,-2.01+j*.058,.307-j*.018,.006,.008);
    box('metal',x+.663,.90,-2.485,.512,.073,.387);
    box('dark',x+.718,.964,-2.485,.288,.082,.106);
    cable('dark',[[x+.777,.957,-2.41],[x+.883,.894,-2.37],[x+.919,.902,-2.18],[x+.825,.917,-2.02]],.017);
    box('cloth',x+.235,.475,-1.123,.54,.105,.499);
    box('cloth',x+.235,.835,-.913,.553,.349,.091);
    for(const s of [-1,1])for(const u of [-.143,.143])box('metal',x+.235+s*.181,.25,-1.113+u,.041,.448,.040);
    for(const s of [-1,1])box('metal',x+.235+s*.176,.697,-.913,.044,.346,.044);
   }
   box('wood',-1.82,2.23,-d/2+.147,4.26,1.84,.119);
   box('dark',-4.43,1.30,-d/2+.18,1.28,2.59,.18);
   box('blue',-4.43,1.213,-d/2+.291,1.09,2.39,.077);
   box('glass',-4.43,1.80,-d/2+.34,.776,.395,.034);
   box('metal',-4.09,1.02,-d/2+.366,.051,.172,.042);
   box('grey',-4.43,2.678,-d/2+.211,1.37,.237,.16);
   mark(-4.43,2.685,-d/2+.300,1.23,.151,'REMISE 07','screen');
   box('metal',-1.85,1.24,-d/2+.161,3.83,.078,.099);
   for(const x of [-3.23,-.76]){
    cable('dark',[[x+.08,1.062,-3.14],[x+.09,.855,-3.37],[x+.096,.337,-3.57],[x+.095,.132,-4.51],[x+.10,.126,-d/2+.35]],.028);
   }
   mark(-1.82,2.23,-d/2+.215,4.08,1.66,'VILLE HAUTE  /  SECTEUR 07');
   for(let i=0;i<3;i++){
    const x=1.53+i*1.03;
    box('blue',x,.952,-d/2+.347,.932,1.797,.501);
    box('metal',x,1.043,-d/2+.615,.838,1.429,.043);
    box('dark',x,1.57,-d/2+.645,.421,.123,.032);
    for(let j=0;j<4;j++)box('grey',x,1.535+j*.024,-d/2+.671,.345,.013,.017);
    box('paper',x,1.289,-d/2+.664,.231,.093,.027);
   }
   box('grey',w/2-.637,.835,1.59,1.07,.108,2.56);
   for(const z of [.57,2.61])box('dark',w/2-.654,.397,z,.447,.77,.41);
   for(let j=0;j<3;j++)box('paper',w/2-.589,.926,.871+j*.539,.675,.073,.423);
   box('dark',2.24,2.471,-d/2+.115,1.61,.381,.13);
   mark(2.24,2.471,-d/2+.185,1.45,.284,'VEILLE  /  07','screen');
  }
 }
 for(const [k,items] of batches){
  const g=mergeGeometries(items);items.forEach(p=>p.dispose());
  if(metric.has(k)){const {position,normal,uv}=g.attributes,f=metric.get(k);for(let i=0;i<position.count;i++){const x=position.getX(i),y=position.getY(i),z=position.getZ(i),nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i));if(ny>.55)uv.setXY(i,x*f,z*f);else if(nx>.5)uv.setXY(i,z*f,y*f);else uv.setXY(i,x*f,y*f);}}
  compactFixedVertices(T,g);g.computeBoundingSphere();
  const o=new T.Mesh(g,mats[k]);o.receiveShadow=true;group.add(o);triangleCount+=g.index.count/3;fixed.push(g);
 }
 return {scene,camera,stats:()=>({id,furnished,parts,triangleCount,draws:fixed.length+extras.length}),dispose(){retired=true;fixed.forEach(g=>g.dispose());extras.forEach(o=>{o.geometry.dispose();o.material.dispose();});maps.forEach(m=>m.dispose());Object.values(mats).forEach(m=>m.dispose());scene.clear();}};
}
