import test from 'node:test';
import assert from 'node:assert/strict';
import {decorateTile,I2_THEME,I2_MATERIALS} from '../dist/i2-dressing.js';
import {zones} from '../dist/signature-story.js';
const tile=(s,i,j)=>{
 const list=[];
 decorateTile((material,x,y,z,width,height,depth,shape)=>list.push({material,x,y,z,width,height,depth,shape}),zones[s][3],s,i,j);
 return list;
};
test('each sector has its own look and all mesh recipes use valid materials and finite positive dimensions',()=>{
 assert.equal(I2_THEME.length,zones.length);
 assert.equal(new Set(I2_THEME.map(t=>t.name)).size,zones.length);
 for(let s=0;s<zones.length;s++){
  const g=zones[s][3];
  for(let j=0;j<g.length;j++)for(let i=0;i<g[j].length;i++)for(const p of tile(s,i,j)){
   assert.ok(I2_MATERIALS[p.material],p.material);
   for(const k of ['x','y','z','width','height','depth'])assert.ok(Number.isFinite(p[k]),JSON.stringify(p));
   assert.ok(p.width>0&&p.height>0&&p.depth>0);
  }
 }
});
test('walkable cells get floors and overhead trim, never a new body-height decorative blocker',()=>{
 for(let s=0;s<zones.length;s++){
  const g=zones[s][3];
  for(let j=0;j<g.length;j++)for(let i=0;i<g[j].length;i++){
   if(g[j][i]==='#'||g[j][i]==='T')continue;
   for(const p of tile(s,i,j))assert.ok(p.y+p.height/2<=.10||p.y-p.height/2>=2.62,JSON.stringify(p));
  }
 }
});
test('the existing crouch passages retain their original free height at furniture level',()=>{
 for(const s of [2,4]){
  const g=zones[s][3];
  for(let j=0;j<g.length;j++)for(let i=0;i<g[j].length;i++){
   if(g[j][i]!=='T')continue;
   const low=tile(s,i,j).filter(p=>p.y>.1&&p.y<2);
   assert.ok(low.some(p=>p.shape==='roller'));
   assert.ok(low.every(p=>p.y-p.height*.5>=1.12-.001));
  }
 }
});
test('Mara’s transparent booth and all conveyor stacks occupy cells that are already solid',()=>{
 const g=zones[3][3];
 for(let i=6;i<=8;i++){
  assert.equal(g[0][i],'#');
  assert.equal(tile(3,i,0).filter(p=>p.material==='glassClear').length,2);
 }
 let conveyors=0;
 for(let j=0;j<zones[1][3].length;j++)for(let i=0;i<zones[1][3][j].length;i++){
  if(tile(1,i,j).some(p=>p.shape==='roller')){conveyors++;assert.equal(zones[1][3][j][i],'#');}
 }
 assert.ok(conveyors>=4);
});
