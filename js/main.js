"use strict";
/* 画面・操作・通信 */
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const LS={get(k,d){try{return localStorage.getItem('kls.'+k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem('kls.'+k,v)}catch(e){}}};
buildArt();rInit($('cv'));
let mode='title',hero=HEROES[LS.get('hero')]?LS.get('hero'):'knight',auto=false,opt=null,optKind='',useN=0;
const set={d:300,cpu:3};
const ico=(k,cls='px')=>{const c=mk(11,11);c.className=cls;c.getContext('2d').drawImage(ART.icon[k],0,0);return c};
const face=k=>{const c=mk(18,18);c.className='px';c.getContext('2d').drawImage(ART.hero[k].R[0],0,0);return c};
const cname=s=>String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'').trim().slice(0,8);

/* ---- 飾り ---- */
const DECO=(()=>{let s=4321;const Q=()=>(s=(s*16807)%2147483647)/2147483647,o=[];const add=(k,x,y)=>o.push({k,x,y,im:ART.deco[k]});
  for(let i=0;i<150;i++){const r=Q(),k=r<.28?'grave':r<.4?'cross':r<.52?'pillar':r<.6?'brazier':r<.72?'bush':'tree'+(Q()*3|0);const x=60+Q()*(WORLD-120),y=60+Q()*(WORLD-120);if(Math.hypot(x-CEN,y-CEN)>150)add(k,x,y)}
  for(let i=0;i<8;i++){const a=i/8*6.283;add(i%2?'pillar':'brazier',CEN+Math.cos(a)*120,CEN+Math.sin(a)*90)}
  for(let i=0;i<WORLD;i+=34){add('tree'+(Q()*3|0),i+Q()*14,8+Q()*8);add('tree'+(Q()*3|0),i+Q()*14,WORLD+26+Q()*16);add('tree'+(Q()*3|0),-6-Q()*12,i);add('tree'+(Q()*3|0),WORLD+8+Q()*12,i)}
  return o.sort((a,b)=>a.y-b.y)})();

