// Ce que l'on a vraiment sous les pieds au refuge. Relevé sur les modèles Blender affichés (tools/blender/planque/zones et
// assets/aegis-zone-c) et non sur l'ancien plan : toute pièce refaite se corrige ici en même temps que son sol.
//   resin    béton peint, ciré ou résine (lisse)   concrete béton brut ou banché      stone   dalles de la cour
//   tile     salles d'eau                          metal    tôle larmée, plancher     grate   caillebotis, passerelle
//   rubber   tapis antidérapants, gym, serres      carpet   bâches et couvertures au sol
import {ZC_ROOMS} from './aegis-zone-c-layout.js?v=3';
// Tapis et grilles posés sur le sol : [niveau, centre x, centre z, largeur, profondeur, matière]
const POSES=[
 [0,0,-1.42,4.25,3.35,'carpet'],[0,-6.38,-7.35,2.3,2.9,'carpet'],[0,-6.38,.5,2.3,2.9,'carpet'],
 [0,15,21.5,4.4,2.7,'carpet'],[0,25,18.55,1.9,2.3,'carpet'],[4.15,20,22.3,2.4,1.7,'carpet'],
 [-4.6,-22.9,32.9,4.6,3.2,'carpet'],[-4.6,-15,32.6,3.6,2.8,'carpet'],[-4.6,-8.1,.9,3.2,2.2,'carpet'],
 [-4.6,-10.48,-2.6,.8,1.9,'rubber'],[-4.6,-8.22,-2.6,.8,1.9,'rubber'],[-4.6,-5.94,-2.6,.8,1.9,'rubber'],
 [-4.6,-25.4,49.6,1.6,1.2,'rubber'],[-4.6,-8.98,47,4.4,2.6,'carpet'],[-4.6,2.6,48.7,3.2,2.4,'carpet'],
 [-9.2,-7.45,29.4,3.6,1.7,'carpet'],[-9.2,4.2,29.5,3.8,1.8,'carpet'],
 [0,-2.15,4.55,.46,3,'grate'],[0,2.15,4.55,.46,3,'grate'],[-4.6,-8.92,9.01,.92,.78,'grate'],[-9.2,23.36,46.1,6.8,9,'grate']
].map(([y,x,z,w,d,m])=>Object.freeze({y,x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,m}));
const PIECES=Object.freeze({
 'suite-ghju':'resin','suite-lylu':'resin','suite-ghju-bain':'tile','suite-lylu-bain':'tile',gym:'rubber',
 atelier:'resin',armurerie:'resin',tenues:'resin',salon:'resin',archives:'resin',recharge:'resin',apartment:'resin',
 'aegis-command':'resin','aegis-intel':'resin','aegis-medical':'resin','aegis-engineering':'resin',
 bibliotheque:'resin',lounge:'resin',canteen:'resin',briefing:'concrete',cour:'stone',
 'stand-access':'concrete',arsenal:'concrete',equipement:'metal',logistique:'concrete',depart:'concrete',
 'resident-dorm':'resin','resident-annex-west':'resin','resident-annex-east':'resin','resident-annex-link':'resin','resident-annex-vestibule':'resin','resident-sanitary':'tile','resident-hall':'resin','resident-lockers':'resin',
 'resistance-school':'resin','resistance-office':'resin','resistance-archives':'resin','resistance-maintenance':'resin',
 'rd-passerelle':'grate','rd-labo':'resin','rd-grotte':'resin','rd-hall':'concrete','rd-b03':'concrete',
 'forum-bar':'metal','forum-bridge':'metal','appartement-etage':'metal','archives-etage-un':'metal','archives-etage-deux':'metal',stairs:'metal'
});
// Zone C : dalle de béton partout, tapis sombre des serres, plancher de tôle des logements.
const zoneC=id=>id==='zc-serres'?'rubber':/-room-\d+$/.test(id)?'metal':'concrete';
const dans=(p,x1,z1,x2,z2)=>p.x>=x1&&p.x<=x2&&p.z>=z1&&p.z<=z2;
export function solDuRefuge(p,room){
 if(!p)return null;const y=p.elevation??0;
 if(room!=='stairs')for(const s of POSES)if(Math.abs(s.y-y)<.3&&dans(p,s.x1,s.z1,s.x2,s.z2))return s.m;
 if(PIECES[room])return PIECES[room];
 if(room==='district-street')return p.z<13.05?'resin':'metal';
 const c=ZC_ROOMS.find(r=>Math.abs(r.y-y)<.5&&dans(p,...r.bounds));if(c)return zoneC(c.id);
 if(Math.abs(y+4.6)<.4)return dans(p,10.72,28.46,26.68,36.95)?'metal':'concrete';
 return Math.abs(y+9.2)<.4?'concrete':null;
}
export const SOLS_DU_REFUGE=Object.freeze([...new Set([...Object.values(PIECES),...POSES.map(s=>s.m)])]);
