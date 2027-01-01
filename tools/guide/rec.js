// 강의 영상 녹화기 (Playwright). 작업 폴더는 GUIDE_TMP (기본: 시스템 임시 폴더/guide)
//   node rec.js lines            나레이션 문장 목록 → lines.json
//   node rec.js check [c1,c2]    그리지 않고 끝까지 돌려 장면마다 길이와 막힌 곳을 보여 줌
//   node rec.js sheet c1 [초]    몇 초마다 한 장씩 모은 확인용 그림 → sheet_c1.jpg
//   node rec.js shot c1 12.5     그 시각의 원본 크기 한 장
//   node rec.js rec c1           c1.mp4(영상만) + c1.wav(효과음) + c1.json(나레이션 시각)
//   node rec.js sound c1         영상은 두고 소리(c1.wav)와 시각(c1.json)만 다시
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process'),{chromium}=require('playwright');
const ROOT=path.join(__dirname,'..','..'),TMP=process.env.GUIDE_TMP||path.join(os.tmpdir(),'guide'),FPS=+(process.env.FPS||60);fs.mkdirSync(TMP,{recursive:true});
const [cmd,arg,a2]=process.argv.slice(2),T=f=>path.join(TMP,f);
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),p=await b.newPage({viewport:{width:1000,height:900}}),errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e)));
 const TYPE={'.html':'text/html; charset=utf-8','.wav':'audio/wav','.png':'image/png','.webmanifest':'application/json'};
 await p.route('http://guide.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f)||!fs.statSync(f).isFile())return r.fulfill({status:404,body:''});let d=fs.readFileSync(f);if(f.endsWith('index.html')){d=String(d).replace('window.__rec={','window.__ev=s=>eval(s);window.__rec={');}r.fulfill({body:d,contentType:TYPE[path.extname(f)]||'application/octet-stream'});});
 await p.goto('http://guide.local/index.html');await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(()=>Promise.all(['700 40px','800 40px','900 40px'].map(f=>document.fonts.load(f+' "Noto Sans KR"','강의 영상 나레이션 검객 질풍참 패링')).concat(document.fonts.load('20px "Press Start 2P"'))));
 await p.evaluate(()=>{const s=document.getElementById('sndB');if(s){s.click();s.click();}});for(let i=0;i<60&&await p.evaluate(()=>__rec.ready())<45;i++)await p.waitForTimeout(200);
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});
 await p.evaluate(s=>{__ev(s);},['scenes.js','page.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n'));
 if(fs.existsSync(T('dur.json')))await p.evaluate(d=>{Object.assign(__guide.VO.dur,d);},JSON.parse(fs.readFileSync(T('dur.json'))));
 const all=await p.evaluate(()=>__guide.ids),ids=arg?arg.split(','):all;
 if(cmd==='lines'){const L=await p.evaluate(()=>__guide.lines());fs.writeFileSync(T('lines.json'),JSON.stringify(L,null,1));console.log(L.length,'문장',L.join('').replace(/[^가-힣]/g,'').length,'글자');}
 if(cmd==='check'){let tot=0;for(const id of ids){const r=await p.evaluate(([id,fps])=>{__guide.start(id,fps);const G=__guide.GUIDE.find(g=>g.id===id),o=[],out={};let ph=0,f0=0,f=0,last=null;const dbg=[];for(;f<fps*400;f++){const st=__guide.state();if(!st||st.ph!==ph){o.push([G.phases[ph].lab,((f-f0)/fps).toFixed(1)]);f0=f;if(!st)break;ph=st.ph;}
      if((f-f0)/fps>32){o.push([G.phases[ph].lab,'막힘 '+JSON.stringify(st.ks&&st.ks.map(String)).slice(0,90)]);break;}__guide.step();const q=__guide.off();if(q){const u=out[G.phases[ph].lab]||=[0,String(__guide.pos())];u[0]++;}}__guide.stop();return{f,o,out,miss:__guide.VO.miss};},[id,15]);tot+=r.f/15;console.log(id,(r.f/15).toFixed(1)+'초',r.o.map(q=>q.join(' ')).join(' | '),'화면 밖(1/15초)',JSON.stringify(r.out),r.miss.length?'목소리 없음 '+r.miss.length:'');}console.log('합계',tot.toFixed(1)+'초',errs.slice(0,3));}
 if(cmd==='sheet'){for(const id of ids){const ev=+(a2||2);const d=await p.evaluate(([id,ev])=>{const fps=30;__guide.start(id,fps);const src=[];const c=document.createElement('canvas'),W=640,H=360,N=4;const sh=[];let f=0;while(__guide.step()){if(f%Math.round(ev*fps)===Math.round(ev*fps*.6)){const I=document.createElement('canvas');I.width=W;I.height=H;sh.push([I,f/fps]);I.getContext('2d').drawImage(__guide.out,0,0,W,H);}if(++f>9000)break;}c.width=W*N;c.height=H*Math.ceil(sh.length/N);const g=c.getContext('2d');g.font='20px sans-serif';sh.forEach(([I,t],i)=>{const x=i%N*W,y=(i/N|0)*H;g.drawImage(I,x,y);g.fillStyle='#0f0';g.fillText(t.toFixed(1),x+6,y+350);});__guide.stop();return c.toDataURL('image/jpeg',.85);},[id,ev]);fs.writeFileSync(T('sheet_'+id+'.jpg'),Buffer.from(d.split(',')[1],'base64'));}console.log(errs.slice(0,3));}
 if(cmd==='shot'){const d=await p.evaluate(([id,t])=>{__guide.start(id,30);for(let i=0;i<t*30;i++)__guide.step();return __guide.jpg(.93);},[arg,+a2]);fs.writeFileSync(T('shot_'+arg+'_'+a2+'.jpg'),Buffer.from(d,'base64'));}
 if(cmd==='rec'||cmd==='sound'){for(const id of ids){await p.evaluate(([id,f])=>__guide.start(id,f),[id,FPS]);let n=0;if(cmd==='rec'){const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',String(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','14','-threads','2','-pix_fmt','yuv420p',T(id+'.mp4')],{stdio:['pipe','inherit','inherit']});
   for(;;){const L=await p.evaluate(()=>{const o=[];for(let i=0;i<10;i++){if(!__guide.step())return{o,end:1};o.push(__guide.jpg(.95));}return{o};});for(const d of L.o){n++;if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r));}if(L.end)break;}
   ff.stdin.end();await new Promise(r=>ff.on('close',r));}else{for(let q=10;q===10;n+=q)q=await p.evaluate(()=>{let i=0;while(i<10&&__guide.step())i++;return i;});}
   const au=await p.evaluate(()=>__guide.audio());fs.writeFileSync(T(id+'.wav'),Buffer.from(au,'base64'));const log=await p.evaluate(()=>({say:__guide.VO.log,miss:__guide.VO.miss}));fs.writeFileSync(T(id+'.json'),JSON.stringify({frames:n,fps:FPS,...log}));await p.evaluate(()=>__guide.stop());console.log(id,n+'장',(n/FPS).toFixed(1)+'초',log.miss.length?'목소리 없음!':'',errs.slice(0,3));}}
 await b.close();if(errs.length)process.exitCode=1;})().catch(e=>{console.error(e);process.exit(1);});
