// Signalétique Zone A/B/C : édition de la sérigraphie existante.
// Les modèles Blender, les portes, les volumes, leurs matériaux et collisions ne sont pas remodélisés.
// Le maillage ivoire du GLB contient toutes les inscriptions fusionnées : retirer uniquement
// les triangles des cinq textes périmés, identifiés sur le fichier natif, et poser des décalques.
export const RD_ZONE_DECALS=Object.freeze([
 {id:'sas-a',text:'ZONE A / SAS',axis:2,min:[-.51,3.72,2.13],max:[.52,3.94,2.15],center:[0,3.831,2.129],w:1.55,h:.24,expected:1064},
 {id:'sas-b',text:'SAS / ZONE B',axis:2,min:[-.52,3.72,7.33],max:[.52,3.94,7.35],center:[0,3.831,7.329],w:1.55,h:.24,expected:1404},
 {id:'entrée-b',text:'ZONE B · R&D',axis:2,min:[-1.27,4.52,19.93],max:[1.27,4.75,19.95],center:[0,4.632,19.929],w:2.55,h:.25,expected:1552},
 {id:'labo-b',text:'ZONE B / RECHERCHE + DÉVELOPPEMENT',axis:0,min:[3.32,3.85,31.17],max:[3.34,4.10,36.83],center:[3.319,3.973,34.00],w:5.66,h:.265,expected:4572},
 {id:'hangar-b',text:'ZONE B · HANGAR SHAHEEN / AEGIS',axis:2,min:[-8.54,4.76,54.40],max:[-2.25,5.03,54.42],center:[-5.40,4.90,54.399],w:6.25,h:.28,expected:4032}
].map(Object.freeze));
export const RD_ZONE_C_DECAL=Object.freeze({id:'zone-c',text:'ZONE C / ACCÈS CONDAMNÉ',axis:2,center:[0,3.85,-.296],w:2.70,h:.23});
function makeDecal(T,d,material){
 const c=document.createElement('canvas'),W=c.width=Math.min(1536,Math.max(384,Math.ceil(d.w*216))),H=c.height=Math.max(50,Math.round(W*d.h/d.w)),ctx=c.getContext('2d');
 ctx.clearRect(0,0,W,H);ctx.font='600 '+Math.round(H*.86)+'px system-ui, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#f0f0e2';ctx.fillText(d.text,W*.5,H*.51,W*.976);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const mat=material.clone();mat.color.set(0xffffff);mat.map=tex;mat.transparent=false;mat.alphaTest=.42;mat.side=T.FrontSide;
 const mesh=new T.Mesh(new T.PlaneGeometry(d.w,d.h),mat);mesh.name='AEGIS / '+d.text;mesh.position.set(...d.center);mesh.rotation.y=d.axis===0?-Math.PI*.5:Math.PI;mesh.userData.noWorldShadow=true;mesh.userData.zoneSign=d.id;mesh.castShadow=false;return mesh;
}
// Public pure testable surface selection: require all three vertices of a triangle
// to be inside its one obsolete text area, never remove neighboring plates.
export function classifyRDGlyphTriangle(a,b,c,patches=RD_ZONE_DECALS){
 const inside=(p,d)=>[0,1,2].every(k=>p[k]>=d.min[k]&&p[k]<=d.max[k]);
 return patches.findIndex(d=>inside(a,d)&&inside(b,d)&&inside(c,d));
}
export function installRDZoneSignage(T,root,cPortal=null,{useNewHangar=false}={}){
 let old=null;root.traverse(o=>{if(/^11[_\s]*\|[_\s]*Sérigraphie[_\s]+ivoire$/i.test(o.name))old=o;});if(!old?.isMesh||!old.geometry.index)return {ok:false,reason:'Maillage source absent'};
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),xform=inv.multiply(old.matrixWorld),pos=old.geometry.attributes.position,index=old.geometry.index.array,v=new T.Vector3(),coords=Array.from({length:pos.count},(_,i)=>v.fromBufferAttribute(pos,i).applyMatrix4(xform).toArray());
 const replaced=RD_ZONE_DECALS.map(()=>0),keep=[];
 for(let i=0;i<index.length;i+=3){const a=index[i],b=index[i+1],c=index[i+2],k=classifyRDGlyphTriangle(coords[a],coords[b],coords[c]);if(k<0)keep.push(a,b,c);else replaced[k]++;}
 if(replaced.some((n,i)=>n!==RD_ZONE_DECALS[i].expected)){console.warn('AEGIS / signalétique : maillage ivoire différent, source conservée',replaced);return {ok:false,reason:'Compteurs source divergents',replaced};}
 // Material, vertices, normals and UVs unchanged on all remaining letters.
 old.geometry.setIndex(new T.BufferAttribute(new index.constructor(keep),1));old.geometry.computeBoundingSphere();
 const signs=RD_ZONE_DECALS.filter(d=>!useNewHangar||d.id!=='hangar-b').map(d=>makeDecal(T,d,old.material));for(const sign of signs)root.add(sign);
 // Keep the authentic Shaheen meshes identically placed and shaded. Only their obsolete display names change.
 let renamed=0;root.traverse(o=>{if(/GOÉLAND/i.test(o.name)){o.name=o.name.replace(/GOÉLAND/gi,'SHAHEEN');renamed++;}});
 let cChanged=false;
 if(cPortal){
  let c=null;cPortal.traverse(o=>{if(/^C[_\s/]+Zone[_\s]+C[_\s-]+acces[_\s]+condamne$/i.test(o.name))c=o;});
  if(c?.isMesh){c.visible=false;const sign=makeDecal(T,RD_ZONE_C_DECAL,c.material);cPortal.add(sign);cChanged=true;}
 }
 return {ok:true,replaced,lettersRemaining:keep.length/3,renamed,cChanged,newHangarFronton:useNewHangar,newSigns:signs.map(o=>o.userData.zoneSign)};
}

