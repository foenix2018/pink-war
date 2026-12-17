// Procedural temperature field for artwork: moving hot veins and cool surface islands.
// Texture data is generated once; the strip travels via UV offset, not canvas writes.
const palette=[
 [19,12,10],[69,17,7],[147,35,8],[221,74,9],[253,128,26],[255,186,61],[255,224,123],[255,244,190]
];
const clamp=(v)=>Math.max(0,Math.min(1,v));
const wrap=(v,m)=>(v%m+m)%m;
const mix=(a,b,t)=>a+(b-a)*t;
const hash=(x,y)=>{let n=Math.imul(x+2819,374761393)^Math.imul(y+475,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
function grain(x,y,nx,ny){
 const xx=x*nx,yy=y*ny,i=Math.floor(xx),j=Math.floor(yy),fx=xx-i,fy=yy-j,a=fx*fx*(3-2*fx),b=fy*fy*(3-2*fy),x0=wrap(i,nx),x1=wrap(i+1,nx),y0=wrap(j,ny),y1=wrap(j+1,ny);
 return mix(mix(hash(x0,y0),hash(x1,y0),a),mix(hash(x0,y1),hash(x1,y1),a),b);
}
export function paintMolten(c,w,h,kind){
 const data=c.createImageData(w,h),a=data.data, bowl=kind==='bowl';
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=(i+.5)/w,v=(j+.5)/h;
  const edge=bowl?clamp(1-Math.hypot(u-.5,v-.5)*2):Math.min(u,1-u)*2;
  const wx=u+.043*(grain(u,v,6,4)-.5),wy=v+.11*(grain(u,v,3,7)-.5);
  const a1=grain(wx,wy,bowl?19:17,bowl?19:5),a2=grain(wx,wy,bowl?47:48,bowl?42:15);
  const vein=Math.pow(clamp(1-Math.abs(a1-.49)*9.2),3.7);
  const shell=clamp((edge-.022+a2*.085)/.26);
  const patch=clamp((a1*.58+a2*.43-.47)*2.1);
  const molten=clamp((.59+.20*a2+.19*vein-.28*patch)*shell + .12*vein*(1-shell));
  const streak=grain(wx,wy,bowl?67:82,bowl?67:37);
  const idx=Math.min(6.999,clamp(molten+(streak-.5)*.043)*7),p=Math.floor(idx),f=idx-p;
  const k=(j*w+i)*4;
  for(let ch=0;ch<3;ch++)a[k+ch]=Math.round(mix(palette[p][ch],palette[p+1][ch],f));
  a[k+3]=255;
 }
 c.putImageData(data,0,0);
}
