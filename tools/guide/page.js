// 게임 페이지 안에서 실행: 나레이션 시계(VO), 고정 확대 화면, 강의용 덧그림. 게임 코드는 건드리지 않고 녹화할 때만 함수를 바꿔 끼운다.
const GV={fl:0,key:'',keyT:-1e9,ptr:null,card:null,splash:null,spT:0,tri:0,triT:0,list:null,li:0,liT:0,title:0,tT:0,sub:null,cut:0,kp:{},lastB:0};
const OUT=document.createElement('canvas');OUT.width=1920;OUT.height=1080;const ox=OUT.getContext('2d');
const FT=ox.fillText;ox.fillText=function(t,...a){if(!/^F\d+( |$)/.test(t))FT.call(this,t,...a);}; // 프레임 번호는 빼고 그림

const VO={dur:{},end:-1e9,log:[],free:()=>VT>=VO.end+330,
 say(t,v){const k=(v==null?'n':v)+'|'+t,d=VO.dur[k];if(d==null&&!VO.miss.includes(k))VO.miss.push(k);VO.log.push({t:REC.f/REC.fps,k});VO.end=VT+(d==null?2500:d.d*1000);GV.sub={s:VT,e:VO.end,seg:cutSeg(d?d.seg:[[t,0,2.5]])};},miss:[]};
const lsPhase0=lsPhase;
lsPhase=function(n){const Lc=LS.cur,Pn=Lc.L.phases[n];Object.assign(GV,{fl:0,key:'',ptr:null,card:null,splash:null,tri:0,list:null,li:0,title:0,sub:null,cut:VT,kp:{},rec:null});
  lsPhase0(n);showBox=!!Pn.box;showLbl=false;const old=Lc.R[0].cb;
  const cb=c=>{const a=c[1];switch(c[0]){
    case 'say':VO.say(a,c[2]);break;case 'holdv':Lc.hold=Math.max(0,VO.end-VT+(c[1]||160));break;
    case 'key':GV.key=a;GV.keyT=VT;break;case 'ptr':GV.ptr=a?{r:a,t:c[2],s:VT}:null;break;case 'flag':GV.fl=a;break;
    case 'card':GV.card={n:a,t:c[2],s:c[3],at:VT};break;case 'splash':if(a){GV.splash=a;GV.spT=VT;}else{GV.splash=null;GV.cut=VT;}break;
    case 'tri':GV.tri=a;GV.triT=VT;break;case 'list':GV.list=a;GV.liT=VT;break;case 'li':GV.li=a+1;GV.liT=VT;break;case 'title':GV.title=a;GV.tT=VT;break;
    default:old(c);}};
  Lc.R[0].cb=Lc.R[1].cb=cb;};
