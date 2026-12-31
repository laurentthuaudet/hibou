// Vérifie par recherche automatique que chaque étape du niveau est franchissable,
// et que les leçons sont bien nécessaires. Lancer : node tests/parcours.mjs
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import '../js/niveaux/niveau01.js';
import '../js/niveaux/niveau02.js';
import '../js/niveaux/niveau03.js';
import '../js/niveaux/niveau04.js';
import '../js/niveaux/niveau05.js';
import '../js/niveaux/niveau06.js';
import '../js/niveaux/niveau07.js';
import '../js/niveaux/niveau08.js';
import '../js/niveaux/niveau09.js';
import '../js/niveaux/niveau10.js'; // poursuite : testée par poursuite.mjs
import '../js/niveaux/niveau11.js';
import '../js/niveaux/niveau12.js';
import './nage.js'; // zone d'essai : parties essai-
import '../js/regles/base.js';
import '../js/regles/objets.js';
import '../js/regles/ocean.js';
import '../js/regles/combat.js';
import '../js/regles/corbeau.js';
import '../js/regles/baleine.js';
import '../js/regles/bateau.js';
import '../js/regles/perroquet.js';
import '../js/regles/moteur.js';
const { MOTEUR: M, NIVEAUX } = globalThis, T = M.T, DT = 1 / 120;
for (const n of NIVEAUX) n.lucioles.length = 0; // inutiles ici
const demande = process.argv[2];
// Le préfixe d'une partie (n2-, n3-…) donne son niveau
const numero = demande?.startsWith('essai-') ? NIVEAUX.findIndex((n) => n.essai) + 1 : Number(demande?.match(/^n(\d+)-/)?.[1] ?? 1);
M.charger(NIVEAUX[numero - 1]);

function cloner(e) {
  const f = { ...e };
  for (const c in f) if (Array.isArray(f[c])) f[c] = f[c].slice();
  if (f.boss) f.boss = structuredClone(f.boss);
  return f;
}
const ACTIONS = [];
for (const dir of [1, 0, -1]) for (const s of ['rien', 'appui', 'tenu', ...(numero >= 2 ? ['pique'] : []), ...(numero >= 3 ? ['hou'] : [])]) ACTIONS.push({ dir, s });

// Recherche en faisceau vers (x, h) ; renvoie l'état d'arrivée ou null.
function atteindre(depart, but, { faisceau = 500, tours = 140, verrou, arrivee } = {}) {
  let front = [cloner(depart)];
  const dist = (e) => Math.hypot(e.x / T - but.x, (-e.y / T - but.h) * 1.3);
  for (let k = 0; k < tours; k++) {
    const vus = new Map();
    for (const e of front) for (const a of ACTIONS) {
      const f = cloner(e);
      let perdu = false;
      const dire = (n) => { if (n === 'chute' || n === 'blesse') perdu = true; };
      for (let i = 0; i < 15 && !perdu; i++) {
        M.avancer(f, { dir: a.dir, saut: a.s === 'appui' || a.s === 'tenu', appui: a.s === 'appui' && i === 0, bas: a.s === 'pique' && i === 0, basTenu: a.s === 'pique', hou: a.s === 'hou' && i === 0 }, DT, dire);
        if (verrou) verrou(f);
        if (!perdu && (arrivee ? arrivee(f) : f.auSol && dist(f) < 1.2)) return f;
      }
      if (perdu) continue;
      const cle = [f.x / 16 | 0, f.y / 16 | 0, f.vy / 120 | 0, f.ailes, f.auSol, f.pique, f.elan > 0, f.bond > 0, f.bulle, f.phase, f.eclats.join(''), f.echos.map((v) => (v > 0 ? 1 : 0)).join(''), f.portes.map((v) => (v > 0 ? 1 : 0)).join(''), f.girouettes.map((v) => v % 2).join(''), f.corde, f.fuite.map((v) => (v > 1 ? 1 : 0)).join(''), f.cloche, f.perces.join(''), f.cristaux.map((v) => (v > 1 ? 1 : 0)).join('')].join();
      if (!vus.has(cle)) vus.set(cle, f);
    }
    // On garde les plus proches, plus un échantillon varié pour les détours
    const tri = [...vus.values()].sort((a, b) => dist(a) - dist(b));
    const proches = tri.slice(0, faisceau / 2), reste = tri.slice(faisceau / 2);
    const saut = Math.max(1, Math.floor(reste.length / (faisceau / 2)));
    front = proches.concat(reste.filter((_, i) => i % saut === 0).slice(0, faisceau / 2));
    if (!front.length) return null;
  }
  return null;
}

let echecs = 0;
const verifier = (nom, ok) => { console.log((ok ? 'ok     ' : 'ECHEC  ') + nom); if (!ok) echecs++; return ok; };

