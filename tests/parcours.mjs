// Vérifie par recherche automatique que chaque étape du niveau est franchissable,
// et que les leçons sont bien nécessaires. Lancer : node tests/parcours.mjs
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import '../js/niveau1.js';
import '../js/niveau2.js';
import '../js/niveau3.js';
import '../js/niveau4.js';
import '../js/niveau5.js';
import '../js/niveau6.js';
import '../js/niveau7.js';
import '../js/niveau8.js';
import '../essais/nage.js'; // zone d'essai : parties essai-
import '../js/moteur.js';
const { MOTEUR: M, NIVEAUX } = globalThis, T = M.T, DT = 1 / 120;
for (const n of NIVEAUX) n.lucioles.length = 0; // inutiles ici
const demande = process.argv[2];
// Le préfixe d'une partie (n2-, n3-…) donne son niveau
const numero = demande?.startsWith('essai-') ? NIVEAUX.findIndex((n) => n.essai) + 1 : Number(demande?.match(/^n(\d)-/)?.[1] ?? 1);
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
      const cle = [f.x / 16 | 0, f.y / 16 | 0, f.vy / 120 | 0, f.ailes, f.auSol, f.pique, f.elan > 0, f.bond > 0, f.bulle, f.phase, f.eclats.join(''), f.echos.map((v) => (v > 0 ? 1 : 0)).join(''), f.portes.map((v) => (v > 0 ? 1 : 0)).join(''), f.fuite.map((v) => (v > 1 ? 1 : 0)).join(''), f.cloche, f.perces.join(''), f.cristaux.map((v) => (v > 1 ? 1 : 0)).join('')].join();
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
