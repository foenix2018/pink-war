
# mat-macro.webp : R plaques mouillées, G variation de teinte, B grain ; bruit fractal qui se répète
import numpy as np;from PIL import Image
def f(S,o,g,seed):
    r=np.random.default_rng(seed);k=np.fft.fftfreq(S)*S;K=np.hypot(*np.meshgrid(k,k));K[0,0]=1e9;a=np.where((K>=o),K**-g,0)*np.exp(1j*r.uniform(0,6.283,(S,S)));x=np.fft.ifft2(a).real;x=(x-x.mean())/x.std();return np.clip(.5+x*.17,0,1)
S=512;im=np.stack([f(S,2,1.9,1),f(S,3,1.35,2),f(S,24,1.,3)],2);Image.fromarray((im*255).astype('u1')).save('../../../dist/assets/m01/mat-macro.webp',quality=82,method=6)
