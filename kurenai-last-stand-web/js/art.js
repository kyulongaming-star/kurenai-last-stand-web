"use strict";
/* ドット絵。文字1つ=1ドット。輪郭と陰影は bake() が自動で足す */
const PAL={k:'#1a1423',w:'#f6efdc',s:'#f2c49b',S:'#c98a68',r:'#dc414b',R:'#8c2240',o:'#f58b3c',O:'#b4502c',y:'#ffd85e',Y:'#c9902e',
g:'#63bf5c',G:'#2f7a52',b:'#4f8cf0',B:'#2c4aa0',c:'#9be9ff',C:'#48a8cc',p:'#a86be0',P:'#5e3796',m:'#d3dae9',M:'#8893b0',n:'#96643f',N:'#573a30',
d:'#4a4466',D:'#2c2742',e:'#ece2c6',E:'#a99a82',t:'#747292',f:'#ff93b8',l:'#c7f27a',v:'#2a1840'};
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function hex(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
const mirror=a=>a.map(r=>r+[...r].reverse().join(''));
function bake(rows,o={}){
  const w=Math.max(...rows.map(r=>r.length)),h=rows.length,W=w+2,H=h+2,c=mk(W,H),x=c.getContext('2d'),im=x.createImageData(W,H),D=im.data;
  const at=(i,j)=>{const ch=(rows[j]||'')[i];return ch&&ch!=='.'?ch:null};
  const put=(i,j,r,g,b)=>{const k=(j*W+i)*4;D[k]=r;D[k+1]=g;D[k+2]=b;D[k+3]=255};
  for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){
    const ch=at(i,j);
    if(ch){let[r,g,b]=hex((o.pal&&o.pal[ch])||PAL[ch]||'#ff00ff');
      let f=1;if(!at(i,j-1))f=1.18;else if(!at(i,j+1))f=.78;else if(!at(i+1,j))f=.86;
      put(i+1,j+1,Math.min(255,r*f),Math.min(255,g*f),Math.min(255,b*f))}
    else if(at(i-1,j)||at(i+1,j)||at(i,j-1)||at(i,j+1))put(i+1,j+1,18,11,26);
  }
  x.putImageData(im,0,0);return c}
function tint(c,col){const r=mk(c.width,c.height),x=r.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,r.width,r.height);return r}
function flip(c){const r=mk(c.width,c.height),x=r.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);return r}
function sprite(frames,o){const f=frames.map(r=>bake(r,o));return{w:f[0].width,h:f[0].height,R:f,L:f.map(flip),HR:f.map(c=>tint(c,'#fff')),HL:f.map(c=>flip(tint(c,'#fff')))}}

const LEG={
 std:(a,b)=>[["....."+a+b+"."+a+b+".....","....."+b+b+"..."+b+b+"....","................"],["......"+a+b+a+b+"......",".....b.b.".replace(/b/g,b)+".......","................"]]};
