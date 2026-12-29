# The sound of a deck: a small tuned-wood piece that follows the slides, every tile that lands, and the voice over both.
# sound.mjs writes score.json and calls this:  uv run --with numpy --with scipy python sound.py <folder with score.json>
import json,os,sys,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,lfilter
from scipy.io import wavfile
W=sys.argv[1];J=json.load(open(os.path.join(W,'score.json'),encoding='utf8'));SR=48000;SH=J['shots'];END=J['end'];N=int((END+.4)*SR);R=np.random.default_rng(7);LAST=len(SH)-1;SIDE=J.get('side',-.2)
mus=np.zeros((N,2));sfx=np.zeros((N,2));wet=np.zeros((N,2));wetS=np.zeros((N,2))
def put(b,t,x,g=1,p=0,send=0,w=None):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n<=0:return
    l,r=np.cos((p+1)*np.pi/4)*g*1.414,np.sin((p+1)*np.pi/4)*g*1.414
    b[i:i+n,0]+=x[:n]*l;b[i:i+n,1]+=x[:n]*r
    if send:w[i:i+n,0]+=x[:n]*l*send;w[i:i+n,1]+=x[:n]*r*send
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,a,o=2:sosfilt(butter(o,a,fs=SR,output='sos'),x)
hp=lambda x,a,o=2:sosfilt(butter(o,a,'high',fs=SR,output='sos'),x)
def fade(x,a=.004,b=.01):
    x=x.copy();n=int(a*SR);m=int(b*SR);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def wood(m,v=1,d=.9):      # a marimba bar
    t=T(d);f=hz(m);k=np.exp(-t*(4.2+f/260));x=np.sin(2*np.pi*f*t)*k+.28*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*(16+f/90))*v+.08*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*50)
    n=lp(R.standard_normal(len(t)),2600)*np.exp(-t*220)*.10;return fade((x+n)*.5,.0015)
def pluck(m,d=1.6,b=.5):   # a string, for warmth under the wood
    f=hz(m);p=int(SR/f);buf=lp(R.uniform(-1,1,p),5200*b+900);n=int(d*SR);o=np.zeros(n);o[:p]=buf;g=.996
    for i in range(p,n,p):
        a=o[i-p:i];q=np.concatenate(([o[i-p-1] if i>p else 0],a[:-1]));s=(a+q)*.5*g;e=min(p,n-i);o[i:i+e]=s[:e]
    return fade(o*np.exp(-T(d)*1.4),.002,.05)*.5
def pad(ms,d):
    t=T(d+1.6);x=np.zeros((len(t),2))
    for m in ms:
        for c,(dt,pn) in enumerate([(-.06,-.6),(.05,.6),(.0,0)]):
            f=hz(m+dt);ph=R.uniform(0,6.28);y=sum(np.sin(2*np.pi*f*h*t+ph*h+.6*np.sin(2*np.pi*(.13+.05*c)*t))/h**1.9 for h in (1,2,3,4));x[:,0]+=y*(1-pn)*.5;x[:,1]+=y*(1+pn)*.5
    e=np.minimum(1,t/1.1)*np.minimum(1,(d+1.6-t)/1.5);return x*e[:,None]*.05/len(ms)**.5*1.6
def click(f=2400,d=.05,b=1):t=T(d);return fade((np.sin(2*np.pi*f*t)*np.exp(-t*130)*.6+bp(R.standard_normal(len(t)),f*.6,min(f*1.8,20000))*np.exp(-t*210)*.9)*b,.0006,.01)
def thud(f=74,d=.4):t=T(d);return fade(np.sin(2*np.pi*(f*t+18*(1-np.exp(-t*26))/26*2.2))*np.exp(-t*11)+lp(R.standard_normal(len(t)),900)*np.exp(-t*60)*.35,.001,.05)
def whoosh(d,up=True,lo=240,hi=3600):
    n=int(d*SR);u=np.linspace(0,1,n);z=R.standard_normal(n+4096);o=np.zeros(n);H=1024;w=np.hanning(2*H)
    F=np.fft.rfftfreq(2*H,1/SR)
    for i in range(0,n-2*H,H):
        c=u[i+H];c=c if up else 1-c;f=lo*(hi/lo)**np.sin(np.pi*min(1,c*.95)) if False else lo*(hi/lo)**(c)
        X=np.fft.rfft(z[i:i+2*H]);X*=np.exp(-(np.log((F+1)/f)/.55)**2);o[i:i+2*H]+=np.fft.irfft(X)*w
    e=np.sin(np.pi*u**(1.35 if up else .7))**1.6;o*=e;return o/(np.abs(o).max()+1e-9)*.5
