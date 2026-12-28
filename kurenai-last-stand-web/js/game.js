"use strict";
/* ゲーム本体。進行・敵・ダメージは「ホスト」だけが決め、武器と弾の見た目は全員が同じコードで動かす */
const WORLD=2200,CEN=WORLD/2,MAXP=6,CAP=210;
const HEROES={
 knight:{n:'騎士',w:0,hp:1.2,sp:.96,d:'HPが高い。前方を斬り払う'},
 witch:{n:'魔女',w:1,hp:.95,sp:1,d:'自動追尾の魔弾を放つ'},
 ninja:{n:'忍び',w:2,hp:.95,sp:1.12,d:'足が速い。回る刃をまとう'},
 storm:{n:'雷使い',w:3,hp:1,sp:1.03,d:'敵から敵へ連鎖する雷'},
 pyro:{n:'炎術師',w:4,hp:1.05,sp:.98,d:'着弾で爆発する火球'},
 frost:{n:'氷姫',w:5,hp:1,sp:1,d:'貫通して相手を遅くする'}};
const HK=Object.keys(HEROES);
const WPN=[
 {k:'slash',n:'月影斬り',d:'前方を大きく斬る。Lv3から前後同時',c:C_WIND},
 {k:'bolt',n:'追尾魔弾',d:'近い敵を追う弾。Lvで弾数が増える',c:C_MAG},
 {k:'orbit',n:'回天刃',d:'周囲を回る刃。Lvで枚数が増える',c:C_HOLY},
 {k:'thunder',n:'連鎖雷',d:'敵から敵へ飛び移る雷',c:C_VOLT},
 {k:'fire',n:'爆炎球',d:'着弾すると範囲を焼き払う',c:C_FIRE},
 {k:'ice',n:'氷柱弾',d:'敵を貫通し、動きを遅くする',c:C_ICE},
 {k:'void',n:'黒き渦',d:'敵を吸い込み、削り続ける',c:C_VOID}];
const PSV=[
 {k:'power',n:'力の刃',d:'与えるダメージ +12%'},{k:'haste',n:'急ぎの針',d:'攻撃の間隔 -8%'},{k:'area',n:'広がる紋',d:'攻撃の範囲 +12%'},
 {k:'boots',n:'風の靴',d:'移動の速さ +7%'},{k:'heart',n:'命の器',d:'最大HP +18%'},{k:'magnet',n:'引きの石',d:'結晶を引き寄せる距離 +35%'},{k:'regen',n:'癒しの葉',d:'HPが毎秒 0.8 回復'}];
const REL=[
 {k:'crown',n:'雷帝の冠',d:'周囲に雷が落ち続ける',c:C_VOLT},{k:'dragon',n:'竜の心臓',d:'最大HP +50%、毎秒 2 回復',c:C_FIRE},{k:'moons',n:'双子の月',d:'弾・刃・連鎖の数 +2',c:C_ICE},
 {k:'scythe',n:'死神の大鎌',d:'巨大な鎌が周囲を刈り取る',c:C_BLOOD},{k:'sand',n:'時の砂',d:'攻撃の間隔 -30%',c:C_HOLY},{k:'wing',n:'灼熱の翼',d:'速さ +20%、通った道が燃える',c:C_FIRE},
 {k:'cup',n:'血の聖杯',d:'与えたダメージでHPを吸う',c:C_BLOOD},{k:'meteor',n:'隕石の書',d:'敵の頭上に隕石が降る',c:C_FIRE}];
const HEX=[{k:'horn',n:'群れの角笛',d:'魔物の群れを送りつける'},{k:'chain',n:'氷の鎖',d:'4秒間、動きを鈍らせる'},{k:'veil',n:'闇の帳',d:'6秒間、視界を奪う'},{k:'meteor',n:'流星群',d:'頭上に隕石を5発落とす'},{k:'drain',n:'吸魂',d:'HPを2割奪う'}];
const ET=[ // hp spd dmg xp r
 {hp:9,sp:47,dm:6,xp:0,r:6},{hp:20,sp:31,dm:9,xp:0,r:6},{hp:30,sp:38,dm:9,xp:0,r:6},{hp:40,sp:52,dm:11,xp:1,r:6},{hp:58,sp:66,dm:12,xp:1,r:7},{hp:330,sp:24,dm:22,xp:2,r:12}];
const BT=[{n:'骸骨王 モルド',r:22,hp:1500,sp:26},{n:'炎竜 ヴァルグ',r:26,hp:3000,sp:34},{n:'深淵の眼 オルム',r:26,hp:5200,sp:28}];
const GEMV=[1,4,14],GEMC=['#6fe0ff','#8dff7a','#ffcf4a'];
const PCOL=['#ff5a66','#5ab8ff','#ffd24a','#7ee36a','#d58aff','#ff9a4a'];
const BOTN=['ガロ','ミラ','ゼン','ノア','ロカ'];
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2,clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[Math.random()*a.length|0];
let S=null,ME=null,HOST=true,DEMO=false;
const EVT=[]; // UIに渡すお知らせ
const say=(...a)=>{if(!DEMO)EVT.push(a)};
const mine=p=>p&&p.id===ME;
const byId=id=>S.pl.find(p=>p.id===id);
const alive=p=>!p.dead&&!p.out&&!p.gone;

function newPlayer(id,name,c,bot){const w=[0,0,0,0,0,0,0];w[HEROES[c].w]=1;
  return{id,name,c,bot:!!bot,x:CEN,y:CEN,tx:CEN,ty:CEN,vx:0,vy:0,face:1,mv:0,hp:100,mhp:100,xp:0,lv:1,kills:0,ko:0,item:-1,gauge:0,slow:0,dark:0,dead:0,out:0,rel:0,gone:0,w,p:[0,0,0,0,0,0,0],r:0,host:false,inv:0,cd:[.4,.5,0,.7,.8,.6,1.5],rc:{},orb:rnd(6),hc:0,ua:0,ai:{},fl:0,step:0,sd:1}}
function newGame(list,D){ // list: [{id,name,c,bot}]
  S={gid:Math.random()*1e6|0,ep:1,k:0,t:0,pt:0,ph:'main',D,pl:[],en:new Map,gm:new Map,pr:[],zn:[],bu:[],boss:null,bi:0,evs:[],ei:0,ne:1,ng:1,win:null,sp:0,clock:0,fxq:[]};
  list.slice(0,MAXP).forEach((l,i)=>{const p=newPlayer(l.id,l.name,l.c,l.bot);const a=i/list.length*6.283;p.x=p.tx=CEN+Math.cos(a)*230;p.y=p.ty=CEN+Math.sin(a)*230;S.pl.push(p);p.hp=p.mhp=maxhp(p)});
  FX.p.length=FX.a.length=FX.n.length=0;R.shocks.length=0;R.holes.length=0}

