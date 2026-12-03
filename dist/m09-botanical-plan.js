import {DATA} from './m09-data.js';
export const CULTURE_FITTINGS=Object.freeze(DATA.colliders.filter(o=>o.kind==='culture hydroponique').map(o=>Object.freeze({...o,terrace:o.y===14?'research':'pavilion'})));
export const CULTURE_TUBES=Object.freeze(CULTURE_FITTINGS.filter(o=>o.terrace==='research').flatMap((o,i)=>
 [-1,1].map(side=>Object.freeze({x:o.x+1.23*side,z:o.z-.22,y:o.y,bottom:1.26,
  radius:.47+(.02*(i%2)),height:1.64+.16*(side===1),side,index:i}))));
export const cultureTubeCollisions=()=>CULTURE_TUBES.map(t=>({x:t.x,z:t.z,y:t.y+1.65,hx:t.radius+.075,hz:t.radius+.075,
 shape:'disc',height:t.height-(1.65-t.bottom)+.045,kind:'tube de culture',surface:'metal',navPad:0}));
