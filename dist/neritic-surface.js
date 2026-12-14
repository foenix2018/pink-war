import {IMPACT_GLSL,cascadeImpactNodes} from './m07-impact-water.js?v=1';
// Original Pink Wars surface optics, visually inspired by the Neritic Ocean demo.
// This is a bounded analytic spectrum, not FFT or copied demo source/asset.
export const WATER_WAVES = Object.freeze([
 [.82,.57,.53,.158,.70,1.10],[-.37,.93,1.16,.065,.91,2.38],
 [.31,.95,2.04,.029,1.12,-.42],[.95,-.31,3.75,.012,1.48,1.91],
 [-.80,.60,6.14,.0055,1.83,-2.62],[.64,.77,9.21,.0024,2.22,2.73],
].map(Object.freeze));
// Fetch-limited wind ripples. One wind axis, with individual crests bending
// and breaking into packets; never two full-amplitude intersecting sine grids.
export const RESERVOIR_WAVES = Object.freeze([
 [.90,.435,.47,.105,.69,1.31],[.867,.498,1.18,.070,1.04,-.83],
 [.957,.290,2.52,.022,1.48,2.09],[.777,.629,4.87,.009,1.98,-1.27],
 [.928,.373,7.63,.0042,2.62,.38],
].map(Object.freeze));
export const SURFACE_PRESETS = Object.freeze({
 runoff:Object.freeze({scale:1.75,amplitude:.47,crest:.0,foamBoost:.40}),
 stream:Object.freeze({scale:1.23,amplitude:.89,crest:.20,foamBoost:.74}),
 woodland:Object.freeze({scale:1.66,amplitude:.44,crest:.032,foamBoost:.67}),
 reservoir:Object.freeze({scale:1,amplitude:1.24,crest:.085,foamBoost:.79}),
 lake:Object.freeze({scale:.73,amplitude:1.05,crest:.18,foamBoost:.79}),
 cavern:Object.freeze({scale:1.07,amplitude:.84,crest:.09,foamBoost:.60}),
 cooling:Object.freeze({scale:1.22,amplitude:1.10,crest:.21,foamBoost:.85}),
});
export function surfaceProfile(id,a={}){
 return {...SURFACE_PRESETS[id]??SURFACE_PRESETS.lake,...a};
}
export function sampleWaterField(x,z,t,{flow=1,scale=1,amplitude=1,low=false}={}){
 let h=0,dx=0,dz=0;
 for(const [a,b,k,g,v,p] of WATER_WAVES.slice(0,low?4:6)){
  const q=(x*a+z*b)*k*scale-t*flow*v+p,s=g*amplitude;
  h+=Math.sin(q)*s;const f=Math.cos(q)*k*scale*s;dx+=a*f;dz+=b*f;
 }
 return {h,dx,dz};
}

