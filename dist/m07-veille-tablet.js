import {VEILLE_TABLET} from './m07-veille-letter.js?v=sol-1';
export function buildVeilleTablet(T,parent,ch,floor,centreZ){
 const p=VEILLE_TABLET,g=new T.BufferGeometry(),v=[],a=28*Math.PI/180;
 // Matches the lid pitch of the Blender tablet; fixed within its frame.
 for(const [x,z] of [[-.152,-.248],[-.152,.248],[.152,-.248],[.152,.248]]){
  v.push(ch.x+p.dx+x*Math.cos(a)-.034*Math.sin(a),floor+.133+x*Math.sin(a)+.034*Math.cos(a),centreZ+p.dz+z);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));
 g.setIndex([0,2,1,2,3,1]);g.computeBoundingSphere();
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,toneMapped:false}));
 mesh.name='VEILLE · tablette de la lettre';mesh.visible=false;parent.add(mesh);
 let powered=false,seen=false,tex=null,canvas=null;
 function paint(){
  if(!powered||typeof document==='undefined')return;
  if(!canvas){canvas=document.createElement('canvas');canvas.width=512;canvas.height=300;}
  const c=canvas.getContext('2d');const b=c.createLinearGradient(0,0,512,300);b.addColorStop(0,'#1d3b49');b.addColorStop(1,'#0c1820');
  c.fillStyle=b;c.fillRect(0,0,512,300);c.strokeStyle='#4b7985';c.lineWidth=2;c.strokeRect(16,16,480,268);
  c.textBaseline='top';c.fillStyle='#b8e3ee';c.font='600 25px monospace';c.fillText('VEILLE / ARCHIVES LOCALES',34,32);
  c.fillStyle='#d9f5f8';c.font='600 37px monospace';c.fillText('LETTRE POUR',34,111);c.fillText('GHJU ET LYLU',34,154);
  c.fillStyle=seen?'#85cad9':'#f1ae72';c.font='600 20px monospace';c.fillText(seen?'OUVERTE · COPIE LOCALE':'01 MESSAGE NON LU',34,241);
  if(!tex){tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;mesh.material.map=tex;mesh.material.needsUpdate=true;}
  tex.needsUpdate=true;
 }
 return {mesh,setPowered(value){if(value===powered)return;powered=value;mesh.visible=powered;if(powered)paint();},
  setRead(value){if(seen===value)return;seen=value;if(powered)paint();}};
}