const HEROART={
knight:[["......rrr.......",".....rrmmmm.....","....rmmwwmmm....","....mmwmmmmmm...","....mMmmkkkkk...","....mMmmkykyk...","....MMmmmmmmM...",".....MMmmmmM....","...RRmyyyymmm...","..RRrmbbbbmwmm..","..RrrMbyybMmmM..","..RrrmbbbbmssM..","..RRrdBBBBd....."],
 ["...R.dBd.dBd....",".....dM...dM....",".....MM...MMM..."],["...RRdBddBd.....","......dMdM......","......MMMM......"]],
witch:[[".......PP.......",".....PPpp.......","....PPppp.......","....PpppppP.....","..PyyyyyyyyyP...",".PPppppppppppp..","...ffsssssss....","...ffskssks.....","...fffsssss.....","...ffPpppPy.....","....PPpypPsyc...","....PPppppPnc...","....PPpPppP.n..."],
 ["....PPpPpppP....","...PPpppPppP....","......NN..NN...."],["....PPpPppP.....","....PpppPpP.....",".....NN.NN......"]],
ninja:[["................","...rr...........","..rr.DDDDDD.....","...rDdtddddD....","....rrrrrrrrr...","....Dsssssss....","....DskssksD....","....DdtddddD....",".rr..DdddddD....","r.rrrrrrrDdm....","....DdrrddDsm...","....DddddddsMm..","....DdyyddD..m.."],
 [".....ddD.ddD....","....DdD...dD....","....tt....ttt..."],[".....DdDdD......","......dDdD......","......tttt......"]],
pyro:[["......y.........",".....oyo........","....RooooR......","...RrrorrrR.....","...RrrrrrrrR....","...Rrkkkkkkr....","...RrkykkykR....","...RrrkkkkrR....","....RrrrrrR.....","...RryrrryrRo...","...RrryyyrsoyO..","...RrrrrrrR.o...","...RRrrrrrR....."],
 ["....RrrRrrrR....","...RrryRryrR....",".....NN..NN....."],["....RrrRrrR.....","....RryRryR.....",".....NN.NN......"]],
frost:[["......c.c.c.....",".....ccwwwcc....","....cwwwwwwwc...","...CcwwwwwwwC...","...CcwssssswC...","...CcsBssBscC...","...Cccsssssc....","..CCccbwwbC.....","..CcCbwwwwbc....","..CcCbwccwbsm...","..Cc.bwwwwb.c...","..C..bwwwwb.....",".....bbwwbb....."],
 ["....bbwwwwbb....","...bbwcwwcwbb...","......BB..BB...."],["....bbwwwbb.....","....bwcwcwbb....",".....BB.BB......"]],
storm:[["....yy...yy.....","....yyyyyyyy....","...yYywwyyyyy...","..yYyyyyyyyyyy..","...YysssssssY...","...YskssskssY...","....Yssssss.....","....gGGwwGG.....","...gGGGwwGGg....","..yyGGyyyyGGs...","....GGGyyGGsm...","....GGGGGGG.....","....GGgGGgG....."],
 [".....GGD.GGD....",".....wD...wD....",".....NN...NNN..."],["......GDGD......","......wDwD......","......NNNN......"]]};
const ENEMYART=[
 // 0 こうもり
 {f:[["pp............pp","PpP..P....P..PpP","PPpP.PP..PP.PpPP",".PPpPPppppPPpPP.","..PPPprpprpPPP..",".....pppppp.....","......wppw......","................"],["................",".....P....P.....",".....PP..PP.....","..PPPppppppPPP..",".PPpPprpprpPpPP.","PPpP.pppppp.PpPP","PpP...wppw...PpP","pp............pp"]]},
 // 1 骸骨
 {f:[["....eeeee.....","...eeeeeee....","...eekkekk....","...eekrekr....","...Eeeekee....","....Eekeke....",".....EE.......","...eeeeeee....","..e.ekeke.em..","..e.eeeee.em..","....ekeke..m..",".....EeE......","....ee.ee.....","....E...E.....","....ee..ee...."],["..............","....eeeee.....","...eeeeeee....","...eekkekk....","...eekrekr....","...Eeeekee....","....Eekeke....","...eeeeeee....","..e.ekeke.em..","..e.eeeee.em..","....ekeke..m..",".....EeE......",".....eeee.....",".....EeE......","....ee.ee....."]]},
 // 2 亡霊
 {f:[["....cccc....","..ccwwwwcc..",".ccwwwwwwcc.",".cwwkkwkkwc.",".cwwkkwkkwc.",".cwwwwwwwwc.","ccwwwkkwwwcc","cCwwwkkwwwCc",".CcwwwwwwcC.",".CccwwwwcC..","..CcCccCcC..","..C..CC..C.."],["............","....cccc....","..ccwwwwcc..",".ccwwwwwwcc.",".cwwkkwkkwc.",".cwwkkwkkwc.","ccwwwwwwwwcc","cCwwwkkwwwCc",".CcwwkkwwcC.",".CccwwwwccC.",".CcCccCcC...",".C..CC..C..."]]},
 // 3 小鬼
 {f:[["..y........y","..Yy..... yY".replace(' ','.'),"...rrrrrrr..","..rrrrrrrrr.","..rrykrrykr.","..RrrrrrrrR.","...RwkwkwR..","....RRRRR...","..rrrrrrrrr.",".r.RrorrR.r.",".y..RnnnR.y.","....rr.rr...","...RR...RR.."],["............","..y........y","..Yy.....yY.","...rrrrrrr..","..rrrrrrrrr.","..rrykrrykr.","..RrrrrrrrR.","...RwkwkwR..",".yrrrrrrrrry","...RrorrR...","....RnnnR...",".....rrr....","....RR.RR..."]]},
 // 4 魔犬
 {f:[["............d.d...","d...........ddd...",".d..........dtddd.",".dd.dddddddddtrdkk","..ddttttttttddddd.","...dtttttttttdww..","...dddddddddd.....","...dDD.....dDd....","..dD.D....D..D....",".dD..D....D...D..."],["............d.d...","............ddd...","dd..........dtddd.",".dd.dddddddddtrdkk","..ddttttttttddddd.","...dtttttttttdww..","...dddddddddd.....","....dDd...dDd.....",".....DD...DD......","......DD.DD......."]]},
 // 5 岩の巨人
 {f:[mirror(["........MMMM","......MMmmmm",".....MMmmMMM",".....MMMMMMM",".....MokkoMM".slice(0,12),"..MM.MMMMMMM",".MmmMMMttMMM",".MmMMMmmmMoo",".MMM.MmmMooy",".tMM.MMmMooy",".tMM.MMMMMoo","MMMt.tMMMMMM","MmMt.ttMMMMM","MMM...MMMM..","......MmMt..","......MMMt..",".....MMMMt.."]),mirror(["............","........MMMM","......MMmmmm",".....MMmmMMM",".....MMMMMMM",".....MokkoMM","..MM.MMMMMMM",".MmmMMMttMMM",".MmMMMmmmMoo",".MMMMMmmMooy",".tMM.MMmMooy","MMMM.MMMMMoo","MmMt.tMMMMMM","MMM..ttMMMMM",".....MMMMM..","......MMMt..",".....MMMMt.."])]}];
