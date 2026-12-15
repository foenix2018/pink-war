import {DOORS,HELIX_BUILDING} from './m08-layout.js?v=janus-centre-2';

const gaps=Object.fromEntries(DOORS.filter(d=>d.id!=='ascenseur').map(d=>[d.id,
 Object.freeze({...d,top:({portique:10,sas:12,securite:12,archives:8,galerie:8,toit:12})[d.id]})]));
export const M08_ROUTE_SUPPORTS=Object.freeze({
 ...gaps,quai:Object.freeze({axis:'z',fixed:-5,centre:83,width:12,height:6,top:8}),
});
const sign=(id,side,label,sub,w,h,approach)=>{
 const s=M08_ROUTE_SUPPORTS[id],n=s.fixed+side*.235;
 return Object.freeze({id,side,label,sub,w,h,approach:Object.freeze(approach),x:s.axis==='x'?s.centre:n,z:s.axis==='x'?n:s.centre,
  y:s.height+.64,yaw:s.axis==='x'?(side>0?0:Math.PI):side*Math.PI/2});
};
export const M08_ROUTE_PLATES=Object.freeze([
 sign('quai',-1,'QUAI DE LIVRAISON','CONTRÔLE DES BADGES',3.04,.63,[-13,83]),
 sign('quai',1,'ENTRÉE DE SERVICE','RETOUR À LA COUR',2.45,.54,[3,83]),
 sign('portique',1,'ATELIERS JANUS','ACCÈS PAR BADGE',2.73,.63,[3,60]),
 sign('portique',-1,'QUAI DE LIVRAISON','RETOUR AUX GUÉRITES',2.55,.56,[-13,60]),
 sign('sas',-1,'INTERCONNEXION','SAS DE MAINTENANCE',2.72,.66,[-13,20]),
 sign('securite',1,'SALLE DE SÉCURITÉ','COULOIR DE CONTRÔLE',2.71,.59,[3,-10]),
 sign('archives',1,'ARCHIVES HELIX','CONSERVATION DES DONNÉES',2.88,.63,[-70,-32]),
 sign('archives',-1,'SALLE DE SÉCURITÉ','RETOUR AUX PUPITRES',2.77,.57,[-70,-48]),
 sign('galerie',-1,'GALERIE NORD','TOUR JANUS · SUPERVISION',2.78,.65,[-43,-48]),
 sign('toit',-1,'RELAIS AEGIS','ACCÈS À LA RAMPE',2.33,.55,[66,-70]),
]);

export const JANUS_FACADE_PLATE=Object.freeze({
 x:(HELIX_BUILDING.x1+HELIX_BUILDING.x2)/2,y:9.55,z:HELIX_BUILDING.z2+.044,yaw:0,w:3.34,h:.95,band:[8.5,10.87],
});
export const M08_LIFT_WAYFINDING=Object.freeze({
 x:76.286,z:-16,y:1.88,w:1.89,h:.46,yaw:Math.PI/2,approach:[85,-25],goal:[88,-2],
});
export function m08ReaderArrow(plate){
 const u=(plate.goal[0]-plate.x)*Math.cos(plate.yaw)-(plate.goal[1]-plate.z)*Math.sin(plate.yaw);
 return Math.abs(u)<.1?'↑':u<0?'←':'→';
}