/* ---- 描画 ---- */
function shadow(x,cx,cy,w){x.fillStyle='#0c141c88';x.beginPath();x.ellipse(Math.round(cx),Math.round(cy),w,w*.38,0,0,6.284);x.fill()}
function draw(dt){
  const x=R.x,g=R.g,meP=S.pl.find(p=>p.id===ME);let f=meP;
  if(!f||f.out||f.gone||S.ph==='end')f=(S.ph==='end'&&byId(S.win))||S.pl.find(p=>p.id===draw.f&&alive(p))||S.pl.find(alive)||S.pl[0];
  draw.f=f.id;const T=S.clock||0;
  const wide=DEMO&&R.W>R.H*1.3,tx=f.x+(f.vx||0)*.12-R.W*(wide?.13:.5),ty=f.y-8+(f.vy||0)*.12-R.H*(DEMO&&!wide?.8:wide?.6:.5),k=DEMO||f!==meP?1-Math.exp(-3*dt):1-Math.exp(-9*dt);
  if(!draw.i||Math.abs(tx-R.camx)>700){R.camx=tx;R.camy=ty;draw.i=1}draw.cx=(draw.cx??tx)+(tx-(draw.cx??tx))*k;draw.cy=(draw.cy??ty)+(ty-(draw.cy??ty))*k;
  if(Math.hypot(draw.cx-tx,draw.cy-ty)>420){draw.cx=tx;draw.cy=ty}
  R.camx=Math.round(draw.cx+(Math.random()-.5)*R.shake*1.6);R.camy=Math.round(draw.cy+(Math.random()-.5)*R.shake*1.6);
  const cx=R.camx,cy=R.camy,W=R.W,H=R.H;rBegin();
  x.fillStyle='#0b1219';x.fillRect(0,0,W,H);
  for(let i=Math.floor(cx/256);i*256<cx+W;i++)for(let j=Math.floor(cy/256);j*256<cy+H;j++)x.drawImage(ART.ground,i*256-cx,j*256-cy);
  x.fillStyle='#0b1219d0';if(cx<0)x.fillRect(0,0,-cx,H);if(cy<0)x.fillRect(0,0,W,-cy);if(cx+W>WORLD)x.fillRect(WORLD-cx,0,W,H);if(cy+H>WORLD+10)x.fillRect(0,WORLD+10-cy,W,H);
  // 予告円
  for(const z of S.zn){if(z.t<0||!vis(z.x,z.y,z.r))continue;const q=z.t/z.d,X=z.x-cx,Y=z.y-cy;if(z.wp&&z.t<.2)continue;x.fillStyle=z.wp?'#ffb05022':'#ff283c3a';x.beginPath();x.arc(X,Y,z.r,0,6.284);x.fill();g.strokeStyle=z.wp?'#80501a':'#e03040';g.lineWidth=1;g.beginPath();g.arc(X,Y,z.r,0,6.284);g.stroke();g.strokeStyle=z.wp?'#603810':'#a02030';g.lineWidth=2;g.beginPath();g.arc(X,Y,z.r*q,0,6.284);g.stroke()}
  // 結晶
  for(const m of S.gm.values()){if(!vis(m.x,m.y,8))continue;const X=Math.round(m.x-cx),Y=Math.round(m.y-cy+Math.sin(T*4+m.id)*1.2),c=GEMC[m.k],s=m.k+1;x.fillStyle='#120b1a';x.fillRect(X-s-1,Y-s,2*s+3,2*s+1);x.fillRect(X-s,Y-s-1,2*s+1,2*s+3);x.fillStyle=c;x.fillRect(X-s,Y-s+1,2*s+1,2*s-1);x.fillRect(X-s+1,Y-s,2*s-1,2*s+1);x.fillStyle='#fff';x.fillRect(X-s+1,Y-s+1,1,1);g.globalAlpha=.4;g.fillStyle=c;g.fillRect(X-s,Y-s,2*s+1,2*s+1);g.globalAlpha=1}
  // 床の輪(プレイヤー)
  S.pl.forEach((p,i)=>{if(!alive(p)||!vis(p.x,p.y))return;const X=p.x-cx,Y=p.y-cy;shadow(x,X,Y,7);x.strokeStyle=PCOL[i];x.lineWidth=p===meP?2:1;x.beginPath();x.ellipse(Math.round(X),Math.round(Y),10,4.4,0,0,6.284);x.stroke()});
  // 並べ替えて描く
  const L=[];for(const d of DECO)if(d.y>cy-4&&d.y<cy+H+56&&d.x>cx-40&&d.x<cx+W+40)L.push([d.y,0,d]);
  for(const e of S.en.values())if(vis(e.x,e.y,20))L.push([e.y,1,e]);S.pl.forEach(p=>{if(alive(p)&&vis(p.x,p.y,20))L.push([p.y,2,p])});if(S.boss)L.push([S.boss.y+8,3,S.boss]);
  L.sort((a,b)=>a[0]-b[0]);
  for(const[,t,o]of L){const X=o.x-cx,Y=o.y-cy;
    if(t===0){shadow(x,X,Y-1,o.im.width*.32);x.drawImage(o.im,Math.round(X-o.im.width/2),Math.round(Y-o.im.height+1));if(o.k==='brazier'){if(Math.random()<.5)part(o.x+rnd(-3,3),o.y-10,rnd(-5,5),-rnd(14,34),.5,C_FIRE,Math.random()<.4?2:1,.6);glow(o.x,o.y-10,24+Math.sin(T*9+o.x)*2,'#ff7a28',.32)}}
    else if(t===1){const s=ART.enemy[o.ty],fr=(T*(o.ty===0?7:5)+o.an|0)%2,A=o.fl>0?(o.f>0?s.HR:s.HL):(o.f>0?s.R:s.L);shadow(x,X,Y,s.w*.32);x.drawImage(A[fr],Math.round(X-s.w/2),Math.round(Y-s.h+1-(o.ty===0||o.ty===2?5+Math.sin(T*5+o.an)*2:0)));if(o.sl>0){g.globalAlpha=.35;g.drawImage((o.f>0?s.HR:s.HL)[fr],Math.round(X-s.w/2),Math.round(Y-s.h+1));g.globalAlpha=1;if(Math.random()<.1)part(o.x+rnd(-5,5),o.y-rnd(12),0,6,.4,C_ICE)}}
    else if(t===2){const s=ART.hero[o.c],fr=o.mv?(o.step*8|0)%2:0,by=o.mv?0:Math.sin(T*3+o.x)*.6,i=S.pl.indexOf(o),dx=Math.round(X-s.w/2),dy=Math.round(Y-s.h+2+by);
      if(o.host&&S.ph==='main'&&Math.random()<.6)part(o.x+rnd(-8,8),o.y-rnd(4),rnd(-4,4),-rnd(20,46),.5,C_BLOOD,Math.random()<.4?2:1,.4);
      if(o.dark>0&&Math.random()<.6)part(o.x+rnd(-9,9),o.y-rnd(20),0,-14,.5,C_VOID,2);
      if(!(o.inv>0&&!(o.ds>0)&&S.ph!=='warp'&&(T*14|0)%2))x.drawImage((o.fl>0?(o.face>0?s.HR:s.HL):(o.face>0?s.R:s.L))[fr],dx,dy);
      glow(o.x,o.y-8,30,o.host&&S.ph==='main'?'#a02030':'#7a86a0',.2);
      if(o.slow>0){g.globalAlpha=.4;g.drawImage((o.face>0?s.HR:s.HL)[fr],dx,dy);g.globalAlpha=1;if(Math.random()<.3)part(o.x+rnd(-7,7),o.y-rnd(16),0,8,.5,C_ICE)}
      x.fillStyle='#120b1a';x.fillRect(Math.round(X)-9,Math.round(Y)+6,18,4);x.fillStyle='#4a1424';x.fillRect(Math.round(X)-8,Math.round(Y)+7,16,2);x.fillStyle=o===meP?'#7ee36a':PCOL[i];x.fillRect(Math.round(X)-8,Math.round(Y)+7,Math.max(0,Math.round(16*clamp(o.hp/o.mhp,0,1))),2);
      orbDraw(o,g,T)}
    else{const s=ART.boss[o.ty],bob=Math.sin(T*(o.ty===1?6:2.6))*(o.ty===0?1.5:4),up=o.ty===0?0:8;shadow(x,X,Y+8,s.w*.34);const im=(o.fl>0?s.HR:s.R)[0];x.drawImage(im,Math.round(X-s.w/2),Math.round(Y-s.h+10-up+bob));glow(o.x,o.y-20,60+Math.sin(T*3)*4,['#c08a30','#d04a18','#7a28e0'][o.ty],.26);if(Math.random()<.7)part(o.x+rnd(-26,26),o.y+rnd(-30,8),rnd(-6,6),-rnd(16,50),.7,[C_HOLY,C_FIRE,C_VOID][o.ty],Math.random()<.4?2:1,.5);
      if(o.st===1){g.globalAlpha=.5+.4*Math.sin(T*40);line(g,[[o.x,o.y],[o.x+Math.cos(o.a)*260,o.y+Math.sin(o.a)*260]],'#ff3040',3);g.globalAlpha=1}if(o.st===2&&Math.random()<.8)anim({k:'ghost',x:o.x-s.w/2,y:o.y-s.h+2,im:s.HR[0],d:.25})}}
  // 弾
  for(const b of S.pr){if(!vis(b.x,b.y,50))continue;const X=b.x-cx,Y=b.y-cy;
    if(b.k===1){g.fillStyle='#6a2ad0';g.fillRect(Math.round(X)-4,Math.round(Y)-2,8,4);g.fillRect(Math.round(X)-2,Math.round(Y)-4,4,8);g.fillStyle='#f0ccff';g.fillRect(Math.round(X)-2,Math.round(Y)-2,4,4)}
    else if(b.k===4){g.fillStyle='#c8401a';g.beginPath();g.arc(X,Y,6,0,6.284);g.fill();g.fillStyle='#ffd070';g.beginPath();g.arc(X,Y,3.5,0,6.284);g.fill()}
    else if(b.k===5){const c=Math.cos(b.a),s=Math.sin(b.a);g.fillStyle='#3a8ae0';g.beginPath();g.moveTo(X+c*9,Y+s*9);g.lineTo(X-s*3.4,Y+c*3.4);g.lineTo(X-c*9,Y-s*9);g.lineTo(X+s*3.4,Y-c*3.4);g.fill();line(g,[[b.x-c*6,b.y-s*6],[b.x+c*7,b.y+s*7]],'#d8f6ff',1)}
    else if(b.k===6){const q=Math.min(1,b.t*4,(b.l-b.t)*4),r=b.r*q;for(let i=0;i<3;i++){const a=-T*7+i*2.094;g.strokeStyle=['#b050ff','#6020d0','#ff80e0'][i];g.lineWidth=3-i*.6;g.beginPath();for(let u=0;u<9;u++){const w=a+u*.24,rr=r*(1.12-u*.075);g.lineTo(X+Math.cos(w)*rr,Y+Math.sin(w)*rr)}g.stroke()}g.strokeStyle='#e0a0ff';g.lineWidth=1.5;g.beginPath();g.arc(X,Y,r*.45,0,6.284);g.stroke()}}
  for(const b of S.bu){if(!vis(b.x,b.y,8))continue;const X=Math.round(b.x-cx),Y=Math.round(b.y-cy),c=[['#fff0c0','#c07a20'],['#ffe080','#e04018'],['#ffd8ff','#9030e0']][b.kind];x.fillStyle='#120b1a';x.beginPath();x.arc(X,Y,6,0,6.284);x.fill();g.fillStyle=c[1];g.beginPath();g.arc(X,Y,5,0,6.284);g.fill();g.fillStyle=c[0];g.fillRect(X-2,Y-2,4,4)}
  // 決戦の輪
  if(S.ph==='final'||S.ph==='warp'||S.ph==='end'){const r=ringR(),X=CEN-cx,Y=CEN-cy;x.fillStyle='#4a081eaa';x.beginPath();x.rect(0,0,W,H);x.arc(X,Y,Math.max(0,r),0,6.284,true);x.fill();for(let i=0;i<3;i++){g.strokeStyle=['#ff8a70','#dc2040','#701030'][i];g.lineWidth=[1,3,8][i];g.beginPath();g.arc(X,Y,Math.max(0,r+Math.sin(T*9+i)*1.5),0,6.284);g.stroke()}for(let i=0;i<5;i++){const a=rnd(6.283);part(CEN+Math.cos(a)*r,CEN+Math.sin(a)*r,Math.cos(a)*12,Math.sin(a)*12-34,.7,C_BLOOD,2,.5)}}
  fxDraw();numsDraw();
  // 画面外の矢印
  if(meP&&!DEMO&&S.ph!=='end'){const arr=(o,c,big)=>{const X=o.x-cx,Y=o.y-10-cy;if(X>0&&Y>0&&X<W&&Y<H)return;const a=Math.atan2(Y-H/2,X-W/2),m=Math.min((W/2-14)/Math.abs(Math.cos(a)||.001),(H/2-22)/Math.abs(Math.sin(a)||.001)),px=W/2+Math.cos(a)*m,py=H/2+Math.sin(a)*m,s=big?8:5;for(const[q,cc]of[[s+2,'#120b1a'],[s,c]]){x.fillStyle=cc;x.beginPath();x.moveTo(px+Math.cos(a)*q,py+Math.sin(a)*q);x.lineTo(px+Math.cos(a+2.4)*q,py+Math.sin(a+2.4)*q);x.lineTo(px+Math.cos(a-2.4)*q,py+Math.sin(a-2.4)*q);x.fill()}if(big)x.drawImage(ART.icon.skull,Math.round(px-Math.cos(a)*15-5),Math.round(py-Math.sin(a)*15-5))};
    S.pl.forEach((p,i)=>{if(p!==meP&&alive(p))arr(p,PCOL[i])});if(S.boss)arr(S.boss,'#ffd85e',1)}
  const dk=meP&&meP.dark>0?1:0;R.dark+=(dk-R.dark)*Math.min(1,dt*6);
  const am=S.ph==='main'?(S.boss?[.94,.76,.86]:[.86,.92,1.08]):[1.02,.72,.8];R.amb=R.amb.map((v,i)=>v+(am[i]-v)*Math.min(1,dt*1.5));
  rEnd(f.x-cx,f.y-8-cy);names(cx,cy)}
