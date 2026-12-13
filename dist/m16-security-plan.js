const freeze=a=>Object.freeze(a.map(Object.freeze));
export const SECURITY_SHUTTER=Object.freeze({x:39.38,y:12,z:-50.36,width:6.14,height:4.29,front:-1});
export const SECURITY_BAY=Object.freeze({id:'m16-security-bay-liner',x:39.38,z:-50.78,y:12,hx:4.28,hz:.71,height:5.11,kind:'security-bay',navPad:.08});
export const SECURITY_VIEWS=freeze([
 ['Sas de sécurité',[39.28,13.80,-61.02],[39.74,14.53,-50.51]],
 ['Sas / contrôle latéral',[34.1,13.74,-55.65],[36.32,13.98,-50.71]],
 ['Sas / arrivée de la maintenance',[30.10,13.73,-48.42],[33.58,14.10,-56.0]],
]);
export const SECURITY_APPROACH=freeze([
 {x:23.92,z:-49.49,y:12,w:1.04,d:1.31,h:5.11},
 {x:36.08,z:-49.49,y:12,w:1.04,d:1.31,h:5.11},
 {x:30,z:-49.49,y:16.49,w:13.21,d:1.32,h:1.51},
]);
export const SECURITY_REMOVED_PROP='security-prop-1-1';
export const SECURITY_CLEAR_ISLANDS=Object.freeze(['m16-dense-security-4','m16-dense-security-8']);
export const securityArchitecture=()=>[SECURITY_BAY,{id:'m16-security-reader',x:34.86,z:-51.86,y:12,hx:.37,hz:.33,height:1.55,kind:'security-bay',navPad:.08},...SECURITY_APPROACH.map(({x,z,y,w,d,h},i)=>({id:'m16-security-threshold-'+i,x,z,y,hx:w*.5,hz:d*.5,height:h,kind:'security-bay',navPad:.08}))];
export function securitySignals(locked,progress){
 const p=Math.max(0,Math.min(1,progress));
 const moving=locked?p<.999:p>.001;
 return {latch:p,phase:moving?'moving':locked?'locked':'armed',indicator:moving?0xf9aa66:locked?0x97e2ad:0xff4355,spill:moving?0xcf6040:locked?0xa9d2b6:0xdb3e4c};
}
