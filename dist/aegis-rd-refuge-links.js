// AEGIS: source Blender courtyard masks; fixed sealed future C doorway.
// No deck, new destination or interactable opens the future bay.
import {rdLocal,RD_ORIGIN} from './aegis-rd-layout.js?v=rd7-b03';
import {PLANQUE_VIVANT} from './planque-coupe.js';
export const RD_C_DOOR=Object.freeze({x:-26.63,y:-4.6,z:39.95,yaw:-Math.PI/2});
export const RD_C_OPENING=Object.freeze([-27.12,-4.59,37.26,-26.50,-.60,42.64]);
// Whole SAS footprint behind the courtyard's thin facade. Matches Blender export.
export const RD_C_TUNNEL=Object.freeze([-36.72,-4.625,37.26,-26.50,-.60,42.64]);
export const RD_C_SOLID=Object.freeze({id:'rd-future-c-door',kind:'wall',x:RD_C_DOOR.x,z:RD_C_DOOR.z,y:RD_C_DOOR.y,hx:.42,hz:2.70,height:4.08,mantle:false,traversalFloor:true});
const mask={"lo":[-27.030000686645508,-9.438485145568848,12.845000267028809],"ext":[54.060001373291016,11.931081771850586,36.44306182861328],"groupCount":51,"groups":[{"group":12,"role":"metal","type":"plan","indexCount":8682,"ranges":[[454,456],[2346,2490]],"tablesRanges":[[454,456],[2346,2490]]},{"group":13,"role":"metal","type":"detail","indexCount":176934,"ranges":[[15428,15458],[15854,15962],[17049,17079],[18050,18080],[18560,18570],[18580,18600],[19163,19193],[19282,19312],[19364,19366],[19368,19372],[19374,19376],[19380,19382],[19384,19388],[19390,19392],[19396,19398],[19484,19496],[19666,19696],[19737,19767],[48181,48671],[48718,48720],[48722,48724],[48755,49087],[49111,49299],[49301,49693],[49741,49743],[49769,50097],[50239,50433],[50439,50485],[50497,50498],[50499,50500],[50501,50502],[50503,50504],[50505,50506],[50507,50573],[50615,50663],[50679,51023],[51055,51151],[51165,51269],[51277,51285],[51308,51309],[51311,51316],[51318,51320],[51332,51334],[51336,51337],[51338,51339],[51344,51346],[51348,51349],[51350,51351],[51395,51397],[51399,51401],[51422,51454],[51547,51548],[51550,51553],[51561,51579],[51794,51795],[51796,51802],[51808,51811],[51843,51847],[51852,51853],[51854,51860],[51866,51873],[51882,51883],[51884,51890],[51896,51902],[51907,51908],[51909,51915],[51921,51928],[51936,51937],[51938,51944],[51950,51951],[52095,52102],[52104,52117],[52129,52137],[52159,52184],[52359,52371],[52584,52585],[52588,52589],[52592,52593],[52596,52597],[52600,52601],[52604,52606],[52608,52610],[52655,52667],[52671,52675],[52786,52787],[52788,52789],[52790,52791],[52792,52793],[52794,52795],[52883,52907],[52909,53031],[53032,53033],[53034,53035],[53036,53037],[53038,53039],[53040,53041],[53049,53052],[53054,53055],[53650,53651],[53656,53657],[53662,53663],[53668,53669],[53674,53675],[53838,53839],[53842,53843],[53846,53847],[53850,53851],[54015,54016],[54018,54021],[54029,54047],[54123,54124],[54126,54128],[54130,54131],[54134,54135]],"tablesRanges":[[48181,48671],[48718,48720],[48722,48724],[48755,49087],[49111,49299],[49301,49693],[49741,49743],[49769,50097],[50239,50433],[50439,50485],[50497,50498],[50499,50500],[50501,50502],[50503,50504],[50505,50506],[50507,50573],[50615,50663],[50679,51023],[51055,51151],[51165,51269],[51277,51285],[51308,51309],[51311,51316],[51318,51320],[51332,51334],[51336,51337],[51338,51339],[51344,51346],[51348,51349],[51350,51351],[51395,51397],[51399,51401],[51422,51454],[51547,51548],[51550,51553],[51561,51579],[51794,51795],[51796,51802],[51808,51811],[51843,51847],[51852,51853],[51854,51860],[51866,51873],[51882,51883],[51884,51890],[51896,51902],[51907,51908],[51909,51915],[51921,51928],[51936,51937],[51938,51944],[51950,51951],[52095,52102],[52104,52117],[52129,52137],[52159,52184],[52359,52371],[52584,52585],[52588,52589],[52592,52593],[52596,52597],[52600,52601],[52604,52606],[52608,52610],[52655,52667],[52671,52675],[52786,52787],[52788,52789],[52790,52791],[52792,52793],[52794,52795],[52883,52907],[52909,53031],[53032,53033],[53034,53035],[53036,53037],[53038,53039],[53040,53041],[53049,53052],[53054,53055],[53650,53651],[53656,53657],[53662,53663],[53668,53669],[53674,53675],[53838,53839],[53842,53843],[53846,53847],[53850,53851],[54015,54016],[54018,54021],[54029,54047],[54123,54124],[54126,54128],[54130,54131],[54134,54135]]},{"group":15,"role":"metal","type":"detail","indexCount":202311,"ranges":[[47221,47237]],"tablesRanges":[[47221,47237]]},{"group":18,"role":"metal","type":"detail","indexCount":21240,"ranges":[[6794,6795],[6798,6799],[6801,6802]],"tablesRanges":[[6794,6795],[6798,6799],[6801,6802]]},{"group":19,"role":"metal","type":"plan","indexCount":5340,"ranges":[[1348,1400]],"tablesRanges":[[1348,1400]]},{"group":20,"role":"metal","type":"detail","indexCount":89442,"ranges":[[26948,27059],[27128,27140],[27149,27437],[27438,27440],[27442,27444],[27445,27461],[27462,27463],[27464,27466],[27479,27555]],"tablesRanges":[[26948,27059],[27128,27140],[27149,27437],[27438,27440],[27442,27444],[27445,27461],[27462,27463],[27464,27466],[27479,27555]]},{"group":38,"role":"tissu","type":"detail","indexCount":119781,"ranges":[[14094,14178],[14234,14236],[14238,14240],[14242,14244],[14246,14248],[14250,14252],[14254,14256],[14258,14338],[14534,15510],[15522,15536],[15550,15562],[15574,16357]],"tablesRanges":[]},{"group":43,"role":null,"type":"lueur","indexCount":39786,"ranges":[[7023,7103]],"tablesRanges":[[7023,7103]]}],"removed":6216};
export function validateRDCourMask(header){
 if(header.groups.length!==mask.groupCount||header.lo.some((v,i)=>Math.abs(v-mask.lo[i])>1e-5)||header.ext.some((v,i)=>Math.abs(v-mask.ext[i])>1e-5))throw Error('AEGIS cour source diffère : masque non appliqué');
 for(const m of mask.groups){const g=header.groups[m.group];if((g.role??null)!==m.role||g.t!==m.type||g.ni!==m.indexCount)throw Error('AEGIS cour groupe diffère : masque non appliqué');}
}
export function clearRDCourIndices(index,group,withC){
 const m=mask.groups.find(x=>x.group===group);if(!m)return index;
 const ranges=withC?m.ranges:(m.tablesRanges||[]);
 if(!ranges.length)return index;
 const out=new index.constructor(index.length-3*ranges.reduce((s,[a,b])=>s+b-a,0));let from=0,to=0;
 for(const [a,b] of ranges){out.set(index.subarray(from,a*3),to);to+=a*3-from;from=b*3;}
 out.set(index.subarray(from),to);return out;
}
export function isRDCourFurnitureObstacle(c,withC=false){
 if(c.piece!=='cour'||c.kind!=='planque-objet'||c.y<-4.611)return false;
 const top=c.y+c.height;
 if(top<=-3.42&&[[22.6,33.9],[24.2,31.9]].some(([x,z])=>Math.abs(c.x-x)+c.hx<=1.12&&Math.abs(c.z-z)+c.hz<=1.12))return true;
 return withC&&top<=-3.99&&c.x-c.hx>=-26.58&&c.x+c.hx<=-25.82&&c.z-c.hz>=39.89&&c.z+c.hz<=41.91;
}
// The main cavern is physically invisible only when the camera and hero are
// both beyond the R&D airlock, and at least one of its full-height leaves is closed.
export function rdRefugeIsolated(player,camera,wide,airlock){
 if(wide||!player||!camera||!airlock||!((airlock.a?.open??1)<=.004||(airlock.b?.open??1)<=.004))return false;
 const p=rdLocal(player.x,player.z),c=rdLocal(camera.x,camera.z),y=player.elevation??player.y??0;
 const hall=q=>q.z>59.9&&q.z<74.1&&q.x<24&&(q.x>-14.05||q.x>-32&&q.z>60.65&&q.z<73.15);
 const nano=q=>q.x>12&&q.x<32&&q.z>34&&q.z<59;
 const dedans=hall(p)||nano(p)||p.z>8.5&&p.z<60&&Math.abs(p.x)<14.8;
 const vue=hall(c)||nano(c)||c.z>8&&c.z<61&&Math.abs(c.x)<15;
 return dedans&&vue&&y>=RD_ORIGIN.y-.20&&y<RD_ORIGIN.y+7&&camera.y>RD_ORIGIN.y-.05&&camera.y<RD_ORIGIN.y+12;
}
// Keep simulation, colliders, textures, lighting and original visibility intact.
// Cache static-only branches wholly behind the closed sas. Actors and any branch
// with lights, animated nodes or living meshes are retained irrespective of position.
const DYNAMIC=/habitant|personnage|sph[eè]re|assistant|NOX|LE-0|ZOZ|CAR-14|GAB-1|hero|pr[eé]sentoir|compagnon|porte coulissante|terminal|[eé]cran|diagnostic/i;
export function createRDMainOcclusion(T,root,protectedRoots=[]){
 const keep=new Set(protectedRoots.filter(Boolean)),nodes=[],box=new T.Box3();
 let active=false,hidden=0,frames=0;
 const dynamic=o=>keep.has(o)||o.isLight||o.isCamera||o.isSkinnedMesh||o.userData.planqueVivant||o.userData.toujoursVu||o.userData.shadowActor||!!o.animations?.length||PLANQUE_VIVANT.test(o.name||'')||DYNAMIC.test(o.name||'');
 root.updateMatrixWorld(true);
 const allStatic=o=>!dynamic(o)&&o.children.every(allStatic);
 const visit=o=>{
  if(dynamic(o))return;
  if(allStatic(o)){
   box.setFromObject(o);
   if(!box.isEmpty()&&box.max.x<=26.50){nodes.push(o);return;}
  }
  for(const child of o.children)visit(child);
 };
 for(const child of root.children)visit(child);
 return {hide(on){
  active=!!on;if(!on){hidden=0;return ()=>{};}
  const visible=nodes.filter(o=>o.visible&&o.parent);hidden=visible.length;frames++;
  visible.forEach(o=>o.visible=false);
  return ()=>visible.forEach(o=>o.visible=true);
 },noeuds:nodes,stats:()=>({active,hidden,candidates:nodes.length,frames})};
}