const BOSSART=[
 // 骸骨王
 mirror([
 "............y.......","......y.....yy.....y","......yy...yyy....yy","......yyy.yyyyy..yyy","......yyyyyyyyyyyyyw","......YYrrYYYYbbYYrr","......YYYYYYYYYYYYrr",".......eeeeeeeeeeeee","......Eeewweeeeeeeee",".....EEewweeeeeeeeee",".....Eeeekkkkkeeeeee",".....Eeekkkkkkkeeeee",".....Eeekkrrrkkeeeee",".....Eeekkrorkkeeeek",".....EEeekkkkkeeeekk","......EEeeekeeeeeekk",".......EEeeeeeeeeeee","........EEeekekekeke","........EEeekekekeke","....RRRR.EEeeeeeeeee","...RRrrrRRRyyyyyyyyy","..eeRrrrrrRRRkkkekkk",".eewe.RrrrrRkkeeeeee",".eeee.RRrrrrkkkkekkk","..ee...RrrrrkkeeeeeE","..eE...RRrrrRkkkekkk","..ee....RrrrRkkeeeee",".eeE....RrrrrRkkkekk",".eee...RRrrrrRkkkkkk","mee....RrrrrrrRkkkkk",".ee...RRrrRrrrRRkkkk","......RrrrRrrrrRRkkk",".....RRrrRRRrrrrRkkk",".....RRRRR.RRrrrRRkk","......RR....RRRR.RRR"]),
 // 炎竜
 mirror([
 "...O........................","...OO.......................","..OOOO........y.............","..OrOOO.......yy............",".OrroOOO......Yyy...........",".OrrooOOO......Yyy....RRRRRR",".OrrrooOOO.....RYyyRRRrrrrrr","OrrrRooooOO....RRYRRrrrrrrrr","OrrrRRoooooO...RRRrrrooorrrr","OrrrrRRoooooO..RRrryyykkrrrr","OrrrrrRRoooooO.RRrryykkkrrro","OrrrrrrRRooooooRRrrrrrrrrroo","OrrrrrrrRRoooooRRRrrrrrrrooo",".OrrrrrrrRRooooRRRRrrrrroooo",".OrrrrrrrrRRoooo.RRrrrrooooo",".OrrRrrrrrrRRooo.RRrrrkrrrrr","..OrRRrrrrrrRRoo.RRwrrrrrrrr","..Or.RRrrRrrrRRoo.RwkwkwkwRR","...O..RrrRRrrrRRo..RkkkkkkkR","......RRr.RRrrrRRRRRwkwkwkRR",".......Rr..RrrRRRrrrRRRRRRRR",".......RR...RRRrrrrrryyyyyyy","........R....RRrrrrryyYYYYYY",".............RRrrrrryyyyyyyy","............RRrrrrryyYYYYYYY","............RRrrRrryyyyyyyyy","...........RRrrRRrryYYYYYYYY","...........RRrrR.Rryyyyyyyyy","..........wRRrrR.RrryYYYYYYY","..........wwRRw..RRrryyyyyyy","............w...RRrrrRRRRRRR","...............wRRrrrR......","...............wwRwwRw......"]),
 null];
