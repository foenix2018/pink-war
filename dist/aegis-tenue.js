// Tenue d'AEGIS sur les corps humains du jeu : toile olive et brassard rose à mi-bras. Commune à la vallée et à l'interlude III.
let brassard=null;
const toile=T=>brassard??=new T.MeshStandardMaterial({color:0xe0518c,roughness:.9,emissive:0x5a1030,emissiveIntensity:.35,side:T.DoubleSide});
export function tenueAegis(T,actor){
 const TEINTE=[[/_body/i,[5.2,4.9,3.1]],[/_helmet/i,[3.4,3.5,2.3]],[/_equipment/i,[2.6,2.4,1.7]]];let bras=null;
 actor.root.traverse(o=>{if(!bras&&o.isBone&&/L[ _]?UpperArm$/i.test(o.name))bras=o;if(!o.isMesh)return;o.castShadow=true;const m=o.material,t=TEINTE.find(([k])=>k.test(m?.name||''));if(t){const c=m.clone();c.color.setRGB(...t[1]);o.material=c;}});
 if(!bras)return;
 // brassard rose d'AEGIS, à mi-bras, solidaire de l'os
 actor.root.updateMatrixWorld(true);const main=bras.children.find(c=>c.isBone&&/Forearm/i.test(c.name))||bras.children.find(c=>c.isBone);if(!main)return;
 const axe=main.position.clone(),L=axe.length(),e=1/bras.getWorldScale(new T.Vector3()).x,b=new T.Mesh(new T.CylinderGeometry(.069*e,.066*e,.075*e,20,1,true),toile(T));
 b.position.copy(axe).multiplyScalar(.52);b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axe.clone().divideScalar(L));b.castShadow=true;bras.add(b);
}
