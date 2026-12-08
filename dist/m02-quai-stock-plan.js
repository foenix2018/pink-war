const rack=(x,z,name,yaw)=>Object.freeze({x,z,name,yaw,hx:1.55,hz:.4,height:2.79});
export const M02_QUAI_STOCK=Object.freeze([
 rack(17.22,-95.31,'Supplies',Math.PI),rack(29.24,-95.31,'FlightCases',Math.PI),rack(37.99,-95.31,'Supplies',Math.PI),
 rack(24.25,-82.8,'FlightCases',0),rack(27.47,-82.8,'Supplies',0),rack(40.60,-82.8,'FlightCases',0),
]);
export const M02_QUAI_CRANE=Object.freeze({x:28.2,z:-89,yaw:0});
