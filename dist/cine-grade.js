// Étalonnage « cinéma » calculé au moment où chaque matière donne sa couleur : aucune passe de rendu en plus, donc le même coût sur téléphone.
//  · ombres plus denses mais jamais bouchées : le contraste se creuse au milieu des tons sombres, le fond garde ses dégradés ;
//  · bétons, métaux et peintures moins saturés ; les néons gardent leur couleur ;
//  · ombres froides, lumières chaudes ; les sources très vives tirent vers le blanc comme sur une pellicule.
import {ShaderChunk,CustomToneMapping} from './vendor/three.module.min.js';
export const CINE_GRADE=Object.freeze({pivot:.105,ombres:1.20,plancher:.74,lumieres:1.12,noir:.0011,saturation:.68,neons:1.0,froid:[.93,1.0,1.085],chaud:[1.045,1.0,.945]});
const f=v=>Number(v).toFixed(5),v3=a=>`vec3(${a.map(f).join(',')})`;
export function cineGradeGLSL(g=CINE_GRADE){return `vec3 CustomToneMapping( vec3 color ) {
 vec3 c = ACESFilmicToneMapping( color );
 float l = dot( c, vec3( .2126, .7152, .0722 ) );
 float bas = l * max( pow( max( l, 1e-5 ) / ${f(g.pivot)}, ${f(g.ombres-1)} ), ${f(g.plancher)} );
 float haut = 1. - ${f(1-g.pivot)} * pow( max( 1. - l, 0. ) / ${f(1-g.pivot)}, ${f(g.lumieres)} );
 float n = mix( bas, haut, smoothstep( ${f(g.pivot*.55)}, ${f(g.pivot*1.9)}, l ) );
 c *= n / max( l, 1e-5 );
 float mx = max( c.r, max( c.g, c.b ) ), chroma = ( mx - min( c.r, min( c.g, c.b ) ) ) / max( mx, 1e-4 );
 float neon = smoothstep( .55, .92, chroma ) * smoothstep( .10, .34, mx );
 c = mix( vec3( n ), c, mix( ${f(g.saturation)}, ${f(g.neons)}, neon ) );
 float clair = smoothstep( .015, .42, n );
 c *= mix( mix( ${v3(g.froid)}, ${v3(g.chaud)}, clair ), vec3( 1. ), neon );
 c += ${v3(g.froid)} * ${f(g.noir)};
 return clamp( c, 0., 1. );
}`;}
/** À appeler avant la première image : les matières lisent la courbe au moment où elles sont préparées. */
export function installCineGrade(renderer,g=CINE_GRADE){
 if(!renderer||renderer.backend?.isWebGPUBackend)return false;
 const src=ShaderChunk.tonemapping_pars_fragment,motif=/vec3 CustomToneMapping\(\s*vec3 color\s*\)\s*\{[\s\S]*?\n?\}/;
 if(!motif.test(src))return false;
 ShaderChunk.tonemapping_pars_fragment=src.replace(motif,'')+'\n'+cineGradeGLSL(g)+'\n';renderer.toneMapping=CustomToneMapping;return true;
}
