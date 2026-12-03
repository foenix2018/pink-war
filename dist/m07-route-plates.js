const facade=(id,title,sub,x,z,w)=>Object.freeze({
 id,title,sub,x,wallZ:z,z:z+.112,y:3.98,w,h:.70,
 backing:Object.freeze({w:w+.17,h:.82,depth:.083,z:z+.027,y:3.57}),
 approach:Object.freeze([x,z+7]),
});
export const M07_CENTRE_PLATES=Object.freeze([
 facade('centre','CENTRE DE LA CASCADE','VEILLE · ANTENNE MÉDICALE',50,-20,3.8),
 facade('archives','ARCHIVES VEILLE','RECHERCHE · TRANSCENDANCE',75,-8,2.52),
 facade('serveurs','SERVEURS','LOCAL TECHNIQUE',75,-24,2.34),
]);

export const M07_LISIERE=Object.freeze({
 x:-80,z:70,yaw:-Math.PI*.196,width:1.55,height:.68,
 postHalf:.60,front:.102,panelY:1.57,approach:Object.freeze([-85.2,76.8]),
});
export const M07_AEGIS_PLATES=Object.freeze([
 Object.freeze({id:'ouest',x:-92,yX:-92,yZ:82.5,offsetY:1.30,z:82.144,w:2.08,h:.68,span:[-94.5,-89.5],face:1}),
 Object.freeze({id:'est',x:-68.5,yX:-68.5,yZ:82,offsetY:1.51,z:82.169,w:1.88,h:.63,span:[-70,-67],face:1}),
]);
