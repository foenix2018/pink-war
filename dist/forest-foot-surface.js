// Surface mapping for M07 authored zones; gravel is a recorded approximation of dirt/stone paths.
export function forestFootSurface(area){return ['centre','cour','grotte'].includes(area)?'concrete':['aqueduc','ruines'].includes(area)?'gravel':'gravel';}
