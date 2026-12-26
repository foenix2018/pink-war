// Three photographed Poly Haven materials imported from a Hugging Face dataset.
// Scope strictly the N1 baked Blender decor: the shared M18 and all other
// rooms keep the earlier surfaces. Tile width in real metres, not arbitrary.
export const M01_HF_MATERIALS=Object.freeze({
 asphalte:Object.freeze({asset:'asphalt_02',metres:3}),
 coffrage:Object.freeze({asset:'concrete',metres:4}),
 sol:Object.freeze({asset:'brushed_concrete',metres:2.5}),
});
export function m01PhotoOverride(dossier,role){
 return dossier==='m01'&&Object.hasOwn(M01_HF_MATERIALS,role)?M01_HF_MATERIALS[role]:null;
}
