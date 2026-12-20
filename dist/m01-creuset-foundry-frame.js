import {frameData} from './m01-creuset-foundry-frame-data.js?v=uv-2';
export function appendFoundryFrame({gate,wx,wz,wh,pos,uv,col,ix}){
 const [p,,t,c,ids,half]=frameData, x=wx(gate.v), z=wz(gate.u), y=wh(gate.u,gate.v), first=pos.length/3,start=ix.length;
 for(let j=0;j<p.length;j+=3)pos.push(p[j]+x,p[j+1]+y,p[j+2]+z);
 for(const a of t)uv.push(a);
 for(const a of c)col.push(a);
 for(const n of ids)ix.push(first+n);
 return {start,end:ix.length,half};
}
