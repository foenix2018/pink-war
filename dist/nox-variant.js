import * as T from './vendor/three.webgpu.min.js';
// NOX-1 : variante noire à néons verts, portée du laboratoire NOX-1_LAB_V7 (matériaux, visage animé, antennes).
const NOX_REMOVE = {"Blanc composite":{"count":29604,"ranges":[[1512,1800]]},"Rose":{"count":9948,"ranges":[[0,520]]},"Bleu":{"count":8004,"ranges":[[0,520]]},"Metal sombre":{"count":38340,"ranges":[[0,448]]},"Argent":{"count":66480,"ranges":[[5888,7616]]},"Neon rose":{"count":20592,"ranges":[[768,2208]]},"Neon blanc":{"count":3384,"ranges":[[0,960]]}};
function makeNoxFace(old){
 const c=document.createElement('canvas');c.width=1280;c.height=256;const ctx=c.getContext('2d');
 ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);
 // Five equal atlas frames. Existing UVs occupy one quarter of the original atlas; scale U by 4/5.
 const frames=[[[[39,90],[106,111],[101,137],[48,127]],[[150,111],[217,90],[208,127],[155,137]]],[[[41,102],[108,119],[105,137],[49,129]],[[148,119],[215,102],[207,129],[151,137]]],[[[41,106],[108,122],[104,135],[49,131]],[[148,122],[215,106],[207,131],[152,135]]],[[[45,84],[107,94],[102,121],[50,116]],[[151,109],[213,102],[209,126],[155,131]]]];
 frames.push([[[37,77],[108,103],[103,127],[76,133],[48,117]],[[148,103],[219,77],[208,117],[180,133],[153,127]]]);
 // Mouths share the same emissive atlas and UV transform as the eyes.
 function drawMouth(i){
  ctx.save();ctx.strokeStyle='#28ed63';ctx.fillStyle='#28ed63';ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();
  switch(i){
   case 0: // Courage: firm, composed mouth, corners slightly downturned.
    ctx.moveTo(98,173);ctx.quadraticCurveTo(128,165,158,173);ctx.stroke();break;
   case 1: // Effort: clenched jaw.
    ctx.moveTo(97,170);ctx.quadraticCurveTo(128,164,159,170);ctx.lineTo(156,181);ctx.quadraticCurveTo(128,177,100,181);ctx.closePath();ctx.stroke();break;
   case 2: // Intense effort: angular, open grimace.
    ctx.moveTo(99,177);ctx.lineTo(110,162);ctx.lineTo(147,162);ctx.lineTo(158,177);ctx.lineTo(151,192);ctx.lineTo(105,192);ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.moveTo(109,172);ctx.lineTo(147,172);ctx.stroke();break;
   case 3: // Perplexity: crooked, questioning mouth.
    ctx.moveTo(100,174);ctx.bezierCurveTo(112,163,132,185,155,170);ctx.stroke();break;
   case 4: // Sadistic: asymmetrical, angular grin with digital teeth.
    ctx.moveTo(89,165);ctx.quadraticCurveTo(131,188,171,153);ctx.quadraticCurveTo(158,199,119,194);ctx.quadraticCurveTo(99,190,89,165);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle='#07170b';ctx.lineWidth=3.4;ctx.lineCap='butt';
    ctx.beginPath();ctx.moveTo(102,177);ctx.quadraticCurveTo(130,192,158,174);ctx.stroke();
    for(const [x,y0,y1] of [[115,179,191],[130,181,194],[145,176,190]]){ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x,y1);ctx.stroke();}break;
  }
  ctx.restore();
 }
 frames.forEach((eyes,i)=>{ctx.save();ctx.translate(i*256,0);ctx.fillStyle='#28ed63';ctx.shadowColor='#12c94a';ctx.shadowBlur=8;eyes.forEach(poly=>{ctx.beginPath();poly.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();});drawMouth(i);ctx.restore();});
 const tex=new T.CanvasTexture(c);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.repeat.set(.8,1);tex.offset.set(0,0);return tex;
}
export function applyRobotVariant(session,root,robot,visiere){
 
 const head=robot.getObjectByName('mixamorigHead')||robot.getObjectByName('mixamorig:Head');
 const matsSeen=new Set();let removed=0;
 robot.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];
  // Each GLTF primitive has its own material/index buffer; remove the original ear and antenna components.
  const f=mats.length===1&&NOX_REMOVE[mats[0]?.name];if(f&&o.geometry.index&&o.geometry.index.count===f.count){const a=o.geometry.index.array;const cut=new Uint8Array(a.length/3);f.ranges.forEach(([lo,hi])=>cut.fill(1,lo,hi));const keep=[];for(let i=0;i<cut.length;i++){if(cut[i]){removed++;continue;}keep.push(a[i*3],a[i*3+1],a[i*3+2]);}o.geometry.setIndex(keep);}
  for(const m of mats){if(!m||matsSeen.has(m))continue;matsSeen.add(m);
   if(m.name==='Visiere'){m.color.set(0x020304);m.map=null;m.metalness=.05;m.roughness=.17;m.clearcoat=.32;m.clearcoatRoughness=.19;m.emissive.set(0xffffff);m.emissiveIntensity=1.1;m.emissiveMap=makeNoxFace(m.emissiveMap);m.needsUpdate=true;continue;}
   const neon=/^Neon/.test(m.name);if(m.color)m.color.set(neon?0x0c551f:m.name==='Argent'?0x30363c:m.name==='Metal sombre'?0x15191e:0x101419);if('metalness' in m)m.metalness=neon?.22:.78;if('roughness' in m)m.roughness=neon?.35:.28;if(m.emissive){m.emissive.set(neon?0x10cf40:0x000000);m.emissiveIntensity=neon?1.35:0;}m.needsUpdate=true;
  }
 });
 if(!head)throw Error('Articulation tête NOX-1 introuvable');
 robot.updateMatrixWorld(true);
 const metal=new T.MeshStandardMaterial({color:0x20272d,metalness:.8,roughness:.27});const rubber=new T.MeshStandardMaterial({color:0x0b1014,metalness:.22,roughness:.57});const green=new T.MeshStandardMaterial({color:0x105526,emissive:0x15df49,emissiveIntensity:1.35,metalness:.25,roughness:.3});
 const up=new T.Vector3(0,1,0);
 for(const side of [-1,1]){
  const a=new T.Group();a.name='NOX_Antenne_'+(side<0?'R':'L');
  // Exact attachment point in original model space, converted to head bone local space.
  a.position.copy(head.worldToLocal(robot.localToWorld(new T.Vector3(side*.091,.953,-.027))));
  a.quaternion.setFromUnitVectors(up,new T.Vector3(side*.18,1,-.15).normalize());head.add(a);
  function part(geom,mat,y){const m=new T.Mesh(geom,mat);m.position.y=y;m.castShadow=true;m.receiveShadow=true;a.add(m);return m;}
  part(new T.CylinderGeometry(.026,.034,.024,24),metal,.001);
  part(new T.CylinderGeometry(.019,.024,.016,24),rubber,.019);
  part(new T.CylinderGeometry(.013,.018,.036,16),metal,.041);
  part(new T.CylinderGeometry(.011,.013,.008,16),green,.062);
  const length=side<0?.125:.15;
  part(new T.CylinderGeometry(.005,.010,length,12),metal,.066+length/2);
  part(new T.CylinderGeometry(.005,.006,.014,12),green,.066+length+.007);
  part(new T.ConeGeometry(.005,.012,12),metal,.066+length+.020);
 }
 session.noxRemovedTriangles=removed;
}


