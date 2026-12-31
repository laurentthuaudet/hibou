// Un pilote qui regarde une seconde devant lui doit pouvoir finir chaque partie ; ne rien faire doit échouer.
import '../js/niveaux/niveau10.js';
import '../js/regles/poursuite.js';
const J = globalThis.POURSUITE, DT = 1 / 60;
J.charger(globalThis.NIVEAUX[0]);
const copie = (e) => ({ ...e, prises: [...e.prises], plumes: [...e.plumes], tirs: { ...e.tirs }, essaims: Object.fromEntries(Object.entries(e.essaims).map(([k, v]) => [k, { ...v }])) });
const CHOIX = []; for (const dir of [0, -1, 1]) for (const v of [0, 1, -1]) CHOIX.push({ dir, haut: v > 0, bas: v < 0, hou: false });
function piloter(section, avecHou) {
  const e = J.creer(section), fin = J.SECTIONS[section + 1]?.t ?? J.FIN + 6, causes = [];
  while (e.t < fin - 0.02 && !e.fini && !e.perdu) {
    let mieux = null, note = -Infinity;
    for (const a of CHOIX) for (const b of [a, CHOIX[0], CHOIX[1], CHOIX[2], CHOIX[3], CHOIX[6]].filter((b, i) => !i || b !== a)) {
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
const partie = parseInt(process.argv[2]) || 0, que = (process.argv[2] || '').replace(/\d/g, ''); // « 2 » : une seule partie ; « 2p » : seulement sa plume dorée, « 2v » : seulement le vol
J.SECTIONS.forEach((s, i) => {
  if (partie && partie !== i + 1 || que === 'p') return;
  for (const hou of [false, true]) { const { e, causes } = piloter(i, hou); verifier(!e.perdu && causes.length <= 1 && (i < J.SECTIONS.length - 1 || e.fini), `partie ${i + 1} ${hou ? 'avec' : 'sans'} hou : ${causes.length} coup(s) ${causes.join(', ')}`); }
  const e = J.creer(i); while (!e.perdu && !e.fini && e.t < 200) J.avancer(e, { dir: 0 }, DT);
  verifier(e.perdu, `partie ${i + 1} : rester immobile échoue (${(e.t - s.t).toFixed(0)} s)`);
});
// Plumes dorées : on explore toutes les trajectoires sans coup, de 2 s avant la plume à 3 s après l'avoir prise
function chercher(n) {
  const [q] = J.PLUMES[n], d = J.creer(J.SECTIONS.findLastIndex((s) => s.t <= q)); d.t = Math.max(d.t, q - 2); d.x = J.PLUMES[n][1] < 7 ? 9.5 : 4.5; J.P.marge = 0.45; // large marge : la plume ne doit pas demander de frôler quoi que ce soit
  let etats = [d], prise = 0;
  while (etats.length && etats[0].t < q + 6) {
    const vus = new Map();
    for (const e of etats) for (const a of CHOIX) {
      const f = { ...e, plumes: [...e.plumes], tirs: { ...e.tirs }, essaims: Object.fromEntries(Object.entries(e.essaims).map(([k, v]) => [k, { ...v }])) };
      for (let i = 0; i < 15 && !f.touches; i++) J.avancer(f, { ...a, hou: false }, DT);
      if (!f.touches) vus.set(`${Math.round(f.x * 2)},${Math.round(f.y * 2)},${Math.sign(Math.round(f.vx / 4))},${f.plumes[n]}`, f);
    }
    etats = [...vus.values()]; if (!prise && etats.some((f) => f.plumes[n])) prise = etats[0].t;
  }
  J.P.marge = 0; return { prise, sauf: etats.some((f) => f.plumes[n]) };
}
J.PLUMES.forEach(([q], n) => { const i = J.SECTIONS.findLastIndex((s) => s.t <= q); if (partie && partie !== i + 1 || que === 'v') return; const { prise, sauf } = chercher(n); verifier(sauf, `plume dorée ${n + 1} : ${prise ? `prise à ${prise.toFixed(1)} s, ${sauf ? 'puis ressorti indemne' : 'mais sans issue'}` : 'hors de portée'}`); });
if ((!partie || partie === 1) && que !== 'v') {
  const niveau = globalThis.NIVEAUX[0].poursuite, travers = niveau.branches.filter(([q, cote, l]) => l >= 3 && [0.3, 1, 1.5].some((d) => J.bateau(q + d).cote * cote > 0));
  const dedans = J.LUCIOLES.filter(([q, x]) => niveau.branches.some(([b, cote, l]) => Math.abs(q - b) < 0.25 && (cote < 0 ? x < l + 0.8 : x > 13.2 - l)));
  verifier(!dedans.length, `aucune luciole dans une branche ${JSON.stringify(dedans)}`);
  verifier(!travers.length, `aucune branche ne traverse le bateau ${JSON.stringify(travers)}`); // trois coups : on repart de la lanterne en gardant ses trouvailles
  const e = J.creer(1); e.plumes[0] = true; while (!e.perdu) J.avancer(e, { dir: 0 }, DT); const f = J.reprendre(e);
  verifier(f.t === J.SECTIONS[1].t && f.coeurs === 3 && f.plumes[0] && f.chutes === 1, 'reprise à la dernière lanterne');
}
process.exit(rate ? 1 : 0);
