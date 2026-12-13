import {SHADOW_MODES,SHADOW_MODE_ORDER,getShadowMode,setShadowMode} from './shadow-options.js';
import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
// Actual selectable menu in an immersive framebuffer; HTML dialogs are not visible there.
export function createXRPauseMenu(T,scene,{accent='#f28ab1',onResume=()=>{},onHome=()=>{},onExit=()=>{},onShield=null,shieldLabel=()=>'ACTIVER LE BOUCLIER'}={}){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=720;const c=canvas.getContext('2d');
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(1.14,.8015625),new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false}));
 mesh.name='Fracture / menu pause immersif';mesh.renderOrder=200;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 const geometry=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]);const beam=new T.Line(geometry,new T.LineBasicMaterial({color:accent,depthTest:false,transparent:true,opacity:.8}));beam.renderOrder=201;beam.frustumCulled=false;beam.visible=false;scene.add(beam);
 const raycaster=new T.Raycaster(),origin=new T.Vector3(),direction=new T.Vector3(),q=new T.Quaternion();let shown=false,pressed=true,hover=-1;
 const rows=[['REPRENDRE',onResume],...(onShield?[[shieldLabel,onShield]]:[]),[()=>('OMBRES : '+SHADOW_MODES[getShadowMode()].toUpperCase()),()=>{const i=SHADOW_MODE_ORDER.indexOf(getShadowMode());setShadowMode(SHADOW_MODE_ORDER[(i+1)%SHADOW_MODE_ORDER.length]);paint();}],['RETOUR À L’ACCUEIL',onHome],['QUITTER LA VR',onExit]],rowStep=onShield?81:100,rowHeight=onShield?65:80;
 function paint(){c.clearRect(0,0,1024,720);c.fillStyle='#101c2a';c.beginPath();c.roundRect(2,2,1020,716,50);c.fill();c.strokeStyle='#71899c';c.lineWidth=2;c.stroke();c.textAlign='center';c.fillStyle=accent;c.font='600 22px '+DOTO_CANVAS;c.fillText('PINK WARS / LES HÉRITIERS DU SILENCE',512,77);c.fillStyle='#f2f2ed';c.font='500 58px '+DOTO_CANVAS;c.fillText('En pause.',512,156);
  rows.forEach(([label],i)=>{c.fillStyle=i===hover?accent:'#243343';c.beginPath();c.roundRect(130,220+i*rowStep,764,rowHeight,40);c.fill();c.fillStyle=i===hover?'#101c2a':'#f1f2ee';c.font='600 29px '+DOTO_CANVAS;c.fillText(typeof label==='function'?label():label,512,220+rowHeight*.625+i*rowStep);});c.fillStyle='#bac6ce';c.font='22px '+DOTO_CANVAS;c.fillText('Manette droite : sélectionner · X gauche : reprendre',512,656);texture.needsUpdate=true;}
 paint();
 return{mesh,update({active,camera,ray,trigger=false}){
  mesh.visible=!!active;beam.visible=false;
  if(!active){shown=false;pressed=!!trigger;return false;}
  if(!shown){shown=true;pressed=true;hover=-1;paint();}
  camera.getWorldPosition(mesh.position);camera.getWorldQuaternion(mesh.quaternion);direction.set(0,0,-1).applyQuaternion(mesh.quaternion);mesh.position.addScaledVector(direction,1.65);mesh.position.y-=.04;mesh.updateMatrixWorld(true);
  let hit=null;if(ray){ray.updateWorldMatrix(true,false);ray.getWorldPosition(origin);ray.getWorldQuaternion(q);direction.set(0,0,-1).applyQuaternion(q);raycaster.set(origin,direction);raycaster.near=.02;raycaster.far=5;hit=raycaster.intersectObject(mesh)[0];}
  let next=-1;if(hit){const x=hit.uv.x*1024,y=(1-hit.uv.y)*720;if(x>=130&&x<=894)next=rows.findIndex((_,i)=>y>=220+i*rowStep&&y<=220+rowHeight+i*rowStep);const a=geometry.attributes.position;a.setXYZ(0,origin.x,origin.y,origin.z);a.setXYZ(1,hit.point.x,hit.point.y,hit.point.z);a.needsUpdate=true;beam.visible=true;}
  if(next!==hover){hover=next;paint();}const down=trigger&&!pressed;pressed=!!trigger;if(down&&next>=0)rows[next][1]();return true;
 },dispose(){mesh.removeFromParent();beam.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();texture.dispose();geometry.dispose();beam.material.dispose();}};
}

