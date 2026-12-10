import {DRESS_PROPS} from './m13-layout.js';

export const WATCH_POSTS=Object.freeze(DRESS_PROPS.filter(o=>o.material==='watch'&&/^v4-(security|access)-/.test(o.id)).map((o,i)=>Object.freeze({
 ...o,heading:[-.18,.16,.12,-.20][i],shelterHeight:o.h-.94
})));
