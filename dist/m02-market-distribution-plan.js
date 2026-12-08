const post=(id,model,x,z,yaw,height)=>Object.freeze({id,model,x,z,yaw,hx:1.14,hz:.47,height});
export const M02_DISTRIBUTION_POSTS=Object.freeze([
 post('ration-allees','Counter',-3.55,86.60,0,1.23),
 post('ration-halle','Counter',-3.55,92.00,Math.PI,1.23),
 post('reserve-seuil','Dispatch',8.65,78.65,0,1.10),
]);
