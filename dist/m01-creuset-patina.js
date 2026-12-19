// Atelier de surface du Creuset. No bitmap of the concept is projected into the scene:
// stamped sheet, arcing wear, schist, cold joints and pool lighting are constructed at runtime.
const sat=(a,b,c)=>Math.max(b,Math.min(c,a)),frac=v=>v-Math.floor(v),sm=t=>t*t*(3-2*t);
const hash=(x,y,n=0)=>{let a=Math.imul(x^1619,374761393)+Math.imul(y^31337,668265263)+Math.imul(n+71,91939);a=Math.imul(a^(a>>>13),1274126177);return((a^(a>>>16))>>>0)/4294967296};
function field(x,y,period,seed){const u=x*period,v=y*period,i=Math.floor(u),j=Math.floor(v),a=sm(frac(u)),b=sm(frac(v)),r=(k,l)=>hash((i+k)%period,(j+l)%period,seed);return (r(0,0)*(1-a)+r(1,0)*a)*(1-b)+(r(0,1)*(1-a)+r(1,1)*a)*b;}
function texture(T,d,n,srgb=false){const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;}
export function materialLibrary(T,low){const n=low?128:256;
 function block(k){const color=new Uint8Array(n*n*4),norm=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4),height=new Float32Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(i+.5)/n,v=(j+.5)/n,q=(j*n+i)*4,h=hash(i,j,5),a=field(u,v,4,63),b=field(u,v,13,32),c=field(u,v,37,8),f=field(u,v,7,92);let r,g,B,t,roughness;
  if(k==='ore'){const fold=Math.sin(6.283*(u*3+v*5+.42*a+.23*b));const fracture=(1-Math.abs(fold))**8;const light=(a*.31+b*.26+c*.24+h*.19);r=64+light*99+fracture*37;g=r*.97;B=r*.95;t=(light*.77+fracture*.23);roughness=212+15*b;}
  else{const col=Math.floor(u*2),row=Math.floor(v*4),X=frac(u*2),Y=frac(v*4),dx=Math.min(X,1-X),dy=Math.min(Y,1-Y),edge=Math.min(dx,dy*.5), seams=edge<.012,bevel=edge<.029,fasten=Math.hypot((dx-.062),(dy-.094)*.5),pan=hash(col,row,3);let lift=0;
   const chipped=(1-Math.abs(Math.sin(2*Math.PI*(u*3-v*4+a*.76))))**16;
   const score=115+50*a+21*b+(h-.5)*12+pan*15+chipped*(c>.44?21:4)-(1-f)**2*37+(seams?-68:bevel?22:0);
   const grille=pan>.73&&X>.12&&X<.86&&Y>.25&&Y<.73,groove=grille&&frac(X*15)<.31;
   const lip=fasten<.019?(((X>.5)!==(Y>.5))?19:-42):0;
   const rust=sat((.38-f)*3.2,0,.8)+((edge<.06&&b>.54)?(.23+c*.22):0);
   r=score+20*rust+lip;g=score*.975-14*rust+lip;B=score*.94-24*rust+lip;
   if(groove){r-=42;g-=42;B-=44;lift=-.20;}
   t=.45+.075*b+.046*c+.027*h+(seams?-.32:bevel?.10:0)+lift+(lip/215);
   roughness=sat(148+59*f+27*rust-(bevel?22:0)-chipped*19,78,243);
  }
  color[q]=sat(r,0,255);color[q+1]=sat(g,0,255);color[q+2]=sat(B,0,255);color[q+3]=255;height[q/4]=t;rough[q]=rough[q+1]=rough[q+2]=roughness;rough[q+3]=255;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=(y*n+x)*4,s=(a,b)=>height[((y+b+n)%n)*n+(x+a+n)%n],dx=(s(-1,0)-s(1,0))*(k==='ore'?2.35:2),dy=(s(0,-1)-s(0,1))*2,d=1/Math.hypot(dx,dy,1);norm[q]=128+127*d*dx;norm[q+1]=128+127*d*dy;norm[q+2]=128+127*d;norm[q+3]=255;}
 return {map:texture(T,color,n,true),normalMap:texture(T,norm,n),roughnessMap:texture(T,rough,n)};}
 return {deck:block('deck'),rock:block('ore')};}
