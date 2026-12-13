const f=a=>Object.freeze(a.map(Object.freeze));
const p=(id,x,z,y,w,d,h,kind)=>({id,x,z,y,w,d,h,kind});
export const EVAC_VIEWS=f([
 ['Extraction AEGIS',[124.6,14.01,100.16],[150,14.83,114.2]],
 ['Sortie du tunnel / piste de fuite',[104.36,13.85,38.85],[105.2,14.85,68]],
 ['Hangar et aire d’embarquement',[140.81,14.13,106.42],[157.78,15.10,111.81]],
 ['Appareil AEGIS',[141.25,13.84,110.85],[150.60,14.23,120.34]],
]);
export const EVAC_AIRFRAME=Object.freeze({x:150,y:12,z:120,yaw:.78,boundX:7.5,boundZ:5,nose:-4.51,tail:5.72});
export const EVAC_HANGAR=Object.freeze({entryX:153.80,centerZ:108.70,openW:9.11,roof:18.43,back:165.51});
export const EVAC_LINK=f([
 p('auvent-sortie',105,51.57,16.76,11.38,15.94,.37,'roof'),
 ...[45.16,50.75,56.74].flatMap((z,i)=>[-1,1].map(s=>p('poteau-'+i+'-'+s,105+s*5.22,z,12,.46,.53,4.76,'pier'))),
]);
export const EVAC_FRONT=f([
 p('hangar-linteau',153.78,108.70,17.26,1.42,11.69,1.54,'wall'),
 p('hangar-appui-nord',153.81,103.14,12,1.06,1.39,5.51,'wall'),
 p('hangar-appui-sud',153.81,114.31,12,1.06,1.29,5.51,'wall'),
 p('volume-panneau',155.02,98.61,12,4.79,7.23,6.42,'wall'),
 p('caisses-approche',124.07,104.14,12,2.45,1.35,1.24,'cargo'),
 p('chariot-hangar',158.91,104.49,12,2.01,1.44,.95,'cargo'),
 p('casier-hangar',161.42,112.85,12,1.65,.86,2.52,'cargo'),
 p('atelier-fond',164.45,105.16,12,1.12,2.27,1.39,'cargo'),
 p('groupe-fond',164.70,111.94,12,.79,2.08,2.57,'cargo'),
]);
export const EVAC_PAD=Object.freeze({x:135,z:110,h:12,r:9.64});
export function evacColliders(){
 return [...EVAC_LINK,...EVAC_FRONT].map(o=>({id:'m16-evac-'+o.id,kind:'evac-'+o.kind,x:o.x,z:o.z,y:o.y,hx:o.w/2,hz:o.d/2,height:o.h,navPad:.08,...(o.kind==='roof'?{walkableSurface:true,surface:'metal'}:{})}));
}
export const evacLinkAt=(x,z)=>Math.abs(x-105)<4.87&&z>=42.78&&z<=60.6;
