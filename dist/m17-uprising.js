const clamp=v=>Math.max(0,Math.min(1,v));
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
export const RALLY_RELAY=Object.freeze({x:-64.08,y:12,z:32.55,yaw:-.15});
export const CIVIC_RELAY=Object.freeze({x:13.9,y:12,z:-31.35,yaw:-.48});
export const ASSEMBLY=Object.freeze([
 {id:'M12_NEVE',x:-65.55,z:35.10,dx:.65,dz:-.56,role:'AEGIS · accueil',patch:0x9fe0e0},
 {id:'M12_MILO',x:-62.3,z:35.8,dx:-.58,dz:-.61,role:'Les Épars',patch:0xf9bd78},
 {id:'M12_SANA',x:-64.13,z:36.64,dx:.20,dz:-.52,role:'Services civils',patch:0xa5df9b},
 {id:'M12_NEVE',x:-62.56,z:38.13,dx:.82,dz:-.48,role:'Habitante',patch:0xdfa6bc},
 {id:'M12_MILO',x:-66.3,z:38.35,dx:-.22,dz:-.78,role:'Habitant',patch:0x9bb7df}
].map(Object.freeze));
export const CIVIC_ASSEMBLY=Object.freeze([
 {id:'M12_SANA',x:13.6,z:-29.27,dx:.04,dz:-.56,role:'Technicienne civile',patch:0x9fe0e0},
 {id:'M12_MILO',x:15.10,z:-29.45,dx:-.38,dz:-.46,role:'Guetteur des Épars',patch:0xf9bd78},
].map(Object.freeze));
export const UPRISING_CUES=Object.freeze([
 {at:1.55,end:6.25,who:'VOSS',text:'Ici Vesper. Nous allons rendre publiques les preuves du projet PINK.'},
 {at:8.4,end:13.3,who:'GAB-1',text:'Le dossier est visible dans les quartiers. Il ne leur appartient plus.'},
 {at:16.05,end:21.5,who:'CAR-14',text:'Les Épars répondent. Les services civils nous reçoivent aussi.'},
 {at:23.1,end:29.9,who:'VOSS',text:'D’autres villes nous répondent. Protégez les survivants. La voie de CONVERGENCE est à nous.'}
].map(Object.freeze));
export function uprisingAt({hold,relayed=false,appeal=false,reduced=false}={}){
 const elapsed=hold?.name==='s2-2'?Math.max(0,hold.total-hold.remaining):hold?.name==='s4-1'?Math.max(0,hold.total-hold.remaining):-1;
 const broadcasting=hold?.name==='s2-2',appealing=hold?.name==='s4-1';
 const packet=relayed?1:broadcasting?ease(2.5,13,elapsed):0;
 const response=appeal?1:relayed?.61:broadcasting?ease(12.8,25.9,elapsed):0;
 return {elapsed,broadcasting,appealing,packet,response,
  activity:appeal?1:Math.max(response,appealing?.63+.37*ease(2,18,elapsed):0),
  mode:appeal?'liaison':response>.48?'réponse':packet>.75?'preuves':broadcasting?'diffusion':'attente',
  beat:broadcasting?UPRISING_CUES.find(x=>elapsed>=x.at&&elapsed<x.end)??null:null,
  phase:reduced?0:Math.max(0,elapsed)};
}
export function assemblyPose(index,cue,reduced=false){
 const seed=ASSEMBLY[index],p=cue.broadcasting?ease(index*.61,4+index*.47,cue.elapsed):cue.packet;
 const x=seed.x+seed.dx*p,z=seed.z+seed.dz*p;
 const wave=cue.broadcasting?ease(16,19,cue.elapsed)*(1-ease(26,30,cue.elapsed))*(index%2?.62:.87):0;
 return {x,z,y:12,walk:cue.broadcasting&&p>.02&&p<.98&&!reduced?1:0,
  gait:reduced?0:Math.sin(p*8+index*.82),gesture:wave,
  yaw:Math.atan2(RALLY_RELAY.x-x,RALLY_RELAY.z-z)};
}
export function civicPose(index,cue,reduced=false){
 const seed=CIVIC_ASSEMBLY[index],p=cue.appealing?ease(index*.61,4+index*.47,cue.elapsed):cue.activity;
 const x=seed.x+seed.dx*p,z=seed.z+seed.dz*p;
 return {x,z,y:12,walk:cue.appealing&&p>.02&&p<.98&&!reduced?1:0,gait:reduced?0:Math.sin(p*8+index*.82),
  gesture:cue.appealing?.64*ease(3,5,cue.elapsed)*(1-ease(11,14,cue.elapsed)):0,
  yaw:Math.atan2(CIVIC_RELAY.x-x,CIVIC_RELAY.z-z)};
}
export function uprisingColliders(){
 return [
  {kind:'poste de transmission PINK',...RALLY_RELAY,hx:1.87,hz:.85,height:4.07,collisionYaw:RALLY_RELAY.yaw,navPad:.07},
  {kind:'relais civil Vesper',...CIVIC_RELAY,hx:1.09,hz:.58,height:2.55,collisionYaw:CIVIC_RELAY.yaw,navPad:.07}
 ];
}
