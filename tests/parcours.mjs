// Vérifie par recherche automatique que chaque étape du niveau est franchissable,
// et que les leçons sont bien nécessaires. Lancer : node tests/parcours.mjs
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import '../js/niveau1.js';
import '../js/niveau2.js';
import '../js/niveau3.js';
import '../js/niveau4.js';
import '../js/moteur.js';
const { MOTEUR: M, NIVEAUX } = globalThis, T = M.T, DT = 1 / 120;
for (const n of NIVEAUX) n.lucioles.length = 0; // inutiles ici
const demande = process.argv[2];
// Le préfixe d'une partie (n2-, n3-…) donne son niveau
const numero = Number(demande?.match(/^n(\d)-/)?.[1] ?? 1);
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
        M.avancer(f, { dir: a.dir, saut: a.s === 'appui' || a.s === 'tenu', appui: a.s === 'appui' && i === 0, bas: a.s === 'pique' && i === 0, hou: a.s === 'hou' && i === 0 }, DT, dire);
        if (verrou) verrou(f);
        if (!perdu && (arrivee ? arrivee(f) : f.auSol && dist(f) < 1.2)) return f;
      }
      if (perdu) continue;
      const cle = [f.x / 16 | 0, f.y / 16 | 0, f.vy / 120 | 0, f.ailes, f.auSol, f.pique, f.cloche, f.perces.join(''), f.cristaux.map((v) => (v > 1 ? 1 : 0)).join('')].join();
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

const etapes = numero === 3 ? [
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