export function createXRJournal(T,scene,entry,onClose){
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1200;const c=canvas.getContext('2d');
 const custom=Array.isArray(entry.choices)&&entry.choices.length>0,buttons=custom?entry.choices.slice(0,3):[{label:"FERMER L’ARCHIVE / REPRENDRE",action:onClose}];
 const buttonY=i=>custom?1200-48-(buttons.length-i)*104:1060,buttonHeight=90;let hover=-1;
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;let disposed=false;
 function paint(){
 c.clearRect(0,0,1536,1200);c.textAlign='left';
 c.fillStyle='#101c29';c.beginPath();c.roundRect(0,0,1536,1200,50);c.fill();c.fillStyle='#ef91b4';c.font='800 27px '+DOTO_CANVAS;c.fillText(entry.stamp,70,78,1390);c.fillStyle='white';c.font='800 39px '+DOTO_CANVAS;c.fillText(entry.title,70,144,1390);
 c.font='750 31px '+DOTO_CANVAS;c.fillStyle='#dae1e6';let y=218;
 for(const paragraph of [...(entry.lines||[]),entry.footer].filter(Boolean)){let line='';for(const word of paragraph.split(/\s+/)){if(c.measureText(line+word).width>1360){if(y<buttonY(0)-24)c.fillText(line,70,y);y+=43;line='';}line+=word+' ';}if(y<buttonY(0)-24)c.fillText(line,70,y);y+=65;}
 buttons.forEach(({label},i)=>{const y=buttonY(i);c.fillStyle=i===hover?'#f7b7d1':'#ef91b4';c.beginPath();c.roundRect(150,y,1236,buttonHeight,45);c.fill();c.fillStyle='#101c29';c.textAlign='center';c.font='800 31px '+DOTO_CANVAS;c.fillText(label,768,y+57,1160);});texture.needsUpdate=true;
 }
 paint();void refreshDoto(()=>{if(!disposed)paint();});
 const mesh=new T.Mesh(new T.PlaneGeometry(1.38,1.078125),new T.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide}));mesh.name=custom?'Pink Wars / choix XR':'Pink Wars / journal XR';mesh.frustumCulled=false;mesh.renderOrder=210;scene.add(mesh);let pressed=true;
 const point=new T.Vector3(),direction=new T.Vector3(),q=new T.Quaternion(),caster=new T.Raycaster();
 return{update(camera,ray,trigger){camera.getWorldPosition(mesh.position);camera.getWorldQuaternion(mesh.quaternion);mesh.position.addScaledVector(direction.set(0,0,-1).applyQuaternion(mesh.quaternion),1.7);mesh.updateMatrixWorld(true);let hit=null;if(ray){ray.getWorldPosition(point);ray.getWorldQuaternion(q);caster.set(point,direction.set(0,0,-1).applyQuaternion(q));hit=caster.intersectObject(mesh)[0];}const click=trigger&&!pressed;pressed=!!trigger;let next=-1;if(hit&&hit.uv.x>150/1536&&hit.uv.x<1386/1536){const y=(1-hit.uv.y)*1200;next=buttons.findIndex((_,i)=>y>=buttonY(i)&&y<=buttonY(i)+buttonHeight);}if(next!==hover){hover=next;paint();}if(click&&next>=0)buttons[next].action();},dispose(){disposed=true;mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();texture.dispose();}};
}
