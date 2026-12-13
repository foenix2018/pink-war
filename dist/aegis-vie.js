import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {bounds,catalogue,bytes} from './aegis-vie-catalogue.js';

// World X, Z, height above deck, yaw, scale. Front faces positive Z.
// Tabletop objects inherit their support's collision.
const L=Math.PI/2,R=-L,B=Math.PI;
export const placements=[];
function room(name,y,...items){placements.push({name,y,items});}
room('GHJU',0,
 ['patere',-6.46,-3.76,0,B],['banquette',-6.46,-4.13,0,B],['sac-rose',-6.82,-4.13,.605,B],
 ['dossiers',-6.02,-4.13,.605,3],['toilette',-9.49,-9.93,.879,0,.85]);
room('LYLU',0,
 ['patere',-6.46,4.14,0,B],['banquette',-6.46,3.77,0,B],['sac-bleu',-6.06,3.77,.605,B],
 ['linge',-6.86,3.77,.605,B],['toilette',-9.49,-2.03,.879,0,.85]);
room('Salon',0,['bouquet',-.11,-1.92,.49],['rayonnage',-3.98,-7.55,0,L],['banquette',3.87,4.54,0,R],['sac-kaki',3.86,4.94,.605,R]);
room('Entraînement',0,['banquette',-9.22,5.07],['linge',-9.6,5.07,.605],['gourde',-8.77,5.07,.605],['secours',-10.34,10.54,.53,L,.75]);
room('Équipement',0,['vestes',7.9,-4.55,0,B],['sac-rose',6.08,-4.56,0,B],['sac-bleu',6.68,-4.59,0,3]);
room('Armurerie',0,['reserve',10.27,-1.53,0,R],['transit',9.4,-2.38,0,R]);
// Leave the relocated workbench and its approach clear. The redundant bench
// and its loose crates have their own placements in the other refuge rooms.
room('Atelier',0,['touret',10.04,5.10]);
room('Commandement',0,['fiches',-23.86,-2.83,0,B],['rayonnage',-26.25,-8.71,0,L],
 ['retours',-21.42,-8.75,0,.2],['vestes',-13.28,-2.83,0,B],['sac-kaki',-14.65,-2.89,0,B]);
room('Infirmerie',0,['soins',13,-8.33,0,.23],['soins',17.27,-8.12,0,-.31],['secours',21.52,-9.43],
 ['fiches',25.88,-10.79],['reserve',26.24,-3.83,0,R],['banquette',14.8,-2.82,0,B],['linge',14.39,-2.82,.605,B]);
room('Transmissions',0,['fiches',-22.66,10.78,0,B],['reserve',-15.35,2.95],['touret',-14.88,3.8],
 ['transit',-21.97,9.66,0,B],['sac-bleu',-15.16,7.88,0,B]);
room('Ingénierie',0,['inspection',14.28,8.56,.98,B],['inspection',21.63,8.63,.98,2.88],
 ['lampe',23.53,8.8,.98,B],['dossiers',22.86,8.55,.98,2.99],['pompe',24.91,10.54,0,B],
 ['reserve',21.93,10.78,0,B],['touret',16.65,8.45,0,B],['transit',19.96,10.53,0,B],
 ['fauteuil',22.5,7.49,0,.23],['fauteuil',14.32,7.5,0,-.07]);
room('Bibliothèque',0,['rayonnage',10.99,21.5,0,L],['retours',17.54,22.64,0,2.86],
 ['lampe',16.28,21.86,.82,B],['crayons',14.2,21.9,.82],['dossiers',13.72,21.63,.82,3.05],
 ['culture',26.18,20.78,0,R],['banquette',26.18,18.55,0,R]);
room('Cuisine',-4.6,['froid',24.75,17.24],['epicerie',11.4,18.95,0,L],
 ['plateau',15.84,17.61,1.038],['avocat',16.32,17.6,1.038],['soupe',20.84,17.58,1.038]);
