import * as T from new URL('../../../',import.meta.url).pathname+'dist/vendor/three.core.min.js';
import {createShootingRangeArt} from new URL('../../../',import.meta.url).pathname+'dist/shooting-range-art.js';
const s=new T.Scene(),a=createShootingRangeArt(T,s,{low:true});
for(const o of a.obstacles)console.log([o.id||o.kind||'',o.x.toFixed(2),o.z.toFixed(2),'h',(o.hx||0).toFixed(2),(o.hz||0).toFixed(2),'y',(o.y||0).toFixed(2),(o.height||0).toFixed(2),o.surface||'',o.shape||'',o.collisionYaw?.toFixed?.(2)||''].join(' '));
