// 칼 판정을 그림에 맞추는 도구 (17차 회의)
//   node tools/hitfit.js           그림과 판정의 앞쪽 거리 차이를 표로 보여 줌
//   node tools/hitfit.js --write   그림을 재서 판정표 HBX를 다시 굽고 index.html에 씀
// 외형(CHRD)·자세(MPX·MP)·기술의 a0/a1·pose를 바꿨으면 --write로 다시 구울 것. Playwright 필요
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const FILE=path.join(__dirname,'..','index.html'),WRITE=process.argv.includes('--write'),IDS=(process.argv.slice(2).find(x=>x[0]!=='-')||'').split(',').filter(Boolean);
// 페이지 안에서 실행: 기술마다 판정 프레임 동안 그려지는 칼·칼자국의 점
const collect=ids=>{const out=[];for(const id of ids.length?ids:Object.keys(CHS).filter(x=>x!=='std')){const KT=kitOf(id);
  for(const k in KT){const m=KT[k];if(!m||!m.b||!(m.a>0))continue;
    const f=mkF(0,id);Object.assign(f,{lk:id,x:600,y:m.air?480:600,gr:m.air?0:1,face:1,st:'atk',key:k,mv:m,su:m.s,cdmg:10});const pts=[],X=(x,y)=>pts.push([x/K,y/K,f.t-m.s]);
    for(let t=m.s+1;t<=m.s+m.a;t++){f.t=t;const g=rig(f,100,null),lk=lookOf(f);
      if(m.shs){const cx=Math.max(g.h2.x,g.hip.x+4)-10;for(let a=-50;a<=56;a+=6)X(cx+Math.cos(a*Math.PI/180)*25,g.h2.y+Math.sin(a*Math.PI/180)*25);continue;}
      for(let q=.15;q<=1.0001;q+=.05)X(g.hand.x+(g.tip.x-g.hand.x)*q,g.hand.y+(g.tip.y-g.hand.y)*q);
      if(m.pose==='spin'){for(let q=0;q<6.28;q+=.1)X(Math.cos(q)*52,-52*K+Math.sin(q)*17);continue;}
      if(m.thr){X(g.tip.x+(g.tip.x-g.hand.x)*.3,g.tip.y+(g.tip.y-g.hand.y)*.3);continue;}
      const a1=swAng(f,100),a0=swAng(Object.assign({},f,{t:Math.max(f.su,t-3)}),100);if(Math.abs(a1-a0)<4)continue;
      const R=smearR(f,g,lk);for(let u=0;u<=1;u+=.04)for(const r of[R,R*.8]){if(r<R&&(u<.15||u>.85))continue;const an=(a0+(a1-a0)*u)*Math.PI/180;X(g.sh.x+Math.cos(an)*r,g.sh.y+Math.sin(an)*r);}}
    out.push({id,k,n:m.n,air:!!m.air,pose:m.pose||'',a:m.a,split:m.a>=6&&!m.dive&&!m.thr&&!m.shs,b:m.b,bt:m.bt||null,pts});}}
  return out;};
// 표적 몸통 36×66. 줄마다 [상대 발 높이, 무게]
const ROWS={g:[[0,6],[-20,2],[-50,2],[-80,1],[-110,1]],a:[[0,4],[-35,2],[-70,1],[35,3],[70,2],[105,1]]},DX=[];for(let d=-220;d<=260;d+=4)DX.push(d);
const SPIN=new Set(['aN']),LOW=new Set(['gD']);
function rule(q){const k=q.k,both=SPIN.has(k)||q.pose==='spin'||q.pose==='pirou'||(k==='sN'&&!/dega/.test(q.pose)&&['ryu','muh','haru','rian','gaon'].includes(q.id))||k==='sN2'&&q.id==='soya';
  return{min:both?-400:k==='aB'?-400:/^[ga]U$|^sU$/.test(k)?-64:k==='sD'&&!/duck|low/.test(q.pose)?-80:k==='aC'?-40:k==='aD'?-50:-8,max:k==='aB'?8:400,low:LOW.has(k)||q.pose==='duck'||q.pose==='low'||q.pose==='stomp'};}
