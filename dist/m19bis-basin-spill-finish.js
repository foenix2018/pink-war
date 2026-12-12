const TAU=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const falloff=x=>{x=clamp(x);return x*x*(3-2*x);};

// Water film tile: a broad body and irregular vertical turbulence, not
// separate repeated straight white strands. Time/flow remain engine-controlled.
export function spillFilmSample(u,v){
 const U=u*TAU,V=v*TAU;
 const ripple=Math.sin(6*U+.56*Math.sin(2*V)+.32*Math.sin(3*U-V));
 const folds=.58*Math.sin(13*U+.86*Math.sin(3*V+1.5*U))+.28*Math.sin(31*U-4*V)+.14*Math.sin(47*U+7*V);
 const bubble=Math.pow(Math.max(0,Math.sin(21*U+1.4*Math.sin(5*V-2*U))*Math.sin(11*V+4*U)),2.8);
 const edge=falloff(Math.min(u,1-u)*11.5);
 return {alpha:edge*clamp(.50+.10*ripple+.22*folds+.18*bubble),foam:clamp(.26+.21*ripple+.24*folds+.32*bubble)};
}
export function paintSpillFilm(canvas){
 const {width:w,height:h}=canvas,c=canvas.getContext('2d'),image=c.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const {alpha,foam}=spillFilmSample(x/w,y/h),i=4*(y*w+x);
  image.data[i]=140+105*foam;image.data[i+1]=172+76*foam;image.data[i+2]=185+68*foam;image.data[i+3]=255*alpha;
 }
 c.putImageData(image,0,0);
}

export function detailSpillMouth(s,isEnd,{box,rod}){
 // Only the two edges get mounting saddles; the mouth stays open across its width.
 const axis=(a,h,d)=>isEnd?[s.x+a,s.top+h,s.z+d]:[s.x+d,s.top+h,s.z+a];
 const dim=(a,h,d)=>isEnd?[a,h,d]:[d,h,a];
 const d=1.9;
 for(const side of [-1,1]){
  const a=side*(s.w*.5+.26);
  box('wetSteel',axis(a,.24,d),dim(.24,.44,.60),0,.070);
  box('iron',axis(a,.51,d-.19),dim(.33,.138,.62),0,.042);
  rod('wetSteel',axis(a,.37,d-.16),axis(a,-1.11,d-.45),.054);
  rod('iron',axis(a,-.88,d-.40),axis(a+side*.26,-1.39,d-.80),.067);
  box('blue',axis(a,.53,d+.11),dim(.18,.043,.19),0,.006);
 }
 box('wetSteel',axis(0,.15,d-.76),dim(s.w+.75,.19,.16),0,.04);
}