/* ---- ステータス ---- */
const has=(p,i)=>p.r>>i&1;
const maxhp=p=>(100+6*(p.lv-1))*HEROES[p.c].hp*(1+.18*p.p[4])*(has(p,1)?1.5:1);
const dmgM=p=>1+.12*p.p[0]+(p.lv-1)*.02;
const cdM=p=>(1-.08*p.p[1])*(has(p,4)?.7:1);
const areaM=p=>1+.12*p.p[2];
const speed=p=>80*HEROES[p.c].sp*(1+.07*p.p[3])*(has(p,5)?1.2:1)*(p.slow>0?.5:1);
const magnet=p=>34*(1+.35*p.p[5]);
const extra=p=>has(p,2)?2:0;
const need=lv=>5+lv*3+lv*lv*.42;
const picksUsed=p=>p.w.reduce((a,b)=>a+b,0)-1+p.p.reduce((a,b)=>a+b,0);
const pops=n=>{let c=0;while(n){c+=n&1;n>>=1}return c};
const pendLv=p=>Math.max(0,p.lv-1-picksUsed(p)),pendRel=p=>Math.max(0,p.rel-pops(p.r));
function offer(p){const o=[],nw=p.w.filter(v=>v).length;
  p.w.forEach((v,i)=>{if(v&&v<5)o.push({t:'w',i,q:1.5});else if(!v&&nw<4)o.push({t:'w',i,q:1.1})});p.p.forEach((v,i)=>{if(v<5)o.push({t:'p',i,q:.8})});
  const r=[];while(r.length<3&&o.length){let s=rnd(o.reduce((a,b)=>a+b.q,0)),j=0;while((s-=o[j].q)>0&&j<o.length-1)j++;r.push(o.splice(j,1)[0])}return r}
function offerRel(p){const o=REL.map((_,i)=>i).filter(i=>!has(p,i)),r=[];while(r.length<3&&o.length)r.push({t:'r',i:o.splice(Math.random()*o.length|0,1)[0]});return r}
function take(p,o){const m0=maxhp(p);if(o.t==='w')p.w[o.i]=Math.min(5,p.w[o.i]+1);else if(o.t==='p')p.p[o.i]=Math.min(5,p.p[o.i]+1);else p.r|=1<<o.i;if(HOST)p.hp+=Math.max(0,maxhp(p)-m0);
  if(o.t==='r'){anim({k:'pillar',x:p.x,y:p.y,r:16,c:REL[o.i].c,d:.9});shock(p.x,p.y,130,9,.7);burst(p.x,p.y-8,50,170,REL[o.i].c,2,.8)}}

/* ---- イベント: ホストが発行し、全員が apply する ---- */
function ev(...a){if(!HOST)return;S.evs.push({i:++S.ei,t:S.clock||0,a});apply(a)}
function apply(a){const[k,...v]=a;
  if(k==='z'){const[x,y,r,delay,dm,o,kind]=v;S.zn.push({x,y,r,t:0,d:delay,dm,o,kind})}
  else if(k==='b'){const[x,y,n,a0,sp,kind,arc]=v;for(let i=0;i<n;i++){const A=a0+(arc?arc*(n>1?i/(n-1)-.5:0):i/n*6.283);S.bu.push({x,y,vx:Math.cos(A)*sp,vy:Math.sin(A)*sp,t:0,kind})}anim({k:'ring',x,y,r0:8,r:46,c:['#ffe6a0','#ff8a30','#d070ff'][kind],d:.3,w:3});sfx('fire',x,y)}
  else if(k==='B'){say('boss',v[0]);SND.mode=DEMO?'title':'boss';if(!DEMO)sfx('warn');shake(4)}
  else if(k==='D'){const[ty,x,y,mvp,ct]=v;for(let i=0;i<7;i++)S.fxq.push({t:i*.13,f:()=>boom(x+rnd(-34,34),y+rnd(-40,20),34,[C_HOLY,C_FIRE,C_VOID][ty])});S.fxq.push({t:1,f:()=>{boom(x,y-10,100,C_HOLY,2);shock(x,y,260,16,1);shake(9,x,y);flash(.5,.45,.3);sfx('boom')}});say('bossdown',ty,mvp,ct);SND.mode=DEMO?'title':S.ph==='main'?'main':'final'}
  else if(k==='X'){say('msg','ボスは闇に消えた')}
  else if(k==='h'){const[h,f,t]=v,A=byId(f),B=byId(t);if(A&&B){const c=[C_BLOOD,C_ICE,C_VOID,C_FIRE,C_BLOOD][h];bolt(A.x,A.y-10,B.x,B.y-10,c,3);anim({k:'ring',x:B.x,y:B.y-6,r0:50,r:6,c:c[2],d:.5,w:3});burst(B.x,B.y-8,26,110,c,2);if(mine(A)||mine(B)){sfx('hex')}say('hex',h,f,t)}}
  else if(k==='k'){const[t,f]=v,A=byId(t);if(A){burst(A.x,A.y-8,70,190,C_BLOOD,2,.9);boom(A.x,A.y-8,44,C_BLOOD);sfx('ko');if(mine(A)){R.ab=4;flash(.5,0,.05)}say('ko',t,f,S.ph)}}
  else if(k==='r'){const[id,x,y]=v,p=byId(id);if(p){p.x=p.tx=x;p.y=p.ty=y;p.dead=0;p.inv=2;anim({k:'pillar',x,y,r:11,c:C_ICE,d:.7})}}
  else if(k==='P'){enterPhase(v[0])}
  else if(k==='l'){const p=byId(v[0]);if(p){anim({k:'pillar',x:p.x,y:p.y,r:8,c:C_HOLY,d:.55});burst(p.x,p.y-6,18,90,C_HOLY);if(mine(p))sfx('level')}}}
function enterPhase(ph){S.ph=ph;S.pt=0;
  if(ph==='warp'){S.en.clear();S.gm.clear();S.zn.length=S.bu.length=S.pr.length=0;S.boss=null;flash(.6,.5,.7);shock(R.camx+R.W/2,R.camy+R.H/2,300,18,.9);
    const l=S.pl.filter(p=>!p.gone);l.forEach((p,i)=>{const a=i/l.length*6.283-1.57;p.dead=0;p.x=p.tx=CEN+Math.cos(a)*190;p.y=p.ty=CEN+Math.sin(a)*150;p.inv=4.5;p.slow=p.dark=0;if(HOST)p.hp=p.mhp=maxhp(p);anim({k:'pillar',x:p.x,y:p.y,r:14,c:C_MAG,d:1})});
    if(ME&&byId(ME)){R.camx=byId(ME).x-R.W/2;R.camy=byId(ME).y-R.H/2}
    if(!DEMO)SND.mode='final';say('final')}
  else if(ph==='final'){say('fight');if(!DEMO)sfx('go')}
  else if(ph==='end'){say('end');if(!DEMO){sfx('win');SND.mode='title'}const w=byId(S.win);if(w){for(let i=0;i<14;i++)S.fxq.push({t:i*.22,f:()=>{const x=w.x+rnd(-110,110),y=w.y-rnd(20,90);burst(x,y,40,120,pick([C_HOLY,C_MAG,C_ICE,C_FIRE,C_GREEN]),2,1);shock(x,y,50,3,.4)}})}}}
const ringR=()=>S.ph==='warp'?340:S.ph==='final'?Math.max(0,340-Math.max(0,S.pt-6)*5.6):S.ph==='end'?S.er||60:0;

/* ---- ダメージ ---- */
function hurtE(e,d,p,kx=0,ky=0,c='#fff'){if(e.hp<=0&&HOST)return;if(e.fl<-.1)e.fl=.08;num(e.x,e.y-14,d,c);sfx('hit',e.x,e.y);
  if(!HOST)return;e.hp-=d;const m=e.ty===5?.15:1;e.kx+=kx*m;e.ky+=ky*m;leech(p,d*.05);if(e.hp<=0){dieE(e);if(p){p.kills++;gain(p,1)}}}
