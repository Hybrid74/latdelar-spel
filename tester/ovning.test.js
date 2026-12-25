/* Regressionstester för ovning.html. Kör: node --test tester/ovning.test.js
   Alla tester: node --test tester/ovning.test.js tester/slump.test.js
   Annan version av appen: OVNING=/sökväg/till/ovning.html node --test tester/ovning.test.js */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { ladda: ladda0 } = require('./ladda.js');
const ladda = (o = {}) => ladda0({ ...(process.env.OVNING ? { fil: process.env.OVNING } : {}), ...o });
const lika = (a, b, m) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);

/* Startar ett pass där g4 (måltempo 90) väntar på sitt omtest */
function omtest(p = {}) {
  const a = ladda();
  a.kor(`Object.assign(P('g4'),{status:'vantar',redo:true,bpm:90,test:90,nasta:'2027-01-10'},${JSON.stringify(p)});startaPass()`);
  const i = a.nu();
  assert.equal(i.typ, 'omtest'); assert.equal(i.mid, 'g4');
  return a;
}
const ned = (a, n) => { for (let i = 0; i < n; i++) a.tryck('bpmned'); };
const upp = (a, n) => { for (let i = 0; i < n; i++) a.tryck('bpmupp'); };
const tap = (a, bpm) => { a.klocka.ms += 5000; for (let i = 0; i < 6; i++) { a.tryck('tapp'); a.klocka.ms += 60000 / bpm; } };
const halls = a => { a.tryck('ut', { v: 'ok' }); a.tryck('sparait'); return a.sparat().mom.g4; };

