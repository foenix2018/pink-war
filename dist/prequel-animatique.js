// Lecteur de l'animatique « Le jour de la Chute » : images rendues + carte de profondeur, une seule passe de dessin par image.
// Le temps du film n'avance que lorsque le plan courant est prêt : un réseau lent met en attente, il ne saute rien.
import {PLANS,DUREE,CHAPITRES,planAt,ligneAt,chapitreAt,debutPlan} from './prequel-animatique-recit.js?v=chute-animatique-1';
import {creerSon} from './prequel-animatique-son.js?v=chute-hd-v4';
const $=id=>document.getElementById(id),toile=$('film'),panneau=$('panel'),etat=$('status'),lire=$('play'),passer=$('skip'),pause=$('pause');
const leg=$('legende'),qui=$('qui'),dit=$('dit'),carton=$('carton'),c1=$('carton-1'),c2=$('carton-2'),heure=$('heure'),barre=$('barre'),chap=$('chapitre');
const RATIO=2.353,reduit=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false;
const src=(id,z)=>`./assets/prequel/animatique/${id}${z?'-z':''}.webp?v=chute-hd-v4`;
let t=0,dernier=0,joue=false,parti=false,demarre=false,planCourant=-1,ligneCourante,son=null;

function quitter(){if(parti)return;parti=true;joue=false;son?.fermer();location.replace(passer.href);}

// ---------- dessin ----------
const gl=toile.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D A,Az,B,Bz;uniform vec4 ca,cb;uniform vec2 cadre;uniform float foyA,foyB,mel,noir,T;uniform vec3 fxA,fxB,flA,flB;
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
vec3 image(sampler2D I,sampler2D Z,vec4 c,float foy,vec3 fx,vec3 fl){
 vec2 q=(v-.5)*cadre/c.z;q.x+=clamp(foy-.5,-.5*(1.-cadre.x/c.z),.5*(1.-cadre.x/c.z));q.x+=c.x*.55;q.y+=c.y*.55;
 vec2 base=q+.5,dec=vec2(c.x,c.y)*.55+(v-.5)*c.w;vec2 u=base;
 for(int k=0;k<5;k++){float z=texture2D(Z,clamp(u,.002,.998)).r;u=base+dec*(z-.32);}
 u=clamp(u,.001,.999);float z=texture2D(Z,u).r;vec3 r=texture2D(I,u).rgb;
 float n=bruit(u*vec2(5.,3.)+vec2(T*.05,T*.012))*.6+bruit(u*vec2(12.,7.)-vec2(T*.07,0.))*.4;float loin=1.-smoothstep(.03,.45,z);
 r+=(r*.55+vec3(.012,.013,.018))*(n-.5)*loin*.38;
 r+=r*vec3(1.,.10,.07)*fx.x*(.5+.5*sin(T*2.6))*.55;
 r+=r*vec3(.9,.06,.35)*fx.y*(.5+.5*sin(T*1.1))*.30;
 r*=1.+fx.z*.10*sin(T*1.9+u.x*5.);
 // A tiny optical response follows selected, real practical lights in the generated plates.
 if(fl.z>.001){
   vec3 tint=texture2D(I,fl.xy).rgb;
   float lum=max(tint.r,max(tint.g,tint.b)),power=fl.z*smoothstep(.55,.95,lum);
   vec2 f=(u-fl.xy)*vec2(2.353,1.);
   float core=exp(-dot(f,f)*175.);
   float streak=exp(-abs(f.y)*390.)*exp(-abs(f.x)*7.);
   vec2 ghost=(u-(vec2(.5)+(vec2(.5)-fl.xy)*.42))*vec2(2.353,1.);
   float halo=exp(-dot(ghost,ghost)*210.);
   r+=power*(tint*.8+vec3(.12))*(core*.21+streak*.21+halo*.035);
 }
 return r;}
