// Existing local scans, paired with their own relief and roughness maps.
// Texture repeat is in world metres, never in normalized platform UV.
const cc=(name)=>[name+'_diff_512.jpg',name+'_normal_512.jpg',name+'_rough_512.jpg'].map(f=>'cc0/'+f);
const l9=(name)=>[name+'_diff_512.jpg',name+'_nor_512.jpg',name+'_rough_512.jpg'].map(f=>'ligne9/l9-'+f);
const m04=(name)=>[name+'_diff_1024.jpg',name+'_nor_1024.jpg',name+'_rough_512.jpg'].map(f=>'m04/'+f);
export const FLOOR_SURFACES=Object.freeze({
 yardAsphalt:{sound:'tarmac',files:cc('asphalt_03'),tile:3.1,tint:0xb4b5b4,roughness:.92,normal:.48},
 yardConcrete:{sound:'concrete',files:cc('concrete_floor'),tile:2.65,tint:0xbdb9b4,roughness:.92,normal:.43},
 hydraulicConcrete:{sound:'concrete',files:m04('concrete_floor_worn_001'),tile:3.5,tint:0xbcc0bc,roughness:.94,normal:.52},
 rampSteel:{sound:'metal',files:l9('metal_plate'),tile:1.55,tint:0xaeb8bd,roughness:.80,normal:.55,metalness:.31},
 landingConcrete:{sound:'concrete',files:m04('concrete_floor_worn_001'),tile:2.8,tint:0x9ca8a9,roughness:.91,normal:.42},
});
export const FLOOR_BY_AREA=Object.freeze({helix:'yardConcrete',civils:'yardAsphalt',controle:'yardConcrete',acces:'hydraulicConcrete',barrage:'hydraulicConcrete',aegis:'landingConcrete'});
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