def bell(m,d=2.6):t=T(d);f=hz(m);return fade(sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,1.7),(2.0,.32,2.6),(2.76,.22,4),(5.4,.1,8)))*.4,.002,.1)
def cascade(t0,t1,n,lo=1500,hi=4200,g=.055,p0=-.5,p1=.4,ex=1):
    for i in range(n):
        u=((i+R.uniform())/n)**ex;put(sfx,t0+(t1-t0)*u,click(R.uniform(lo,hi),.04),g*R.uniform(.35,1),np.clip(p0+(p1-p0)*u+R.normal()*.25,-1,1),.25,wetS)

# ---- music: one tempo; phrases begin with the slides ----
if J.get('q'):Q,PH=J['q'],0.
else: # slides at any times: the tempo that meets them best
    best=None
    for q in np.arange(.268,.312,.0002):
        for ph in np.arange(0,q,.004):
            e=max(abs(((s['s']-ph+q/2)%q)-q/2) for s in SH);best=min(best,(e,q,ph)) if best else (e,q,ph)
    e8,Q,PH=best
g=lambda t:round((t-PH)/Q)
CH={'mark':([50,57,62,66,69],38,[74,76,78,81]),'where':([47,59,62,66,73],35,[78,76,74]),'how':([43,59,62,66,69],31,[74,78,81]),'code':([45,57,62,64,69],33,[76,74,76,81]),'offline':([40,55,59,62,66],28,[]),'people':([43,59,62,66,71],31,[78,81,83]),'know':([45,57,61,64,69],33,[81,78,76]),'report':([47,57,62,66,69],35,[78,76,74,78]),'cert':([43,59,62,66,74],31,[83,81,78,81]),'end':([50,57,62,66,69],38,[74,78,81,86])}
MID=['where','how','code','offline','people','know','report','cert']
# home at both ends; between them the eight chords in turn, and the one before the last leads home
def plan(n):
    L=[MID[i%8] for i in range(max(0,n-2))]
    if L:
        L[-1]='cert'
        if len(L)>1 and L[-2]=='cert':L[-2]='report'
    return (['mark']+L+['end'])[:n] if n>1 else ['end']
SC=[62,64,66,69,71,74,76,78,81,83]
if J.get('music',True):
    for j,k in enumerate(plan(LAST+1)):
        ch,ba,mel=CH[k];o=SH[j];a=g(o['s']);b=g(SH[j+1]['s']) if j<LAST else g(END-.2);t0=PH+a*Q;d=(b-a)*Q
        if j==0:a+=6;t0=PH+a*Q;d=(b-a)*Q
        if d<=0:continue
        P=pad([m for m in ch if m>=55]+[ch[0]+12],d);i=int(max(0,t0-.25)*SR);n=min(len(P),N-i);q=1.0 if not o.get('quiet') else .8;mus[i:i+n]+=P[:n]*q;wet[i:i+n]+=P[:n]*.35*q
        top=[m for m in ch if m>=57];seq=[0,2,1,3,2,4 if len(top)>4 else 1,3,2]
        for s in range(b-a):
            t=t0+s*Q+R.normal()*.004;quiet=bool(o.get('quiet')) and s<g(o['quiet'])-a;last=j==LAST and s>g(J['last'])-a+2
            if last:continue
            m=top[seq[s%8]%len(top)]+(12 if s%8 in(3,6) else 0);v=(.9 if s%4==0 else .55)*R.uniform(.85,1.1)*(.35 if quiet else 1)
            put(mus,t,wood(m+12 if m<64 else m,v),.20*v,.35*np.sin(s*1.7),.35,wet)
            if s%4==0 and not quiet:put(mus,t,pluck(ba+12,1.9,.4),.34,0,.12,wet);tt=T(1.1);put(mus,t,fade(np.sin(2*np.pi*hz(ba+12)*tt)*np.exp(-tt*2.6),.006,.1),.16)
            if j not in(0,) and not quiet:
                if s%4==0:put(mus,t,thud(52,.3),.17)
                if s%2==1:x=hp(R.standard_normal(int(.06*SR)),7000)*np.exp(-T(.06)*70);put(mus,t,fade(x,.002),.018*(1.5 if s%4==2 else 1),.3)
                if s%8==4:x=bp(R.standard_normal(int(.09*SR)),1300,3600)*np.exp(-T(.09)*55);put(mus,t,fade(x),.05,-.15,.4,wet)
        # a short call at the start of each phrase
        for i,m in enumerate(mel):put(mus,t0+(i*2+(1 if j%2 else 0))*Q,wood(m,1,1.4),.17,-.25+.18*i,.6,wet);put(mus,t0+(i*2+(1 if j%2 else 0))*Q,pluck(m-12,1.4,.7),.10,.2,.4,wet)
    tl=PH+g(J['last'])*Q
    for i,m in enumerate([50,57,62,66,69,74,81]):put(mus,tl+i*.045,pluck(m,3.4,.6),.2,-.5+i*.16,.6,wet);put(mus,tl+i*.045,wood(m+12 if m<62 else m,.8,2),.13,.4-i*.13,.6,wet)

