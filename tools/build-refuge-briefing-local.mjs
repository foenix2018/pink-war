import {writeFileSync,readFileSync} from 'node:fs';
import {START,OPENING,FIELD_SECTORS,canOccupy as foot1} from '../dist/m01bis-world.js';
import {canOccupy as foot2} from '../dist/m02bis-world.js';
import {m02GuideGoal} from '../dist/m02bis-guide.js';
import {transitSurface} from '../dist/m02bis-transit.js';
const y=(a)=>+a.toFixed(2),step=1.25;
function extract(b,allowed,kind){
 const [x0,z0,x1,z1]=b,rows=new Map(),output=[];
 for(let z=z0;z<z1;z+=step){
  const next=new Map();
  for(let x=x0;x<x1;){
   const start=x;
   if(!allowed(x+step/2,z+step/2)){x+=step;continue;}
   for(x+=step;x<x1&&allowed(x+step/2,z+step/2);x+=step);
   const id=y(start)+':'+y(x),previous=rows.get(id);
   if(previous){previous[3]=y(Math.min(z+step,z1));next.set(id,previous);}
   else{const r=[y(start),y(z),y(Math.min(x,x1)),y(Math.min(z+step,z1)),kind];output.push(r);next.set(id,r);}
  }
  rows.clear();for(const [k,v] of next)rows.set(k,v);
 }
 return output;
}
const one=[-18.5,-100,129,26],two=[-48,-99,59,99],open=Array(11).fill(true);
const stage=(i,n)=>({x:OPENING[i].at[0],z:OPENING[i].at[1],n,id:OPENING[i].id});
const field=(s,n)=>({x:FIELD_SECTORS[s].start[0],z:FIELD_SECTORS[s].start[1],n,id:'secteur-'+s});
const pick=(i,n)=>{
 const g=m02GuideGoal(i,{x:i===18?-18:i===19?15:0,z:i===19?-88:0,y:i===12?12:0},{flags:open,patrolCleared:true,enemies:0});
 if(!g)throw new Error('Repère actuel absent : '+i);
 return {x:g.x,z:g.z,n,id:'etape-'+i};
};
const maps={
 1:{b:one,r:extract(one,(x,z)=>foot1(x,z,.13,...open),'f'),p:[],photo:false,d:[
  {x:START.x,z:START.z,n:'Station AEGIS 07',id:'depart'},stage(1,'Salle de veille'),stage(4,'Groupe électrogène'),
  stage(5,'Hangar'),field(8,'Avenue des Secours'),stage(10,'Annexe médicale'),field(12,'Boutique et îlot ouest'),
  field(15,'Viaduc'),stage(17,'Cabine A3'),stage(19,'Parvis des Archives'),stage(21,'Galerie des Archives'),stage(25,'Serre et monte-charge')]},
 2:{b:two,r:[...extract(two,(x,z)=>foot2(x,z,true,.13,...open),'f'),
  ...extract(two,(x,z)=>{const a=transitSurface(x,z,.12);return Number.isFinite(a)&&a>1;},'l')],
  p:[],photo:false,d:[
   pick(0,'Monte-charge'),pick(2,'Dispensaire'),pick(5,'Poste radio'),pick(8,'Marché couvert'),
   pick(10,'Poste de soins'),pick(11,'Terminal HELIX'),pick(12,'Passerelles (+12 m)'),
   pick(13,'Pupitre du Transit'),pick(16,'Poste de contrôle'),pick(18,'Coffre'),pick(19,'Quai du convoi')]}
};
const out=new URL('../dist/refuge-briefing-current-data.js',import.meta.url);
const body='// Généré par tools/build-refuge-briefing-local.mjs, depuis les parcours officiels.\nexport const REFUGE_CURRENT_LAYOUTS=Object.freeze('+JSON.stringify(maps)+');\n';
if(process.argv.includes('--check')){if(readFileSync(out,'utf8')!==body)throw new Error('Plans du refuge à régénérer');}
else writeFileSync(out,body);
