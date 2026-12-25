/* Tester för teoridelen i ovning.html. Kör: node --test tester/teori.test.js */
const test = require('node:test'), assert = require('node:assert/strict');
const { ladda } = require('./ladda.js');
const a = ladda(), k = s => a.kor(s), lista = x => [...x];

test('toner stavas rätt (facit skrivet för hand)', () => {
  for (const [g, s, f] of [['D', '3', 'F#'], ['Ab', '3', 'C'], ['F', '4', 'Bb'], ['B', '7', 'A#'], ['Eb', 'b7', 'Db'], ['C', 'bb7', 'Bbb'], ['G', 'b9', 'Ab'], ['D', '#9', 'E#'], ['C', '13', 'A'], ['Bb', '11', 'Eb'], ['F#', '5', 'C#'], ['Db', '4', 'Gb'], ['G', 'b5', 'Db']])
    assert.equal(k(`ton('${g}','${s}')`), f, g + s);
});
test('ackord, skalor och följder stämmer med facit', () => {
  const facit = { "ack('F','m7')": 'F – Ab – C – Eb', "ack('B','m7b5')": 'B – D – F – A', "ack('E','7')": 'E – G# – B – D', "rad(skala('Eb','jonisk'))": 'Eb – F – G – Ab – Bb – C – D', "rad(skala('A','dorisk'))": 'A – B – C – D – E – F# – G', "rad(skala('A','mollharm'))": 'A – B – C – D – E – F – G#', "rad(skala('C','mollmel'))": 'C – D – Eb – F – G – A – B', "rad(skala('F','lydisk'))": 'F – G – A – B – C – D – E',
    "diat7('A',6)": 'G#m7b5', "diat7('Bb',4)": 'F7', "rad([0,4,5,3].map(i=>diat3('D',i)))": 'D – A – Bm – G' };
  for (const x in facit) assert.equal(k(x), facit[x], x);
});
test('facit på frågor', () => {
  const vantat = [['th3', /förtecken har Eb-dur/, '3 b'], ['th6', /IVmaj7 i A-dur/, 'Dmaj7'], ['th9', /parallelltonarten till G-dur/, 'E-moll'], ['th10', /samma toner som A-dorisk/, 'G-dur'], ['th11', /V7 i A-moll/, 'E7'], ['th12', /Lydisk dominant på C7/, 'G melodisk moll'], ['th12', /Altererad skala på G7/, 'Ab melodisk moll'], ['th13', /C9 till C9b5/, 'G blir Gb'], ['th14', /E7 leder till Am/, 'A harmonisk moll'],
    ['th15', /ii–V–I i F-dur/, 'Gm7 – C7 – Fmaj7'], ['th16', /leder starkast till Dm i C-dur/, 'A7'], ['th17', /bVII i A-dur/, 'G'], ['th18', /Bb\/C fungerar/, 'C11'], ['th19', /tritonusbytet för G7/, 'Db7'], ['th20', /Dm7 går till G7/, 'B']];
  for (const [id, m, r] of vantat) { let f, n = 0; do { f = k(`byggProv('${id}')`).find(x => m.test(x.q)); } while (!f && n++ < 400); assert.ok(f, id + m); assert.equal(f.alt[f.ratt], r, f.q); }
});
test('alla frågor har unika svar och inga trasiga toner', () => {
  for (const t of lista(k('TEORI.map(t=>t.id)'))) for (let n = 0; n < 60; n++) {
    const p = k(`byggProv('${t}')`); assert.equal(p.length, 10);
    for (const f of p) {
      assert.doesNotMatch(JSON.stringify(f), /undefined|NaN|null/); assert.ok(f.ratt >= 0 && f.alt.length >= 3); assert.equal(new Set(f.alt).size, f.alt.length, f.q);
      if (t !== 'th2') { assert.equal(new Set(lista(f.alt).map(x => k(`klang(${JSON.stringify(x)})`))).size, f.alt.length, f.q + lista(f.alt)); assert.doesNotMatch(lista(f.alt).join(), /##|bbb|[A-G]bb/, f.q); }
    }
  }
});
const prov = (b, id, ratt) => { b.tryck('tprov', { id }); for (let i = 0; i < 10; i++) { const f = b.kor('tv.q.fr[tv.q.ix]'); b.tryck('tsvar', { i: i < ratt ? f.ratt : (f.ratt + 1) % f.alt.length }); b.tryck('tnasta'); } };
test('godkänt, omprov annan dag, repetition och missat omprov', () => {
  const b = ladda(), p = () => b.sparat().teori.th1;
  prov(b, 'th1', 7); assert.equal(p().status, 'ovas'); prov(b, 'th1', 8); assert.equal(p().status, 'klar'); assert.equal(p().nasta, '2027-01-12');
  prov(b, 'th1', 10); assert.equal(p().status, 'klar', 'samma dag räknas inte som omprov');
  b.dagar(1); assert.equal(b.kor('teoriNasta().id'), 'th1'); prov(b, 'th1', 9); assert.equal(p().status, 'sakrad'); assert.equal(p().nasta, '2027-01-19');
  b.dagar(7); prov(b, 'th1', 10); assert.equal(p().nasta, '2027-02-09'); b.dagar(21); prov(b, 'th1', 3); assert.equal(p().status, 'ovas');
});
test('Kan redan hoppas över, och allt överlever omladdning och backup', () => {
  const b = ladda(); b.tryck('tbehar', { id: 'th1' }); assert.equal(b.kor('teoriNasta().id'), 'th2'); b.tryck('tford', { id: 'f1' }); prov(b, 'th2', 9);
  const c = ladda({ lagring: b.lagring }); assert.deepEqual(JSON.parse(c.kor('JSON.stringify([S.teori,S.fordjup])')), [b.sparat().teori, b.sparat().fordjup]);
});
test('teoriprov påverkar inte ett pågående övningspass', () => {
  const b = ladda(); b.tryck('starta'); const f = JSON.stringify(b.sparat().aktivt.block); prov(b, 'th5', 10); assert.equal(JSON.stringify(b.sparat().aktivt.block), f); b.tryck('gapass'); assert.match(b.vy(), /id="klocka"/);
});