function leech(p,d){if(p&&has(p,6)&&alive(p))p.hp=Math.min(p.mhp,p.hp+d)}
function gain(p,v){p.gauge+=v;if(p.gauge>=24){if(p.item<0){p.item=Math.random()*HEX.length|0;p.gauge=0;if(mine(p))sfx('pick')}else p.gauge=24}}
function dieE(e){S.en.delete(e.id);deathFx(e);if(!HOST)return;const x=ET[e.ty].xp;let k=x===0?(Math.random()<.12?1:0):x;gem(e.x,e.y,k)}
function deathFx(e){burst(e.x,e.y-6,e.ty===5?34:11,85,[C_MAG,C_HOLY,C_ICE,C_FIRE,C_BLOOD,C_FIRE][e.ty],e.ty===5?2:1,.5);sfx('kill',e.x,e.y);if(e.ty===5)boom(e.x,e.y-8,30,C_FIRE)}
function gem(x,y,k){if(S.gm.size>120){for(const g of S.gm.values()){if(d2(g,{x,y})<90*90&&g.k<2){g.n=(g.n||1)+GEMV[k]/GEMV[g.k];return}}const f=S.gm.keys().next().value;S.gm.delete(f)}
  do{S.ng=S.ng%2690+1}while(S.gm.has(S.ng*3+k));const id=S.ng*3+k;S.gm.set(id,{id,x:clamp(x,8,WORLD-8),y:clamp(y,8,WORLD-8),k,n:1})}
function hurtB(d,p){const b=S.boss;if(!b)return;if(b.fl<-.16)b.fl=.06;num(b.x+rnd(-14,14),b.y-26,d,'#ffe08a');sfx('hit',b.x,b.y);if(!HOST||b.hp<=0)return;b.hp-=d;leech(p,d*.03);if(p){b.by[p.id]=(b.by[p.id]||0)+d;gain(p,d/b.mhp*50)}
  if(b.hp<=0){const tot=Object.values(b.by).reduce((a,c)=>a+c,0)||1,ct=[];let mvp='',m=0;for(const q of S.pl){const v=b.by[q.id]||0;if(v>m){m=v;mvp=q.id}if(v/tot>=.08&&!q.gone)ct.push(q.id)}
    ct.forEach(id=>{const q=byId(id);q.rel++;q.xp+=need(q.lv)*.6;if(id===mvp)q.xp+=need(q.lv)*1.2});for(let i=0;i<16;i++)gem(b.x+rnd(-60,60),b.y+rnd(-50,50),i<4?2:1);
    const{ty,x,y}=b;S.boss=null;ev('D',ty,x|0,y|0,mvp,ct)}}
const PVP=.075,PVPF=.017;
const pvpOn=p=>S.ph==='final'||p.host;
function hurtP(p,d,by,how){if(!alive(p)||S.ph==='warp'||S.ph==='end'||p.inv>0)return;if(!HOST)return;p.hp-=d;p.lastBy=by&&by!==p.id?by:p.lastBy;p.lbt=by&&by!==p.id?S.clock:p.lbt;const q=by&&byId(by);if(q)leech(q,d*.35);if(p.hp<=0){p.hp=0;koP(p,q||(S.clock-(p.lbt||-9)<4?byId(p.lastBy):null))}}
function koP(p,k){if(k===p)k=null;
  if(k)k.ko++;
  if(S.ph==='final'){p.out=S.pl.filter(q=>!q.out&&!q.gone).length;ev('k',p.id,k?k.id:'');checkEnd()}
  else{p.dead=5;if(k){k.xp+=need(k.lv)*1.1;gain(k,10)}const n=Math.min(8,2+p.lv/3|0);for(let i=0;i<n;i++)gem(p.x+rnd(-26,26),p.y+rnd(-26,26),1);p.xp*=.5;ev('k',p.id,k?k.id:'')}}
function checkEnd(){const l=S.pl.filter(q=>!q.out&&!q.gone);if(l.length<=1&&S.ph==='final'){S.er=ringR();S.win=l[0]?l[0].id:(S.pl.find(q=>q.out===1)||S.pl[0]).id;const w=byId(S.win);if(w)w.out=0;ev('P','end')}}

/* ---- 武器 ---- */
function foes(p,fn){for(const e of S.en.values())if(fn(e,0)===false)return;if(S.boss&&S.boss.hp>0)fn(S.boss,1);if(pvpOn(p))for(const q of S.pl)if(q!==p&&alive(q)&&!(q.inv>0))fn(q,2)}
const rad=(o,k)=>k===0?ET[o.ty].r:k===1?BT[o.ty].r:7;
function hit(p,o,k,d,kx=0,ky=0,c){d*=rnd(.85,1.15);if(k===0)hurtE(o,d,p,kx,ky,c);else if(k===1)hurtB(d,p);else{const v=d*(S.ph==='final'?PVPF*(1+S.pt*.018):PVP);o.ac=(o.ac||0)+v;if(S.clock-(o.nt||0)>.35){o.nt=S.clock;num(o.x,o.y-20,o.ac,'#ff7a86',1);o.ac=0;o.fl=.09}sfx('hit',o.x,o.y);hurtP(o,v,p.id)}}
let near=function(p,range,skip){let b=null,bk=0,bd=range*range;
  if(pvpOn(p)){for(const q of S.pl)if(q!==p&&alive(q)&&!(skip&&skip.has(q))){const d=d2(p,q);if(d<bd){bd=d;b=q;bk=2}}if(b)return[b,bk]}
  for(const e of S.en.values()){if(skip&&skip.has(e))continue;const d=d2(p,e);if(d<bd){bd=d;b=e;bk=0}}
  if(S.boss&&!(skip&&skip.has(S.boss))){const d=Math.max(0,Math.sqrt(d2(p,S.boss))-BT[S.boss.ty].r)**2*.5;if(d<bd){b=S.boss;bk=1}}
  return b?[b,bk]:null};
