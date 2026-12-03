const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);};

export const FAREWELL_DURATION=42;
export const CORE=Object.freeze({x:105,y:17.63,z:-57.7});
export const QUIET_RELAYS=Object.freeze([
 {id:'quiet-cutoff',x:98.1,z:-84.0,y:12,yaw:Math.PI/2,label:'Isoler l’alimentation autonome',hint:'Coffret physique · alimentation',delay:24,mate:'AMBRE',face:{x:99.36,z:-84.0}},
 {id:'quiet-release',x:112.1,z:-106.7,y:12,yaw:-Math.PI/2,label:'Libérer le sas sous contrôle local',hint:'Coffret physique · sas',delay:28,mate:'BLANC',face:{x:110.84,z:-106.7}}
].map(a=>Object.freeze({...a,face:Object.freeze(a.face)})));
export const quietRelayColliders=()=>QUIET_RELAYS.map(r=>({id:r.id,kind:'relais de sortie manuel',x:r.x,z:r.z,y:r.y,hx:.38,hz:.43,height:1.55,navPad:.08}));

// Fixed time in the local N20 beat. Browser subtitles are taped to the physical
// motion instead of racing it. All dialogue is original to the user's bible.
export const FAREWELL_LINES=Object.freeze([
 [1.0,'ghju','On vient à peine de vous retrouver.'],
 [4.6,'gaby','Tu ne m’as jamais vraiment perdue.'],
 [8.2,'lylu','Il y a forcément une autre solution.'],
 [11.8,'cara','Je suis désolée. Pas cette fois.'],
 [15.2,'gaby','Je me souviens de maman.'],
 [18.7,'ghju','Je t’aime, Gabrielle.'],
 [22.1,'lylu','Je t’aime aussi, Carla.'],
 [25.6,'cara','Prenez soin l’un de l’autre.'],
 [29.5,'gaby','Nous sommes prêtes.'],
 [32.8,'cara','On rentre à la maison.'],
 [37.3,'ordre','Je dois… garantir… la continuité…'],
]);
const cameraKeys=[
 [0,[105.10,14.2,-46.25],[105,15.38,-56.7]],
 [7,[104.59,14.32,-49.65],[105,14.00,-54.64]],
 [16,[105.02,14.23,-50.98],[105,13.43,-54.17]],
 [26.8,[104.92,14.29,-51.32],[105,13.55,-54.45]],
 [36,[105.10,14.70,-48.45],[105,15.78,-56.81]],
 [42,[105.02,14.91,-49.90],[105,15.52,-58.54]],
];
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
export function farewellCamera(t){
 let i=cameraKeys.findIndex(a=>a[0]>=t);if(i<=0)i=i<0?cameraKeys.length-1:1;
 const [ta,ea,la]=cameraKeys[i-1],[tb,eb,lb]=cameraKeys[i],v=smooth(ta,tb,t);
 return {eye:mix(ea,eb,v),look:mix(la,lb,v),fov:51+2.7*smooth(32,42,t)-2.5*smooth(4,22,t)};
}

export function farewellPose(t,side){
 // Each sphere first approaches its higher-ranked sibling's animated palm.
 const first=[105+side*2.15,15.0,-54.0],palm=[105+side*.93,13.58,-54.17];
 const entrance=[105+side*.57,17.35,-57.00],heart=[105+side*.08,17.63,-57.75];
 if(t<26.7)return mix(first,palm,smooth(0,9.3,t));
 if(t<36.7)return mix(palm,entrance,smooth(26.7,36.7,t));
 return mix(entrance,heart,smooth(36.7,38.2,t));
}
export function farewellPhase(t){
 return t<9.3?'approche':t<26.7?'contact':t<36.7?'transfert':t<39.4?'dissolution':'hors-ligne';
}
