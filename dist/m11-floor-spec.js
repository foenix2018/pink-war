import {URBAN_ALBEDO} from './urban-surface-palette.js';
// Existing local scans, paired with their own relief and roughness maps.
// Texture repeat is in world metres, never in normalized platform UV.
const cc=(name)=>[name+'_diff_512.jpg',name+'_normal_512.jpg',name+'_rough_512.jpg'].map(f=>'cc0/'+f);
const l9=(name)=>[name+'_diff_512.jpg',name+'_nor_512.jpg',name+'_rough_512.jpg'].map(f=>'ligne9/l9-'+f);
const paved=[URBAN_ALBEDO.paving,'cc0-m17/pavement_05_nor_512.jpg','cc0-m17/pavement_05_rough_512.jpg'];
const urban=(name,key)=>[URBAN_ALBEDO[key],...cc(name).slice(1)];
const m04=(name)=>[name+'_diff_1024.jpg',name+'_nor_1024.jpg',name+'_rough_512.jpg'].map(f=>'m04/'+f);
export const FLOOR_SURFACES=Object.freeze({
 yardAsphalt:{sound:'tarmac',files:urban('asphalt_03','asphalt'),tile:3.1,tint:0x86909b,roughness:.92,normal:.48},
 yardConcrete:{sound:'concrete',files:urban('concrete_floor','concrete'),tile:2.65,tint:0xa8afb6,roughness:.92,normal:.43},
 sidewalk:{sound:'concrete',files:paved,tile:3.40,tint:0xadc2c8,roughness:.93,normal:.45},
 hydraulicConcrete:{sound:'concrete',files:m04('concrete_floor_worn_001'),tile:3.5,tint:0xb7bdc3,roughness:.94,normal:.52},
 rampSteel:{sound:'metal',files:l9('metal_plate'),tile:1.55,tint:0xaeb8bd,roughness:.80,normal:.55,metalness:.31},
 landingConcrete:{sound:'concrete',files:m04('concrete_floor_worn_001'),tile:2.8,tint:0xa2adb7,roughness:.91,normal:.42},
});
export const FLOOR_BY_AREA=Object.freeze({helix:'yardConcrete',civils:'yardAsphalt',controle:'yardConcrete',acces:'hydraulicConcrete',barrage:'hydraulicConcrete',aegis:'landingConcrete'});
// Existing flat footprints, divided on top only. The slab/route collision stays
// unchanged. Bounds leave a plaza on each side and a flush concrete curb.
export const URBAN_STREETS=Object.freeze({helix:Object.freeze([-97,-81]),civils:Object.freeze([-76,-63])});
export const CURB_WIDTH=.22;
export function urbanFloorPanels(area){
 const road=URBAN_STREETS[area.id];
 if(!road)return [{x1:area.x1,x2:area.x2,material:FLOOR_BY_AREA[area.id]}];
 const [a,b]=road;
 return [
  {x1:area.x1,x2:a-CURB_WIDTH,material:'sidewalk'},
  {x1:a-CURB_WIDTH,x2:a,material:'yardConcrete'},
  {x1:a,x2:b,material:'yardAsphalt'},
  {x1:b,x2:b+CURB_WIDTH,material:'yardConcrete'},
  {x1:b+CURB_WIDTH,x2:area.x2,material:'sidewalk'}
 ];
}
export function m11FloorSurfaceAt(area,x){
 const road=URBAN_STREETS[area.id];
 if(!road)return FLOOR_BY_AREA[area.id];
 if(x>=road[0]&&x<road[1])return 'yardAsphalt';
 if(x>=road[0]-CURB_WIDTH&&x<road[1]+CURB_WIDTH)return 'yardConcrete';
 return 'sidewalk';
}
export const rampSurface=index=>index<=3||index>=17?'rampSteel':'hydraulicConcrete';

export function metricRampUV(points,start,end,traversed,tile){
 const [x,y,z]=start,[bx,by,bz]=end,dx=bx-x,dz=bz-z,flat=Math.hypot(dx,dz),slope=Math.hypot(flat,by-y);
 return points.flatMap(([px,,pz])=>{
  const deltaX=px-x,deltaZ=pz-z;
  const cross=(deltaX*dz-deltaZ*dx)/flat;
  const along=(deltaX*dx+deltaZ*dz)*slope/(flat*flat);
  return [cross/tile,(traversed+along)/tile];
 });
}
