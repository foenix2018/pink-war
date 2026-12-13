import {ESCAPE_LAMPS,ESCAPE_RIBS} from './m16-escape-tunnel-plan.js?v=m16-escape-1';
const seq=(start,step,n)=>Array.from({length:n},(_,i)=>start+step*i);
const span=data=>Object.freeze({...data,fixtures:Object.freeze(data.fixtures),ribs:Object.freeze(data.ribs)});
import {SERVICE_LAMPS} from './m16-maintenance-plan.js?v=m16-maint-2';
const range=(array,a,b)=>array.filter(x=>x>a&&x<b);
export const CORRIDOR_SURFACES=Object.freeze([
 span({id:'archives-branche',axis:'z',min:74.36,max:79.19,center:-150,width:8.66,wallInner:4.012,seed:7,tint:[1,.977,.936],ribs:[77.64],fixtures:[77.07],lightHeight:16.05,warm:()=>false,wallFrom:{1:74.55}}),
 span({id:'archives-droite',axis:'x',min:-154.05,max:-123.23,center:70.03,width:8.66,wallInner:3.875,seed:15,tint:[1.026,.990,.938],ribs:[-142.4,-136.9,-131.4,-125.9],fixtures:[-151.0,-145.9,-141.5,-137.1,-132.7,-128.2,-124.9],lightHeight:16.05,warm:j=>j>2,wallFrom:{1:-145.90}}),
 span({id:'medical',axis:'x',min:-87.11,max:-61.89,center:70,width:8.97,wallInner:4.012,seed:26,tint:[.973,1.008,1.025],ribs:seq(-84.60,5.03,5),fixtures:seq(-84.80,4.19,6),lightHeight:15.78,warm:j=>j===0,drain:true}),
 span({id:'maintenance-link',axis:'x',min:-23.66,max:12.90,center:0,width:8.51,wallInner:4.19,seed:55,tint:[.991,.979,.948],ribs:seq(-21.2,5,7),fixtures:seq(-20.82,5,7),lightHeight:16.00,warm:j=>j>1}),
 span({id:'maintenance-sas',axis:'z',min:-49.73,max:-15.04,center:30,width:9.90,wallInner:4.923,seed:73,tint:[.962,.972,1.02],ribs:seq(-46.35,5.04,7),fixtures:seq(-45.55,5.04,7),lightHeight:16.35,warm:j=>j===2||j===5}),
 span({id:'maintenance-north',axis:'z',min:-14.89,max:-3.93,center:30.155,width:11.16,wallInner:5.54,seed:67,tint:[.98,.974,.953],ribs:[-14.50,-10.65,-6.76,-3.96],fixtures:SERVICE_LAMPS.filter(v=>v<0),lightHeight:16.93,warm:j=>j!==1}),
 span({id:'sortie-cour',axis:'z',min:-39.86,max:-32.43,center:105,width:9.55,wallInner:4.811,seed:77,tint:[.973,.989,1.016],ribs:range(ESCAPE_RIBS,-39.86,-32.43),fixtures:range(ESCAPE_LAMPS,-39.86,-32.43),lightHeight:16.68,warm:()=>false}),
 span({id:'branche-cretes',axis:'z',min:-32.43,max:-25.08,center:105,width:9.55,wallInner:4.811,openSide:1,seed:82,tint:[.987,.986,.976],ribs:range(ESCAPE_RIBS,-32.43,-25.08),fixtures:range(ESCAPE_LAMPS,-32.43,-25.08),lightHeight:16.68,warm:()=>false}),
 span({id:'secours',axis:'z',min:-25.08,max:42.79,center:105,width:9.55,wallInner:4.811,seed:88,tint:[1.004,.989,.965],ribs:range(ESCAPE_RIBS,-25.08,42.79),fixtures:range(ESCAPE_LAMPS,-25.08,42.79),lightHeight:16.68,warm:j=>j!==10}),
 span({id:'memoires',axis:'z',min:18.08,max:56.05,center:-45,width:9.19,wallInner:4.404,seed:42,tint:[.982,.988,1.001],ribs:seq(20.15,5.56,7),fixtures:seq(20.44,5.56,7),lightHeight:15.82,warm:j=>j>=2&&j%2===1,drain:true}),
]);
export const CORRIDOR_VIEWS=Object.freeze([
 ['Sas → Archives',[-145.6,14.06,70.12],[-123.5,14.30,69.77]],
 ['Archives → Quartiers médicaux',[-86.2,13.69,70.28],[-63.1,14.24,69.55]],
 ['Quartiers médicaux → Salle des mémoires',[-45.31,13.83,48.6],[-44.9,14.44,20.0]],
]);
export const coveredConcreteAt=(x,z)=>CORRIDOR_SURFACES.some(s=>{
 const u=s.axis==='x'?x:z,v=s.axis==='x'?z:x;
 return u>=s.min&&u<=s.max&&Math.abs(v-s.center)<=s.width/2;
});
