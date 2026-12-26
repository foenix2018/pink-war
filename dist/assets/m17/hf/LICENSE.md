# Level 17 photo and sound reuse

No additional binary assets. Existing pinned CC0 HF resources:
- M15 worn metal (Rob Tuytel, Poly Haven metal_plate_02): oxidation microdetail for the existing Bronze patiné Résistance shader, not a bronze scan; original bronze tint/roughness/metalness preserved. Source hashes and license: ../../m15/hf/sources.json.
- M11 rough linen (Rico Cilliers / colormass, Poly Haven rough_linen): textile grain for existing red hems. Source hashes/license: ../../m11/hf/sources.json.
- M10 real server fan by thaighaudio, Freesound 349684, identified via HF catalog; CC0 loop for existing mission-gated server racks. Source hashes/license: ../../m10/hf/sources.json.

No new geometry, no resolution reduction, no gameplay/story/photo changes. The compact profile releases unused streamed material/texture cache entries after a completed transition, only once all outstanding zone/texture loads settle and after checking live scene material, shadow, reflection and uniform references.
