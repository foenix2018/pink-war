"""Recolor the apparel tile only; the two Rocketbox face/hair tiles are untouched."""
import math,sys
from PIL import Image
src,dst,variant=sys.argv[1:]
i=int(variant)
im=Image.open(src).convert('RGBA')
px=im.load()
def smooth(a,b,n):
 t=max(0,min(1,(n-a)/(b-a)))
 return t*t*(3-2*t)
for y in range(im.height):
 for x in range(min(340,im.width)):
  r,g,b,a=px[x,y]
  if a==0:continue
  # The hands (and the cutout collar in the first uniform) share this UV tile.
  # Preserve only warm skin in their known atlas regions, not the old brown cloth.
  skin_area=[(y<155 and (x<73 or x>269)) or (145<x<198 and 205<y<267),
             y>426 and (x<88 or x>250),
             y>364 and (x<95 or x>244)][i]
  skin=smooth(7,28,r-b)*smooth(1,16,g-b)*smooth(70,126,r) if skin_area else 0
  luma=(.2126*r+.7152*g+.0722*b)
  if luma<5:continue
  relief=[30,25,28][i]+67*(luma/255.0)**.74
  weave=2.1*math.sin((x+y*2)*2.12)+1.2*math.sin(y*2.08)+.7*math.sin(.088*x+.051*y+i)
  k=relief+weave
  px[x,y]=tuple(max(0,min(255,round(skin*c+(1-skin)*(k+m)))) for c,m in [(r,-2),(g,0),(b,3)])+(a,)
im.save(dst)
