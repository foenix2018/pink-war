export const WEST_CURTAIN=Object.freeze([
 {id:'nord',a:[15.85,-106.20],b:[53.07,-106.20],h:5.25},
 {id:'ouest',a:[15.85,-106.20],b:[15.85,-76.20],h:5.08},
 {id:'est arrière',a:[53.07,-106.20],b:[53.07,-89.16],h:4.48},
 {id:'est avant',a:[53.07,-85.45],b:[53.07,-76.20],h:4.48},
 {id:'retour vitrine',a:[15.85,-76.20],b:[20.92,-76.20],h:4.48},
 {id:'retour sas',a:[35.13,-76.20],b:[53.07,-76.20],h:4.48}
].map(Object.freeze));
export const WEST_TOWERS=Object.freeze([
 {id:'nord-ouest',x:16.05,z:-105.86,h:9.75,yaw:0},
 {id:'nord',x:34.29,z:-106.30,h:9.19,yaw:0},
 {id:'nord-est',x:52.98,z:-106.06,h:10.18,yaw:-Math.PI/2},
 {id:'ouest',x:15.10,z:-79.93,h:8.58,yaw:Math.PI/2}
].map(Object.freeze));
export const HORIZON_GROUNDS=Object.freeze({
 west:Object.freeze({x:44.5,z:-129.5,w:87,d:53,y:.018}),
 bridge:Object.freeze({x:109.8,z:-87,w:39.6,d:75,y:.012})
});

// Plinth bounds used by movement and encounter cover. The gate gap isn't an obstacle.
export const WEST_CURTAIN_FOOTPRINTS=Object.freeze(WEST_CURTAIN.map(({a,b})=>Object.freeze([
 (a[0]+b[0])*.5,(a[1]+b[1])*.5,
 Math.abs(a[0]-b[0])*.5+(a[0]===b[0]?.54:.06),
 Math.abs(a[1]-b[1])*.5+(a[1]===b[1]?.54:.06)
])));