// Signed strips of brushed floor paint: these outline equipment and expansion joints only.
export function fitSurfacePass(T,{low,root,rooms,m,SHELL,inside,wx,wz,wh,BUV,CUV,bar,line,meshDeck,fittedBooths=false}){
 const wear=(i,a,b,opts={})=>{const [u,v]=a,[U,V]=b,len=Math.hypot(U-u,V-v),t=(s)=>[u+(U-u)*s/len,v+(V-v)*s/len];for(let q=0;q<len-.25;){const h=hash(Math.round(u+q),Math.round(v),i),e=Math.min(len,q+3+h*8);bar(i,opts.mat||'ochre',t(q),t(e),opts.y||.055,.019,opts.width||.10);q=e+.32+h*1.9;}};
 const frame=(i,u,v,U,V)=>{const a=[[u,v],[U,v],[U,V],[u,V],[u,v]];for(let j=1;j<a.length;j++)wear(i,a[j-1],a[j]);};
 frame(2,347,258,407,377);frame(2,261,218,487,550);frame(1,115,365,212,493);
 for(const a of [[541,354,612,398],[648,291,730,379],[550,509,607,576],[655,501,708,588],[728,510,797,575]])frame(3,...a);
 // Parallel streaks with missing bits under the load; no arrows, no blue guide in game.
 for(const [i,u,v,U,V] of [[2,337,216,337,554],[2,418,217,418,551],[1,152,352,152,493],[1,187,351,187,492],[3,539,301,539,582],[3,746,277,746,514]])wear(i,[u,v],[U,V],{mat:'underseam',width:.18,y:.037});
 // In the source the arena is concentric, not a rectangular grid across a grey disk.
 const c=[1236,378],pt=(a,r)=>[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r*1.08];
 for(const [ri,ro] of [[41,42],[75,76],[117,118],[153,155]])for(let j=0;j<68;j++){const a=j*Math.PI/34,b=(j+1)*Math.PI/34;meshDeck(6,[pt(a,ri),pt(b,ri),pt(b,ro),pt(a,ro)],()=>.047,j%9===1?'ochre':'underseam');}
 for(let k=0;k<32;k++){const a=k*Math.PI/16;bar(6,'underseam',pt(a,48),pt(a,156),.032,.024,.10);if(k%2===0){wear(6,pt(a-.016,121),pt(a-.016,150),{width:.13});const w=pt(a,157);BUV(6,'ochre',...w,.07,1.3,.032,1.3);}}
 // Fittings/light pools read at their pixel location on the plan; single batched overlay per sector.
 const marked=[[],[[175,312],[229,317],[231,386],[225,507],[174,505],[92,447],[91,380]],[[235,200],[281,198],[381,123],[470,196],[516,207],[515,389],[516,569],[468,582],[382,634],[279,582]],[[535,160],[645,253],[728,324],[782,238],[790,394],[772,650],[709,636],[546,650],[551,594]],[[633,104],[785,103],[706,166]],[[832,240],[989,142],[1040,133],[983,234],[1040,411],[1042,553],[855,575],[1041,630],[838,646]],[[1106,233],[1079,297],[1076,368],[1146,495],[1241,557],[1339,510],[1401,404],[1238,618]],[[1488,309],[1484,393],[1477,409]]];
 const size=48,data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const dx=(x+.5)/size*2-1,dy=(y+.5)/size*2-1,k=(y*size+x)*4,v=Math.max(0,1-Math.hypot(dx,dy));data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(255*v*v*(.80+.20*v));}
 const grad=texture(T,data,size);grad.wrapS=grad.wrapT=T.ClampToEdgeWrapping;const spill=new T.MeshBasicMaterial({map:grad,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,blending:T.AdditiveBlending,vertexColors:true,side:T.DoubleSide,toneMapped:false});
 let tris=0,draw=0;
 function bake(i,polys){const pos=[],tc=[],co=[],ix=[];for(const [u,v,y,rx,ry,c] of polys){const n=pos.length/3,colour=new T.Color(c);for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(wx(v+dy*ry),y,wz(u+dx*rx));tc.push((dx+1)/2,(dy+1)/2);co.push(colour.r,colour.g,colour.b);}ix.push(n,n+1,n+2,n,n+2,n+3);}if(!ix.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(tc,2));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.setIndex(ix);const ob=new T.Mesh(g,spill);ob.renderOrder=1;rooms[i].add(ob);tris+=ix.length/3;draw++;}
 marked.forEach((ls,i)=>{const spots=[];for(const [u,v] of ls){const y=wh(u,v),h=i===2?4.7:i===5?1.4:i===6?3.9:2.1;
  // Lens up and a little visible glass rim beneath, die-cast body and end protectors.
  BUV(i,'dark',u,v,y+h,5.3,.50,3.8);BUV(i,'steel',u,v,y+h+.28,5.5,.10,3.5);BUV(i,'white',u,v,y+h+.34,3.75,.11,1.8);for(const s of [-1,1])BUV(i,'coal',u+2.39*s,v,y+h+.37,.51,.24,3.62);
  if(inside(SHELL[i],u,v)&&i!==5&&i!==0)spots.push([u,v,.102,11,16,0xffeee2]);
 }if(i===2)for(const [u,v] of [[375,293],[360,488],[325,485],[435,355]])spots.push([u,v,.105,21,30,0xffeadc]);if(i===4)for(const [u,v] of [[656,130],[701,131],[760,133]])spots.push([u,v,.09,21,16,0xff65a9]);bake(i,spots);});
 // Lamp hoods, heavy guard rims and box-section supports give the service ledges their
 // direction at plan scale. No transverse member touches the walking strip.
 const ledges=[[2,[[243,209],[282,206],[317,166],[433,166],[459,193],[501,193]],4.4],[2,[[251,573],[289,582],[316,602],[425,602],[451,578],[501,578]],4.4],[2,[[503,206],[503,387]],4.1],[2,[[506,447],[506,574]],4.1],[1,[[230,322],[230,418]],2.25],[3,[[520,204],[520,380]],4.1],[3,[[796,441],[796,586],[774,611],[564,611]],3.2]];
 for(const [i,p,h] of ledges){for(let j=1;j<p.length;j++){const [x,y]=p[j-1],[X,Y]=p[j],dx=X-x,dy=Y-y,d=Math.hypot(dx,dy),nx=-dy/d,ny=dx/d,pp=(t,v)=>[x+dx*t+nx*v,y+dy*t+ny*v];
   for(const a of [-4.25,4.25]){bar(i,'dark',pp(0,a),pp(1,a),h-.37,.85,.58);bar(i,'steel',pp(0,a),pp(1,a),h+.16,.17,.42);bar(i,'ochre',pp(0,a),pp(1,a),h+.28,.08,.105);}
   for(let z=4;z<d-2;z+=7){bar(i,'frame',pp(z/d,-3.95),pp(z/d,3.95),h+.055,.16,.13);if((Math.floor(z/7)%3)===0)bar(i,'steel',pp(z/d,-4.55),pp(z/d,4.55),h-.55,.42,.3);}
 }}
 // The three bridge guards and their folded trusses are constructed on the
 // same surveyed decks in the director and completion pass. Do not overlay
 // a second railing: its offset does not follow the miters at the elbows.
 // Cast pedestals, three tipped service modules and the actual suspended fixture in Assemblage.
 for(const [u,v,U,V] of [[349,264,403,373],[293,453,341,468],[379,486,410,498],[379,386,426,401],[307,511,340,525]]){
  const mid=(u+U)/2,row=(v+V)/2;if(U-u>50){for(const x of (u===349?[U-1]:[u+1,U-1])){BUV(2,'frame',x,row,.50,2.4,.95,V-v);BUV(2,'steel',x,row,1.03,1.2,.10,V-v);}}
  else for(let x=u+3;x<U-1;x+=8.7){
   BUV(2,'coal',x,row,1.20,7.4,2.4,V-v);BUV(2,'steel',x,row,2.43,7.05,.14,V-v-.72);BUV(2,'dark',x,row+.45,2.52,4.9,.12,V-v-4);BUV(2,'ochre',x+2.55,row-2.7,2.61,1.72,.085,1.65);}
 }
 // Deep rectangular recessed security gates and embedded consoles (not extra obstacles).
 for(const [u,v] of [[140,380],[196,380],[145,445],[196,445]]){
  // The actual booths already have jambs, roof and a front bezel. These
  // dark surrounds are useful for the separate auxiliary bays only.
  if(fittedBooths)continue;
  for(const dx of [-5.3,5.3]){
   BUV(1,'dark',u+dx,v,1.34,2.2,2.7,12);BUV(1,'steel',u+dx,v,2.75,2.45,.16,12.3);BUV(1,'lowwhite',u+dx,v-3,2.86,1.7,.065,2.4);
  }
  BUV(1,'frame',u,v+4.9,1.09,12.0,2.17,2.45);
 }
 // Dark framed display cartridges and data lines break up the photographed pink control bank.
 for(const [u,v,rot] of [[647,134,-.65],[658,124,-.43],[674,118,-.20],[690,115,0],[708,115,0],[726,115,0],[743,119,.20],[758,124,.41],[774,135,.67]]){
   const dx=Math.cos(rot),dy=Math.sin(rot),nx=-dy,ny=dx,pt=(a,b)=>[u+dx*a+nx*b,v+dy*a+ny*b];
   const a=pt(-7,-2),b=pt(7,-2),c=pt(7,4.4),d=pt(-7,4.4);meshDeck(4,[a,b,c,d],()=>3.06,'dark');
   meshDeck(4,[pt(-6,-1.7),pt(6,-1.7),pt(6,3.3),pt(-6,3.3)],()=>3.11,'roseMetal');
   for(let k=0;k<4;k++)bar(4,k===0?'lowwhite':'rose',pt(-4.9,-1+k*.96),pt(-2+hash(k,u)*6.5,-1+k*.96),3.14,.029,.10);
 }
 // Thick dark uprights frame the open foundry shaft. The glow remains behind them.
 for(const [u,v,U,V] of [[862,177,869,658],[889,167,892,660],[967,160,965,672],[1005,153,1008,646]]){bar(5,'coal',[u,v],[U,V],-14.9,5.8,1.0);bar(5,'frame',[u+1.4,v],[U+1.4,V],-11.98,.20,.63);}
 for(const [u,v,U,V] of [[839,163,1018,163],[842,643,1018,643],[851,341,1018,338],[853,477,1020,479]]){bar(5,'coal',[u,v],[U,V],-13.1,.90,.64);}
 // Cast outer retaining parapet registered independently of the internal collision shell.
 const parapet=[[0,80],[41,54],[66,60],[92,93],[99,115],[127,132],[146,164],[157,159],[170,145],[238,143],[242,126],[277,87],[480,87],[500,113],[575,113],[578,79],[604,41],[784,41],[818,74],[922,74],[940,99],[960,99],[978,81],[1054,81],[1056,42],[1098,0],[1200,0]],rim2=[[1358,0],[1421,0],[1444,20],[1454,135],[1464,252],[1509,252],[1530,275],[1531,448],[1513,457],[1486,457],[1466,485],[1465,544],[1470,557],[1451,593],[1422,638],[1406,660],[1109,660],[1086,684],[1080,714],[1034,721],[1024,709],[836,710],[810,687],[790,692],[694,691],[681,706],[546,708],[509,703],[494,681],[290,680],[270,670],[226,665],[195,648],[176,625],[152,614],[137,596],[107,588],[97,562],[70,551],[52,532],[44,510],[35,494],[31,462],[30,344],[38,302],[47,286],[27,252],[15,210],[0,194]];
 for(const a of [parapet,rim2])for(let n=1;n<a.length;n++){const p=a[n-1],q=a[n];bar(0,'rock',p,q,-.18,7.5,2.50);bar(0,'frame',p,q,3.54,.34,2.68);const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);for(let t=10;t<len-3;t+=13.5){const x=p[0]+dx*t/len,y=p[1]+dy*t/len;bar(0,'dark',[x-dy*5.5/len,y+dx*5.5/len],[x+dy*5.5/len,y-dx*5.5/len],3.72,.05,.083);}}
 // Bare slatted wall sections above the existing foundry equipment, bronze heat baffles at the hot rim.
 for(const [u,v,U,V] of [[548,212,605,212],[642,267,697,267],[664,587,720,587],[541,578,576,578]]){bar(3,'coal',[u,v],[U,V],2.65,4.4,1.3);bar(3,'steel',[u,v],[U,V],4.94,.27,1.56);for(let k=u+3;k<U;k+=5.5){BUV(3,'trim',k,v+.60,2.93,1.20,3.44,2.2);BUV(3,'ochre',k,v,4.90,1.8,.24,4.8);}}
 for(const [u,v] of [[1114,329],[1340,330],[1125,379],[1338,378],[1185,399],[1268,400],[1229,448],[1160,432],[1310,431]]){const vertical=u<1140||u>1320,dx=vertical?9:20,dy=vertical?20:9;BUV(6,'coal',u,v,.82,dx,1.64,dy);BUV(6,'frame',u,v,1.71,dx+.5,.16,dy+.5);for(let k=-1;k<=1;k++){const a=u+(vertical?0:k*5.8),b=v+(vertical?k*5.8:0);BUV(6,'panel',a,b,1.90,vertical?7.4:5,.25,vertical?5:7.6);BUV(6,'ochre',a+1.5,b-1.6,2.06,1.78,.09,1.76);}}
 // Roof-cut excavation behind the actual surveyed facilities. Avoid the service basements as well as each room.
 const extra=[[[1041,139],[1056,105],[1056,49],[1098,0],[1212,0],[1214,143],[1085,217]],[[1315,0],[1421,0],[1460,31],[1463,280],[1335,184]],[[1074,515],[1145,555],[1380,540],[1442,491],[1426,614],[1376,658],[1103,658]],[[175,488],[520,565],[550,664],[500,673],[208,630],[172,564]]];
 const rockPos=[],rockUV=[],rockCol=[],ids=[],grid=low?18:13,nx=Math.ceil(1620/grid)+1,ny=Math.ceil(850/grid)+1;
 for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){const u=-48+(k+(hash(k,j,1)-.5)*.49)*grid,v=-58+(j+(hash(k,j,2)-.5)*.46)*grid;const a=hash(k,j,3),b=field((u+64)/1720,(v+74)/950,9,24),ridge=Math.sin(u*.023+v*.061+b*5);rockPos.push(wx(v),-6.0+b*3.4+ridge*1.45+a*2.35,wz(u));rockUV.push(u*.031,v*.031);const t=.48+b*.40+a*.24;rockCol.push(t*.99,t*.95,t*.92);}
 const voids=[...SHELL,...extra];for(let j=0;j<ny-1;j++)for(let k=0;k<nx-1;k++){const u=-48+(k+.5)*grid,v=-58+(j+.5)*grid;if(voids.some(p=>inside(p,u,v)))continue;const a=j*nx+k;ids.push(a,a+nx,a+1,a+1,a+nx,a+nx+1);}
 const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(rockPos,3));rg.setAttribute('uv',new T.Float32BufferAttribute(rockUV,2));rg.setAttribute('color',new T.Float32BufferAttribute(rockCol,3));rg.setIndex(ids);rg.computeVertexNormals();const ro=new T.Mesh(rg,m.cutrock);ro.name='Schiste du massif excavé';root.add(ro);tris+=ids.length/3;draw++;
 // Thermal glints in the pit terminate beneath the three existing spans. The orange region
 // fades to smoked rock at either side rather than reading as a solid flat stripe.
 const flames=[];for(const [u,v,r,t] of [[929,656,62,64],[933,582,40,67],[924,496,37,75],[922,397,32,98],[919,282,23,60]]){flames.push([u,v,-20.01,r,t,0xff6a20],[u,v,-19.99,r*.48,t*.79,0xffb36e]);}bake(5,flames);
 return {draw,triangles:tris};}
