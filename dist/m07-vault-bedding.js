// Relief carried by the chamber shell, not extra loose slabs.
// Coordinates are metres relative to the vault axis and existing floor.
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const ramp=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
export function vaultRockProfile(x,h,z,noise){
 const ang=Math.atan2(z,x);
 const r=Math.hypot(x,z);
 const shoulder=ramp(.22,1.52,h)*ramp(1.7,3.8,r);
 const crown=ramp(2.42,3.15,h);
 // Preserve the seating plane, equipment alcove footing and near-floor aisle.
 // Three layers split unevenly along strike instead of forming isolated cuboids.
 const drift=.115*Math.sin(x*.55+z*.91)+.124*Math.sin(2*ang+.7)+.043*z;
 const offset=h+drift;
 const profile=(center,width)=>Math.exp(-((offset-center)**2)/(width*width));
 const lower=profile(1.06,.22)*(.46+.40*Math.sin(1.7*ang+.3)**2);
 const mid=profile(2.12,.32)*(.35+.56*Math.sin(2.47*ang+.68)**2);
 const upper=profile(3.21,.43)*(.52+.28*Math.sin(3*ang+z*.32)**2);
 const tooth=(.48+.52*Math.sin(ang*7+h*1.65+z*.22)**2)*(.61+.39*noise);
 const fold=.082*Math.sin(z*1.32-x*.83+h*2.08)*shoulder;
 const heading=1-.43*ramp(2.0,3.05,Math.abs(ang))*ramp(.3,1.1,z+.8);
 const wall=clamp(heading*shoulder*(.19*lower+.47*mid+.32*upper)*tooth+fold,-.070,.46);
 const down=clamp(crown*(.15+.77*upper)*(.11+.38*Math.sin(ang*5-z*.48+x*.28)**2),0,.38);
 const seam=Math.max(profile(.83,.106),.8*profile(1.84,.12),.55*profile(2.85,.13))*shoulder;
 const seepage=ramp(.31,.77,.50+.32*Math.sin(x*1.7+z*.77)+.12*Math.sin(z*3.1+x*1.22))*ramp(.7,1.45,h);
 // Aperture-free profile: existing shell vertices are merely displaced.
 return {wall,down,seam,seepage};
}
export function vaultTint(base,profile){
 const damp=.055*profile.seepage;
 const f=1-.24*profile.seam-damp;
 return {r:base.r*f,g:base.g*(f+.026*profile.seepage),b:base.b*(f+.045*profile.seepage)};
}
