"use strict";
/* ログインなしの通信。PeerJSの無料の案内役で相手を見つけ、あとは参加者のブラウザ同士が直接つながる(全員が全員と)。
   部屋には「受付」が1人いて、新しく来た人に今いる人の一覧を渡す。受付が抜けたら残った人が代わる。 */
const P2P={PRE:'kurenai-last-stand-v1-',KEYS:['v','n','c','t0','L','G','P','B','U','H'],MAX:12};
P2P.api={join:name=>P2P.join(name)};
P2P.join=function(name){
  const OPT=Object.assign({debug:0},window.__PEER||{}),DOOR=P2P.PRE+name,wait=ms=>new Promise(r=>setTimeout(r,ms));
  const rid='k'+Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>b.toString(16).padStart(2,'0')).join('');
  const L=new Map;              // id -> {c,at,seq:{},pr:{}}
  let mine={},ver={},n=0,dirty=new Set,left=false,main=null,door=null,keeper=null,claiming=false,joined=false;const recent=new Map;
  const mkPeer=id=>new Promise((ok,ng)=>{const p=new Peer(id,OPT);let done=0;const t=setTimeout(()=>{if(!done){done=1;p.destroy();ng({type:'timeout'})}},12000);
    p.on('open',()=>{if(!done){done=1;clearTimeout(t);ok(p)}});p.on('error',e=>{if(!done){done=1;clearTimeout(t);p.destroy();ng(e)}});p.on('disconnected',()=>{if(!left&&!p.destroyed)setTimeout(()=>{try{!left&&p.disconnected&&!p.destroyed&&p.reconnect()}catch(e){}},2500)})});
  const send=(c,o)=>{try{c.open&&c.send(JSON.stringify(o))}catch(e){}};
  const full=()=>{const o={};for(const k in mine)o[k]=mine[k];return{s:n,o,k:keeper}};
  function drop(id){const l=L.get(id);if(!l)return;L.delete(id);try{l.c.close()}catch(e){}if(id===keeper&&!left){keeper=null;reclaim()}}
  function hook(c){const id=c.peer;
    c.on('open',()=>{const old=L.get(id);if(old&&old.c!==c){try{old.c.close()}catch(e){}}L.set(id,{c,at:Date.now(),seq:old?old.seq:{},pr:old?old.pr:{}});send(c,full())});
    c.on('data',s=>{const l=L.get(id);if(!l||l.c!==c||typeof s!=='string'||s.length>12000)return;l.at=Date.now();let m;try{m=JSON.parse(s)}catch(e){return}if(!m||typeof m!=='object')return;
      if(m.bye){drop(id);return}if(m.k===id&&!door)keeper=id;if(Array.isArray(m.p))gossip(m.p);
      if(m.o&&typeof m.o==='object'&&typeof m.s==='number'){let ch=0;const pr={...l.pr};for(const k of P2P.KEYS)if(k in m.o&&!(l.seq[k]>=m.s)){l.seq[k]=m.s;ch=1;if(m.o[k]===null)delete pr[k];else pr[k]=m.o[k]}if(ch)l.pr=pr}});
    const end=()=>{const l=L.get(id);if(l&&l.c===c)drop(id)};c.on('close',end);c.on('error',end)}
  // 知らない参加者の話が出たら自分からもつなぎに行く(一部だけつながらない状態を直す)
  const RID=/^k[0-9a-f]{18}$/,tried=new Map;function gossip(l){const now=Date.now();for(const id of l.slice(0,P2P.MAX))if(typeof id==='string'&&RID.test(id)&&id!==rid&&!L.has(id)&&now-(tried.get(id)||0)>20000&&L.size<P2P.MAX){tried.set(id,now);if(main&&!left)dial(id)}}
  const dial=id=>new Promise(r=>{if(id===rid||L.has(id))return r(true);const c=main.connect(id,{reliable:false,serialization:'raw'});if(!c)return r(false);hook(c);c.on('open',()=>r(true));setTimeout(()=>r(!!c.open),9000)});
  async function claim(){ // 受付になる。先客がいれば false
    if(door||claiming)return !!door;claiming=true;
    try{const d=await mkPeer(DOOR);if(left){d.destroy();return true}door=d;keeper=rid;for(const l of L.values())send(l.c,{k:rid});
      d.on('connection',c=>c.on('open',()=>{const now=Date.now();for(const[k,t]of recent)if(now-t>20000)recent.delete(k);const ids=new Set([rid,...L.keys(),...recent.keys()]);ids.delete(c.peer);const over=ids.size>=P2P.MAX;send(c,over?{full:1}:{list:[...ids]});if(!over)recent.set(c.peer,now);setTimeout(()=>c.close(),3000)}));
      return true}
    catch(e){if(e&&e.type==='unavailable-id')return false;throw e}finally{claiming=false}}
  let rc=false;async function reclaim(){if(rc||door)return;rc=true;try{for(let i=0;i<40&&!left&&!door&&!L.has(keeper);i++){const ids=[rid,...L.keys()].sort();await wait(700+ids.indexOf(rid)*3000);if(left||L.has(keeper))return;
      try{if(await claim())return;const a=await ask();if(a&&Array.isArray(a.list))await Promise.all(a.list.filter(x=>typeof x==='string'&&RID.test(x)).slice(0,P2P.MAX).map(dial))}catch(e){}
      await wait(2500)}}finally{rc=false}}
  const ask=()=>new Promise(r=>{const c=main.connect(DOOR,{reliable:true,serialization:'raw'});let t=setTimeout(()=>{main.off('error',er);r(null)},9000);const fin=v=>{clearTimeout(t);main.off('error',er);r(v)};
    const er=e=>{if(e.type==='peer-unavailable')fin(null)};main.on('error',er);if(!c)return fin(null);c.on('data',s=>{try{fin(JSON.parse(s))}catch(e){fin(null)}try{c.close()}catch(e){}})});
  const room={name,
    peers:()=>[{peer:rid,sameTab:true,isMe:true,kind:'viewer',presence:mine},...[...L].map(([id,l])=>({peer:id,sameTab:false,isMe:false,kind:'viewer',presence:l.pr}))],
    async presence(o){const m={...mine};for(const k in o){if(o[k]===null)delete m[k];else m[k]=o[k];dirty.add(k)}mine=m},
    async leave(){if(left)return;left=true;clearInterval(iv);clearInterval(hb);removeEventListener('pagehide',bye);bye();await wait(200);for(const l of L.values())try{l.c.close()}catch(e){}L.clear();door&&door.destroy();main&&main.destroy()}};
  const bye=()=>{for(const l of L.values())send(l.c,{bye:1})};
  const iv=setInterval(()=>{if(!dirty.size)return;const o={};for(const k of dirty)o[k]=k in mine?mine[k]:null;dirty=new Set;n++;const s=JSON.stringify({s:n,o});for(const l of L.values()){const d=l.c.dataChannel;if(d&&d.bufferedAmount>60000){l.lag=1;continue}try{if(l.lag){l.lag=0;send(l.c,full())}else l.c.open&&l.c.send(s)}catch(e){}}},33);
  const hb=setInterval(()=>{const now=Date.now();for(const[id,l]of[...L]){if(now-l.at>10000)drop(id);else send(l.c,{...full(),p:[...L.keys()]})}if(!door&&!L.has(keeper)&&main&&joined)reclaim()},3000);
  addEventListener('pagehide',bye);
  return(async()=>{try{const room=await enter();joined=true;return room}
  catch(e){await room.leave();throw e&&e.code?e:{code:'server',why:e&&e.type}}})();
  async function enter(){
    main=await mkPeer(rid);main.on('connection',c=>{if(left||L.size>=P2P.MAX+2){c.close();return}hook(c)});main.on('error',()=>{});
    let bad=0;
    for(let i=0;i<8;i++){if(await claim())return room;
      const a=await ask();if(a&&a.full)throw{code:'full'};
      if(a&&Array.isArray(a.list)){const ids=a.list.filter(x=>typeof x==='string'&&RID.test(x)).slice(0,P2P.MAX),r=await Promise.all(ids.map(dial));if(!ids.length||r.some(Boolean)){if(!keeper&&ids[0])keeper=ids[0];return room}if(++bad>1)throw{code:'blocked'}}
      await wait(2500)}
    throw{code:'blocked'}}};
