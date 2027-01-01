// Mer autour de l'île : houle, reflet du ciel, écume sur le rivage. Un seul plan, un seul programme, aucune seconde passe de rendu.
export const RIVAGE=Object.freeze({x:-560,z:-840,cote:1200});
// `rivage` : autre côte ({x,z,cote,fichier}) ; `teintes` : couleurs du ciel reflété (horizon, zenith, soleil, direction du soleil, lueur) ; `niveau` : altitude de l’eau.
export async function creerMer(T,scene,{ciel,compact=false,rivage=RIVAGE,teintes=null,niveau=0}={}){
 const [rive,normale]=await Promise.all([new T.TextureLoader().loadAsync(new URL(rivage.fichier||'./assets/m19-ile/rivage.webp',import.meta.url).href),new T.TextureLoader().loadAsync(new URL('./assets/m19-ile/vagues.webp',import.meta.url).href)]);
 normale.wrapS=normale.wrapT=T.RepeatWrapping;normale.anisotropy=compact?2:6;rive.generateMipmaps=false;rive.minFilter=T.LinearFilter;
 const u={uT:{value:0},uR:{value:rive},uN:{value:normale},uB:{value:new T.Vector3(rivage.x,rivage.z,1/rivage.cote)},uH:{value:new T.Color(.20,.115,.175)},uZ:{value:new T.Color(.045,.045,.085)},uS:{value:new T.Vector3(-.80,.24,.30).normalize()},uP:{value:new T.Color(.62,.10,.26)},uC:{value:new T.Vector3(.17,.0,-.985)},uA:{value:new T.Color(1,.55,.36)},uM:{value:new T.Color(.42,.40,.46)}};
 if(teintes){u.uH.value.setRGB(...teintes.horizon);u.uZ.value.setRGB(...teintes.zenith);u.uP.value.setRGB(...teintes.lueur);u.uA.value.setRGB(...teintes.astre);u.uM.value.setRGB(...teintes.ecume);u.uS.value.set(...teintes.direction).normalize();}
 const g=new T.CircleGeometry(4200,64);g.rotateX(-Math.PI/2);
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT;uniform sampler2D uR,uN;uniform vec3 uB,uH,uZ,uS,uP,uC,uA,uM;varying vec3 vW;
void main(){vec3 V=cameraPosition-vW;float D=length(V);V/=D;vec2 p=vW.xz;
vec3 a=texture2D(uN,p*.021+uT*vec2(.010,.006)).xyz,b=texture2D(uN,p.yx*.067-uT*vec2(.017,.011)).xyz,c=texture2D(uN,p*.0041+uT*vec2(-.0016,.0021)).xyz;
vec3 N=normalize(vec3((a.xy+b.xy*.7+c.xy*1.4-1.55)*mix(.62,.10,smoothstep(60.,1500.,D)),1.)).xzy;
float F=.03+.97*pow(1.-max(0.,dot(N,V)),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
vec3 S=mix(uH,uZ,smoothstep(.0,.45,R.y))+uP*pow(max(0.,dot(normalize(R*vec3(1.,.4,1.)),uC)),7.)*.42+uA*(pow(max(0.,dot(R,uS)),90.)*1.3+pow(max(0.,dot(R,uS)),10.)*.13);
vec3 E=mix(vec3(.006,.014,.022),vec3(.016,.038,.044),max(0.,N.y*.5+V.y*.5));vec3 C=mix(E,S,F);
vec2 q=(p-uB.xy)*uB.z;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){float d=texture2D(uR,q).r*72.-60.;float e=a.x*.55+b.y*.45;
float w=smoothstep(-26.,-1.,d);C=mix(C,vec3(.071429,.1875,.173913)*uM+S*F*.5,w*.55);float o=.5+.5*sin(d*.62+uT*.85+e*5.);
float f=smoothstep(-15.,-1.5,d)*smoothstep(.50,.92,o*.62+e*.55)+smoothstep(-5.,0.,d)*smoothstep(.38,.62,e)*.9;C=mix(C,uM,clamp(f,0.,1.)*.72);}
C=mix(C,uH*.92,1.-exp(-D*D*1.1e-7));gl_FragColor=vec4(C*1.55,1.-smoothstep(900.,3700.,D));   // au loin, la mer se fond dans la brume peinte du ciel
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 const mesh=new T.Mesh(g,m);mesh.name='Île / mer';mesh.position.y=niveau;mesh.renderOrder=-1;scene.add(mesh);
 return {mesh,suivre(t,x,z){u.uT.value=t;mesh.position.x=x;mesh.position.z=z;mesh.updateMatrixWorld();}};
}
