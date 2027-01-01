"""Generate full-resolution ASTC 4x4 PWT1 textures from the two existing valley GLBs.
Reproducible offline: pip install astc-encoder-py==0.1.12 pillow numpy.
Sources are read only; no changes to original GLB or Blender geometry.
"""
import argparse, gzip, hashlib, io, json, math, struct
from pathlib import Path
import numpy as np
from PIL import Image
from astc_encoder import ASTCConfig,ASTCContext,ASTCImage,ASTCProfile,ASTCSwizzle,ASTCType
def decode(path):
    raw=path.read_bytes()
    if raw[:2]==b'\x1f\x8b': raw=gzip.decompress(raw)
    n=struct.unpack_from('<I',raw,12)[0]
    return json.loads(raw[20:20+n]),raw[28+n:]
def mipmap(a,srgb):
    # Match the hardware 2x2 average in linear light.
    a=np.asarray(a,dtype=np.float32)/255
    h,w=a.shape[:2]
    if srgb:
        c=a[:,:,:3]
        a[:,:,:3]=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    a=a.reshape(max(1,h//2),min(2,h),max(1,w//2),min(2,w),4).mean(axis=(1,3))
    if srgb:
        c=a[:,:,:3]
        a[:,:,:3]=np.where(c<=.0031308,12.92*c,1.055*np.maximum(c,0)**(1/2.4)-.055)
    return np.uint8(np.clip(np.round(a*255),0,255))
def encode(f,prefix,output):
    j,buf=decode(f)
    roles={}
    for m in j['materials']:
        p=m.get('pbrMetallicRoughness',{})
        for k,v in (('normal',m.get('normalTexture')),('albedo',p.get('baseColorTexture')),('mr',p.get('metallicRoughnessTexture'))):
            if v: roles[v['index']]=(m['name'],k)
    out={}
    for it,tex in enumerate(j['textures']):
        im=j['images'][tex.get('source',tex.get('extensions',{}).get('EXT_texture_webp',{}).get('source'))]
        bv=j['bufferViews'][im['bufferView']];off=bv.get('byteOffset',0)
        data=buf[off:off+bv['byteLength']]
        img=Image.open(io.BytesIO(data)).convert('RGBA')
        w,h=img.size
        m,k=roles[it]; srgb=k=='albedo'
        name=f'{prefix}-{it}'
        a0=np.asarray(img).copy();a=a0
        cfg=ASTCConfig(ASTCProfile.LDR_SRGB if srgb else ASTCProfile.LDR,4,4,quality=98)
        ctx=ASTCContext(cfg); swz=ASTCSwizzle.from_str('RGBA')
        levels=[]
        while True:
            hh,ww=a.shape[:2]
            tex=ctx.compress(ASTCImage(ASTCType.U8,ww,hh,data=a.tobytes()),swz)
            assert len(tex)==math.ceil(ww/4)*math.ceil(hh/4)*16
            if len(levels)==0:
                dec=ctx.decompress(tex,ASTCImage(ASTCType.U8,ww,hh),swz)
                restored=np.frombuffer(dec.data,dtype=np.uint8).reshape((hh,ww,4))
                err=restored[:,:,:3].astype(float)-a0[:,:,:3]
                rmse=float(np.sqrt(np.mean(err**2)))
                result={'name':name,'file':im.get('name'),'material':m,'role':k,'width':w,'height':h,'srgb':srgb,'psnr':round(20*math.log10(255/max(rmse,.00001)),2),'rmse_rgb':round(rmse,3),'p99_abs_error':int(np.percentile(np.abs(err),99)),'source_image_sha256':hashlib.sha256(data).hexdigest()}
            levels.append(tex)
            if (hh,ww)==(1,1): break
            a=mipmap(a,srgb)
        body=b''.join(levels)
        header=struct.pack('<4sHHBBBB',b'PWT1',w,h,4,len(levels),int(srgb),0)
        (output/(name+'.pwt.gz')).write_bytes(gzip.compress(header+body,mtime=0))
        result['compressed_gpu_bytes']=len(body)
        result['rgba8_gpu_bytes']=sum(max(1,w>>i)*max(1,h>>i)*4 for i in range(len(levels)))
        print(json.dumps(result,ensure_ascii=False),flush=True);out[name]=result
    return out
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--relief',type=Path,required=True);p.add_argument('--entree',type=Path,required=True);p.add_argument('--output',type=Path,required=True)
    a=p.parse_args();a.output.mkdir(exist_ok=True,parents=True)
    print(json.dumps({**encode(a.relief,'relief',a.output),**encode(a.entree,'entree',a.output)},ensure_ascii=False),flush=True)