function weapons(p,dt){if(!alive(p)||S.ph==='warp'||S.ph==='end'||p.inv>1)return;const A=areaM(p),D=dmgM(p),H=cdM(p),X=extra(p),sy=p.y-8;
  for(let i=0;i<7;i++){const L=p.w[i];if(!L)continue;const aw=L>=5?1.35:1;p.cd[i]-=dt;
    if(i===2){ // 回る刃
      const n=1+L+X,r=(27+L*3)*A;p.orb+=dt*3.3/H;p.oh=p.oh||new Map;for(let j=0;j<n;j++){const a=p.orb+j/n*6.283,x=p.x+Math.cos(a)*r,y=sy+Math.sin(a)*r;
        foes(p,(o,k)=>{const R0=rad(o,k)+7;if((o.x-x)**2+(o.y-7-y)**2<R0*R0){const l=p.oh.get(o)||0;if(S.clock-l>.42){p.oh.set(o,S.clock);hit(p,o,k,(9+3.2*L)*D*aw,(o.x-p.x)*2.4,(o.y-p.y)*2.4,'#ffe9a8');burst(x,y,4,70,C_HOLY)}}})}
      if(p.oh.size>150)p.oh.clear();continue}
    if(p.cd[i]>0)continue;
    if(i===0){const t=near(p,95*A);p.cd[0]=(1.15-.06*L)*H;const a=t&&(t[1]!==0||Math.random()<.8)?Math.atan2(t[0].y-7-sy,t[0].x-p.x):p.face>0?0:3.1416,r=(43+4*L)*A;const dirs=[a];if(L>=3)dirs.push(a+3.1416);if(X)dirs.push(a+1.57);
      dirs.forEach((a,j)=>{p.sd=-p.sd;anim({k:'slash',al:DEMO||mine(p)?1:.5,x:p.x,y:sy,f:p,r,a,s:p.sd,c:L>=5?C_BLOOD:C_WIND,d:.26});foes(p,(o,k)=>{const dx=o.x-p.x,dy=o.y-7-sy,dd=Math.hypot(dx,dy);if(dd<r+rad(o,k)){let q=Math.abs(Math.atan2(dy,dx)-a)%6.283;if(q>3.1416)q=6.283-q;if(q<1.25||dd<14)hit(p,o,k,(17+6*L)*D*aw,dx/dd*150,dy/dd*150,'#c8fff0')}})});sfx('slash',p.x,p.y)}
    else if(i===1){const t=near(p,190*A);if(!t){p.cd[1]=.15;continue}p.cd[1]=(.95-.05*L)*H;const n=1+Math.ceil(L/2)+X,a=Math.atan2(t[0].y-p.y,t[0].x-p.x);for(let j=0;j<n;j++){const b=a+(j-(n-1)/2)*.38;S.pr.push({k:1,o:p,x:p.x,y:sy,vx:Math.cos(b)*150,vy:Math.sin(b)*150,r:5*A,dm:(11+4*L)*D*aw,l:1.6,t:0,pc:L>=5?2:1,h:new Set})}sfx('bolt',p.x,p.y)}
    else if(i===3){const t=near(p,150*A);if(!t){p.cd[3]=.2;continue}p.cd[3]=(1.7-.1*L)*H;const seen=new Set;let from={x:p.x,y:sy},c=t;for(let j=0;j<2+L+X&&c;j++){const[o,k]=c;seen.add(o);bolt(from.x,from.y,o.x,o.y-7,L>=5?C_MAG:C_VOLT,2);burst(o.x,o.y-7,7,110,C_VOLT);hit(p,o,k,(15+5.5*L)*D*aw,0,0,'#fff29a');from={x:o.x,y:o.y-7};let b=null,bd=(78*A)**2;foes(p,(q,kk)=>{if(!seen.has(q)){const d=d2(q,o);if(d<bd){bd=d;b=[q,kk]}}});c=b}if(vis(p.x,p.y))R.ab=Math.max(R.ab,mine(p)?.5:0);sfx('volt',p.x,p.y)}
    else if(i===4){const t=near(p,200*A);if(!t){p.cd[4]=.2;continue}p.cd[4]=(1.85-.1*L)*H;const n=1+(L>=4?1:0)+(X?1:0);for(let j=0;j<n;j++){const a=Math.atan2(t[0].y-7-sy,t[0].x-p.x)+(j-(n-1)/2)*.4;S.pr.push({k:4,o:p,x:p.x,y:sy,vx:Math.cos(a)*165,vy:Math.sin(a)*165,r:7,dm:(20+8*L)*D*aw,ar:(26+4.5*L)*A,l:1.3,t:0,pc:1,h:new Set})}sfx('fire',p.x,p.y)}
    else if(i===5){const t=near(p,180*A);if(!t){p.cd[5]=.2;continue}p.cd[5]=(1.35-.06*L)*H;const n=2+L+X,a=Math.atan2(t[0].y-7-sy,t[0].x-p.x);for(let j=0;j<n;j++){const b=a+(j-(n-1)/2)*.16;S.pr.push({k:5,o:p,x:p.x,y:sy,vx:Math.cos(b)*215,vy:Math.sin(b)*215,a:b,r:5*A,dm:(8+2.7*L)*D*aw,l:.95,t:0,pc:4,h:new Set})}sfx('ice',p.x,p.y)}
    else if(i===6){const t=near(p,170*A);if(!t){p.cd[6]=.3;continue}p.cd[6]=(5.6-.3*L)*H;S.pr.push({k:6,o:p,x:t[0].x,y:t[0].y-6,vx:0,vy:0,r:(30+5*L)*A,dm:(6+2.4*L)*D*aw,l:2.3,t:0,tk:0,pc:99});sfx('void',t[0].x,t[0].y)}}
  // 遺物
  const rc=p.rc;const every=(i,cd,f)=>{if(has(p,i)){rc[i]=(rc[i]??.5)-dt;if(rc[i]<=0){rc[i]=cd;f()}}};
  every(0,1.1,()=>{const l=[];foes(p,(o,k)=>{if(d2(o,p)<150*150)l.push([o,k])});for(let j=0;j<5&&l.length;j++){const[o,k]=l.splice(Math.random()*l.length|0,1)[0];bolt(o.x+rnd(-20,20),o.y-190,o.x,o.y-4,C_VOLT,3);boom(o.x,o.y-4,15,C_VOLT,.4);hit(p,o,k,38*D,0,0,'#fff29a')}});
  if(has(p,3)){p.sa=(p.sa||0)+dt*2.7;p.sh=p.sh||new Map;const a=p.sa,r=62*A;foes(p,(o,k)=>{const dx=o.x-p.x,dy=o.y-7-sy,dd=Math.hypot(dx,dy);if(dd<r+rad(o,k)){let q=(a-Math.atan2(dy,dx))%6.283;if(q<0)q+=6.283;if(q<.5&&S.clock-(p.sh.get(o)||0)>.7){p.sh.set(o,S.clock);hit(p,o,k,46*D,dx/dd*90,dy/dd*90,'#ff9aa4')}}});if(p.sh.size>150)p.sh.clear()}
  every(5,.22,()=>{if(p.mv)S.pr.push({k:7,o:p,x:p.x,y:p.y-2,vx:0,vy:0,r:11,dm:11*D,l:1.7,t:0,tk:0,pc:99})});
  every(7,2.3,()=>{for(let j=0;j<3;j++){const l=[];foes(p,(o,k)=>{if(d2(o,p)<170*170)l.push(o)});const o=l.length?pick(l):null;if(o)S.zn.push({x:o.x+rnd(-14,14),y:o.y+rnd(-14,14),r:30*A,t:-j*.15,d:.6,dm:52*D,o:p.id,kind:1,wp:1})}})}
