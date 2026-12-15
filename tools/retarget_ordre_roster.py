#!/usr/bin/env python3
"""Retarget the project's established Mixamo clips to the optional ORDRE GLBs."""
import json, math, struct, sys
from pathlib import Path
import numpy as np
import bake_civil_mocap as B
from bake_nox_mocap import Source

ALIAS={'Hips':'Bip01 Pelvis','Spine':'Bip01 Spine','Spine1':'Bip01 Spine1',
       'Spine2':'Bip01 Spine2','Head':'Bip01 Head','Neck':'Bip01 Neck'}
for side,s in [('Left','L'),('Right','R')]:
 for a,b in [('Shoulder','Clavicle'),('Arm','UpperArm'),('ForeArm','Forearm'),
             ('Hand','Hand'),('UpLeg','Thigh'),('Leg','Calf'),('Foot','Foot'),('ToeBase','Toe0')]:
  ALIAS[side+a]='Bip01 '+s+' '+b
PROFILES=[
 [('VIGIE','nox_rifleAim')],
 [('MISE_ABRI','nox_crouchIdle'),('COURSE','nox_sprint')],
 [('VIGIE','nox_rifleAim'),('MISE_ABRI','nox_crouchIdle')],
 [('COURSE','nox_run'),('MISE_ABRI','nox_crouchIdle')],
 [('COURSE','nox_sprint'),('VIGIE','nox_rifleAim')],
 [('COURSE','nox_run'),('VIGIE','nox_rifleAim')],
 [('COURSE','nox_run')],
 [('COURSE','nox_run'),('MARCHE_ARRIERE','nox_walkBack')],
 [('ATTENTE_ACCROUPIE','nox_crouchIdle')],
 [('MISE_ABRI','nox_crouchIdle'),('VIGIE','nox_rifleAim')],
]
COMMON=[('ATTENTE','nox_idle'),('MARCHE','nox_walk'),('REACTION_IMPACT','nox_hit')]
def rest_rotation(m):return B.ortho(m[:3,:3])

def bake(path,out,srcs,profile):
 j,blob=B.read_glb(path)
 rest,parents=B.rest_world(j)
 lookup={n['name']:i for i,n in enumerate(j['nodes']) if 'name' in n}
 target={k:lookup[n] for k,n in ALIAS.items() if n in lookup}
 assert len(target)==22,path
 tracks=[]
 def add(a,t):
  a=np.asarray(a,dtype='<f4')
  while len(blob)%4:blob.append(0)
  off=len(blob);blob.extend(a.tobytes())
  vi=len(j['bufferViews']);j['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':a.nbytes})
  acc={'bufferView':vi,'componentType':5126,'count':len(a),'type':t}
  if t=='SCALAR':acc['min']=[float(a.min())];acc['max']=[float(a.max())]
  j['accessors'].append(acc);return len(j['accessors'])-1
 for name,src_key in profile:
  src=srcs[src_key];sr,sh=src.rest,src.name['Hips']
  ts=np.linspace(src.times[0],src.times[-1],max(3,round(src.duration*15)+1))
  Q={k:[] for k in target};hip=[]
  fixed={}
  for k,i in target.items():
   aim=B.AIM.get(k);adjust=np.eye(3)
   if aim in target and aim in src.name:
    dt=rest(target[aim])[:3,3]-rest(i)[:3,3]
    ds=sr(src.name[aim])[:3,3]-sr(src.name[k])[:3,3]
    if np.linalg.norm(dt)>1e-7 and np.linalg.norm(ds)>1e-7:adjust=B.from_to(dt,ds)
   fixed[k]=rest_rotation(sr(src.name[k])).T @ adjust @ rest_rotation(rest(i))
  p0=src.world(ts[0])(sh)[:3,3]
  scale=rest(target['Hips'])[1,3]/max(.01,sr(sh)[1,3])
  parent=parents.get(target['Hips'])
  inv=np.linalg.inv(rest(parent)) if parent is not None else np.eye(4)
  for t in ts:
   w=src.world(t)
   posed={target[k]:rest_rotation(w(src.name[k]))@fixed[k] for k in target}
   def rot(i):
    if i is None:return np.eye(3)
    if i in posed:return posed[i]
    return rot(parents.get(i)) @ rest_rotation(B.trs(j['nodes'][i]))
   for k,i in target.items():
    q=B.mat_to_quat(rot(parents.get(i)).T@posed[i])
    if Q[k] and np.dot(Q[k][-1],q)<0:q=-q
    Q[k].append(q)
   delta=(w(sh)[:3,3]-p0)*scale
   if name!='CHUTE_NEUTRALISEE':
    delta[0]=0;delta[2]=0
   hip.append((inv @ np.append(rest(target['Hips'])[:3,3]+delta,1))[:3])
  common=add(ts-ts[0],'SCALAR');samplers=[];channels=[]
  for k,values in [*Q.items(),('Hips',hip)]:
   pos=values is hip
   samplers.append({'input':common,'output':add(values,'VEC3' if pos else 'VEC4'),'interpolation':'LINEAR'})
   channels.append({'sampler':len(samplers)-1,'target':{'node':target[k],'path':'translation' if pos else 'rotation'}})
  tracks.append({'name':name,'samplers':samplers,'channels':channels})
 j['animations']=tracks
 j['buffers'][0]['byteLength']=len(blob)
 s=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode()
 s+=b' '*(-len(s)%4);blob+=b'\0'*(-len(blob)%4)
 out.write_bytes(struct.pack('<III',0x46546C67,2,28+len(s)+len(blob))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(blob),b'BIN\0')+blob)

source=Path(sys.argv[1]);destination=Path(sys.argv[2]);nox=Path(sys.argv[3]);fall=Path(sys.argv[4])
destination.mkdir(parents=True,exist_ok=True)
keys=set(k for row in PROFILES+[COMMON] for _,k in row)
srcs={k:Source(nox,k) for k in keys};srcs['fall']=Source(fall)
manifest=json.loads((source/'MODELES.json').read_text())
for i,item in enumerate(manifest):
 profile=COMMON+PROFILES[i]+[('CHUTE_NEUTRALISEE','fall')]
 p=destination/item['fichier'];bake(source/item['fichier'],p,srcs,profile)
 item['animations']=[x[0] for x in profile];item['octets']=p.stat().st_size
 print(p.name,item['animations'],flush=True)
(destination/'MODELES.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
