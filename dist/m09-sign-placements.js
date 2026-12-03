export const GARDEN_GATE_PYLON=Object.freeze({
 offsetX:5.87,front:4.99,panelFront:.251,w:1.56,between:[1.37,1.965],
});
export function gardenGatePlates(door,access){
 const p=GARDEN_GATE_PYLON;
 return [
  {title:'SAS BIOTECH',subtitle:'JARDINS SUSPENDUS',side:-1},
  {title:'BADGE REQUIS',subtitle:'ACCÈS CONTRÔLÉ',side:1},
 ].map(a=>Object.freeze({...a,w:1.26,h:.39,x:door.x+a.side*p.offsetX,y:door.y+1.655,
   z:access.z+p.front+p.panelFront+.034,yaw:0}));
}
export const GARDEN_CONTROL_INSET=Object.freeze({
 face:4.985,centerY:6.16,bayWidth:3.4,bayHeight:8,bayY:8,
 clearWidth:2.31,clearHeight:2.48,frameWidth:2.51,frameHeight:2.66,
});