function projs(dt){let j=0;R.holes.length=0;const P=S.pr;if(P.length>420)P.splice(0,P.length-420);
  for(let i=0;i<P.length;i++){const b=P[i],p=b.o;b.t+=dt;let live=b.t<b.l&&!p.out;
    if(b.k===1&&live){const t=near(seek(b,p),120,b.h);if(t){const a=Math.atan2(t[0].y-7-b.y,t[0].x-b.x),v=170;b.vx+=(Math.cos(a)*v-b.vx)*dt*7;b.vy+=(Math.sin(a)*v-b.vy)*dt*7}if(Math.random()<.7)part(b.x,b.y,rnd(-8,8),rnd(-8,8),.3,C_MAG,2)}
    if(b.k===4&&live)for(let q=0;q<2;q++)part(b.x+rnd(-3,3),b.y+rnd(-3,3),-b.vx*.12+rnd(-14,14),-b.vy*.12+rnd(-14,14),.36,C_FIRE,2);
    if(b.k===5&&live&&Math.random()<.4)part(b.x,b.y,rnd(-10,10),rnd(-10,10),.3,C_ICE);
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(live&&b.k<6)foes(p,(o,k)=>{if(!live||b.h.has(o))return;const R0=rad(o,k)+b.r;if((o.x-b.x)**2+(o.y-7-b.y)**2<R0*R0){b.h.add(o);
        if(b.k===4){live=false;return}
        const m=Math.hypot(b.vx,b.vy)||1;hit(p,o,k,b.dm,b.vx/m*70,b.vy/m*70,b.k===1?'#eac0ff':'#bff0ff');burst(b.x,b.y,6,80,b.k===1?C_MAG:C_ICE);if(b.k===5&&k!==1){o.sl=1.3;if(k===2&&HOST)o.slow=Math.max(o.slow,.5)}if(--b.pc<=0)live=false}});
    if(b.k===4&&!live&&!b.x0){b.x0=1;boom(b.x,b.y,b.ar,C_FIRE);sfx('boom',b.x,b.y);foes(p,(o,k)=>{const R0=b.ar+rad(o,k);if((o.x-b.x)**2+(o.y-7-b.y)**2<R0*R0)hit(p,o,k,b.dm,(o.x-b.x)*3,(o.y-b.y)*3,'#ffc27a')})}
    if(b.k>=6&&live){b.tk-=dt;const go=b.tk<=0;if(go)b.tk=b.k===6?.25:.4;const rr=b.r*Math.min(1,b.t*4,(b.l-b.t)*4);
      if(b.k===6){if(vis(b.x,b.y))R.holes.push({x:b.x,y:b.y,r:rr});for(let q=0;q<3;q++){const a=rnd(6.283),d=b.r*rnd(1,1.7);part(b.x+Math.cos(a)*d,b.y+Math.sin(a)*d,-Math.cos(a)*d*2.4-Math.sin(a)*d*1.6,-Math.sin(a)*d*2.4+Math.cos(a)*d*1.6,.45,C_VOID,Math.random()<.3?2:1,.3)}}
      else if(Math.random()<.5)part(b.x+rnd(-7,7),b.y+rnd(-4,4),rnd(-6,6),-rnd(16,40),.45,C_FIRE,Math.random()<.4?2:1);
      foes(p,(o,k)=>{const dx=b.x-o.x,dy=b.y-o.y+(b.k===6?7:0),q=dx*dx+dy*dy,R1=(b.r*1.5)**2;if(b.k===6&&k===0&&q<R1&&HOST){const m=Math.sqrt(q)||1;o.kx+=dx/m*420*dt;o.ky+=dy/m*420*dt}if(go&&q<(b.r+rad(o,k))**2)hit(p,o,k,b.dm,0,0,b.k===6?'#e0a0ff':'#ffb070')});
      if(b.k===6&&b.l-b.t<dt*1.5)boom(b.x,b.y,b.r*.9,C_VOID)}
    if(live)P[j++]=b}
  P.length=j}
const seek=(b,p)=>({x:b.x,y:b.y,host:p.host,id:p.id,__p:p});
/* near() は「自分」を除くため、弾の持ち主も除外する */
{const n0=near;near=function(p,r,skip){if(p.__p){const s=new Set(skip);s.add(p.__p);return n0(p,r,s)}return n0(p,r,skip)}}
function zones(dt){let j=0;for(const z of S.zn){z.t+=dt;if(z.t<z.d){S.zn[j++]=z;continue}
    const cols=[C_BLOOD,C_FIRE,C_VOID,C_HOLY][z.kind]||C_FIRE;if(z.kind===1)anim({k:'line',x:z.x+60,y:z.y-190,x1:z.x,y1:z.y,c:'#ffb050',w:9,d:.22});boom(z.x,z.y,z.r,cols);sfx('boom',z.x,z.y);
    const p=z.o&&byId(z.o);
    if(z.wp){if(p)foes(p,(o,k)=>{if(d2(o,z)<(z.r+rad(o,k))**2)hit(p,o,k,z.dm,0,0,'#ffc27a')})}
    else for(const q of S.pl)if(q.id!==z.o&&alive(q)&&d2(q,z)<(z.r+3)**2){hurtP(q,z.dm,z.o)}}
  S.zn.length=j}
function bullets(dt){let j=0;for(const b of S.bu){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;let ok=b.t<4.2;if(ok)for(const p of S.pl)if(alive(p)&&!(p.inv>0)&&(p.x-b.x)**2+(p.y-7-b.y)**2<64){hurtP(p,13+S.bi*3);burst(b.x,b.y,8,80,C_BLOOD);ok=false;break}if(ok)S.bu[j++]=b}S.bu.length=j}

/* ---- ホストだけの進行 ---- */
function spawn(ty,x,y){do{S.ne=S.ne%8000+1}while(S.en.has(S.ne));const m=1+Math.pow(S.t/S.D,1.25)*7.5;const e={id:S.ne,ty,x,y,sx:x,sy:y,vx:0,vy:0,hp:ET[ty].hp*m,kx:0,ky:0,fl:0,sl:0,f:1,an:rnd(9)};S.en.set(e.id,e);return e}
function etype(){const u=S.t/S.D,r=Math.random();if(u>.12&&r<.012+u*.028)return 5;const a=[[0,1-u*1.3],[1,u<.05?.0:.8-u*.6],[2,u>.2?.5:0],[3,u>.35?.75:0],[4,u>.52?.8:0]].filter(v=>v[1]>0);let s=rnd(a.reduce((x,b)=>x+b[1],0));for(const[t,q]of a)if((s-=q)<=0)return t;return 0}
function hostSim(dt){
  const act=S.pl.filter(p=>!p.gone),n=Math.max(1,act.length);S.avg=act.reduce((a,p)=>a+p.lv,0)/n;
  for(const p of S.pl){p.mhp=maxhp(p);p.hp=Math.min(p.hp,p.mhp);if(p.gone)continue;
    if(p.dead>0&&S.ph==='main'){p.dead-=dt;if(p.dead<=0){p.dead=.001;const a=rnd(6.283),r=rnd(300,800);p.hp=p.mhp;ev('r',p.id,clamp(CEN+Math.cos(a)*r,60,WORLD-60)|0,clamp(CEN+Math.sin(a)*r,60,WORLD-60)|0)}continue}
    if(!alive(p))continue;p.slow=Math.max(0,p.slow-dt);p.dark=Math.max(0,p.dark-dt);p.hc-=dt;
    p.hp=Math.min(p.mhp,p.hp+dt*(.8*p.p[6]+(has(p,1)?2:0))*(S.ph==='final'?.5:1));
    if(S.ph==='final')gain(p,dt*2.6);
    while(p.xp>=need(p.lv)&&p.lv<50){p.xp-=need(p.lv);p.lv++;p.hp=Math.min(maxhp(p),p.hp+p.mhp*.12);ev('l',p.id)}}
  if(S.ph==='main'){
    const per=Math.min(CAP/n,12+S.t/S.D*62*(n>4?.7:1));S.sp-=dt;
    if(S.sp<=0){S.sp=.1;const cnt=new Map(act.map(p=>[p.id,0]));
      for(const e of S.en.values()){if(cnt.has(e.tg))cnt.set(e.tg,cnt.get(e.tg)+1)}
      for(const p of act)if(alive(p)&&cnt.get(p.id)<per&&S.en.size<CAP)for(let q=0;q<(cnt.get(p.id)<per*.5?3:1);q++){const a=rnd(6.283),r=rnd(290,360),x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(x>10&&y>10&&x<WORLD-10&&y<WORLD-10)spawn(etype(),x,y)}}
    const at=[.17,.43,.7];if(S.bi<3&&S.t>=S.D*at[S.bi]&&!S.boss){const ty=S.bi++,h=BT[ty].hp*(.5+.5*n)*(1+(S.D-300)/900);const a=rnd(6.283);S.boss={ty,x:CEN+Math.cos(a)*240,y:CEN+Math.sin(a)*240,hp:h,mhp:h,by:{},cd:2.5,st:0,a:0,fl:0,q:0};ev('B',ty)}
    if(S.t>=S.D){if(S.boss){S.boss=null}ev('P','warp')}}
  if(S.boss)bossAI(S.boss,dt);
  if(S.ph==='warp'&&S.pt>4)ev('P','final');
  if(S.ph==='final'){const r=ringR();for(const p of S.pl)if(alive(p)&&Math.hypot(p.x-CEN,p.y-CEN)>r)hurtP(p,dt*p.mhp*(.07+S.pt*.0022),null);if(S.ph==='final')checkEnd()}
  // 敵
  const G=new Map,C=18;for(const e of S.en.values()){const k=(e.x/C|0)*1000+(e.y/C|0);let l=G.get(k);if(!l)G.set(k,l=[]);l.push(e)}
  for(const e of S.en.values()){const T=ET[e.ty];e.fl-=dt;e.sl-=dt;let tg=byId(e.tg);if(!tg||!alive(tg)||Math.random()<.01){let b=1e12;tg=null;for(const p of act)if(alive(p)){const d=d2(p,e);if(d<b){b=d;tg=p}}e.tg=tg?tg.id:''}
    let vx=0,vy=0;if(tg){const dx=tg.x-e.x,dy=tg.y-e.y,d=Math.hypot(dx,dy)||1;const sp=T.sp*(e.sl>0?.5:1)*(e.ty===4&&d<130?1.35:1);vx=dx/d*sp;vy=dy/d*sp;if(e.ty===0){const w=Math.sin(S.clock*4+e.id)*22;vx+=-dy/d*w;vy+=dx/d*w}
      if(d>640){S.en.delete(e.id);continue}
      if(d<T.r+7&&tg.hc<=0&&!(tg.inv>0)){tg.hc=.42;hurtP(tg,T.dm*(1+S.t/S.D*1.1))}}
    const gx=e.x/C|0,gy=e.y/C|0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=G.get((gx+i)*1000+gy+j);if(l)for(const o of l)if(o!==e){const dx=e.x-o.x,dy=e.y-o.y,q=dx*dx+dy*dy,m=(T.r+ET[o.ty].r)*.85;if(q<m*m&&q>.01){const d=Math.sqrt(q);vx+=dx/d*(m-d)*7;vy+=dy/d*(m-d)*7}}}
    e.vx=vx;e.vy=vy;if(Math.abs(vx)>3)e.f=vx>0?1:-1;const k=Math.exp(-9*dt);e.x=clamp(e.x+(vx+e.kx)*dt,6,WORLD-6);e.y=clamp(e.y+(vy+e.ky)*dt,6,WORLD-6);e.kx*=k;e.ky*=k}
  // 結晶
  for(const g of S.gm.values())for(const p of act)if(alive(p)&&d2(g,p)<magnet(p)**2){S.gm.delete(g.id);p.xp+=GEMV[g.k]*(g.n||1)*300/S.D*clamp(S.avg/p.lv,.75,2);gemFx(g,p);break}
  for(const p of act)if(p.bot)botAI(p,dt);
  S.evs=S.evs.filter(e=>S.clock-e.t<1)}
