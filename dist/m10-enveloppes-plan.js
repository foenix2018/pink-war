// Export coordinates of the bpy master (metres). Existing floor/door/mission IDs are unchanged.
export const HELIX_LINKS=Object.freeze([
 {id:'ascension-ouest',axis:'z',center:-28,from:-21.6,to:-35.4,y0:6,y1:12,half:2.83,roof:4.36},
 {id:'ascension-est',axis:'z',center:28,from:-21.6,to:-35.4,y0:6,y1:12,half:2.83,roof:4.36},
 {id:'liaison-aegis',axis:'x',center:-54,from:31.9,to:48.15,y0:12,y1:12,half:3.02,roof:4.70},
 {id:'sas-bastion',axis:'x',center:-64,from:68.55,to:73.85,y0:12,y1:12,half:3.04,roof:4.85},
 {id:'entree',axis:'z',center:0,from:63.8,to:56.9,y0:0,y1:0,half:4.75,roof:4.70}
].map(Object.freeze));
const box=(kind,x,z,hx,hz,y,height,extra={})=>({kind,x,z,hx,hz,y,height,surface:'glass',...extra});
export function helixEnvelopeCollisions(){
 const out=[];
 for(const a of HELIX_LINKS){
  const mid=(a.from+a.to)/2,l=Math.abs(a.to-a.from)/2,y=(a.y0+a.y1)/2,slope=a.axis==='z'?(a.y1-a.y0)/(a.to-a.from):0;
  const at=(u,h,w,height,role)=>a.axis==='z'?box(role,a.center+u,mid,w,l,y+h,height,{slope,linkId:a.id}):box(role,mid,a.center+u,l,w,y+h,height,{linkId:a.id});
  for(const s of [-1,1]){
   // Side walls align with the continuous lower panel, 52 mm glass and the actual mullion width.
   out.push(at(s*a.half,0,.115,a.roof-.53,'n10-glazed-link-wall'));
   // The chamfered roof side is split into two narrow strips with its true local underside height.
   for(let i=0;i<2;i++){const u=a.half-.69+(i+.5)*.345;out.push(at(s*u,a.roof-.68+(.69-(i+.5)*.345)*(.61/.69),.176,.22,'n10-glazed-link-roof'));}
  }
  out.push(at(0,a.roof-.11,a.half-.69,.18,'n10-glazed-link-roof'));
 }
 for(const side of [-1,1]){
  const xc=side*28,inside=side*20.15,outside=side*34.7;
  const xlo=Math.min(inside,outside),xhi=Math.max(inside,outside);
  out.push(box('n10-glazed-wing-wall',outside,-18.075,.18,3.575,6,4.62));
  // Recessed back walls flank the exact 5.66 m stair opening, never across it.
  for(const x of [inside,outside]){const end=xc+(x>xc?3.10:-3.10);const lo=Math.min(x,end),hi=Math.max(x,end);out.push(box('n10-glazed-wing-wall',(lo+hi)/2,-21.65,(hi-lo)/2,.12,6,4.62));}
  out.push(box('n10-glazed-wing-roof',(xlo+xhi)/2,-18.075,(xhi-xlo)/2,3.575,10.38,.29));
  for(const u of [-3.05,3.05])out.push(box('n10-glazed-headhouse-wall',xc+u,-36.725,.18,1.375,12,4.36));
  out.push(box('n10-glazed-headhouse-roof',xc,-36.725,3.05,1.375,16.18,.25));
  // Actual scientific atrium continues from each stair headhouse to the original room front.
  const atriumOutside=side*31.15,atriumInside=side*17.50,lo=Math.min(atriumOutside,atriumInside),hi=Math.max(atriumOutside,atriumInside);
  for(const [a,b] of (side>0?[[-58,-57.2],[-50.8,-38.1]]:[[-58,-38.1]]))out.push(box('n10-transfer-atrium-wall',atriumOutside,(a+b)/2,.14,(b-a)/2,12,4.36));
  for(const [a,b] of [[-50.8,-47.6],[-43,-38.1]])out.push(box('n10-transfer-atrium-wall',atriumInside,(a+b)/2,.15,(b-a)/2,12,4.36));
  const [frontA,frontB]=[side*24.33,atriumInside].sort((a,b)=>a-b);out.push(box('n10-transfer-atrium-wall',(frontA+frontB)/2,-38.1,(frontB-frontA)/2,.12,12,4.36));
  const [rearA,rearB]=[atriumOutside,side*28].sort((a,b)=>a-b);out.push(box('n10-transfer-atrium-wall',(rearA+rearB)/2,-58,(rearB-rearA)/2,.13,12,4.36));
  out.push(box('n10-transfer-atrium-roof',(lo+hi)/2,-48.05,(hi-lo)/2,9.95,16.05,.36));
 }
 // Enclosed receiving terminal at the actual AEGIS building; original pad approach remains open.
 out.push(box('n10-transfer-terminal-wall',49,-48.35,5,.15,12,4.76));
 out.push(box('n10-transfer-terminal-wall',45.625,-58.25,1.625,.15,12,4.76));
 for(const [a,b] of [[-58.25,-57.09],[-50.91,-48.35]])out.push(box('n10-transfer-terminal-wall',44,(a+b)/2,.15,(b-a)/2,12,4.76));
 out.push(box('n10-transfer-terminal-wall',54,(-51.05-48.35)/2,.15,1.35,12,4.76));
 out.push(box('n10-transfer-terminal-roof',49,-53.3,5,4.95,16.44,.36));
 // BASTION checkpoint has wide west entry and actual airlock on the east edge.
 for(const z of [-68.05,-59.95])out.push(box('n10-transfer-terminal-wall',69.325,z,2.725,.15,12,5));
 out.push(box('n10-transfer-terminal-roof',69.325,-64,2.725,4.05,16.68,.37));
 // Extend only the existing exterior windscreen of the colonnade, not the plaza-facing side.
 out.push(box('n10-glazed-west-gallery',-39.78,34,.10,19.8,3.02,2.50));
 return out;
}
