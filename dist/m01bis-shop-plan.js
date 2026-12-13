const fixture=(id,x,z,hx,hz)=>Object.freeze({id,x,z,hx,hz});
export const SHOP_FIXTURES=Object.freeze([
 fixture('reserve',33.77,-68.05,.48,1.31),
 fixture('libre-service',33.80,-71.29,.43,1.52),
 fixture('livraison',32.46,-67.16,.39,.39)
]);
export const SHOP_FOOTPRINTS=Object.freeze(SHOP_FIXTURES.map(({x,z,hx,hz})=>Object.freeze([x,z,hx,hz])));
