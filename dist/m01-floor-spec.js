import {ROOMS} from './m01-extension-layout.js';

export const M01_FLOORS=Object.freeze({
 cour:{mat:'asphalt',sound:'tarmac'},
 couloir:{mat:'corridorFloor',sound:'concrete'},
 technique:{mat:'machineFloor',sound:'concrete'},
 cta:{mat:'officeFloor',sound:'concrete'},
 vestiaires:{mat:'lockerFloor',sound:'concrete'},
 remise:{mat:'bayFloor',sound:'concrete'},
 parvis:{mat:'archivePaving',sound:'concrete'},
 hall:{mat:'hallFloor',sound:'concrete'},
 galerie:{mat:'hallFloor',sound:'concrete'},
 bureau:{mat:'officeFloor',sound:'concrete'},
 serveur:{mat:'serverDeck',sound:'metal'},
 registres:{mat:'archiveFloor',sound:'concrete'},
 herbiers:{mat:'archiveFloor',sound:'concrete'},
 serre:{mat:'gardenGravel',sound:'gravel'},
 'monte-charge':{mat:'grid',sound:'metal'},
});
export const M01_PATHS=Object.freeze([
 {id:'serre-sortie-porte',x1:14,x2:17.2,z1:-80.90,z2:-72.2,mat:'archivePaving',sound:'concrete'},
 {id:'serre-allée-service',x1:17.2,x2:42,z1:-80.90,z2:-78.1,mat:'archivePaving',sound:'concrete'},
 {id:'remise-caniveau',x1:-85.9,x2:-85.62,z1:76.2,z2:93.8,mat:'grid',sound:'metal'},
]);
const inside=(p,r)=>p.x>=r.x1&&p.x<=r.x2&&p.z>=r.z1&&p.z<=r.z2;
export function m01GroundSound(p){
 if(Math.abs(p.elevation||0)>.18)return null;
 const feature=M01_PATHS.find(r=>inside(p,r));if(feature)return feature.sound;
 const room=ROOMS.find(r=>inside(p,r));
 return room?M01_FLOORS[room.id].sound:null;
}
