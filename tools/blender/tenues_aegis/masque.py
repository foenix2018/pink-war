import cv2,numpy as np
for n in('uni','blo','tee','swe'):
    I=cv2.imread(n+'.png')[:,:,:3].astype('f4');h,w=I.shape[:2]
    L=cv2.cvtColor(I.astype('u1'),cv2.COLOR_BGR2LAB).astype('f4')
    # fond : ajustement lisse à partir des colonnes sans personnage
    col=np.r_[5:90,560:640,880:980,1440:1530]
    yy,xx=np.mgrid[0:h,0:w];A=lambda y,x:np.stack([np.ones_like(x),x/w,y/h,(x/w)**2,(y/h)**2,x*y/w/h,(y/h)**3],-1)
    sel=np.zeros((h,w),bool);sel[:,col]=1;sel[900:]=0
    a=A(yy[sel].astype('f4'),xx[sel].astype('f4'));c=np.linalg.lstsq(a[::50],L[sel][::50],rcond=None)[0];B=A(yy.astype('f4'),xx.astype('f4'))@c
    d=np.linalg.norm((L-B)*[1,1.6,1.6],axis=2);m=(d>(7 if n=='blo' else 8 if n=='tee' else 14)).astype('u1')
    bas=yy>888;ab=np.abs(L[:,:,2]-np.median(L[895:960,40:80,2]));m[bas]=((L[:,:,0]<118)|((L[:,:,0]<175)&(ab>5)&(yy>925)&(n in('tee','swe'))))[bas];m[978:]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)))
    k,lab,st,_=cv2.connectedComponentsWithStats(m);M=np.zeros_like(m)
    for x0,x1 in((100,560),(640,870),(980,1430)):
        q=[i for i in range(1,k) if st[i,0]>=x0-20 and st[i,0]+st[i,2]<=x1+20];i=max(q,key=lambda i:st[i,4]);c_,_=cv2.findContours((lab==i).astype('u1'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
        M|=(lab==i).astype('u1');print(n,st[i])
    M=M.astype('u1');ho=1-M;ho=np.pad(ho,1,constant_values=1);k2,l2,s2,_=cv2.connectedComponentsWithStats(ho,connectivity=4)
    l2=l2[1:-1,1:-1];tr=(l2!=l2[0,0])&(M==0);tr[885:]&=False;M[tr]=1
    M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9))) if n in('tee','blo') else M
    # ombres au sol : fines bandes horizontales sous les semelles
    b=M[925:].copy();b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((16,16),'u1'));M[925:]=b
    e=np.zeros_like(M);e[525:600,312:345]=1;e[525:600,1190:1222]=1
    if n!='blo':M[(e>0)&(L[:,:,0]>140)]=0
    M[(yy>215)&(yy<560)&(xx>655)&(xx<870)&(L[:,:,0]>172)&(np.linalg.norm((L-B)*[1,1.6,1.6],axis=2)<9)&(n!='blo')]=0
    cv2.imwrite(n+'-m.png',M*255)
    o=I.copy();o[M==0]=(60,200,60);cv2.imwrite(n+'-v.jpg',o)
