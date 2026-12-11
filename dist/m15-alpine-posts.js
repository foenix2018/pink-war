const PREFIX=/^(access|security|arena|evac)-shelter-/;
export const POST_INTERIORS=Object.freeze({
 'arena-shelter--1':{use:'secours',cladding:'wallEnamel',skirt:'wallBlueGrey',roof:'dark',light:0xd9edff},
 'arena-shelter-1':{use:'radio',cladding:'wallCement',skirt:'wallPanelGraphite',roof:'dark',light:0xffe6c6},
 'evac-shelter--1':{use:'accueil',cladding:'wallFibre',skirt:'wallBlueGrey',roof:'steel',light:0xffe0b3},
 'evac-shelter-1':{use:'reserve',cladding:'wallWorkshop',skirt:'wallPanelGraphite',roof:'steel',light:0xe6f3ff},
});

export const isAlpinePost=p=>PREFIX.test(p.id);
export const isAlpineWindow=p=>isAlpinePost(p)&&p.id.endsWith('-south');
export function alpinePostWindow(wall){
 const w=2.42,h=.83,base=1.48;
 const side=(wall.w-w)/2;
 return {x:wall.x,y:wall.y+base+h/2,z:wall.z,w,h,
  bands:[[-(w+side)/2,wall.h/2,side,wall.h],[(w+side)/2,wall.h/2,side,wall.h],[0,base/2,w,base],[0,(wall.h+base+h)/2,w,wall.h-base-h]]};
}

