#!/usr/bin/env python3
# Grobe Gesangs-Heuristik (kein ML): Mitte-minus-Seite, Formant-Band 300–3400 Hz,
# Silbenrhythmus (3–8 Hz Hüllkurven-Modulation) und Vibrato/Gleiten der Grundfrequenz.
import subprocess, numpy as np, sys, os, glob
SR=16000
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    a=np.frombuffer(raw,dtype=np.float32).reshape(-1,2); return a[:,0],a[:,1]
def feats(p):
    L,R=load(p); M=(L+R)/2; Sd=(L-R)/2; n=1024; hop=320
    win=np.hanning(n); fr=np.arange(0,len(M)-n,hop)
    F=np.fft.rfftfreq(n,1/SR)
    def spec(x): return np.array([np.abs(np.fft.rfft(x[i:i+n]*win)) for i in fr])
    SM=spec(M); SS=spec(Sd)
    vb=(F>300)&(F<3400); lo=(F>40)&(F<250)
    ms=float(np.mean(SM[:,vb])/(np.mean(SS[:,vb])+1e-9))
    env=SM[:,vb].sum(1); env=env/ (env.mean()+1e-9); envd=env-np.convolve(env,np.ones(25)/25,'same')
    E=np.abs(np.fft.rfft(envd)); fe=np.fft.rfftfreq(len(envd),hop/SR)
    syl=float(E[(fe>3)&(fe<8)].sum()/(E[(fe>0.5)&(fe<20)].sum()+1e-9))
    # Grundfrequenz (Autokorrelation) auf der Mitte, Frames mit starker Periodizität
    f0=[]; 
    for i in fr[::3]:
        x=M[i:i+n]*win; x=x-x.mean(); ac=np.correlate(x,x,'full')[n-1:]; 
        if ac[0]<=1e-6: f0.append(0); continue
        ac=ac/ac[0]; lo_l,hi_l=int(SR/900),int(SR/110); k=lo_l+np.argmax(ac[lo_l:hi_l]); f0.append(SR/k if ac[k]>0.55 else 0)
    f0=np.array(f0); voiced=float((f0>0).mean())
    # Gleiten: Anteil stimmhafter Folgeframes mit kleiner, aber nicht null Tonhöhenänderung (Gesang gleitet, Synth springt/steht)
    v=(f0[1:]>0)&(f0[:-1]>0); d=np.abs(np.log2((f0[1:]+1e-9)/(f0[:-1]+1e-9)))[v]
    glide=float(((d>0.005)&(d<0.08)).mean()) if d.size else 0.0
    return ms,syl,voiced,glide
for p in sorted(glob.glob(sys.argv[1]+'/*.mp3')):
    ms,syl,vo,gl=feats(p); score=0.35*min(ms/3,1)+0.25*min(syl/0.5,1)+0.2*vo+0.2*gl
    print(f"{os.path.basename(p):18s} mitte/seite={ms:5.2f} silben={syl:4.2f} stimmhaft={vo:4.2f} gleiten={gl:4.2f} score={score:4.2f}")