/* ---------- 1. Registrerat tempo vid omtest ---------- */
test('omtest i måltempo säkrar momentet', () => {
  const m = halls(omtest());
  assert.equal(m.status, 'sakrad'); assert.equal(m.logg.at(-1).bpm, 90); assert.equal(m.nasta, '2027-01-18');
});
test('sänkt med minus: 80 loggas, momentet säkras inte och omtestet i 90 väntar', () => {
  const a = omtest(); ned(a, 10); const m = halls(a), l = m.logg.at(-1);
  assert.equal(l.bpm, 80); assert.equal(l.utfall, 'under');
  assert.equal(m.status, 'vantar'); assert.equal(m.klar, false); assert.equal(m.test, 90); assert.equal(m.nasta, '2027-01-12');
});
test('sänkt med Tap registreras som det tappade tempot', () => {
  const a = omtest(); tap(a, 80); const m = halls(a);
  assert.equal(m.logg.at(-1).bpm, 80); assert.notEqual(m.status, 'sakrad');
});
test('ett enda BPM under måltempo räcker inte', () => {
  const a = omtest(); ned(a, 1); const m = halls(a);
  assert.equal(m.logg.at(-1).bpm, 89); assert.notEqual(m.status, 'sakrad');
});
test('sänkt och återställt till måltempo går att säkra', () => {
  for (const ater of [a => a.tryck('planbpm'), a => upp(a, 10)]) {
    const a = omtest(); ned(a, 10); ater(a);
    assert.equal(a.kor('S.metro.bpm'), 90); const m = halls(a);
    assert.equal(m.status, 'sakrad'); assert.equal(m.logg.at(-1).bpm, 90);
  }
});
test('en bedömning gjord i 80 följer inte med när tempot återställs till 90', () => {
  const a = omtest(); ned(a, 10); a.tryck('ut', { v: 'ok' }); a.tryck('planbpm');
  assert.equal(a.nu().ut.val, null); a.tryck('sparait'); assert.equal(a.nu().sparad, false);
});
test('tempot sänks efter att Håller valts: ny bedömning krävs', () => {
  const a = omtest(); a.tryck('ut', { v: 'ok' }); ned(a, 10); a.tryck('sparait');
  assert.equal(a.sparat().mom.g4.logg.length, 0); assert.notEqual(halls(a).status, 'sakrad');
});
test('tempo som ändras från en annan vy under omtestet registreras', () => {
  const a = omtest(); a.tryck('vy', { v: 'moment' }); ned(a, 10); a.tryck('gapass'); const m = halls(a);
  assert.equal(m.logg.at(-1).bpm, 80); assert.notEqual(m.status, 'sakrad');
});
test('en sparad övning som öppnas igen och spelas långsammare tappar säkringen', () => {
  const a = omtest(); assert.equal(halls(a).status, 'sakrad'); a.tryck('bak'); ned(a, 10); const m = halls(a);
  assert.equal(m.status, 'vantar'); assert.equal(m.logg.length, 1); assert.equal(m.logg[0].bpm, 80);
});
test('tempot överlever omladdning mitt i omtestet', () => {
  const a = omtest(); ned(a, 10); const b = ladda({ lagring: a.lagring });
  assert.equal(b.nu().bpm, 80); assert.equal(b.kor('S.metro.bpm'), 80); assert.notEqual(halls(b).status, 'sakrad');
});
test('repetition av säkrat moment under måltempo räknas inte som godkänd', () => {
  const a = omtest({ status: 'sakrad', redo: false, klar: true, steg: 1 }); ned(a, 10); const m = halls(a);
  assert.equal(m.status, 'vantar'); assert.equal(m.steg, 1); assert.equal(m.nasta, '2027-01-12');
  a.kor('S.aktivt=null'); a.dagar(1); a.kor('startaPass()'); assert.equal(a.nu().bpm, 90);
  const n = halls(a); assert.equal(n.status, 'sakrad'); assert.equal(n.steg, 2); assert.equal(n.nasta, '2027-02-02');
});
test('nytt omtest dagen efter i rätt tempo säkrar momentet', () => {
  const a = omtest(); ned(a, 10); halls(a); a.kor('S.aktivt=null'); a.dagar(1); a.kor('startaPass()');
  assert.equal(a.nu().mid, 'g4'); assert.equal(a.nu().bpm, 90); assert.equal(halls(a).status, 'sakrad');
});
test('Håller med svag kvalitet eller markerad brist säkrar inte', () => {
  const a = omtest(); a.tryck('kval', { k: 'renhet', v: '1' }); const m = halls(a);
  assert.notEqual(m.status, 'sakrad'); assert.equal(m.logg.at(-1).utfall, 'brist');
  const b = ladda(); b.kor(`Object.assign(P('g14'),{status:'vantar',redo:true,bpm:90,test:90,nasta:'2027-01-10'});startaPass()`);
  b.tryck('stopp', { i: '1' }); b.tryck('ut', { v: 'ok' }); b.tryck('sparait'); assert.notEqual(b.sparat().mom.g14.status, 'sakrad');
});
test('inget knappval kan säkra ett moment som spelats under testtempot', () => {
  for (const v of ['omtest', 'hoj', 'sakra', 'svar', 'normal', 'igen', 'sank', 'rikta', 'latt']) {
    const a = omtest(); ned(a, 10); a.tryck('ut', { v: 'ok' }); a.tryck('atg', { v }); a.tryck('sparait');
    const m = a.sparat().mom.g4; assert.notEqual(m.status, 'sakrad', v); assert.equal(m.klar, false, v); assert.equal(m.logg[0].bpm, 80, v);
  }
});
test('vanlig övning: loggat tempo är metronomens tempo', () => {
  for (const andra of [a => ned(a, 7), a => upp(a, 7), a => tap(a, 72), a => { ned(a, 5); a.tryck('planbpm'); }]) {
    const a = ladda(); a.kor(`S.fard={'g-byte':2};startaPass()`); while (!a.nu().bpm) a.tryck('hoppa');
    andra(a); const id = a.nu().mid; a.tryck('ut', { v: 'behall' }); a.tryck('sparait');
    const l = a.sparat().mom[id].logg[0]; assert.equal(l.bpm, a.kor(`A().block[0].find(i=>i.mid===${JSON.stringify(id)}).bpm`));
  }
  const a = ladda(); a.kor(`S.fard={'g-byte':2};startaPass()`); while (!a.nu().bpm) a.tryck('hoppa');
  const id = a.nu().mid; tap(a, 72); a.tryck('ut', { v: 'behall' }); a.tryck('sparait'); assert.equal(a.sparat().mom[id].logg[0].bpm, 72);
});

test('höjt tempo i omtestet loggas, men under måltempo och utan godkänd övning i måltempo säkras inget', () => {
  const a = omtest({ redo: false, bpm: 63, test: 59 }); upp(a, 5); let m = halls(a);
  assert.equal(m.logg.at(-1).bpm, 64); assert.equal(m.status, 'ovas'); assert.equal(m.bpm, 68);
  const b = omtest({ redo: false, bpm: 63, test: 59 }); upp(b, 31); m = halls(b); assert.equal(m.logg.at(-1).bpm, 90); assert.equal(m.status, 'ovas');
  const c = omtest(); upp(c, 6); m = halls(c); assert.equal(m.logg.at(-1).bpm, 96); assert.equal(m.status, 'sakrad');
});

