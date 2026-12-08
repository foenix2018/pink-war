export const M02_VAULT_ROW_X=Object.freeze([-37.6,-34,-30,-26]);
const columnZ=[-93.34,-92.02,-90.70,-89.38,-88.06,-86.74];
export const M02_VAULT_RACKS=Object.freeze(M02_VAULT_ROW_X.flatMap((x,row)=>columnZ.map((z,column)=>Object.freeze({
 x,z,row,column,hx:.455,hz:.585,height:2.60,
 model:column===0||column===5?'Feed':'Data',
 yaw:(row%2?-1:1)*Math.PI/2,
}))));