# ---- what is seen is heard: each slide tells what lands and when (sounds() in its world) ----
def bead(t):
    put(sfx,t,thud(130,.25),.34,0,.3,wetS);put(sfx,t,wood(86,1,.8),.42,0,.7,wetS);put(sfx,t,bell(86),.13,0,.9,wetS)
    put(sfx,t+.30,wood(86,.6,.5),.14,.05,.6,wetS);put(sfx,t+.45,wood(86,.5,.4),.06,-.05,.6,wetS)
def steps(t,n):
    for i in range(int(n)):put(sfx,t+i*.047+R.uniform(0,.02),wood(SC[int(R.integers(2,9))]+12,.4,.22),.055,R.uniform(-.6,.4),.3,wetS)
def scan(t):tt=T(1.15);put(sfx,t,fade(np.sin(2*np.pi*(520*tt+90*np.sin(2*np.pi*tt/1.15*1)*.35))*np.sin(np.pi*tt/1.15)**2,.02,.05),.045,-.1,.4,wetS)
def buzz(t):tt=T(.34);put(sfx,t,fade(np.tanh(np.sin(2*np.pi*116*tt)*2)*np.exp(-tt*7),.004,.05),.10,-2*SIDE,.3,wetS)
def count(t,d,n):
    n=int(n)
    for i in range(n):put(sfx,t+(i+.5)/n*d,click(1500+i*32*30/max(n,30),.035),.12 if i<n-5 else .2,np.sin((i+.5)/n*6.28)*.5,.2,wetS)
def bells(t):
    for i,m in enumerate([74,78,81,86]):put(sfx,t+i*.07,bell(m,1.8),.05,-.3+i*.2,.9,wetS)
def tick(t,d,n,g):
    for i in range(int(n)):put(sfx,t+(i+R.uniform())/n*d,click(R.uniform(1300,2600),.05),g*R.uniform(.5,1),np.sin(i/n*6.28)*.6,.3,wetS)
long=lambda f:float(np.interp(f,[50,58,66,72,80,92,130],[.9,.6,.5,.45,.35,.3,.25]))
FX=dict(tiles=lambda t,d,n,g=.07,lo=1500,hi=4200:cascade(t,t+d,int(n),lo,hi,g,-.6,.3),thud=lambda t,f,g:put(sfx,t,thud(f,long(f)),g,SIDE+R.uniform(-.1,.1),.25,wetS),
  wood=lambda t,m,g:put(sfx,t,wood(m,1 if g>=.12 else .4,.65 if g>=.12 else .24),g,np.clip(SIDE+R.uniform(-.45,.45),-1,1),.5 if g>=.12 else .3,wetS),
  whoosh=lambda t,d,up,lo,hi,g:put(sfx,t,whoosh(d,bool(up),lo,hi),g,SIDE,.25,wetS),click=lambda t,f,g:put(sfx,t,click(f,.05 if f>3000 else .07,1.3),g,-SIDE/2,.3,wetS),
  bead=bead,steps=steps,scan=scan,buzz=buzz,count=count,bells=bells,tick=tick)
for s in SH: # the way into each slide
    at=lambda o:s['s']+o
    if s.get('enter')=='in':put(sfx,at(-.05),whoosh(1.65,True),.34,0,.35,wetS);put(sfx,at(.95),thud(58,.6),.22,0,.3,wetS)
    if s.get('enter')=='out':put(sfx,at(0),whoosh(1.7,False),.32,0,.35,wetS);put(sfx,at(.95),whoosh(.5,True,900,5200),.16,.2,.3,wetS);put(sfx,at(1.45),thud(66,.5),.26,0,.3,wetS)
    if s.get('enter')=='flip':cascade(at(.08),at(1.25),190,1100,3800,.075);put(sfx,at(0),whoosh(1.2,True,300,2400),.2,0,.3,wetS)
for t,k,*a in J.get('events',[]):
    if k in FX:FX[k](t,*a)
    else:print('note   no sound is named',k)

