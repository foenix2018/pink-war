import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {gradeFreightTerrain} from '../../dist/m06-horizon.js';
import {ridge06} from '../../dist/campaign-massif-sculpt.js';
const source=new URL('../../dist/m06-horizon.js',import.meta.url),s=read(source,'utf8');
const terrain=Function('ridge06','gradeFreightTerrain',s.slice(s.indexOf('const TAU'),s.indexOf('export function createFoundryHorizon')).replace('export const PLAY_HALF','const PLAY_HALF').replace(/export function /g,'function ')
 +'\nconst noise=makeNoise(606);\n'+s.slice(s.indexOf('  function height(x, z)'),s.indexOf('  const rings'))+'\nreturn height')(ridge06,gradeFreightTerrain);
const blocks={};
for(const [i,[start,end]] of [[-198,-99],[-99,0],[0,99],[99,192]].entries()){
 const profile=[];
 for(let x=start;x<=end;x+=3){
  const narrow=Math.sin(x*.183)*.29+Math.sin(x*.072)*.48;
  const toFixed=v=>+v.toFixed(5);
  profile.push([x,...[-1,1].flatMap(sign=>{
    const z=[150+sign*(9.7+narrow),150+sign*(5.2+narrow*.6),150+sign*2.7];
    const y=[terrain(x,z[0])-.50,6.47+Math.sin(x*.19+sign)*.17,7.25];
    return (sign<0?[0,1,2]:[2,1,0]).map(j=>[toFixed(z[j]),toFixed(y[j])]);
  })]);
 }
 blocks['Rail '+i]=profile;
}
write(new URL('m06_horizon_rail.json',import.meta.url),JSON.stringify({railHead:7.562,blocks})+'\n');
