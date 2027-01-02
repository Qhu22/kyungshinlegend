// 역패링 난이도 재기: 사람 흉내 방어자(반응 시간·박자 오차) vs 정해진 콤보를 쓰는 공격자
//   node tools/rptest.js [판 수] [C 값 덮어쓰기 JSON]     예: node tools/rptest.js 200 '{"rpw":9}'
// 사람이 누른 뒤 게임에 닿기까지 LAG(기본 3F: 화면·버튼 지연, 온라인 입력 지연도 3F) 만큼 늦음. LAG=0 은 지연 없는 이상적인 경우
// 시간은 화면 프레임(히트스톱 포함). 봇이 아니라 '보고 누르는' 사람 모델이라 봇 통계와 다름. 재미는 재지 못함
const fs=require('fs'),path=require('path'),src=fs.readFileSync(process.env.SRC||path.join(__dirname,'..','index.html'),'utf8');
const code=src.slice(src.indexOf('// ===== SIM-START'),src.indexOf('// ===== SIM-END'));
const N=+(process.argv[2]||150),OV=JSON.parse(process.argv[3]||'{}');
console.log(new Function('N','OV','process',code+`
let sd=1;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;},G=(m,s)=>m+s*Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.283*R());
const IDS=Object.keys(CHS).filter(x=>x!=='std'),HID=(d)=>({dx:0,dy:0,b:0});
// 공격자: 가까이 가서 J를 계속 침. style 0 연타 · 1 두 번 뒤 띄우기(공중 콤보) · 2 박자 흔들기
const ATK=st=>{let p=0,w=0,n=0;return(S,me,o)=>{const tw=Math.sign(o.x-me.x)||1,d=Math.abs(o.x-me.x);if(p){p=0;return{dx:0,dy:0,b:0};}if(me.gr&&me.st!=='atk'&&d>78)return{dx:tw,dy:0,b:0};
  if(w>0){w--;return{dx:0,dy:0,b:0};}p=1;w=st===2?(R()*9|0):1;const up=st===1&&me.st==='atk'&&me.lh&&o.cb>=2&&me.gr;return{dx:0,dy:up?-1:0,b:1};};};
// 방어자: see 금색을 보고 누름(평균 반응 m, 흔들림 s) · beat 좁혀지는 링에 박자를 맞춤 · mash 연타 · none 안 누름
const DEF_=(kind,m,s)=>{let at=-1,k=0,ring=-1,aim=0;return{f(S,me,t){
  if(me.st!=='hit'){at=-1;ring=-1;return 0;}
  if(kind==='mash')return t%6<2;
  for(const e of S.ev){if(e.i!==me.i)continue;if(e.k==='rqStart'){ring=t;if(kind==='beat')at=-2;}if(e.k==='rqZone'&&kind==='see')at=t+Math.max(9,Math.round(G(m,s)));}
  // 눈으로 링을 따라가므로 히트스톱에 링이 멈추면 사람도 기다림. 일러서 한 번 봐주면 0.2초 뒤 다시 누름
  if(kind==='beat'){if(at===-2&&me.rq>0){if(ring===t)aim=G(m,s);if(C.rpw-me.rq>=aim)at=t+1;}for(const e of S.ev)if(e.i===me.i&&e.k==='rpMiss'&&e.soft)at=t+12;}
  return at>0&&t>=at+LAG&&t<at+LAG+2;}};};
Object.assign(C,OV);const out=[];
const LAG=+(process.env.LAG||3),HUM=[['반응만·느림 0.30초','see',18,3],['반응만·보통 0.25초','see',15,2.5],['반응만·빠름 0.20초','see',12,2],['링 보고·초보 ±0.10초','beat',5,6],['링 보고·보통 ±0.06초','beat',5,3.6],['링 보고·능숙 ±0.035초','beat',4,2.1],['마구 연타','mash'],['안 누름','none']];
for(const[nm,kind,m,s]of HUM){let cmb=0,hit2=0,ok=0,dmg=0,rings=0,lock=0,hitsTo=0,tRing=0,nR=0,gold=0,dud=0,len=0,gk=0;
 for(const id of IDS)for(let st=0;st<3;st++)for(let g=0;g<Math.ceil(N/15);g++){const S=mkS();setCh(S,[id,'ryu']);PL(S,560,636);S.p[1].hp=S.p[1].mhp||S.p[1].hp;const A=ATK(st),D=DEF_(kind,m,s);let on=0,t0=0,esc=0,mx=0,gz=0,rg=0;const hp=S.p[1].hp;
  for(let t=0;t<420;t++){const o=S.p[1],ht=D.f(S,o,t);step(S,[A(S,S.p[0],o),{dx:0,dy:0,b:ht?4:0}]);
   for(const e of S.ev){if(e.i===1&&e.k==='rqStart'){rings++;if(on===1){nR++;tRing+=t-t0;on=2;}}if(e.i===1&&e.k==='rqZone')gz=1;if(e.i===1&&e.k==='rqStart')rg=1;if(e.i===1&&e.k==='rparry'){esc=1;hitsTo+=e.n;}if(e.i===1&&e.k==='rpMiss'&&!e.soft)lock++;}
   mx=Math.max(mx,o.cb);if(o.st==='hit'&&!on){on=1;t0=t;}if(on&&(esc||o.st!=='hit'&&o.st!=='stun')||S.rnd>0)break;}
  if(!on)continue;cmb++;if(mx>=2||esc)hit2++;ok+=esc;gold+=gz;if(rg&&!gz)dud++;dmg+=hp-S.p[1].hp;len+=mx;}
 out.push(nm.padEnd(18)+' 탈출 '+(ok/hit2*100).toFixed(0).padStart(3)+'%  금색을 본 판 중 '+(gold?ok/gold*100:0).toFixed(0).padStart(3)+'%  금색 전 끝난 링 '+(dud/cmb*100).toFixed(0)+'%  성공까지 '+(ok?(hitsTo/ok).toFixed(1):'-')+'타  콤보당 피해 '+(dmg/cmb).toFixed(1)+'  콤보당 링 '+(rings/cmb).toFixed(2)+'  잠김 '+(lock/cmb*100).toFixed(0)+'%  첫 타→링 '+(nR?(tRing/nR/60).toFixed(2):'-')+'초'+(kind==='none'?'  최대 연타 '+(len/cmb).toFixed(1):'')+'  (콤보 '+cmb+')');}
return out.join('\\n');`)(N,OV,process));