const etapes = NIVEAUX[numero - 1].essai ? [
  ['rive du bassin', 10.5, 0], ['sortie du bassin', 25.5, 0], ['corniche haute', 45.5, 5], ['bord du vide', 53, 5],
  ['après les gouttes', 89.5, 13], ['bord des méduses', 97, 13], ['île finale', 132, 17],
] : numero === 12 ? [
  ['haut de l’escalier', 28, 3], ['l’îlot', 51, 3], ['pied du grand mât', 74.5, 3], ['première colonne de vent', 98.6, 12], ['le château arrière', 140.5, 18], ['haut du château', 163.5, 21], ['devant Nelson', 188, 21],
] : numero === 11 ? [
  ['après les tonneaux', 31, 3], ['pont des canons', 45, 1], ['avant les cordes', 60, 3], ['après les cordes', 91.5, 3], ['premier trou', 108.5, 3], ['second trou', 119, 3], ['pied du mât', 131.8, 3], ['milieu du mât', 132.5, 12], ['haut du mât', 140.8, 28], ['la proue', 147, 6],
] : numero === 9 ? [
  ['bord du grand vent', 12, 0], ['porté', 39.5, 0], ['vent montant', 53, 11], ['avant les rafales', 63, 11], ['premier rocher', 69, 11], ['deuxième rocher', 77.5, 11], ['troisième rocher', 86, 11], ['après les rafales', 95, 11],
  ['salle aux quatre vents', 126, 21], ['girouette', 152.5, 33], ['traversée', 188, 33], ['vents croisés', 238, 31]
] : numero === 7 ? [
  ['corniche du puits', 16, -6], ['seconde corniche', 20, -12], ['fond du puits', 25.5, -20], ['page 8', 31, -20], ['première lanterne vivante', 50, -20], ['première coquille', 60, -22],
  ['grande caverne', 93.6, -30], ['trois coquilles', 124, -30], ['gouffre', 128, -31], ['fond du gouffre', 150, -42], ['boyau', 165.2, -42], ['dernière coquille', 188.6, -42],
] : numero === 6 ? [
  ['bord du rivage', 11, 0], ['îlot bas', 21.5, 5], ['îlot haut', 34, 11], ['grande île', 45, 8], ['bord de la rivière', 59, 8], ['courant porteur', 92.6, 13],
  ['courant renversé', 124.6, 13], ['bord des bulles', 132, 13], ['bulle montante', 142.4, 24], ['de bulle en bulle', 182.6, 30], ['bord du grand bond', 191, 30],
  ['grand bond', 208.6, 45], ['dernière île', 233, 34], ['corbeau', 240.5, 34],
] : numero === 5 ? [
  ['rivage', 12.5, 0], ['premier bassin', 28.5, 0], ['sous le rocher', 61, 0], ['page 7', 66, 0], ['corniche', 85.5, 5], ['bord de la marée', 95, 5],
  ['bassin à marée', 109.5, 9.5], ['bord des gouttes', 119, 9.5], ['gouttes', 154.5, 15], ['bord du récif', 162, 15], ['récif', 200.5, 19], ['corbeau', 208.5, 19],
] : numero === 3 ? [
  ['lac gelé', 20.5, 0], ['après les ronces', 38.5, 0], ['page 5', 51.5, 3], ['pont de cristal', 72.3, 7],
  ['stalactites', 91, 7], ['seconde salle', 97.3, 7], ['chauves-souris', 109, 7], ['trappe de glace', 111.5, -2],
  ['pont souterrain', 135.4, -2], ['montée au vent', 151.6, 12], ['bord du ravin', 165, 12], ['traversée finale', 200, 21], ['corbeau', 214.5, 21],
] : numero === 4 ? [
  ['bord du premier vent', 11, 0], ['entrée du couloir', 42.5, 8], ['couloir de ronces', 63.4, 8],
  ['branche', 75.2, 14], ['haut du vent', 85.6, 22], ['pied du mur', 96.5, 22], ['super rebond', 103.6, 33],
] : numero === 2 ? [
  ['colline', 23.5, 1], ['page 4', 33.5, 1], ['plancher vermoulu', 41.5, 1], ['souterrain', 45, -5], ['passage', 54.5, -5], ['fond du puits', 62, -5],
  ['super champignon', 69.5, 5], ['bord de la bourrasque', 83, 5], ['grande bourrasque', 111.5, 3], ['entrée du clocher', 131.5, 3],
  ['planche 1', 134.5, 6], ['planche 2', 140.5, 9], ['planche 3', 134, 12], ['tronc mobile', 137, 15], ['planche 4', 143, 17.8], ['palier 1', 139.5, 20],
  ['planche 5', 144, 23], ['bois mort', 138.7, 25], ['planche 6', 132.3, 26.5], ['palier 2', 138, 29],
] : [
  ['premier trou', 18, 0], ['deuxième trou', 34.5, 1], ['branche', 43.5, 3], ['page 1', 52, 5],
  ['trou à double saut', 62.3, 5], ['après les ronces', 66, 5], ['mur', 73, 8], ['bord du ravin', 79, 8], ['tronc flottant', 89.5, 8],
  ['champignon', 99, 13], ['page 2', 105, 13], ['bord', 111, 13], ['grand vol plané', 125.6, 10], ['bord du vent', 133, 10],
  ['courant d’air', 147.5, 17], ['ronces hautes', 155, 17], ['branche morte 1', 160, 17], ['branche morte 2', 165, 18], ['branche morte 3', 170, 19],
  ['second courant', 183, 24], ['rencontre', 195, 24], ['premier envol', 262, 30], ['le Maître', 266, 30],
];
// État posé au sol en (x, h) : chaque partie est ainsi indépendante des autres.
const pose = (x, h, lecon) => Object.assign(M.creer(), { x: x * T, y: -h * T, surX: x * T, surY: -h * T, lecon, ailes: Math.min(1, lecon) });
function suivre(e, de, a) {
  const i = etapes.findIndex((q) => q[0] === de), j = etapes.findIndex((q) => q[0] === a);
  for (const [nom, x, h] of etapes.slice(i, j + 1)) {
    const f = atteindre(e, { x, h });
    if (!verifier(nom, !!f)) return null;
    e = f;
  }
  return e;
}
const bloque = (nom, e, but, tours, verrou) => verifier(nom, !atteindre(e, but, { tours, verrou }));

const parties = {
  debut: () => suivre(M.creer(), 'premier trou', 'bord du ravin'),
  milieu: () => suivre(pose(79, 8, 1), 'tronc flottant', 'grand vol plané'),
  haut: () => suivre(pose(125.6, 10, 2), 'bord du vent', 'second courant'),
  fin() { const e = suivre(pose(183, 24, 2), 'rencontre', 'le Maître'); verifier('le niveau se termine', !!e?.fini); },
  plumes() {
    const a = atteindre(pose(52, 5, 1), { x: 40, h: 8 });
    verifier('plume 1', !!a && !!atteindre(a, { x: 34.2, h: 9.5 }));
    verifier('plume 2', !!atteindre(pose(105, 13, 2), { x: 84.5, h: 13 }));
    const p3 = atteindre(pose(155, 17, 2), { x: 166.8, h: 12 });
    verifier('plume 3', !!p3);
    verifier('retour depuis la plume 3', !!p3 && !!atteindre(p3, { x: 181, h: 24 }));
  },
  verrous() {
    bloque('trou 1 infranchissable sans battre des ailes', pose(52, 5, 0), { x: 62.3, h: 5 }, 60, (f) => { f.lecon = 0; });
    bloque('grand trou infranchissable sans planer', pose(111, 13, 1), { x: 125.6, h: 10 }, 60, (f) => { f.lecon = 1; });
  },
  vide: () => bloque('grand vide infranchissable sans voler', pose(183, 24, 2), { x: 259, h: 30 }, 160, (f) => { f.vol = false; }),
  limites() {
    const e = Object.assign(pose(262, 30, 2), { vol: true, x: 255 * T, y: -33 * T, auSol: false });
    let hors = false;
    for (let i = 0; i < 120 * 30; i++) { M.avancer(e, { dir: 1, saut: true, appui: i % 20 === 0 }, DT, () => {}); hors ||= e.x > 282 * T || e.y < -43 * T; }
    verifier('impossible de sortir du niveau en volant', !hors);
    for (let i = 0; i < 120 * 30 && !e.fini; i++) M.avancer(e, { dir: 1, saut: false, appui: false }, DT, () => {});
    verifier('et on finit par se poser à l’école', e.fini);
  },
};

