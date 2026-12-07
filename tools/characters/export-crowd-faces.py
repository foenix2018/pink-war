"""Create Ara 3D presets reproducibly from the campaign face recipes."""
import json
from pathlib import Path
import sys
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
for name,face in json.loads(Path(__file__).with_name('crowd-faces.json').read_text()).items():
 params=dict(name=name,restPose='A',rig='game_lite',faceShapes=False,faceBones=False,height=.51,
             muscle=.43,shoes='combat_boots',hair='none',hat='none',eyes='brownlight',eyebrows='none',
             facialHair='none',outfit='none',top='techwear_jacket',bottom='techwear_pants')
 params.update(face)
 (out/(name+'.json')).write_text(json.dumps(dict(kind='ara-character',version=1,params=params),indent=2)+'\n')
