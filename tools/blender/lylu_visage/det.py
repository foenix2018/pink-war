# repères : det.py image sortie.npy  -> (478,3) pixels (z à l'échelle x)
import sys,os
os.environ['GLOG_minloglevel']='3'
import numpy as np,cv2,mediapipe as mp
fm=mp.solutions.face_mesh.FaceMesh(static_image_mode=True,refine_landmarks=True,max_num_faces=1,min_detection_confidence=.3)
for a in sys.argv[1:]:
    im=cv2.imread(a);h,w=im.shape[:2];r=fm.process(cv2.cvtColor(im,cv2.COLOR_BGR2RGB))
    if not r.multi_face_landmarks: print(a,'aucun visage');continue
    p=np.array([(l.x*w,l.y*h,l.z*w) for l in r.multi_face_landmarks[0].landmark]);np.save(a.rsplit('.',1)[0]+'.npy',p)
    # pose : axes à partir des yeux / front / menton
    x=p[263]-p[33];x/=np.linalg.norm(x);y=p[152]-p[10];y-=x*(x@y);y/=np.linalg.norm(y);z=np.cross(x,y)
    print(a,w,h,'x',x.round(3),'y',y.round(3),'z',z.round(3))
    for q in p: cv2.circle(im,(int(q[0]),int(q[1])),2,(0,255,0),-1)
    cv2.imwrite(a.rsplit('.',1)[0]+'-lm.jpg',im)