const inB=(B,x,dy)=>Math.abs(B[0]-x)<B[2]/2+18&&B[1]-B[3]/2<dy&&B[1]+B[3]/2>dy-66;
function fit(q,part){const R=rule(q),P=q.pts.filter(p=>p[0]>=R.min&&p[0]<=R.max),rows=q.air?ROWS.a:R.low?ROWS.g.slice(0,2):ROWS.g;if(!P.length)return[q.b,null];
  const V=rows.map(([dy])=>DX.map(x=>P.some(p=>Math.abs(p[0]-x)<=18&&p[1]<=dy&&p[1]>=dy-66)));
  const loss=(A,B)=>{let s=0;rows.forEach(([dy,w],i)=>DX.forEach((x,j)=>{const h=inB(A,x,dy)||(B&&inB(B,x,dy));if(h!==V[i][j])s+=w*(V[i][j]?1.2:1);}));return s;};
  const box=L=>{const xs=L.map(p=>p[0]),ys=L.map(p=>p[1]),x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys);return[x1,y1,x2,y2];},tb=e=>[(e[0]+e[2])/2,(e[1]+e[3])/2,e[2]-e[0],e[3]-e[1]];
  const near=e=>{if(part)return;if(R.max>100&&e[0]>10)e[0]=10;if(R.max<100&&e[2]<-10)e[2]=-10;};
  const opt=E=>{E.forEach((e,i)=>{if(!i)near(e);});let best=loss(...E.map(tb));for(const st of[16,8,4,2])for(let it=0,go=1;go&&it<40;it++){go=0;for(const e of E)for(let c=0;c<4;c++)for(const s of[-st,st]){const o=e[c];e[c]+=s;if(e[2]-e[0]<16||e[3]-e[1]<14||(!part&&e===E[0]&&((R.max>100&&e[0]>10)||(R.max<100&&e[2]<-10)))||(e===E[0]&&e[3]>-2&&!q.air)){e[c]=o;continue;}const l=loss(...E.map(tb));if(l<best-1e-9){best=l;go=1;}else e[c]=o;}}return best;};
  const lo=P.filter(p=>p[1]>-72),one=[box(lo.length>4?lo:P)],l1=opt(one);let res=one;
  const hi=P.filter(p=>p[1]<(q.air?-50:-66));if(!R.low&&hi.length>4){const two=[box(lo.length>4?lo:P),box(hi)],l2=opt(two);if(l2<l1*.88)res=two;}
  // 급강하: 한 프레임에 20 넘게 떨어지므로 지나온 높이까지 넣음(얇으면 사이를 건너뜀)
  if(q.k==='aD'){res[0][0]=Math.min(res[0][0],-26);res[0][1]-=20;}
  const rd=e=>tb(e).map(Math.round);return[rd(res[0]),res[1]?rd(res[1]):null];}
// 칼이 몸 둘레를 도는 긴 기술: 시간대마다 따로 맞춤. 어느 시간대든 그때 칼이 지나가는 너비가 전체의 65%를 밑돌 때만 나눔
function phases(q,A,B){const n=Math.min(4,Math.round(q.a/3)),R=rule(q),out=[];let min=1;const W=P=>{const v=range(x=>P.some(z=>Math.abs(z[0]-x)<=18&&z[1]<=0&&z[1]>=-66));return v?v[1]-v[0]:0;},all=W(q.pts.filter(p=>p[0]>=R.min&&p[0]<=R.max))||1;
  for(let i=0;i<n;i++){const P=q.pts.filter(p=>Math.min(n-1,Math.floor((p[2]-1)*n/q.a))===i),G=P.filter(p=>p[0]>=R.min&&p[0]<=R.max);min=Math.min(min,W(G)/all);if(G.length<4){out.push(null);continue;}const[a,b]=fit(Object.assign({},q,{pts:P}),1);out.push(b?[a,b]:[a]);}
  if(min>=.65)return null;for(let i=0;i<n;i++)if(!out[i])out[i]=out[i-1]||out.find(Boolean);return out;}
const range=(t)=>{let a=null,b=null;for(const d of DX)if(t(d)){if(a==null)a=d;b=d;}return a==null?null:[a,b];};
(async()=>{const br=await chromium.launch(),p=await br.newPage();await p.route('**/*',r=>{if(!/index\.html/.test(r.request().url()))return r.abort();return r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(FILE,'utf8').replace('window.__dbg={','window.__ev=s=>eval(s);window.__dbg={')});});
  await p.goto('http://hitfit.local/index.html');await p.waitForFunction(()=>window.__ev);const D=await p.evaluate(([s,a])=>__ev('('+s+')')(a),[String(collect),IDS]);await br.close();
  const T={};let np=0,n=0,sum=0,bad=0;const show=[];
  for(const q of D){const[A,B]=WRITE?fit(q):[q.b,q.bt];const E=(T[q.id]=T[q.id]||{})[q.k]=B?[A,B]:[A];if(WRITE&&q.split){const ph=phases(q,A,B);if(ph){E[1]=B||0;E[2]=ph;np++;}}
    const R=rule(q),P=q.pts.filter(z=>z[0]>=R.min&&z[0]<=R.max),v=range(x=>P.some(z=>Math.abs(z[0]-x)<=18&&z[1]<=0&&z[1]>=-66)),h=range(x=>inB(A,x,0)||(B&&inB(B,x,0))),e=q.k==='aB'?0:1;
    const d=v&&h?(h[e]-v[e])*(e?1:-1):0;n++;sum+=Math.abs(d);if(Math.abs(d)>16){bad++;show.push(q.id+'.'+q.k+' '+(d>0?'+':'')+d);}}
  console.log('기술 '+n+'개 · 앞쪽 끝 차이 평균 '+(sum/n).toFixed(1)+' · 16 넘게 어긋난 기술 '+bad);console.log(show.join('  '));
  if(WRITE){let s=fs.readFileSync(FILE,'utf8');const cur=s.match(/\/\*HBX\*\/const HBX=(\{[\s\S]*?\});\/\*HBX\*\//);const old=IDS.length?new Function('return '+cur[1])():{};Object.assign(old,T);
    const txt='{\n'+Object.keys(old).map(id=>' '+id+':{'+Object.keys(old[id]).map(k=>k+':'+JSON.stringify(old[id][k])).join(',')+'}').join(',\n')+'}';s=s.replace(cur[0],()=>'/*HBX*/const HBX='+txt+';/*HBX*/');fs.writeFileSync(FILE,s);console.log('시간대로 나눈 기술 '+np+'개 · index.html에 씀');}})();