void main(){vec3 c=image(A,Az,ca,foyA,fxA,flA);if(mel>.001)c=mix(c,image(B,Bz,cb,foyB,fxB,flB),mel);
 vec2 w=v-.5;c*=1.-dot(w,w)*.62;float g=fract(sin(dot(gl_FragCoord.xy+fract(T)*91.7,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.020;gl_FragColor=vec4(max(c,0.)*noir,1.);}`;
let prog,U={},vide;
function atelier(){
 const s=(k,x)=>{const o=gl.createShader(k);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o)||'shader');return o;};
 prog=gl.createProgram();gl.attachShader(prog,s(gl.VERTEX_SHADER,VS));gl.attachShader(prog,s(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
 for(const n of ['A','Az','B','Bz','ca','cb','cadre','foyA','foyB','mel','noir','T','fxA','fxB','flA','flB'])U[n]=gl.getUniformLocation(prog,n);
 ['A','Az','B','Bz'].forEach((n,i)=>gl.uniform1i(U[n],i));
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 vide=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,vide);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
}
const cache=new Map();   // id → {tex,z,pret,promesse} : trois plans au plus en mémoire
function photo(url){return new Promise((ok,non)=>{const i=new Image();i.decoding='async';i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(i));i.onerror=()=>non(Error(url));i.src=url;});}
function texture(i){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const [k,w] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,w);return x;}
function charge(id){
 if(cache.has(id))return cache.get(id);
 const e={pret:false,tex:null,z:null,erreur:false};cache.set(id,e);
 e.promesse=(async()=>{for(let essai=0;;essai++)try{const [a,b]=await Promise.all([photo(src(id)),photo(src(id,true))]);if(cache.get(id)!==e||parti)return;e.tex=texture(a);e.z=texture(b);e.pret=true;return;}catch(x){if(essai>=2){e.erreur=true;return;}await new Promise(r=>setTimeout(r,700*(essai+1)));}})();
 return e;}
function menage(i){const garde=new Set();for(let k=Math.max(0,i-1);k<PLANS.length&&k<=i+2;k++)if(PLANS[k].id)garde.add(PLANS[k].id);for(const id of garde)charge(id);for(const [id,e] of cache)if(!garde.has(id)){if(e.tex){gl.deleteTexture(e.tex);gl.deleteTexture(e.z);}cache.delete(id);}}
function taille(){const r=toile.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),l=Math.min(1600,Math.round(r.width*d)),h=Math.max(1,Math.round(l*r.height/Math.max(1,r.width)));if(toile.width!==l||toile.height!==h){toile.width=l;toile.height=h;}}
const doux=x=>x*x*(3-2*x);
// Le zoom de départ laisse juste la marge du déplacement et du relief : aucun bord d'image étiré à l'écran.
function camera(p,dt){const k=Math.min(1,Math.max(0,dt/p.d)),e=.35*k+.65*doux(k),[a,b]=p.m??[[0,0,1],[0,0,1]],m=reduit?0:1,mi=i=>a[i]+(b[i]-a[i])*(m?e:.5);
 const M=Math.max(...[a,b].flatMap(c=>[Math.abs(c[0]),Math.abs(c[1])])),w=Math.max(a[2],b[2])-1,marge=.5/(.5-.93*M-.12*Math.abs(w)-.004)/Math.min(a[2],b[2]);
 return [mi(0)*(m||.3),mi(1),mi(2)*Math.max(1.01,marge),m*(mi(2)-1)*.35];}
const effets=p=>[p.fx==='alerte'?1:0,p.fx==='ordre'?1:0,p.fx==='capsules'?1:.25];
const sourcesOptiques=Object.freeze({
 retour:[.68,.90,.38],baie:[.59,.78,.28],diner:[.50,.99,.22],
 pere_table:[.03,.60,.27],quatre_tests:[.47,.96,.20],bracelet:[.39,.94,.18],
 facade:[.51,.64,.20],vitre:[.92,.88,.17],depart:[.34,.73,.27],
 route_seule:[.57,.47,.54],rues:[.52,.68,.26],lylu_porte:[.27,.91,.26],
 ghju_evac:[.46,.90,.42],tony_appel:[.83,.77,.24],ordre_rue:[.48,.89,.26],
 lampe_allumee:[.13,.37,.31],capsules:[.40,.48,.30],refuge:[.51,.58,.22]
});
const flare=p=>reduit?[0,0,0]:(sourcesOptiques[p?.id]??[0,0,0]);
const lie=(u,x)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,x||vide);};
function dessine({i,p,t:dt}){
 taille();gl.viewport(0,0,toile.width,toile.height);const asp=toile.width/toile.height,cx=Math.min(1,asp/RATIO),cy=Math.min(1,RATIO/asp),e=p.id?cache.get(p.id):null;
 const prec=PLANS[i-1],fondu=p.sec?.12:.9,ep=prec?.id&&p.id&&dt<fondu?cache.get(prec.id):null;
 lie(0,e?.tex);lie(1,e?.z);gl.uniform4fv(U.ca,camera(p,dt));gl.uniform1f(U.foyA,p.f??.5);gl.uniform3fv(U.fxA,effets(p));gl.uniform3fv(U.flA,flare(p));
 if(ep?.pret){lie(2,ep.tex);lie(3,ep.z);gl.uniform4fv(U.cb,camera(prec,prec.d));gl.uniform1f(U.foyB,prec.f??.5);gl.uniform3fv(U.fxB,effets(prec));gl.uniform3fv(U.flB,flare(prec));}else{lie(2,null);lie(3,null);}
 gl.uniform1f(U.mel,ep?.pret?1-doux(dt/fondu):0);
 let n=p.id?1:0;if(p.id&&!prec?.id)n*=Math.min(1,dt/1.4);if(p.noir||p.id&&!PLANS[i+1]?.id)n*=Math.min(1,(p.d-dt)/(p.noir?1.8:1));
 gl.uniform1f(U.noir,Math.max(0,n));gl.uniform1f(U.T,(performance.now()/1000)%900);gl.uniform2f(U.cadre,cx,cy);gl.drawArrays(gl.TRIANGLES,0,3);}

// ---------- textes ----------
function textes({i,p,t:dt}){
 if(i!==planCourant){planCourant=i;menage(i);chap.textContent=CHAPITRES[chapitreAt(i)];carton.hidden=!p.carton;if(p.carton){c1.textContent=p.carton[0];c2.textContent=p.carton[1];}heure.hidden=!p.h;heure.textContent=p.h??'';son?.plan(p);}
 if(p.carton)carton.style.opacity=Math.min(1,dt/1.1,(p.d-dt)/.9);
 if(p.h)heure.style.opacity=Math.min(1,dt/.5,Math.max(0,(4.6-dt)/.8));
 const l=ligneAt(p,dt);if(l!==ligneCourante){ligneCourante=l;leg.hidden=!l;if(l){qui.textContent=l[2];qui.hidden=!l[2];dit.textContent=l[3];leg.classList.toggle('voix',l[2].startsWith('GHJU,'));}}
 barre.style.transform=`scaleX(${Math.min(1,t/DUREE)})`;}

// ---------- horloge ----------
function image(maintenant){
 if(parti)return;requestAnimationFrame(image);const dt=Math.min(.1,(maintenant-dernier)/1000);dernier=maintenant;if(!demarre||gl.isContextLost())return;
 const c=planAt(t),e=c.p.id?cache.get(c.p.id):null,attend=!!c.p.id&&!(e?.pret||e?.erreur);
 toile.classList.toggle('attend',attend&&joue);
 if(joue&&!attend){const avant=c.t;t=Math.min(DUREE,t+dt);son?.temps(c.p,avant,avant+dt);if(t>=DUREE)return quitter();}
 const n=planAt(t);textes(n);dessine(n);}
function reprend(){if(parti)return;joue=true;pause.textContent='Pause';pause.setAttribute('aria-pressed','false');son?.reprend();}
function arrete(){joue=false;pause.textContent='Reprendre';pause.setAttribute('aria-pressed','true');son?.pause();}
const bascule=()=>{if(demarre)joue?arrete():reprend();};
function va(i){t=Math.min(DUREE-.01,debutPlan(Math.max(0,Math.min(PLANS.length-1,i))));son?.saute();}
async function commence(geste){
 if(parti||demarre)return;const ok=await son.ouvre();
 if(!ok&&!geste){panneau.hidden=false;etat.textContent=`Vesper · 2089   /   ${Math.floor(DUREE/60)} min ${String(Math.round(DUREE%60)).padStart(2,'0')}`;lire.hidden=false;lire.focus?.({preventScroll:true});return;}
 demarre=true;panneau.hidden=true;document.body.classList.add('lecture');dernier=performance.now();reprend();}
lire.addEventListener('click',()=>commence(true));
passer.addEventListener('click',e=>{e.preventDefault();quitter();});
pause.addEventListener('click',bascule);
let minuterie;function montre(){document.body.classList.add('commandes');clearTimeout(minuterie);minuterie=setTimeout(()=>document.body.classList.remove('commandes'),2600);}
toile.addEventListener('click',()=>{const vu=document.body.classList.contains('commandes');montre();if(vu)bascule();});
addEventListener('pointermove',montre,{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)return quitter();if(!demarre)return;if(e.key===' '&&e.target?.tagName!=='BUTTON'){e.preventDefault();bascule();montre();}else if(e.key==='ArrowRight')va(planAt(t).i+1);else if(e.key==='ArrowLeft'){const c=planAt(t);va(c.t>1.5?c.i:c.i-1);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&joue)arrete();});
addEventListener('pagehide',()=>{son?.fermer();});addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
let boutons=[];setInterval(()=>{const g=[...(navigator.getGamepads?.()??[])].find(g=>g?.connected&&g.mapping==='standard');if(!g)return;const b=g.buttons.map(x=>x.pressed),neuf=k=>b[k]&&!boutons[k];if(neuf(1)||neuf(9)){boutons=b;return quitter();}if(neuf(0)){demarre?bascule():commence(true);montre();}if(demarre&&neuf(15))va(planAt(t).i+1);if(demarre&&neuf(14))va(planAt(t).i-1);boutons=b;},60);
toile.addEventListener('webglcontextlost',e=>e.preventDefault());
toile.addEventListener('webglcontextrestored',()=>{cache.clear();atelier();menage(Math.max(0,planCourant));});

(async()=>{
 try{if(!gl)throw Error('WebGL');atelier();son=creerSon();menage(0);const premiers=PLANS.filter(p=>p.id).slice(0,2).map(p=>charge(p.id));await Promise.all(premiers.map(e=>e.promesse));if(premiers.every(e=>e.erreur))throw Error('images');requestAnimationFrame(image);await commence(false);}
 catch(e){console.warn('Préquel',e);panneau.hidden=false;etat.textContent='Lecture impossible. Réessaie ou passe la séquence.';lire.hidden=false;lire.textContent='Réessayer';lire.onclick=()=>location.reload();}
})();
globalThis.__PREQUEL_ANIMATIQUE={get t(){return t;},set t(v){t=v;son?.saute();},get plan(){return planAt(t).p.id;},duree:DUREE,get cache(){return cache.size;},pret:()=>{const p=planAt(t).p;return !p.id||!!cache.get(p.id)?.pret;},arrete,reprend};
