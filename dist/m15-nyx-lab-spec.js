// Plan shared by collision, terrain, scripted encounter and art.
export const NYX_LAB={x:73,z:-15,y:14,minX:57,maxX:89,minZ:-34,maxZ:4};
export const NYX_PASSAGE={x:93,z:-7,y:14,minX:89,maxX:97,minZ:-9.7,maxZ:-4.3};
export const NYX_DOOR={x:93,z:-7,y:14};
export const NYX_ENTRY={x:84,z:-7,y:14,yaw:Math.PI/2};
export const NYX_APPROACH={x:100,z:-7,y:14,yaw:Math.PI/2,label:'Entrer dans le laboratoire NYX-9'};
export const NYX_WALLS=[
 [57,-15,.52,38.5], [73,-34,32,.52], [73,4,32,.52],
 [89,-21.85,.52,24.3], [89,-.15,.52,8.3],
 [93,-9.7,8,.35], [93,-4.3,8,.35],
];
export const NYX_COVER=[[66,-23],[79,-23],[68,-4],[79,-4]];
export const nyxLabCollision=(door)=>[
 ...NYX_WALLS.map(([x,z,w,d],i)=>({id:'m15-nyx-wall-'+i,x,z,y:14,hx:w/2,hz:d/2,height:i<5?7.2:4.3})),
 ...NYX_COVER.map(([x,z],i)=>({id:'m15-nyx-bank-'+i,x,z,y:14,hx:1.55,hz:.55,height:1.09})),
 {id:'m15-nyx-roof',x:73,z:-15,y:21.1,hx:16,hz:19,height:.31,walkableSurface:true},
 {id:'m15-nyx-sas-roof',x:93,z:-7,y:18.2,hx:4,hz:2.7,height:.28,walkableSurface:true},
 ...(door===true?[]:[{id:'m15-nyx-sas',x:93,z:-7,y:14,hx:.26,hz:2.67,height:4.3}]),
];
export function inNyxLab(p){return p&&Math.abs((p.elevation??0)-14)<3.05&&p.x>57.3&&p.x<89.15&&p.z>-33.7&&p.z<3.7;}
export const enteredNyxLab=p=>inNyxLab(p)&&p.x<87;
export const pastNyxReturn=p=>p&&p.x>95.8&&Math.abs(p.z+7)<3.6&&Math.abs((p.elevation??0)-14)<2.2;