const VERTEX=`
#include <fog_pars_vertex>
varying vec3 worldWater;
varying vec2 waterUv;
uniform float nt,flow,swell,hasShore;
uniform vec4 shore;
#ifdef NERITIC_IMPACT
${IMPACT_GLSL}
#endif
#ifdef NERITIC_BED
attribute float waterBedDepth;
varying float bedDepth;
#endif
void main(){
 vec4 v=vec4(position,1.0);
 #ifdef USE_INSTANCING
 v=instanceMatrix*v;
 #endif
 vec4 world=modelMatrix*v;
 vec2 xz=world.xz;
 float lip=1.0-hasShore*smoothstep(.70,1.0,length((xz-shore.xy)/max(vec2(.05),shore.zw)));
 float height=swell*lip*(sin(dot(xz,vec2(.433,.302))-nt*flow*.70+1.10)*.065
        +sin(dot(xz,vec2(-.429,1.078))-nt*flow*.91+2.38)*.022);
 #ifdef NERITIC_IMPACT
 height+=cascadeImpact(xz,nt).x;
 #endif
 world.y+=height;
 vec4 mvPosition=viewMatrix*world;
 worldWater=world.xyz;
 waterUv=uv;
 #ifdef NERITIC_BED
 bedDepth=waterBedDepth;
 #endif
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}
`;
const d=n=>Number.isInteger(n)?n+'.0':String(n);
function webGLFragment(low,reservoir,woodland){
 const waves=(reservoir?RESERVOIR_WAVES:WATER_WAVES).slice(0,low?4:6).map(([x,z,k,a,v,p])=>`waveField(vec2(${d(x)},${d(z)}),${d(k)},${d(a)},${d(v)},${d(p)},xz,h,ds);`).join('\n ');
 return `
 #include <common>
 #include <fog_pars_fragment>
 varying vec3 worldWater;
 varying vec2 waterUv;
 uniform float nt,flow,waveScale,amp,crest,opacity,foamBoost,hasShore,hasFoam,smallPuddle,exposure,hasEdgeMask;
 uniform vec3 deep,shoal,skyTint,sunDirection,sunTint;
 uniform vec4 shore,foam;
 ${IMPACT_GLSL}
 #ifdef NERITIC_BED
 varying float bedDepth;
 #endif
 void waveField(vec2 heading,float freq,float gain,float velocity,float phase,vec2 xz,inout float h,inout vec2 ds){
  float kk=freq*waveScale;
  float q=dot(heading,xz)*kk-nt*flow*velocity+phase;
  ${reservoir?`q+=sin(dot(xz,vec2(-.071,.127))+phase-nt*.23)*(1.36+freq*.21)
          +sin(dot(xz,vec2(.047,.079))-phase*1.41+nt*.17)*(1.43+freq*.24);
  gain*=.56+.44*smoothstep(-.67,.67,sin(dot(xz,vec2(-.132,.101))+phase*1.79-nt*.29));`:''}
  float width=length(vec2(dFdx(q),dFdy(q)));
  float band=1.0-smoothstep(.43,1.60,width);
  h+=sin(q)*gain;
  ds+=heading*cos(q)*gain*kk*band;
 }
 float vh(vec2 p){return fract(sin(dot(p,vec2(125.1,311.7)))*43758.5453);}
 float vn(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
  return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y);
 }
 void main(){
  ${woodland?'if(bedDepth<-.085) discard;':''}
  vec2 xz=worldWater.xz; float h=0.0; vec2 ds=vec2(0.0);
  ${waves}
  #ifdef NERITIC_IMPACT
  vec4 surge=cascadeImpact(xz,nt);
  ds+=surge.yz*2.35;
  #endif
  vec3 n=normalize(vec3(-ds.x*amp,1.0,-ds.y*amp));
  vec3 viewDir=normalize(cameraPosition-worldWater);
  float facing=abs(dot(n,viewDir));
  float fresnel=.0205+.95*pow(1.0-clamp(facing,0.0,1.0),5.0);
  vec3 reflected=reflect(-viewDir,n);
  float elevation=clamp(reflected.y*.55+.37,0.0,1.0);
  float cloud=.56+.21*sin(reflected.x*8.6+reflected.z*3.1)+.17*sin(reflected.z*11.4-reflected.x*5.2);
  // The horizon, not the whole sky, makes the broad silver lobe.
  float horizon=exp(-abs(reflected.y+.035)*3.95);
  vec2 skyUv=vec2(reflected.x,reflected.z)*vec2(4.7,3.8)+vec2(elevation*3.1,-elevation*2.7);
  float veil=vn(skyUv*.71+13.3)*.65+vn(skyUv*2.72-3.7)*.35;
  vec3 sky=skyTint*(.55+.67*horizon)*(.66+veil*.49+cloud*.20);
  sky+=mix(vec3(.032,.050,.068),sunTint*.14,exposure)*horizon*.54;
  float bank=hasShore*smoothstep(.39,1.03,length((xz-shore.xy)/max(vec2(.05),shore.zw)));
  ${woodland?'bank=1.0-smoothstep(.04,1.10,bedDepth);':''}
  vec3 water=mix(deep,shoal,bank*.72);
  float caustic=(sin(xz.x*3.32+xz.y*4.68+nt*.86)+sin(xz.x*4.6-xz.y*3.91-nt*1.14))*.25+.50;
  float undulation=.82+.17*sin(xz.x*.58+xz.y*.43-nt*flow*.86)+.09*sin(xz.x*1.11-xz.y*.62+nt*flow*.72);
  water*=${reservoir?`(.88+.24*vn(xz*.033+vec2(nt*.006,-nt*.008)))`:woodland?'(.98+.10*(undulation-.82))':'undulation'};
  water+=shoal*bank*pow(caustic,5.0)*.20*(1.0-fresnel);
  vec3 rgb=mix(water,sky,${reservoir?`fresnel*.69+.10`:woodland?'fresnel*.71':'fresnel*.87'});
  vec3 H=normalize(normalize(sunDirection)+viewDir);
  float vSpec=clamp(dot(n,H),0.0,1.0);
  float spec=pow(vSpec,${low?'39.0':'91.0'});
  float core=pow(vSpec,${low?'73.0':'156.0'});
  float streak=pow(max(0.0,dot(reflected,normalize(sunDirection))),12.0);
  rgb+=sunTint*${reservoir?`(spec*.60+core*.79+streak*.16)*(.31+.69*fresnel)`:`(spec*.30+core*.28+streak*.053)*(.18+.58*fresnel)`}*exposure;
  float curl=1.92*sin(xz.x*.58-xz.y*.41+nt*.49)+1.08*sin(xz.x*.91+xz.y*.65-nt*.53);
  float slosh=${reservoir?`sin(dot(xz,vec2(4.09,2.07))-nt*1.68+curl*1.9+h*6.8)`:`sin(xz.x*3.86+xz.y*5.48+nt*.71+h*3.8+curl)`};
  float band=1.0-smoothstep(.40,1.45,fwidth(slosh));
  float crease=pow(clamp(slosh*.5+.5,0.0,1.0),8.0)*band;
  rgb+=skyTint*crease*${reservoir?`smoothstep(.24,.76,vn(xz*.17+vec2(.07,-.04)*nt))*(.023+.085*fresnel)`:`(.013+.038*fresnel)`}*(1.0-smallPuddle*.58)*(.39+.61*exposure);
  float breaker=smoothstep(.107,.206,h)*(1.0-smoothstep(.13,.41,facing))*crest;
  float w1=sin(xz.x*5.25+xz.y*3.32-nt*1.97+sin(xz.y*2.7+nt)*1.13);
  float w2=sin(xz.x*7.77-xz.y*5.48+nt*1.68);
  vec2 drift=xz*vec2(.91,1.17)+vec2(-nt*.22,nt*.30);
  float tissue=vn(drift+vec2(w1,w2)*.34),grain=vn(drift*2.48+vec2(8.7,1.9));
  float ridge=abs(tissue-.50+w1*.064+w2*.073);
  float lace=(1.0-smoothstep(.014,.092,ridge))*smoothstep(.26,.65,grain+.10*w1);
  lace=max(lace,.20*smoothstep(.61,.85,grain));
  float aeration=hasFoam*(1.0-smoothstep(.16,1.0,length((xz-foam.xy)*vec2(1.0,1.35))/max(.05,foam.z)));
  float froth=clamp((breaker+bank*${reservoir?'.053':'.02'}+aeration*.92)*lace*foamBoost,0.0,.76);
  rgb=mix(rgb,vec3(.62,.85,.82),froth);
  #ifdef NERITIC_IMPACT
  float fold=clamp(surge.w,0.0,1.0);
  rgb+=skyTint*fold*(.103+.27*fresnel+.13*spec);
  #endif
  float a=clamp(opacity+(fresnel-.21)*.11+froth*.12,0.0,1.0);
  ${woodland?'a*=smoothstep(-.085,.10,bedDepth)*(.31+.69*smoothstep(.08,1.20,bedDepth)); a=min(1.,a+fresnel*.17*smoothstep(-.04,.15,bedDepth)+froth*.20);':''}
  if(smallPuddle>.5){
   float edge=1.0-smoothstep(.52,1.02,length((waterUv-.5)*2.0));
   a*=mix(1.0,edge,hasEdgeMask)*(.57+.42*fresnel);
  }
  gl_FragColor=vec4(rgb,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }
 `;
}

