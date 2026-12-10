import * as T from './vendor/three.webgpu.min.js';
import {loft,matrix} from './geo.js';
import {profiledPanel} from './armor-profiles.js';

// Axes, housings and guards are baked on the same bones as the parent assemblies.
const shoulder=profiledPanel([[-.10,-.060],[.091,-.071],[.126,-.021],[.110,.049],[.053,.091],[-.059,.086],[-.115,.037]],{depth:.028,round:.013,detail:1});
const faceSeat=profiledPanel([[-.107,-.034],[.093,-.035],[.113,-.012],[.100,.034],[.071,.058],[-.083,.055],[-.113,.022]],{depth:.027,round:.011,detail:1});
const footTop=loft([[.001,.061,.084,-.033],[.022,.069,.089,-.035],[.033,.079,.095,-.038],[.066,.072,.089,-.041],[.111,.048,.062,-.017]],8);
const shell=loft([[1.09,.088,.068,.025],[1.27,.12,.09,.014],[1.45,.17,.092,.008],[1.60,.172,.095,.016],[1.66,.111,.078,.018]],10);
const gear=new T.CylinderGeometry(1,1,1,8).rotateZ(Math.PI/2);
const add=(a,g,m,p,r=[0,0,0],s=[1,1,1])=>a.add(g,m,matrix(p,r,s));
const cap=(a,p,m,r,w)=>add(a,gear,m,p,[0,0,0],[w,r,r]);
export function finishM12PatrolFrame({body,hips,head,armor,dark,servo,synth}){
 add(body,shell,dark,[0,0,0],[0,0,0],[synth?1.31:1,1,synth?1.14:1]);
 for(const side of [-1,1]){
  const t=synth?1.2:1,collar=[side*.146*t,1.586,.016],mount=[side*.235*t,1.538,.016];
  body.limb(servo,collar,mount,.040,.035);
  cap(body,[side*.203*t,1.53,.014],dark,.072*t,.106);
  add(body,shoulder,armor,[side*.255*t,1.576,.032],[.12,side*-.38,side*-.26],[.94*t,1.08,1.4]);
  body.limb(dark,[side*.145,1.585,.113],[side*.102,1.245,.114],.031,.020);
  hips.limb(dark,[side*.082,1.070,.02],[side*.135,.99,.016],.053,.047);
  cap(hips,[side*.128,.999,.013],servo,synth?.048:.038,.063);
 }
 // The diagnostic slit and its surrounding glass have a solid bezel.
 add(head,faceSeat,dark,[0,synth?1.873:1.858,synth?-.119:-.110],[synth?.025:.09,0,0],[synth?1.09:.89,1,1]);
 for(const side of [-1,1]){
  const u=side*(synth?.111:.078),v=synth?-.145:-.147,h=synth?1.876:1.858;
  head.limb(servo,[u,h-.026,v+.010],[u,h-.013,v-.008],.012,.013);
 }
 head.limb(servo,[0,1.666,.018],[0,1.788,.018],.055,.046);
}

export function finishM12PatrolLimb({arm,forearm,hand,calf,foot,shoulderAt,elbow,wrist,ankle,knee,side,armor,dark,servo,synth}){
 const s=shoulderAt,e=elbow,w=wrist,k=knee,a=ankle;
 // Articulation axes on the child bone nest inside their parent socket.
 cap(arm,s,servo,synth?.058:.047,.091);
 cap(forearm,e,servo,synth?.066:.052,.087);
 forearm.limb(dark,[w[0],w[1]+.049,w[2]],[w[0],w[1]-.042,w[2]],synth?.048:.036,synth?.044:.032);
 cap(hand,w,servo,synth?.036:.031,.058);
 cap(calf,k,dark,synth?.079:.065,.092);
 calf.limb(servo,[k[0]+side*.038,k[1]-.018,k[2]+.025],[a[0]+side*.021,a[1]+.039,a[2]+.016],.012,.011);
 cap(foot,a,servo,synth?.054:.041,.083);
 foot.limb(dark,[a[0],a[1]+.017,a[2]],[a[0],.068,a[2]-.015],synth?.057:.048,.045);
 if(!synth)add(foot,footTop,armor,[a[0],0,a[2]],[0,side*.08,0]);
}
