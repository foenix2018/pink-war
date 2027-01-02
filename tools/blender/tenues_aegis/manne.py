# mannequins continus (rest) : union voxel du corps + tête, lissée, puis quads ; poids repris du corps d'origine
import bpy,sys,os,numpy as np
sys.path.insert(0,'/home/user/pink-war/tools/blender');sys.argv=sys.argv[:1]+sys.argv[1:]
import importlib.util
sp=importlib.util.spec_from_file_location('hr','/home/user/pink-war/tools/blender/human_roster.py');hr=importlib.util.module_from_spec(sp);sp.loader.exec_module(hr)
R='/home/user/microsoft/microsoft-rocketbox/Assets/Avatars/'
def charge(path):
    hr.reset();n=path.split('/')[-1];f=R+path+'/Export/'+n+'.fbx';a,m=hr.import_rocketbox(f);hr.normalize(a,m);return a,m
if __name__=='__main__':
  for sx,p in(('m','Adults/Male_Adult_09'),('f','Adults/Female_Adult_01'),('g','Adults/Female_Adult_07')):
    a,ms=charge(p)
    for o in ms:print(sx,o.name,len(o.data.polygons),[m.name for m in o.data.materials],np.array([o.matrix_world@v.co for v in o.data.vertices]).min(0).round(2),np.array([o.matrix_world@v.co for v in o.data.vertices]).max(0).round(2))
    o=max(ms,key=lambda o:len(o.data.polygons));bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'src-{sx}.blend'))