Object.assign(parties, {
  'n2-debut': () => suivre(M.creer(), 'colline', 'fond du puits'),
  'n2-milieu': () => suivre(pose(62, -5, 4), 'super champignon', 'entrée du clocher'),
  'n2-tour': () => suivre(pose(131.5, 3, 4), 'planche 1', 'planche 4'),
  'n2-tour-haut': () => suivre(pose(143, 17.8, 4), 'palier 1', 'palier 2'),
  'n2-trappes'() { // une fois la lanterne allumée, on ne retombe plus en bas du clocher
    const marcher = (x, h, lanterne, dir) => { const e = Object.assign(pose(x, h, 4), { lanterne, invincible: 99 }); let bas = h; for (let i = 0; i < 600; i++) { M.avancer(e, { dir }, DT, () => {}); bas = Math.min(bas, -e.y / T); } return bas; };
    verifier('trappe ouverte avant la lanterne', marcher(140.6, 20, 3, 1) < 18.5);
    verifier('première trappe fermée', marcher(139.6, 20, 4, 1) === 20);
    verifier('seconde trappe fermée', marcher(138, 29, 5, -1) === 29);
    const dessous = (x, h, lanterne) => Object.assign(pose(x, h, 4), { lanterne });
    verifier('remonter au travers de la première', !!atteindre(dessous(143, 17.8, 4), { x: 143.5, h: 20 }));
    verifier('continuer vers le second palier', !!atteindre(dessous(139.6, 20, 4), { x: 138, h: 29 }));
    verifier('redescendre en piqué', !!atteindre(dessous(145, 20, 4), { x: 143, h: 17.8 }));
  },
  'n2-fin'() {
    const haut = atteindre(pose(138, 29, 4), { x: 133, h: 40.5 }, { arrivee: (f) => -f.y / T > 40 });
    verifier('haut du courant d’air', !!haut);
    const e = haut && atteindre(haut, { x: 143, h: 36 }, { tours: 60, arrivee: (f) => f.cloche });
    verifier('la cloche sonne', !!e);
    if (e) { const f = atteindre(e, { x: 206, h: 36 }, { tours: 400, arrivee: (g) => g.x > 150 * T }); verifier('sortie par le toit', !!f);
      const g = f && atteindre(f, { x: 213, h: 34 }, { arrivee: (q) => q.fini }); verifier('le niveau se termine', !!g); }
  },
  'n2-plumes'() {
    const a = atteindre(pose(48, -5, 4), { x: 51.5, h: -8 });
    verifier('plume 1', !!a?.plumes[0] || (!!a && !!atteindre(a, { x: 51.5, h: -8 }, { arrivee: (f) => f.plumes[0] })));
    verifier('retour depuis la plume 1', !!a && !!atteindre(a, { x: 55, h: -5 }));
    verifier('plume 2', !!atteindre(pose(69.5, 5, 4), { x: 45.5, h: 7 }, { arrivee: (f) => f.plumes[1] }));
    verifier('plume 3', !!atteindre(pose(138, 29, 4), { x: 131, h: 39.5 }, { arrivee: (f) => f.plumes[2] }));
  },
  'n2-verrou-plancher'() {
    bloque('plancher et falaise infranchissables sans piqué', pose(39, 1, 2), { x: 52, h: -3 }, 45, (f) => { f.lecon = 2; });
  },
  'n2-verrou-puits'() {
    bloque('puits infranchissable sans piqué', pose(62, -5, 2), { x: 69.5, h: 5 }, 45, (f) => { f.lecon = 2; });
  },
  'n2-vent'() {
    M.N.souffles.length = 0;
    bloque('ravin infranchissable sans la bourrasque', pose(83, 5, 4), { x: 111.5, h: 3 }, 60);
  },
});

// Plane tout droit, ailes ouvertes, jusqu'au sol ; null en cas de chute ou de blessure.
function planer(depart, dir) {
  const e = cloner(depart); let perdu = false;
  for (let i = 0; i < 120 * 12 && !perdu; i++) {
    M.avancer(e, { dir, saut: true, appui: false }, DT, (n) => { if (n === 'chute' || n === 'blesse') perdu = true; });
    if (e.auSol) return perdu ? null : e;
  }
  return null;
}
const placer = (x, h, lecon, plus) => Object.assign(pose(x, h, lecon), plus);
Object.assign(parties, {
  'n3-debut': () => suivre(M.creer(), 'lac gelé', 'pont de cristal'),
  'n3-grotte': () => suivre(pose(72.3, 7, 5), 'stalactites', 'trappe de glace'),
  'n3-pont': () => suivre(pose(111.5, -2, 5), 'pont souterrain', 'bord du ravin'),
  'n3-fin'() { verifier('le niveau se termine', !!suivre(pose(165, 12, 5), 'traversée finale', 'corbeau')?.fini); },
  'n3-plume1'() {
    const a = atteindre(pose(38.5, 0, 4), { x: 41.5, h: -3 }, { arrivee: (f) => f.plumes[0] });
    verifier('plume 1 et retour', !!a && !!atteindre(a, { x: 44.5, h: 3 }));
  },
  'n3-plume2': () => verifier('plume 2', !!atteindre(pose(147, -2, 5), { x: 141.2, h: 13 }, { arrivee: (f) => f.plumes[1] })),
  'n3-plume3'() {
    const a = atteindre(pose(165, 12, 5), { x: 177.7, h: 9 }, { arrivee: (f) => f.plumes[2] });
    verifier('plume 3', !!a); verifier('retour depuis la plume 3', !!a && !!atteindre(a, { x: 199, h: 21 }));
  },
  'n3-verrou1': () => bloque('ravin infranchissable sans hululer', pose(56, 3, 4), { x: 72.3, h: 7 }, 45, (f) => { f.lecon = 4; }),
  'n3-verrou2': () => bloque('gouffre infranchissable sans hululer', pose(112, -2, 4), { x: 135, h: -2 }, 45, (f) => { f.lecon = 4; }),
  'n4-debut'() {
    const a = suivre(M.creer(), 'bord du premier vent', 'bord du premier vent');
    const b = a && atteindre(a, { x: 17.5, h: 12 }, { arrivee: (f) => f.x > 16 * T && -f.y / T > 11 });
    verifier('montée du premier vent', !!b);
    const c = b && planer(b, 1);
    verifier('traversée du premier vent', !!c && c.y === -8 * T);
    if (c) suivre(c, 'entrée du couloir', 'couloir de ronces');
  },
  'n4-tour': () => suivre(pose(63.4, 8, 5), 'branche', 'super rebond'),
  'n4-verrou1': () => bloque('ronces infranchissables sans hululer', pose(42.5, 8, 4), { x: 63.4, h: 8 }, 45, (f) => { f.lecon = 4; }),
  'n4-verrou2': () => bloque('mur infranchissable sans piqué', pose(96, 22, 2), { x: 103.6, h: 33 }, 45, (f) => { f.lecon = 2; }),
  'n4-plume1'() {
    const a = atteindre(pose(75.2, 14, 5), { x: 80.2, h: 24 }, { arrivee: (f) => -f.y / T > 26 });
    verifier('plume 1 : haut du vent', !!a);
    const b = a && planer(a, -1);
    verifier('plume 1 : toit', !!b && b.x < 66 * T && b.y === -20 * T);
    verifier('plume 1', !!b && !!atteindre(b, { x: 50, h: 20 }, { arrivee: (f) => f.plumes[0], tours: 60 }));
  },
  'n4-plume2'() {
    const a = atteindre(pose(90, 22, 5), { x: 93.5, h: 19 }, { arrivee: (f) => f.plumes[1] });
    verifier('plume 2 et retour', !!a && !!atteindre(a, { x: 96.5, h: 22 }));
  },
  'n4-retour'() {
    const e = placer(122, 33, 5, { vol: true, vaincu: true }); e.boss.etat = 'vaincu'; e.boss.pv = 0;
    verifier('plume 3', !!atteindre(e, { x: 136, h: 50 }, { arrivee: (f) => f.plumes[2] }));
    const f = atteindre(e, { x: 140, h: 52 }, { arrivee: (g) => g.x > 138 * T });
    verifier('sortie de l’arène', !!f);
    verifier('le niveau se termine', !!f && !!atteindre(f, { x: 192, h: 40 }, { arrivee: (g) => g.fini, tours: 400 }));
  },
  // Un joueur simple affronte le Roi Corbeau : esquive, hulule, pique.
  'n4-boss'() {
    for (const [nom, hulule] of [['le Roi Corbeau est battu', true], ['l’ombre le protège si on ne hulule pas', false]]) {
      const e = pose(106, 33, 5), J = {}, dire = (n) => { J[n] = (J[n] || 0) + 1; };
      let avant = false, hou = -9;
      for (let i = 0; i < 120 * 150 && !e.vaincu; i++) {
        const b = e.boss, dx = b.x - e.x; let dir = 0, saut = false, bas = false, h = false;
        if (b.etat === 'attente') dir = 1;
        else if (b.etat === 'charge' || b.etat === 'annonce') {
          // on s'écarte du bord d'où il part, puis on saute par-dessus
          const milieu = 122 * T; if (Math.abs(milieu - e.x) > 60 && b.etat === 'annonce') dir = Math.sign(milieu - e.x);
          saut = b.etat === 'charge' && dx * b.dir < 0 && Math.abs(dx) < 230;
        } else if (b.etat === 'assomme') {
          if (hulule && b.ombre && e.t - hou > 1 && Math.abs(dx) < 360) { h = true; hou = e.t; }
          if (Math.abs(dx) > 24) dir = Math.sign(dx);
          saut = Math.abs(dx) < 130 && e.vy <= 0; bas = !e.auSol && Math.abs(dx) < 40 && -(e.y - b.y) > 95;
        } else { const q = b.plumes.find((p) => Math.abs(p.x - e.x) < 60); if (q) dir = q.x > e.x ? -1 : 1; if (e.x < 111 * T) dir = 1; if (e.x > 133 * T) dir = -1; }
        M.avancer(e, { dir, saut, appui: saut && !avant, bas, hou: h }, DT, dire); avant = saut;
      }
      const ok = hulule ? e.vaincu : !e.vaincu && e.boss.pv === 2;
      verifier(`${nom} (${e.t.toFixed(0)} s, blessures ${J.blesse || 0}, évanouissements ${J.evanoui || 0})`, ok);
    }
  },
});

