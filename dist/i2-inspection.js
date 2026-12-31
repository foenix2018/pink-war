import {startCreatorInspection} from './creator-inspection.js';

// Inspection sans charger ni enregistrer une partie. Même kit et mêmes positions que la mission.
export async function inspectVesper(T,renderer,scene,camera,world,cabin,zones,hero,params){
 const sector=Math.min(4,Math.max(0,Number.parseInt(params.get('secteur'),10)-1||0));
 const [name,,,grid,labels]=zones[sector],items=[],drones=[],views=[];
 let start;
 grid.forEach((row,j)=>[...row].forEach((k,i)=>{
  const x=i*3,z=j*3;
  if(k==='S')start=[name,[x,1.67,z],[x+1,1.65,z-8]];
  if(k==='D')drones.push({x,z,angle:0});
  if('ABXPL'.includes(k)){
   items.push({k,x,z,used:false});
   views.push([labels['ABX'.indexOf(k)]??(k==='L'?'Éclairage':'Pièce jointe'),[x+.48,1.8,z+1.47],[x,1.05,z]]);
  }
 }));
 if(sector===3){
  await cabin.prepare();cabin.show(true);
  views.unshift(['Mara Voss',[21.21,1.62,2.4],[21,1.41,.4]]);
 }
 world.build(grid,sector,drones,items);
 const aerial=['Vue aérienne',[21,35,grid.length*1.5],[21,0,grid.length*1.5-.01]];
 const roof=world.group.children.filter(m=>['Nef','Ferme','Descente','Fluide','Lanterneau','Cloche','Reglette','Enseigne'].includes(m.name));
 const art={update(t,dt,camera,p){
  for(const part of roof)part.visible=p.y<5;
  cabin.update(dt,true);
  world.draw(p,t,false,drones,items,(_d,_a,r)=>r,48-(4.5*t)%76);
 }};
 startCreatorInspection({T,renderer,scene,camera,art,chapter:'I2',characterId:hero,waypoints:[start,aerial,...views]});
 const nav=document.createElement('select');nav.setAttribute('aria-label','Secteur de Vesper');
 zones.forEach(([label],i)=>nav.add(new Option((i+1)+' · '+label,i,false,i===sector)));
 nav.onchange=()=>{
  const url=new URL(location.href);url.searchParams.set('secteur',Number(nav.value)+1);location.replace(url);
 };
 document.querySelector('#m02-inspection header').prepend(nav);
}
