// Niveau 9 : Les Bourrasques (Vol 3). Mêmes unités que le niveau 1.
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  // --- Se laisser porter ---
  arc(15, 2.4, 36, 2.4, 0.4, 8); arc(47.5, 3, 47.5, 11, 0, 4); arc(53, 12, 58, 12, 0.5, 3);
  // --- Contre le vent ---
  arc(67, 11.8, 69, 11.8, 0, 2); arc(75, 11.8, 77.4, 11.8, 0, 2); arc(83, 11.8, 85.4, 11.8, 0, 2);
  // --- La salle aux quatre vents ---
  arc(105.5, 13, 105.5, 20, 0, 4); arc(110, 23, 122, 23, 0, 5); arc(110, 12.4, 116, 12.4, 0, 3); arc(110, 17.4, 116, 17.4, 0, 3);
  // --- La girouette ---
  arc(141, 22.4, 146, 22.4, 0, 3); arc(148, 25, 148, 35, 0, 5); arc(165, 34, 182, 34, 0, 6);
  // --- Les vents croisés ---
  arc(207, 35, 211, 35, 0, 2); arc(212, 32, 212, 25, 0, 4); arc(215.5, 24, 221, 24, 0, 3); arc(224, 26, 224, 33, 0, 4); arc(227, 35, 232, 35, 0, 2); arc(240, 32, 245, 32, 0.8, 4);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'Les Bourrasques',
    leconDepart: 8,
    depart: { x: 3, h: 0 },
    finX: 245, finSansVol: true,
    limites: { x0: -4.6, x1: 283, plafond: 60 },
    sols: [
      [-20, -5, 9], [-5, 14, 0], [38, 50, 0],
      [50, 100, 11],
      [70, 71.3, 12.4, 11, 'rocher'], [78.5, 79.8, 12.4, 11, 'rocher'], [87, 88.3, 12.4, 11, 'rocher'],
      // la salle aux quatre vents
      [97, 101, 27, 15], [97, 108, 40, 30], [108, 124, 40, 25],
      [100, 121, 6], [103, 118, 11, 9], [108, 118, 16, 14], [108, 121, 21, 19],
      [121, 136, 21],
      // la girouette
      [136, 150, 10], [150, 162, 33],
      // les vents croisés
      [184, 192, 33], [192, 226, 13], [195, 210, 33, 20], [210, 222, 22, 20], [214, 222, 44, 26], [210, 222, 50, 48],
      [226, 234.5, 24], [226, 236, 60, 37], [234.5, 290, 31],
    ],
    branches: [], fragiles: [],
    // Grands vents : zone [x0, x1, h bas, h haut], sens (d, g, h, b) ; `g` : la girouette qui choisit parmi `dirs`.
    // Ils emportent les ailes ouvertes. `m` : hauteur où le vent garde Plumo. À un croisement, le premier de la liste l'emporte.
    flux: [
      { z: [15, 38, 0.5, 5], dir: 'd' },
      { z: [46, 50, 0.2, 13], dir: 'h' },
      // retour du haut, colonne centrale, trois galeries, puits et galerie de retour
      { z: [95.5, 108, 27, 30], dir: 'g' }, { z: [104, 107.5, 11, 27], dir: 'h', v: 300 },
      { z: [118, 121, 6, 19], dir: 'b' },
      { z: [107.5, 118, 11, 14], dir: 'd' }, { z: [107.5, 118, 16, 19], dir: 'd' }, { z: [107.5, 124, 21, 25], dir: 'd' },
      { z: [103, 118, 6, 9], dir: 'g' }, { z: [100, 103, 6, 13], dir: 'h', v: 320 },
      // une girouette pour monter, une pour traverser
      { z: [146, 150, 10, 37], dirs: ['b', 'h'], g: 0 }, { z: [139, 146, 20, 25], dir: 'd' },
      { z: [139, 146, 10, 14], dir: 'g' }, { z: [136, 139, 10, 23.5], dir: 'h', v: 320 },
      { z: [162, 184, 32, 37], dirs: ['g', 'd'], g: 1 },
      // les vents croisés
      { z: [198, 226, 50, 54], dir: 'g' }, { z: [210, 222, 22, 26], dir: 'd' }, { z: [210, 222, 44, 48], dir: 'd' }, { z: [222, 226, 13, 50], dirs: ['b', 'h'], g: 3 }, { z: [210, 214, 22, 48], dirs: ['h', 'b'], g: 2 },
      { z: [205, 210, 33, 37], dir: 'd' },
      { z: [226, 235, 24, 37], m: 34, dirs: ['g', 'd'], g: 2 },
      { z: [195, 222, 13, 18], dir: 'g' }, { z: [192, 195, 13, 36], dir: 'h', v: 340 },
    ],
    // Un hululement fait tourner les girouettes à portée
    girouettes: [{ x: 131, h: 21, teinte: '#ffb85c' }, { x: 157, h: 33, teinte: '#ffb85c' }, { x: 186, h: 33, teinte: '#ff9d6b' }, { x: 203.5, h: 33, teinte: '#7fd0ff' }],
    // Rafales : [x0, x1, h bas, h haut, poussée px/s, période s] ; un rocher en abrite
    rafales: [[64, 94, 11, 18, -480, 4.4]],
    ronces: [[72.2, 73.6, 11], [80.7, 82.1, 11]],
    ennemis: [
      { type: 'herisson', x0: 55, x1: 60, h: 11, v: 0.9 },
      { type: 'corneille', x: 26, h: 6.2, ax: 3, ah: 0.7, v: 1.1 },
      { type: 'corneille', x: 174, h: 34.5, ax: 1.2, ah: 2.4, v: 1.1 },
    ],
    lanternes: [{ x: 41, h: 0 }, { x: 62.5, h: 11 }, { x: 94.5, h: 11 }, { x: 126, h: 21 }, { x: 152.5, h: 33 }, { x: 189.5, h: 33 }, { x: 238, h: 31 }],
    plumes: [{ x: 119.5, h: 7.2 }, { x: 142.5, h: 11.6 }, { x: 218, h: 46 }],
    // Petites plumes claires semées par Mirette : elles indiquent le bon chemin
    semees: [[7, 0.2], [42.5, 0.2], [66, 11.2], [98, 11.2], [109.4, 21.4], [113, 21.4], [117, 21.4], [129, 21.2], [155, 33.2], [201, 33.2], [215.5, 22.2], [219, 22.2], [236.5, 31.2], [242, 31.2]],
    pages: [{ x: 10, h: 1.1, lecon: 9 }],
    panneaux: [
      { x: 44, h: 0, texte: 'Regarde les feuilles : elles montrent où va le vent.' },
      { x: 65.5, h: 11, texte: 'Quand les feuilles s’affolent, une rafale arrive. Cache-toi derrière un rocher !' },
      { x: 98.5, h: 11, texte: 'Quatre vents, un seul chemin. Mirette est passée par ici : cherche ses plumes.' },
      { x: 127.5, h: 21, texte: 'Une girouette ! Un hululement ({hou}) la fait tourner, et le vent avec elle.' },
      { x: 187.5, h: 33, texte: 'Deux girouettes, deux couleurs. Chacune commande les vents de sa couleur.' },
    ],
    maitres: [{ x: 0.5, h: 0, dir: 1 }, { x: 254, h: 31, dir: 1, qui: 'bateau', vue: 33 }],
    vide: [[-20, -7], [50, -7], [52, 0], [160, 0], [162, 22], [184, 22], [186, 5], [290, 5]],
    lucioles,

    // --- Apparence ---
    tempete: true,
    cavernes: [[97, 124, 6, 30], [192, 230, 13, 90]],
    ecole: { x: -99, h: 0 },
    sansArbres: [[-99, 2.5], [6, 14], [38, 51], [62, 96], [97, 121], [122, 136], [136, 236], [240, 290]],
    nuages: [-10, 9, 14, 40],
    heures: [
      { t: 0, haut: '#0b0f22', bas: '#2b3350', loin: '#28304c', pres: '#10162a', terre: '#4a4152', fond: '#171725', herbe: '#4f7f72', feuille: '#3d6a62', nuage: '#4d5674', voile: 0.5, nuit: 0.25, jour: 0, pluie: 0 },
      { t: 0.5, haut: '#0a0c1e', bas: '#322f50', loin: '#2c2b4a', pres: '#131428', terre: '#4d3f55', fond: '#181526', herbe: '#5c7a86', feuille: '#466074', nuage: '#554f74', voile: 0.5, nuit: 0.15, jour: 0, pluie: 0 },
      { t: 1, haut: '#0d1026', bas: '#4a3a58', loin: '#3d3352', pres: '#18162c', terre: '#53434f', fond: '#1b1624', herbe: '#6c8468', feuille: '#54694f', nuage: '#6b5a78', voile: 0.35, nuit: 0.6, jour: 0, pluie: 0 },
    ],

    textes: {
      debut: [
        { classe: 'haut', titre: 'Maître Grand-Duc', html: '<p>« Plumo ! Mirette est partie hier voir un perroquet. Un pirate, à ce qu’elle dit. Avec un bandeau et de belles histoires. »</p><p>« Elle devait rentrer avant la nuit. »</p>', bouton: 'Et elle n’est pas là ?' },
        { classe: 'haut', titre: 'Maître Grand-Duc', html: '<p>« Non. Et le vent s’est levé, dans tous les sens à la fois. »</p><p>« Elle perd toujours quelques plumes quand elle est contente. Suis-les. »</p>', bouton: 'Je la ramène' },
      ],
      lecons: {
        9: { titre: 'Leçon 9 : se laisser porter', html: '<p>« On ne gagne pas contre le grand vent. On monte dedans. »</p><p><b>Garde Saut enfoncé dans un grand vent</b> : tes ailes ouvertes t’emportent dans son sens. Referme-les pour en sortir.</p>', bouton: 'Je me lance' },
      },
      fin: [
        { classe: 'bas', titre: 'Un bateau, ici ?', html: '<p>Il n’y a pas d’eau. Ça ne gêne pas le bateau : il a des roues.</p><p>« Bienvenue à bord, ma jolie ! Non, non, on ne redescend pas », ricane une voix de perroquet.</p>', bouton: 'Mirette !' },
        { classe: 'bas', depart: true, titre: 'Mirette', html: '<p>« Plumo ! Il m’a menti, il n’a même pas de bandeau ! »</p><p>Les roues grincent. Le bateau s’élance vers la forêt géante.</p>', bouton: 'Je te rattraperai !' },
      ],
      morale: '« Il va vite. Mais moi, j’ai le vent avec moi. »',
      bilan: 'Le bateau pirate s’enfuit',
    },
  });
})();
