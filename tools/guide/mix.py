# 섞기: 장면 영상(c0~c11) + 효과음 + 나레이션 + 배경음(직접 합성) → guide.mp4, guide.vtt, chapters.json
#   python3 mix.py [CRF]     python3 mix.py sound (그림은 두고 소리만 다시)
import os,sys,json,subprocess,tempfile,numpy as np,soundfile as sf
T=os.environ.get('GUIDE_TMP') or os.path.join(tempfile.gettempdir(),'guide');SR=48000;P=lambda f:os.path.join(T,f)
IDS=['c%d'%i for i in range(12)];CRF=sys.argv[1] if len(sys.argv)>1 else '24'
D=json.load(open(P('dur.json'),encoding='utf8'))
def load(f):
    x,sr=sf.read(f,always_2d=True);x=x.astype(np.float64)
    if sr!=SR:
        n=int(len(x)*SR/sr);N=len(x);X=np.fft.rfft(x,axis=0);k=n//2+1;Y=np.zeros((k,x.shape[1]),complex);m=min(k,len(X));Y[:m]=X[:m];x=np.fft.irfft(Y,n,axis=0)*n/N
    return x if x.shape[1]==2 else np.repeat(x,2,1)
# ── 배경음: 5음계 뜯는 현 + 낮은 북 + 얇은 화음. 외부 음원 없음
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d,v,rng):
    t=np.arange(int(d*SR))/SR;f=hz(m);vib=1+.004*np.sin(2*np.pi*5.2*t)*np.clip((t-.25)/.5,0,1);ph=2*np.pi*np.cumsum(f*vib)/SR;y=np.zeros_like(t)
    for n in range(1,9):y+=np.sin(ph*n*(1+.00025*n*n)+rng.random()*6)/n**1.35*np.exp(-t*(1.5+.9*n))
    y*=np.minimum(1,t/.003);y[-400:]*=np.linspace(1,0,400);return y*v
def drum(d,f0,v):
    t=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*np.cumsum(f0*(1+1.1*np.exp(-t*28)))/SR)*np.exp(-t*8)*np.minimum(1,t/.002)*v
def tick(rng,v):
    t=np.arange(int(.07*SR))/SR;n=rng.standard_normal(len(t));return np.diff(n,prepend=0)*np.exp(-t*70)*v
