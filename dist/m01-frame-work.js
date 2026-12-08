// The previous N01 loop traced the level even with both hands off the controls.
// Preserve a charged shot on release; allow an idle update to clear trigger state.
export function stepM01Trigger(game,firing,dt,resolveAim){
 const aim=firing||game.charge>0?resolveAim():null;
 game.trigger(firing,dt,aim?.origin??null,aim?.direction??null);
}
export function m01CanvasProfile(profile,quality){
 // Match a compact game canvas on Retina Mac, not the native desktop area.
 // The HUD remains in DOM pixels; High is the explicit visual-quality override.
 const caps={performance:280000,low:320000,auto:360000,balanced:450000};
 return profile.economy&&caps[quality]?{...profile,maxPixels:Math.min(profile.maxPixels,caps[quality])}:profile;
}

// Distance in the ground plane keeps an upper-level camera from blanking useful props.
export function m01DetailInRange(eye,x,z,range){
 return !eye||(eye.x-x)**2+(eye.z-z)**2<=range*range;
}