const BEATOK=(S,me)=>me.st==='atk'&&me.lh&&me.t-me.su-me.mv.a>=3;
// 스크립트 안의 ['beat'] = 가온 정박까지 기다리기
for(const L of GUIDE)for(const Pn of L.phases)for(const s of[Pn.p1,Pn.p2])if(s)for(let i=0;i<s.length;i++)if(s[i][0]==='beat')s[i]=['u',BEATOK];
lsCardStep=()=>false;lsOverlay=()=>{};
const hud0=hud,combo0=comboHud;let HQ=null;hud=()=>{HQ=1;};comboHud=(c,a,b)=>{HQ=2;};
const KF='"Press Start 2P"',NF='"Noto Sans KR"',GOLD='#ffd35a';
const keyOf=v=>({dx:v.dx,dy:v.dy,b:v.b});
const lsIn0=lsIn;lsIn=function(i){const v=lsIn0(i);if(i===0){const k=GV.kp,n=VT;if(v.dx<0)k.A=n;if(v.dx>0)k.D=n;if(v.dy<0)k.W=n;if(v.dy>0)k.S=n;for(const[b,q]of[[1,'J'],[2,'K'],[4,'L'],[8,'SPACE'],[16,'SHIFT'],[32,'U']])if(v.b&b)k[q]=n;}return v;};
function rr(x,y,w,h,f,s,lw){ox.fillStyle=f;ox.fillRect(x,y,w,h);if(s){ox.strokeStyle=s;ox.lineWidth=lw||3;ox.strokeRect(x,y,w,h);}}
function tx(t,x,y,f,col,al,st,sw){ox.font=f;ox.textAlign=al||'center';ox.textBaseline='middle';if(st){ox.lineJoin='round';ox.lineWidth=sw||8;ox.strokeStyle=st;ox.strokeText(t,x,y);}ox.fillStyle=col;ox.fillText(t,x,y);}
function keyBand(){if(!GV.key)return;const u=eo((VT-GV.keyT)/220),parts=GV.key.split(/(\[[^\]]+\])/).filter(Boolean);let w=0;
  const M=parts.map(p=>{const k=p[0]==='['&&p.endsWith(']'),t=k?p.slice(1,-1):p.replace(/^ +| +$/g,' ');const asc=/^[A-Z]+$/.test(t);ox.font=k?(asc?'26px '+KF:'800 32px '+NF):'800 38px '+NF;const q=k?Math.max(62,ox.measureText(t).width+34):ox.measureText(t).width+ (t===' '?10:16);w+=q;return{k,t,q,asc};});
  const x0=960-w/2,y=262;ox.save();ox.globalAlpha=u;ox.translate(0,(1-u)*-20);rr(x0-44,y-50,w+88,100,'rgba(10,8,22,.88)');ox.fillStyle=GOLD;ox.fillRect(x0-44,y-50,8,100);let x=x0;
  for(const m of M){if(m.k){rr(x+4,y-29,m.q-8,62,'#8d7433');rr(x+4,y-33,m.q-8,58,'#fff6d8',null);tx(m.t,x+m.q/2,y-3,m.asc?'26px '+KF:'800 32px '+NF,'#14111e');}else tx(m.t,x+m.q/2,y,'800 38px '+NF,'#ffffff');x+=m.q;}ox.restore();}
function pad(){const K=[['W',118,0],['A',56,62],['S',118,62],['D',180,62],['J',268,62],['K',330,62],['L',392,62],['U',330,0]],x0=34,y0=876;ox.save();rr(x0-12,y0-10,466,196,'rgba(10,8,22,.62)');
  const one=(t,x,y,w)=>{const a=Math.max(0,1-(VT-(GV.kp[t]??-1e9))/260),on=a>0;rr(x0+x-28,y0+y+(on?4:0),w,52,on?GOLD:'#231f3d',on?'#fff':'#5a5380',2);tx(t,x0+x-28+w/2,y0+y+(on?4:0)+28,(t.length>1?14:20)+'px '+KF,on?'#14111e':'#8f8aa8');};
  for(const[t,x,y]of K)one(t,x,y,56);one('SHIFT',56,124,118);one('SPACE',180,124,268);ox.restore();}
function wrap(t,mw){const w=t.split(' ');const L=[''];for(const q of w){const c=L[L.length-1],n=c?c+' '+q:q;if(ox.measureText(n).width>mw&&c)L.push(q);else L[L.length-1]=n;}if(L.length===2){/* 두 줄 길이 맞추기 */let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),wa=ox.measureText(a).width,wb=ox.measureText(b).width,m=Math.max(wa,wb)+(/[,.]$/.test(a)?-90:0);if(Math.max(wa,wb)<=mw&&(!best||m<best[0]))best=[m,[a,b]];}if(best)return best[1];}return L;}
// 자막: 문장별 실제 시각을 쓰고, 긴 문장은 쉼표에서 나눔
function cutSeg(sg){const o=[];for(const[t,a,b]of sg){const q=t.length>46?t.split(/(?<=,) /):[t],g=[];for(const w of q){if(g.length&&(g[g.length-1]+w).length<40)g[g.length-1]+=' '+w;else g.push(w);}const n=g.reduce((m,w)=>m+w.length,0);let u=a;for(const w of g){const e=u+(b-a)*w.length/n;o.push([w,u*1000,e*1000]);u=e;}}return o;}
function subNow(s,t){const u=t-s.s;let r=s.seg[0][0];for(const q of s.seg)if(u>=q[1]-60)r=q[0];return r;}
function subs(){const s=GV.sub;if(!s||GV.splash||VT>s.e+260)return;const t=subNow(s,VT);ox.font='700 40px '+NF;const L=wrap(t,GV.pad?960:1400),cx=GV.pad?1080:960,w=Math.max(...L.map(q=>ox.measureText(q).width))+56,h=L.length*54+22,y=1046-h;
  rr(cx-w/2,y,w,h,'rgba(8,6,18,.84)');L.forEach((q,i)=>tx(q,cx,y+38+i*54,'700 40px '+NF,'#ffffff'));}