function orbDraw(p,g,T){const X=p.x-R.camx,Y=p.y-8-R.camy;
  if(p.w[2]&&S.ph!=='warp'){const L=p.w[2],n=1+L+extra(p),r=(27+L*3)*areaM(p),c=L>=5?['#fff','#ff5a66','#8c1030']:['#fff','#ffd060','#a06010'];for(let j=0;j<n;j++){const a=p.orb+j/n*6.283;for(let q=4;q>0;q--){const b=a-q*.11;g.globalAlpha=.32-.06*q;g.fillStyle=c[1];g.fillRect(Math.round(X+Math.cos(b)*r)-2,Math.round(Y+Math.sin(b)*r)-2,4,4)}g.globalAlpha=1;const bx=X+Math.cos(a)*r,by=Y+Math.sin(a)*r,s=T*14+j;for(let h=0;h<2;h++){const u=s+h*1.57;g.strokeStyle=c[1];g.lineWidth=3;g.beginPath();g.moveTo(bx-Math.cos(u)*6,by-Math.sin(u)*6);g.lineTo(bx+Math.cos(u)*6,by+Math.sin(u)*6);g.stroke();g.strokeStyle=c[0];g.lineWidth=1;g.stroke()}}}
  if(has(p,3)){const r=62*areaM(p),a=p.sa||0;g.globalAlpha=.9;crescent(g,X,Y,r,a-.55,1.7,r*.42,'#7a1030');crescent(g,X,Y,r,a-.4,1.35,r*.28,'#e03048');crescent(g,X,Y,r-1,a-.25,1,r*.12,'#ffe0e0');g.globalAlpha=1}
  if(has(p,6)&&Math.random()<.25)part(p.x+rnd(-6,6),p.y-rnd(14),0,-20,.4,C_BLOOD);
  if(has(p,0)&&Math.random()<.3)part(p.x+rnd(-6,6),p.y-20,rnd(-20,20),rnd(-20,5),.25,C_VOLT)}