Object.assign(parties, {
  'n7-puits': () => suivre(M.creer(), 'corniche du puits', 'page 8'),
  'n7-nuit': () => suivre(pose(31, -20, 8), 'première lanterne vivante', 'première coquille'),
  'n7-caverne': () => suivre(pose(60, -22, 8), 'grande caverne', 'grande caverne'),
  'n7-coquilles': () => suivre(pose(93.6, -30, 8), 'trois coquilles', 'gouffre'),
  'n7-gouffre': () => suivre(pose(128, -31, 8), 'fond du gouffre', 'boyau'),
  'n7-boyau': () => suivre(pose(165.2, -42, 8), 'dernière coquille', 'dernière coquille'),
  'n7-fin'() { // la baleine se réveille quelle que soit la hauteur, sans se poser ni hululer
    for (const h of [-23, -30, -36, -41.9]) {
      const e = Object.assign(pose(200, h, 8), { auSol: false });
      for (let i = 0; i < 120 * 6 && !e.fini; i++) M.avancer(e, { dir: 1, saut: e.y > -h * T, appui: false }, DT, () => {});
      verifier(`la baleine se réveille à la hauteur ${h}`, e.fini);
    }
  },
  'n7-nage'() { // remonter juste après avoir plongé ne catapulte plus Plumo
    const e = Object.assign(pose(75, -20, 8), { auSol: false, invincible: 99 }); let vite = 0;
    for (let i = 0; i < 240; i++) { M.avancer(e, { dir: 0, bas: i === 1, basTenu: i < 60, appui: i === 61, saut: i > 60 }, DT, () => {}); vite = Math.min(vite, e.vy); }
    verifier(`montée douce (${Math.round(-vite)} px/s au plus)`, vite < -200 && vite > -300);
  },
  'n7-plume1': () => plumeRetour(0, [66, -30], [58.6, -29], [70, -30]),
  'n7-plume2': () => plumeRetour(1, [138, -31], [150, -21], [150, -35]),
  'n7-plume3': () => plumeRetour(2, [190, -42], [193, -22], [200, -42]),
  'n7-verrou': () => bloque('coquille infranchissable sans hululer', pose(52, -20, 4), { x: 60, h: -22 }, 45, (f) => { f.lecon = 4; }),
  // Rester devant un poisson-lanterne blesse ; hululer d'abord protège
  'n7-lanterne'() {
    for (const [nom, hou, attendu] of [['il attaque qui s’approche', false, true], ['un hululement l’effraie', true, false]]) {
      const e = pose(38, -20, 8); Object.assign(e, { y: 17 * T, auSol: false }); let blesse = false;
      for (let i = 0; i < 120 * 3.5; i++) M.avancer(e, { dir: 1, saut: e.y > 17.2 * T, appui: false, hou: hou && i === 5 }, DT, (n) => { if (n === 'blesse') blesse = true; });
      verifier(nom, blesse === attendu);
    }
  },
});
const phase8 = (x, h, phase, plus = {}) => Object.assign(pose(x, h, 8), { phase }, plus);
Object.assign(parties, {
  'n8-dos'() { // tout le premier acte, sans une blessure
    let e = atteindre(M.creer(), { x: 23, h: 4 }); verifier('monter sur son dos', !!e);
    M.N.baleine.eclats.forEach((x, i) => {
      e = e && atteindre(e, { x, h: 7 }, { faisceau: 300, arrivee: (f) => f.eclats[i] <= 0 }); verifier(`éclat ${i + 1}`, !!e);
    });
    verifier('avalé', e?.phase === 1 && e.y > 40 * T);
  },
  'n8-ventre'() {
    let e = atteindre(phase8(102.5, -47, 1), { x: 113, h: -47 }); verifier('première côte', !!e);
    e = e && atteindre(e, { x: 127, h: -44.5 }); verifier('seconde côte', !!e);
    e = e && atteindre(e, { x: 138, h: -48 }, { arrivee: (f) => f.phase === 2 }); verifier('la lune', !!e);
  },
  'n8-echos'() {
    let e = phase8(141.5, -60, 2);
    for (const [i, x, h] of [[1, 145, -57], [0, 131, -57], [2, 138, -42]]) { e = e && atteindre(e, { x, h }, { tours: 200, arrivee: (f) => f.phase === 3 || f.echos[i] > 0 }); verifier(`écho ${i + 1}`, !!e); }
    verifier('les trois chantent ensemble', e?.phase === 3);
  },
  'n8-geyser'() {
    const e = atteindre(phase8(141.5, -60, 3, { portes: [Infinity] }), { x: 156, h: 60 }, { tours: 260, faisceau: 300, arrivee: (f) => f.vaincu }); verifier('le geyser, sans une blessure', !!e);
    const f = e && atteindre(e, { x: 224, h: 58 }, { tours: 260, faisceau: 300, arrivee: (g) => g.fini }); verifier('le niveau se termine', !!f);
  },
  'n8-plume1': () => verifier('plume 1', !!atteindre(M.creer(), { x: 36, h: -11 }, { arrivee: (f) => f.plumes[0] })),
  'n8-plume2'() { const a = atteindre(phase8(113, -47, 1), { x: 124.8, h: -59 }, { arrivee: (f) => f.plumes[1] }); verifier('plume 2', !!a); verifier('retour depuis la plume 2', !!a && !!atteindre(a, { x: 127, h: -44.5 })); },
  'n8-plume3': () => verifier('plume 3', !!atteindre(phase8(165, 60, 4, { vol: true, vaincu: true, auSol: false }), { x: 188, h: 75 }, { arrivee: (f) => f.plumes[2] })),
  'n8-verrou'() { M.N.hic = null; bloque('seconde côte infranchissable sans le hoquet', phase8(113, -47, 1), { x: 127, h: -44.5 }, 60); },
  // Trois cœurs perdus dans le geyser : on repart de la dernière lanterne, et le geyser jaillit toujours
  'n8-rechute'() {
    const e = phase8(156, 0, 3, { portes: [Infinity], lanterne: 3, coeurs: 1, auSol: false }); let evanoui = false;
    for (let i = 0; i < 120 * 60 && !evanoui; i++) { e.y = Math.max(e.y, -29 * T); M.avancer(e, { dir: 0, saut: false, appui: false }, DT, (n) => { if (n === 'evanoui') evanoui = true; }); }
    verifier('évanoui, puis de retour près de la lune', evanoui && e.y === 60 * T && e.phase === 3 && e.portes[0] > 0);
  },
});
function plumeRetour(i, de, but, retour) {
  const a = atteindre(pose(...de, 8), { x: but[0], h: but[1] }, { arrivee: (f) => f.plumes[i] });
  verifier(`plume ${i + 1}`, !!a); verifier(`retour depuis la plume ${i + 1}`, !!a && !!atteindre(a, { x: retour[0], h: retour[1] }));
}
Object.assign(parties, {
  'n6-iles': () => suivre(M.creer(), 'bord du rivage', 'bord de la rivière'),
  'n6-riviere': () => suivre(pose(59, 8, 7), 'courant porteur', 'courant porteur'),
  'n6-tunnel': () => suivre(pose(97, 13, 7), 'courant renversé', 'bord des bulles'),
  // Un joueur simple entre dans la bulle, attend d'être en haut, puis saute : la recherche, elle, fonce droit contre la falaise
  'n6-bulle'() {
    const a = atteindre(pose(132, 13, 7), { x: 136.5, h: 14 }, { arrivee: (f) => f.bulle >= 0 });
    verifier('entrée dans la bulle', !!a);
    let blesse = false;
    for (let i = 0; a && i < 120 * 12 && !(a.auSol && a.x > 141 * T); i++) {
      const sort = a.bulle >= 0 && -a.y / T > 23.5, libre = a.bulle < 0;
      M.avancer(a, { dir: sort || libre ? 1 : 0, saut: sort || libre, appui: sort }, DT, (n) => { if (n === 'blesse' || n === 'chute') blesse = true; });
    }
    verifier('bulle montante', !!a && !blesse && a.auSol && a.y === -24 * T);
  },
  'n6-bulles': () => suivre(pose(145, 24, 7), 'de bulle en bulle', 'bord du grand bond'),
  'n6-fin'() { verifier('le niveau se termine', !!suivre(pose(191, 30, 7), 'grand bond', 'corbeau')?.fini); },
  'n6-plumes'() {
    for (const [i, x, h, bx, bh, rx, rh] of [[0, 34, 11, 34.5, 20, 45, 8], [1, 92.6, 13, 76, 12.5, 92.6, 13], [2, 132, 13, 136.5, 30, 142.4, 24]]) {
      const a = atteindre(pose(x, h, 7), { x: bx, h: bh }, { arrivee: (f) => f.plumes[i] });
      verifier(`plume ${i + 1}`, !!a); verifier(`retour depuis la plume ${i + 1}`, !!a && !!atteindre(a, { x: rx, h: rh }));
    }
  },
  'n6-verrou-poids'() { M.N.apesanteur = []; bloque('îlot haut infranchissable avec tout son poids', pose(22, 5, 7), { x: 34, h: 11 }, 60); },
  'n6-verrou-courant'() { M.N.hic = null; bloque('tunnel infranchissable sans le hoquet', pose(97, 13, 7), { x: 124.6, h: 13 }, 80); },
  'n6-verrou-bulles'() { M.bulles.length = 0; bloque('falaise infranchissable sans bulle', pose(132, 13, 7), { x: 142.4, h: 24 }, 60); },
  'n6-verrou-bond': () => bloque('dernier îlot infranchissable sans le bond', pose(191, 30, 6), { x: 208.6, h: 45 }, 80, (f) => { f.lecon = 6; }),
});
Object.assign(parties, {
  'n5-debut': () => suivre(M.creer(), 'rivage', 'page 7'),
  'n5-bond': () => suivre(pose(66, 0, 7), 'corniche', 'bord de la marée'),
  'n5-maree': () => suivre(pose(95, 5, 7), 'bassin à marée', 'bord des gouttes'),
  'n5-gouttes': () => suivre(pose(119, 9.5, 7), 'gouttes', 'bord du récif'),
  'n5-fin'() { verifier('le niveau se termine', !!suivre(pose(162, 15, 7), 'récif', 'corbeau')?.fini); },
  'n5-plumes'() {
    for (const [i, x, h, bx, bh, rx, rh] of [[0, 52, -5, 58.4, -8, 61, 0], [1, 71, 0, 76, 6, 85.5, 5], [2, 162, 15, 184.4, 7, 200.5, 19]]) {
      const a = atteindre(pose(x, h, 7), { x: bx, h: bh }, { arrivee: (f) => f.plumes[i] });
      verifier(`plume ${i + 1}`, !!a); verifier(`retour depuis la plume ${i + 1}`, !!a && !!atteindre(a, { x: rx, h: rh }));
    }
  },
  'n5-verrou-bond': () => bloque('corniche infranchissable sans le bond', pose(71, 0, 6), { x: 85.5, h: 5 }, 60, (f) => { f.lecon = 6; }),
  'n5-verrou-maree'() { M.N.hic = null; bloque('falaise infranchissable sans la marée', pose(95, 5, 7), { x: 109.5, h: 9.5 }, 60); },
});
Object.assign(parties, {
  'essai-bassins': () => suivre(M.creer(), 'rive du bassin', 'bord du vide'),
  'essai-gouttes': () => suivre(pose(53, 5, 5), 'après les gouttes', 'bord des méduses'),
  'essai-meduses'() { verifier('la zone d’essai se termine', !!suivre(pose(97, 13, 5), 'île finale', 'île finale')?.fini); },
  'essai-verrou': () => bloque('corniche infranchissable sans bond', pose(31, 0, 5), { x: 45.5, h: 5 }, 60, (f) => { f.elan = 0; }),
  'essai-plumes'() {
    for (const [i, x, h, bx, bh] of [[0, 31, 0, 38, -7], [1, 53, 5, 70, 16.5], [2, 97, 13, 112, 9.5]])
      verifier(`plume ${i + 1}`, !!atteindre(pose(x, h, 5), { x: bx, h: bh }, { arrivee: (f) => f.plumes[i] }));
  },
});

