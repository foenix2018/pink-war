import json,urllib.request,base64
def ev(js): return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(urllib.request.Request('http://127.0.0.1:4194/eval',js.encode()),timeout=100).read())
ids=ev('''(()=>{const m=new Map();window.__M=m;for(const o of window.__L)for(const a of Array.isArray(o.material)?o.material:[o.material])for(const k of ['map','emissiveMap'])if(a[k])m.set(a[k].uuid,a[k]);return [...m.keys()];})()''')
R={}
for n,i in enumerate(ids):
    r=ev('''(id=>{const t=window.__M.get(id),im=t.image;if(!im||!im.width)return null;const w=Math.min(1024,im.width),h=Math.round(im.height*w/im.width),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});if(im.data){if(im.width*im.height*4!==im.data.length)return {w:im.width,h:im.height,avg:[.5,.5,.5,1],src:'data'+im.data.length};c.width=im.width;c.height=im.height;g.putImageData(new ImageData(new Uint8ClampedArray(im.data),im.width,im.height),0,0);}else g.drawImage(im,0,0,w,h);const d=g.getImageData(0,0,c.width,c.height).data;let a=[0,0,0,0];for(let i=0;i<d.length;i+=4){const l=v=>Math.pow(v/255,2.2);a[0]+=l(d[i]);a[1]+=l(d[i+1]);a[2]+=l(d[i+2]);a[3]+=d[i+3]/255;}const n=d.length/4;return {w:im.width,h:im.height,avg:a.map(v=>v/n),flip:t.flipY,src:im.currentSrc||'',png:w*h<700000?c.toDataURL('image/png').split(',')[1]:null};})("%s")'''%i)
    if not r: continue
    if r.get('png'): open(f'map/{n}.png','wb').write(base64.b64decode(r.pop('png')))
    else: r.pop('png',0)
    r['n']=n;R[i]=r
json.dump(R,open('map/maps.json','w'));print(len(ids),len(R))