const NM={};
function names(cx,cy){const box=$('names');const on=new Set;if(!DEMO&&mode==='game')S.pl.forEach((p,i)=>{if(!alive(p)||!vis(p.x,p.y,10))return;on.add(p.id);let e=NM[p.id];if(!e){e=NM[p.id]=el('span');box.append(e)}if(e.t!==p.name){e.textContent=e.t=p.name;e.w=e.offsetWidth}e.style.color=p.host&&S.ph==='main'?'#ff6a74':PCOL[i];e.style.transform=`translate(${Math.round((p.x-cx)*R.k-e.w/2)}px,${Math.round((p.y-cy-30)*R.k)}px)`});for(const k in NM)if(!on.has(k)){NM[k].remove();delete NM[k]}}

/* ---- HUD ---- */
const lead=()=>S.pl.filter(p=>!p.gone).sort((a,b)=>b.lv-a.lv||b.kills-a.kills)[0];
let hudT=0,hk='';
function hud(dt){hudT-=dt;if(hudT>0)return;hudT=.1;const p=byId(ME),fmt=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
  $('clk').firstElementChild.textContent=S.ph==='main'?fmt(S.D-S.t):S.ph==='warp'?Math.max(1,Math.ceil(4-S.pt)):'残り '+S.pl.filter(q=>!q.out&&!q.gone).length+'人';
  $('clk').children[1].textContent=S.ph==='main'?'決戦まで':S.ph==='warp'?'決戦が始まる':'円の外は危険';
  if(S.ph==='warp'){const c=Math.ceil(4-S.pt);if(hud.c!==c){hud.c=c;sfx('count')}}else if(S.ph==='main'&&S.D-S.t<=5){const c=Math.ceil(S.D-S.t);if(hud.c!==c){hud.c=c;sfx('count')}}
  const b=$('boss');b.hidden=!S.boss;if(S.boss){b.children[0].textContent=BT[S.boss.ty].n;b.querySelector('i').style.width=clamp(S.boss.hp/S.boss.mhp*100,0,100)+'%'}
  const ld=lead(),sd=$('side');sd.replaceChildren(...[...S.pl].sort((a,b)=>(a.gone-b.gone)||(b.lv-a.lv)||(b.kills-a.kills)).map(q=>{const r=el('div','r'+(alive(q)?'':' x')+(q.host&&S.ph==='main'?' h':''));const i=el('i');i.style.background=PCOL[S.pl.indexOf(q)];const e=el('em');e.style.width=`calc((100% - 8px)*${alive(q)?clamp(q.hp/q.mhp,0,1):0})`;r.append(i,el('span','',(q===ld?'♛':'')+q.name),el('span','',q.gone?'離脱':q.out?q.out+'位':q.dead?Math.ceil(q.dead)+'秒':'Lv'+q.lv),e);return r}));
  if(!p)return;
  $('xp').firstElementChild.style.width=clamp(p.xp/need(p.lv)*100,0,100)+'%';$('lv').textContent=`Lv${p.lv}  討伐${p.kills}`;
  const hp=$('me').querySelector('.hp');hp.firstElementChild.style.width=clamp(p.hp/p.mhp*100,0,100)+'%';hp.lastElementChild.textContent=Math.ceil(p.hp)+' / '+Math.round(p.mhp);
  const k=buildStr(p);if(k!==hk){hk=k;const I=(k,l,c)=>{const s=el('span',c||'');s.append(ico(k));if(l)s.append(el('b','',l));return s};$('iw').replaceChildren(...p.w.flatMap((v,i)=>v?[I(WPN[i].k,v,v>=5?'mx':'')]:[]));$('ip').replaceChildren(...p.p.flatMap((v,i)=>v?[I(PSV[i].k,v)]:[]));$('ir').replaceChildren(...REL.flatMap((r,i)=>has(p,i)?[I(r.k,0,'re')]:[]))}
  const ai=$('aI'),c=ai.querySelector('canvas'),X=c.getContext('2d');X.clearRect(0,0,11,11);if(p.item>=0)X.drawImage(ART.icon[HEX[p.item].k],0,0);ai.className=p.item>=0?'rdy':'';c.style.opacity=p.item>=0?1:0;ai.querySelector('span').textContent=p.item>=0?HEX[p.item].n:'妨害';ai.querySelector('u').style.height=(p.item>=0?100:p.gauge/24*100)+'%';ai.title=p.item>=0?HEX[p.item].d:'魔物を倒すとたまる';
  $('aD').querySelector('u').style.height=(1-clamp((p.dcd||0)/2.4,0,1))*100+'%';$('aH').className=p.host?'on':'';$('aH').hidden=S.ph!=='main';$('aH').firstChild.textContent=p.host?'裏切り中':'裏切り';
  picks(p);minimap(p)}