// Niveau 9 : pour les énigmes, le but est loin des chemins ; on avance donc de croisement en croisement.
const par = (e, points) => { for (const [nom, x, h, arrivee] of points) { const f = atteindre(e, { x, h }, arrivee ? { arrivee } : {}); if (!verifier(nom, !!f)) return null; e = f; } return e; };
const en = (x0, x1, h0, h1) => (f) => f.x > x0 * T && f.x < x1 * T && -f.y > h0 * T && -f.y < h1 * T;
const tourner = (e, dire = () => {}) => { M.avancer(e, { dir: 0, hou: true }, DT, dire); for (let i = 0; i < 120; i++) M.avancer(e, { dir: 0 }, DT, dire); return e; };
Object.assign(parties, {
  'n9-debut': () => suivre(M.creer(), 'bord du grand vent', 'avant les rafales'),
  'n9-rafales': () => suivre(pose(63, 11, 9), 'premier rocher', 'après les rafales'),
  'n9-salle': () => par(pose(98, 11, 9), [['bonne galerie', 112, 22.6, en(110, 118, 21, 25)], ['sortie de la salle', 126, 21]]),
  'n9-salle-retours'() {
    for (const [nom, x, h, d] of [['galerie du bas', 117, 12, en(114, 118, 11, 14)], ['galerie du milieu', 117, 17, en(114, 118, 16, 19)]]) par(pose(104, 11, 9), [[nom, x, h, d], [`${nom} : retour à l’entrée`, 98, 11]]);
    // garder les ailes ouvertes sans rien faire d'autre ramène dehors, devant l'entrée
    const e = pose(105.7, 11, 9); let min = 999; for (let i = 0; i < 120 * 9; i++) { M.avancer(e, { dir: 0, saut: true, appui: i === 0 }, DT, () => {}); min = Math.min(min, e.x / T); }
    verifier('la colonne laissée à elle-même ramène à l’entrée', min < 97 && e.coeurs === 3);
  },
  'n9-girouette'() {
    const a = pose(131, 21, 9); par(a, [['le vent tombe', 148, 11, en(146, 150, 10, 12.5)], ['retour vers la girouette', 134, 21]]);
    par(tourner(pose(131, 21, 9)), [['le vent monte', 152.5, 33]]);
  },
  'n9-girouette-verrou'() { bloque('falaise infranchissable sans tourner la girouette', pose(140, 10, 9), { x: 152.5, h: 33 }, 110, (f) => { f.girouettes[0] = 0; }); },
  'n9-traversee': () => par(tourner(pose(157, 33, 9)), [['traversée', 186.5, 33]]),
  'n9-traversee-verrou'() { bloque('gouffre infranchissable vent contraire', pose(157, 33, 9), { x: 186.5, h: 33 }, 80, (f) => { f.girouettes[1] = 0; }); },
  'n9-croises'() {
    const e = tourner(pose(187, 33, 9)); verifier('une seule girouette tourne à la fois', e.girouettes[2] === 1 && e.girouettes[3] === 0);
    e.girouettes[3] = 1; e.x = 204 * T; e.surX = e.x;
    const f = par(e, [['descente', 212, 24, en(210, 222, 22, 25)], ['remontée', 224, 34, en(222, 226, 31, 36)], ['sortie', 238, 31]]); verifier('le niveau se termine', !!f && !!atteindre(f, { x: 247, h: 31 }, { arrivee: (q) => q.fini }));
  },
  'n9-croises-retours'() {
    for (const [nom, a, b, pts] of [['les deux au départ', 0, 0, [['en haut', 218, 46, en(214, 222, 44, 48)], ['au fond', 224, 13]]], ['bas puis bas', 1, 0, [['en bas', 218, 23, en(214, 222, 22, 26)], ['au fond', 224, 13]]]]) {
      const e = Object.assign(pose(204, 33, 9)); e.girouettes[2] = a; e.girouettes[3] = b; console.log(`(${nom})`); par(e, [...pts, ['retour aux girouettes', 188, 33]]);
    }
  },
  'n9-croises-haut'() { // haut puis haut : ailes ouvertes, le vent ramène tout seul aux girouettes
    const e = pose(204, 33, 9); e.girouettes[3] = 1; let haut = 0;
    for (let i = 0; i < 120 * 25 && !(haut > 50 && e.auSol); i++) { M.avancer(e, { dir: e.x < 206 * T && haut < 40 ? 1 : 0, saut: true, appui: i === 0 }, DT, () => {}); haut = Math.max(haut, -e.y / T); }
    verifier('le vent du haut ramène à la corniche', haut > 50 && e.auSol && e.coeurs === 3 && e.y === -33 * T && !!atteindre(e, { x: 188, h: 33 }));
  },
  ...Object.fromEntries([[0, 0], [1, 0], [0, 1]].map(([a, b], i) => [`n9-croises-verrou${i + 1}`, () => { const e = pose(224, 13, 9); const fixer = (f) => { f.girouettes[2] = a; f.girouettes[3] = b; }; fixer(e);
    if (b) { e.x = 218 * T; e.y = -44 * T; } bloque(`sortie fermée avec les girouettes ${a}${b}`, e, { x: 238, h: 31 }, 90, fixer); }])),
  'n9-plumes'() {
    par(pose(104, 11, 9), [['plume 1', 119.5, 7.2, (f) => f.plumes[0]], ['retour depuis la plume 1', 98, 11]]);
    par(pose(148, 10, 9), [['plume 2', 142.5, 11.6, (f) => f.plumes[1]], ['retour depuis la plume 2', 134, 21]]);
    par(pose(204, 33, 9), [['plume 3', 218, 46, (f) => f.plumes[2]], ['retour depuis la plume 3', 188, 33]]);
  },
});

