// Usage: node tests/crowded.js /absolute/path/to/index.html
// Crowded tables: up to 5 limpers, up to 4 callers behind an open, and $10 or $15 opens, with matching sizes and explanations.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
const r=await p.evaluate(()=>{ const D=__dp; const out={limp:new Set(),call:new Set(),open:new Set(),badSize:[],badPot:[],noExpl:[]}; const R5=x=>Math.round(x/5)*5;
  for(const h of ['CO','BTN','SB','BB']) for(let i=0;i<120;i++){ const sc=D.newSc('limp',h); if(!sc) continue; out.limp.add(sc.limpers.length);
    const o=D.options(sc); const good=o.sizes.filter(s=>s.good); if(good.length!==1) out.badSize.push('limp good sizes '+good.length);
    if(good[0]&&good[0].to!==15+5*sc.limpers.length+((h==='SB'||h==='BB')?5:0)) out.badSize.push('limp size '+good[0].to+' n='+sc.limpers.length+' '+h);
    const exp=D.explain(sc,{k:'F',size:null}); if(!exp||!exp.paras.length) out.noExpl.push('limp'); }
  for(const h of ['LJ','HJ','CO','BTN','SB','BB']) for(let i=0;i<150;i++){ const sc=D.newSc('squeeze',h); if(!sc) continue; out.call.add(sc.callers.length); out.open.add(sc.open);
    const n=sc.callers.length, ip=!(h==='SB'||h==='BB'); const o=D.options(sc); const good=o.sizes.filter(s=>s.good);
    if(good.length!==1||good[0].to!==R5(sc.open*(ip?3:4)+sc.open*n)) out.badSize.push('squeeze '+sc.open+' n='+n+' '+h+' got '+(good[0]&&good[0].to));
    const pot=Object.values(sc.contrib).reduce((a,x)=>a+x,0); if(pot!==sc.pot) out.badPot.push('pot');
    for(const k of ['F','G']){ const exp=D.explain(sc,{k,size:null}); if(!exp||!exp.paras.length) out.noExpl.push('squeeze'); } }
  return {limp:[...out.limp].sort(),call:[...out.call].sort(),open:[...out.open].sort(),badSize:out.badSize.slice(0,5),badPot:out.badPot.length,noExpl:out.noExpl.length}; });
const res=[];const ok=(c,m)=>res.push((c?'PASS ':'FAIL ')+m);
ok(r.limp.includes(4)&&r.limp.includes(5)&&Math.max(...r.limp)===5,'limper spots reach 4 and 5 limpers: '+JSON.stringify(r.limp));
ok(r.call.includes(3)&&r.call.includes(4)&&Math.max(...r.call)===4,'open + caller spots reach 3 and 4 callers: '+JSON.stringify(r.call));
ok(r.open.length===2&&r.open[0]===10&&r.open[1]===15,'opens are $10 or $15: '+JSON.stringify(r.open));
ok(r.badSize.length===0,'the correct size is the standard formula for the real open and field'+(r.badSize.length?': '+r.badSize.join(' | '):''));
ok(r.badPot===0,'the pot already in the middle matches the action');
ok(r.noExpl===0,'every crowded spot explains itself');
// the switch turns it off: back to the old mix
await p.click('#tab-play'); await p.click('summary'); await p.click('#opt-crowd'); await p.waitForTimeout(100);
const off=await p.evaluate(()=>{ const D=__dp,l=new Set(),c=new Set(),o=new Set(); for(let i=0;i<200;i++){ const a=D.newSc('limp','BB'); if(a) l.add(a.limpers.length); const s=D.newSc('squeeze','BB'); if(s){ c.add(s.callers.length); o.add(s.open);} } return {l:Math.max(...l),c:Math.max(...c),o:[...o]}; });
ok(off.l<=3&&off.c<=2&&off.o.length===1&&off.o[0]===15,'with Crowded tables off: at most 3 limpers, 2 callers and a $15 open: '+JSON.stringify(off));
console.log(res.join('\n'));console.log('ERRORS',errs.length?errs:'none');await b.close();process.exit(res.some(x=>x.startsWith('FAIL'))||errs.length?1:0);})();
