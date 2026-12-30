import {tileM15Terrain} from './n15-performance-budget.js';
// N16 uses the same proven index-only terrain partition as N15, but on its
// own 102,152-triangle compact sculpted source after the Blender substitution.
// Share every vertex, normal, UV and color attribute byte-exact. No physics,
// no changed polygon, no duplicate vertex streams or terrain LOD seam.
export function tileN16Terrain(T,root){
 const r=tileM15Terrain(T,root,{cell:80,name:'Massif sculpté / crêtes, ravines et éboulis',prefix:'N16'});
 for(const o of r.tiles||[]){o.userData.n16TerrainTile=true;}
 return r;
}
