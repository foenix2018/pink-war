// Un seul dessin pour les textures de repos du GLB et les trois instruments du navigateur.
const pink='#ff54a8',blue='#6be4ff',white='#eafaff',dim='#83a5bc',dark='#050c17';
const pi=Math.PI;
const two=n=>String(n).padStart(2,'0');
export const faces={Vol:[704,384],Radar:[384,336],Armes:[384,336]};
function instrument(g,w,h){
 function rect(x,y,a,b,color){g.fillStyle=color;g.fillRect(x,y,a,b)}
 function line(x,y,a,b,color,width=2){
  g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function arc(x,y,r,start,end,color,width=2){
  g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function text(str,x,y,px,color=white,align='center'){
  g.font='bold '+px+'px Arial, sans-serif';g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y);
 }
 function scale(x,y,l,h,n,f,c){
  for(let i=0;i<n;i++)rect(x+i*l/n,y,l/n-4,h,i<n*f?c:'#263b4e');
 }
 function triangle(x,y,r,c){
  g.beginPath();g.moveTo(x,y-r);g.lineTo(x-r*.77,y+r*.59);g.lineTo(x,y+r*.27);g.lineTo(x+r*.77,y+r*.59);
  g.fillStyle=c;g.fill();
 }
 function start(){
  const gradient=g.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,'#14283b');gradient.addColorStop(.6,'#08101f');gradient.addColorStop(1,'#090d19');
  g.fillStyle=gradient;g.fillRect(0,0,w,h);
 }
 function horizon(s){
  const x=352,y=190;
  g.save();
  g.beginPath();g.arc(x,y,131,0,pi*2);g.clip();
  g.translate(x,y);g.rotate(-s.bank);
  g.translate(0,s.elevation*230);
  const a=g.createLinearGradient(0,-140,0,140);
  a.addColorStop(0,'#123963');a.addColorStop(.48,'#307f9d');a.addColorStop(.5,'#72d7ee');
  a.addColorStop(.505,'#562646');a.addColorStop(1,'#241730');
  rect(-205,-205,410,410,a);line(-156,0,156,0,white,4);
  for(let j=-4;j<=4;j++){
   if(!j)continue;
   const y=j*24,l=j%2?25:53;
   line(-l,y,l,y,'#bdeeff',2.4);
   if(j%2===0)text(Math.abs(j)*5,l+18,y,17,white);
  }
  g.restore();
  arc(x,y,133,0,2*pi,'#7dc1d4',2.5);
  for(let i=-6;i<=6;i++){
   const a=i*pi/18,r=i%3?149:156;
   line(x+139*Math.sin(a),y-139*Math.cos(a),x+r*Math.sin(a),y-r*Math.cos(a),white,i%3?2:4);
  }
  g.save();g.translate(x,y);g.rotate(-s.bank);triangle(0,-128,10,pink);g.restore();
  for(const d of [-1,1]){
   for(const [color,width] of [[dark,12],[pink,7]]){
    line(x+d*100,y,x+d*43,y,color,width);line(x+d*43,y,x+d*24,y+16,color,width);
   }
  }
  arc(x,y,7,0,pi*2,white,5);
  for(const d of [-1,1]){
   const left=d<0,n=left?Math.round(s.speed*(s.knots?1.943844:3.6)):s.altitude.toFixed(1),xx=left?94:w-94;
   text(left?'VITESSE':'ALTITUDE',xx,66,28,blue);
   rect(xx-85,139,170,96,'#040912');line(xx-85,139,xx+85,139,blue,3);
   line(xx-85,235,xx+85,235,blue,3);
   text(n,xx,190,n.toString().length>3?69:83);
   text(left?(s.knots?'kt':'km/h'):'m',xx,268,30,dim);
   for(let j=-5;j<=5;j++){
    const u=d*166+x;
    const k=188+j*22+(left?s.speed*(s.knots?1.943844:3.6):s.altitude)%1*22;
    line(u,k,u+d*(j%2?6:14),k,dim,3);
   }
  }
  rect(0,0,w,37,'#080e19');
  const course=(Math.round(-s.heading*180/pi)%360+360)%360;
  for(let i=-5;i<=5;i++){
   if(i===0)continue;
   const x=352+i*61;
   line(x,5,x,15,dim,3);text((course+i*10+360)%360,x,27,17,dim);
  }
  text(String(course).padStart(3,'0')+'°',352,21,34,white);
  rect(0,330,w,54,dark);
  text('TRN',18,356,24,dim,'left');
  for(let i=0;i<4;i++)rect(84+i*20,345,13,22,s.altitude<.28?'#68ffbd':s.altitude<1.18?pink:'#35455f');
  text((s.climb>0?'+':'')+s.climb.toFixed(1)+' m/s',346,356,28,white);
  text('RPM',486,356,22,dim,'left');scale(552,347,134,18,10,s.rpm,blue);
 }
 function radar(s){
  const x=192,y=188,r=126;
  text('RADAR',20,29,30,blue,'left');text(s.range+' m',362,29,27,white,'right');
  line(15,51,w-15,51,'#38627b');
  for(let i=1;i<=3;i++)arc(x,y,r*i/3,0,2*pi,i===3?'#689ab7':'#30516c',i===3?3:2);
  for(let j=0;j<12;j++){
   const a=j*pi/6;
   line(x+Math.sin(a)*r,y+Math.cos(a)*r,x+Math.sin(a)*(r-10),y+Math.cos(a)*(r-10),blue,2);
  }
  line(x-r,y,x+r,y,'#396477');line(x,y-r,x,y+r,'#396477');
  for(const d of [-1,1])line(x,y,x+d*80,y-98,'#3b7289');
  const a=s.sweep;
  g.beginPath();g.moveTo(x,y);g.arc(x,y,r,a-.65,a);g.closePath();g.fillStyle='#52dbff25';g.fill();
  line(x,y,x+r*Math.cos(a),y+r*Math.sin(a),blue,2);
  for(const target of s.echoes){
   const u=target.lateral/s.range*r,v=target.forward/s.range*r;
   if(Math.hypot(u,v)>r)continue;
   rect(x+u-6,y-v-6,12,12,pink);
   if(target.locked)arc(x+u,y-v,13,0,2*pi,white,3);
  }
  triangle(x,y,15,white);
  text('G',31,y,21,dim);text('D',350,y,21,dim);
 }
 function weapons(s){
  text('CANONS',20,29,30,pink,'left');text('× 2',359,29,28,white,'right');
  line(15,51,w-15,51,'#5d344e');
  for(const d of [-1,1]){
   const y=d<0?102:172;
   text(d<0?'G':'D',39,y,35,white);
   scale(70,y-13,198,26,12,s.power,s.overheated?'#ffa36e':pink);
   text(Math.round(s.power*100)+'%',367,y,28,white,'right');
  }
  rect(17,216,350,55,s.overheated?'#652933':s.armed?'#123844':'#1f2c3d');
  text(s.overheated?'REFROIDISSEMENT':s.armed?'PRÊTS':'SÉCURITÉ',192,245,s.overheated?26:32,s.overheated?'#ffc791':s.armed?blue:dim);
  text('IMPACTS',21,301,25,dim,'left');text(two(s.hits),360,303,34,white,'right');
 }
 return {Vol:s=>{start();horizon(s)},Radar:s=>{start();radar(s)},Armes:s=>{start();weapons(s)}};
}
export function instruments(){
 const panels={};
 for(const [name,[width,height]] of Object.entries(faces)){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const draw=instrument(canvas.getContext('2d',{alpha:false}),width,height)[name];
  panels[name]={canvas,draw};
 }
 return panels;
}
export function idle(){
 return {altitude:0,speed:0,heading:0,climb:0,bank:0,elevation:0,sweep:-.55,range:120,echoes:[],power:1,hits:0,armed:false,overheated:false,rpm:0,knots:false};
}