function eyeBoss(){ // 深淵の眼: 計算で描く
  const W=54,H=50,g=[];for(let j=0;j<H;j++){g.push(Array(W).fill('.'))}
  const cx=26.5,cy=21;
  for(let k=0;k<9;k++){const a=.35+k*.305;let x=cx+Math.cos(a)*15,y=cy+Math.sin(a)*13;for(let i=0;i<17;i++){const t=i/16,w=2.4*(1-t)+.5;x+=Math.cos(a)*(1-t*.6)*1.1+Math.sin(i*.7+k*2)*.8;y+=Math.sin(a)*.6+.75;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++)if(u*u+v*v<=w*w){const X=Math.round(x+u),Y=Math.round(y+v);if(g[Y]&&g[Y][X])g[Y][X]=u<0?'p':'P'}}}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const dx=i-cx,dy=j-cy,r=Math.hypot(dx,dy);
    if(r<19.5){g[j][i]=r>17?'P':(dx+dy<-14?'f':'p');if((i*7+j*13)%23===0&&r>13)g[j][i]='f'}
    const e=Math.hypot(dx/14,dy/11);if(e<1){g[j][i]=e>.9?'v':(dx*.4+dy<-7?'e':'w');if(e>.55&&e<.9&&(Math.abs(Math.sin(Math.atan2(dy,dx)*7))<.16))g[j][i]='r'}
    if(r<7.6)g[j][i]=r>6.6?'R':(r>4?'r':'o');if(Math.hypot(dx/2.1,dy/5.4)<1)g[j][i]='k';if(Math.hypot(dx+3,dy+3.5)<1.5)g[j][i]='w'}
  return g.map(r=>r.join(''))}
const DECOART={
 grave:["..mmmmm..",".mMMMMMt.",".mMtttMt.",".mMMtMMt.",".mMMtMMt.",".mMMMMMt.",".mMtMMMt.",".MMMMMMt.","GMMMMMMtG","gGGgGGGgG"],
 cross:["...mM...","...mM...",".mmmMMMt",".MMMMttt","...MM...","...MM...","...MM...","..MMMt..",".GMMMtG."],
 pillar:[".mmmmmmmm.",".MMMMMMMt.","..mMMMMt..","..mMtMMt..","..mMtMMt..","..mMtMMt..","..mMtMMt..","..mMtMMt..","..mMtMMt..","..mMtMMt..","..mMtMMt..",".mmMMMMMt.","mMMMMMMMMt","GMMMMMMttG"],
 brazier:["..........","YyyyyyyyyY",".YnnnnnnY.","..YYYYYY..","....YY....","....YY....","....YY....","...YYYY...","..YYYYYY.."],
 bush:["....GGG...","..GGgGGG..",".GgGGGgGG.","GGGgGGGGGG","GgGGGGgGGD","DGGGgGGGDD",".DDGGGDDD."]};