// A second UV set registers the large, non-repeating indirect light and selected oxide
// spots to each bay. The normal/roughness channel retains world-scale tread detail.
export function surveyDeck(T,low){const w=low?768:1152,h=low?384:576,b=new Uint8Array(w*h*4),cx=1236,cy=378;
 const rgb=[[93,91,89],[101,103,107],[104,99,102],[98,90,86],[100,91,100],[88,87,88],[106,102,105],[100,101,103]];
 const casts=[[295,337,20,10],[465,275,14,9],[465,530,16,12],[375,322,24,46],[318,406,18,8],[423,396,19,7],[314,521,18,9],[412,501,26,12],[575,277,19,20],[542,403,7,30],[703,364,18,13],[680,553,18,24],[746,542,19,22],[776,540,17,19],[630,396,7,14],[631,532,7,30],[706,120,67,13],[140,376,10,7],[196,375,9,7],[161,453,12,16],[1186,405,13,9],[1271,407,12,8],[1289,177,34,40],[1341,331,11,15],[1120,334,12,14],[1239,451,16,8]];
 const lamps=[[34,134,24,20,1],[96,288,18,23,1],[163,421,41,37,0],[174,312,30,17,0],[371,291,34,38,0],[360,491,24,64,0],[424,343,18,32,0],[565,317,31,42,1],[593,345,46,25,1],[631,396,24,33,1],[631,472,20,26,1],[630,552,27,64,1],[698,137,47,37,2],[1228,384,79,80,2],[1295,192,46,66,2],[1485,397,14,44,1]];
 const zone=(u,v)=>u<145&&v<311?0:u<242?1:u<517?2:u<812?(v<201&&u>617?4:3):u<1041?5:u<1448?6:7;
 const ell=(u,v,x,y,a,b)=>((u-x)/a)**2+((v-y)/b)**2;
 for(let j=0;j<h;j++){const v=(j+.5)*768/h,scan=casts.filter(t=>Math.abs(v-t[1])<t[3]*2.05),gl=lamps.filter(t=>Math.abs(v-t[1])<t[3]*2);
 for(let i=0;i<w;i++){const u=(i+.5)*1536/w,z=zone(u,v),idx=(j*w+i)*4,V=(v+64)/1001,U=(u+47)/1777,coarse=field(U,V,17,51),f=field(U,V,59,12),mid=field(U,V,112,13),speck=(hash(i,j,412)-.5)*5;
  const row=Math.floor(v/28),y=frac(v/28),x=frac(u/16+((row%3)*.125)),dist=Math.min(Math.min(x,1-x)*16,Math.min(y,1-y)*28),panel=hash(Math.floor(u/16+((row%3)*.125)),row,441),a=rgb[z];
  let l=(coarse-.5)*26+(f-.5)*9+(mid-.5)*8+speck+(panel-.5)*8,amber=0,rose=0;
  if(dist<.54)l-=13;else if(dist<1.28)l+=5;
  for(const [x,y,a,b] of scan){const d=ell(u,v,x+1.6,y+3.5,a,b);if(d<4.1)l-=25*(1-Math.sqrt(d)*.48)**2;}
  for(const [x,y,a,b,col] of gl){const d=ell(u,v,x,y,a,b);if(d>=3.9)continue;const s=(1-Math.sqrt(d)*.5)**3;l+=(col===0?37:16)*s;if(col===1)amber+=s;else if(col===2)rose+=s;}
  const chip=Math.max(0,(mid-.64)*2)*Math.max(0,(coarse-.48)*2.5),ochre=chip*(z===3?1:.45);
  if(z===6){const r=Math.hypot(u-cx,(v-cy)/1.08);if(r>158)l-=12;else l+=3*Math.cos(r*.17);}
  b[idx]=sat(a[0]+l+15*ochre+20*amber+10*rose,5,222);b[idx+1]=sat(a[1]+l-7*ochre+4*amber-2*rose,4,220);b[idx+2]=sat(a[2]+l-13*ochre-7*amber+5*rose,4,220);b[idx+3]=255;
 }}const t=new T.DataTexture(b,w,h);t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.channel=1;t.needsUpdate=true;return t;}
