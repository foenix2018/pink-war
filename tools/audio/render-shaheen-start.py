"""Render original Pink Wars transport turbine ignition SFX (no music). Run from repo root.
Build only; Python 3, numpy, scipy, ffmpeg. Never synthesised in the mobile client.
"""
import numpy as np, subprocess, hashlib, json
from scipy import signal
from pathlib import Path
out=Path('dist/audio/cc0-machinery'); rate=32000; duration=6.4
t=np.arange(round(rate*duration))/rate; rng=np.random.default_rng(6149)
def ease(a,b,x=t):
 u=np.clip((x-a)/(b-a),0,1);return u*u*(3-2*u)
def bell(mu,sd):return np.exp(-.5*((t-mu)/sd)**2)
def osc(freq):return np.cumsum(np.broadcast_to(freq,t.shape))*2*np.pi/rate
def noise(lo,hi):
 y=signal.sosfilt(signal.butter(3,[lo,hi],fs=rate,btype='bandpass',output='sos'),rng.normal(size=t.size));return y/(np.std(y)+1e-8)
def read(src):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-ac','1','-ar',str(rate),'-f','f32le','-']),dtype='<f4').astype(float)
# A real relay from the existing approved CC0 archive. Two mechanical contacts,
# not a movie explosion; then a soft starter scraping up to compressor speed.
click=read('dist/audio/cc0-mechanical/contact-ferme-a.wav');x=np.zeros_like(t)
for start,gain in [(.018,.64),(.195,.29)]:
 i=int(rate*start);x[i:i+len(click)]+=gain*click
x+=.095*noise(140,920)*bell(.20,.08)
jitter=.008*np.sin(2*np.pi*t*3.2)+.003*np.sin(2*np.pi*t*10.4)
rpm=(.65*ease(.24,2.1)+.35*ease(1.75,4.90))*(1+jitter)
# Starter and gearing: small mechanical tooth pulses, early and off-axis.
a=osc(9+29*rpm);starter=(.48*np.sin(3*a+.26*np.sin(a))+.25*np.sin(5.04*a)+.11*np.sin(9.03*a))*.20
x+=ease(.13,.41)*(1-ease(1.3,2.23))*(starter+.05*noise(190,1500)*(.63+.3*np.sin(a)))
# A short pressure catch, broad moving air and rotor rumble, readable on a phone.
air=ease(.73,1.14)*(.53+.47*ease(1.2,3.8))
ripple=.84+.11*np.sin(osc(6+22*rpm))+.05*np.sin(osc(12+40*rpm))
x+=air*ripple*(.25*noise(90,335)+.12*noise(320,1250)+.075*noise(1350,4000))
x+=bell(1.08,.14)*(.19*noise(85,540)+.075*noise(500,2100))
# A heavy, rotating mass (several independent shaft rates), not a pure siren.
phase=osc(12+54*rpm); broad=osc(48+258*rpm)
x+=ease(.45,1.60)*(.83+.17*np.sin(.9*t))*(.145*np.sin(phase+.20*np.sin(1.04*phase))+.083*np.sin(2*phase)+.055*np.sin(3.017*phase)+.028*np.sin(5*phase))
x+=ease(.52,2.14)*(.062*np.sin(broad+.85*np.sin(phase))+.033*np.sin(1.97*broad+.9*np.sin(phase))+.018*np.sin(3.11*broad))
# Short, textured upper compressor whistle settles rather than ending on a sting.
sp=osc(100+764*rpm);x+=ease(.44,2.91)*(.058*np.sin(sp+.5*np.sin(.51*phase))+.016*np.sin(1.985*sp))*(1-.39*ease(3.5,5.6))
# Blend the existing engine idle timbre into the final phase of the build-up.
rotor=read(out/'loop-rotor.ogg'); rotor=rotor/max(.001,np.sqrt(np.mean(rotor**2)))
idx=np.cumsum(.42+.51*rpm)%len(rotor);x+=np.interp(idx,np.arange(len(rotor)),rotor)*(.035*ease(.6,2.3)+.044*ease(2.4,4.6))
x=signal.sosfilt(signal.butter(2,50,fs=rate,btype='highpass',output='sos'),x)
x=(x+.075*np.r_[np.zeros(int(.021*rate)),x[:-int(.021*rate)]])
x=np.tanh(1.1*x)*ease(0,.006)*(1-ease(4.05,duration))
x*=.83/np.max(np.abs(x)); b=np.rint(x*32767).astype('<i2')
# Mono MP3 for iOS/desktop. One decoded asset serves every motor.
name='shaheen-spool-v2.mp3'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','80k','-map_metadata','-1',str(out/name)],input=b.tobytes(),check=True)
sources=[{'file':'loop-rotor.ogg','author':'Kenney','license':'CC0-1.0','source':'https://kenney.nl/assets/sci-fi-sounds'},{'file':'contact-ferme-a.wav','author':'Joseph Sardin','license':'CC0 / public domain equivalent','source':'https://bigsoundbank.com/electric-circuit-breaker-s1092.html'}]
meta={'file':name,'license':'CC0-1.0','sources':sources,'originalLayers':'Original seeded synthesis, CC0 dedication: starter gearing, compressor catch, turbulent airflow, shaft and fan partials. No music, no real aircraft recording.','durationSeconds':duration,'sampleRate':rate,'channels':1,'transform':'Two contact transients, starter motor, rising flywheel and compressor, soft transition to the familiar Kenney rotor. Mono 80 kbps MP3, reused and positioned per engine in Web Audio.','sha256':hashlib.sha256((out/name).read_bytes()).hexdigest()}
(out/'shaheen-spool-v2.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')

