// Light rig only for the refuge's exposed metals. Pigmented finishes, fabrics,
// light fixtures and concrete keep their original response. One shared map,
// generated locally, supplies believable highlights without extra shadow lights.
export function finishRefugeMetal(T,materials,{low=false}={}){
 const width=low?128:256,height=width/2,rgba=new Uint8Array(width*height*4);
 const lobes=[[.18,.27,.12,.146,.72,1.0,1.03,1.10],[.67,.31,.095,.154,.83,1.13,1.01,.85],[.46,.63,.22,.21,.23,.96,.96,.99]];
 for(let iy=0;iy<height;iy++)for(let ix=0;ix<width;ix++){
  const u=(ix+.5)/width,v=(iy+.5)/height;
  const horizon=Math.exp(-((v-.59)**2)/.049),bands=[.10+.16*horizon,.108+.175*horizon,.13+.194*horizon];
  for(const [x,y,wx,hy,a,r,g,b] of lobes){
   const dx=Math.abs(u-x),d=Math.min(dx,1-dx);
   const k=a*Math.exp(-((d/wx)**4+((v-y)/hy)**4)*2);
   bands[0]+=k*r;bands[1]+=k*g;bands[2]+=k*b;
  }
  rgba.set([...bands.map(c=>Math.round(Math.min(1,c)*255)),255],(iy*width+ix)*4);
 }
 const map=new T.DataTexture(rgba,width,height);map.mapping=T.EquirectangularReflectionMapping;
 map.colorSpace=T.LinearSRGBColorSpace;map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
 const targets=[];
 for(const [key,roughness,metalness,intensity] of [['Métal brossé',.30,.77,1.42],['Acier patiné',.39,.65,1.24]]){
  const m=materials.get(key);if(!m)continue;
  m.envMap=map;m.roughness=roughness;m.metalness=metalness;m.envMapIntensity=intensity;
  if(m.roughnessMap)m.roughness=Math.min(roughness+.04,.43);
  m.needsUpdate=true;targets.push(key);
 }
 return {map,targets,dispose:()=>map.dispose()};
}