// Difficulté du parcours : un joueur qui réagit avec 0,3 s de retard et se laisse parfois distraire
function maladroit(sections) {
    let graine = 11; const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
    for (const [nom, x0, h0, x1, maxi] of sections) {
      let coups = 0, chutes = 0, arrives = 0; const ESSAIS = 40;
      for (let essai = 0; essai < ESSAIS; essai++) {
        const e = pose(x0, h0, 9), file = Array.from({ length: 6 }, () => ({ dir: 0 })); e.t = alea() * 30;
        let joue = { dir: 0 }, avant = false, distrait = 0, tenu = { n: 0 }, fini = false;
        for (let i = 0; i < 120 * 70 && !fini; i++) {
          if (i % 6 === 0) {
            const a = { dir: 1, saut: false }, devant = (x, d) => x > e.x - 20 && x - e.x < d, h = -e.y / T;
            if (e.corde >= 0) { const q = M.noeud(e.corde, e.t), r = M.noeud(e.corde, e.t - 0.05); a.saut = q.x > q.ax - 10 && q.x > r.x && !avant; }
            else {
              const proche = (d) => M.N.tonneaux.some((_, k) => M.tonneauxDe(k, e.t).some((q) => devant(q.x, d) && q.y - e.y < 60 && q.y - e.y > -170))
                || M.N.canons.some((_, k) => { const q = M.canon(k, e.t).boulet; return q && devant(q.x, d * 1.3) && q.y > e.y - 70 && q.y < e.y + 10; })
                || M.N.ennemis.some((_, k) => { const m = M.ennemi(k, e.t); return !e.morts[k] && devant(m.x, d * 0.65) && Math.abs(m.y - e.y) < 50; }), danger = proche(170);
              if (proche(330)) a.dir = 0;
              const appuiSous = (x) => M.sols.some((s) => x > s.x && x < s.x + s.w && s.y >= e.y - 4 && s.y < e.y + 6 * T);
              const mur = M.sols.some((s) => s.x > e.x && s.x - e.x < 70 && s.y < e.y - 4 && s.y + s.h > e.y - 30);
              const vide = !appuiSous(e.x + 60);
              if (vide && e.auSol) { const k = M.N.cordes.findIndex((c) => c[0] * T > e.x); if (k >= 0 && h > 2) { const q = M.noeud(k, e.t + 0.6); a.dir = q.x < q.ax - 60 || e.x < q.ax - 420 ? 1 : 0; a.saut = q.x < q.ax - 90; if (!a.saut) a.dir = 0; } else a.saut = true; }
              else if (danger || mur) a.saut = true;
              if (!e.auSol && (tenu.n > 0 || vide)) a.saut = !(e.vy > 60 && e.ailes > 0 && avant) ;
              tenu.n = a.saut ? 6 : tenu.n - 1;
            }
            if (e.auSol && a.saut && (tenu.sol = (tenu.sol || 0) + 1) > 8) { a.saut = false; tenu.sol = 0; } // il relâche avant de ressauter
            if (distrait-- > 0) a.dir = 0; else if (alea() < 0.015) distrait = 8;
            file.push(a); joue = file.shift();
          }
          M.avancer(e, { dir: joue.dir, saut: joue.saut, appui: joue.saut && !avant }, DT, (n) => {
            if (n === 'blesse') coups++; if (n === 'chute') chutes++;
            if (n === 'evanoui') e.coeurs = 3;
          }); avant = joue.saut;
          fini = e.auSol && e.x > x1 * T;
        }
        if (fini) arrives++;
      }
      verifier(`${nom} : ${arrives}/${ESSAIS} arrivées, ${(coups / ESSAIS).toFixed(1)} blessures et ${(chutes / ESSAIS).toFixed(1)} chutes en moyenne`, arrives >= ESSAIS * 0.9 && (coups + chutes) / ESSAIS <= maxi);
    }
}
Object.assign(parties, {
  'n11-poupe': () => suivre(M.creer(), 'après les tonneaux', 'avant les cordes'),
  'n11-cordes': () => par(pose(60, 3, 9), [['première corde', 67, 5, (f) => f.corde === 0], ['deuxième corde', 75.5, 5, (f) => f.corde === 1], ['troisième corde', 84, 5, (f) => f.corde === 2], ['après les cordes', 91.5, 3]]),
  'n11-cordes-verrou'() { bloque('vide infranchissable sans les cordes', pose(60, 3, 9), { x: 91.5, h: 3 }, 90, (f) => { f.corde = -1; f.lache = 1; }); },
  'n11-grand-pont': () => suivre(pose(91.5, 3, 9), 'premier trou', 'pied du mât'),
  'n11-cale': () => par(pose(100, -2, 9), [['sortie de la cale', 119, 3]]),
  'n11-mat': () => suivre(pose(131.8, 3, 9), 'milieu du mât', 'la proue'),
  'n11-mat-verrou'() { bloque('mât infranchissable sans tourner la girouette', pose(132.5, 12, 9), { x: 140.8, h: 28 }, 70, (f) => { f.girouettes[0] = 0; }); },
  'n11-plumes'() {
    par(pose(60, 3, 9), [['plume 1', 75.5, 8.6, (f) => f.plumes[0]], ['retour depuis la plume 1', 91.5, 3]]);
    par(pose(103, 3, 9), [['plume 2', 99.2, -1.1, (f) => f.plumes[1]], ['retour depuis la plume 2', 119, 3]]);
    par(tourner(pose(132.5, 12, 9)), [['plume 3', 127.6, 22.6, (f) => f.plumes[2]], ['retour depuis la plume 3', 140.8, 28]]);
  },
  'n11-maladroit': () => maladroit([['la poupe', 1.5, 0, 31, 1.5], ['les canons', 31, 3, 59.5, 2], ['les cordes', 60, 3, 90.5, 2], ['le grand pont', 91.5, 3, 130.5, 2.5]]),
  // Un joueur lent (0,35 s de retard) et distrait : le perroquet doit être battu sans trop de casse ; sans hululer, jamais
  'n11-perroquet'() {
    let graine = 7; const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
    let coups = 0, retours = 0, gagnes = 0, temps = 0; const ESSAIS = 12;
    for (let essai = 0; essai <= ESSAIS; essai++) {
      const muet = essai === ESSAIS, e = pose(145, 6, 9), file = Array.from({ length: 7 }, () => ({ dir: 0 })); let avant = false, hou = -9, J = {}, distrait = 0;
      for (let i = 0; i < 120 * (muet ? 60 : 260) && !e.fini; i++) {
        if (i % 6 === 0) {
          const b = e.boss, dx = b.x - e.x, a = { dir: 0, saut: false, hou: false }, milieu = 165 * T;
          const danger = b.plumes.find((q) => q.t > 0.9 && (q.x - e.x) * q.vx < 0 && Math.abs(q.x - e.x) < (q.genre === 'boulet' ? 190 : 150));
          if (b.etat === 'attente') a.dir = 1;
          else if (danger) { a.saut = true; a.dir = 0; }
          else if (b.etat === 'annonce' && !muet && b.t > 0.5 && e.t - hou > 0.9) { a.hou = true; hou = e.t; }
          else if (b.etat === 'plonge') a.dir = -Math.sign(dx) || 1;
          else if (b.etat === 'etourdi') { if (Math.abs(dx) > 20) a.dir = Math.sign(dx); a.saut = Math.abs(dx) < 110 && e.vy <= 0; }
          else if (Math.abs(e.x - milieu) > 4 * T) a.dir = Math.sign(milieu - e.x);
          if (distrait-- > 0) { a.dir = 0; a.saut = false; } else if (alea() < 0.02) distrait = 8;
          file.push(a);
          var joue = file.shift();
        }
        M.avancer(e, { dir: joue.dir, saut: joue.saut, appui: joue.saut && !avant, hou: joue.hou && i % 6 === 0 }, DT, (n) => { J[n] = (J[n] || 0) + 1; }); avant = joue.saut;
      }
      if (muet) { verifier('le perroquet est imbattable sans hululer', !e.vaincu && e.boss.pv === e.boss.total); continue; }
      coups += J.blesse || 0; retours += J.evanoui || 0; gagnes += e.fini ? 1 : 0; temps += e.t;
    }
    verifier(`perroquet battu ${gagnes} fois sur ${ESSAIS} : ${(coups / ESSAIS).toFixed(1)} blessures, ${(retours / ESSAIS).toFixed(1)} évanouissements, ${(temps / ESSAIS).toFixed(0)} s en moyenne`, gagnes === ESSAIS && retours / ESSAIS < 1.5);
  },
});

