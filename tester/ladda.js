/* Laddar logiken ur ovning.html i Node, utan webbläsare och utan externa paket.
   Sidan ritas mot en attrapp, men tillstånd, planering och knapphändelser är den riktiga koden. */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

function ladda({ fil = path.join(__dirname, '..', 'ovning.html'), lagring = {}, nu = '2027-01-11T18:00:00' } = {}) {
  const kod = fs.readFileSync(fil, 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
  const el = () => new Proxy(function () {}, {
    get: (t, k) => k in t && k !== 'name' && k !== 'length' ? t[k] : k === 'classList' ? { toggle() {}, add() {}, remove() {} } : k === 'dataset' ? {} : k === Symbol.toPrimitive ? () => '' : k === 'showModal' ? () => { t.open = true; } : k === 'close' ? () => { t.open = false; }
      : typeof k === 'string' && /^(setAttribute|removeAttribute|append|remove|click|addEventListener|focus)$/.test(k) ? () => {} : undefined,
    set: (t, k, v) => (t[k] = v, true)
  });
  const noder = {}, lyssnare = {};
  const klocka = { ms: new Date(nu).getTime() };
  class Tid extends Date { constructor(...a) { a.length ? super(...a) : super(klocka.ms); } static now() { return klocka.ms; } }
  const document = {
    hidden: false, body: el(), querySelector: s => noder[s] ??= el(), querySelectorAll: () => [], createElement: el,
    addEventListener: (t, f) => (lyssnare[t] ??= []).push(f)
  };
  const localStorage = { getItem: k => lagring[k] ?? null, setItem: (k, v) => { lagring[k] = String(v); }, removeItem: k => { delete lagring[k]; } };
  const g = {
    document, localStorage, Date: Tid, navigator: {}, location: { hash: '', pathname: '/', search: '' }, history: { replaceState() {} },
    performance: { now: () => klocka.ms }, setInterval: () => 0, clearInterval() {}, setTimeout: () => 0, clearTimeout() {}, scrollTo() {},
    addEventListener() {}, URL, TextDecoder, Blob, File: globalThis.File, console, atob
  };
  g.window = g;
  vm.createContext(g);
  vm.runInContext(kod, g);
  const kor = s => vm.runInContext(s, g);
  return {
    kor, lagring, klocka,
    tryck: (namn, data = {}) => { g.__d = data; return kor(`H[${JSON.stringify(namn)}](__d)`); },
    nu: () => kor('nuIt(A())'),
    sparat: () => JSON.parse(lagring.ovning_v1),
    dagar: n => { klocka.ms += n * 864e5; },
    vy: () => String(noder.main?.innerHTML ?? ''),
    dialog: () => noder.dialog?.open ? String(noder.dialog.innerHTML) : ''
  };
}
module.exports = { ladda };
