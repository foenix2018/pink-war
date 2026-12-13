import {ESCAPE_X as X,ESCAPE_Y as Y,ESCAPE_WALL as W,ESCAPE_RIBS,ESCAPE_LAMPS} from './m16-escape-tunnel-plan.js?v=m16-escape-1';
import {pavementTone,pavementGrain} from './aegis-pavement.js?v=vent-1';

const cap=(x)=>Math.min(1,Math.max(0,x));
const smooth=(a,b,x)=>{const u=cap((x-a)/(b-a));return u*u*(3-2*u);};

export function tunnelFixture(i){
 const z=ESCAPE_LAMPS[i],mouth=i<2,exit=smooth(27,41,z);
 const turns=i===3||i===7||i===11;
 return {z,x:X+(i%3===0?.31:-.08),color:mouth?0xbdd9f2:exit>.66?0xbedaf1:turns?0xffbf89:0xffd5a5,
  strength:mouth?65:exit>.66?62:turns?112:91,lens:mouth||exit>.66?'blue':'warm'};
}
export function localTunnelLight(slot,z){
 let i0=slot,dist=Infinity;
 for(let i=slot;i<ESCAPE_LAMPS.length;i+=2){
  const n=Math.abs(ESCAPE_LAMPS[i]-z);
  if(n<dist){dist=n;i0=i;}
 }
 const light=tunnelFixture(i0),side=z<light.z?-2:2,other=ESCAPE_LAMPS[i0+side];
 const radius=other===undefined?7.2:Math.abs(light.z-other)*.5;
 const fade=1-smooth(radius*.67,radius,dist);
 return {...light,i:i0,weight:fade};
}

// Lighting built into the mineral surface: narrow occlusion at rib seats,
// pockets between fixtures and a gentle cyan cast approaching daylight.
export function tunnelCofferingTone(z,angle){
 let ribs=Infinity,lamps=Infinity;
 for(const p of ESCAPE_RIBS)ribs=Math.min(ribs,Math.abs(z-p));
 for(const p of ESCAPE_LAMPS)lamps=Math.min(lamps,Math.abs(z-p));
 const daylight=smooth(27,41,z),crown=Math.sin(angle);
 const damp=.94+.043*Math.sin(z*.41+angle*4.3)+.025*Math.cos(z*.87-angle*5.7);
 const contact=.56+.44*smooth(.10,.86,ribs);
 const bounce=(.71+.28*(1-smooth(.2,2.4,lamps)))*(.80+crown*.20);
 const shade=(.56+.44*daylight)*damp*bounce*contact;
 return [shade*(1.07-.112*daylight),shade*(.973+.028*daylight),shade*(.89+.206*daylight)];
}

// Seamless microtexture only; large-scale colour and shadows exist in world
// metres so they never repeat at texture or coffer intervals.
export function concreteTunnelTexture(T,{compact=false}={}){
 const w=compact?128:256,h=compact?192:384,rgba=new Uint8Array(w*h*4);
 const fract=x=>x-Math.floor(x);
 const noise=(x,y,n,m,seed)=>{
  const X=x*n,Y=y*m,i=Math.floor(X),j=Math.floor(Y),u=smooth(0,1,X-i),v=smooth(0,1,Y-j);
  const a=(i,j)=>fract(Math.sin((((i%n)+n)%n)*127.1+(((j%m)+m)%m)*311.7+seed*79.3)*43758.545);
  return (a(i,j)*(1-u)+a(i+1,j)*u)*(1-v)+(a(i,j+1)*(1-u)+a(i+1,j+1)*u)*v;
 };
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/w,v=j/h,p=4*(j*w+i),pore=fract(Math.sin((127.1*i+76.928*j)*55.31)*71783.8822);
  const slurry=noise(u,v,9,13,12),cast=noise(u+.08*slurry,v,27,6,6),aggregate=noise(u,v,38,64,5);
  const tone=164+24*slurry+28*cast+17*aggregate+(pore-.5)*12-(pore<.034?38:0);
  rgba[p]=tone;rgba[p+1]=tone*.977;rgba[p+2]=tone*.929;rgba[p+3]=255;
 }
 const t=new T.DataTexture(rgba,w,h);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=compact?2:4;t.needsUpdate=true;
 return t;
}

export function paintTunnelDeck(T,{mesh,keep,compact=false}){
 const verts=[],tri=[],uv=[],rgba=[],across=[-4.77,-4.58,-3.35,-1.7,-.23,1.58,2.81,3.54,4.14,4.62,4.77],n=compact?49:66;
 for(let i=0;i<=n;i++)for(const [j,lane] of across.entries()){
  const z=-39.95+80.14*i/n,x=X+lane;
  const light=(.69+.19*smooth(25,41,z))*(pavementTone(x,z));
  const ash=.028*Math.sin(z*.74-x*.19)+.047*Math.sin(z*.283+lane*.78);
  const damp=(1-smooth(.18,1.85,Math.abs(lane-3.66+.23*Math.sin(z*.29))))*.23;
  const edge=smooth(0,1.52,z+39.95)*(1-smooth(36.8,40.19,z))*(j===0||j===across.length-1?0:1);
  verts.push(x,Y+.078,z);uv.push((x+z*.18)*.57,(-z+x*.14)*.57);
  rgba.push(light+ash-damp,light+ash*.88-damp*.96,light*1.04+ash*.74-damp*.87,edge);
  if(i&&j){
   const b=i*across.length+j,a=b-across.length;tri.push(a-1,b-1,a,a,b-1,b);
  }
 }
 const g=keep(new T.BufferGeometry());
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));g.setIndex(tri);g.computeVertexNormals();
 const grain=keep(pavementGrain(T,{compact}));
 const m=keep(new T.MeshStandardMaterial({color:0x7d807e,map:grain,bumpMap:grain,bumpScale:.036,roughness:.89,metalness:.023,vertexColors:true,
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 const o=mesh(g,m,0,0,0);o.receiveShadow=true;o.renderOrder=1;o.userData.noWorldShadow=true;o.name='N16 / béton taloché de la voie de secours';
 return o;
}
