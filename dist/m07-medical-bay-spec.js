export const MEDICAL_ARCHIVE=Object.freeze({x1:68,x2:82,z1:-20,z2:-8,h:5.6});
export const MEDICAL_BAY=Object.freeze({x1:72.18,x2:77.82,z1:-13.55,z2:-8,top:2.96,entrance:75});
export const MEDICAL_CASES=Object.freeze([
 Object.freeze({id:'m07-imaging-stretcher',x:73.51,z:-10.99,hx:1.04,hz:1.91,h:2.2}),
 Object.freeze({id:'m07-media-drawers',x:77.23,z:-12.25,hx:.50,hz:.85,h:1.23})
]);
export const archiveSolids=()=>[
 [MEDICAL_ARCHIVE.x1,MEDICAL_BAY.x1,MEDICAL_ARCHIVE.z1,MEDICAL_ARCHIVE.z2],
 [MEDICAL_BAY.x2,MEDICAL_ARCHIVE.x2,MEDICAL_ARCHIVE.z1,MEDICAL_ARCHIVE.z2],
 [MEDICAL_BAY.x1,MEDICAL_BAY.x2,MEDICAL_ARCHIVE.z1,MEDICAL_BAY.z1]
];
export function memoryPhase(age,{seen=false,reduced=false,chapter='journal'}={}){
 if(!Number.isFinite(age)||age<0||age>14.8)return{label:seen?'sealed':'sleeping',strength:0,tab:seen?3:0};
 if(age<1.6)return{label:'carrier',strength:reduced?.53:Math.min(.7,age*.47),tab:0};
 if(age<6.4)return {label:'water',strength:reduced?.68:.55+Math.sin(age*3.4)*.16,tab:1};
 if(age<11.2)return {label:chapter==='dossier'?'marks':'interval',strength:reduced?.6:.57+Math.sin(age*1.7)*.07,tab:2};
 return {label:'sealed',strength:reduced?0:Math.max(0,(14.8-age)*.09),tab:3};
}
