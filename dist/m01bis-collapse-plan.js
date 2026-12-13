const edge=(id,x,z,hx,hz)=>Object.freeze({id,x,z,hx,hz});
export const COLLAPSE_EDGES=Object.freeze([
 edge('nez',38.46,-92.91,1.06,1.18),
 edge('parement',25.36,-91.07,1.05,.72),
 edge('bloc',21.52,-90.84,.86,.61)
]);
export const COLLAPSE_FOOTPRINTS=Object.freeze([...COLLAPSE_EDGES,edge('appui-historique',37.40,-92.35,.86,1.20)].map(({x,z,hx,hz})=>Object.freeze([x,z,hx,hz])));
export const COLLAPSE_GUIDES=Object.freeze([[52.593,-85.72],[52.593,-88.90]].map(p=>Object.freeze(p)));