export function createNeriticSurface(T,{
 webgpu=false,low=false,clock=null,profile='lake',color=0x143948,shallowColor=0x48918d,skyColor=0x9db8d0,
 opacity=.96,flow=.79,shore=null,foam=null,impact=null,puddle=false,refraction=true,
 light=[-.42,.70,.58],lightColor=0xffead3,side=T.FrontSide,mirror=null,mirrorHeight=null,swell=.64,exposure=1,edgeMask=true,
}={}){
 const mode=surfaceProfile(puddle?'runoff':profile),reservoir=profile==='reservoir'&&!puddle,woodland=profile==='woodland'&&!puddle;
 const native=!!(webgpu&&T.TSL&&T.MeshStandardNodeMaterial);const S=T.TSL;
 clock??=(native?S.uniform(0):{value:0});
 if(!native){
  const k={nt:clock,flow:{value:flow},waveScale:{value:mode.scale},amp:{value:mode.amplitude},crest:{value:mode.crest},opacity:{value:opacity},foamBoost:{value:mode.foamBoost},swell:{value:puddle?0:swell},exposure:{value:exposure},
   hasShore:{value:shore?1:0},shore:{value:new T.Vector4(shore?.x??0,shore?.z??0,shore?.rx??1,shore?.rz??1)},
   impactOrigin:{value:new T.Vector2(impact?.x??0,impact?.z??0)},hasFoam:{value:foam?1:0},foam:{value:new T.Vector4(foam?.x??0,foam?.z??0,foam?.radius??1,0)},smallPuddle:{value:puddle?1:0},hasEdgeMask:{value:edgeMask?1:0},
   deep:{value:new T.Color(color)},shoal:{value:new T.Color(shallowColor)},skyTint:{value:new T.Color(skyColor)},sunDirection:{value:new T.Vector3(...light)},sunTint:{value:new T.Color(lightColor)}};
  const m=new T.ShaderMaterial({uniforms:{fogDensity:{value:.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new T.Color(0xffffff)},...k},defines:{...(woodland?{NERITIC_BED:1}:{}),...(impact?{NERITIC_IMPACT:1}:{})},vertexShader:VERTEX,fragmentShader:webGLFragment(low,reservoir,woodland),fog:true,transparent:opacity<.995||puddle,depthWrite:!puddle,side});
  m.opacity=opacity;
  m.userData.neriticNative=false;m.userData.worldEffect=puddle?'reflective-puddle':'water';
  return {material:m,clock,update:t=>{clock.value=t;},dispose:()=>m.dispose()};
 }
 const {float,vec2,vec3,sin,cos,smoothstep}=S,p=S.positionWorld,xz=p.xz;
 let h=float(0),dX=float(0),dZ=float(0);
 for(const [x,z,k,a,v,ph] of (reservoir?RESERVOIR_WAVES:WATER_WAVES).slice(0,low?4:6)){
  const kk=k*mode.scale;let q=xz.dot(vec2(x,z)).mul(kk).sub(clock.mul(flow*v)).add(ph),gain=float(a);
  if(reservoir){
   q=q.add(sin(xz.dot(vec2(-.071,.127)).add(ph).sub(clock.mul(.23))).mul(1.36+k*.21))
    .add(sin(xz.dot(vec2(.047,.079)).sub(ph*1.41).add(clock.mul(.17))).mul(1.43+k*.24));
   gain=gain.mul(smoothstep(-.67,.67,sin(xz.dot(vec2(-.132,.101)).add(ph*1.79).sub(clock.mul(.29)))).mul(.44).add(.56));
  }
  const band=float(1).sub(smoothstep(.43,1.60,S.fwidth(q))),f=cos(q).mul(gain).mul(kk).mul(band);
  h=h.add(sin(q).mul(gain));dX=dX.add(f.mul(x));dZ=dZ.add(f.mul(z));
 }
 const strike=impact?cascadeImpactNodes(S,xz,clock,impact):null;
 if(strike){dX=dX.add(strike.dx.mul(2.35));dZ=dZ.add(strike.dz.mul(2.35));}
 const n=S.normalize(vec3(dX.mul(-mode.amplitude),1,dZ.mul(-mode.amplitude))),view=S.normalize(S.cameraPosition.sub(p));
 const facing=n.dot(view).abs().clamp(0,1),fres=float(1).sub(facing).pow(5).mul(.95).add(.0205);
 const reflected=S.reflect(view.negate(),n),elevation=reflected.y.mul(.55).add(.37).clamp(0,1);
 const cloud=sin(reflected.x.mul(8.6).add(reflected.z.mul(3.1))).mul(.21).add(sin(reflected.z.mul(11.4).sub(reflected.x.mul(5.2))).mul(.17)).add(.56);
 const horizon=reflected.y.add(.035).abs().mul(-3.95).exp();
 const skyUV=reflected.xz.mul(vec2(4.7,3.8)).add(vec2(elevation.mul(3.1),elevation.mul(-2.7)));
 const veil=S.mx_noise_float(skyUV.mul(.71).add(13.3)).mul(.30).add(S.mx_noise_float(skyUV.mul(2.72).sub(3.7)).mul(.17)).add(.5).clamp(0,1);
 const sky=S.color(skyColor).mul(horizon.mul(.67).add(.55)).mul(veil.mul(.49).add(cloud.mul(.20)).add(.66))
  .add(S.mix(vec3(.032,.050,.068),S.color(lightColor).mul(.14),exposure).mul(horizon.mul(.54)));
 const depthBed=woodland?S.attribute('waterBedDepth','float'):float(1);
 const bank=woodland?float(1).sub(smoothstep(.04,1.10,depthBed)):shore?smoothstep(.39,1.03,xz.sub(vec2(shore.x,shore.z)).div(vec2(shore.rx,shore.rz)).length()):float(0);
 let base=S.mix(S.color(color),S.color(shallowColor),bank.mul(.72));
 const caustic=sin(p.x.mul(3.32).add(p.z.mul(4.68)).add(clock.mul(.86))).add(sin(p.x.mul(4.6).sub(p.z.mul(3.91)).sub(clock.mul(1.14)))).mul(.25).add(.50);
 const waves=sin(p.x.mul(.58).add(p.z.mul(.43)).sub(clock.mul(flow*.86))).mul(.17).add(sin(p.x.mul(1.11).sub(p.z.mul(.62)).add(clock.mul(flow*.72))).mul(.09)).add(.82);
 const wide=reservoir?S.mx_noise_float(xz.mul(.033).add(vec2(.006,-.008).mul(clock))).clamp(-1,1).mul(.12).add(1):woodland?waves.sub(.82).mul(.10).add(.98):waves;
 base=base.mul(wide).add(S.color(shallowColor).mul(bank).mul(caustic.pow(5)).mul(float(1).sub(fres)).mul(.20));
 // The native renderer can sample the opaque scene where this was already enabled.
 if(refraction&&!puddle&&!low){
  const depth=S.viewportDepthTexture(S.screenUV);
  const behind=S.getViewPosition(S.screenUV,depth,S.cameraProjectionMatrixInverse);
  const thickness=S.length(behind.sub(S.positionView)).clamp(0,15);
  const clear=float(1).sub(smoothstep(.09,3.2,thickness));
  const shift=vec2(dX,dZ).mul(.028).mul(clear),ref=S.viewportSharedTexture(S.screenUV.add(shift).clamp(.004,.996));
  base=S.mix(base,ref.rgb.mul(S.color(0x84c3c4)),clear.mul(.44));
 }
 const source=S.normalize(vec3(...light)),H=S.normalize(source.add(view));
 const vSpec=n.dot(H).clamp(0,1),spec=vSpec.pow(low?39:91),streak=reflected.dot(source).max(0).pow(12);
 const glint=S.color(lightColor).mul(spec.mul(reservoir?.60:.30).add(vSpec.pow(low?73:156).mul(reservoir?.79:.28)).add(streak.mul(reservoir?.16:.053))).mul(fres.mul(reservoir?.69:.58).add(reservoir?.31:.18)).mul(exposure);
 const curl=sin(p.x.mul(.58).sub(p.z.mul(.41)).add(clock.mul(.49))).mul(1.92)
  .add(sin(p.x.mul(.91).add(p.z.mul(.65)).sub(clock.mul(.53))).mul(1.08));
 const slosh=reservoir?sin(xz.dot(vec2(4.09,2.07)).sub(clock.mul(1.68)).add(curl.mul(1.9)).add(h.mul(6.8))):
  sin(p.x.mul(3.86).add(p.z.mul(5.48)).add(clock.mul(.71)).add(h.mul(3.8)).add(curl));
 const bands=float(1).sub(smoothstep(.40,1.45,S.fwidth(slosh)));
 const tear=reservoir?smoothstep(.24,.76,S.mx_noise_float(xz.mul(.17).add(vec2(.07,-.04).mul(clock))).mul(.6).add(.5)):float(1);
 const creases=S.color(skyColor).mul(slosh.mul(.5).add(.5).clamp(0,1).pow(8)).mul(bands).mul(tear)
  .mul(fres.mul(reservoir?.085:.038).add(reservoir?.023:.013)).mul((puddle?.42:1)*(.39+.61*exposure));
 const breaker=smoothstep(.107,.206,h).mul(float(1).sub(smoothstep(.13,.41,facing))).mul(mode.crest);
 const w1=sin(p.x.mul(5.25).add(p.z.mul(3.32)).sub(clock.mul(1.97)).add(sin(p.z.mul(2.7).add(clock)).mul(1.13)));
 const w2=sin(p.x.mul(7.77).sub(p.z.mul(5.48)).add(clock.mul(1.68)));
 const drift=xz.mul(vec2(.91,1.17)).add(vec2(clock.mul(-.22),clock.mul(.30)));
 const tissue=S.mx_noise_float(drift.add(vec2(w1,w2).mul(.34))).mul(.68).add(.50);
 const grain=S.mx_noise_float(drift.mul(2.48).add(vec2(8.7,1.9))).mul(.77).add(.50);
 const ridge=tissue.sub(.50).add(w1.mul(.064)).add(w2.mul(.073)).abs();
 const lace=float(1).sub(smoothstep(.014,.092,ridge)).mul(smoothstep(.26,.65,grain.add(w1.mul(.10)))).max(smoothstep(.61,.85,grain).mul(.20));
 const a=foam?float(1).sub(smoothstep(.16,1.0,xz.sub(vec2(foam.x,foam.z)).mul(vec2(1,1.35)).length().div(foam.radius))):float(0);
 const froth=breaker.add(bank.mul(reservoir?.053:.02)).add(a.mul(.92)).mul(lace).mul(mode.foamBoost).clamp(0,.76);
 let reflectedWater=S.mix(base,sky,fres.mul(reservoir?.69:woodland?.71:.87).add(reservoir?.10:0));
 if(mirror&&mirrorHeight){
  const mask=float(1).sub(smoothstep(.04,.18,p.y.sub(mirrorHeight).abs()));
  reflectedWater=S.mix(reflectedWater,mirror.rgb,fres.mul(mask).mul(.61));
 }
 let surface=S.mix(reflectedWater.add(glint).add(creases),vec3(.62,.85,.82),froth);
 if(strike)surface=surface.add(S.color(skyColor).mul(strike.crest).mul(fres.mul(.27).add(spec.mul(.13)).add(.103)));
 const m=new T.MeshBasicNodeMaterial({transparent:opacity<.995||puddle,opacity,depthWrite:!puddle,side});
 m.colorNode=surface;
 if(woodland)m.maskNode=depthBed.greaterThan(-.085);
 if((swell||impact)&&!puddle){
  const pos=S.modelWorldMatrix.mul(S.vec4(S.positionLocal,1)).xyz;
  const xz0=pos.xz;
  const rim=shore?float(1).sub(smoothstep(.70,1.0,xz0.sub(vec2(shore.x,shore.z)).div(vec2(shore.rx,shore.rz)).length())):float(1);
  let height=sin(xz0.dot(vec2(.433,.302)).sub(clock.mul(flow*.70)).add(1.10)).mul(.065)
    .add(sin(xz0.dot(vec2(-.429,1.078)).sub(clock.mul(flow*.91)).add(2.38)).mul(.022)).mul(rim).mul(swell);
  if(impact)height=height.add(cascadeImpactNodes(S,xz0,clock,impact).h);
  m.positionNode=S.positionLocal.add(S.normalLocal.mul(height));
 }
 let alpha=S.materialOpacity.add(fres.sub(.21).mul(.11)).add(froth.mul(.12)).clamp(0,1);
 if(woodland)alpha=alpha.mul(smoothstep(-.085,.10,depthBed)).mul(smoothstep(.08,1.20,depthBed).mul(.69).add(.31))
  .add(fres.mul(.17).mul(smoothstep(-.04,.15,depthBed))).add(froth.mul(.20)).clamp(0,1);
 if(puddle){
  const edge=float(1).sub(smoothstep(.52,1.02,S.uv().sub(.5).mul(2).length()));m.opacityNode=alpha.mul(edgeMask?edge:1).mul(fres.mul(.42).add(.57));
 }else m.opacityNode=alpha;
 m.userData.neriticNative=true;m.userData.worldEffect=puddle?'reflective-puddle':'water';
 return {material:m,clock,update:t=>{clock.value=t;},dispose:()=>m.dispose()};
}