# ---- a room for it ----
t=T(2.0);ir=np.stack([lp(R.standard_normal(len(t)),5200)*np.exp(-t*3.4) for _ in(0,1)],1);ir[:int(.012*SR)]*=.2;ir/=np.sqrt((ir**2).sum(0))
rv=lambda w:np.stack([hp(fftconvolve(w[:,c],ir[:,c])[:N],180) for c in(0,1)],1)
mus+=rv(wet)*.55;sfx+=rv(wetS)*.42;mus=np.stack([hp(mus[:,c],32) for c in(0,1)],1)
tail=np.ones(N);n=int(1.1*SR);e=int(END*SR);tail[e-n:e]=np.linspace(1,0,n)**1.5;tail[e:]=0
m=mus*tail[:,None];s=sfx*tail[:,None]
if J.get('stems'):
    for x,f in((m,'music'),(s,'sfx')):wavfile.write(os.path.join(W,f+'.wav'),SR,x.astype(np.float32))

# ---- voice over the piece: the room gives way when they speak ----
f=lambda x,*a,**k:sosfilt(butter(*a,**k,fs=SR,output='sos'),x)
db=lambda x,k=None:20*np.log10(np.sqrt((x[k]**2).mean() if k is not None else (x**2).mean())+1e-9)
v=np.zeros(N);lines=[]
for l in J.get('lines',[]):
    x=np.fromfile(os.path.join(W,l['file']),np.float32).astype(np.float64);env=np.sqrt(sosfiltfilt(butter(2,14,fs=SR,output='sos'),x**2).clip(1e-12));on=env>env.max()*.06
    x=x*10**((-20-db(x,on))/20);i=int(l['at']*SR);k=min(len(x),N-i);v[i:i+k]+=x[:k] # every recording as loud as the others
speaks=bool(J.get('lines'))
if speaks:
    v=f(v,2,75,btype='high');v=v+.22*f(v,2,[2600,6200],btype='band')-.18*f(v,2,[230,420],btype='band')
    e=np.sqrt(sosfiltfilt(butter(2,14,fs=SR,output='sos'),v**2).clip(1e-12));L=20*np.log10(e+1e-9);act=L>-45;ref=np.percentile(L[act],70);gr=np.where(L>ref-6,-(L-(ref-6))*.38,0);v=v*10**(sosfiltfilt(butter(1,9,fs=SR,output='sos'),gr)/20)
    R=np.random.default_rng(3);t=np.arange(int(.45*SR))/SR;ir=np.stack([f(R.standard_normal(len(t)),2,[250,4200],btype='band')*np.exp(-t*13) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
    V=np.stack([v,v],1)+.055*np.stack([fftconvolve(v,ir[:,c])[:N] for c in(0,1)],1)
    V*=10**((-18-db(V[:,0],act))/20)
    k=int(.30*SR);c=np.concatenate([[0],np.cumsum(act)]);i=np.arange(N)+(k-1)//2+1;on=c[np.minimum(i,N)]>c[np.maximum(i-k,0)];d=sosfiltfilt(butter(1,2.2,fs=SR,output='sos'),on.astype(float)).clip(0,1)
else:V=np.zeros((N,2));act=np.zeros(N,bool);on=act;d=np.zeros(N)
music=J.get('music',True);mg=10**((-23.5-db(m[:,0]))/20)*10**(-9.5*d/20) if music else np.zeros(N);sg=10**((-27.5-db(s[:,0]))/20)*10**(-5.5*d/20);M=m*mg[:,None];X=s*sg[:,None]

# ---- loudness as people hear it (ITU-R BS.1770): voice and effects 3 dB above the film's mix, all at -13 LUFS; without a voice, softer ----
def lufs(x):
    y=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0);y=lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],y,axis=0)
    p=np.concatenate([np.zeros((1,2)),np.cumsum(y**2,0)]);h=int(.1*SR);b=int(.4*SR);z=((p[b::h][:len(p[:-b:h])]-p[:-b:h][:len(p[b::h])])/b).sum(1);l=lambda z:-.691+10*np.log10(z.mean()+1e-12)
    z=z[-.691+10*np.log10(z+1e-12)>-70];return l(z[-.691+10*np.log10(z+1e-12)>l(z)-10])
AIM=-13 if speaks else -17;soft=lambda x:np.tanh(x*1.05)/1.05;F=np.stack([(V+X).mean(1)]*2,1)*2**.5;G=10**((AIM-lufs(F+M))/20)
for _ in(0,1):A=soft(F*G);B=soft(M*G);G*=10**((AIM-lufs(A+B))/20)
top=np.abs(A+B).max();A,B=(A*.98/top,B*.98/top) if top>.98 else (A,B)
wavfile.write(os.path.join(W,'page-voice.wav'),SR,(A[:,0]*32767).astype(np.int16))
if music:wavfile.write(os.path.join(W,'page-music.wav'),SR,(B*32767).astype(np.int16))
P=np.abs(A+B).max();r=lambda x:round(float(x),1)
print(json.dumps(dict(lufs=r(lufs(A+B)),peak=r(20*np.log10(P+1e-9)),bpm=r(30/Q),under=r(lufs(A)-lufs(B)) if speaks and music else None)))
