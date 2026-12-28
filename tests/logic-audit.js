// Usage: node tests/logic-audit.js /absolute/path/to/index.html
// The hand-reading rules, one real hand at a time, plus the mix of spots and answers that gets dealt.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
const res=[];const ok=(c,m)=>res.push((c?'PASS ':'FAIL ')+m);
// hand, board, expected made side, expected draw side
const HANDS=[
 // pair plus draw is both
 ['Ah Kc','As Qd Js','thick','le','top pair + gutshot'],
 ['Ah Kh','Ac 7h 2h','thick','he','top pair + nut flush draw'],
 ['Kh Qh','Kd Jh Th','thick','combo','top pair + flush draw + open-ender'],
 ['9c 8c','Jd 8h 7s','thin','le','second pair + gutshot'],
 ['Tc 9d','Qs Th 8c','thin','le','second pair + gutshot (jack)'],
 ['5h 4h','Kh Qh 4s','sdv','he','weak pair + flush draw'],
 ['Qs Qd','Jh Tc 4d','thick',null,'overpair, no draw'],
 // the board limits made hands
 ['Kh Qs','Kd Qd 5d','thick',null,'top two on a three-flush board'],
 ['As Ac','9h 6h 2h','thin',null,'overpair on a three-flush flop, no heart'],
 ['Ah Ac','9h 6h 2h','thick','he','overpair with the nut flush draw'],
 ['Qs Js','Td 9d 8d','thick',null,'straight when a flush is possible'],
 ['2h Ks','Ah 9h 6h 3h','thin',null,'deuce-high flush with four hearts out'],
 ['Ah Ks','Qh 9h 6h 3h','cpfs',null,'nut flush with four hearts out'],
 ['Kc Qs','Kd Qh Js Tc','thin',null,'top two with four to a straight out'],
 ['4s 3s','3c Tc 4d Th','thin',null,'two small pair, counterfeited by the board pair'],
 ['7s 7h','Td 2h 2c 2s','sdv',null,'full house any ten beats'],
 ['5s 5d','Kh Kd 9s 9c','air',null,'pocket pair that no longer plays'],
 // trips are a stack-off hand with any kicker
 ['Qd Td','2h Qc Qs','cpfs',null,'trips, ten kicker (the reported hand)'],['9h 8h','9s 9d Kc','cpfs',null,'trips, eight kicker'],['7h 6h','7s 7d Ac','cpfs',null,'trips, six kicker'],['Kh 9h','9s 9d 4c 2d','cpfs',null,'trips on the turn'],
 ['Qs Tc','Qd Qh 5d 2d','thick',null,'trips when a flush is possible'],
 // boards that take value away
 ['As Ad','Qd Qh 7c','thin',null,'aces when queens are paired'],['As Ad','7d 7h 3c','thick',null,'aces when sevens are paired'],
 ['As Tc','Ah Js Td','thick',null,'top two with a straight already there'],['8s 7c','8h 7d 5s','cpfs',null,'top two on 8-7-5'],
 ['Kd Jh','Ks Tc 9h','thick','le','top pair plus a gutshot keeps its value'],['As Kd','Kh Tc 9d','thick',null,'one straight possible is not enough to drop'],['Ad Tc','Ts 9h 8d','thin',null,'top pair on T-9-8'],['7h 7d','4s Ad Ac Ah','thin',null,'sevens full on A-A-A'],
 // kickers: count the ones that beat you
 ['Qh Jd','Qs 6h 2c','thick',null,'Q-J on a queen: only ace and king beat it'],['Jh Tc','Ts 6h 4c','thin',null,'J-T on a ten: three kickers beat it'],['Kh Td','Kc Qs 3d','thick',null,'K-T on K-Q-3: two kickers beat it'],
 ['7h 7d','6s 3c 2d','thin',null,'small overpair'],['9h 9d','6s 3c 2d','thick',null,'nines as an overpair'],['Ah 5h','7h 5c 7s 7c','thin',null,'small full house on trips'],
 // draws that are not worth the name
 ['3s Kd','As 9s 6s',null,'le','one low spade on three spades'],
 ['Ks Jd','As 9s 6s',null,'he','the king of spades on three spades is the nut flush draw'],
 ['Jh Td','9s 8s 2s',null,'le','open-ender when the flush is already possible'],
 ['Jh Th','9s 8d 2c',null,'he','clean open-ender'],
 ['Jh Th','9h 8h 2c',null,'combo','flush draw + open-ender'],
 // unchanged basics
 ['7h 7d','7s Kc 2d','cpfs',null,'set'],['Ac Kd','As Kh 4c','cpfs',null,'top two'],['Ah Qd','Qs 6h 2c','thick',null,'top pair top kicker'],
 ['Kh Td','Ks 6h 2c','thin',null,'top pair weak kicker'],['4h 4d','Ks Qh 7c','sdv',null,'small pocket pair'],['Ah 9d','Ks 7h 3c','sdv',null,'ace-high'],['8h 3d','Ks Jh 5c','air',null,'air']
];
const r=await p.evaluate(H=>{const o=__dp.oop,C=t=>t.split(' ').map(o.card);return H.map(([h,b])=>{const c=o.classify(C(h),C(b));return {cat:c.cat,made:c.made,draw:c.draw,why:c.why}});},HANDS);
HANDS.forEach(([h,b,m,d,n],i)=>{const g=r[i],made=m==='air'?null:m;ok(g.made===made&&g.draw===d&&(m!=='air'||g.cat==='air'),`${n} (${h} on ${b}): ${g.made||'-'} + ${g.draw||'-'}`);});
const q=await p.evaluate(()=>{const o=__dp.oop,C=t=>t.split(' ').map(o.card),cl=(h,b,x)=>o.classify(C(h),C(b),x);
 return {pairGutBig:o.stabDecision('big',true,cl('5h 4d','Kh 7s 4c')).act, wpg:o.stabDecision('big',false,cl('6h 4d','8h 7s 4c')).act,
  second_combo:o.stabDecision('big',true,cl('9h 8h','Jh 9c 7h')).act, topGut:o.stabDecision('big',true,cl('Ah Kc','As Qd Js')).act,
  overs:o.stabDecision('small',false,cl('Kd Qh','2h 4s 7c')).act, oversBig:o.stabDecision('big',false,cl('Kd Qh','2h 4s 7c')).act,
  aceHighTurn:o.turnFacing('small',cl('Ad 5d','3s 9s Ts Kd')).act, overpairOvercard:o.turnFacing('big',cl('Js Jh','8h 3d 6d Kc',{afterBigStabBarrel:true,flopCat:'thick'})).act,
  secondPairBarrel:o.turnFacing('big',cl('Th 9h','Kd 9d 4c 2s',{afterBigStabBarrel:true,flopCat:'thin'})).act,
  akq:o.wetness(C('As Kh 5d')).wet};});
