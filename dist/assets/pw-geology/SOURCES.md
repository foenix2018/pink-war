# Natural rock details (CC0)

All three inputs are official Poly Haven 1K JPEG diffuse and displacement maps, downloaded from
`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/<id>/<id>_<channel>_1k.jpg`
with `channel=diff` and `channel=disp`.

- `beds-packed.webp`: [Rock Face](https://polyhaven.com/a/rock_face), Dario Barresi and Greg Zaal.
- `fault-packed.webp`: [Rock Face 03](https://polyhaven.com/a/rock_face_03), Dario Barresi and Rico Cilliers.
- `shale-packed.webp`: [Cliff Side](https://polyhaven.com/a/cliff_side), Dario Barresi, James Ray Cock and Jenelle van Heerden.

Sources are [CC0](https://polyhaven.com/license). Packed as linear RGB detail and alpha microheight by
`tools/build-geological-atlases.py`. Not painted onto meshes or used as heightfields; geometry provides all physical relief.
