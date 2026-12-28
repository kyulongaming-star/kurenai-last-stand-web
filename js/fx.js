"use strict";
/* 描画: 低解像度の scene と、加算で光る fx を描き、WebGLで発光・衝撃波・暗転を合成する */
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R={cv:null,gl:null,W:480,H:270,s:null,f:null,x:null,g:null,camx:0,camy:0,shake:0,ab:0,dark:0,flash:[0,0,0],amb:[.86,.9,1.06],shocks:[],holes:[]};
const VS='attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 u;uniform sampler2D s,f,b;uniform vec2 V;uniform vec4 sh[8];uniform vec3 ho[4];uniform vec3 amb,flash,eye;uniform float ab,dark;
void main(){vec2 p=u*V,o=vec2(0.);
for(int i=0;i<8;i++){vec2 d=p-sh[i].xy;float l=length(d)+.01;o-=d/l*smoothstep(13.,0.,abs(l-sh[i].z))*sh[i].w;}
float hk=1.;for(int i=0;i<4;i++){if(ho[i].z>0.){vec2 d=p-ho[i].xy;float l=length(d)+.01,q=clamp(1.-l/(ho[i].z*1.45),0.,1.);float a=q*q*1.25;o+=mat2(cos(a),-sin(a),sin(a),cos(a))*d-d+d/l*q*q*7.;hk*=smoothstep(ho[i].z*.14,ho[i].z*.3,l);}}
p+=o;vec2 q=(floor(p)+.5)/V,e=vec2(ab/V.x,0.);
vec3 c=vec3(texture2D(s,q+e).r,texture2D(s,q).g,texture2D(s,q-e).b);
vec3 bl=texture2D(b,p/V).rgb;vec3 fx=texture2D(f,q).rgb;
c*=amb+bl*1.5;c*=hk;
float vg=distance(u,vec2(.5));c*=1.-smoothstep(.42,.86,vg)*.55;
if(dark>0.){float d=distance(u*V,eye.xy);float k=mix(1.,smoothstep(eye.z,eye.z*.35,d),dark);c*=k;fx*=mix(1.,k,.85);bl*=mix(1.,k,.85);}
c+=fx+bl*.52+flash;gl_FragColor=vec4(c,1.);}`;
let U={},T=[],b1,b2,b3,bm;
function rInit(cv){
  R.cv=cv;R.s=mk(8,8);R.f=mk(8,8);b1=mk(4,4);b2=mk(4,4);b3=mk(4,4);bm=mk(4,4);
  const gl=cv.getContext('webgl',{alpha:false,antialias:false});R.gl=gl;
  if(gl){try{
    const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
    const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    for(const n of['s','f','b','V','sh','ho','amb','flash','eye','ab','dark'])U[n]=gl.getUniformLocation(P,n);
    for(let i=0;i<3;i++){const t=gl.createTexture();T.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);const m=i<2?gl.NEAREST:gl.LINEAR;
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
    gl.uniform1i(U.s,0);gl.uniform1i(U.f,1);gl.uniform1i(U.b,2)}catch(e){console.error(e)}
    cv.addEventListener('webglcontextlost',()=>location.reload())}
  else R.c2=cv.getContext('2d');
  addEventListener('resize',rSize);rSize()}
function rSize(){const d=Math.min(devicePixelRatio||1,3),W=Math.max(200,innerWidth*d|0),H=Math.max(200,innerHeight*d|0),s=Math.max(1,Math.round(Math.sqrt(W*H/130000)*(H>W?.85:1)));
  R.cv.width=W;R.cv.height=H;R.W=Math.ceil(W/s);R.H=Math.ceil(H/s);R.k=s/d;
  for(const c of[R.s,R.f]){c.width=R.W;c.height=R.H}
  b1.width=R.W>>1;b1.height=R.H>>1;b2.width=R.W>>2;b2.height=R.H>>2;b3.width=R.W>>3;b3.height=R.H>>3;bm.width=b1.width;bm.height=b1.height;
  R.x=R.s.getContext('2d',{alpha:false});R.g=R.f.getContext('2d',{alpha:false});R.x.imageSmoothingEnabled=R.g.imageSmoothingEnabled=false}
function rBegin(){R.x.setTransform(1,0,0,1,0,0);const g=R.g;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,R.W,R.H);g.globalCompositeOperation='lighter'}
function rEnd(ex,ey){
  const st=(d,s)=>{const x=d.getContext('2d');x.imageSmoothingEnabled=true;x.globalCompositeOperation='copy';x.drawImage(s,0,0,d.width,d.height)};
  st(b1,R.f);st(b2,b1);st(b3,b2);const x=bm.getContext('2d');x.imageSmoothingEnabled=true;x.globalCompositeOperation='copy';x.globalAlpha=1;x.drawImage(b2,0,0,bm.width,bm.height);x.globalCompositeOperation='lighter';x.drawImage(b3,0,0,bm.width,bm.height);x.globalAlpha=1;
  const gl=R.gl;
  if(!gl){const c=R.c2;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=false;c.drawImage(R.s,0,0,R.cv.width,R.cv.height);c.globalCompositeOperation='lighter';c.drawImage(R.f,0,0,R.cv.width,R.cv.height);c.imageSmoothingEnabled=true;c.drawImage(bm,0,0,R.cv.width,R.cv.height);return}
  gl.viewport(0,0,R.cv.width,R.cv.height);
  [R.s,R.f,bm].forEach((c,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c)});
  const sh=new Float32Array(32),ho=new Float32Array(12);
  R.shocks.slice(-8).forEach((s,i)=>{const t=s.t/s.d;sh.set([s.x-R.camx,s.y-R.camy,s.r*(1-(1-t)*(1-t)),RM?0:s.p*(1-t)],i*4)});
  R.holes.slice(0,4).forEach((h,i)=>ho.set([h.x-R.camx,h.y-R.camy,h.r],i*3));
  gl.uniform2f(U.V,R.W,R.H);gl.uniform4fv(U.sh,sh);gl.uniform3fv(U.ho,ho);gl.uniform3fv(U.amb,R.amb);gl.uniform3fv(U.flash,R.flash);gl.uniform3f(U.eye,ex,ey,95);gl.uniform1f(U.ab,RM?0:R.ab);gl.uniform1f(U.dark,R.dark);
  gl.drawArrays(gl.TRIANGLES,0,3)}

/* ---- エフェクト ---- 座標は世界座標。描くときに camx/camy を引く */
const FX={p:[],a:[],n:[]};
const vis=(x,y,m=60)=>x>R.camx-m&&y>R.camy-m&&x<R.camx+R.W+m&&y<R.camy+R.H+m;
function part(x,y,vx,vy,life,cols,sz=1,drag=2.5,grav=0){if(FX.p.length<900&&vis(x,y))FX.p.push({x,y,vx,vy,t:0,l:life,c:cols,s:sz,d:drag,g:grav})}
function burst(x,y,n,spd,cols,sz=1,life=.45){if(!vis(x,y))return;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=spd*(.3+Math.random()*.9);part(x,y,Math.cos(a)*v,Math.sin(a)*v,life*(.5+Math.random()*.8),cols,sz)}}
function anim(o){o.t=0;if(FX.a.length<260)FX.a.push(o);return o}
function shock(x,y,r=90,p=7,d=.55){if(vis(x,y,120))R.shocks.push({x,y,r,p,d,t:0})}
function shake(v,x,y){if(RM)return;if(x!==undefined&&!vis(x,y,30))return;R.shake=Math.min(9,Math.max(R.shake,v))}
function flash(r,g,b){if(!RM)R.flash=[r,g,b]}
const C_FIRE=['#fff6c8','#ffd85e','#ff8a30','#d13a1c','#4a1420'],C_ICE=['#ffffff','#c8f6ff','#6fd0ff','#2a62b8','#101c4a'],C_VOLT=['#ffffff','#fff7b0','#ffd23c','#7a5cff','#1c1450'],C_MAG=['#ffffff','#f0ccff','#c06cff','#6a2ad0','#1c0c48'],C_BLOOD=['#ffd0d0','#ff5a66','#c81e3c','#5c0c24','#200410'],C_WIND=['#ffffff','#d8fff4','#7ef0d8','#2a8fa0','#0c2c3c'],C_HOLY=['#ffffff','#fff6cc','#ffe07a','#d09a3a','#3c2408'],C_VOID=['#ffd8ff','#d070ff','#7a28e0','#30108a','#0c0430'],C_GREEN=['#f4ffd8','#b4f86a','#4fc85a','#1c7a4a','#08301c'];
function num(x,y,v,c,big){if(FX.n.length<70&&vis(x,y,10))FX.n.push({x:x+(Math.random()*8-4),y,v:String(Math.max(1,Math.round(v))),c,t:0,b:big})}
const DG=['757','262','717','717','557','747','747','711','757','757'];
const DIG={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,3,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,1,2,2],8:[7,5,7,5,7],9:[7,5,7,1,7],'+':[0,2,7,2,0]};
function digits(g,s,x,y,c,k=1){const w=s.length*4*k;x=Math.round(x-w/2);y=Math.round(y);for(const pass of[1,0]){g.fillStyle=pass?'#170a20':c;let X=x;for(const ch of s){const m=DIG[ch];if(m)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(m[j]>>(2-i)&1)pass?g.fillRect(X+i*k-1,y+j*k-1,k+2,k+2):g.fillRect(X+i*k,y+j*k,k,k);X+=4*k}}}
const ramp=(c,t)=>c[Math.min(c.length-1,t*c.length|0)];
function boom(x,y,r,cols=C_FIRE,q=1){
  if(!vis(x,y,r+40))return;
  anim({k:'boom',x,y,r,c:cols,d:.38+r*.002});burst(x,y,8+r*.35*q,r*3.4,cols,r>45?2:1,.6);shock(x,y,r*1.7,3+r*.07,.5);shake(1+r*.045,x,y)}
function bolt(x0,y0,x1,y1,cols=C_VOLT,w=2){if(vis(x0,y0,150)||vis(x1,y1,150))anim({k:'bolt',x:x0,y:y0,x1,y1,c:cols,w,d:.24,pts:zig(x0,y0,x1,y1),sub:Math.random()<.7?1:0})}
function zig(x0,y0,x1,y1){const L=Math.hypot(x1-x0,y1-y0),n=Math.max(3,L/9|0),nx=-(y1-y0)/(L||1),ny=(x1-x0)/(L||1),o=[[x0,y0]];for(let i=1;i<n;i++){const t=i/n,j=(Math.random()-.5)*Math.min(20,L*.22);o.push([x0+(x1-x0)*t+nx*j,y0+(y1-y0)*t+ny*j])}o.push([x1,y1]);return o}
function fxStep(dt){
  for(const L of['p','a','n']){const A=FX[L];let j=0;for(let i=0;i<A.length;i++){const o=A[i];o.t+=dt;const lim=L==='p'?o.l:L==='a'?o.d:.7;if(o.t<lim){if(L==='p'){const k=Math.exp(-o.d*dt);o.vx*=k;o.vy=o.vy*k+o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt}A[j++]=o}}A.length=j}
  R.shocks=R.shocks.filter(s=>(s.t+=dt)<s.d);
  R.shake=Math.max(0,R.shake-dt*18);R.ab=Math.max(0,R.ab-dt*9);R.flash=R.flash.map(v=>v*Math.exp(-dt*9)<.004?0:v*Math.exp(-dt*9))}
function line(g,pts,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]-R.camx,p[1]-R.camy):g.moveTo(p[0]-R.camx,p[1]-R.camy));g.stroke()}
function crescent(g,x,y,r,a,span,w,c,t){ // 三日月の斬撃
  g.fillStyle=c;g.beginPath();const n=14,a0=a-span/2;for(let i=0;i<=n;i++){const q=i/n,A=a0+span*q;g.lineTo(x+Math.cos(A)*r,y+Math.sin(A)*r)}
  for(let i=n;i>=0;i--){const q=i/n,A=a0+span*q,ww=w*Math.pow(Math.sin(q*3.1416),.8)*(.35+q*.9);g.lineTo(x+Math.cos(A)*(r-ww),y+Math.sin(A)*(r-ww))}g.fill()}
function glow(x,y,r,c,a=1){const g=R.g;const X=x-R.camx,Y=y-R.camy;if(X<-r||Y<-r||X>R.W+r||Y>R.H+r)return;g.globalAlpha=a;g.fillStyle=c;for(let i=3;i>0;i--){g.globalAlpha=a*(.42-.1*i);g.beginPath();g.arc(X,Y,r*i/3,0,6.284);g.fill()}g.globalAlpha=1}
function fxDraw(){
  const g=R.g,cx=R.camx,cy=R.camy;
  for(const o of FX.a){const t=o.t/o.d,x=o.x-cx,y=o.y-cy,e=1-(1-t)*(1-t);
    if(o.k==='boom'){const r=o.r*(.35+.65*e);g.globalAlpha=1-t;
      if(t<.34){g.fillStyle=ramp(o.c,.2+t*2.2);g.beginPath();g.arc(x,y,r*(.85-t*1.6),0,6.284);g.fill()}
      g.strokeStyle=ramp(o.c,t);g.lineWidth=Math.max(1,o.r*.16*(1-t));g.beginPath();g.arc(x,y,r,0,6.284);g.stroke();
      g.strokeStyle=ramp(o.c,Math.min(1,t+.25));g.lineWidth=1;g.beginPath();g.arc(x,y,r*1.18,0,6.284);g.stroke()}
    else if(o.k==='slash'){const p=o.f?o.f:null,X=p?p.x-cx:x,Y=p?p.y-8-cy:y,sp=2.5*Math.min(1,.35+t*2.2),dir=o.s*((t-.35)*1.1);
      g.globalAlpha=(t<.4?1:1-(t-.4)/.6)*(o.al||1);crescent(g,X,Y,o.r,o.a+dir,sp,o.r*.4,o.c[4]);crescent(g,X,Y,o.r,o.a+dir,sp*.93,o.r*.23,o.c[3]);crescent(g,X,Y,o.r-1,o.a+dir,sp*.86,o.r*.1,o.c[1])}
    else if(o.k==='bolt'){if(t>.35&&t<.5)continue;g.globalAlpha=1-t*t;line(g,o.pts,o.c[3],o.w*3);line(g,o.pts,o.c[2],o.w*1.6);line(g,o.pts,'#fff',1);
      if(o.sub){const p=o.pts[o.pts.length>>1];if(!o.z)o.z=zig(p[0],p[1],p[0]+(Math.random()-.5)*50,p[1]+(Math.random()-.5)*50);line(g,o.z,o.c[2],1)}}
    else if(o.k==='ring'){const r=o.r0+(o.r-o.r0)*e;g.globalAlpha=(1-t)*(o.al||1);g.strokeStyle=o.c;g.lineWidth=(o.w||2)*(1-t*.6);g.beginPath();g.arc(x,y,Math.max(0,r),0,6.284);g.stroke()}
    else if(o.k==='pillar'){const w=o.r*(1-t),h=R.H;g.globalAlpha=1-t;g.fillStyle=o.c[3];g.fillRect(x-w,y-h,w*2,h);g.fillStyle=o.c[2];g.fillRect(x-w*.6,y-h,w*1.2,h);g.fillStyle=o.c[0];g.fillRect(x-w*.22,y-h,w*.44,h);
      g.strokeStyle=o.c[1];g.lineWidth=2;g.beginPath();g.ellipse(x,y,o.r*2.4*e,o.r*1.1*e,0,0,6.284);g.stroke()}
    else if(o.k==='line'){g.globalAlpha=(1-t);line(g,[[o.x,o.y],[o.x1,o.y1]],o.c,o.w*(1-t)+1)}
    else if(o.k==='ghost'){g.globalAlpha=(1-t)*.55;g.drawImage(o.im,Math.round(x),Math.round(y))}
    else if(o.k==='gem'){const p=o.to,q=t*t;g.globalAlpha=1;g.fillStyle=o.c;g.fillRect(Math.round(x+(p.x-o.x)*q)-1,Math.round(y+(p.y-8-o.y)*q-Math.sin(t*3.14)*8)-1,3,3)}}
  g.globalAlpha=1;
  for(const o of FX.p){const t=o.t/o.l;g.fillStyle=ramp(o.c,t);const s=t>.7?Math.max(1,o.s-1):o.s;g.fillRect(Math.round(o.x-cx),Math.round(o.y-cy),s,s)}
}
function numsDraw(){for(const o of FX.n){const t=o.t/.7;R.x.globalAlpha=t>.7?(1-t)/.3:1;digits(R.x,o.v,o.x-R.camx,o.y-R.camy-14*(1-(1-t)*(1-t)),o.c,o.b?2:1)}R.x.globalAlpha=1}

/* ---- 音 ---- */
const SND={ac:null,on:true,last:{},mode:'title'};
function sndInit(){if(SND.ac)return;try{const A=new(window.AudioContext||webkitAudioContext)();SND.ac=A;SND.m=A.createGain();SND.m.gain.value=.5;const c=A.createDynamicsCompressor();SND.m.connect(c);c.connect(A.destination);
  const n=A.sampleRate,b=A.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;SND.nb=b;SND.next=A.currentTime+.1;SND.step=0;setInterval(bgm,90)}catch(e){}}
function tone(f0,f1,d,v,ty='square',at=0){const A=SND.ac;if(!A||!SND.on)return;const t=(at||A.currentTime),o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(SND.m);o.start(t);o.stop(t+d+.02)}
function noise(f,d,v,q=1,at=0,ty='bandpass',f1){const A=SND.ac;if(!A||!SND.on)return;const t=at||A.currentTime,s=A.createBufferSource(),l=A.createBiquadFilter(),g=A.createGain();s.buffer=SND.nb;l.type=ty;l.Q.value=q;l.frequency.setValueAtTime(f,t);if(f1)l.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(l);l.connect(g);g.connect(SND.m);s.start(t,Math.random()*.5,d+.02)}
function sfx(k,x,y){const A=SND.ac;if(!A||!SND.on||document.hidden)return;if(x!==undefined&&!vis(x,y,20))return;const n=A.currentTime,gap={hit:.05,kill:.045,gem:.05,slash:.07,bolt:.09,fire:.1,ice:.1,volt:.1}[k]||.03;if(n-(SND.last[k]||0)<gap)return;SND.last[k]=n;
  ({hit:()=>noise(1800,.05,.12),kill:()=>{noise(700,.1,.16);tone(240,70,.09,.05)},gem:()=>{SND.gp=(n-(SND.gt||0)<.5?Math.min(12,(SND.gp||0)+1):0);SND.gt=n;tone(660*Math.pow(1.0595,SND.gp),900*Math.pow(1.0595,SND.gp),.08,.06,'triangle')},
    slash:()=>noise(2600,.13,.16,.8,0,'bandpass',700),bolt:()=>tone(900,300,.12,.04,'triangle'),fire:()=>noise(500,.3,.3,.7,0,'lowpass',90),ice:()=>{tone(2100,1500,.1,.03,'triangle');noise(5200,.08,.06)},volt:()=>{noise(3400,.16,.18,.6);tone(1200,90,.13,.05,'sawtooth')},
    void:()=>tone(50,190,.9,.16,'sine'),boom:()=>{noise(900,.55,.5,.5,0,'lowpass',50);tone(120,30,.4,.3,'sine')},hurt:()=>{tone(220,80,.16,.16,'sawtooth');noise(500,.1,.2)},level:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.16,.09,'square',n+i*.06)),
    pick:()=>[784,1175].forEach((f,i)=>tone(f,f,.14,.08,'triangle',n+i*.07)),relic:()=>[392,523,659,784,1047,1319].forEach((f,i)=>{tone(f,f,.4,.08,'square',n+i*.08);tone(f/2,f/2,.4,.06,'triangle',n+i*.08)}),dash:()=>noise(900,.2,.2,.8,0,'bandpass',3200),
    warn:()=>[0,.3,.6].forEach(d=>tone(196,185,.24,.15,'sawtooth',n+d)),hex:()=>{tone(700,110,.5,.1,'sawtooth');tone(705,112,.5,.08,'square')},ko:()=>{noise(1200,.6,.4,.5,0,'lowpass',60);tone(400,40,.6,.2,'sawtooth')},count:()=>tone(440,440,.12,.12),go:()=>tone(880,880,.4,.14),win:()=>[523,523,523,698,880,1047].forEach((f,i)=>tone(f,f,i>4?.8:.15,.1,'square',n+i*.12))})[k]?.()}
const BASS={main:[45,45,41,43],boss:[40,41,40,43],final:[45,48,41,44],title:[45,41,48,43]};
function bgm(){const A=SND.ac;if(!A||document.hidden){if(A)SND.next=A.currentTime+.1;return}const m=SND.mode,bpm={title:96,main:138,boss:150,final:166}[m]||120,sp=60/bpm/4;
  while(SND.next<A.currentTime+.25){const s=SND.step++,t=SND.next,r=BASS[m][(s>>4)%4],f=n=>440*Math.pow(2,(n-69)/12),i=s%16;SND.next+=sp;if(!SND.on)continue;
    if(m!=='title'){if(i%4===0){tone(130,38,.13,.26,'sine',t)}if(i%8===4)noise(1700,.11,.13,.6,t);if(i%2===0)noise(8200,.03,.045,1,t);if(i%2===0||i%8===3)tone(f(r-12+(i%8===6?12:0)),f(r-12+(i%8===6?12:0)),sp*1.7,.085,'sawtooth',t)}
    else if(i%8===0)tone(f(r-12),f(r-12),sp*8,.07,'triangle',t);
    const mi=(m==='title'||m==='main'?[0,7,12,15,14,12,7,3]:[0,12,15,12,18,15,12,6]),q=mi[(s*(m==='title'?1:3)>>(m==='title'?1:0))%8];if(m!=='title'?((s*7)%16<9):i%2===0)tone(f(r+12+q),f(r+12+q),sp*1.5,.026,'square',t)}}