function minimap(me){const x=$('map').getContext('2d'),k=80/WORLD;x.clearRect(0,0,80,80);if(S.ph!=='main'){x.strokeStyle='#dc414b';x.beginPath();x.arc(40,40,Math.max(0,ringR()*k),0,6.284);x.stroke()}x.fillStyle='#58707a';for(const e of S.en.values())x.fillRect(e.x*k|0,e.y*k|0,1,1);S.pl.forEach((p,i)=>{if(alive(p)){x.fillStyle=p===me?'#fff':PCOL[i];x.fillRect((p.x*k|0)-1,(p.y*k|0)-1,3,3)}});if(S.boss){x.fillStyle=(S.clock*4|0)%2?'#ffd85e':'#dc414b';x.fillRect((S.boss.x*k|0)-2,(S.boss.y*k|0)-2,5,5)}}
function picks(p){const kind=S.ph==='end'||p.out?'':pendRel(p)?'r':pendLv(p)?'l':'';
  if(auto&&kind){autoPick(p);return}
  if(!kind){if(optKind){optKind='';opt=null;$('pick').hidden=true}return}
  if(kind===optKind&&opt)return;optKind=kind;opt=kind==='r'?offerRel(p):offer(p);if(!opt.length){if(kind==='r')p.rel=pops(p.r);optKind='';return}
  $('pick').hidden=false;const C=$('cards');C.className=kind==='r'?'rel':'';if(kind==='r')sfx('relic');
  $('pick').firstElementChild.textContent=kind==='r'?'ボスの遺物を1つ選ぶ':'強化を選ぶ'+(pendLv(p)>1?`(あと${pendLv(p)}回)`:'');
  C.replaceChildren(...opt.map((o,i)=>{const d=o.t==='w'?WPN[o.i]:o.t==='p'?PSV[o.i]:REL[o.i],lv=o.t==='w'?p.w[o.i]:o.t==='p'?p.p[o.i]:-1,b=el('button');b.append(ico(d.k),el('strong','',d.n),el('small','',o.t==='r'?'遺物':lv?(lv===4?(o.t==='w'?'Lv5 覚醒':'Lv5'):'Lv'+(lv+1)):'新しい'+(o.t==='w'?'武器':'効果')),el('small','',d.d));b.onclick=()=>choose(i);return b}))}
function choose(i){const p=byId(ME);if(!opt||!opt[i]||!p)return;take(p,opt[i]);sfx('pick');opt=null;optKind='';$('pick').hidden=true;hudT=0}
let msgT=0;function banner(a,b,c='#fff1dc',d=2.4){const m=$('msg'),e=el('div','',a);e.style.color=c;if(b)e.append(el('small','',b));m.replaceChildren(e);clearTimeout(msgT);msgT=setTimeout(()=>m.replaceChildren(),d*1000)}
function logl(t){const l=$('log');l.append(el('div','',t));while(l.children.length>4)l.firstChild.remove();const e=l.lastChild;setTimeout(()=>e.remove(),6000)}
const nm=id=>{const p=byId(id);return p?p.name:'だれか'};
function events(){for(const[k,...v]of EVT.splice(0)){
  if(k==='boss')banner(BT[v[0]].n+' 出現','矢印の方へ向かい、協力して倒すと遺物が手に入る','#ffd85e',3.6);
  else if(k==='bossdown'){const me=v[2].includes(ME);banner(BT[v[0]].n+' 討伐',me?(v[1]===ME?'最大の功績。遺物と経験値を獲得':'遺物を獲得'):'貢献が足りず、遺物はもらえなかった','#ffd85e',3);logl('討伐の立役者: '+nm(v[1]))}
  else if(k==='hex'){if(v[2]===ME)banner(HEX[v[0]].n+' を受けた',nm(v[1])+' の仕業だ','#ff7a86',2.2);else if(v[1]===ME)banner(HEX[v[0]].n,nm(v[2])+' に使った','#9be9ff',1.6);logl(`${nm(v[1])} → ${nm(v[2])} ${HEX[v[0]].n}`)}
  else if(k==='ko'){if(v[0]===ME)banner(v[2]==='main'?'倒れた':'脱落',(v[1]?nm(v[1])+' にやられた。':'')+(v[2]==='main'?'5秒後に復活':'観戦中'),'#ff5a66',2.6);else if(v[1]===ME)banner(nm(v[0])+' を倒した','','#7ee36a',1.8);logl(v[1]?`${nm(v[1])} が ${nm(v[0])} を撃破`:`${nm(v[0])} が倒れた`)}
  else if(k==='final')banner('最後の1人になるまで戦え','魔物は消え、復活はもうない','#ff5a66',3.6);
  else if(k==='fight')banner('決戦開始','','#ff5a66',1.4);
  else if(k==='msg')banner(v[0],'','#a9b9bd',2);
  else if(k==='end')setTimeout(showEnd,1400)}}
function showEnd(){if(!S||S.ph!=='end'||mode!=='game')return;$('hud').hidden=$('bAuto').hidden=$('bQuit').hidden=true;$('end').hidden=false;const w=byId(S.win);$('enT').textContent=S.win===ME?'勝利! 最後の1人になった':(w?w.name:'')+' の勝利';
  $('enL').replaceChildren(...S.pl.map(p=>[p.id===S.win?1:p.out||9,p]).sort((a,b)=>a[0]-b[0]).map(([r,p])=>{const li=el('li');li.append(face(p.c),el('span','',(r<9?r+'位 ':'')+p.name),el('span','note',`Lv${p.lv} 討伐${p.kills} 撃破${p.ko}`));return li}));
  $('enR').hidden=NET.room&&!HOST;$('enN').textContent=NET.room&&!HOST?'ホストが次の試合を準備するのを待っています':''}

/* ---- 画面の切り替え ---- */
function show(m){mode=m;for(const i of['title','lobby','end'])$(i).hidden=i!==m;$('hud').hidden=m!=='game';$('bQuit').hidden=m!=='game';$('bAuto').hidden=m!=='game';document.querySelectorAll('#top claude-share,#top claude-people').forEach(e=>e.style.display=m==='game'?'none':'')}
function demo(){DEMO=true;HOST=true;ME=null;const l=[0,1,2,3,4,5].map(i=>({id:'d'+i,name:'',c:HK[i],bot:true}));newGame(l,300);S.t=110;S.pl.forEach(p=>{p.lv=13;for(let i=0;i<12;i++)autoPick(p);p.rel=1;autoPick(p)});draw.i=0;draw.f='d1';SND.mode='title'}
function bots(n){const c=[...HK].sort(()=>Math.random()-.5);return Array.from({length:n},(_,i)=>({id:'cpu'+i,name:BOTN[i],c:c[i%6],bot:true}))}
function begin(){DEMO=false;draw.i=0;EVT.length=0;opt=null;optKind='';hk='';hud.c=0;$('msg').replaceChildren();$('log').replaceChildren();$('pick').hidden=true;$('end').hidden=true;show('game');if(SND.mode==='title')SND.mode='main'}
function startSolo(){HOST=true;ME='me';newGame([{id:'me',name:myName(),c:hero},...bots(Math.max(1,set.cpu))],set.d);begin();banner('狩りの始まり','群れを倒して結晶を集めよう','#fff1dc',2.4)}
const myName=()=>cname($('name').value)||'旅人';