function tree(seed){const W=46,H=52,g=[];for(let j=0;j<H;j++)g.push(Array(W).fill('.'));let s=seed;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const br=(x,y,a,l,w)=>{for(let i=0;i<l;i++){x+=Math.cos(a);y+=Math.sin(a);a+=(R()-.5)*.24;const ww=w*(1-i/l*.6);for(let u=-Math.ceil(ww/2);u<=ww/2;u++){const X=Math.round(x+u),Y=Math.round(y);if(g[Y]&&X>=0&&X<W)g[Y][X]=u<0?'n':'N'}if(w>1.2&&i>l*.35&&R()<.17)br(x,y,a+(R()<.5?-1:1)*(.5+R()*.5),l*.6,w*.55)}};
  br(23,51,-1.57,30,7);br(23,30,-2.4,18,3);br(23,28,-.8,18,3);br(20,50,2.7,7,3);br(26,50,.4,7,3);return g.map(r=>r.join(''))}
/* アイコン 9x9 */
const ICONART={
 slash:["......www","....wwwcc","...wwcc..","..wwc....","..wwc....",".wwc.....",".wwc.....","wwc......","wc......."],
 bolt:["....p....","...ppp...","..ppwpp..",".ppwwwpp.","ppwwwwwpp",".ppwwwpp.","..ppwpp..","...ppp...","....p...."],
 orbit:["m......mm","mm....mm.",".mm..mm..","..mmmm...","...yy....","..mmmm...",".mm..mm..","mm....mm.","m......mm"],
 thunder:[".....yyy.","....yyy..","...yyy...","..yyyyyy.","....yyy..","...yyy...","..yyy....",".yy......",".y......."],
 fire:["....r....","...rr.r..","..rrorr..",".rroorrr.",".rooyorr.","rrooyyorr","rooyyyyor",".royyyor.","..rrrrr.."],
 ice:["....c....","..c.c.c..","...ccc...",".c.cwc.c.","cccwwwccc",".c.cwc.c.","...ccc...","..c.c.c..","....c...."],
 void:["...ppp...",".pppPPpp.",".pPPvvPp.","ppPvvvvPp","pPvvkvvPp","pPvvvvPpp",".pPvvPPp.",".ppPPppp.","...ppp..."],
 power:["......mmm",".....mwmm","....mwmm.","...mwmm..","Y.mwmm...","YYmmm....",".YYm.....","nnYYY....","nn..Y...."],
 haste:["..yyyyy..","...mmm...",".mmwwwmm.",".mwwkwwm.","mwwwkwwwm","mwwwkkwwm",".mwwwwwm.",".mmwwwmm.","...mmm..."],
 area:["ooo...ooo","oo.....oo","o.o...o.o","...ooo...","...oyo...","...ooo...","o.o...o.o","oo.....oo","ooo...ooo"],
 boots:["..nnn....","..nnn....","..nnn....","..nnn....",".wnnnn...","w.nnnnnn.","..nnnnnnn","..NNNNNNN","........."],
 heart:[".rr...rr.","rfwr.rrrr","rfrrrrrrr","rrrrrrrrr","rrrrrrrrR",".rrrrrrR.","..rrrrR..","...rrR...","....R...."],
 magnet:["rrr...bbb","rrr...bbb","rrr...bbb","rrr...bbb","rrr...bbb","rrrr.bbbb",".rrrbbbb.","..rrbbb..","...rb...."],
 regen:["....g....","...ggg...","...ggg...",".gggggggg","ggggwgggg",".gggggggg","...ggg...","...ggg...","....g...."],
 crown:["y...y...y","yy.yyy.yy","yyyyyyyyy","ycyyryycy","yyyyyyyyy","YYYYYYYYY","...cwc...","..cwc....",".cc......"],
 dragon:[".rr...rr.","rorr.rror","rooooooor","rooyyyoor","rooyyyoor",".rooyoor.","..rooor..","...ror...","....r...."],
 moons:["..eee....",".ee...cc.","ee...cc..","ee..cc...","ee..cc...","ee..cc...","ee...cc..",".ee...cc.","..eee...."],
 scythe:["..mmmmm..",".mwwwmmmm","mww...nmm","mw...nn.m","....nn...","...nn....","..nn.....",".nn......","nn......."],
 sand:["YYYYYYYYY",".mwwwwwm.","..myyym..","...mym...","....y....","...mym...","..mwyym..",".myyyyym.","YYYYYYYYY"],
 wing:["oo.......","yooo.....",".yyooo...","..yyyooo.",".ooyyyoor","..yyooorr","....yoorr",".....orr.","......r.."],
 cup:["YyyyyyyyY",".yrrrrry.",".yrrrrry.","..yrrry..","...yyy...","....y....","....y....","...yyy...","..YYYYY.."],
 meteor:["......y.o",".....yoo.","...oyyo..","..ooooy..",".oOOOOo..","oONOOOo..","oOOONOo..",".oOOOo...","..ooo...."],
 horn:["yy.......","yyyy.....",".yyyyyy..",".Yyyyyyyy","..Yyyyyyy","...YYyyyy",".....YYyy",".......Yy","........."],
 chain:[".cc......","c..c.....","c..cc....",".cc..c...","...c..c..","...cc..c.",".....cc..","....cwwc.",".....cc.."],
 veil:["...ppp...","..pPPPp..",".pPkkkPp.",".pkkkkkp.","pPkrkrkPp","pPkkkkkPp","pPPkkkPPp","pPpPPpPPp","p.p..p..p"],
 drain:["...rrr...","..rrrrr..",".rrwrrrr.",".rwrrrrr.",".rrrrrrr.","..rrrrr..","p..rrr..p",".pp.r.pp.","...ppp..."],
 skull:["..eeeee..",".eeeeeee.","eekkekkee","eekrekree","eeeekeeee",".eeeeeee.","..ekeke..","..ekeke..","........."]};