function chapTag(L){const n=GUIDE.indexOf(L);rr(742,24,436,104,'rgba(11,10,22,.86)',GOLD,3);const s=LS.cur.sp<1;tx(s?'SLOW x'+LS.cur.sp:'PIXEL DUEL GUIDE',960,54,'15px '+KF,s?'#ff9b7a':GOLD);tx(L.title,960,95,'900 34px '+NF,'#fff');}
function img(id){const k='_'+id;if(!GV[k]){const I=new Image();I.src=cardImg(id);GV[k]=I;}return GV[k];}
function bgPanel(a){ox.fillStyle='rgba(9,7,20,'+a+')';ox.fillRect(0,0,1920,1080);}
function cardDraw(){const c=GV.card,t=VT-c.at,u=eo(t/420);bgPanel(1);for(let k=0;k<70;k++){ox.fillStyle=k%6?'#2b2652':GOLD;const s=k%6?4:3;ox.fillRect(((k*397)+t*(.01+k%5*.006))%1920,(k*213)%1080,s,s);}
  ox.save();ox.globalAlpha=u;tx(String(c.n),960-(1-u)*80,360,'150px '+KF,'#2e2850');tx(String(c.n),952-(1-u)*80,352,'150px '+KF,GOLD);tx(c.t,960+(1-u)*80,560,'900 118px '+NF,'#fff');ox.fillStyle=GOLD;ox.fillRect(960-260*u,650,520*u,5);tx(c.s,960,714,'700 42px '+NF,'#b9b4d4');ox.restore();}
function splash(){const id=GV.splash,d=CHRD[id],u=CHUI[id],t=VT-GV.spT,a=eo(t/320),T=TEAM[0];bgPanel(.93);
  ox.save();ox.fillStyle=(d.hair&&d.coat&&d.coat[0])||'#333';ox.globalAlpha=.5;ox.beginPath();ox.moveTo(0,0);ox.lineTo(820*a,0);ox.lineTo(620*a,1080);ox.lineTo(0,1080);ox.fill();ox.globalAlpha=1;ox.fillStyle=GOLD;ox.beginPath();ox.moveTo(820*a,0);ox.lineTo(828*a,0);ox.lineTo(628*a,1080);ox.lineTo(620*a,1080);ox.fill();
  const I=img(id);ox.imageSmoothingEnabled=false;ox.drawImage(I,60-(1-a)*300,130,48*13,62*13);ox.restore();
  ox.save();ox.globalAlpha=a;ox.translate((1-a)*120,0);const n=ROSTER.indexOf(id)+1;tx('FIGHTER '+String(n).padStart(2,'0')+' / 15',860,236,'24px '+KF,GOLD,'left');
  tx(d.title.slice(0,-d.name.length).replace(/\(.*?\)/,'').trim(),860,318,'700 48px '+NF,'#b9b4d4','left');tx(d.name,856,430,'900 128px '+NF,'#fff','left');
  tx(u.role,860,552,'700 40px '+NF,GOLD,'left');rr(860,596,ox.measureText('').width+4,0,'#000');
  ['체력','속도','리치','위력'].forEach((q,i)=>{tx(q,860,636+i*46,'700 28px '+NF,'#b9b4d4','left');for(let k=0;k<5;k++)rr(940+k*54,624+i*46,48,22,k<u.st[i]*eo((t-200)/500)?GOLD:'#2b2652');});
  tx('난이도',1260,636,'700 28px '+NF,'#b9b4d4','left');tx('★'.repeat(u.diff)+'☆'.repeat(3-u.diff),1370,636,'700 34px '+NF,GOLD,'left');tx('고유 규칙',1260,696,'700 28px '+NF,'#b9b4d4','left');tx(u.rule,1260,746,'900 44px '+NF,'#fff','left');
  rr(860,850,960,104,'rgba(255,255,255,.07)');ox.fillStyle=GOLD;ox.fillRect(860,850,8,104);let fs=40;do{ox.font='700 '+fs+'px '+NF;fs-=2;}while(ox.measureText('“'+u.q+'”').width>910);tx('“'+u.q+'”',892,902,ox.font,'#fff','left');ox.restore();}
