// Difficulté ressentie du niveau 10 : un pilote qui réagit en retard, garde une marge et se trompe parfois.
// node tests/poursuite-humain.mjs 3 [dossier js] : moyenne des coups reçus dans la partie 3, sur plusieurs essais.
const dossier = process.argv[3] ? `file:///${process.argv[3]}/` : new URL('../js/', import.meta.url).href;
await import(dossier + 'niveaux/niveau10.js'); await import(dossier + 'regles/poursuite.js');
const J = globalThis.POURSUITE, DT = 1 / 60, ESSAIS = 40; J.charger(globalThis.NIVEAUX[0]);
const CHOIX = []; for (const dir of [0, -1, 1]) for (const v of [0, 1, -1]) CHOIX.push({ dir, haut: v > 0, bas: v < 0, hou: false });
const i = (parseInt(process.argv[2]) || 1) - 1, fin = J.SECTIONS[i + 1]?.t ?? J.FIN;
let graine = 1; const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
const copie = (e) => ({ ...e, plumes: [...e.plumes], tirs: { ...e.tirs }, essaims: Object.fromEntries(Object.entries(e.essaims).map(([k, v]) => [k, { ...v }])) });
let coups = 0, pertes = 0; const causes = {};
for (let essai = 0; essai < ESSAIS; essai++) {
  graine = 1000 + essai * 77; let e = J.creer(i), file = [CHOIX[0], CHOIX[0], CHOIX[0]], coeurs = 3; // trois décisions d'avance : 0,45 s de retard
  while (e.t < fin - 0.05) {
    let mieux = CHOIX[0], note = -Infinity; J.P.marge = 0.25;
    for (const a of CHOIX) {
      const f = copie(e); f.coeurs = 99; f.invincible = 0; f.touches = 0; let n = 0;
      for (let k = 0; k < 66 && !f.touches; k++) { J.avancer(f, k < 9 ? file[0] : k < 18 ? file[1] : k < 27 ? file[2] : a, DT); n = k; }
      const s = n * 10 - Math.abs(f.x - J.bord(J.bateau(f.t + 0.8).cote, 5.2)) * 2 - Math.abs(f.y - 3.4); if (s > note) { note = s; mieux = a; }
    }
    J.P.marge = 0; if (alea() < 0.3) mieux = CHOIX[Math.floor(alea() * 9)];
    file.push(mieux); const joue = file.shift(), hou = J.objets(e).abeilles.some((q) => !q.fuite) && alea() < 0.25;
    for (let k = 0; k < 9; k++) J.avancer(e, { ...joue, hou: hou && !k }, DT, (n, d) => { if (n === 'blesse') { coups++; causes[d] = (causes[d] || 0) + 1; if (!--coeurs) { pertes++; coeurs = 3; } } });
    e.coeurs = 3; e.perdu = false;
  }
}
console.log(`partie ${i + 1} : ${(coups / ESSAIS).toFixed(1)} coup(s) par passage, ${pertes} défaite(s) sur ${ESSAIS} ${JSON.stringify(causes)}`);
// Seuils : la difficulté monte de partie en partie, et la dernière est un défi sans être un mur
const MAX = [0.8, 1.2, 1.5, 1.8, 2.3][i];
if (!process.argv[3] && (coups / ESSAIS > MAX || pertes > ESSAIS / 4)) { console.log('ÉCHEC trop dur'); process.exit(1); }
