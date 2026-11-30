import {rampCollision} from './world-collision.js';

const PROFILES = {
  saw: [[-1,0],[-.70,.62],[-.64,.08],[-.34,.68],[-.28,.08],[.02,.68],[.08,.08],[.38,.68],[.44,.08],[.74,.68],[.80,.08],[1,0]],
  vault: [[-1,0],[-.92,.38],[-.72,.70],[-.44,.90],[0,1],[.44,.90],[.72,.70],[.92,.38],[1,0]],
  bunker: [[-1,0],[-.76,.55],[-.55,.70],[.55,.70],[.76,.55],[1,0]],
  gable: [[-1,0],[0,1],[1,0]],
  facet: [[-1,0],[-.83,.38],[-.5,.78],[0,1],[.5,.78],[.83,.38],[1,0]],
  shed: [[-1,0],[-.80,.28],[.68,.68],[1,0]],
};
const STYLES = {
  14: ['facet','bunker','vault'],
  15: ['bunker','gable','shed'],
  16: ['gable','vault','shed'],
  17: ['gable','shed','saw'],
  18: ['vault','saw','bunker'],
  19: ['facet','vault','bunker'],
};
const OPEN_ROOM = {15:'pods',16:'memory'};
const FINALE_STYLES = {2:'saw',3:'vault',5:'gable',7:'vault'};

export const ROOF_THICKNESS = .16;

export function campaignRoofs(chapter, rooms) {
  return rooms.flatMap((room,index) => {
    if (room.id === OPEN_ROOM[chapter]) return [];
    const styles = STYLES[chapter];
    const style = chapter===20 ? FINALE_STYLES[room.id.slice('sector-'.length)]||'bunker' : styles[index % styles.length];
    const halfWidth = room.w / 2 + .23, halfDepth = room.d / 2 + .23;
    const eave = room.height + room.h + .06;
    const rise = Math.min(4.5, Math.max(1.25, room.w * .10));
    const points = PROFILES[style].map(([u,v]) => [room.x + u * halfWidth, eave + v * rise, room.z]);
    const spans = points.slice(1).map((end,i) => ({start:points[i],end,glazed:style==='saw' && i%2===1 && i<points.length-2}));
    return [{id:room.id,x:room.x,z:room.z,style,halfWidth,halfDepth,eave,spans}];
  });
}

export function campaignRoofCollisions(roofs) {
  return roofs.flatMap(({id,halfDepth,spans}) => spans.map(({start,end,glazed}) => ({
    ...rampCollision(start,end,halfDepth,glazed?.06:ROOF_THICKNESS),
    kind:'toiture', surface:glazed?'glass':'metal', roofId:id, groundSurface:true,
  })));
}