/* ---------- 2. Behärskar redan ---------- */
for (const instr of ['gitarr', 'bas', 'trummor']) {
  test(`${instr}: alla tillämpningar behärskade ger svårare övning, aldrig en behärskad`, () => {
    const a = ladda(), b = a.kor(`MOMENT.filter(m=>instrAv(m)==='${instr}'&&m.typ==='till').forEach(m=>P(m.id).behar=true);blockFor('${instr}','2027-01-11')`);
    assert.ok(!b.some(i => i.mid && a.kor(`bort('${i.mid}')`))); assert.equal(b.at(-1).typ, 'teknik');
    assert.ok(a.kor(`M('${b.at(-1).mid}').n>antagen(M('${b.at(-1).mid}').f)`)); assert.equal(b.reduce((s, i) => s + i.min, 0), 25);
  });
  test(`${instr}: hela biblioteket behärskat ger egen tillämpning`, () => {
    const a = ladda(), b = a.kor(`MOMENT.filter(m=>instrAv(m)==='${instr}').forEach(m=>P(m.id).behar=true);blockFor('${instr}','2027-01-11')`);
    assert.ok(b.every(i => !i.mid)); assert.equal(b.at(-1).typ, 'egen'); assert.equal(b.reduce((s, i) => s + i.min, 0), 25);
  });
}
test('slumpade markeringar: ett behärskat moment föreslås aldrig', () => {
  let x = 7; const r = () => (x = x * 16807 % 2147483647) / 2147483647;
  for (let n = 0; n < 150; n++) {
    const a = n % 30 ? test.a : (test.a = ladda()), andel = r();
    a.kor(`S=grund()`); for (const id of a.kor('MOMENT.map(m=>m.id)')) if (r() < andel) a.kor(`P('${id}').behar=true`);
    for (const f of a.kor('FARD.map(f=>f.id)')) if (r() < .3) a.kor(`S.fard['${f}']=${1 + Math.floor(r() * 4)}`);
    const p = a.kor(`planera('2027-01-11').block`);
    for (const b of p) { assert.ok(!b.some(i => i.mid && a.kor(`bort('${i.mid}')`))); assert.equal(b.reduce((s, i) => s + i.min, 0), 25); }
  }
});
test('markering mitt i passet byter övningen, även från vyn Moment och i nästa block', () => {
  const a = ladda(); a.kor('startaPass()'); a.kor(`MOMENT.filter(m=>m.typ==='till').forEach(m=>H.behar({id:m.id}))`);
  assert.equal(a.kor('A().block.flat().filter(i=>i.mid&&bort(i.mid)).length'), 0);
  while (!a.nu().mid) a.tryck('hoppa'); const id = a.nu().mid; a.tryck('beharpass'); assert.notEqual(a.nu().mid, id);
  a.kor(`MOMENT.forEach(m=>P(m.id).behar=true);rensaPass()`); assert.equal(a.nu().typ, 'egen');
});
test('Tillbaka visar inte en överhoppad övning som sedan markerats som behärskad', () => {
  const a = ladda(); a.kor('startaPass()'); while (!a.nu().mid) a.tryck('hoppa'); const id = a.nu().mid;
  a.tryck('hoppa'); a.tryck('behar', { id }); a.tryck('bak'); assert.notEqual(a.nu().mid, id); assert.ok(!a.kor(`bort('${a.nu().mid}')`));
});
test('egen tillämpning ligger alltid sist i blocket och bara en gång', () => {
  const a = ladda(); a.kor(`MOMENT.filter(m=>m.typ==='till').forEach(m=>P(m.id).behar=true)`); const b = a.kor('planera(dag()).block[0]');
  a.tryck('byt', { id: b[1].mid }); assert.doesNotMatch(a.dialog(), /data-ny="egen"/); a.tryck('stang');
  a.tryck('byt', { id: b.at(-1).mid }); assert.match(a.dialog(), /data-ny="egen"/); a.tryck('valj', { id: b.at(-1).mid, ny: 'egen', p: '0' });
  const n = a.kor('planera(dag()).block[0]'); assert.equal(n.at(-1).typ, 'egen'); assert.equal(n.filter(i => i.typ === 'egen').length, 1);
  a.tryck('angraegen', { id: b.at(-1).mid }); assert.equal(a.kor('planera(dag()).block[0]').at(-1).mid, b.at(-1).mid);
});
test('egen tillämpning kan väljas, loggas, minnas och följa med i backup', () => {
  const a = ladda(); a.kor(`MOMENT.filter(m=>instrAv(m)==='gitarr').forEach(m=>P(m.id).behar=true);startaPass()`);
  while (a.nu().typ !== 'egen') a.tryck('hoppa'); a.kor(`nuIt(A()).namn='Mitt solo, takt 5–8'`); a.tryck('ut', { v: 'behall' }); a.tryck('sparait');
  assert.equal(a.sparat().egen.gitarr, 'Mitt solo, takt 5–8'); const b = ladda({ lagring: a.lagring });
  assert.equal(b.kor('A().block[0].at(-1).post.namn'), 'Mitt solo, takt 5–8'); b.tryck('tilllogg'); b.tryck('klar');
  assert.equal(b.sparat().pass[0].poster.at(-1).namn, 'Mitt solo, takt 5–8'); assert.match(b.vy(), /Mitt solo, takt 5–8/);
});

