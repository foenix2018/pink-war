// Inspection only, for browsers that cannot create a WebGPU or WebGL 2 context.
// The same rigid bone matrices, triangles and wear maps as the in-game actor.
import {Matrix4,Vector3,Color} from './vendor/three.webgpu.min.js';
export function rempartCanvasPreview(actor,flash){
 const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d');
 const parts=actor.children[0].children.filter(o=>o.isSkinnedMesh),rig=actor.userData.skeleton;
 const matrices=rig.bones.map(()=>new Matrix4()),point=new Vector3(),color=new Color();
 let w,h,frame,zBuffer,ratio=1;
 function setSize(width,height){
  const scale=Math.min(ratio,Math.sqrt(1100000/(width*height)));
  domElement.width=w=Math.max(1,Math.round(width*scale));
  domElement.height=h=Math.max(1,Math.round(height*scale));
  frame=ctx.createImageData(w,h);zBuffer=new Float32Array(w*h);
 }
 function render(scene,camera){
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  for(let i=0;i<matrices.length;i++)matrices[i].multiplyMatrices(rig.bones[i].matrixWorld,rig.boneInverses[i]).premultiply(actor.children[0].matrixWorld).premultiply(camera.matrixWorldInverse);
  const pixels=frame.data,f=h*.5*camera.projectionMatrix.elements[5];
  pixels.fill(0);zBuffer.fill(0);
  for(const part of parts){
   const {position,uv,skinIndex}=part.geometry.attributes,p=position.array,t=uv.array;
   const mat=part.material,tex=mat.map?.image,lit=mat.isMeshBasicMaterial;
   color.copy(mat.color).convertLinearToSRGB();
   for(let j=0;j<position.count;j+=3){
    const m=matrices[skinIndex.getX(j)].elements,k=j*3;
    const ax=m[0]*p[k]+m[4]*p[k+1]+m[8]*p[k+2]+m[12],ay=m[1]*p[k]+m[5]*p[k+1]+m[9]*p[k+2]+m[13],az=m[2]*p[k]+m[6]*p[k+1]+m[10]*p[k+2]+m[14];
    const bx=m[0]*p[k+3]+m[4]*p[k+4]+m[8]*p[k+5]+m[12],by=m[1]*p[k+3]+m[5]*p[k+4]+m[9]*p[k+5]+m[13],bz=m[2]*p[k+3]+m[6]*p[k+4]+m[10]*p[k+5]+m[14];
    const cx=m[0]*p[k+6]+m[4]*p[k+7]+m[8]*p[k+8]+m[12],cy=m[1]*p[k+6]+m[5]*p[k+7]+m[9]*p[k+8]+m[13],cz=m[2]*p[k+6]+m[6]*p[k+7]+m[10]*p[k+8]+m[14];
    if(Math.max(az,bz,cz)>-.05)continue;
    const a=-1/az,b=-1/bz,c=-1/cz;
    const x0=w/2+ax*a*f,y0=h/2-ay*a*f,x1=w/2+bx*b*f,y1=h/2-by*b*f,x2=w/2+cx*c*f,y2=h/2-cy*c*f;
    const area=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);
    if(area>=-.001)continue;
    const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),right=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)));
    const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),bottom=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)));
    if(right<left||bottom<top)continue;
    const nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    const sun=lit?1:.49+Math.max(0,(-.43*nx+.78*ny+.46*nz)*inv)*.93+.26*Math.max(0,(nx+.5*ny)*inv);
    const rim=lit?0:Math.pow(1-Math.abs(nz*inv),3)*.65,shine=lit?0:Math.pow(Math.max(0,(-.26*nx+.43*ny+.86*nz)*inv),18)*85;
    const r=color.r*255*sun+rim*180+shine,g=color.g*255*sun+rim*44+shine,blue=color.b*255*sun+rim*75+shine;
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
     const u=((x-x0)*(y2-y0)-(y-y0)*(x2-x0))/area,v=((y-y0)*(x1-x0)-(x-x0)*(y1-y0))/area;
     if(u<0||v<0||u+v>1)continue;
     const idx=y*w+x,z=(1-u-v)*a+u*b+v*c;
     if(z<=zBuffer[idx])continue;
     let alpha=1;
     let value=1,green=1,indigo=1;
     if(tex?.data){
      const ti=j*2,U=t[ti]*(1-u-v)+t[ti+2]*u+t[ti+4]*v,V=t[ti+1]*(1-u-v)+t[ti+3]*u+t[ti+5]*v;
      const source=4*(Math.floor((mat.map.flipY?1-(V-Math.floor(V)):V-Math.floor(V))*tex.height)%tex.height*tex.width+Math.floor((U-Math.floor(U))*tex.width));
      alpha=tex.data[source+3]/255;
      if(mat.transparent&&alpha<.3)continue;
      value=.16+.96*tex.data[source]/255;
      green=lit?tex.data[source+1]/255:value;
      indigo=lit?tex.data[source+2]/255:value;
     }
     zBuffer[idx]=z;const i=idx*4;pixels[i]=r*value;pixels[i+1]=g*green;pixels[i+2]=blue*indigo;pixels[i+3]=255;
    }
   }
  }
  ctx.putImageData(frame,0,0);
  for(const ray of scene.userData.previewTracers||[]){if(!ray.mesh.visible)continue;
   const tip=ray.mesh.position.clone().addScaledVector(ray.direction,.17).project(camera),tail=ray.mesh.position.clone().addScaledVector(ray.direction,-.17).project(camera);
   if(tip.z>1||tail.z>1||tip.z<-1||tail.z<-1)continue;
   ctx.beginPath();ctx.moveTo((tail.x+1)*w/2,(1-tail.y)*h/2);ctx.lineTo((tip.x+1)*w/2,(1-tip.y)*h/2);ctx.strokeStyle='#ff402d';ctx.lineWidth=Math.max(2,h*.004);ctx.stroke();
  }
  if(flash.intensity>0){
   flash.getWorldPosition(point).project(camera);
   const x=(point.x+1)*w/2,y=(1-point.y)*h/2,r=h*.056;
   const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'#fff');glow.addColorStop(.18,'#ff1757');glow.addColorStop(1,'#ff002000');
   ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
 }
 return {domElement,setSize,setPixelRatio:n=>ratio=n,render};
}

