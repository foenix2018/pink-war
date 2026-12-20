const WIDTH=128,HEIGHT=64;
const GLYPHS={
 'A':['010','101','111','101','101'],'C':['111','100','100','100','111'],'D':['110','101','101','101','110'],
 'E':['111','100','110','100','111'],'É':['010','111','100','110','111'],'F':['111','100','110','100','100'],
 'H':['101','101','111','101','101'],'I':['111','010','010','010','111'],'L':['100','100','100','100','111'],
 'N':['101','111','111','111','101'],'O':['111','101','101','101','111'],'R':['110','101','110','101','101'],
 'S':['111','100','111','001','111'],'T':['111','010','010','010','010'],'V':['101','101','101','101','010'],
 'U':['101','101','101','101','111'],'M':['101','111','111','101','101'],
 'P':['110','101','110','100','100'],'X':['101','101','010','101','101'],
};
export function controlReadoutPixels(active,detail=false){
 const pixels=new Uint8Array(WIDTH*HEIGHT*4);
 const bg=active?[25,13,22]:[9,22,25],grid=active?[60,23,48]:[22,57,60];
 const edge=active?[155,63,100]:[57,130,134],white=active?[249,190,218]:[194,246,236];
 const accent=active?[255,161,110]:[111,221,198];
 function at(x,y,c){x=Math.trunc(x);y=Math.trunc(y);if(x<0||x>=WIDTH||y<0||y>=HEIGHT)return;
  const i=((HEIGHT-1-y)*WIDTH+x)*4;pixels.set(c,i);pixels[i+3]=255;
 }
 function fill(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)at(i,j,c);}
 function text(x,y,value,scale,c){
  for(const key of value){const rows=GLYPHS[key];if(rows)rows.forEach((row,j)=>[...row].forEach((on,i)=>{if(on==='1')fill(x+i*scale,y+j*scale,scale,scale,c);}));
   x+=4*scale;}
 }
 fill(0,0,WIDTH,HEIGHT,bg);
 for(let x=6;x<123;x+=11)fill(x,32,1,25,grid);
 for(let y=34;y<59;y+=5)fill(5,y,118,1,grid);
 for(const y of [2,17,31,60])fill(4,y,120,1,edge);
 fill(4,4,3,11,accent);text(11,5,detail?'FLUX':'FONDERIE',2,white);
 text(10,21,detail?(active?'CIRCULATION':'STOP'):(active?'EN SERVICE':'ISOLÉE'),2,accent);
 for(let x=7;x<83;x++){const y=active?
   46+Math.sin(x*(detail?.47:.17))*(detail?4:3)+Math.sin(x*.47)+((x>36&&x<48)?8*Math.sin((x-36)*.56):0):
   Math.min(54,41+x*.20)+(x>62?0:Math.sin(x*.32)*.5);
   at(x,y,accent);at(x,y+1,accent);
 }
 for(let n=0;n<8;n++){const h=active?7+(n*11)%16:2+Math.max(0,7-n);fill(86+n*4,56-h,2,h,n%2?edge:accent);}
 return pixels;
}
export function createControlReadout(T){
 function atlas(active){
  const first=controlReadoutPixels(active),second=controlReadoutPixels(active,true);
  const bytes=new Uint8Array(WIDTH*HEIGHT*8),stride=WIDTH*4;
  for(let y=0;y<HEIGHT;y++){
   bytes.set(first.subarray(y*stride,(y+1)*stride),y*stride*2);
   bytes.set(second.subarray(y*stride,(y+1)*stride),y*stride*2+stride);
  }
  return bytes;
 }
 const frames=[atlas(false),atlas(true)];
 // Reuse the two immutable states instead of copying a third 64 KiB buffer.
 const texture=new T.DataTexture(frames[1],WIDTH*2,HEIGHT);
 texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.LinearFilter;
 texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;
 let active=true;
 function setActive(value){
  value=Boolean(value);if(value===active)return false;
  active=value;texture.image.data=frames[Number(value)];texture.needsUpdate=true;
  return true;
 }
 return {texture,setActive};
}