/* ---------- Bakåtkompatibilitet ---------- */
const gammal = JSON.parse(fs.readFileSync(path.join(__dirname, 'backup-v1.2.json'), 'utf8'));
test('data från v1.2 läses utan att något går förlorat', () => {
  const lagring = { ovning_v1: JSON.stringify(gammal) }, a = ladda({ lagring }), s = JSON.parse(a.kor('JSON.stringify(S)'));
  for (const k of ['pass', 'mom', 'fard', 'prel', 'profil', 'mal', 'inst', 'metro', 'backup']) lika(s[k], gammal[k], k);
  assert.equal(s.aktivt.ix, gammal.aktivt.ix); lika(s.aktivt.block.flat().map(i => i.post), gammal.aktivt.block.flat().map(i => i.post));
  while (a.kor('A().fas') < 3) a.kor('A().fas') === 1 ? a.tryck('nastafas') : a.tryck('hoppa'); a.tryck('klar');
  assert.equal(a.sparat().pass.length, gammal.pass.length + 1); lika(a.sparat().pass.slice(0, -1), gammal.pass);
});
test('backup sparas och återställs oförändrad', () => {
  const a = ladda({ lagring: { ovning_v1: JSON.stringify(gammal) } }), t = a.kor('JSON.stringify(S)');
  const b = ladda(); b.kor(`vantande=tvatta(JSON.parse(${JSON.stringify(t)}));H.importera()`); lika(b.sparat(), JSON.parse(t));
});
test('pågående omtest från v1.2 med avvikande metronom får det tempo som spelas', () => {
  const g = structuredClone(gammal); g.mom.g4 = { ...g.mom.g4, status: 'vantar', redo: true, test: 90, bpm: 90, nasta: '2027-01-10' };
  Object.assign(g.aktivt, { fas: 0, ix: 0 }); g.aktivt.block[0][0] = { typ: 'omtest', mid: 'g4', fid: null, min: 4, rena: 0, bpm: 90, plan: 90, ut: { val: 'ok', kval: {}, not: '', stopp: [], atg: null }, sparad: false, fore: null, post: null };
  g.metro.bpm = 80; const a = ladda({ lagring: { ovning_v1: JSON.stringify(g) } }); assert.equal(a.nu().bpm, 80); assert.equal(a.nu().ut.val, null);
});
test('startprofilen läggs in en gång och skriver inte över egna ändringar', () => {
  const a = ladda(); a.kor(`vantande={fard:{'b-damp':1,'t-hand':3},mal:{bas:'Mål'}};H.profil()`); a.tryck('niva', { f: 'b-damp', v: '2' });
  a.kor(`vantande={fard:{'b-damp':1},mal:{bas:'Annat'}};H.profil()`); const s = a.sparat();
  assert.equal(s.fard['b-damp'], 2); assert.ok(!s.prel['b-damp']); assert.ok(s.prel['t-hand']); assert.equal(s.mal.bas, 'Mål');
});