function gemFx(g,p){if(vis(g.x,g.y))anim({k:'gem',x:g.x,y:g.y,to:p,c:GEMC[g.k],d:.2});if(mine(p))sfx('gem')}
function bossAI(b,dt){const T=BT[b.ty];b.fl-=dt;b.cd-=dt;let tg=null,bd=520*520;for(const p of S.pl)if(alive(p)){const d=d2(p,b);if(d<bd){bd=d;tg=p}}
  const rage=b.hp<b.mhp*.4?1.35:1;if(!tg){b.hp=Math.min(b.mhp,b.hp+b.mhp*.01*dt);b.cd=Math.max(b.cd,1);return}
  if(b.st===1){if(b.cd<=0){b.st=2;b.cd=.55}return}
  if(b.st===2){b.x=clamp(b.x+Math.cos(b.a)*430*dt,40,WORLD-40);b.y=clamp(b.y+Math.sin(b.a)*430*dt,40,WORLD-40);for(const p of S.pl)if(alive(p)&&p.hc<=0&&d2(p,b)<(T.r+8)**2){p.hc=.6;hurtP(p,30)}if(b.cd<=0){b.st=0;b.cd=1.5/rage;ev('z',b.x|0,b.y|0,48,.05,16,'',1)}return}
  const dx=tg.x-b.x,dy=tg.y-b.y,d=Math.hypot(dx,dy)||1;if(d>34){b.x+=dx/d*T.sp*rage*dt;b.y+=dy/d*T.sp*rage*dt}
  for(const p of S.pl)if(alive(p)&&p.hc<=0&&d2(p,b)<(T.r+6)**2){p.hc=.5;hurtP(p,20+b.ty*4)}
  if(b.q>0){b.cd=Math.max(b.cd,.2);b.qt-=dt;if(b.qt<=0){b.qt=.16;b.q--;b.a+=.42;ev('b',b.x|0,b.y-14|0,4,+b.a.toFixed(2),92,2,0)}return}
  if(b.cd<=0){const a=Math.atan2(dy,dx),r=Math.random(),nr=S.pl.filter(p=>alive(p)&&d2(p,b)<380*380);b.cd=2.3/rage;
    if(b.ty===0){if(r<.4)ev('b',b.x|0,b.y-10|0,14,+a.toFixed(2),78,0,0);else if(r<.75)nr.forEach(p=>{for(let i=0;i<3;i++)ev('z',p.x+rnd(-50,50)*(i?1:.1)|0,p.y+rnd(-50,50)*(i?1:.1)|0,36,1.0+i*.15,24,'',0)});else for(let i=0;i<8;i++){const q=i/8*6.283;if(S.en.size<CAP+20)spawn(1,b.x+Math.cos(q)*50,b.y+Math.sin(q)*50)}}
    else if(b.ty===1){if(r<.36){b.st=1;b.a=a;b.cd=.75}else if(r<.7)ev('b',b.x|0,b.y-10|0,9,+a.toFixed(2),130,1,1.3);else nr.forEach(p=>{for(let i=0;i<4;i++)ev('z',p.x+rnd(-70,70)*(i?1:.1)|0,p.y+rnd(-70,70)*(i?1:.1)|0,38,.9+i*.2,28,'',1)})}
    else{if(r<.42){b.q=16;b.qt=0}else if(r<.72){for(let i=1;i<9;i++)ev('z',b.x+Math.cos(a)*i*42|0,b.y+Math.sin(a)*i*42|0,30,.7+i*.07,30,'',2)}else{for(let i=0;i<10;i++){const q=i/10*6.283;ev('z',b.x+Math.cos(q)*95|0,b.y+Math.sin(q)*95|0,34,1.1,30,'',2)}}}}}
