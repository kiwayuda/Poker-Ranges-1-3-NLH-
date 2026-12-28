// Usage: node tests/full-hand.js /absolute/path/to/index.html
// The full postflop hand: your hand first, one thread from the raise to the turn, nothing given away early, and the money adds up.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
const res=[];const ok=(c,m)=>res.push((c?'PASS ':'FAIL ')+m);
await p.click('#tab-postflop');await p.waitForTimeout(200);
ok(await p.evaluate(()=>[...document.querySelectorAll('[data-oopmode]')].map(x=>x.dataset.oopmode).join())==='full,outs,odds','one full-hand mode, plus outs and odds');
const r=await p.evaluate(()=>{const bad={},line={},ans={},len=[];const no=(k,x)=>{(bad[k]=bad[k]||[]).push(x);};let n=0,slow=0;const o=__dp.oop;
 const click=v=>{const G=__dp.oopGet(),q=G.qs[G.idx];document.querySelectorAll('#oop-qs .oq.cur .btn')[q.opts.findIndex(x=>x.v===v)].click();};
 for(let i=0;i<260;i++){__dp.oopSet('full',false,'speed',i%4?'random':'video');const t0=performance.now();__dp.oopNew();slow=Math.max(slow,performance.now()-t0);const g=__dp.oopGet(),s=g.spot,Q=g.qs;if(!s){no('no spot',i);continue;}n++;
  const id=s.id||s.line;if(i%4)line[s.line]=(line[s.line]||0)+1;len.push(Q.length);
  if(Q[0].key!=='hcat')no('hand first',id);
  const first=Q.findIndex(q=>q.stage[0]==='t');if(first>=0&&Q[first].key!=='tcat')no('hand first on the turn',id);
  const order=Q.map(q=>['f1','f2','t1','t2'].indexOf(q.stage));if(order.some((x,j)=>j&&x<order[j-1]))no('stages in order',id);
  Q.forEach(q=>{if(q.opts.filter(x=>x.v===q.ans).length!==1||new Set(q.opts.map(x=>x.t)).size!==q.opts.length||!q.why||/undefined|NaN/.test(q.why+q.q+(q.pre||'')))no('question '+q.key,id);if(q.key==='tpot'&&q.opts.length!==4)no('pot choices',id);});
  const by=Object.fromEntries(Q.map(q=>[q.key,q]));
  if(s.turnBoard){const f=s.line==='turn'?s.stabAmt:s.flopIn;if(s.pot2!==s.pot+2*f||by.tpot.ans!==s.pot2)no('pot adds up',id);if(new Set([...s.hole,...s.turnBoard]).size!==6)no('duplicate card',id);}
  if(!s.video){if(s.line==='bet'&&by.act.ans!=='bet')no('bet line',id);if(s.line!=='bet'&&by.act.ans!=='check')no('check line',id);if(s.line==='turn'&&by.sact.ans!=='xc')no('turn only after a call',id);if(s.line==='stab'&&by.sact.ans==='xc')no('a call must go to the turn',id);}
  // every amount that goes into the turn pot is on screen before you are asked for it
  const lab=(q,v)=>(q&&q.opts.find(x=>x.v===v)||{}).t||'';
  if(by.act&&!/^Bet \$\d+$/.test(lab(by.act,'bet')))no('flop bet has no size',id); if(by.lead&&!/^Bet \$\d+$/.test(lab(by.lead,'lead')))no('turn bet has no size',id);
  if(s.line==='bet'&&lab(by.act,'bet')!=='Bet $'+s.flopIn)no('button size is not the bet that goes in',id); if(by.sact&&lab(by.sact,'xc')!=='Call $'+s.stabAmt)no('call has no size',id);
  // play it and look at the screen at every step
  let k=0;while(!__dp.oopGet().done&&k++<16){const G=__dp.oopGet(),q=G.qs[G.idx],T=q.stage[0]==='t',log=document.getElementById('oop-log').textContent,cards=document.querySelectorAll('#oop-board .card').length,pot=document.querySelector('.mpot').textContent,all=document.getElementById('oop-card').textContent;
   if(cards!==(T?4:3))no('turn card shown early',id);if(q.stage==='f1'&&/bets \$/.test(log))no('his bet shown early',id);
   if(T&&/Pre/.test(log))no('earlier streets still on screen',id);if(q.hidePot&&/\d/.test(pot))no('pot given away',id);if(!q.hidePot&&!/\d/.test(pot))no('pot missing',id);
   if(q.key==='fsize'&&(new RegExp('\\$'+s.stabAmt+'\\b').test(log+pot)||/Small or big bet/.test(all)))no('flop bet given away',id);
   const w=i%5===0?q.opts.find(x=>x.v!==q.ans).v:q.ans;if(q.final)ans[q.key+':'+q.ans]=(ans[q.key+':'+q.ans]||0)+1;click(w);if(q.final&&w!==q.ans&&!__dp.oopGet().done&&!/The play was/.test(document.getElementById('oop-qs').textContent))no('wrong move not corrected on screen',id);}
  const txt=document.getElementById('oop-card').textContent;if(!__dp.oopGet().done)no('finishes',id);if(/undefined|NaN/.test(txt))no('text',id);if(!/Pre.*Flop/.test((document.querySelector('.recap')||{}).textContent||''))no('recap at the end',id);
 }
 return {n,line,ans,avg:(len.reduce((a,c)=>a+c,0)/len.length).toFixed(1),max:Math.max(...len),slow:Math.round(slow),bad};});
console.log(JSON.stringify(r));
ok(r.n===260&&!Object.keys(r.bad).length,'260 hands: hand first, streets in order, nothing shown early, money adds up'); 
ok(['stab','turn','bet','back'].every(k=>r.line[k]/195>.08),'every line gets played: '+JSON.stringify(r.line)); ok(r.max<=13,'at most 13 questions (average '+r.avg+')'); ok(r.slow<900,'deals quickly: '+r.slow+'ms');
const sh=(k,a)=>r.ans[k+':'+a]||0; for(const [k,as] of [['act',['bet','check']],['sact',['xr','xc','xf']],['lead',['lead','check']],['tact',['xr','xc','xf']]]){const t=as.reduce((x,a)=>x+sh(k,a),0);ok(as.every(a=>sh(k,a)/t>.12),`${k}: every answer is right often enough ${as.map(a=>a+' '+sh(k,a)).join(', ')}`);}
// every question fits one phone screen
const fit=await p.evaluate(()=>{let worst=0;__dp.oopSet('full',false,'speed','random');for(let i=0;i<40;i++){__dp.oopNew();window.scrollTo(0,0);let k=0;while(!__dp.oopGet().done&&k++<16){const bs=[...document.querySelectorAll('#oop-qs .oq.cur .btn')];worst=Math.max(worst,bs[bs.length-1].getBoundingClientRect().bottom+scrollY);const G=__dp.oopGet(),q=G.qs[G.idx];bs[q.opts.findIndex(x=>x.v===q.ans)].click();}}return Math.round(worst);});
ok(fit<=844,'buttons always fit a phone screen (lowest '+fit+'px of 844)');
await p.click('#tab-stats');ok(/full hand/i.test(await p.textContent('#t-oop'))&&/Turn: pot size/.test(await p.textContent('#t-oop')),'stats track the full hand');
console.log(res.join('\n'));console.log('ERRORS',errs.length?errs:'none');await b.close();process.exit(res.some(x=>x.startsWith('FAIL'))||errs.length?1:0);})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
