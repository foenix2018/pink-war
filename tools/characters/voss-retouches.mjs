import sharp from 'sharp';
// A swept short cut: lift the overlong front section away from the brow and taper it toward the temple.
const sat=(v=>Math.max(0,Math.min(1,v)));
export async function retouchVoss(d){
 const p=d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).find(p=>p.getMaterial()?.getName()==='Hair');
 if(!p)throw new Error('Mara Voss: hair mesh missing');
 const visited=new Set(p.getIndices().getArray()),positions=p.getAttribute('POSITION').getArray();
 for(const i of visited){
  const k=i*3,[x,y,z]=positions.subarray(k,k+3);
  const front=sat((z-.106)/.047)*sat((.035-x)/.065)*sat((1.634-y)/.082);
  positions[k]-=.033*front;positions[k+1]+=.083*front;positions[k+2]-=.011*front;
 }
 const hair=p.getMaterial().getBaseColorTexture();
 const {data,info:{width,height}}=await sharp(hair.getImage()).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=x/width,v=y/height,i=(y*width+x)*4;
  if(!data[i+3])continue;
  const strand=.24+.50*Math.cos(2*Math.PI*(u*11+v*.49+.055*Math.sin(v*18)))**10;
  const fleck=sat((u-.39)/.27)*strand;
  const gray=(.32*data[i]+.49*data[i+1]+.19*data[i+2])*1.44+11;
  for(let c=0;c<3;c++)data[i+c]=Math.min(255,Math.round(data[i+c]*(1-fleck)+gray*fleck));
 }
 hair.setImage(await sharp(data,{raw:{width,height,channels:4}}).png().toBuffer());
}
