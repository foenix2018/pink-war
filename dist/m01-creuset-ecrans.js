// Afficheurs des pupitres du Creuset : intitulé du poste et état réel de la commande. Redessinés seulement quand l'état change.
import {CREUSET_PUPITRES,CREUSET_ZONE_IDS,creusetHeight} from './m01-creuset-plan.js';
// Rang de chaque pupitre dans les commandes de son secteur ; la dérivation du sas partage la première.
const RANGS={secours:0,central:0,derivation:0,verrou:1,convoyeur:0,portique:1,'sas-fonderie':2,volet:0,'sas-controle':1,coulee:0,'palier-bas':0,'palier-median':1,'palier-haut':2,reacteur:0,'monte-charge':0};
const TONS=[['EN ATTENTE','#6d7f86','#10181b'],['PRÊT','#ffb35a','#2a1c0b'],['VALIDÉ','#6fe0c8','#0b211d']];
export function creusetEcranTon(p,{stage=0,commands=0,readyCommand=false,route=null}={}){
 if(stage>p.zone)return p.id===(route==='stealth'?'central':'derivation')&&route?0:2;
 if(stage<p.zone)return 0;
 const rang=RANGS[p.id];
 if(rang<commands)return p.zone===1&&rang===0&&route&&p.id===(route==='stealth'?'central':'derivation')?0:2;
 return rang===commands&&readyCommand?1:0;
}
export function createCreusetEcrans(T,root,{compact=false}={}){
 const L=compact?256:384,H=L/2,groupe=new T.Group();groupe.name='Creuset / afficheurs';root.add(groupe);
 const ecrans=CREUSET_PUPITRES.map(p=>{
  const canvas=document.createElement('canvas');canvas.width=L;canvas.height=H;
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(.78,.38),new T.MeshBasicMaterial({map,toneMapped:false}));
  mesh.name='Afficheur / '+p.id;mesh.userData.noProjectileContact=true;mesh.userData.noWorldShadow=true;
  const y=creusetHeight(p.x+Math.sin(p.yaw)*.6,p.z+Math.cos(p.yaw)*.6),s=Math.sin(p.yaw),c=Math.cos(p.yaw),d=-.092;
  mesh.position.set(p.x+s*d,(p.id==='monte-charge'?4:y)+1.25,p.z+c*d);mesh.rotation.y=p.yaw;groupe.add(mesh);
  return {p,mesh,canvas,map,ton:-1};
 });
 function peindre(e){
  const g=e.canvas.getContext('2d'),[mot,vif,fond]=TONS[e.ton],u=L/384;g.setTransform(u,0,0,u,0,0);
  g.fillStyle=fond;g.fillRect(0,0,384,192);g.fillStyle=vif;g.globalAlpha=.10;for(let y=0;y<192;y+=6)g.fillRect(0,y,384,2);g.globalAlpha=1;
  g.fillRect(14,14,356,3);g.fillRect(14,174,356,3);g.font='700 27px "Doto","DejaVu Sans Mono",monospace';g.textBaseline='middle';g.fillText(e.p.titre,20,44,344);
  g.font='800 52px "Doto","DejaVu Sans Mono",monospace';g.fillText(mot,20,102,300);
  g.globalAlpha=.55;for(let i=0;i<16;i++){const h=5+((i*37+e.p.zone*11)%17);g.fillRect(20+i*13,162-h,8,h);}g.globalAlpha=1;
  g.beginPath();g.arc(342,140,17,0,Math.PI*2);if(e.ton===0){g.lineWidth=4;g.strokeStyle=vif;g.stroke();}else g.fill();
  e.map.needsUpdate=true;
 }
 return {
  etat(state){for(const e of ecrans){const t=creusetEcranTon(e.p,state);if(t===e.ton)continue;e.ton=t;peindre(e);}},
  update(time){for(const e of ecrans)if(e.ton===1)e.mesh.material.color.setScalar(.86+.14*Math.sin(time*4));else if(e.mesh.material.color.r!==.62)e.mesh.material.color.setScalar(.62);},
  tons:()=>Object.fromEntries(ecrans.map(e=>[e.p.id,e.ton])),
  dispose(){for(const e of ecrans){e.map.dispose();e.mesh.geometry.dispose();e.mesh.material.dispose();}groupe.removeFromParent();}
 };
}