function tri(){const t=VT-GV.triT,N=[['패링','L',960,350,'#4cc0ff'],['질풍참','SHIFT',1330,770,'#c58cff'],['강베기','J 길게',590,770,'#ff7a5a']];bgPanel(.9);tx('서로 물리는 세 가지',960,120,'900 52px '+NF,'#fff');
  const ar=(a,b,n)=>{const on=GV.tri>=n,u=GV.tri===n?eo(t/450):on?1:0;const dx=b[2]-a[2],dy=b[3]-a[3],l=Math.hypot(dx,dy),x1=a[2]+dx/l*130,y1=a[3]+dy/l*130,L=(l-275)*u;if(!on)return;ox.save();ox.translate(x1,y1);ox.rotate(Math.atan2(dy,dx));ox.fillStyle=GV.tri===n?GOLD:'#8d7433';ox.fillRect(0,-7,L,14);ox.beginPath();ox.moveTo(L+30,0);ox.lineTo(L-6,-24);ox.lineTo(L-6,24);ox.fill();ox.restore();};
  ar(N[0],N[1],1);ar(N[2],N[0],2);ar(N[1],N[2],3);for(const[n,k,x,y,c]of N){ox.fillStyle='#15132a';ox.strokeStyle=c;ox.lineWidth=7;ox.beginPath();ox.arc(x,y,112,0,6.3);ox.fill();ox.stroke();tx(n,x,y-14,'900 50px '+NF,'#fff');tx(k,x,y+40,'700 28px '+NF,c);}}
function list(){bgPanel(.92);tx('연습 순서',960,200,'900 72px '+NF,'#fff');GV.list.forEach((q,i)=>{if(i>=GV.li)return;const u=i===GV.li-1?eo((VT-GV.liT)/350):1,y=350+i*140,on=i===GV.li-1;ox.save();ox.globalAlpha=u;ox.translate((1-u)*80,0);rr(430,y-54,1060,108,on?'#2a2352':'#17142c',on?GOLD:'#3a3468',4);rr(458,y-32,64,64,GOLD);tx(String(i+1),490,y+3,'26px '+KF,'#14111e');tx(q,560,y+2,'800 46px '+NF,on?'#fff':'#b9b4d4','left');ox.restore();});}
function title(){const t=VT-GV.tT,u=eo(t/500);bgPanel(GV.title===2?.94:.72);ox.save();ox.globalAlpha=u;const R=ROSTER;R.forEach((id,i)=>{const v=eo((t-200-i*70)/300),x=960+(i-7)*118,I=img(id);if(v<=0)return;ox.globalAlpha=v;ox.imageSmoothingEnabled=false;ox.drawImage(I,x-96,600+(1-v)*40,192,248);});ox.globalAlpha=u;
  tx('패링 대전',960,300,'900 150px '+NF,'#fff','center','#14111e',18);tx('픽셀 검객',960,440,'900 92px '+NF,GOLD,'center','#14111e',14);tx(GV.title===2?'다음 승부에서 만나요':'10분 총정리 강의',960,545,'700 44px '+NF,'#d6d1ee');if(GV.title===2)tx('나레이션 · AI 음성(Supertonic 3)   음악 · 합성음',960,905,'600 26px '+NF,'#8f8aa8');ox.restore();}
