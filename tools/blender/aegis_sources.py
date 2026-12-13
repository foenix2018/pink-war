"""Rebuild the shared material from verified Khronos sample assets. Python 3 + Pillow."""
from pathlib import Path
import json,struct,hashlib,subprocess,sys,random
from io import BytesIO
from PIL import Image,ImageDraw,ImageFont
out=Path(__file__).resolve().parents[2]/'dist/assets/aegis-blender'
cache=Path(sys.argv[1]);cache.mkdir(parents=True,exist_ok=True)
rev='e124e8d8d7330a5372bc2b4d00d39a4a9d7997ea'
atlas=Image.new('RGBA',(1024,1024),'#454452')
rm=Image.new('RGB',atlas.size,(255,160,0))
r=ImageDraw.Draw(rm)
for name,sha,tiles in [
 ('CommercialRefrigerator','ef8da8b144e650c277ac953e6d9e50ac1689ff1ee88c2c5bd9551ae8bccb6065',[(9,0,0,256),(6,256,0,256)]),
 ('WaterBottle','b337e526fd6a162013c2984aeec163f5fbb4f717252724dfc3f3458bd51df94b',[(0,512,0,256)]),
 ('Avocado','ccc9c3ce56423720b09399c2351537207cd5a65f859f9e6e2f30922762f3abd4',[(0,768,0,256)]),
 ('GlassVaseFlowers','faa2e19329961652b585cc62132ef50b1d95dca8a6a2fd63409158e680563761',[(1,0,256,512)])]:
 p=cache/(name+'.glb')
 if not p.exists():subprocess.run(['curl','-fsSL',f'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/{rev}/Models/{name}/glTF-Binary/{name}.glb','-o',str(p)],check=True)
 data=p.read_bytes()
 if hashlib.sha256(data).hexdigest()!=sha:raise ValueError(name)
 end=20+struct.unpack_from('<I',data,12)[0]
 js=json.loads(data[20:end])
 for i,x,y,w in tiles:
  b=js['bufferViews'][js['images'][i]['bufferView']];a=end+8+b.get('byteOffset',0)
  image=Image.open(BytesIO(data[a:a+b['byteLength']]))
  atlas.paste(image.resize((w,w),Image.Resampling.LANCZOS),(x,y))
  r.rectangle((x,y,x+w-1,y+w-1),fill=(255,120,105) if y==0 and x<768 else (255,187,0))
d=ImageDraw.Draw(atlas)
for i,(title,caption,col) in enumerate([('AEGIS','SECOURS  /  07','#a33a3e'),('VESPER','EAU  /  1 L','#277883'),('07','TRANSIT  /  AEGIS','#353c4e'),('RATIONS','JARDINS  /  03','#976738')]):
 x=512+256*(i%2);y=256+256*(i//2)
 d.rectangle((x,y,x+255,y+255),fill=col)
 d.rectangle((x+14,y+16,x+241,y+235),outline='#eadcca',width=4)
 for t,h,size in [(title,110,40 if len(title)>5 else 50),(caption,176,19)]:
  d.text((x+128,y+h),t,font=ImageFont.truetype('DejaVuSans-Bold.ttf',size),anchor='mm',fill='ivory')
 d.line((x+44,y+148,x+212,y+148),fill='#e8cc93',width=4)
colors='252938 515767 b8c1be ecdac2 a2613c b54839 eeb038 356563 193848 65978a d8bc87 915043 723753 c67583 ecebe4 666947 89a754 345633 dc772f 482e2d 998c7d 846f59 4c385b e6b095 2c4059 6aa7c7 e2aa4f 9c9b9e 18191f c74379 7b2729 b6c38a'.split()
rng=random.Random(107)
for i,c in enumerate(colors):
 x=i%8*128;y=768+i//8*64
 rgb=bytes.fromhex(c)
 r.rectangle((x,y,x+127,y+63),fill=(255,108,178) if i in (0,1,2,27) else (255,207 if i in (12,13,15,20,24) else 157,0))
 for u in range(128):
  for v in range(64):
   noise=rng.gauss(0,6)+(6 if i in (12,13,15,20,24) and (u+v)%3==0 else 0)
   atlas.putpixel((x+u,y+v),tuple(max(0,min(255,int(n+noise))) for n in rgb)+(255,))
atlas.save(out/'vie.webp',quality=92,method=6)
rm.save(out/'vie-rm.webp',lossless=True)