/* ---- 通信 ---- */
const NET={room:null,api:null,t0:0,seen:{},sendT:0,snapT:0,wait:0};
const claudeRoom=Promise.resolve(window.RTCPeerConnection&&window.Peer?P2P.api:null);
claudeRoom.then(r=>{NET.api=r});
function netMsg(t){$('netmsg').hidden=!t;$('netmsg').textContent=t||''}
async function goOnline(){sndInit();$('bNet').disabled=true;netMsg('接続しています…');
  const api=NET.api||await Promise.race([claudeRoom,new Promise(r=>setTimeout(()=>r(null),12000))]);
  if(!api){$('bNet').disabled=false;netMsg('このブラウザは対戦の通信に対応していません。ChromeやSafariの新しい版で開いてください。');return}
  if(!$('word').value.trim())$('word').value=Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>'23456789abcdefghjkmnpqrstuvwxyz'[b%31]).join('');
  let h=7;const w=$('word').value.normalize('NFKC').trim().toLowerCase();for(const c of w)h=(h*31+c.codePointAt(0))%2147483647;
  try{const r=await api.join('arena-'+(w?h.toString(36):'open'));NET.room=r;NET.t0=Date.now();NET.seen={};let me=null;for(let i=0;i<50&&!me;i++){me=r.peers().find(p=>p.sameTab);if(!me)await new Promise(q=>setTimeout(q,100))}if(!me)throw 0;ME=NET.me=me.peer;NET.word=w;
    lobbyPresence();netMsg('');show('lobby')}catch(e){try{NET.room?.leave()}catch(_){}NET.room=null;netMsg({full:'この部屋は満員です。',blocked:'相手とつながりませんでした。会社や学校の回線では使えないことがあります。別の回線(スマホ回線など)で試すか、少し待ってからもう一度押してください。',server:'相手を探すサーバーにつながりませんでした。通信状態を確かめて、少し待ってからもう一度押してください。'}[e&&e.code]||'部屋に入れませんでした。もう一度押してください。')}
  $('bNet').disabled=false}
const pub=o=>{try{NET.room.presence(o).catch(()=>{})}catch(e){}};
function lobbyPresence(){HOST=false;pub({v:1,n:myName(),c:hero,t0:NET.t0,L:{d:set.d,cpu:set.cpu},G:null,P:null,B:null,U:null,H:null})}
function leaveNet(){if(NET.room){try{NET.room.leave().catch(()=>{})}catch(e){}NET.room=null}}
const peersV=()=>NET.room.peers().filter(q=>q.presence&&q.presence.v===1&&q.kind!=='agent');
const pinfo=id=>{const q=NET.room&&NET.room.peers().find(q=>q.peer===id),pr=q?q.presence:{};return{n:cname(pr.n)||'旅人',c:HEROES[pr.c]?pr.c:'knight'}};
const owner=()=>peersV().sort((a,b)=>(num0(a.presence.t0)-num0(b.presence.t0))||(a.peer<b.peer?-1:1))[0];
function validG(G){return G&&typeof G==='object'&&Array.isArray(G.A)&&typeof G.k==='number'&&typeof G.e==='number'&&typeof G.i==='number'}
function netTick(dt){const now=performance.now(),ps=peersV();let best=null;
  for(const q of ps){if(q.sameTab)continue;const G=q.presence.G;if(!validG(G)){delete NET.seen[q.peer];continue}const s=NET.seen[q.peer];if(!s||s.k!==G.k||s.i!==G.i)NET.seen[q.peer]={k:G.k,i:G.i,at:now};if(now-NET.seen[q.peer].at>3200)continue;
    const better=(a,b)=>a.G.i!==b.G.i?(mode==='game'&&!HOST&&S&&a.G.i===S.gid?true:mode==='game'&&!HOST&&S&&b.G.i===S.gid?false:a.G.i<b.G.i):a.G.e!==b.G.e?a.G.e>b.G.e:a.q.peer<b.q.peer;const c={q,G};if(!best||better(c,best))best=c}
  if(mode==='lobby'){lobbyDraw(ps);if(best)enterNet(best.G);return}
  if(mode!=='game'&&mode!=='end')return;
  if(HOST){if(best&&(best.G.i===S.gid?(best.G.e>S.ep||(best.G.e===S.ep&&best.q.peer<ME)):best.G.i<S.gid)){HOST=false;pub({G:null});if(best.G.i!==S.gid){enterNet(best.G);return}S.ei=-1;for(const e of S.en.values()){e.sx=e.x;e.sy=e.y}}
    else{const ids=new Set;for(const q of ps){ids.add(q.peer);if(q.sameTab)continue;let p=byId(q.peer);const pr=q.presence;
        if(!p){const full=S.pl.length>=MAXP,bi=full?S.pl.findLastIndex(x=>x.bot):-1;if(S.ph==='main'&&(!full||bi>=0)&&!Array.isArray(pr.P)){const i=pinfo(q.peer);p=newPlayer(q.peer,i.n,i.c);p.lv=S.t>30?Math.max(1,Math.round(S.pl.reduce((a,b)=>a+b.lv,0)/S.pl.length*.8)):1;p.hp=p.mhp=maxhp(p);p.inv=2;full?S.pl.splice(bi,1,p):S.pl.push(p);logl(i.n+' が参戦')}else continue}
        p.lastSeen=now;if(p.gone){p.gone=0}
        if(Array.isArray(pr.U)&&pr.U[0]===S.gid){if(p.useN===undefined)p.useN=0;if(num0(pr.U[1])>p.useN){p.useN=pr.U[1];useItem(p)}}}
      for(const p of S.pl)if(!p.bot&&p.id!==ME&&!p.gone&&now-(p.lastSeen||(p.lastSeen=now))>6000){p.gone=1;if(S.ph==='final'&&!p.out){p.out=S.pl.filter(q=>!q.out&&!q.gone).length+1;checkEnd()}logl(p.name+' が離脱')}}}
  if(!HOST){if(best&&best.G.i===S.gid){NET.lost=0;if(best.G.k!==S.k||best.G.e!==S.ep){decode(best.G,pinfo)}}
    else if(best){enterNet(best.G)}
    else if(S.ph==='end'){NET.lost=(NET.lost||0)+dt;if(NET.lost>1.2){toLobby()}}
    else{NET.lost=(NET.lost||0)+dt;const l=S.pl.filter(p=>!p.bot&&!p.gone&&(p.id===ME||ps.some(q=>q.peer===p.id&&!validG(q.presence.G)))).map(p=>p.id).sort(),i=Math.max(0,l.indexOf(ME));if(NET.lost>1.2+i*1.5){HOST=true;S.ep++;S.evs=[];S.clock=S.clock||0;NET.lost=0;for(const p of S.pl)p.lastSeen=now;for(const e of S.en.values())e.hp=ET[e.ty].hp*(1+Math.pow(S.t/S.D,1.25)*7.5)*.7;if(S.boss)S.boss.cd=2;logl('進行役を引き継ぎました')}}}
  // 他の人の位置と装備
  for(const q of ps){if(q.sameTab)continue;const p=byId(q.peer),pr=q.presence;if(!p||p.id===ME)continue;if(pr.n){p.name=cname(pr.n)||'旅人';if(HEROES[pr.c])p.c=pr.c}const P=pr.P;if(Array.isArray(P)&&P[7]===S.gid&&p.pq!==P){p.pq=P;p.up=S.clock;if(!(S.ph==='warp'&&S.pt<.8)&&!(p.inv>1.6&&S.ph==='main'&&(num0(P[0])-p.x)**2+(num0(P[1])-p.y)**2>300*300)){p.tx=clamp(num0(P[0]),0,WORLD);p.ty=clamp(num0(P[1]),0,WORLD)}p.vx=clamp(num0(P[2]),-400,400);p.vy=clamp(num0(P[3]),-400,400);p.face=P[4]>0?1:-1;p.mv=P[5]?1:0;p.inv=Math.max(p.inv,Math.min(.35,num0(P[6])/10))}if(p.bs!==pr.B&&pr.B){p.bs=pr.B;readBuild(p,pr.B)}p.host=!!pr.H}
  // 送信
  NET.sendT-=dt;NET.snapT-=dt;const o={},r=Math.round;if(NET.sendT<=0){NET.sendT=.07;const p=byId(ME);if(p){o.P=[r(p.x),r(p.y),r(p.vx),r(p.vy),p.face,p.mv,r(p.inv*10),S.gid];o.B=buildStr(p);o.H=p.host?1:0;o.U=[S.gid,useN]}}
  if(HOST&&NET.snapT<=0){NET.snapT=.1;o.G=encode()}
  if(Object.keys(o).length)pub(o)}
