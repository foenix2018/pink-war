// PWEIS: mission-local portable link. No physical-world wiring specification.
export const CONNECTOR_STATES=Object.freeze({stored:0,carried:1,inserted:2});
const pick=Object.freeze({at:[-9.16,-19.19],radius:1.04,label:'Suis la gaine jusqu’au raccord de secours près du groupe.',button:'Prendre le raccord'});
const insert=Object.freeze({at:[-4.54,-21.40],radius:1.25,label:'Emporte le raccord au groupe et insère-le dans son logement.',button:'Brancher le raccord'});
export function connectorState(stage,value){return stage>=5?2:stage<4?0:[0,1,2].includes(value)?value:0;}
export function connectorTask(stage,state,available=true){return stage===4&&available?state===0?pick:state===1?insert:null:null;}
export function advanceConnector(stage,state,player,available=true){
 const task=connectorTask(stage,state,available);
 if(!task||Math.hypot(task.at[0]-player.x,task.at[1]-player.z)>=task.radius)return null;
 return state+1;
}
export async function makeConnectorVisual(T,scene,loader){
 const {scene:model}=await loader.loadAsync(new URL('./assets/pweis/connector.glb',import.meta.url).href);
 const jumper=model.getObjectByName('Jumper'),socket=model.getObjectByName('Socket');
 if(!jumper||!socket)throw Error('PWEIS: raccord ou embase absent');
 scene.add(jumper,socket);
 jumper.rotation.x=Math.PI/2;socket.rotation.x=Math.PI/2;
 socket.position.set(-4.75,1.24,-21.73);
 let last=null;
 const dock=new T.Vector3(-4.75,1.24,-21.50),stored=new T.Vector3(-9.10,1.13,-21.59),target=new T.Vector3();
 jumper.position.copy(stored);
 return {update({stage,state,player,now=0}){
   const near=player.x>-15&&player.x<10&&player.z<-12.7&&player.z>-34;
   const show=near&&stage<=7;
   jumper.visible=show;socket.visible=show;
   if(state===0){jumper.position.copy(stored);jumper.rotation.set(0,0,0);}
   else if(state===1){
     const y=player.yaw||0;target.set(player.x-.40*Math.cos(y)-.91*Math.sin(y),1.37+(player.jumpY||0)+(player.crouched?-.42:0),player.z+.40*Math.sin(y)-.91*Math.cos(y));
     jumper.position.copy(target);jumper.rotation.set(0,y,0);
   }else{
     if(last===1){const initial=jumper.position.clone();jumper.userData.insert={initial,start:now};}
     const tr=jumper.userData.insert;
     if(tr){let a=Math.min(1,Math.max(0,(now-tr.start)/550));a=a*a*(3-2*a);jumper.position.copy(tr.initial).lerp(dock,a);if(a===1)delete jumper.userData.insert;}
     else jumper.position.copy(dock);
     jumper.rotation.set(-Math.PI/2,0,0);
   }
   last=state;
 },dispose(){scene.remove(jumper,socket);model.traverse(o=>o.geometry?.dispose());}};
}
