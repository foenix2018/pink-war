// AEGIS visual language for diegetic plaques, not game HUD or active terminals.
export function compactAegisPlateSize(w,h){
 const sw=w>=3?.56:w>=2?.65:w>=1.4?.75:.84;
 const sh=w>=3?.59:w>=2?.65:.76;
 return [+(w*sw).toFixed(3),+Math.max(.15,h*sh).toFixed(3)];
}
export function paintAegisPlate(ctx,W,H,{title,subtitle='',accent='#9cc3cc',code=''}){
 const bg=ctx.createLinearGradient(0,0,0,H);
 bg.addColorStop(0,'#1c292f');bg.addColorStop(1,'#0e171c');
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#435660';ctx.lineWidth=1.6;ctx.strokeRect(2,2,W-4,H-4);
 // The colored marker denotes the facility; the face itself does not glow.
 const left=code?W*.133:W*.071;
 ctx.fillStyle=accent;ctx.fillRect(left-W*.028,H*.22,Math.max(2,W*.005),H*.56);
 if(code){ctx.font='500 '+Math.round(H*.265)+'px ui-monospace, monospace';ctx.textBaseline='middle';ctx.fillText(code,W*.032,H*.5,W*.064);}
 ctx.font='600 '+Math.round(H*.39)+'px system-ui, sans-serif';ctx.textBaseline='middle';
 ctx.fillStyle='#e2e8e8';ctx.fillText(title,left,H*.365,W-left-W*.046);
 ctx.font='500 '+Math.round(H*.17)+'px ui-monospace, monospace';ctx.fillStyle=accent;
 ctx.fillText(subtitle,left,H*.738,W-left-W*.046);
 for(const x of [W*.017,W*.983])for(const y of [H*.119,H*.881]){
  ctx.fillStyle='#596c72';ctx.fillRect(x-1,y-1,2.4,2.4);
 }
}
export function aegisPlateFace(T,{title,subtitle,w,h,accent='#9cc3cc',low=false}){
 const c=document.createElement('canvas'),W=c.width=low?320:480,H=c.height=Math.max(50,Math.round(W*h/w));
 paintAegisPlate(c.getContext('2d'),W,H,{title,subtitle,accent});
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
  emissiveIntensity:.31,roughness:.65,metalness:.12});
 const face=new T.Mesh(new T.PlaneGeometry(w,h),mat);face.userData.noWorldShadow=true;return face;
}
