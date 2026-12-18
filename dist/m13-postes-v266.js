import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM13BioEquipment,BIO_EQUIPMENT_IDS} from './m13-bio-equipment.js';
export const BIO_POSTS_266=Object.freeze([{x:29,y:8,z:39,w:2.4,h:1.25,d:1.2},{x:51,y:8,z:39,w:2.4,h:1.25,d:1.2}].map(Object.freeze));
export const postStatus266=done=>done?'SCAN VALIDÉ':'SCAN EN ATTENTE';

function makeScreen(T,index,compact){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');
 canvas.width=compact?256:512;canvas.height=compact?96:192;
 const c=canvas.getContext('2d');const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.flipY=false;
 function draw(done){
  c.setTransform(canvas.width/512,0,0,canvas.height/192,0,0);
  c.fillStyle='#061725';c.fillRect(0,0,512,192);
  c.fillStyle='#163246';c.fillRect(0,0,512,41);
  c.fillStyle='#e3f3ff';c.font='bold 27px system-ui';c.fillText(index?'ARCHIVES / BIO-LAB':'SURVEILLANCE / BIO-LAB',15,30);
  c.strokeStyle='#244354';c.lineWidth=1;
  for(let x=14;x<507;x+=25){c.beginPath();c.moveTo(x,49);c.lineTo(x,144);c.stroke();}
  for(let y=53;y<145;y+=21){c.beginPath();c.moveTo(14,y);c.lineTo(506,y);c.stroke();}
  c.fillStyle=done?'#65dbae':'#58b1dc';
  if(index){
   for(let j=0;j<4;j++){c.fillRect(20+j*122,69,106,52);c.fillStyle='#0c2434';c.font='bold 22px system-ui';c.fillText('0'+(j+1),52+j*122,102);c.fillStyle=done?'#65dbae':'#58b1dc';}
  }else{
   c.strokeStyle=done?'#65dbae':'#67cee8';c.lineWidth=3.5;c.beginPath();c.moveTo(14,101);
   for(let x=16;x<502;x+=4)c.lineTo(x,100+Math.sin(x*.082)*11+Math.sin(x*.25)*7);
   c.stroke();
  }
  c.fillStyle='#0e2634';c.fillRect(0,146,512,46);
  c.fillStyle=done?'#87e2bc':'#ffcda8';c.font='bold 24px system-ui';
  c.fillText(postStatus266(done),15,178);
  t.needsUpdate=true;
 }
 draw(false);
 return {texture:t,draw};
}

export function createM13BioPosts266(T,parent,M,fixtures,{compact,materialsReady,steelTexture}){
 const root=new T.Group();root.name='N13 / Postes latéraux BIO-LAB';parent.add(root);
 const desks=fixtures.filter(s=>BIO_EQUIPMENT_IDS.desk.includes(s.id));
 const pumps=createM13BioEquipment(T,root,M,fixtures.filter(s=>BIO_EQUIPMENT_IDS.pump.includes(s.id)));
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit266/'+name+'.glb.gz?v=266b',import.meta.url),castShadow:()=>false});
 let disposed=false,fallback=null,done=false;
 const screens=[],key='postes latéraux';
 function setScanned(val){done=!!val;for(const screen of screens)screen.draw(done);}
 const ready=Promise.all([kit.set(key,{standard:'postes-biolab-v266',compact:'postes-biolab-v266-compact',limit:205000}),materialsReady,pumps.ready]).then(async()=>{
  if(disposed)return false;
  const handle=kit.handle(key);
  if(!handle?.root){fallback=createM13BioEquipment(T,root,M,desks);await fallback.ready;return false;}
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   m.side=T.DoubleSide;
   const sid=/Ecran (Ouest|Est)/.exec(m.name),lamp=/Optique/.test(m.name);
   if(sid){
    const sc=makeScreen(T,sid[1]==='Est'?1:0,compact);
    if(sc){screens.push(sc);m.map=m.emissiveMap=sc.texture;m.emissive.setHex(0xf1fbff);m.emissiveIntensity=.9;m.color.setHex(0x9caab5);}
   }else if(lamp){m.emissiveIntensity=.9;m.emissive.setHex(0x91cfde);}
   else{
    m.map=steelTexture;m.emissiveMap=steelTexture;m.emissiveIntensity=/Stratifie/.test(m.name)?.31:.23;
    m.normalMap=M.steel.normalMap;m.normalScale?.set(.19,.18);m.roughnessMap=null;
   }
   m.needsUpdate=true;
  });
  setScanned(done);
  return true;
 });
 return {ready,setScanned,stats:()=>({...kit.stats()[key],mode:fallback?fallback.stats().mode:'blender',fallback:!!fallback,screens:screens.length,state:postStatus266(done)}),dispose(){
  disposed=true;fallback?.dispose();pumps.dispose();kit.dispose();for(const screen of screens)screen.texture.dispose();root.removeFromParent();
 }};
}
