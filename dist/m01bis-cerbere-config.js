export const CERBERE_STAGE=25;
export const CERBERE_HP=2000;
export const CERBERE_SPAWN={x:119.4,z:-23.1};
export const CERBERE_CHECKPOINT={x:119.15,z:-39.25,yaw:Math.PI,pitch:0};
export const CERBERE_ASSET='./assets/m01bis/cerbere-omega-v16.glb';
export const CERBERE_SCALE=.64;
export const cerbereBegins=p=>p.z>=-39.45 && p.z<=-18.60;
export const CERBERE_GATE_FACE=-41.13;
export const inCerbereArena=p=>p.z>=CERBERE_GATE_FACE&&p.z<=-18.60;
