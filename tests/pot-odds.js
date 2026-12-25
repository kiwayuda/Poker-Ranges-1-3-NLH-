// Usage: node tests/pot-odds.js /absolute/path/to/index.html
// Pot odds drill: every number is recomputed here from the bet, the pot and the cards, and the answers are balanced.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
const res=[];const ok=(c,m)=>res.push((c?'PASS ':'FAIL ')+m);
await p.click('#tab-postflop');await p.click('#oopm-odds');await p.waitForTimeout(200);
const r=await p.evaluate(()=>{const o=__dp.oop,bad=[],kinds={},ans={};let n=0,later=0,slow=0;
 for(let i=0;i<220;i++){const t0=performance.now();__dp.oopNew();slow=Math.max(slow,performance.now()-t0);const g=__dp.oopGet(),s=g.spot,q=Object.fromEntries(g.qs.map(x=>[x.key,x]));if(!s){bad.push('no spot');continue;}n++;kinds[s.kind]=(kinds[s.kind]||0)+1;
  const need=s.bet/(s.pot+2*s.bet);if(q.poNeed.ans!==Math.round(need*100))bad.push('need');
  let have;if(s.kind==='river')have=s.bluffs/(s.bluffs+s.value);else{const O=o.outsOf(s.hole,s.board).total;have=s.kind==='turn'?O/46:1-((47-O)/47)*((46-O)/46);
   const v=s.his.cards,used=[...s.hole,...s.board,...v];if(new Set(used).size!==used.length)bad.push('duplicate card');if(o.evalHand(v.concat(s.board))<=o.evalHand(s.hole.concat(s.board)))bad.push('he is not ahead');
   if(s.kind==='turn'){let w=0,m=0;for(let c=0;c<52;c++){if(used.includes(c))continue;m++;const a=o.evalHand([...s.hole,...s.board,c]),h=o.evalHand([...v,...s.board,c]);w+=a>h?1:a===h?.5:0;}if(Math.abs(w/m-have)>.03)bad.push('his hand does not match the outs');if((w/m>need)!==(have>need))bad.push('exact equity disagrees with the answer');}}
  if(q.poHave.ans!==Math.round(have*100))bad.push('have');if(q.poCall.ans!==(have>need?'xc':'xf'))bad.push('decision');ans[q.poCall.ans]=(ans[q.poCall.ans]||0)+1;
  if(q.poLater){later++;const x=s.bet*(1-have)/have-(s.pot+s.bet);if(Math.abs(q.poLater.ans-x)>2.6)bad.push('implied '+q.poLater.ans+' vs '+x);}
  g.qs.forEach(x=>{if(x.opts.filter(y=>y.v===x.ans).length!==1||new Set(x.opts.map(y=>y.v)).size!==x.opts.length||(x.opts.length<4&&x.key!=='poCall'))bad.push('options '+x.key+' '+x.opts.map(y=>y.t));});
  if(s.board.length!==({flop:3,turn:4,river:5})[s.kind]||s.bet%5||s.pot%5)bad.push('spot');}
 return {n,kinds,ans,later,slow:Math.round(slow),bad:[...new Set(bad)]};});
ok(r.n===220&&!r.bad.length,'price, equity, decision, implied odds and choices all check out: '+JSON.stringify(r));
ok(r.kinds.turn>60&&r.kinds.flop>25&&r.kinds.river>25,'three kinds of spot are dealt'); ok(Math.min(r.ans.xc,r.ans.xf)/r.n>.35,'calls and folds are balanced'); ok(r.slow<700,'deals quickly');
// play it through with the right answers
for(let i=0;i<5&&!(await p.evaluate(()=>__dp.oopGet().done));i++){const j=await p.evaluate(()=>{const g=__dp.oopGet(),q=g.qs[g.idx];return q.opts.findIndex(o=>o.v===q.ans)+1});await p.keyboard.press(String(j));await p.waitForTimeout(120);}
const t=await p.textContent('#oop-qs');ok(/Correct/.test(t)&&/The price:/.test(t)&&/So:/.test(t)&&!/undefined|NaN/.test(t),'the answer explains price, equity and result');
await p.click('#tab-stats');ok(/pot odds/i.test(await p.textContent('#t-oop'))&&/Equity needed/.test(await p.textContent('#t-oopt')),'stats track the drill');
// nothing covers a card, on either table, at three widths
for(const w of [360,390,1280]){await p.setViewportSize({width:w,height:844});
 const c=await p.evaluate(async()=>{const box=x=>x.getBoundingClientRect(),hit=(a,c)=>Math.min(a.right,c.right)-Math.max(a.left,c.left)>1&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1,o={};
  const scan=(root,cards,things,tag)=>{for(const T of things)for(const x of root.querySelectorAll(T))for(const y of root.querySelectorAll(cards))if(hit(box(x),box(y)))o[tag+T]=(o[tag+T]||0)+1;};
  document.getElementById('tab-play').click();const f=document.getElementById('felt');let n=0;
  for(let i=0;i<150;i++){__dp.dealUI();n++;scan(f,'.card',['.dealer','.chips','.seat','.pot'],'preflop ');scan(f,'.chips',['.dealer','.seat .pod','.seat .tag','.pot'],'preflop chips/');}
  document.getElementById('tab-postflop').click();for(const m of ['full','outs','odds']){document.getElementById('oopm-'+m).click();for(let i=0;i<40;i++){__dp.oopNew();n++;if(m==='full'&&i%2){for(let g=0;g<16&&!__dp.oopGet().done;g++){const G=__dp.oopGet(),q=G.qs[G.idx];document.querySelectorAll('#oop-qs .oq.cur .btn')[q.opts.findIndex(o=>o.v===q.ans)].click();if(q.stage[0]==='t'&&g%3===0)break;}}const t=document.querySelector('.mtable');scan(t,'.card',['.mdealer','.mchip','.ms','.mpot'],m+' ');scan(t,'.mchip',['.ms','.mpot','.mdealer'],m+' bet/');}}
  return {n,o,wide:document.documentElement.scrollWidth-innerWidth};});
 ok(!Object.keys(c.o).length,`${w}px: no button, chip, seat or pot covers a card or a bet in ${c.n} deals ${JSON.stringify(c.o)}`);ok(c.wide<=0,`${w}px: no sideways scroll`);}
console.log(res.join('\n'));console.log('ERRORS',errs.length?errs:'none');await b.close();process.exit(res.some(x=>x.startsWith('FAIL'))||errs.length?1:0);})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
