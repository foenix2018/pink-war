"""Pas par matière (refuge et niveaux) : prises CC0 recalées dans la bande d'un haut-parleur de téléphone.
Usage : python pas_matieres.py <dossier des sources> ; les sources sont listées dans dist/audio/cc0-pas/manifest.json.
Chaque prise = de vrais enregistrements (aucun son de synthèse), égalisés, coupés court, mis au même niveau perçu."""
import sys,json,hashlib,subprocess,wave,pathlib
import numpy as np
R=pathlib.Path(__file__).resolve().parents[2];OUT=R/'dist/audio/cc0-pas';SRC=pathlib.Path(sys.argv[1]);F=22050
KDD=('TinyWorlds','https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud','kdd/x/')
WM=('rubberduck','https://opengameart.org/content/100-cc0-metal-and-wood-sfx','wm/x/')
YD=('yd','https://opengameart.org/content/platformer-sounds-terminal-interaction-door-shots-bang-and-footsteps','plat/x/')
JEU=('Kenney','https://kenney.nl/assets/impact-sounds',None)
FAN=('Fantozzi','https://opengameart.org/content/fantozzis-footsteps-grasssand-stone',None)
def lire(o,nom):
    p=(R/'dist/audio/cc0-surfaces'/nom) if o[2] is None else next((SRC/o[2]).rglob(nom))
    b=subprocess.run(['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar',str(F),'-f','f32le','-'],capture_output=True,check=True).stdout
    a=np.frombuffer(b,np.float32).astype(float);e=np.abs(a);i=int(np.argmax(e>e.max()*.06));a=a[max(0,i-40):]
    return a/np.abs(a).max(),{'file':p.name,'author':o[0],'license':'CC0-1.0','source':o[1],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
def eq(a,points):
    """Courbe de gain (Hz, dB) interpolée en octaves, phase nulle."""
    n=len(a)+2048;X=np.fft.rfft(a,n);q=np.maximum(np.fft.rfftfreq(n,1/F),1);x,y=zip(*points)
    return np.fft.irfft(X*10**(np.interp(np.log2(q),np.log2(x),y)/20),n)[:len(a)]
def taille(a,duree,chute):
    n=int(duree*F);a=np.pad(a[:n],(0,max(0,n-len(a))));t=np.arange(n)/F
    w=np.exp(-np.maximum(0,t-.02)/chute);f=int(.02*F);w[-f:]*=np.linspace(1,0,f);w[:12]*=np.linspace(0,1,12);return a*w
def niveau(a):
    X=np.abs(np.fft.rfft(a,F))**2;q=np.arange(len(X))*1.;m=(q>450)&(q<5000);return np.sqrt(X[m].sum())/F
def mix(*c):
    n=max(len(a) for a,_ in c);return sum(np.pad(a,(0,n-len(a)))*g for a,g in c)
TEL=[(60,-30),(150,-14),(300,-3),(450,0),(5000,0),(9000,-6)]
def parquet(i):
    # corps grave et boisé du talon + claquement sec de la planche
    c,a=lire(JEU,f'wood-k{i%3}.wav');h,b=lire(WM,['wood_hit_05.ogg','wood_misc_07.ogg','wood_hit_07.ogg','wood_misc_08.ogg'][i])
    c=eq(c,[(60,-20),(140,-4),(300,4),(700,14),(1500,16),(3000,8),(6000,-10)]);h=eq(h,[(60,-30),(250,-8),(450,2),(900,2),(1800,-6),(4000,-16)])
    return mix((taille(c/np.abs(c).max(),.24,.06),1),(taille(h/np.abs(h).max(),.15,.035),.55)),.24,[a,b],1
def carrelage(i):
    c,a=lire(FAN,['stone-l1.wav','stone-r1.wav','stone-l2.wav','stone-r2.wav'][i]);d,b=lire(KDD,'stone01.ogg')
    c=eq(c,[(60,-30),(300,-14),(900,-4),(2000,3),(3600,7),(8000,2)]);d=eq(d,[(60,-30),(300,-10),(1000,2),(2500,6),(8000,-4)])
    return mix((taille(c/np.abs(c).max(),.16,.028),1),(taille(d/np.abs(d).max(),.16,.03),.5)),.16,[a,b],.95
def resine(i):
    # béton peint, ciré ou résine : sec et lisse, sans le grain du béton brut
    d,a=lire(FAN,['stone-l2.wav','stone-r1.wav','stone-l1.wav','stone-r2.wav'][i]);c,b=lire(JEU,f'wood-k{i%3}.wav')
    d=eq(d,[(60,-30),(300,-8),(700,4),(1300,8),(2200,0),(3500,-10),(8000,-22)]);c=eq(c,[(60,-24),(200,-4),(600,10),(1400,12),(3000,-6)])
    return mix((taille(d/np.abs(d).max(),.20,.04),1),(taille(c/np.abs(c).max(),.20,.04),.5)),.20,[a,b],.9
def souple(i):
    # caoutchouc : appui mat, presque sans aigu, un peu plus long
    c,a=lire(JEU,['carpet-k0.wav','carpet-k1.wav','wood-k1.wav'][i])
    c=eq(c,[(60,-16),(160,0),(350,8),(650,9),(1000,0),(1700,-16),(4000,-34)]);return taille(c,.20,.07),.20,[a],.72
def moquette(i):
    # fibres : souffle doux du tissu, aucun choc
    c,a=lire(JEU,['carpet-k0.wav','carpet-k1.wav'][i%2]);g,b=lire(JEU,['grass-1.wav','grass-3.wav'][i%2])
    c=eq(c,[(60,-30),(200,-12),(500,-2),(1400,4),(3000,2),(6000,-12)]);g=eq(g,[(60,-40),(700,-16),(1600,-3),(3200,-2),(6000,-14)])
    return mix((taille(c/np.abs(c).max(),.20,.06),1),(taille(g/np.abs(g).max(),.20,.06),.28)),.20,[a,b],.55
def grille(i):
    # caillebotis : la lame vibre et résonne après le talon
    c,a=lire(YD,'steps_stairs.ogg') if i%2 else lire(YD,'steps_stairs1.ogg');h,b=lire(WM,['metal_hit_03.ogg','metal_sheet_06.ogg','metal_sheet_03.ogg'][i])
    c=eq(c,[(60,-30),(250,-10),(600,0),(5000,2),(9000,-8)]);h=eq(h,[(60,-30),(400,-10),(900,2),(2600,4),(5000,-4),(9000,-18)])
    return mix((taille(c/np.abs(c).max(),.34,.10),1),(taille(h/np.abs(h).max(),.34,.085),.5)),.34,[a,b],1
SONS={'parquet':(parquet,4),'carrelage':(carrelage,4),'resine':(resine,4),'souple':(souple,3),'moquette':(moquette,2),'grille':(grille,3)}
REF=.0125;M=[]
for nom,(f,n) in SONS.items():
    for i in range(n):
        a,d,src,force=f(i);a=eq(a,TEL);a*=REF*force/niveau(a);p=np.abs(a).max()
        if p>.89:a=np.tanh(a/.89)*.89
        fic=OUT/f'{nom}-{i}.wav'
        with wave.open(str(fic),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(F);w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes())
        M.append({'id':f'{nom}-{i}','file':f'audio/cc0-pas/{nom}-{i}.wav','license':'CC0-1.0','recordings':src,'conversion':'égalisation pour haut-parleur de téléphone, coupe, mise à niveau (tools/audio/pas_matieres.py)','sha256':hashlib.sha256(fic.read_bytes()).hexdigest(),'bytes':fic.stat().st_size,'seconds':round(len(a)/F,3)})
        print(nom,i,'pic avant limite %.2f'%p,'niveau %.4f'%niveau(a))
(OUT/'manifest.json').write_text(json.dumps(M,ensure_ascii=False,indent=1)+'\n')
