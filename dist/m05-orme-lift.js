// Service lift. Hardware follows the existing cabin shell and aperture;
// nothing in this pass creates or alters an interaction or collider.
export function finishOrmeLift(r, M, { floorRect, ceilRect, piece }, low = false) {
  const { x1, x2, z1, z2, ceiling } = r;
  const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  const A = M.plate, B = M.steel, D = M.dark;
  floorRect(M.floorJoint, x1, x2, z1, z2, 0);
  let decking = 0, cassettes = 0, ribs = 0;
  // 1. Three longitudinal rows of real deck plates with staggered cross joints.
  const col = [x1, x1 + 1.17, x1 + 3.48, x2];
  for (let k = 0; k < col.length - 1; k++) {
    const seams = [z1, z1 + 1.68 + k * .35, z1 + 4.25 + k * .28, z1 + 6.37 + k * .14, z2];
    for (let j = 0; j < seams.length - 1; j++) {
      floorRect(k ? A : B, col[k] + .013, col[k + 1] - .013, seams[j] + .012, seams[j + 1] - .012, .009);
      decking++;
    }
  }
  // 2. Flush transom and traction inserts across the actual sliding door.
  for (const [x, w] of [[x1-.13,.094],[x1,.12],[x1+.128,.094]]) piece(B,x, .010,cz,w,.010,2.96);
  for (const x of [x1-.061,x1+.061])piece(D,x,.020,cz,.015,.006,2.94);
  // 3. Removable utility covers, kept to the cabin sides.
  for (const z of [z1+.53,z2-.53]) {
    piece(D,cx,.010,z,2.4,.011,.46);piece(A,cx,.021,z,2.33,.012,.39);
    for(let i=0;i<(low?8:12);i++) piece(D,cx-1.10+i*(low?.31:.20),.034,z,.061,.007,.26);
    for(const x of [cx-1.08,cx+1.08]) piece(B,x,.034,z+.15,.036,.012,.036);
  }
  // 4–5. Lower rub rails and stamped metal lining. Only inside the room.
  for (const s of [-1,1]) {
    const z=cz+s*3.79;
    piece(B,cx,.012,z,5.51,.18,.091);
    piece(D,cx,.79,z,5.43,.102,.107);
    piece(B,cx,.994,z-s*.08,5.36,.052,.066);
    for(let j=0;j<4;j++) {
      const x=x1+.82+j*1.43;
      piece(A,x,1.10,z+s*.022,1.37,1.64,.058);
      for(const dx of [-.57,.57])piece(B,x+dx,2.60,z-s*.018,.047,.05,.024);
    }
    for(const x of [x1+.61,cx,x2-.62])piece(B,x,.992,z,.064,.082,.14);
  }
  // 6. Rear reinforcement, cable tray and the mechanical trunk, flush to the wall.
  for (const z of [z1+1.21,z2-1.21]) {
    piece(D,x2-.22,.16,z,.13,2.42,.34);
    piece(B,x2-.30,.20,z,.040,2.36,.252);
    for (const y of [.36,1.07,1.92,2.40])piece(A,x2-.296,y,z,.082,.061,.282);
  }
  piece(D,x2-.22,2.43,cz,.18,.249,5.48);
  for(const z of [cz-1.35,cz+1.35])piece(B,x2-.32,2.458,z,.07,.17,.08);
  // 7. Removable ceiling cassettes built around the original luminaire.
  ceilRect(D,x1,x2,z1,z2,ceiling);
  for (const [a,b] of [[x1+.19,cx-.18],[cx+.18,x2-.19]]) {
    for(let j=0;j<4;j++) {
      const z=z1+.21+j*1.92;
      ceilRect(A,a,b,z,z+1.88,ceiling-.064); cassettes++;
    }
  }
  for(const z of [z1+.18,cz,z2-.18]) {
    // The central brace stops either side of the existing tube instead of
    // running through its lens/housing. End ribs stay continuous.
    if(z===cz)for(const side of [-1,1])piece(B,cx+side*1.50,ceiling-.102,z,2.58,.033,.077);
    else piece(B,cx,ceiling-.102,z,5.58,.033,.077);
    ribs++;
  }
  // 8. Short guides and header stay outside the panel's moving envelope.
  for (const z of [cz-1.61,cz+1.61]){
    piece(D,x1+.244,.036,z,.116,2.63,.19);
    piece(B,x1+.315,.113,z,.060,2.40,.074);
    for(const y of [.28,.96,2.24])piece(A,x1+.352,y,z,.021,.047,.083);
  }
  piece(B,x1+.26,2.67,cz,.118,.135,3.54);
  // 9. Passive, protected inspection assembly, not a second lift control.
  piece(D,x2-.236,.90,cz,.12,.62,.89);
  piece(B,x2-.31,.946,cz,.045,.52,.78);
  for(let i=0;i<5;i++)piece(D,x2-.337,1.066+i*.05,cz,.020,.023,.55);
  // 10. Guarded battery strips using existing pooled-light housing palette.
  for (const z of [cz-2.36,cz+2.36]) {
    piece(D,x2-.23,2.16,z,.098,.15,.41);
    piece(M.amber,x2-.29,2.205,z,.021,.037,.31);
    for(const dz of [-.165,.165])piece(B,x2-.311,2.185,z+dz,.032,.078,.031);
  }
  return { features:10, decking, cassettes, ribs };
}