const ART={hero:{},enemy:[],boss:[],deco:{},icon:{}};
function buildArt(){
  for(const k in HEROART){const[a,l1,l2]=HEROART[k];ART.hero[k]=sprite([[...a,...l1],["................",...a,...l2.slice(0,2)]])}
  ENEMYART.forEach(e=>ART.enemy.push(sprite(e.f)));
  BOSSART[2]=eyeBoss();BOSSART.forEach(b=>ART.boss.push(sprite([b])));
  for(const k in DECOART)ART.deco[k]=bake(DECOART[k]);
  ART.deco.tree0=bake(tree(7));ART.deco.tree1=bake(tree(41));ART.deco.tree2=bake(tree(1234));
  for(const k in ICONART){ART.icon[k]=bake(ICONART[k])}
  // 地面 256x256 の繰り返し
  const N=256,c=mk(N,N),x=c.getContext('2d');let s=99;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const cols=['#33505a','#385862','#2f4a55','#3d5f63'];x.fillStyle=cols[0];x.fillRect(0,0,N,N);
  const P=(px,py,w,h,col)=>{x.fillStyle=col;for(const ox of[0,-N])for(const oy of[0,-N])x.fillRect(px+ox,py+oy,w,h)};
  for(let i=0;i<70;i++){const X=R()*N|0,Y=R()*N|0,r=8+R()*20,col=cols[1+(R()*3|0)];for(let j=-r;j<r;j+=2){const w=Math.sqrt(r*r-j*j)|0;P((X-w+(R()*4|0)+N)%N,(Y+(j*.6|0)+N)%N,w*2,2,col)}}
  for(let i=0;i<420;i++){const X=R()*N|0,Y=R()*N|0,a=R();P(X,Y,1,2,a<.5?'#4d7a72':'#27404b');if(a<.25){P((X+2)%N,Y,1,1,'#5a8c7c');P((X+1)%N,(Y+1)%N,1,2,'#4d7a72')}}
  for(let i=0;i<13;i++){let X=R()*N|0,Y=R()*N|0;for(let q=0;q<3;q++){const w=7+(R()*7|0),h=5+(R()*3|0);P(X,Y,w,h,'#28384a');P(X,Y,w-1,h-1,'#5c6f80');P(X,Y,w-1,1,'#7a8d9b');X=(X+w+1)%N;if(R()<.4)Y=(Y+h+1)%N}}
  for(let i=0;i<16;i++){const X=R()*N|0,Y=R()*N|0,col=R()<.5?'#d8606c':'#d9cfa4';P(X,Y,2,1,col);P((X+N-1)%N,(Y+1)%N,1,1,col);P(X,(Y+1)%N,1,2,'#4d7a72')}
  ART.ground=c}
