import {limb,loft,merge} from './geo.js';
import {SHOP_FIXTURES} from './m01bis-shop-plan.js';

const palette={
 graphite:0x30363b, rubber:0x262527, iron:0x656765, zinc:0x9ca5a1, ochre:0x73594b,
 label:0xb8a894, buff:0x947759, paste:0xb39871, teal:0x4a726d, ivory:0xc2bdb0,
 sage:0x788877, scarlet:0x944f45, frosted:0xcbc6b4
};

export function attachShopFitout(T,parent,{low=false}={}){
 const root=new T.Group();root.name='Boutique 06 / réserve, libre-service et remise';parent.add(root);
 const mats=[
  new T.MeshStandardMaterial({vertexColors:true,roughness:.86}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.51,metalness:.48}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.56,emissive:0xd9bfa1,emissiveIntensity:.23})
 ];
 let seed=604,forms;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(geo,c,k){
  if(geo.index){const a=geo.toNonIndexed();geo.dispose();geo=a;}
  const cp=new T.Color(palette[c]).multiplyScalar(.89+rng()*.19),n=geo.attributes.position;
  const data=new Float32Array(n.count*3);
  for(let i=0;i<n.count;i++){
   const h=.93+.071*Math.sin(i*.48)**2;
   data.set([cp.r*h,cp.g*h,cp.b*h],3*i);
  }
  forms[k].push({geo,data});
 }
 function box(c,x,y,z,w,h,d,k=0,a=0){
  const g=new T.BoxGeometry(w,h,d);if(a)g.rotateY(a);add(g.translate(x,y,z),c,k);
 }
 const bar=(c,a,b,r=.012,k=1)=>add(limb(a,b,r,r,low?7:10),c,k);
 const pipe=(c,pts,r=.012,k=1)=>pts.slice(1).forEach((q,i)=>bar(c,pts[i],q,r,k));
 function carton(x,y,z,w,h,d,c='buff',a=0){
  box(c,x,y+h/2,z,w,h,d,0,a);
  box('paste',x,y+h+.001,z,.043,.004,d*.89,0,a);
  const face=x-w/2-.003;
  box('label',face,y+h*.54,z,.005,h*.29,d*.46,0,a);
  for(let i=0;i<5;i++)box(i%2?'ochre':'iron',face-.003,y+h*.55,z+(i-2)*.012,.003,h*.17,.004,0,a);
 }
 function bottle(x,y,z,c,h){
  add(loft([[0,.032,.031],[.025,.040,.037],[h*.60,.04,.039],[h*.79,.024,.021],[h*.91,.015,.017]],low?7:10).translate(x,y,z),c,0);
  bar('ivory',[x,y+h*.91,z],[x,y+h,z],.019,0);
  add(loft([[h*.29,.041,.04],[h*.57,.041,.04]],low?7:10).translate(x,y,z),'label',0);
 }
 function shelf(spec,stock){
  const L=spec.hz*2-.105,W=spec.hx*2-.105,H=stock?2.12:1.75;
  for(const z of [-L/2,L/2])for(const x of [-W/2,W/2]){
   box('iron',x,H/2,z,.046,H,.058,1);
   box('rubber',x,.031,z,.092,.03,.096);
   for(let j=0;j<7;j++)box('graphite',x-.025,.31+j*.21,z,.003,.022,.011);
  }
  const decks=stock?[.23,.78,1.35,1.89]:[.22,.65,1.08,1.51];
  for(let i=0;i<decks.length;i++){
   const y=decks[i];box('iron',0,y,0,W,.045,L,1);
   box(stock?'ochre':'teal',-W*.50,y+.009,0,.048,.077,L+.03,1);
   if(!stock){
    for(let j=0;j<6;j++){
     const z=-L/2+.24+j*.45;
     box('label',-W*.53,y+.009,z,.012,.046,.16);
     if((i+2*j)%5===0)continue;
     if(i===2){carton(-.17,y+.024,z,.18,.245,.17,j%2?'sage':'ivory');if(j%2)carton(.13,y+.024,z+.04,.17,.21,.18,'ochre');}
     else for(let b=0;b<(i===1?3:2);b++)bottle(-.145+(b%2)*.145,y+.024,z+Math.floor(b/2)*.106,['scarlet','teal','ivory','sage'][(j+i)%4],.15+.057*((j+i)%3));
    }
   }else{
    for(let j=0;j<5;j++){
     if((j+2*i)%6===1)continue;
     const z=-L/2+.26+j*.47;carton(-.04+(j%2)*.095,y+.024,z,.41,.19+.088*((j+i)%3),.30+.038*(j%3),j%3?'buff':'ochre');
    }
   }
  }
  bar('iron',[W*.48,.18,-L*.48],[W*.48,H-.085,L*.48],.022);
  bar('iron',[W*.48,.18,L*.48],[W*.48,H-.085,-L*.48],.022);
 }
 function cart(){
  for(const z of [-.26,.263])for(const x of [-.255,.255]){
   bar('rubber',[x-.03,.079,z],[x+.03,.079,z],.075,0);
   bar('zinc',[x-.033,.079,z],[x+.033,.079,z],.027);
   bar('zinc',[x,.08,z],[x,.195,z],.023);
  }
  box('teal',0,.198,0,.674,.076,.666,1);
  box('rubber',0,.244,0,.629,.023,.605);
  pipe('zinc',[[-.260,.22,-.287],[-.260,.916,-.287],[-.210,1.03,-.324],[.210,1.03,-.324],[.260,.916,-.287],[.260,.22,-.287]],.022);
  bar('rubber',[-.145,1.03,-.324],[.145,1.03,-.324],.032,0);
  carton(-.027,.258,.101,.48,.335,.325);
  carton(.016,.600,.112,.36,.19,.30,'ochre');
 }
 function light(){
  for(const z of [-.54,.54])bar('iron',[0,0,z],[0,.204,z],.018);
  box('graphite',0,.010,0,.175,.064,1.34,1);
  box('frosted',0,-.031,0,.112,.020,1.24,2);
  for(const z of [-.637,.637])box('zinc',0,-.012,z,.193,.068,.071,1);
 }
 function runner(){
  box('rubber',0,0,0,1.99,.016,1.08);
  for(const x of [-.98,.98])box('iron',x,-.002,0,.042,.016,1.096,1);
  for(let i=0;i<23;i++)box(i%6?'graphite':'ochre',0,.011,-.492+i*.044,1.87,.008,.013);
 }
 function mount(name,x,y,z,make){
  const node=new T.Group();node.name=name;node.position.set(x,y,z);forms=[[],[],[]];make();
  forms.forEach((b,k)=>{
   if(!b.length)return;
   const g=merge(b.map(({geo})=>geo));
   let at=0;const rgb=new Float32Array(g.attributes.position.count*3);
   for(const {geo,data} of b){rgb.set(data,at);at+=data.length;geo.dispose();}
   g.setAttribute('color',new T.BufferAttribute(rgb,3));
   const m=new T.Mesh(g,mats[k]);m.castShadow=name!=='Paillasson de service';m.receiveShadow=true;node.add(m);
  });root.add(node);return node;
 }
 for(const spec of SHOP_FIXTURES)mount(spec.id,spec.x,.020,spec.z,()=>spec.id==='livraison'?cart():shelf(spec,spec.id==='reserve'));
 mount('Linéaire · rampe suspendue',33.16,3.11,-71.22,light);
 mount('Réserve · rampe suspendue',33.16,3.11,-68.19,light);
 mount('Paillasson de service',28.14,.026,-66.84,runner);
 const lamp=new T.PointLight(0xffe6bc,11,5.5,2);
 lamp.position.set(33.15,3.015,-70.34);root.add(lamp);
 return root;
}