Object.assign(parties, {
  'n12-lanternes'() {
    for (const N of NIVEAUX.filter((n) => n.tonneaux)) {
      M.charger(N); const pres = N.lanternes.filter((l) => N.tonneaux.some((_, i) => { for (let t = 0; t < N.tonneaux[i].per; t += 0.02) if (M.tonneauxDe(i, t).some((q) => Math.abs(q.x / T - l.x) < 0.9 && Math.abs(-q.y / T - l.h) < 1)) return true; return false; }));
      verifier(`${N.nom} : aucun tonneau ne roule sur une lanterne ${pres.map((l) => l.x)}`, !pres.length);
    }
  },
  'n12-pont': () => suivre(M.creer(), 'haut de l’escalier', 'haut de l’escalier'),
  'n12-cordes': () => par(pose(28, 3, 9), [['première corde', 35, 5, (f) => f.corde === 0], ['deuxième corde', 43.5, 5, (f) => f.corde === 1], ['l’îlot', 51, 3], ['troisième corde', 59, 5, (f) => f.corde === 2], ['quatrième corde', 67.5, 5, (f) => f.corde === 3], ['pied du grand mât', 74.5, 3]]),
  'n12-mat': () => suivre(pose(74.5, 3, 9), 'première colonne de vent', 'première colonne de vent'),
  'n12-enigme'() {
    const V = { milieu: [86.6, 21], droite: [94.5, 21], gauche: [78, 26], haut: [78, 33], nid: [97, 30] };
    const etat = (v, a, b) => { const e = pose(...V[v], 9); e.girouettes = [1, a, b, 0]; return e; };
    // De chaque vergue, quelles girouettes tournent, partout où l'on peut se tenir ?
    for (const [v, x0, x1, attendu] of [['milieu', 84.8, 88.2, '11'], ['droite', 92.2, 96, '01'], ['gauche', 76, 80.5, '10'], ['haut', 76, 80, '00']])
      verifier(`un « hou » depuis ${v} tourne ${attendu}`, [0, 0.25, 0.5, 0.75, 1].every((k) => { const e = etat(v, 0, 0); e.x = (x0 + (x1 - x0) * k) * T; M.avancer(e, { dir: 0, hou: true }, DT, () => {}); return `${e.girouettes[1]}${e.girouettes[2]}` === attendu; }));
    const aller = (nom, e, v) => { const f = atteindre(e, { x: V[v][0], h: V[v][1] }, { arrivee: (q) => q.auSol && Math.abs(-q.y / T - V[v][1]) < 0.1 && Math.abs(q.x / T - V[v][0]) < 2 }); verifier(nom, !!f); return f; };
    const e = pose(98.6, 12, 9); e.girouettes = [1, 0, 0, 0];
    aller('de la halte à la vergue du milieu', e, 'milieu'); aller('du milieu à droite', etat('milieu', 1, 1), 'droite'); aller('de droite au milieu', etat('droite', 1, 0), 'milieu');
    aller('du milieu à gauche', etat('milieu', 1, 0), 'gauche'); aller('de gauche tout en haut', etat('gauche', 0, 0), 'haut'); aller('du haut au nid', etat('haut', 0, 0), 'nid');
    // Toute la solution d'une traite : milieu (hou), droite (hou), milieu, gauche (hou), haut, nid
    let f = e; const hou = () => { if (f) tourner(f); };
    f = aller('solution : milieu', f, 'milieu'); hou(); f = f && aller('solution : droite', f, 'droite'); hou(); f = f && aller('solution : retour au milieu', f, 'milieu'); f = f && aller('solution : gauche', f, 'gauche'); hou(); f = f && aller('solution : haut', f, 'haut'); f = f && aller('solution : nid', f, 'nid');
    for (const [v, a, b] of [['gauche', 0, 1], ['haut', 1, 0]]) aller(`retour depuis ${v} quand le vent est contraire`, etat(v, a, b), 'milieu');
  },
  ...Object.fromEntries([['la bleue jamais tournée', 1, 0, 0], ['la bleue toujours tournée', 1, 1, 0], ['la verte tournée', 2, 1, 1]].map(([nom, g, val, dep], i) => [`n12-enigme-verrou${i + 1}`, () => {
    const e = pose(86.6, 21, 9); e.girouettes = [1, 0, dep, 0]; const fixer = (f) => { f.girouettes[0] = 1; f.girouettes[g] = val; }; fixer(e); bloque(`nid fermé avec ${nom}`, e, { x: 97, h: 30 }, 110, fixer); }])),
  'n12-mat-verrou'() { bloque('mât infranchissable sans hululer', pose(86, 3, 9), { x: 98.6, h: 12 }, 60, (f) => { f.girouettes.fill(0); }); },
  'n12-vol': () => suivre(pose(97, 30, 9), 'le château arrière', 'le château arrière'),
  'n12-chateau': () => suivre(pose(140.5, 18, 9), 'haut du château', 'devant Nelson'),
  'n12-plumes'() {
    par(pose(28, 3, 9), [['plume 1', 39.3, 9, (f) => f.plumes[0]], ['retour depuis la plume 1', 51, 3]]);
    par(pose(86, 3, 9), [['porté par le vent', 90, 13, (f) => -f.y > 12.5 * T], ['plume 2', 78.5, 13, (f) => f.plumes[1]], ['retour depuis la plume 2', 86, 3]]);
    par(pose(163.5, 21, 9), [['plume 3', 166, 17.9, (f) => f.plumes[2]], ['retour depuis la plume 3', 186, 21]]);
  },
  'n12-nez-verrou'() { bloque('impossible de quitter le nid par les airs sans le nez', pose(80, 33, 9), { x: 140.5, h: 18 }, 90, (f) => { f.nez = false; }); },
  'n12-nez'() {
    for (const [nom, avec] of [['le duel commence avec le nez', true], ['sans le nez, Mirette le donne et le duel commence', false]]) {
      const e = pose(187, 21, 9), J = []; e.nez = avec;
      for (let i = 0; i < 240; i++) M.avancer(e, { dir: 1 }, DT, (n, d) => { if (n === 'duel') J.push(d.oubli); });
      verifier(nom, J.length === 1 && J[0] === !avec && e.nez);
    }
    // Partout où l'on se pose dans le nid, on prend le nez ; avant cela, sa girouette ne tourne pas
    verifier('le nez se prend partout dans le nid', Array.from({ length: 29 }, (_, i) => 94.8 + i * 0.25).every((x) => { const e = pose(x, 30, 9); M.avancer(e, { dir: 0 }, DT, () => {}); return e.nez; }));
    const g = pose(98, 34, 9), J = []; M.avancer(g, { dir: 0, hou: true }, DT, (n) => J.push(n)); verifier('girouette du nid coincée sans le nez', g.girouettes[3] === 0 && J.includes('coincee') && !g.nez);
  },
  'n12-maladroit': () => maladroit([['l’escalier', 1.5, 0, 28.5, 1.5], ['les cordes', 29, 3, 73, 3], ['le château arrière', 140.5, 18, 163, 1.5], ['la cale et les canons', 163.5, 21, 185.5, 2]]),
});

// Sans argument : toutes les parties en parallèle. Avec un nom : cette partie seule.
if (demande) parties[demande]();
else {
  const file = Object.keys(parties), ouvriers = Math.max(2, Math.min(10, availableParallelism() - 4));
  const lancer = (nom) => new Promise((r) => {
  execFile(process.execPath, [fileURLToPath(import.meta.url), nom], (err, sortie, erreurs) => {
    console.log(`--- ${nom}\n${sortie}${err && !sortie.includes('ECHEC') ? erreurs : ''}`); if (err) echecs++; r();
  });
  });
  await Promise.all(Array.from({ length: ouvriers }, async () => { while (file.length) await lancer(file.shift()); }));
}
process.exitCode = echecs ? 1 : 0;
