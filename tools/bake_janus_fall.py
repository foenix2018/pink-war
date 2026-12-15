#!/usr/bin/env python3
"""Bake the Mixamo back fall to JANUS (source FBX checksum in the asset manifest).
Usage: python tools/bake_janus_fall.py <converted standing_back.glb> <rig.glb> <out.js>.
The mesh and all three rigs retain their own skin weights and inverse bind matrices.
"""
import sys, json, numpy as np
from bake_nox_mocap import Source
import bake_civil_mocap as B

src=Source(sys.argv[1])
model,_=B.read_glb(sys.argv[2])
rest,parents=B.rest_world(model)
body={'Hips','Spine','Spine1','Spine2','Neck','Head'} | {
    side+part for side in ('Left','Right') for part in
    ('Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase')}
clips=[]
ts=np.linspace(src.times[0],src.times[-1],89)
for skin in model['skins']:
    names={model['nodes'][i]['name'].split(':')[-1]:i for i in skin['joints']}
    keys=[k for k in names if k in body and k in src.name]
    def rotation(m): return B.ortho(m[:3,:3])
    # Align chains by segment direction; preserve target roll for extremities.
    fixed={}
    for k in keys:
        i=names[k];s=src.name[k];aim=B.AIM.get(k)
        align=np.eye(3)
        if aim in names and aim in src.name:
            ds=src.rest(src.name[aim])[:3,3]-src.rest(s)[:3,3]
            dt=rest(names[aim])[:3,3]-rest(i)[:3,3]
            if np.linalg.norm(ds)>1e-5 and np.linalg.norm(dt)>1e-5:
                align=B.from_to(dt,ds)
        fixed[k]=rotation(src.rest(s)).T @ align @ rotation(rest(i))
    hip=src.name['Hips']
    start=src.world(ts[0])(hip)[:3,3]
    scale=rest(names['Hips'])[1,3]/src.rest(hip)[1,3]
    track=[];previous={}
    for t in ts:
        w=src.world(t)
        animated={names[k]:rotation(w(src.name[k])) @ fixed[k] for k in keys}
        def frame(i):
            if i is None:return np.eye(3)
            if i in animated:return animated[i]
            return frame(parents.get(i)) @ rotation(B.trs(model['nodes'][i]))
        q=[]
        for k in keys:
            i=names[k];qs=B.mat_to_quat(frame(parents.get(i)).T @ animated[i])
            if k in previous and np.dot(previous[k],qs)<0:qs=-qs
            previous[k]=qs;q.extend(qs.tolist())
        track.append([*np.round((w(hip)[:3,3]-start)*scale,5),*np.round(q,5)])
    clips.append({'joints':keys,'frames':track})
with open(sys.argv[3],'w') as out:
    out.write('// Baked Mixamo motion · see assets/motion/janus-mixamo-sources.json.\n')
    out.write('export const JANUS_BACK_FALL='+json.dumps(clips,separators=(',',':'))+';\n')
