// Rectangular cast-iron grate. Width is measured across the bars.
export function drainGrate(box, { x, z, y, width, length, alongZ, metal, recess, low }) {
  const rail = .036;
  const size = (cross, height, along) => alongZ ? [cross, height, along] : [along, height, cross];
  const at = (cross, height, along) => alongZ ? [x + cross, y + height, z + along] : [x + along, y + height, z + cross];
  box(recess, size(width, .009, length), at(0, .0045, 0));
  for (const side of [-1, 1]) {
    box(metal, size(rail, .014, length), at(side * (width - rail) / 2, .009, 0));
    box(metal, size(width - rail * 2, .014, rail), at(0, .009, side * (length - rail) / 2));
  }
  const slots = Math.max(4, Math.round((length - rail * 2) / (low ? .105 : .073)));
  const spacing = (length - 2 * rail) / slots;
  for (let i = 0; i < slots; i++) {
    const u = (i + .5 - slots / 2) * spacing;
    box(metal, size(width - 2 * rail, .012, spacing * .38), at(0, .010, u));
  }
}
