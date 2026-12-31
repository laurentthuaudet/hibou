// Un joueur moyen doit gagner, même avec un son en retard ; se taire ou marteler les touches doit échouer.
import '../js/regles/duel.js';
const D = globalThis.DUEL, DT = 1 / 120;
let graine = 1; const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
const gauss = () => Math.sqrt(-2 * Math.log(alea())) * Math.cos(2 * Math.PI * alea());
function jouer(phase, { retard = 0, flou = 0, muet = false, martele = 0, oubli = 0 }) {
  const e = D.creer(phase); let prevus = [], cle = '', touches = [], k = 0;
  while (!e.fini && !e.perdu) {
    const c = `${e.phrase}/${e.essais}`;
    if (c !== cle) { cle = c; prevus = muet || martele ? [] : D.notes(e).filter((n) => n.touche !== 'M' && alea() >= oubli).map((n) => ({ q: D.tNote(e, n.i) + retard + flou * gauss(), touche: n.touche })); }
    D.avancer(e, DT);
    prevus = prevus.filter((p) => (e.t >= p.q ? (D.frapper(e, p.touche), false) : true));
    if (martele && ++k % Math.round(martele / DT) === 0) for (const a of phase ? ['h', 'g', 'd'] : ['h']) D.frapper(e, a);
  }
  return e;
}
let rate = 0; const verifier = (ok, t) => { console.log(`${ok ? 'ok' : 'ÉCHEC'} ${t}`); if (!ok) rate++; };
D.PHASES.forEach((f, p) => {
  const taux = (o) => { let n = 0; for (let i = 0; i < 200; i++) n += jouer(p, o).fini; return n / 200; };
  verifier(f.phrases.every(([s, m, a]) => s.length === (p < 2 ? 8 : 16) && s.at(-1) !== 'M' && m.length === s.replaceAll('.', '').length && a.split(' ').length === s.length / 4), `phase ${p + 1} : phrases bien formées`);
  verifier(taux({}) === 1, `phase ${p + 1} : joueur exact`);
  for (const [nom, o, min] of [['joueur moyen (±45 ms)', { flou: 0.045 }, 0.98], ['son en retard de 120 ms', { flou: 0.04, retard: 0.12 }, 0.95], ['joueur hésitant (±80 ms, 10 % d’oublis)', { flou: 0.08, oubli: 0.1 }, 0.5]]) { const x = taux(o); verifier(x >= min, `phase ${p + 1} : ${nom} gagne ${(x * 100).toFixed(0)} %`); }
  verifier(jouer(p, { muet: true }).perdu, `phase ${p + 1} : se taire échoue`);
  for (const m of [0.06, 0.12, 0.2]) verifier(jouer(p, { martele: m }).perdu, `phase ${p + 1} : marteler toutes les ${m * 1000} ms échoue`);
});
process.exit(rate ? 1 : 0);
