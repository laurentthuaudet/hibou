// Un pilote qui regarde une seconde devant lui doit pouvoir finir chaque partie ; ne rien faire doit échouer.
import '../essais/poursuite.js';
const J = globalThis.POURSUITE, DT = 1 / 60;
const copie = (e) => ({ ...e, lucioles: new Set(e.lucioles), plumes: new Set(e.plumes), tirs: { ...e.tirs }, essaims: Object.fromEntries(Object.entries(e.essaims).map(([k, v]) => [k, { ...v }])) });
const CHOIX = []; for (const dir of [0, -1, 1]) for (const v of [0, 1, -1]) CHOIX.push({ dir, haut: v > 0, bas: v < 0, hou: false });
function piloter(section, avecHou) {
  const e = J.creer(section), fin = J.SECTIONS[section + 1]?.t ?? J.FIN + 6, causes = [];
  while (e.t < fin - 0.02 && !e.fini && !e.perdu) {
    let mieux = null, note = -Infinity;
    for (const a of CHOIX) for (const b of [a, CHOIX[0], CHOIX[1], CHOIX[2], CHOIX[3], CHOIX[6]]) {
      const f = copie(e); f.coeurs = 9; f.invincible = 0; let n = 0;
      const t0 = f.touches;
      for (let i = 0; i < 66 && f.touches === t0; i++) { J.avancer(f, i < 12 ? a : b, DT); n = i; }
      const but = e.t > J.FIN ? J.corde(f.t).x : J.bord(J.bateau(f.t + 0.8).cote, 5.2);
      const s = n * 10 - Math.abs(f.x - but) * 2 - Math.abs(f.y - (e.t > J.FIN ? 7 : 3.4));
      if (s > note) { note = s; mieux = a; }
    }
    for (let i = 0; i < 6; i++) J.avancer(e, { ...mieux, hou: avecHou && J.objets(e).abeilles.some((q) => !q.alerte) }, DT, (n, d) => n === 'blesse' && causes.push(`${d} à ${e.t.toFixed(1)} s`));
  }
  return { e, causes };
}
let rate = 0;
const verifier = (ok, texte) => { console.log(`${ok ? 'ok' : 'ÉCHEC'} ${texte}`); if (!ok) rate++; };
const partie = Number(process.argv[2] || 0); // « node tests/poursuite.mjs 2 » : une seule partie
J.SECTIONS.forEach((s, i) => {
  if (partie && partie !== i + 1) return;
  for (const hou of [false, true]) { const { e, causes } = piloter(i, hou); verifier(!e.perdu && causes.length <= 1 && (i < 2 || e.fini), `partie ${i + 1} ${hou ? 'avec' : 'sans'} hou : ${causes.length} coup(s) ${causes.join(', ')}`); }
  const e = J.creer(i); while (!e.perdu && !e.fini && e.t < 100) J.avancer(e, { dir: 0 }, DT);
  verifier(e.perdu, `partie ${i + 1} : rester immobile échoue (${(e.t - s.t).toFixed(0)} s)`);
});
process.exit(rate ? 1 : 0);
