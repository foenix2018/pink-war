import {shadowOverlay} from './shadow-reach-policy.js';
// Keep floor grime separate from the contact shadow so only the shadow fades.
// These are baked hints, not a second render or a claim of raytraced reflections.
export function makeAnnexFloorWear(T){
 const xMin=21.86,zMin=-63.68,w=12.28,d=10.72;
 const canvas=document.createElement('canvas');canvas.width=448;canvas.height=392;
 const shadeCanvas=document.createElement('canvas');shadeCanvas.width=canvas.width;shadeCanvas.height=canvas.height;
 let c=shadeCanvas.getContext('2d');const u=x=>(x-xMin)*canvas.width/w,v=z=>(z-zMin)*canvas.height/d;
 let seed=3391;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function stain(x,z,rx,rz,rgb,alpha){
   c.save();c.translate(u(x),v(z));c.scale(rx*canvas.width/w,rz*canvas.height/d);
   const p=c.createRadialGradient(0,0,.03,0,0,1);
   p.addColorStop(0,'rgba('+rgb+','+alpha+')');p.addColorStop(.47,'rgba('+rgb+','+(alpha*.62)+')');p.addColorStop(1,'rgba('+rgb+',0)');
   c.fillStyle=p;c.fillRect(-1,-1,2,2);c.restore();
 }
 for(const [x,z,rx,rz] of [[24.32,-55.38,1.67,.67],[24.12,-56.53,1.76,.39],[32.22,-56.77,.67,1.18],[32.28,-60,.67,1.18],[24.1,-61.17,.67,1.18],[30.82,-56.52,.46,.5],[30.75,-59.82,.46,.49],[25.41,-61.30,.46,.49]]){
   stain(x,z,rx,rz,'6,7,9',.74);
 }
 c=canvas.getContext('2d');
 for(let i=0;i<94;i++){
   const x=xMin+rng()*w,z=zMin+rng()*d,perimeter=x<xMin+2||x>xMin+w-2||z<zMin+1.15;
   stain(x,z,.075+rng()*.52,.06+rng()*.36,perimeter?'55,41,20':'20,24,28',perimeter?.38:.23);
 }
 for(const [x,z,rgb] of [[28.4,-56.8,'163,179,187'],[30.4,-57.35,'181,173,179'],[24.97,-55.75,'189,56,110'],[28.28,-60.0,'126,143,169'],[25.08,-60.03,'163,46,99']]){
   for(let j=0;j<68;j++){
     const a=j/68;
     stain(x+(rng()-.5)*(.19+a*.68),z+a*2.35,.04+rng()*.21,.031+rng()*.085,rgb,(1-a)*(.075+rng()*.18));
   }
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),mat);
 const shadeTex=new T.CanvasTexture(shadeCanvas);shadeTex.colorSpace=T.SRGBColorSpace;
 const contact=new T.Mesh(mesh.geometry,shadowOverlay(new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3})));
 contact.name='Annexe 05 / ombres de contact';contact.position.z=.002;contact.renderOrder=2;mesh.add(contact);
 mesh.name='Annexe 05 / traces de sol';mesh.rotation.x=-Math.PI*.5;mesh.position.set(xMin+w*.5,.031,zMin+d*.5);
 return mesh;
}

export function finishAnnexMaterials(T,building){
 const n=192;
 function texture(pixel){
   const b=document.createElement('canvas');b.width=b.height=n;const c=b.getContext('2d');
   const i=c.createImageData(n,n);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const [r,g,q]=pixel(x,y),j=4*(y*n+x);i.data[j]=r;i.data[j+1]=g;i.data[j+2]=q;i.data[j+3]=255;
   }
   c.putImageData(i,0,0);
   const tex=new T.CanvasTexture(b);tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=2;return tex;
 }
 let seed=298;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const linoleum=texture((x,y)=>annexLinoleumPixel(x,y,n));
 const linen=texture((x,y)=>annexLinenPixel(x,y,n));
 const enamel=texture((x,y)=>{
   const w=Math.sin(x*.032+y*.041)*Math.sin(y*.066-x*.029);
   const t=183+18*w+30*(rand()-.5)-(x%43<2&&y%38<6?48:0);
   return [t,t-5,t-10];
 });
 const seen=new Set();
 building.traverse(o=>{
   if(!o.isMesh||!o.material||seen.has(o.material))return;const m=o.material;seen.add(m);
   if(m.name.startsWith('Sol PVC')){m.color.setHex(0x97a4a8);m.map=linoleum;m.roughness=.57;}
   else if(m.name.startsWith('Toile de soin'))m.map=linen;
   else if(m.name.startsWith('Céramique médicale')||m.name.startsWith('Émail médical'))m.map=enamel;
   else return;
   m.needsUpdate=true;
 });
}

// A rolled resilient floor, not a grid of square tiles. Use matching edges
// and one longitudinal joint at the material's 2.4m coverage period.
export function annexLinoleumPixel(x,y,n=192){
 const wrap=i=>(i%n+n)%n,x0=wrap(x),y0=wrap(y);
 const noise=(a,b)=>{let v=Math.imul(a+6389,2246822519)^Math.imul(b+4799,3266489917);v=Math.imul(v^(v>>>13),668265263);return ((v^(v>>>16))>>>0)/4294967295-.50;};
 const u=x0/n*Math.PI*2,v=y0/n*Math.PI*2;
 const seam=Math.min(x0,n-x0);
 const shade=118+4.5*Math.sin(5*u+3*v)+3.3*Math.cos(8*v-7*u)+2.4*Math.cos(11*u+16*v)+noise(x0,y0)*10-(seam===0?8:seam===1?3:0);
 return [shade,shade+7,shade+10];
}


// Long directional threads and low-contrast tone variations. The textile
// forms are supplied by the mesh; the map must not draw a second checkerboard.
export function annexLinenPixel(x,y,n=192){
 const wrap=i=>(i%n+n)%n,u=wrap(x)*Math.PI*2/n,v=wrap(y)*Math.PI*2/n;
 const fiber=2.3*Math.sin(53*u+1.4*Math.cos(2*v)+.31*Math.sin(3*u+5*v))+1.1*Math.cos(71*u+5*v);
 const depth=200+2.8*Math.sin(3*u+2*v)+2.5*Math.cos(7*v-5*u)+1.4*Math.sin(21*u+15*v);
 const tone=depth+fiber;
 return [tone,tone-2,tone-4];
}
