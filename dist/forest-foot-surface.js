// Surface mapping for M07 authored zones; gravel is a recorded approximation of dirt/stone paths.
export function forestFootSurface(area){return ['centre','cour','grotte'].includes(area)?'concrete':'gravel';}

// Footsteps follow what the player sees under the boots: the terrain kinds of m07-ground-palette
// (0 leaves and humus, 1 gravel trail, 2 rock, 3 built concrete); a river bed under the water is waded.
// Leaves and humus are walked on as the recorded grass (the closest real recording).
export const FOREST_KIND_SURFACE=Object.freeze(['grass','gravel','stone','concrete']);
export function forestGroundSurface(area,kind,{wading=false,raised=false}={}){
 if(['centre','cour','grotte'].includes(area)||raised)return 'concrete';
 if(wading)return 'water';
 return FOREST_KIND_SURFACE[kind]??'gravel';
}