room('Réfectoire',-4.6,['epicerie',24.29,27.8,0,B],['plateau',13.45,25.39,.81,3.06],['soupe',14.152,25.159,.831],
 ['gourde',13.06,25.51,.81],['plateau',18.33,20.86,.81,.1],['soupe',19.002,21.141,.831],
 ['bouquet',23.27,21.52,.81],['soupe',22.548,21.259,.831],['avocat',23.56,21.4,.81],
 ['plateau',23.35,25.38,.81,3.08],['gourde',23.77,25.52,.81],['soupe',12.698,21.741,.831]);
room('Forum',-4.6,['vestes',-18.36,13.89],['reserve',-16.08,13.93],['sac-kaki',-14.74,13.89],
 ['transit',-18.59,18.22,0,.27],['secours',-17.79,18.22]);
room('Repos',-4.6,['rayonnage',-18.89,35.81,0,B],['culture',-13.46,35.77,0,B],['bouquet',-23.55,32.55,.51],
 ['sac-rose',-20.7,34.81,0,B],['retours',-18.56,34.5,0,2.77]);
room('Cour ouest',-4.6,['culture',-10.45,30.23,0,L],['culture',-10.45,34.64,0,L],
 ['banquette',-10.39,32.42,0,L],['sac-kaki',-10.39,32.9,.595,L]);
room('Cour est',-4.6,['culture',10.22,18.51,0,R],['banquette',10.18,20.67,0,R],['culture',10.22,25.89,0,R]);
room('École',-4.6,['rayonnage',-26.24,48.88,0,L],['retours',-25.93,46.6,0,L],
 ['crayons',-24.53,45.46,.92],['crayons',-21.66,45.4,.92],['crayons',-18.73,47.26,.92],
 ['dossiers',-18.73,45.45,.92,3.05,.78],['dossiers',-21.65,47.22,.92,B,.8],
 ['lampe',-17.82,49.05,1.06,B],['gourde',-18.76,48.84,1.06],['fauteuil',-18.55,49.88,0,3.04],
 ['sac-bleu',-23.54,44.98,0,2.96,.79],['sac-rose',-22.66,46.73,0,B,.83],['sac-kaki',-17.79,44.93,0,3,.75]);
room('Bureau',-4.6,['fiches',-13.76,50.65,0,B],['rayonnage',-4.06,47.53,0,R],
 ['vestes',-14.26,46.51,0,L],['lampe',-10.56,48.44,1.06,.22],['dossiers',-7.5,48.3,1.06,B],
 ['crayons',-9.3,48.51,1.06],['sac-kaki',-6.81,48.34,0,B],
 ['fauteuil',-10.08,47.42,0,.25],['fauteuil',-7.88,47.45,0,-.18]);
room('Archives',-4.6,['fiches',-2.67,48.9,0,L],['rayonnage',-2.68,46.83,0,L],['retours',.26,48.12,0,2.81],
 ['dossiers',2.52,48.55,.85,3.01],['lampe',3.41,48.77,.85,B],['crayons',1.72,48.54,.85],['fauteuil',2.3,49.51,0,3.06]);
room('Maintenance',-4.6,['pompe',15.1,49.8,0,B],['touret',14.17,48.82,0,2.74],['reserve',8.75,49.94,0,L],
 ['inspection',11.82,50.38,1,B],['lampe',13.46,50.48,1,B],['transit',10,50.19,0,B]);
room('Vestiaire',-9.2,['vestes',8.94,24.75,0,R],['banquette',7.93,22.71],['sac-bleu',8.37,22.71,.595],
 ['linge',7.48,22.71,.595],['sac-rose',2.44,26.67,.94],['gourde',5.49,26.85,.94]);
room('Arsenal',-9.2,['reserve',-12.19,23.28,0,L],['transit',-10.28,24.28,0,.14],['inspection',-6.5,26.59,1.04],['touret',-3.26,22.15]);
room('Logistique',-9.2,['epicerie',18.94,24.95,0,R],['pompe',11.14,25.05,0,L],['touret',12.12,24.72],
 ['secours',14.24,22.76],['transit',15,22.81,0,-.12]);