function enterNet(G){HOST=false;useN=0;NET.lost=0;ME=NET.me;fromSnap(G,pinfo);begin();if(S.ph==='main')banner('狩りの始まり','群れを倒して結晶を集めよう','#fff1dc',2.4);if(S.ph==='end')showEnd()}
function toLobby(){lbk='';demo();ME=NET.me;show('lobby');lobbyPresence()}
let lbk='';
function lobbyDraw(ps){const ow=owner(),am=ow&&ow.sameTab,L=ow?ow.presence.L||{}:{};if(ow&&!am){set.d=[180,300,480].includes(L.d)?L.d:300;set.cpu=clamp(num0(L.cpu)|0,0,5)}
  const k=JSON.stringify([ps.map(q=>[q.peer,q.presence.n,q.presence.c]),am,set]);if(k===lbk)return;lbk=k;
  $('lbT').textContent=NET.word?`部屋「${NET.word}」`:'集合場所';
  $('lbL').replaceChildren(...ps.slice(0,12).map((q,i)=>{const f=pinfo(q.peer),li=el('li');li.append(face(f.c),el('span','',f.n+(q.sameTab?'(あなた)':'')),el('span','note',q===ow||q.peer===ow.peer?'ホスト':i>=MAXP?'観戦':''));return li}));
  const seg=(id,l,key)=>$(id).replaceChildren(...l.map(([v,t])=>{const b=el('button','',t);b.setAttribute('aria-pressed',set[key]===v);b.disabled=!am;b.onclick=()=>{set[key]=v;pub({L:{d:set.d,cpu:set.cpu}});lbk=''};return b}));
  seg('lbD',[[180,'3分'],[300,'5分'],[480,'8分']],'d');seg('lbC',[0,1,2,3,4,5].map(v=>[v,v+'人']),'cpu');
  $('lbS').disabled=!am;$('lbS').textContent=am?'開始':'ホスト待ち';$('lbN').textContent=ps.length<2?'いまはあなた1人です。友達がこのゲームを開いて同じ合言葉で入ると、ここに表示されます。':am?'全員そろったら開始を押してください。最大6人です。':'ホストが開始すると、自動で始まります。'}
function startNet(){const ps=peersV().sort((a,b)=>num0(a.presence.t0)-num0(b.presence.t0)).slice(0,MAXP),l=ps.map(q=>{const f=pinfo(q.peer);return{id:q.peer,name:f.n,c:f.c}});let n=Math.min(set.cpu,MAXP-l.length);if(l.length+n<2)n=1;HOST=true;ME=NET.me;useN=0;newGame([...l,...bots(n)],set.d);begin();banner('狩りの始まり','群れを倒して結晶を集めよう','#fff1dc',2.4)}

/* ---- 操作 ---- */
const KEY={};let st=null;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&mode==='game')e.preventDefault();if(e.repeat)return;KEY[e.code]=1;sndInit();if(mode!=='game')return;
  if(e.code==='Space'||e.code==='ShiftLeft')doDash();else if(e.code==='KeyE')doItem();else if(e.code==='KeyQ')doHost();else if(/^(Digit|Numpad)[123]$/.test(e.code))choose(+e.code.slice(-1)-1)});