def music(total,sect):
    rng=np.random.default_rng(7);y=np.zeros((int((total+8)*SR),2));bt=60/88;bar=bt*4;SC=[50,53,55,57,60,62,65,67,69,72,74];CH=[[38,50,57,65],[34,53,58,62],[36,52,55,60],[38,50,57,60]]
    def put(at,w,pan=0.):
        i=int(at*SR);e=min(len(y),i+len(w));
        if i<len(y):y[i:e,0]+=w[:e-i]*(1-pan)*.7;y[i:e,1]+=w[:e-i]*(1+pan)*.7
    k=5;mot=[int(x) for x in rng.integers(-2,3,8)]
    for b in range(int(total/bar)+1):
        at=b*bar;lv=next(l for a,z,l in sect if a<=at<z) if at<sect[-1][1] else 1;c=CH[(b//2)%4];t=np.arange(int(bar*1.15*SR))/SR;env=np.minimum(1,t/.9)*np.minimum(1,(t[-1]-t)/.5)
        pad=sum(np.sin(2*np.pi*hz(m)*t*(1+.0008*j))+.35*np.sin(4*np.pi*hz(m)*t) for j,m in enumerate(c[1:]))*env*.035;put(at,pad,-.2);put(at,np.roll(pad,350),.25);put(at,np.sin(2*np.pi*hz(c[0])*t)*env*.10)
        if b%8==0:mot=[int(x) for x in rng.integers(-2,3,8)]
        for s in range(8):
            if rng.random()<(.34 if lv==1 else .58) or s==0:
                k=min(len(SC)-1,max(0,k+mot[s]+(1 if k<3 else -1 if k>8 else 0)));put(at+s*bt/2+rng.random()*.008,pluck(SC[k],1.9,.15*(1 if s%4==0 else .72),rng),rng.uniform(-.35,.35))
        if lv>=2:
            for s,v in((0,.34),(3,.16),(4,.26),(6,.14)):put(at+s*bt/2,drum(.55,58,v))
            for s in(2,5,7):put(at+s*bt/2,tick(rng,.035),.3)
        else:put(at,drum(.7,50,.17))
    dl=int(bt*.75*SR);w=y.copy()
    for g,n in((.28,1),(.12,2)):w[dl*n:]+=y[:-dl*n][:,::-1]*g
    return w[:int(total*SR)]
if __name__=='__main__':
    J=[json.load(open(P(i+'.json'),encoding='utf8')) for i in IDS];off=[];t=0
    for j in J:off.append(t);t+=j['frames']/j['fps']
    tot=t;N=int(tot*SR);vo=np.zeros(N);fx=np.zeros((N,2));cue=[]
    for i,j,o in zip(IDS,J,off):
        w=load(P(i+'.wav'));a=int(o*SR);e=min(N,a+int(j['frames']/j['fps']*SR));w=w[:e-a].copy();n=int(.03*SR);w[-n:]*=np.linspace(1,0,n)[:,None];fx[a:a+len(w)]+=w
        for s,q in zip(j['say'],j['say'][1:]+[{'t':j['frames']/j['fps'],'k':'(장 끝)'}]):
            if s['t']+D[s['k']]['d']>q['t']:print('나레이션 겹침!',i,s['k'],'/',q['k'])
        for s in j['say']:
            d=D[s['k']];x=load(os.path.join(T,'voice',d['f']))[:,0];b=int((o+s['t'])*SR);q=min(N,b+len(x));vo[b:q]+=x[:q-b]
            for tx,p,r in d['seg']:cue.append((o+s['t']+p,o+s['t']+r,tx))
    # 말하는 동안 효과음과 음악을 낮춤 (올릴 땐 천천히)
    h=480;act=np.array([np.abs(vo[i:i+h]).max()>.01 for i in range(0,N,h)],float);g=np.zeros_like(act);s=0.
    fut=np.array([act[i:i+14].max() for i in range(len(act))])
    for i,a in enumerate(fut):s+=(a-s)*(.16 if a>s else .022);g[i]=s
    G=np.interp(np.arange(N),np.arange(len(g))*h,g)[:,None]
    lv={0:2,7:2,8:2,9:2,10:2};sect=[(off[i],off[i+1] if i<11 else tot,lv.get(i,1)) for i in range(12)];bg=music(tot,sect);bg*=.05/np.sqrt((bg**2).mean())
    pk=np.sqrt((fx[np.abs(fx)>.01]**2).mean());fx*=.14/pk;fd=np.ones(N);n=int(3*SR);fd[-n:]=np.linspace(1,0,n);fd[:SR]=np.linspace(0,1,SR)
    mix=vo[:,None]*1.25+fx*(1-.5*G)+bg*(1-.55*G)*fd[:,None];mix=np.tanh(mix*1.05)/1.05
    for nm,q in(('voice',vo[:,None]*1.25),('sfx',fx*(1-.5*G)),('music',bg*(1-.55*G))):
        m=G[:,0]>.8;print(nm,'말하는 동안 %.1f dB'%(20*np.log10(np.sqrt((q[m]**2).mean())+1e-9)))
    sf.write(P('mix.wav'),mix,SR);open(P('list.txt'),'w').write(''.join("file '%s'\n"%P(i+'.mp4') for i in IDS))
    f=lambda t:'%02d:%02d:%06.3f'%(t//3600,t//60%60,t%60)
    open(P('guide.vtt'),'w',encoding='utf8').write('WEBVTT\n\n'+''.join('%s --> %s\n%s\n\n'%(f(a),f(b),x) for a,b,x in cue));json.dump({'off':[round(o,2) for o in off],'total':round(tot,2)},open(P('chapters.json'),'w'));print('길이 %d:%04.1f'%(tot//60,tot%60),[round(o,1) for o in off])
    AU=['-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest']
    if CRF=='sound':os.replace(P('guide.mp4'),P('old.mp4'));subprocess.run(['ffmpeg','-y','-loglevel','error','-i',P('old.mp4'),'-i',P('mix.wav'),'-map','0:v','-map','1:a','-c:v','copy',*AU,P('guide.mp4')],check=True);sys.exit()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',P('list.txt'),'-i',P('mix.wav'),'-map','0:v','-map','1:a','-c:v','libx264','-preset',os.environ.get('PRESET','medium'),'-crf',CRF,'-tune','animation','-pix_fmt','yuv420p','-g','300',*AU,P('guide.mp4')],check=True)
    print(os.path.getsize(P('guide.mp4'))//1024,'KB')
