// Niveau 1 : Le Premier Envol. Tout est en cases (1 case = 48 px) : x vers la droite, h = hauteur vers le haut.
(function () {
  const lucioles = [];
  const ligne = (x0, h0, x1, h1, n) => {
    for (let i = 0; i < n; i++) {
      const k = n === 1 ? 0 : i / (n - 1);
      lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k });
    }
  };
  // Arc : comme une ligne, mais bombée de `s` cases au milieu.
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) });
    }
  };

  // --- 1. Le nid : courir, sauter ---
  ligne(5, 0.8, 8, 0.8, 3);
  arc(13.5, 1.2, 16.5, 1.2, 1.4, 4);
  ligne(21, 1.8, 22, 1.8, 2);
  arc(29.5, 1.2, 33.5, 2, 1.5, 5);
  ligne(42.3, 3.8, 44.7, 3.8, 3);
  ligne(39, 8.8, 40.5, 8.8, 2);
  // --- 2. Battre des ailes ---
  arc(56, 6.5, 61, 6.5, 2, 6);
  ligne(67, 5.8, 69, 5.8, 3);
  ligne(71, 7, 71, 9.5, 3);
  ligne(82, 10, 86, 10, 5);
  ligne(95.7, 10, 95.7, 14, 5);
  // --- 3. Planer ---
  arc(112, 15, 124, 11.5, 1.5, 9);
  ligne(140, 9, 140, 18, 8);
  arc(142, 18.7, 146, 18, 0.3, 3);
  ligne(159.5, 18, 160.5, 18, 2);
  ligne(164.5, 19, 165.5, 19, 2);
  ligne(169.5, 20, 170.5, 20, 2);
  ligne(163, 16, 163, 14, 3);
  ligne(175.5, 16, 175.5, 25, 7);
  // --- 4. Voler ! ---
  arc(201, 25.5, 213, 24, 2.5, 9);
  arc(215, 24, 229, 26, -3, 10);
  arc(231, 26, 243, 28, 3, 9);
  arc(245, 28, 257, 32, -1.5, 9);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'Le Premier Envol',
    leconDepart: 0,
    depart: { x: 2.5, h: 0 },
    finX: 264,
    limites: { x0: -4.6, x1: 281, plafond: 42 },
    // Sols pleins : [x début, x fin, hauteur du dessus]
    sols: [
      [-14, -5, 9], [-5, 14, 0], [16, 30, 0], [33, 46, 1], [46, 56, 5],
      [61, 72, 5], [72, 80, 8], [88, 98, 8], [98, 112, 13],
      [124, 134, 10], [146, 156, 17], [180, 200, 24],
      [258, 282, 30],
      // petites marches posées sur le sol
      [9, 12, 1], [20.5, 22.5, 1],
    ],
    // Branches traversables par dessous : [x, h, largeur]
    branches: [
      [42, 3, 3],
      [38.5, 8, 2.5], [33, 9.5, 2.5],
      [83.5, 13, 2],
      [165.5, 12, 2.5],
    ],
    // Branches mortes : elles cassent peu après qu'on s'y pose
    fragiles: [[159, 17, 2.2], [164, 18, 2.2], [169, 19, 2.2]],
    // Troncs flottants : [x mini, x maxi (du bord gauche), h, largeur, période s]
    mobiles: [[80.6, 84.8, 8, 2.6, 5]],
    champignons: [{ x: 95.7, h: 8 }],
    // Courants d'air : [x0, x1, h bas, h haut]
    vents: [[138, 142, 3, 19], [174, 177, 8, 26]],
    // Dans le grand vide, l'air porte Plumo : on ne peut pas y tomber.
    ventDoux: [200, 258, 0, 19],
    ronces: [[63.8, 65.2, 5], [151.4, 152.8, 17]],
    ennemis: [
      { type: 'scarabee', x0: 23.5, x1: 28.5, h: 0, v: 1.1 },
      { type: 'herisson', x0: 37, x1: 41, h: 1, v: 0.8 },
      { type: 'scarabee', x0: 66.5, x1: 71, h: 5, v: 1.3 },
      { type: 'herisson', x0: 74.5, x1: 78.5, h: 8, v: 0.9 },
      { type: 'chauvesouris', x: 107.5, h: 15.2, ax: 2, ah: 0.6, v: 1.6 },
      { type: 'scarabee', x0: 128, x1: 133, h: 10, v: 1.4 },
      { type: 'chauvesouris', x: 154, h: 19, ax: 1.2, ah: 0.8, v: 1.8 },
      { type: 'chauvesouris', x: 167.5, h: 20.8, ax: 0.8, ah: 0.8, v: 1.7 },
    ],
    lanternes: [{ x: 34.5, h: 1 }, { x: 62.3, h: 5 }, { x: 90, h: 8 }, { x: 125.6, h: 10 }, { x: 148, h: 17 }, { x: 183, h: 24 }],
    plumes: [{ x: 34.2, h: 10.4 }, { x: 84.5, h: 14 }, { x: 166.8, h: 13 }],
    pages: [
      { x: 51, h: 6.1, lecon: 1 },
      { x: 104, h: 14.1, lecon: 2 },
    ],
    panneaux: [
      { x: 6.7, h: 0, texte: 'Flèches ou Q / D pour marcher. Espace pour sauter : plus tu appuies longtemps, plus tu montes.' },
      { x: 18.2, h: 0, texte: 'Les scarabées sont de bons trampolines. Les hérissons, non.' },
      { x: 48, h: 5, texte: 'Tiens, une page de carnet ! Cette écriture… c’est celle du Maître.' },
      { x: 92.6, h: 8, texte: 'Ce champignon a l’air drôlement élastique.' },
      { x: 110.5, h: 13, texte: 'Garde Espace enfoncé pendant la chute pour planer.' },
      { x: 131.8, h: 10, texte: 'Le vent monte ici. Ailes ouvertes, il te portera.' },
      { x: 149.8, h: 17, texte: 'Le bois mort craque vite. Ne traîne pas !' },
    ],
    rencontreX: 194,
    maitres: [{ x: 268, h: 30, dir: -1 }],
    // Hauteur mortelle (la brume) le long du niveau : [x, h], interpolée
    vide: [[-20, -4], [46, -4], [62, 0], [98, 2], [112, 3], [134, 2], [146, 4], [172, 5], [200, 8], [204, -6], [282, -6]],
    lucioles,

    // --- Apparence ---
    nid: true,
    ecole: { x: 272, h: 30 },
    sansArbres: [[-99, 0.5], [0.5, 4.6], [258, 282]],
    nuages: [150, 6, 13, 24],
    // Le niveau commence de nuit et finit au lever du soleil.
    heures: [
      { t: 0, haut: '#0a1c30', bas: '#2a5b6b', loin: '#2b5562', pres: '#0f2b35', terre: '#2b3438', fond: '#141f26', herbe: '#3f8068', feuille: '#2f6a5a', nuage: '#fff6e4', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 0.42, haut: '#1b3a57', bas: '#7d8f95', loin: '#5d7a84', pres: '#1d3d47', terre: '#3d3b39', fond: '#1d2529', herbe: '#5a946a', feuille: '#447a5c', nuage: '#fff6e4', voile: 0, nuit: 0.3, jour: 0, pluie: 0 },
      { t: 0.7, haut: '#3f6d92', bas: '#f0b48a', loin: '#b08f8c', pres: '#3d5560', terre: '#5c4838', fond: '#302a29', herbe: '#83ab5c', feuille: '#64904f', nuage: '#fff6e4', voile: 0.4, nuit: 0, jour: 0.1, pluie: 0 },
      { t: 1, haut: '#6fb1d6', bas: '#ffe2a8', loin: '#c5b9a0', pres: '#66867a', terre: '#74553b', fond: '#46372d', herbe: '#a3c25c', feuille: '#7ea84e', nuage: '#fff6e4', voile: 0.75, nuit: 0, jour: 1, pluie: 0 },
    ],

    textes: {
      lecons: {
        1: { titre: 'Leçon 1 : battre des ailes', html: '<p>« Un coup d’ailes ne fait pas un vol, mais il fait un bond. »</p><p><b>En l’air, appuie une seconde fois sur Saut</b> pour t’élever encore.</p>', bouton: 'Essayer' },
        2: { titre: 'Leçon 2 : planer', html: '<p>« Celui qui ouvre les ailes n’est plus en train de tomber. »</p><p><b>Garde Saut enfoncé pendant la chute</b> pour planer. Dans un courant d’air, tu monteras.</p>', bouton: 'Essayer' },
      },
      rencontre: [
        { classe: 'bas', titre: 'Houuu ! Plumo !', html: '<p>Une silhouette à lunettes agite l’aile, tout là-bas, au sommet.</p><p>« Te voilà enfin ! Approche du bord, petit. »</p>', bouton: 'Maître Grand-Duc !' },
        { classe: 'bas', titre: 'Leçon 3 : voler', html: '<p>« Ce vide est trop large pour planer. Alors ne plane pas. Bats des ailes, puis recommence. C’est tout le secret. »</p><p><b>Appuie sur Saut autant de fois que tu veux.</b> L’air te portera.</p>', bouton: 'S’élancer' },
      ],
      fin: [
        { classe: 'bas', titre: 'Maître Grand-Duc', html: '<p>« Tu m’as cherché toute la nuit pour apprendre à voler. »</p><p>« Retourne-toi, Plumo. Regarde ce que tu viens de traverser. »</p>', bouton: 'J’ai… volé ?' },
      ],
      morale: '« La prochaine leçon est pour ce soir. Ne sois pas en retard. »',
      bilan: 'Premier envol réussi',
    },
  });
})();