addEventListener('keyup',e=>delete KEY[e.code]);addEventListener('blur',()=>{for(const k in KEY)delete KEY[k];st=null;$('stick').hidden=true});
const cv=$('cv');cv.addEventListener('pointerdown',e=>{sndInit();if(mode!=='game'||st)return;st={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};cv.setPointerCapture(e.pointerId);const s=$('stick');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstElementChild.style.transform=''});
cv.addEventListener('pointermove',e=>{if(!st||st.id!==e.pointerId)return;let dx=e.clientX-st.x,dy=e.clientY-st.y;const d=Math.hypot(dx,dy),m=Math.min(1,42/(d||1));$('stick').firstElementChild.style.transform=`translate(${dx*m}px,${dy*m}px)`;st.dx=d>8?dx/d:0;st.dy=d>8?dy/d:0});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{if(st&&st.id===e.pointerId){st=null;$('stick').hidden=true}});
function dir(){let x=(KEY.KeyD||KEY.ArrowRight?1:0)-(KEY.KeyA||KEY.ArrowLeft?1:0),y=(KEY.KeyS||KEY.ArrowDown?1:0)-(KEY.KeyW||KEY.ArrowUp?1:0);const m=Math.hypot(x,y);if(m)return[x/m,y/m];return st?[st.dx,st.dy]:[0,0]}
const canAct=()=>S.ph==='main'||S.ph==='final';
function doDash(){const p=byId(ME);if(p&&canAct()){const[x,y]=dir();dash(p,x,y)}}
function doItem(){const p=byId(ME);if(!p||p.item<0||!alive(p)||!canAct())return;if(HOST)useItem(p);else useN++}
function doHost(){const p=byId(ME);if(!p||S.ph!=='main')return;p.host=!p.host;sfx(p.host?'hex':'pick');banner(p.host?'裏切りモード':'裏切りをやめた',p.host?'攻撃がライバルに当たるようになった':'','#ff7a86',1.5)}
for(const[i,f]of[['aD',doDash],['aI',doItem],['aH',doHost]]){$(i).addEventListener('pointerdown',e=>{e.preventDefault();f()});$(i).addEventListener('click',e=>{if(e.detail===0)f()})}
$('heroes').append(...HK.map(k=>{const b=el('button');b.append(face(k),el('span','',HEROES[k].n));b.onclick=()=>{hero=k;LS.set('hero',k);hsel()};b.dataset.k=k;return b}));
function hsel(){for(const b of $('heroes').children)b.setAttribute('aria-pressed',b.dataset.k===hero);$('hdesc').textContent=HEROES[hero].d}hsel();
$('name').value=LS.get('name','');$('word').value=LS.get('word','');$('name').oninput=()=>LS.set('name',$('name').value);$('word').oninput=()=>LS.set('word',$('word').value);
$('bSolo').onclick=()=>{sndInit();startSolo()};$('bNet').onclick=goOnline;$('lbS').onclick=startNet;$('lbX').onclick=()=>{leaveNet();demo();show('title')};
const quit=()=>{leaveNet();demo();show('title')};$('enX').onclick=quit;$('bQuit').onclick=()=>{const b=$('bQuit');if(b.dataset.a){delete b.dataset.a;b.textContent='やめる';quit()}else{b.dataset.a=1;b.textContent='本当に?';setTimeout(()=>{delete b.dataset.a;b.textContent='やめる'},2500)}};
$('enR').onclick=()=>NET.room?toLobby():startSolo();
$('bSnd').onclick=()=>{sndInit();SND.on=!SND.on;$('bSnd').textContent='音: '+(SND.on?'入':'切')};
$('bAuto').onclick=()=>{auto=!auto;$('bAuto').textContent='強化おまかせ: '+(auto?'入':'切')};
/* 招待リンク: #のあとに合言葉。埋め込み表示(itch.ioなど)ではリンクが合わないため、合言葉だけをコピーする */
{let emb=true;try{emb=window.self!==window.top}catch(e){}
 const rd=()=>{try{const h=decodeURIComponent(location.hash.slice(1)).slice(0,12);if(h&&mode==='title')$('word').value=h}catch(e){}};rd();addEventListener('hashchange',rd);
 const b=$('lbI');b.textContent=emb?'合言葉をコピー':'招待リンクをコピー';
 b.onclick=async()=>{const t=emb?NET.word:location.href.split('#')[0]+'#'+encodeURIComponent(NET.word);let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}b.textContent=ok?'コピーしました':t;if(ok)setTimeout(()=>b.textContent=emb?'合言葉をコピー':'招待リンクをコピー',1800)}}
/* ---- 進行 ---- */
let last=performance.now();
function tick(render){const now=performance.now();let dt=Math.min(.3,(now-last)/1000);last=now;if(!(dt>0))return;
  if(NET.room)netTick(dt);
  const p=!DEMO&&byId(ME);let left=dt;
  while(left>1e-4){const h=Math.min(.034,left);left-=h;
    if(p&&(mode==='game')){if(alive(p)&&canAct()){const[x,y]=window.__AUTO?steer(p,h):dir();move(p,x,y,h)}else{p.vx=p.vy=0;p.mv=0}}
    for(const q of S.pl)remote(q,h);step(h);fxStep(h)}
  if(DEMO&&S.ph==='main'&&S.t>S.D-8)demo();if(DEMO&&S.ph!=='main')demo();
  if(mode==='game'){if(!document.hidden)hud(dt);events()}else EVT.length=0;
  if(render)draw(dt)}
function loop(){requestAnimationFrame(loop);try{tick(true)}catch(e){if(!loop.e){loop.e=1;console.error(e)}}}
demo();show('title');requestAnimationFrame(loop);
// 裏に回ったタブでも進行を止めない
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),66)'],{type:'text/javascript'})));w.onmessage=()=>{if(document.hidden&&mode!=='title')try{tick(false)}catch(e){}}}catch(e){}
