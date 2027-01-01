# 나레이션 만들기: lines.json → voice/<번호>.wav + dur.json  (Supertonic 3, 오프라인 · sherpa-onnx)
#   python3 voice.py <모델 폴더> [음성 인식 모델 폴더]   이미 만든 문장은 다시 만들지 않음
#   인식 모델(SenseVoice)을 주면 문장마다 세 벌 만들어 가장 또렷하게 알아들은 것을 고름
import sys,os,re,json,hashlib,tempfile,numpy as np,soundfile as sf,sherpa_onnx
from concurrent.futures import ProcessPoolExecutor
T=os.environ.get('GUIDE_TMP') or os.path.join(tempfile.gettempdir(),'guide');V=os.path.join(T,'voice');os.makedirs(V,exist_ok=True)
NARR=6
SAYAS=[('3.5초쯤','삼 점 오 초쯤'),('1.25배','일 점 이오 배'),('1.3배','일 점 삼 배'),('100이','백이'),('3초 만에','삼 초 만에'),('A와 D','에이와 디'),('J','제이'),('K','케이'),('L','엘'),('U','유')]
def spoken(t):
    for a,b in SAYAS:t=t.replace(a,b)
    return t
def name(k):return hashlib.md5((k+spoken(k)+'v4').encode()).hexdigest()[:12]
tts=asr=None
def init(d,a):
    global tts,asr;d=d.rstrip('/')+'/'
    tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx',text_encoder=d+'text_encoder.int8.onnx',vector_estimator=d+'vector_estimator.int8.onnx',vocoder=d+'vocoder.int8.onnx',tts_json=d+'tts.json',unicode_indexer=d+'unicode_indexer.bin',voice_style=d+'voice.bin'),num_threads=1,provider='cpu')))
    if a:a=a.rstrip('/')+'/';asr=sherpa_onnx.OfflineRecognizer.from_sense_voice(model=a+'model.int8.onnx',tokens=a+'tokens.txt',num_threads=1,language='ko',use_itn=False)
def miss(x,sr,t):
    s=asr.create_stream();s.accept_waveform(sr,x.astype(np.float32));asr.decode_stream(s);a,b=[re.sub(r'[^가-힣]','',q) for q in(t,s.result.text)]
    p=list(range(len(b)+1))
    for i,c in enumerate(a):
        q=[i+1]
        for j,e in enumerate(b):q.append(min(p[j]+(c!=e),p[j+1]+1,q[-1]+1))
        p=q
    return p[-1]/max(1,len(a))
def one(t,v):
    best=None
    for steps in(16,20,24) if asr else(24,):
        g=sherpa_onnx.GenerationConfig();g.sid=NARR if v=='n' else int(v);g.num_steps=steps;g.speed=.95 if v=='n' else .93;g.extra['lang']='ko'
        a=tts.generate(t,g);x=np.array(a.samples,dtype=np.float64);sr=a.sample_rate;i=np.flatnonzero(np.abs(x)>.012);x=x[max(0,i[0]-int(.03*sr)):i[-1]+int(.08*sr)]
        e=miss(x,sr,t) if asr else 0
        if best is None or e<best[0]-.001:best=(e,x,sr)
        if e<.04:break
    e,x,sr=best;r=np.sqrt((x[np.abs(x)>.01]**2).mean());x=np.tanh(x*.115/r*1.15)/1.15;n=int(.015*sr);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);return e,x,sr
def make(k):
    f=os.path.join(V,name(k))
    if not os.path.exists(f+'.json'):
        v,t=k.split('|',1);out=[];seg=[];at=0;bad=0
        for q in re.split(r'(?<=[.?!])\s+',t):
            e,x,sr=one(spoken(q),v);bad=max(bad,e);gap=np.zeros(int(sr*.34))
            if out:out.append(gap);at+=len(gap)
            seg.append([q,round(at/sr,3),round((at+len(x))/sr,3)]);out.append(x);at+=len(x)
        sf.write(f+'.wav',np.concatenate(out),sr);json.dump({'d':round(at/sr,3),'f':name(k)+'.wav','seg':seg,'miss':round(bad,2)},open(f+'.json','w',encoding='utf8'),ensure_ascii=False)
    return k,json.load(open(f+'.json',encoding='utf8'))
if __name__=='__main__':
    L=json.load(open(os.path.join(T,'lines.json'),encoding='utf8'))
    with ProcessPoolExecutor(4,initializer=init,initargs=(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else '')) as P:D=dict(P.map(make,L))
    json.dump(D,open(os.path.join(T,'dur.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1);print(len(D),'문장',round(sum(q['d'] for q in D.values())),'초')
    for k,q in D.items():
        if q['miss']>.2:print('확인',q['miss'],k)
