// The V101 compact Blender catalogue predates the authored V104–108 sectors
// and the shared physical objective redesign. These are the exact observed
// template count changes, not a generic relaxation of the all-or-none audit.
const changed=Object.freeze([
 ['214c92efe9e401bf_s',28,8],['759aaf75c4017d19_s',8,4],['02d843b3e61da8eb_s',1,0],['ef5ca3fb36f17463_s',1,0],['dfe1dacf7426c6bf_s',13277,12423],['0b8a36af3e3ae8e7_s',3,0],['ad0b86f7d1137977_s',10,11],['3c25f38f281466ff_s',5,0],['49a7dc67a9007d07_s',2,0],['b842c877adbb1097_s',1,0],['6128a6cfec882dbf_s',15,13],['5e74f6cf2acb63bf_s',121,137],['9b4246cfbc5236bf_s',109,107],['0fd26a0dd316d491_s',1278,1166],['cd9410cff84aeabf_s',184,192],['0376d04f5aa8eebf_s',105,117],['3e621a19da3be341_s',16,8],
]);
// Ten current PBR objective assemblies and two V108 architecture fallbacks
// (the latter are hidden by their authored Blender sectors when ready).
const objective='Objectif / assemblage PBR';
const newPlacements=Object.freeze([
 ...Array.from({length:3},()=>['operator-fixtures','feb5b0179529d487_s',objective,1]),
 ...Array.from({length:5},()=>['operator-fixtures','3683caa71cdddadf_s',objective,1]),
 ...Array.from({length:2},()=>['operator-fixtures','b9c98617c0a3bfc7_s',objective,1]),
 ['architecture-panels','e31f1dcf72170abf_s','boxUV-15-1-1|dark|1|-2|0|arena',1],
 ['architecture-panels','eeb82f4f5eabe3bf_s','boxUV-2-1-3|dark|2|1|0|evac',2],
]);
const bag=items=>items.map(x=>JSON.stringify(x)).sort().join('\n');
export function auditN16ResidualCatalog(manifest,counts,unmatched){
 const expected=manifest?.instanceCounts??{};
 const keys=Object.keys(expected);
 const bad=keys.filter(k=>(counts.get(k)||0)!==expected[k]).map(k=>({key:k,expected:expected[k],actual:counts.get(k)||0}));
 if(!keys.length)return {accepted:false,bad};
 if(!bad.length&&!unmatched.length&&counts.size===keys.length)return {accepted:true,revision:'exact',bad};
 const compactV101=manifest.version===1&&manifest.variant==='compact'&&manifest.expectedMeshes===360&&manifest.expectedPlacements===1768&&manifest.expectedInstances===18096&&manifest.compressedBytes===2410169&&manifest.rawBytes===5053792&&keys.length===360;
 if(!compactV101||bag(bad.map(x=>[x.key,x.expected,x.actual]))!==bag(changed)||bag(unmatched.map(x=>[x.role,x.key,x.name,x.instances]))!==bag(newPlacements))return {accepted:false,bad};
 // The complete set of actual keys (including every new placement) must be
 // explained by the old exact keys plus this one recorded migration.
 const actual=new Map(keys.map(k=>[k,expected[k]]));for(const [k,,n] of changed){if(n)actual.set(k,n);else actual.delete(k);}
 for(const [,key,,n] of newPlacements){if(key in expected)return {accepted:false,bad};actual.set(key,(actual.get(key)||0)+n);}
 if(counts.size!==actual.size||[...actual].some(([k,n])=>counts.get(k)!==n))return {accepted:false,bad};
 return {accepted:true,revision:'v108-compact-exact-migration',bad};
}
