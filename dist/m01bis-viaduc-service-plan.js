const spec=(id,x,z,hx,hz)=>Object.freeze({id,x,z,hx,hz});
export const VIADUC_SERVICE=Object.freeze([
 spec('poste',63.10,-95.16,1.10,.66),
 spec('échelle',69.29,-94.81,.42,.33),
 spec('atelier',71.25,-96.66,.89,.53)
]);
export const VIADUC_SERVICE_FOOTPRINTS=Object.freeze(VIADUC_SERVICE.map(s=>Object.freeze([s.x,s.z,s.hx,s.hz])));
export const VIADUC_GALLERY=Object.freeze({x:68.77,z:-94.26,y:2.16});