# Continuous idle, the same rotating character as the end of startup, but
# sustained indefinitely. Web Audio changes playback speed, gain and tone.
# Five-second seamless periodic noise plus subtle turbine/shaft harmonics.
D=5.0
u=np.arange(round(rate*D))/rate
n=u.size
def periodic_band(lo,hi):
 spectrum=np.fft.rfft(rng.normal(size=n))
 hz=np.fft.rfftfreq(n,1/rate)
 k=np.maximum(hz,1)
 spectrum*=1/np.sqrt(1+(lo/k)**8)/np.sqrt(1+(k/hi)**8)
 y=np.fft.irfft(spectrum,n)
 return y/(np.std(y)+1e-8)
def p(f):return np.pi*2*f*u
sh=p(66);bp=p(305.8);wh=p(864)
tide=.92+.05*np.sin(p(1.6))+.03*np.sin(p(3.2))
blades=.89+.08*np.sin(p(28))+.03*np.sin(p(52))
idle=tide*blades*(.26*periodic_band(95,460)+.12*periodic_band(460,1600)+.07*periodic_band(1700,4600))
idle+=.19*np.sin(sh+.17*np.sin(p(12.4)))+.081*np.sin(2*sh)+.047*np.sin(3*sh+.23*np.sin(p(14)))+.025*np.sin(5*sh)
idle+=.071*np.sin(bp+.90*np.sin(sh))+.04*np.sin(1.97*bp+.9*np.sin(sh))+.026*np.sin(wh+.58*np.sin(.8*sh))
# Reuse the same source timbre without implying a technically accurate aircraft.
rotor=read(out/'loop-rotor.ogg');rotor=rotor/max(.001,np.sqrt(np.mean(rotor**2)))
idx=np.arange(n)*len(rotor)/n;idle+=.047*np.interp(idx,np.arange(len(rotor)),rotor)
idle=np.tanh(1.22*idle);idle*=.83/max(np.max(np.abs(idle)),.001)
name='shaheen-idle-v3.mp3'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','80k','-map_metadata','-1',str(out/name)],input=np.rint(idle*32767).astype('<i2').tobytes(),check=True)
meta={'file':name,'license':'CC0-1.0','sources':[sources[0]],'originalLayers':'Original periodic turbine, moving air, shaft harmonics, matching spool ignition tone. CC0 dedication, no music.','durationSeconds':D,'sampleRate':rate,'channels':1,'transform':'Loop crossfaded on decode; one buffer, four independent Web Audio sources, pedal-dependent speed/gain/filter.','sha256':hashlib.sha256((out/name).read_bytes()).hexdigest()}
(out/'shaheen-idle-v3.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