ok(q.pairGutBig==='xf'&&q.wpg==='xc','a weak pair alone folds to a big stab, a weak pair plus a gutshot calls');
ok(q.second_combo==='xr','second pair plus a combo draw check-raises'); ok(q.topGut==='xc','top pair plus a gutshot still just calls a big stab');
ok(q.overs==='xc'&&q.oversBig==='xf','two overcards call a small stab and fold to a big one');
ok(q.aceHighTurn==='xf','ace-high folds to a second bet on the turn'); ok(q.overpairOvercard==='xc','an overpair that sees one overcard still calls'); ok(q.secondPairBarrel==='xf','second pair folds to big stab + barrel (the video hand)');
ok(q.akq===false,'A-K-5 rainbow is dry: an ace and king only allow gutshots');
// the video hands keep their taught answers
const v=await p.evaluate(()=>{const o=__dp.oop,x={};o.VIDEO.forEach(v=>{const s=o.videoSpot(v.id);x[v.id]=v.mode==='turn'?(s.turnLeadAct==='lead'?'lead':s.turnFacing.act):s.dec.act;});return x;});
const VID={v1:'check',v2:'check',v3:'check',v4:'check',v5:'bet',v6:'check',v7:'check',v8:'bet',v9:'check',s1:'xr',s2:'xr',s3:'xc',s4:'xc',s5:'xc',s6:'xf',s7:'xf',s8:'xr',s9:'xr',s10:'xr',s11:'xr',s12:'xc',t1:'xf',t2:'lead',t3:'xr',t4:'xr'};
const off=Object.keys(VID).filter(k=>v[k]!==VID[k]); ok(!off.length,'every video hand still gets the answer from the video'+(off.length?': '+off.map(k=>k+' '+v[k]).join(', '):''));
// postflop answers are balanced
const mix=await p.evaluate(()=>{const o={};for(const m of ['flop','stab','turn']){const c=o[m]={};let n=0;__dp.oopSet(m==='turn'?'stab':m,m==='turn','speed','random');for(let i=0;i<150;i++){const s=__dp.oopMake();if(!s)continue;n++;const a=m==='flop'?s.dec.act:m==='stab'?s.dec.act:s.turnLeadAct==='lead'?'lead':s.turnFacing.act;c[a]=(c[a]||0)+1;}c.n=n;}return o;});
for(const m in mix){const c=mix[m],k=Object.keys(c).filter(x=>x!=='n');ok(c.n>140&&k.length===(m==='flop'?2:m==='stab'?3:4)&&k.every(x=>c[x]/c.n>=0.12),`${m}: every answer is right often enough: ${JSON.stringify(c)}`);}
// preflop mix: more limpers and callers, few 4-bet spots, few no-brainers, not mostly folds
const pre=await p.evaluate(()=>{const t={},w={};let n=0,nb=0,multi=0;for(let i=0;i<4000;i++){const s=__dp.deal();if(!s)continue;n++;t[s.type]=(t[s.type]||0)+1;const a=__dp.wantOf(s).want;w[a]=(w[a]||0)+1;if(['AA','KK'].includes(s.hand))nb++;if((s.limpers||s.callers||[]).length>=2)multi++;
  const e=__dp.explain(s,{k:'F',size:null});if(/undefined|NaN/.test(e.paras.map(x=>x.html).join(' ')))throw new Error('bad text '+s.type+' '+s.hand);}return {n,t,w,nb,multi};});
const f=x=>(100*(x||0)/pre.n).toFixed(1)+'%';
ok((pre.t.limp+pre.t.squeeze)/pre.n>0.45,`limpers and callers are about half of all hands: ${f(pre.t.limp+pre.t.squeeze)}`); ok(pre.multi/pre.n>0.33,`two or more limpers or callers: ${f(pre.multi)}`);
ok(pre.t.vs4bet/pre.n<0.04,`facing a 4-bet is rare: ${f(pre.t.vs4bet)}`); ok(pre.nb/pre.n<0.02,`aces and kings are rare: ${f(pre.nb)}`);
ok(pre.w.F/pre.n<0.5&&pre.w.G/pre.n>0.2&&pre.w.R/pre.n>0.2,`answers are mixed: fold ${f(pre.w.F)}, call ${f(pre.w.G)}, raise ${f(pre.w.R)}`);
console.log(res.join('\n'));console.log('ERRORS',errs.length?errs:'none');await b.close();process.exit(res.some(x=>x.startsWith('FAIL'))||errs.length?1:0);})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
