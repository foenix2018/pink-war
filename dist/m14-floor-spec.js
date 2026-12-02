const sectors=Object.freeze({
 access:'wornFloor',admin:'adminFloor',lab:'labFloor',data:'adminFloor',locks:'equipmentFloor',
 lift:'serviceFloor',core:'serviceFloor',pink:'labFloor',arena:'wornFloor',transfer:'equipmentFloor',evac:'wornFloor',
});
export const M14_FLOORS=Object.freeze({
 wornFloor:{scan:'m04/concrete_floor_worn_001',normal:'nor',diff:'1024',rough:'512',tile:3.4,sound:'concrete',tint:0x9ca5ae},
 adminFloor:{scan:'cc0/concrete_floor',normal:'normal',diff:'512',rough:'512',tile:2.55,sound:'concrete',tint:0xbbafa3},
 labFloor:{scan:'ligne9/l9-anti_skid_tiles',normal:'nor',diff:'512',rough:'512',tile:1.75,sound:'concrete',tint:0xa1b6c3},
 equipmentFloor:{scan:'ligne9/l9-metal_plate',normal:'nor',diff:'512',rough:'512',tile:1.65,sound:'metal',tint:0x929eaa,metal:.23},
 serviceFloor:{scan:'ligne9/l9-rusty_metal_grid',normal:'nor',diff:'512',rough:'512',tile:1.45,sound:'metal',tint:0x9cabb6,metal:.33},
 yardFloor:{scan:'cc0-m13/rocky_terrain',normal:'nor',diff:'512',rough:'512',tile:90,sound:'gravel',tint:0x7d8891},
});
export function m14Surface(id){return sectors[id]??(id.endsWith('-yard')?'yardFloor':'serviceFloor');}
export function m14FloorRect(deck,decks){
 // The original bridge overlaps the PINK platform by one metre.
 // The support volumes stay as-authored; the visible finish has one owner.
 if(deck.id!=='core-pink')return deck;
 const pink=decks.find(d=>d.id==='pink');
 return pink?{...deck,x2:Math.min(deck.x2,pink.x1)}:deck;
}
