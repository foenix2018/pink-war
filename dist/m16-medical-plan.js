const solid=(id,x,z,w,d,y,h)=>Object.freeze({id,x,z,w,d,y,h});
export const MEDICAL_LINK=Object.freeze([
 solid('paroi-nord',-74.50,65.53,25.25,.62,12,4.23),
 solid('paroi-sud',-74.50,74.47,25.25,.62,12,4.23),
 solid('plafond',-74.50,70,25.4,9.52,16.22,.44),
 ...[-87,-62].flatMap(x=>[solid('linteau-'+x,x,70,.61,9.53,16.23,1.77),...[-1,1].map(s=>solid('joue-'+x+'-'+s,x,70+s*4.74,.61,.54,12,4.23))]),
]);
export const OBSERVATION_SHELL=Object.freeze([
 solid('fond-observation',-34.30,52.73,8.35,.30,12,3.8),
 ...[-1,1].map(s=>solid('joue-observation-'+s,-34.30+s*4.04,54.37,.28,3.4,12,3.8)),
 solid('plafond-observation',-34.30,54.37,8.34,3.4,15.77,.25),
]);
export const MEDICAL_WINDOW='medical-n-11';
export const medicalLinkSupersedes=id=>/^m16-gallery-archives-med-/.test(id??'');
export const medicalLinkHasOldIsland=p=>p.sector==='archives-med';
export const medicalStructureColliders=()=>[...MEDICAL_LINK,...OBSERVATION_SHELL].map(({id,x,y,z,w,d,h})=>({id:'m16-clinique-'+id,kind:'medical-shell',x,y,z,hx:w*.5,hz:d*.5,height:h,navPad:.08}));
export const MEDICAL_VIEWS=Object.freeze([
 ['Liaison Archives → Quartiers médicaux',[-86.2,13.69,70.28],[-63.1,14.64,69.55]],
 ['Soins · travée nord',[-35.88,13.71,61.67],[-33.91,13.31,58.39]],
 ['Soins · brancard et scope',[-59.71,13.60,75.99],[-57.00,13.30,81.29]],
]);
export const MEDICAL_WAY=Object.freeze([[-105,70],[-87,70],[-74.5,70],[-62,70],[-45,70],[-45.33,78],[-45,70],[-45,57]].map(Object.freeze));
// The render and actual short-height contact hulls share this placement. Old proxies are kept
// in the procedural furnishing planner to preserve the placements around each bay.
export function bedsidePlan(p){
 const side=p.x<-45?1:-1,back=p.z<70?-1:1;
 return {side,back,x:p.x,z:p.z,cartX:p.x-side*1.35,cartZ:p.z+back*.91,curtainZ:p.z+back*1.28};
}
export function bedsideColliders(p){
 const a=bedsidePlan(p);
 return [{id:p.id+'-frame',kind:'medbed',x:p.x,z:p.z,y:p.y,hx:1.19,hz:.481,height:1.24,navPad:.13},
 {id:p.id+'-cart',kind:'medical-cart',x:a.cartX,z:a.cartZ,y:p.y,hx:.295,hz:.28,height:1.11,navPad:.12}];
}