// The column is cut off by the top of the orthographic drawing. Stretch only its visible
// shaft, above the eight-segment footing. This does not change the walkable circumference.
export function registerPillar(T,obj,grain){const remap=y=>y<=2?y:y<5?2+(y-2)*1.5:6.5+(y-5)*6.85;
 for(const body of obj.children){const g=body.geometry,p=g.attributes.position,n=g.attributes.normal,uv=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=sm(sat((y-1.6)/5.5,0,1)),a=1+1.12*t,h=remap(y);p.setXYZ(i,x*a,h,z*a);uv.push(Math.atan2(z,x)/(2*Math.PI)*8,h*.062);if(y>5){const x=n.getX(i)/a,ny=n.getY(i)/6.85,z=n.getZ(i)/a,l=Math.hypot(x,ny,z)||1;n.setXYZ(i,x/l,ny/l,z/l);}}
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));p.needsUpdate=n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();if(body.material.emissiveIntensity>2){body.material.emissiveIntensity=body.name.includes('filament')?2.45:1.75;}else{body.material.map=grain;body.material.roughness=Math.max(.44,body.material.roughness);body.material.metalness=Math.min(.72,body.material.metalness);}}
 const geo={p:[],uv:[],i:[]},seg=16,tau=2*Math.PI;
 function course(bottom,top,r0,r1,coverage,limit=seg){for(let j=0;j<limit;j++){const a=j/seg*tau+.025,b=(j+coverage)/seg*tau,s=geo.p.length/3;
  for(const [a0,y,r] of [[a,bottom,r0],[b,bottom,r0],[a,top,r1],[b,top,r1]]){geo.p.push(Math.cos(a0)*r,y,Math.sin(a0)*r);geo.uv.push(a0/Math.PI*5,y*.093);}geo.i.push(s,s+2,s+1,s+1,s+2,s+3);}}
 // Open sided armour, not a closed top: the visible upper shell is dark; light passes through its slots.
 course(10,18,8.7,8.0,.62);course(20,24,7.8,8.1,.94);course(69,73,7.9,8.3,.96);course(75,84,8.18,7.75,.65);course(86,93,7.7,8.68,.94);course(94,149,8.60,8.28,.82);course(151,168,8.29,8.25,.78);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(geo.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(geo.uv,2));g.setIndex(geo.i);g.computeVertexNormals();const mat=new T.MeshStandardMaterial({color:0x433d45,map:grain,metalness:.50,roughness:.65,side:T.DoubleSide});const mesh=new T.Mesh(g,mat);mesh.name='Blindage ajouré du pilier, sommet ouvert';obj.add(mesh);return geo.i.length/3;}
