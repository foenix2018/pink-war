export const LAB_FLOOR_BY_AREA=Object.freeze({
 access:'wornFloor',bio:'labTile',archives:'archiveFloor',stase:'isolationFloor',
 verite:'wornFloor',noyau:'serviceFloor',evacuation:'wornFloor',
 security:'serviceFloor',research:'labTile','stase-west':'isolationFloor','reactor-north':'serviceFloor',
});
export const M13_FLOOR_MATERIALS=Object.freeze({
 wornFloor:{tile:3.3,sound:'concrete'},labTile:{tile:1.55,sound:'concrete'},
 archiveFloor:{tile:2.4,sound:'concrete'},isolationFloor:{tile:2.15,sound:'concrete'},serviceFloor:{tile:1.8,sound:'metal'},
});
const has=(f,x,z)=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2;
export function baseM13Material(floors,bridges,x,z){
 const area=floors.find(f=>has(f,x,z));
 return area?LAB_FLOOR_BY_AREA[area.id]:bridges.some(f=>has(f,x,z))?'serviceFloor':null;
}
// Union partition, with the original support geometry unchanged and no multiply rendered overlaps.
export function partitionM13Floors(floors,bridges){
 const all=[...floors,...bridges],xs=[...new Set(all.flatMap(f=>[f.x1,f.x2]))].sort((a,b)=>a-b),zs=[...new Set(all.flatMap(f=>[f.z1,f.z2]))].sort((a,b)=>a-b);
 const grid=Array.from({length:zs.length-1},(_,j)=>Array.from({length:xs.length-1},(_,i)=>baseM13Material(floors,bridges,(xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2)));
 const originalCells=grid.flat().filter(Boolean).length,cells=[];
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
  const material=grid[j][i];if(!material)continue;
  let i2=i+1,j2=j+1;
  while(i2<xs.length-1&&grid[j][i2]===material)i2++;
  while(j2<zs.length-1&&grid[j2].slice(i,i2).every(m=>m===material))j2++;
  for(let v=j;v<j2;v++)for(let u=i;u<i2;u++)grid[v][u]=null;
  cells.push({x1:xs[i],x2:xs[i2],z1:zs[j],z2:zs[j2],material});
 }
 return {cells,originalCells};
}