export function buildAlpinePosts(T,plan,{mats,mesh,box,beam,light}){
 const surfaces=[],panes=[],interiors={};
 const tint=new T.MeshPhysicalMaterial({color:0x9ed0e4,roughness:.2,metalness:.08,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide});
 const add=(g,m,x,y,z)=>{surfaces.push(g);return mesh(g,m,x,y,z);};
 const posts=plan.shelters.filter(isAlpinePost);
 for(const p of posts){
  const {x,y,z,w,d}=p,door=plan.doors.find(d=>d.id===p.id+'-door'),side=door.side,
   finish=POST_INTERIORS[p.id],guard=p.room==='security',pitch=finish?(p.room==='evac'?.22:.30):(guard?.26:.20),half=d/2+.24,
   eaveY=y+3.68,ridgeY=eaveY+Math.tan(pitch)*half,front=door.x;
  for(const s of [-1,1]){
   const roof=add(new T.BoxGeometry(w+.48,.13,half/Math.cos(pitch)+.075),mats[finish?.roof||(guard?'dark':'steel')],x,(eaveY+ridgeY)/2,z+s*half/2);
   roof.rotation.x=s*pitch;roof.name='Abri alpin / pan de toiture';
   for(const dx of [-2.73,-1.82,-.91,0,.91,1.82,2.73]){
    beam([x+dx,ridgeY+.088,z],[x+dx,eaveY+.088,z+s*half],.035,guard?'steel':'dark');
   }
   box(x,eaveY-.008,z+s*half,w+.40,.122,.103,'dark');
  }
  box(x,ridgeY+.042,z,w+.49,.122,.224,'steel');
  for(const s of [-1,1]){
   const g=new T.BufferGeometry(),pts=[0,eaveY-y,-half,0,eaveY-y,half,0,ridgeY-y,0];
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(s>0?[0,2,1]:[0,1,2]);g.computeVertexNormals();
   g.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,1,1],2));
   add(g,mats[finish?.roof||(guard?'dark':'steel')],x+s*(w/2+.132),y,z);
  }
  // Thin antiskid floor follows the already level booth foundation; no raised threshold.
  const floor=new T.PlaneGeometry(w-.23,d-.23),uv=floor.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w-.23)/1.8,uv.getY(i)*(d-.23)/1.8);
  add(floor,mats.grate,x,y+.012,z).rotation.x=-Math.PI/2;
  // Existing sliding door stays untouched; only add fixed rain and strike protection.
  for(const q of [-1,1]){
   box(front+side*.094,y+1.50,z+q*1.65,.147,3,.170,guard?'dark':'steel');
   box(front+side*.090,y+.48,z+q*1.65,.177,.153,.187,'yellowPaint');
   box(x+q*(w/2-.16),y+.07,z+d/2+.008,.251,.205,.251,'steel');
  }
  box(front+side*.18,y+3.45,z,.462,.119,3.55,'steel');
  box(front+side*.214,y+3.37,z,.194,.090,.937,'dark');
  box(front+side*.211,y+3.315,z,.114,.035,.802,'warm');
  light(front+side*.4,y+3.02,z,0xffd49d,guard?12:10,6.2);
  const win=alpinePostWindow(plan.walls.find(w=>w.id===p.id+'-south'));
  for(const [u,v,w,h] of win.bands)box(x+u,y+v,win.z,w,h,.28,'concrete');
  for(const q of [-1,1]){
   box(x,win.y+q*win.h/2,win.z,win.w+.106,.097,.325,'steel');
   box(x+q*win.w/2,win.y,win.z,.091,win.h,.318,'steel');
  }
  box(x,win.y,win.z,.078,win.h,.321,'dark');
  for(const q of [-1,1]){
   const pane=add(new T.PlaneGeometry(win.w/2-.081,win.h-.08),tint,x+q*win.w/4,win.y,win.z);
   pane.name='Abri alpin / vitrage renforcé';panes.push(pane);
  }
  if(finish){
   // Inner faces only: stop at the pane and leave the original sliding doorway untouched.
   const back=x-side*(w/2-.157),north=z-d/2+.157,south=win.z-.157;
   const sk=finish.skirt,cl=finish.cladding;
   for(const [a,b] of [[.092,1.05],[1.112,3.239]]){
    const material=a<1?sk:cl,h=b-a,cy=y+(a+b)/2;
    box(back,cy,z,.032,h,d-.31,material);
    box(x,cy,north,w-.36,h,.032,material);
   }
   box(x,y+.767,south,w-.36,1.35,.032,sk);
   box(x,y+2.797,south,w-.36,.91,.032,cl);
   for(const s of [-1,1]){
    const panel=(w-.36-win.w-.12)/2;
    box(x+s*(win.w/2+.06+panel/2),win.y,south,panel,win.h,.032,cl);
   }
   box(back+side*.019,y+1.079,z,.030,.044,d-.34,'steel');
   box(x,y+1.079,north+.020,w-.38,.044,.030,'steel');
   box(x,y+1.079,south-.020,w-.38,.044,.030,'steel');
   // Functional back-wall fittings remain within the player's wall clearance.
   const wallX=back+side*.037;
   const fix=(u,v,w,h,m,depth=.038,layer=0)=>box(wallX+side*layer,y+v,z+u,depth,h,w,m);
   for(const u of [-1.52,1.52]){
    fix(u,2.184,.031,2.038,sk,.012);
    for(const v of [1.32,2.18,3.051])fix(u,v,.047,.047,'steel',.016,.005);
   }
   if(finish.use==='secours'){
    fix(0,1.86,1.58,.74,'wallBlueGrey',.07);
    for(const k of [-1,1]){
     fix(k*.378,1.86,.712,.64,'wallEnamel',.043,.044);
     fix(k*.10,1.83,.026,.13,'steel',.032,.073);
    }
    fix(-.39,1.88,.085,.272,'redPaint',.006,.068);
    fix(-.39,1.88,.253,.086,'redPaint',.006,.073);
   }else if(finish.use==='radio'){
    fix(0,1.92,1.78,.76,'steel',.07);
    fix(-.195,2.01,1.23,.47,'polymer',.036,.051);
    fix(.63,1.91,.263,.583,'dark',.038,.052);
    for(let i=0;i<6;i++)fix(.63,1.707+i*.077,.147,.025,i===4?'blue':'steel',.012,.077);
    for(let i=0;i<7;i++)fix(-.645+i*.148,2.00,.075,.035+(i%3)*.035,'blue',.012,.075);
    beam([wallX+side*.05,y+2.31,z+.66],[wallX+side*.05,y+3.26,z+.66],.040,'dark','cyl');
    fix(.66,2.85,.109,.04,'steel',.067,.02);
   }else if(finish.use==='accueil'){
    fix(0,1.87,1.60,.91,'steel',.06);
    fix(0,1.87,1.49,.79,'wallEnamel',.026,.041);
    for(const u of [-.47,0,.47]){
     fix(u,2.116,.365,.061,'wallBlueGrey',.012,.059);
     for(const v of [1.97,1.84,1.71,1.58])fix(u,v,.316,.012,'wallBlueGrey',.009,.057);
    }
   }else{
    fix(0,1.86,2.55,.55,'steel',.055);
    fix(0,1.86,2.32,.414,'wallPanelGraphite',.031,.042);
    for(const k of [-1,1])for(const u of [.15,.34,.53,.72,.91,1.1]){
     fix(k*u,1.94,.054,.072,'dark',.012,.063);
     fix(k*u,1.79,.054,.072,'dark',.012,.063);
    }
    fix(-.68,1.934,.21,.091,'yellowPaint',.020,.075);
    fix(.69,1.784,.22,.091,'wallEnamel',.020,.075);
   }
   // Visible ceiling clips and feed terminate directly in the luminaire.
   for(const dz of [-.61,.61])box(x,y+3.352,z+dz,.126,.112,.166,'steel');
   box(x,y+3.274,z,.229,.077,1.56,'dark');
   box(x,y+3.231,z,.148,.019,1.390,finish.use==='accueil'?'warm':'white');
   beam([x,y+3.337,z-.65],[x,y+3.337,north+.08],.034,'dark','cyl');
   box(x,y+3.329,north+.065,.142,.135,.121,'polymer');
   light(x,y+2.86,z,finish.light,16,6.1);
   interiors[p.id]=finish.use;
  }
  if(finish){
   for(const zSide of [-1,1]){
    const face=z+zSide*(d/2+.155);
    box(x,y+.224,face,w-.08,.353,.071,'dark');
    box(x,y+3.242,face,w-.084,.144,.065,'steel');
    for(const u of [-2.67,2.67])box(x+u,y+1.79,face,.118,2.78,.100,'steel');
   }
  }
  // Run the outside conduit down from the roof and into an enclosed utility box.
  const cz=z+d/2+.176,cx=x-side*(w/2-.39);
  box(cx,y+1.096,cz,.291,.421,.145,'dark');
  beam([cx,y+1.31,cz],[cx,y+3.55,cz],.049,'steel','cyl');
  for(const h of [1.71,2.48,3.27])box(cx,y+h,cz,.113,.055,.064,'steel');
 }
 return {stats:{posts:posts.length,panes:panes.length,interiors},dispose(){for(const g of surfaces)g.dispose();tint.dispose();}};
}
