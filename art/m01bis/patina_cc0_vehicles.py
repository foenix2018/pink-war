"""Re-encode the four pinned CC0 vehicle models without changing the source geometry.
Usage: python art/m01bis/patina_cc0_vehicles.py SOURCE_DIRECTORY OUTPUT_DIRECTORY.
SOURCE_DIRECTORY contains <slug>-2.glb (Tevy, v1, lod2). Requires Pillow and Node.
"""
import io,json,math,random,struct,subprocess,sys,tempfile
from pathlib import Path
from PIL import Image,ImageFilter
ROOT=Path(__file__).resolve().parents[2]
SRC,OUT=map(Path,sys.argv[1:3])
OUT.mkdir(parents=True,exist_ok=True)
names=('fire-engine','forklift','ambulance','wrecked-sedan')
for i,name in enumerate(names):
 f=SRC/f'{name}-2.glb'
 data=f.read_bytes(); n=struct.unpack_from('<I',data,12)[0]
 j=json.loads(data[20:20+n]); bb=memoryview(data)[28+n:]
 images={im['bufferView']:k for k,im in enumerate(j['images'])}
 colors={j['textures'][p['baseColorTexture']['index']]['extensions']['KHR_texture_basisu']['source']
         for m in j['materials'] if (p:=m.get('pbrMetallicRoughness',{})) and 'baseColorTexture' in p}
 body=j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['extensions']['KHR_texture_basisu']['source']
 out=bytearray()
 def append(b):
  while len(out)%4: out.append(0)
  k=len(out);out.extend(b);return k,len(b)
 def albedo(im,which):
  rnd=random.Random(606+i*711+which)
  w,h=im.size
  levels=[]
  for s in (16,60):
   q=Image.new('L',(s,s));q.putdata([rnd.randrange(256) for _ in range(s*s)])
   levels.append(q.resize((w,h),Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(1.0)))
  p=im.load();large,small=map(lambda x:x.load(),levels)
  for y in range(h):
   for x in range(w):
    r,g,b=p[x,y];lum=.2126*r+.7152*g+.0722*b
    coarse=large[x,y]/255;grain=small[x,y]/255
    dust=max(0,(coarse-.34))* .44+max(0,grain-.62)*.28
    if which!=body:
     t=.80+grain*.16
     p[x,y]=tuple(max(0,min(255,round(c*t+12*dust))) for c in (r,g,b));continue
    grey=.18+max(0,.5-grain)*.8
    rr,gg,bb=(r*(1-grey)+lum*grey,g*(1-grey)+lum*grey,b*(1-grey)+lum*grey)
    if name=='ambulance' and max(r,g)-b>35 and g>r*.79:
     rr,gg,bb=(lum*.56,lum*.61,lum*.44)
    if name=='fire-engine' and r>g*1.35 and r>b*1.25:
     rr,gg,bb=(rr*.81,gg*.81,bb*.79)
    if name=='wrecked-sedan':
     rr,gg,bb=(rr*.86,gg*.84,bb*.81)
    shade=.92+grain*.11-dust*.26
    rust=max(0,coarse*.78+grain*.62-.86)*.38
    p[x,y]=tuple(max(0,min(255,round(c*shade*(1-rust)+stain*rust+pow(dust,2)*19))) for c,stain in zip((rr,gg,bb),(94,66,47)))
  return im
 with tempfile.TemporaryDirectory() as scratch:
  bpath=ROOT/'dist/vendor/addons/libs/basis'
  subprocess.run(['node',str(Path(__file__).with_name('decode_vehicle_ktx.cjs')),str(f),scratch,str(bpath/'basis_transcoder.js'),str(bpath/'basis_transcoder.wasm')],check=True)
  scratch=Path(scratch)
  for bi,v in enumerate(j['bufferViews']):
   if bi in images:
    k=images[bi];im=Image.frombytes('RGBA',tuple(json.loads((scratch/f'{k}.json').read_text())),(scratch/f'{k}.rgba').read_bytes()).convert('RGB')
    if k in colors: im=albedo(im,k)
    stream=io.BytesIO();im.save(stream,'JPEG',quality=84 if k in colors else 91,subsampling=0,optimize=True)
    v['byteOffset'],v['byteLength']=append(stream.getvalue());j['images'][k]['mimeType']='image/jpeg'
   else:
    ext=v.get('extensions',{}).get('EXT_meshopt_compression')
    if ext:
     assert ext['buffer']==0
     p=ext.get('byteOffset',0);ext['byteOffset'],ext['byteLength']=append(bb[p:p+ext['byteLength']])
    if v['buffer']==0:
     p=v.get('byteOffset',0);v['byteOffset'],v['byteLength']=append(bb[p:p+v['byteLength']])
 for t in j['textures']:
  t['source']=t['extensions'].pop('KHR_texture_basisu')['source']
  if not t['extensions']:t.pop('extensions')
 for m in j['materials']:
  e=m.get('extensions',{})
  e.pop('KHR_materials_transmission',None)
  e.pop('KHR_materials_emissive_strength',None)
  m.pop('emissiveFactor',None)
  if not e:m.pop('extensions',None)
  if m['name'] in ('glass','mirror'):
   m.pop('alphaMode',None)
   m['pbrMetallicRoughness']['roughnessFactor']=.42
 for key in ('extensionsUsed','extensionsRequired'):
  j[key]=[x for x in j.get(key,[]) if x not in ('KHR_texture_basisu','KHR_materials_transmission','KHR_materials_emissive_strength')]
 j.pop('animations',None)
 j['asset']['extras']={'author':'Tevy','license':'CC0-1.0','source':f'https://tevy.dev/models/{name}/v1/lod2.glb','changes':'Albedo patina, texture re-encode, static display; source geometry unchanged.'}
 while len(out)%4:out.append(0)
 j['buffers'][0]['byteLength']=len(out)
 js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
 result=struct.pack('<4sII',b'glTF',2,28+len(js)+len(out))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+out
 (OUT/f'{name}-cc0.glb').write_bytes(result)
 print(name,len(result))