function useItem(p){if(!HOST||p.item<0||!alive(p)||!(S.ph==='main'||S.ph==='final'))return;
  let l=S.pl.filter(q=>q!==p&&alive(q));if(!l.length)return;const c=l.filter(q=>d2(q,p)<260*260);const t=c.length?c.sort((a,b)=>d2(a,p)-d2(b,p))[0]:l.sort((a,b)=>b.lv-a.lv||b.kills-a.kills)[0];
  const h=p.item;p.item=-1;ev('h',h,p.id,t.id);
  if(h===0){const ty=S.t/S.D>.5||S.ph==='final'?4:1;for(let i=0;i<12;i++){const a=i/12*6.283,e=spawn(ty,clamp(t.x+Math.cos(a)*105,8,WORLD-8),clamp(t.y+Math.sin(a)*105,8,WORLD-8));e.tg=t.id;if(S.ph==='final')e.hp*=.5}}
  else if(h===1)t.slow=4;else if(h===2)t.dark=6;
  else if(h===3)for(let i=0;i<5;i++)ev('z',t.x+t.vx*.5*i*.3+rnd(-24,24)*(i?1:0)|0,t.y+t.vy*.5*i*.3+rnd(-24,24)*(i?1:0)|0,32,.75+i*.28,20+p.lv*.6|0,p.id,1);
  else{const v=t.mhp*.2;hurtP(t,v,p.id);p.hp=Math.min(p.mhp,p.hp+v)}}

/* ---- CPU ---- */
function autoPick(p){if(pendRel(p)){const o=offerRel(p);if(o.length)take(p,pick(o));else p.rel=pops(p.r)}else if(pendLv(p)){const o=offer(p);if(o.length)take(p,o[0])}}
function steer(p,dt){const A=p.ai;let fx=0,fy=0;const add=(x,y,w)=>{const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)||1;fx+=dx/d*w;fy+=dy/d*w};
  if(S.ph==='final'||S.ph==='warp'){let t=null,b=1e12;for(const q of S.pl)if(q!==p&&alive(q)){const d=d2(q,p);if(d<b){b=d;t=q}}A.s=A.s||1;if(Math.random()<dt*.7)A.s=-A.s;const cr=Math.hypot(p.x-CEN,p.y-CEN),rr=ringR();
    if(t){const d=Math.sqrt(b),w=p.w[0]||p.w[2]||has(p,3)?42:85;add(t.x,t.y,d>w+12?1:d<w-12?-1:0);const a=Math.atan2(t.y-p.y,t.x-p.x)+1.57*A.s;fx+=Math.cos(a)*.8;fy+=Math.sin(a)*.8}if(cr>rr-28)add(CEN,CEN,3);
    for(const e of S.en.values())if(d2(e,p)<44*44)add(e.x,e.y,-.8)}
  else{let ne=0;const FR=(p.w[0]||p.w[2])&&p.hp>p.mhp*.45?34:62;for(const e of S.en.values()){const q=d2(e,p);if(q<FR*FR){const d=Math.sqrt(q)||1;fx-=(e.x-p.x)/d*(FR/d-.8)*.6;fy-=(e.y-p.y)/d*(FR/d-.8)*.6;ne++}}
    if(S.boss){const d=Math.sqrt(d2(S.boss,p));if(p.lv>4+S.boss.ty*4)add(S.boss.x,S.boss.y,d>120?1.3:d<78?-2:0)}
    let g=null,b=170*170;for(const q of S.gm.values()){const d=d2(q,p)/(q.k+1);if(d<b){b=d;g=q}}if(g)add(g.x,g.y,1.1);
    if(!A.w||d2(A.w,p)<900||Math.random()<dt*.1)A.w={x:CEN+rnd(-600,600),y:CEN+rnd(-600,600)};add(A.w.x,A.w.y,.35);
    const m=70;if(p.x<m)fx+=2;if(p.y<m)fy+=2;if(p.x>WORLD-m)fx-=2;if(p.y>WORLD-m)fy-=2}
  for(const z of S.zn)if(z.o!==p.id&&!z.wp&&d2(z,p)<(z.r+14)**2)add(z.x,z.y,-3.2);
  for(const u of S.bu)if(d2(u,p)<34*34){fx+=-u.vy*.02;fy+=u.vx*.02}
  const m=Math.hypot(fx,fy)||1;return m<.15?[0,0]:[fx/m,fy/m]}
function botAI(p,dt){const A=p.ai;A.t=(A.t||0)-dt;if(!alive(p)){p.mv=0;return}if(A.t<=0){A.t=.1;A.d=steer(p,.1);if((pendLv(p)||pendRel(p))&&Math.random()<.12)autoPick(p);if(p.item>=0&&Math.random()<.018)useItem(p);if(Math.random()<.004)p.host=!p.host&&Math.random()<.45;
    if(p.hp<p.mhp*.5&&(p.dcd||0)<=0&&Math.random()<.1)dash(p)}
  p.dcd=(p.dcd||0)-dt;const[x,y]=A.d||[0,0];if(S.ph!=='warp'&&S.ph!=='end')move(p,x,y,dt);else p.mv=0}
function move(p,x,y,dt){const s=speed(p)*(p.ds>0?3.6:1);if(p.ds>0){p.ds-=dt;x=p.dx;y=p.dy;if(Math.random()<.6)ghost(p)}p.vx=x*s;p.vy=y*s;p.mv=x||y?1:0;if(Math.abs(x)>.15)p.face=x>0?1:-1;p.x=clamp(p.x+p.vx*dt,10,WORLD-10);p.y=clamp(p.y+p.vy*dt,16,WORLD-6);p.tx=p.x;p.ty=p.y}
function ghost(p){const s=ART.hero[p.c];anim({k:'ghost',x:p.x-9,y:p.y-17,im:(p.face>0?s.HR:s.HL)[0],d:.25})}
function dash(p,x,y){if((p.dcd||0)>0||!alive(p))return false;if(!x&&!y){[x,y]=p.ai.d||[p.face,0];if(!x&&!y)x=p.face}p.dcd=2.4;p.ds=.17;p.dx=x;p.dy=y;p.inv=Math.max(p.inv,.3);burst(p.x,p.y-4,14,80,C_WIND);sfx('dash',p.x,p.y);return true}

/* ---- 1コマ進める ---- */
function step(dt){S.clock=(S.clock||0)+dt;S.fxq=S.fxq||[];S.pt+=dt;if(S.ph==='main')S.t+=dt;
  S.fxq=S.fxq.filter(q=>{q.t-=dt;if(q.t<=0){q.f();return false}return true});
  for(const p of S.pl){p.inv=Math.max(0,p.inv-dt);p.fl-=dt;p.step+=dt*(p.mv?1:0);if(p.dcd>0&&!p.bot)p.dcd-=dt;if(p.lh!==undefined&&p.hp<p.lh-3&&alive(p)){p.fl=.12;if(vis(p.x,p.y))burst(p.x,p.y-8,5,70,C_BLOOD);if(mine(p)){sfx('hurt');shake(3);R.ab=Math.max(R.ab,1.1);flash(.12,0,.02)}}p.lh=p.hp}
  if(HOST)hostSim(dt);else clientSim(dt);
  for(const p of S.pl)weapons(p,dt);projs(dt);zones(dt);bullets(dt)}
function clientSim(dt){const k=1-Math.exp(-11*dt);for(const e of S.en.values()){e.fl-=dt;e.sl-=dt;e.sx+=e.vx*dt;e.sy+=e.vy*dt;e.x+=(e.sx-e.x)*k;e.y+=(e.sy-e.y)*k;if(Math.abs(e.vx)>3)e.f=e.vx>0?1:-1}
  const b=S.boss;if(b){b.fl-=dt;b.x+=(b.tx-b.x)*k;b.y+=(b.ty2-b.y)*k}}
function remote(p,dt){if(p.id===ME||(p.bot&&HOST))return;const k=1-Math.exp(-13*dt);if(!p.bot&&S.clock-(p.up??0)>.35)p.vx=p.vy=0;p.tx+=p.vx*dt;p.ty+=p.vy*dt;if((p.tx-p.x)**2+(p.ty-p.y)**2>200*200){p.x=p.tx;p.y=p.ty}p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k}

