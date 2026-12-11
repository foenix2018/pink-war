// Service link follows the real main lane without changing mission waypoints.
export const JANUS_LINK=Object.freeze({
 from:-111.5,to:-68.08,z:130,serviceZ:135.20,roadHalf:2.6,
 enclosures:Object.freeze([{x:-104.8,w:1.55},{x:-92.2,w:1.22},{x:-79.45,w:1.57}]),
});
export function janusLinkSolids(height){
 return JANUS_LINK.enclosures.flatMap(({x,w},i)=>[{
  id:'janus-coffret-réseau-'+i,kind:'coffret de service',x,z:JANUS_LINK.serviceZ,
  y:height(x,JANUS_LINK.serviceZ),hx:w/2,hz:.43,height:1.14,navPad:.07
 },{id:'janus-pied-luminaire-'+i,kind:'pied de luminaire',x:x+.02,z:JANUS_LINK.serviceZ+.27,
  y:height(x,JANUS_LINK.serviceZ)+1.14,hx:.088,hz:.088,height:1.93,navPad:.03}]);
}
