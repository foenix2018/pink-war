// A local reading of old mine markings. The badge remains recoverable without the scan.
export const MINE_WALL_READER=Object.freeze({x:1.15,z:12.15,y:0,radius:1.55,wallZ:13.69,wallX:1.15,wallY:1.78});
export const SCAN_DURATION=1.35;
export const scanNear=p=>Math.abs(p.elevation)<.68&&Math.hypot(p.x-MINE_WALL_READER.x,p.z-MINE_WALL_READER.z)<MINE_WALL_READER.radius;
export function createMineReader(){let time=0,active=false;return{start(p){if(active||!scanNear(p))return false;active=true;time=0;return true;},reset(){time=0;active=false;},get active(){return active;},get progress(){return Math.min(1,time/SCAN_DURATION);},tick(dt,p){if(!active)return null;if(!scanNear(p)){this.reset();return 'cancel';}time+=Math.max(0,Math.min(.15,dt));if(time>=SCAN_DURATION){this.reset();return 'done';}return null;}};}