/* ---- 通信の詰め込み: 1文字=90進 ---- */
const CH=[];for(let i=35;i<=125;i++)if(i!==92)CH.push(String.fromCharCode(i));const CI={};CH.forEach((c,i)=>CI[c]=i);
const e2=v=>{v=clamp(Math.round(v),0,8099);return CH[v/90|0]+CH[v%90]},r2=(s,i)=>CI[s[i]]*90+CI[s[i+1]];
const PHS=['main','warp','final','end'];
const buildStr=p=>p.w.join('')+p.p.join('')+p.r.toString(36);
function readBuild(p,s){if(typeof s!=='string'||!/^[0-5]{14}[0-9a-z]{1,3}$/.test(s))return;p.w=[...s.slice(0,7)].map(Number);p.p=[...s.slice(7,14)].map(Number);const r=parseInt(s.slice(14),36)&255;if(r!==p.r){const n=r&~p.r;p.r=r;if(n){const i=Math.log2(n&-n)|0;anim({k:'pillar',x:p.x,y:p.y,r:14,c:REL[i].c,d:.8})}}}
function encode(){let E='',M='';for(const e of S.en.values())E+=e2(e.id)+CH[e.ty]+e2(e.x)+e2(e.y);for(const g of S.gm.values())M+=e2(g.id)+e2(g.x)+e2(g.y);const r=Math.round;
  const A=S.pl.map(p=>{const a=[p.id,r(p.hp),r(p.mhp),r(p.xp/need(p.lv)*99),p.lv,p.kills,p.item,r(p.gauge),r(p.slow*10),r(p.dark*10),Math.ceil(p.dead*10),p.out,p.rel,p.gone?1:0,p.ko];if(p.bot)a.push(p.name,p.c,r(p.x),r(p.y),p.face,p.mv,buildStr(p),p.host?1:0,r(p.inv*10),r(p.vx),r(p.vy));return a});
  const b=S.boss;const G={i:S.gid,e:S.ep,k:++S.k,t:r(S.t*10),p:PHS.indexOf(S.ph),q:r(S.pt*10),D:S.D,n:S.bi,w:S.win||0,A,b:b?[b.ty,r(b.x),r(b.y),r(b.hp),r(b.mhp),b.st,+b.a.toFixed(2)]:0,v:S.evs.map(e=>[e.i,...e.a]),E,M};
  const len=()=>JSON.stringify(G).length+S.pl.length*12+260;while(len()>4000&&(G.M.length||G.E.length)){if(G.M.length>240)G.M=G.M.slice(0,-120);else if(G.E.length)G.E=G.E.slice(0,-140);else G.M=''}return G}
const num0=v=>typeof v==='number'&&isFinite(v)?v:0,str=(v,n=24)=>typeof v==='string'?v.slice(0,n):'';
function fromSnap(G,info){newGame([],num0(G.D)||300);S.gid=G.i;S.ei=-1;decode(G,info)}
function decode(G,info){const dt=S.lk?Math.max(.05,Math.min(.5,(performance.now()-S.lk)/1000)):.1;S.lk=performance.now();S.ep=G.e;S.k=G.k;S.bi=num0(G.n);S.win=G.w?str(G.w,40):null;if(Math.abs(S.t-G.t/10)>.25)S.t=G.t/10;
  const seen=new Set;for(const a of G.A.slice(0,MAXP)){const id=str(a[0],40);seen.add(id);let p=byId(id);if(!p){const f=info(id),bot=a.length>15;p=newPlayer(id,bot?str(a[15],10):f.n,bot&&HEROES[a[16]]?a[16]:f.c,bot);if(bot){p.x=p.tx=num0(a[17]);p.y=p.ty=num0(a[18])}S.pl.push(p);if(!bot){const n=G.A.length,q=G.A.indexOf(a)/n*6.283,late=G.t>30,r=late?rnd(700,250):230,w=late?rnd(6.283):q;p.x=p.tx=CEN+Math.cos(w)*r;p.y=p.ty=CEN+Math.sin(w)*r;if(late)p.inv=2}}
    [p.hp,p.mhp]=[num0(a[1]),num0(a[2])||100];p.lv=num0(a[4])||1;p.xp=num0(a[3])/99*need(p.lv);p.kills=num0(a[5]);p.item=num0(a[6]);p.gauge=num0(a[7]);p.slow=num0(a[8])/10;p.dark=num0(a[9])/10;const dd=num0(a[10])/10;if(!(p.dead===0&&p.inv>1.5&&dd<.3))p.dead=dd;p.out=num0(a[11]);p.rel=num0(a[12]);p.gone=num0(a[13]);p.ko=num0(a[14]);
    if(p.bot){p.tx=num0(a[17]);p.ty=num0(a[18]);p.face=a[19]>0?1:-1;p.mv=a[20]?1:0;readBuild(p,a[21]);p.host=!!a[22];p.inv=num0(a[23])/10;p.vx=num0(a[24]);p.vy=num0(a[25])}}
  S.pl=S.pl.filter(p=>seen.has(p.id));
  const first=S.ei<0,vs=Array.isArray(G.v)?G.v:[];if(first){S.ei=vs.reduce((m,v)=>Math.max(m,v[0]),0);S.ph=PHS[G.p]||'main';S.pt=num0(G.q)/10;SND.mode=S.boss||G.b?'boss':S.ph==='main'?'main':S.ph==='end'?'title':'final'}
  else for(const v of vs)if(v[0]>S.ei){S.ei=v[0];try{apply(v.slice(1))}catch(e){}}
  if(PHS[G.p]!==S.ph&&!first)enterPhase(PHS[G.p]);if(Math.abs(S.pt-G.q/10)>.3)S.pt=G.q/10;
  const E=str(G.E,4000),ids=new Set;for(let i=0;i+6<E.length;i+=7){const id=r2(E,i),ty=CI[E[i+2]],x=r2(E,i+3),y=r2(E,i+5);ids.add(id);const e=S.en.get(id);if(e&&e.ty===ty){e.vx=(x-(e.nx??x))/dt;e.vy=(y-(e.ny??y))/dt;e.sx=e.nx=x;e.sy=e.ny=y}else if(ET[ty])S.en.set(id,{id,ty,x,y,sx:x,sy:y,nx:x,ny:y,vx:0,vy:0,hp:ET[ty].hp,kx:0,ky:0,fl:0,sl:0,f:1,an:rnd(9)})}
  for(const e of S.en.values())if(!ids.has(e.id)){S.en.delete(e.id);if(S.ph==='main'||S.ph==='final')deathFx(e)}
  const M=str(G.M,4000),gi=new Set;for(let i=0;i+5<M.length;i+=6){const id=r2(M,i);gi.add(id);if(!S.gm.has(id))S.gm.set(id,{id,x:r2(M,i+2),y:r2(M,i+4),k:id%3,n:1})}
  for(const g of S.gm.values())if(!gi.has(g.id)){S.gm.delete(g.id);let b=null,bd=100*100;for(const p of S.pl)if(alive(p)&&d2(p,g)<bd){bd=d2(p,g);b=p}if(b)gemFx(g,b)}
  if(G.b&&BT[G.b[0]]){const[ty,x,y,hp,mhp,st,a]=G.b;if(!S.boss)S.boss={x,y,by:{},cd:2,q:0,fl:0};Object.assign(S.boss,{ty,tx:x,ty2:y,hp,mhp,st,a})}else S.boss=null}
