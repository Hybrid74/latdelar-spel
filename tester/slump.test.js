/* Slumptest för ovning.html: trycker på knappar som faktiskt visas och kontrollerar träningsreglerna efter varje tryck.
   Kör: node --test tester/slump.test.js   Fler varv: FRON=200 TRYCK=400 node --test tester/slump.test.js */
const test = require('node:test'), assert = require('node:assert/strict');
const { ladda } = require('./ladda.js');
const FRON = +process.env.FRON || 12, TRYCK = +process.env.TRYCK || 200, FORSTA = +process.env.FORSTA || 1;
const utan = new Set(['export', 'dela', 'importera', 'angra', 'lankny', 'lankbort', 'profil']); // kräver filer, länkar eller startlänk

const knappar = h => [...h.matchAll(/<button class="[^"]*" data-a="(\w+)"([^>]*)>/g)]
  .filter(m => !/\sdisabled/.test(m[2]) && !utan.has(m[1]))
  .map(m => ({ a: m[1], d: Object.fromEntries([...m[2].matchAll(/data-(\w+)="([^"]*)"/g)].map(x => [x[1], x[2]])) }));
const fasta = [...['bpmned', 'bpmupp', 'tapp', 'mstart'].map(a => ({ a, d: {} })), ...['idag', 'pass', 'moment', 'teori', 'mer'].map(v => ({ a: 'vy', d: { v } }))];

/* Utgångsläge: en blandning av moment som väntar på omtest, är säkrade eller är nya */
const utgang = fro => `MOMENT.forEach((m,i)=>{const v=(i*7+${fro})%4,b=m.bpm||null,l={mid:m.id,fid:null,typ:'omtest',utfall:'ok',bpm:b,ny:b,kval:{},not:'',stopp:[],nast:'',variant:'normal',nasta:'2027-01-05',status:'sakrad',d:'2027-01-01'};if(v===1)Object.assign(P(m.id),{status:'vantar',redo:true,bpm:b,test:b,nasta:'2027-01-10'});if(v===2)Object.assign(P(m.id),{status:'sakrad',klar:true,steg:1,bpm:b,test:b,nasta:'2027-01-05',logg:[l]});if(v===3)Object.assign(P(m.id),{status:'vantar',bpm:b&&Math.round(b*.8),test:b&&Math.round(b*.75),nasta:'2027-01-10'})})`;

/* Reglerna. Returnerar en lista med regelbrott. */
const REGLER = `(()=>{const f=[],i=A()&&nuIt(A());
   if(i&&i.bpm&&i.bpm!==S.metro.bpm)f.push('metronom '+S.metro.bpm+' övning '+i.bpm);
   if(i&&i.typ==='omtest'&&i.bpm&&!i.plan)f.push('omtest utan testtempo');
   for(const id in S.mom){const p=S.mom[id],l=p.logg.filter(q=>q.typ==='omtest').at(-1);if(p.status==='sakrad'){if(!l||l.utfall!=='ok')f.push('säkrad utan godkänt omtest '+id);else if(M(id).bpm&&l.bpm<M(id).bpm)f.push('säkrad under måltempo '+id+' '+l.bpm);if(l&&Object.values(l.kval).includes(1)||l&&l.stopp.length)f.push('säkrad med brist '+id)}
     for(const q of p.logg)if(q.typ==='omtest'&&q.status==='sakrad'&&M(id).bpm&&q.bpm<M(id).bpm)f.push('logg säkrad under mål '+id)}
   if(A())A().block.forEach((b,k)=>b.forEach((y,j)=>{if(y.mid&&!y.sparad&&bort(y.mid)&&(k*2>A().fas||k*2===A().fas&&j>=A().ix))f.push('behärskad i passet '+y.mid)}));
   else{const p=planera(dag());p.block.forEach(b=>{if(b.reduce((s,y)=>s+y.min,0)!==25)f.push('minuter');b.forEach(y=>{if(y.mid&&bort(y.mid))f.push('behärskad i planen '+y.mid)});const m=b.map(y=>y.mid||y.fid||'egen');if(new Set(m).size!==m.length)f.push('dubblett '+m)})}
   const t=JSON.stringify(S);let v;try{v=JSON.stringify(tvatta(JSON.parse(t)))}catch(e){f.push('tvätt: '+e.message)}
   const n=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([p],[q])=>p<q?-1:1)):v);
   if(v){const p=JSON.parse(t),q=JSON.parse(v);if(p.aktivt)p.aktivt.sett=q.aktivt&&(q.aktivt.sett=0);for(const k in p)if(n(p[k])!==n(q[k]))f.push('tappas vid omladdning: '+k+' '+n(p[k]).slice(0,200)+' / '+n(q[k]).slice(0,200))}
   return f})()`;

for (let fro = FORSTA; fro < FORSTA + FRON; fro++) test(`slumpade tryck, frö ${fro}`, () => {
  let x = fro * 7919; const r = () => (x = x * 16807 % 2147483647) / 2147483647, en = l => l[Math.floor(r() * l.length)];
  const a = ladda(process.env.OVNING ? { fil: process.env.OVNING } : {}), logg = [];
  if (r() < .5) a.kor(`MOMENT.forEach((m,i)=>{if((i*${fro})%5<${Math.floor(r() * 5)})P(m.id).behar=true})`);
  if (r() < .8) a.kor(utgang(fro));
  for (let n = 0; n < TRYCK; n++) {
    const dia = a.dialog(), omtest = a.kor(`!!A()&&!!nuIt(A())&&nuIt(A()).typ==='omtest'`);
    let k = knappar(dia || a.vy()); if (!k.length || !dia && r() < (omtest ? .45 : .3)) k = fasta;
    const drag = k.filter(q => ['sparait', 'nastafas', 'klar', 'starta', 'forbered', 'gapass'].includes(q.a)), bed = k.filter(q => q.a === 'ut');
    const q = r() < .3 && drag.length ? en(drag) : r() < .2 && bed.length ? en(bed) : en(k);
    if ((q.a === 'kasta' || q.a === 'niva' && q.d.v === '4') && r() < .8) continue;
    a.klocka.ms += Math.floor(r() * 40000); if (r() < .02 && !a.kor('!!A()')) a.dagar(1 + Math.floor(r() * 9));
    logg.push(q.a + JSON.stringify(q.d)); a.tryck(q.a, q.d);
    const fel = a.kor(REGLER); assert.equal(fel.length, 0, [...fel].join('; ') + '\nsenaste tryck: ' + logg.slice(-10).join(' > '));
  }
});