function tags(z,sx,sy){const Lc=LS.cur,Pn=Lc.L.phases[Lc.ph];if(Lc.pt>2600&&!Pn.ch||S.ul||FIN||S.uf>0)return;S.p.forEach((f,i)=>{if(f.st==='ko')return;const x=(f.x*K*z-sx),y=(f.y-112)*K*z-sy,n=Pn.ch?CHRD[f.ch||S.ch[i]].name:i?'상대':'나';if(y<330)return;ox.font='800 28px '+NF;const w=ox.measureText(n).width+26;rr(x-w/2,y-22,w,42,'rgba(10,8,22,.8)');tx(n,x,y,'800 28px '+NF,TEAM[i].tg);ox.fillStyle=TEAM[i].tm;ox.beginPath();ox.moveTo(x-9,y+24);ox.lineTo(x+9,y+24);ox.lineTo(x,y+36);ox.fill();});}
function guideFrame(){const Lc=LS.cur;advance(1000/REC.fps);REC.f++;if(!LS.cur)return false;const L=Lc.L,Pn=L.phases[Lc.ph],cine=S.uf>0||S.ul||FIN||Pn.card||GV.title,z=cine?3:Pn.z||3;if(cv.width!==PW*z){cv.width=PW*z;cv.height=PH*z;}HQ=0;
  const g0=S.p.map(f=>f.x);render(VT);const vw=1920,vh=1080;if(Pn._cx==null)Pn._cx=Pn.cx||(g0[0]+g0[1])/2;const sx=Math.round(Math.max(0,Math.min(PW*z-vw,Pn._cx*K*z-vw/2))),sy=z===3?0:z===4?Math.round(150*K*4):Math.round(250*K*5);
  ox.setTransform(1,0,0,1,0,0);ox.globalAlpha=1;ox.imageSmoothingEnabled=false;ox.drawImage(cv,sx,sy,vw,vh,0,0,vw,vh);
  GV.pos=S.p.map(f=>[f.st,f.x|0,f.y|0]);
  GV.off=!cine&&!GV.splash&&S.p.some(f=>{const x=f.x*K*z-sx,y=(f.y-60)*K*z-sy;return x<40||x>1895||y<140;});
  const full=Pn.card||GV.splash||GV.tri||GV.list||GV.title;GV.pad=(Pn.keys||Pn.ch)&&GV.key!=='상대할 때는';L.names=Pn.ch?S.ch.map(c=>CHRD[c].name):['나','상대'];
  if(!full){if(HQ){ox.save();ox.scale(1.5,1.5);hud0(ox);if(!S.ul&&!FIN)combo0(ox,210,1);ox.restore();}
    if(!(FIN||S.ul||S.uf>0)){tags(z,sx,sy);chapTag(L);keyBand();if(GV.pad&&GV.key!=='상대할 때는')pad();}
    if(GV.ptr){const[x,y,w,h]=GV.ptr.r,q=(Math.sin(VT/140)+1)*3;ox.strokeStyle=GOLD;ox.lineWidth=6;ox.strokeRect(x*1.5-q,y*1.5-q,w*1.5+q*2,h*1.5+q*2);ox.font='900 40px '+NF;const lw=ox.measureText(GV.ptr.t).width+40;const lx=x*1.5+Math.min(w*1.5/2,200);ox.fillStyle=GOLD;ox.beginPath();ox.moveTo(lx-14,232);ox.lineTo(lx+14,232);ox.lineTo(lx,212);ox.fill();rr(Math.max(30,lx-lw/2),232,lw,66,GOLD);tx(GV.ptr.t,Math.max(30,lx-lw/2)+lw/2,266,ox.font,'#14111e');}}
  else if(GV.title)title();else if(GV.card)cardDraw();else if(GV.splash)splash();else if(GV.tri)tri();else if(GV.list)list();
  subs();
  // 장면 사이 짧은 암전
  const din=c01((VT-GV.cut)/170),tl=Pn.tail||700,dout=Lc.tail>tl-170?c01((tl-Lc.tail)/170):1,dk=1-Math.min(din,dout);if(dk>0){ox.fillStyle='rgba(6,4,14,'+dk+')';ox.fillRect(0,0,1920,1080);}
  return true;}
window.__guide={GUIDE,VO,LS,ids:GUIDE.map(g=>g.id),
 lines(){const o=[],s=new Set();for(const g of GUIDE)for(const p of g.phases)for(const q of p.p1)if(q[0]==='say'){const k=(q[2]==null?'n':q[2])+'|'+q[1];if(!s.has(k)){s.add(k);o.push(k);}}return o;},
 start(id,fps){const L=GUIDE.find(g=>g.id===id);Object.assign(L,{no:'',sub:'',chips:[],points:[],stars:0,fast:0});LESSONS.push(L);__rec.start(id,fps);LESSONS.pop();LS.cur.quick=true;LS.cur.card=null;VO.end=-1e9;VO.log=[];lsPhase(0);ROSTER.forEach(img);},
 out:OUT,off:()=>GV.off,pos:()=>GV.pos,step:guideFrame,jpg:q=>OUT.toDataURL('image/jpeg',q||.95).slice(23),state:()=>LS.cur&&{ph:LS.cur.ph,f:REC.f,k:LS.cur.R[0].k,ks:LS.cur.R[0].s[LS.cur.R[0].k],pt:LS.cur.pt},
 audio:()=>__rec.audio(),stop:()=>__rec.stop()};