room('Sas',-9.2,['secours',21.02,22.26,0,L],['vestes',20.84,24.04,0,L],['sac-kaki',21.58,23.45,0,L]);
room('Stand',-9.2,['vestes',-25.85,36.03,0,L],['secours',-25.18,34.49,.98],['banquette',-25.85,38.09,0,L],['sac-bleu',-25.85,37.71,.595,L]);

export function obstacles(){
 const out=[];
 for(const {y,items} of placements)for(const [id,x,z,h=0,yaw=0,s=1] of items){
  if(h)continue;
  const [a,b,c,u,v,w]=bounds[id],C=Math.cos(yaw)*s,S=Math.sin(yaw)*s;
  out.push({kind:'AEGIS / '+id,x:x+((a+u)*C+(c+w)*S)/2,y,z:z+((c+w)*C-(a+u)*S)/2,
   hx:((u-a)*Math.abs(C)+(w-c)*Math.abs(S))/2,hz:((u-a)*Math.abs(S)+(w-c)*Math.abs(C))/2,height:(v-b)*s});
 }
 return out;
}

export async function loadAegisVie(T,read){
 const asset=file=>new URL('./assets/aegis-blender/'+file,import.meta.url);
 const loader=new T.TextureLoader();
 const results=await Promise.allSettled([
  loadAegisAssemblyKit({url:asset('vie.glb.gz'),size:bytes,names:Object.keys(catalogue),finishes:['RefugeAtlas']},read),
  loader.loadAsync(asset('vie.webp').href),loader.loadAsync(asset('vie-rm.webp').href)
 ]);
 const dispose=()=>{for(const r of results)r.value?.dispose();};
 const failure=results.find(r=>r.status==='rejected');
 if(failure){dispose();throw failure.reason;}
 const [kit,map,rm]=results.map(r=>r.value);
 return {kit,map,rm,dispose};
}

export function createVie(T,layout,loaded,low=false){
 if(!loaded)return null;
 const {kit,map,rm}=loaded;
 const root=new T.Group(),sectors=[],objects=obstacles();
 root.name='AEGIS / Vie quotidienne';
 for(const t of [map,rm]){t.flipY=false;t.anisotropy=low?2:4;}
 map.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshStandardMaterial({map,roughnessMap:rm,metalnessMap:rm,
  roughness:1,metalness:1,side:T.DoubleSide,alphaTest:.45});
 let triangles=0,count=0;
 function dispose(){
  root.removeFromParent();
  root.traverse(n=>n.geometry?.dispose());
  material.dispose();loaded.dispose();
  for(const a of objects){
   const i=layout.colliders.indexOf(a);
   if(i>=0)layout.colliders.splice(i,1);
  }
 }
 try{
  for(const {name,y,items} of placements){
   const group=new T.Group();group.name='Mobilier / '+name;
   const anchors=items.map(([id,x,z,h=0,yaw=0,s=1])=>{
    const node=new T.Group();
    node.position.set(x,y+(h||(y===0 ? .022 : .012))-bounds[id][1]*s,z);
    node.scale.setScalar(s);node.rotation.y=yaw;group.add(node);
    return [id,node];
   });
   const batch=kit.mount(T,group,anchors,{RefugeAtlas:material},{low});
   for(const [,node] of anchors)node.removeFromParent();
   triangles+=batch.triangles;count+=batch.assemblies;
   const {center,radius}=batch.geometries[0].boundingSphere;
   sectors.push({group,center,y,range:(radius+(low?12:19))**2,atrium:name.startsWith('Cour ')});
   root.add(group);
  }
  kit.dispose();
  layout.colliders.push(...objects);
 }catch(error){dispose();console.warn('AEGIS / mobilier indisponible',error);return null;}
 return {root,objects,dispose,update(observer){
  for(const {group,center,y,range,atrium} of sectors){
   group.visible=!observer||Math.abs((observer.elevation??0)-y)<(atrium?5.4:3.7)&&
    (observer.x-center.x)**2+(observer.z-center.z)**2<=range;
  }
 },stats:()=>({models:Object.keys(catalogue).length,count,triangles,colliders:objects.length,
  sectors:sectors.length,visible:sectors.filter(s=>s.group.visible).length})};
}
