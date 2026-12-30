// Niveau 2 : Le Clocher sous l'orage. Mêmes unités que le niveau 1.
(function () {
  const lucioles = [];
  const ligne = (x0, h0, x1, h1, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k }); }
  };
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  // --- La colline et le souterrain ---
  ligne(10, 0.8, 13, 0.8, 3); arc(17.5, 1.5, 22.5, 2.2, 1.4, 5); ligne(25, 2, 28, 2, 3);
  ligne(41.5, 0, 41.5, -4, 4); ligne(45, -4.2, 48.5, -4.2, 4); ligne(56, -3.2, 59, -3.2, 3);
  ligne(65, -2, 65, 6, 6); ligne(48, 7.8, 56, 7.8, 5);
  // --- La bourrasque ---
  ligne(72, 5.8, 74, 5.8, 2); ligne(77, 5.8, 78.5, 5.8, 2); arc(85, 8, 109, 4.5, 1, 12);
  ligne(117.5, 3.8, 119.5, 3.8, 3);
  // --- Le clocher ---
  ligne(134, 7, 135, 7, 2); ligne(140, 10, 141, 10, 2); ligne(133.5, 13, 134.5, 13, 2); ligne(136, 16.2, 139, 16.2, 3);
  ligne(143, 18.8, 143, 20.8, 2); ligne(143.5, 24, 144.5, 24, 2); ligne(138.2, 26, 139.2, 26, 2); ligne(131.8, 27.5, 132.8, 27.5, 2);
  ligne(133, 31, 133, 40, 6); arc(135, 41, 143, 38, 1, 5);
  // --- L'éclaircie ---
  arc(148, 47, 162, 42, 3, 9); arc(164, 41, 180, 39, -3, 9); arc(182, 39, 204, 36, 3, 11);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'Le Clocher sous l’orage',
    leconDepart: 2,
    depart: { x: 6, h: 0 },
    finX: 211,
    limites: { x0: -4.6, x1: 229, plafond: 56 },
    // [x début, x fin, dessus, dessous (facultatif), aspect (facultatif)]
    sols: [
      [-20, -5, 9], [-5, 18, 0], [22, 40, 1],
      [40, 50, -5], [50, 53, -8], [53, 68, -5], [43, 60, 7, -2],
      [68, 84, 5], [110, 146, 3],
      [128, 130, 46, 7, 'pierre'], [146, 148, 46, undefined, 'pierre'],
      [130, 141, 20, 19, 'pierre'], [135, 146, 29, 28, 'pierre'],
      [205, 230, 34],
    ],
    // Planchers vermoulus [x, h, largeur] : seul un piqué les traverse
    pourris: [[40, 1, 3], [50, -5, 3]],
    branches: [[133, 6, 3], [139, 9, 3], [132.5, 12, 3], [142, 17.8, 2.5], [142.5, 23, 3], [131, 26.5, 2.5], [130, 39.5, 1.8]],
    fragiles: [[137.5, 25, 2.4]],
    // Trappes [x, h, largeur, lanterne, côté de la charnière] : elles se ferment quand la lanterne s'allume ; seul un piqué les traverse
    trappes: [[141, 20, 5, 4, 1], [130, 29, 5, 5, -1]],
    mobiles: [[134, 139, 15, 2.6, 5]],
    champignons: [{ x: 65, h: -5 }],
    vents: [[131.5, 134.5, 29.5, 41]],
    // Bourrasques : [x0, x1, h bas, h haut, poussée px/s] ; elles n'emportent que les ailes ouvertes
    souffles: [[84, 110, -2, 14, 250]],
    ventDoux: [148, 205, 4, 28],
    ronces: [[28.6, 30, 1]],
    // Foudre : [x, h du sol, période s, décalage s]
    eclairs: [[75.5, 5, 3.4, 0], [80, 5, 3.4, 1.7], [115, 3, 3, 0.4], [121.5, 3, 3, 1.9]],
    ennemis: [
      { type: 'scarabee', x0: 24, x1: 28, h: 1, v: 1.2 },
      { type: 'herisson', x0: 35.5, x1: 38.8, h: 1, v: 0.8 },
      { type: 'herisson', x0: 55.5, x1: 60, h: -5, v: 0.9 },
      { type: 'chauvesouris', x: 97, h: 6.5, ax: 2, ah: 1.4, v: 1.5 },
      { type: 'herisson', x0: 116, x1: 120.5, h: 3, v: 1 },
      { type: 'chauvesouris', x: 138, h: 13.4, ax: 2.6, ah: 0.5, v: 1.4 },
      { type: 'herisson', x0: 131.5, x1: 136.5, h: 20, v: 1 },
      { type: 'chauvesouris', x: 135, h: 24.2, ax: 1.6, ah: 0.7, v: 1.6 },
    ],
    lanternes: [{ x: 23.2, h: 1 }, { x: 54.2, h: -5 }, { x: 70, h: 5 }, { x: 111.5, h: 3 }, { x: 139.6, h: 20 }, { x: 138, h: 29 }],
    plumes: [{ x: 51.5, h: -6.9 }, { x: 45.5, h: 8.2 }, { x: 130.9, h: 40.7 }],
    pages: [{ x: 32.4, h: 2.1, lecon: 4 }],
    panneaux: [
      { x: 9, h: 0, texte: 'La pluie alourdit tes plumes : un seul battement d’ailes par saut, et le vol plané.' },
      { x: 38.9, h: 1, texte: 'Ce plancher sonne creux…' },
      { x: 62, h: -5, texte: 'Plus on tombe fort sur un champignon, plus il renvoie haut.' },
      { x: 72.6, h: 5, texte: 'Le sol brille ? La foudre va tomber là. Attends qu’elle passe.' },
      { x: 82.6, h: 5, texte: 'Quel vent ! Ailes ouvertes, il t’emportera jusqu’à l’autre bord.' },
      { x: 124.5, h: 3, texte: 'Vieux clocher. Danger, planches fragiles.' },
      { x: 140.6, h: 29, texte: 'La cloche est rouillée. Monte avec le vent, puis tombe dessus en piqué !' },
    ],
    mirette: { x: 145.2, h: 29 },
    cloche: { x: 143, h: 34 },
    maitres: [{ x: 2.6, h: 0, dir: 1, avantCloche: true }, { x: 215, h: 34, dir: -1, apresCloche: true }],
    vide: [[-20, -6], [18, -6], [24, -12], [68, -12], [84, -4], [110, -4], [128, -6], [147, -6], [149, 2], [204, 2], [206, -6]],
    lucioles,

    // --- Apparence ---
    ecole: { x: -1.2, h: 0 },
    cavernes: [[40, 43, -5, 1], [43, 60, -5, -2], [50, 53, -8, -5]],
    clocher: [130, 146, 3, 46],
    sansArbres: [[-99, 5], [40, 61], [126, 147], [212, 218]],
    nuages: [-10, 9, 6, 44],
    heures: [
      { t: 0, haut: '#4f88a8', bas: '#f3cf8f', loin: '#c79a68', pres: '#7c5a45', terre: '#6b4a34', fond: '#33231c', herbe: '#b39a45', feuille: '#cf7a30', nuage: '#fff3dc', voile: 0.7, nuit: 0, jour: 0.75, pluie: 0 },
      { t: 0.24, haut: '#41627a', bas: '#c99f7c', loin: '#8f7466', pres: '#4e4442', terre: '#523d32', fond: '#281e1c', herbe: '#8f8444', feuille: '#b5632b', nuage: '#a8a3a0', voile: 0.75, nuit: 0, jour: 0.25, pluie: 0.15 },
      { t: 0.42, haut: '#1f303f', bas: '#64737a', loin: '#4d5c63', pres: '#242f36', terre: '#3b332f', fond: '#1c1a1b', herbe: '#66703f', feuille: '#8a4d29', nuage: '#4c5961', voile: 0.8, nuit: 0, jour: 0, pluie: 0.8 },
      { t: 1, haut: '#15222f', bas: '#46565f', loin: '#3b4a52', pres: '#1a242b', terre: '#38322f', fond: '#191819', herbe: '#5d693f', feuille: '#7d4728', nuage: '#3b474f', voile: 0.8, nuit: 0, jour: 0, pluie: 1 },
    ],
    eclaircie: { t: 1, haut: '#3b6f94', bas: '#ffc58a', loin: '#d59a7c', pres: '#6d5a5e', terre: '#73503a', fond: '#3a2822', herbe: '#b8a24a', feuille: '#d98236', nuage: '#ffe9cf', voile: 0.8, nuit: 0, jour: 0.8, pluie: 0 },

    textes: {
      lecons: {
        4: { titre: 'Leçon 4 : le piqué', html: '<p>« Savoir voler, c’est bien. Savoir tomber, c’est mieux. »</p><p><b>En l’air, appuie sur {bas}</b> pour fondre vers le sol. Le bois vermoulu n’y résiste pas.</p>', bouton: 'Essayer' },
      },
      debut: [
        { classe: 'haut', titre: 'Maître Grand-Duc', html: '<p>« L’orage a emporté la petite Mirette ! Je l’ai vue tomber du côté du vieux clocher. »</p><p>« Je suis trop gros pour y entrer. Toi, tu peux. Va, Plumo. »</p>', bouton: 'J’y vais !' },
      ],
      mirette: [
        { classe: 'bas', titre: 'Mirette', html: '<p>« Plumo ! J’ai l’aile toute froissée… Si la cloche sonnait, le Maître saurait où nous trouver. »</p>', bouton: 'Je m’en charge' },
      ],
      cloche: [
        { classe: 'bas', titre: 'DONG !', html: '<p>La cloche fait trembler les nuages. La pluie s’arrête, et tes plumes sèchent d’un coup.</p><p><b>Tu peux de nouveau voler.</b> Sors par le toit : Mirette te suit.</p>', bouton: 'On rentre !' },
      ],
      fin: [
        { classe: 'bas', titre: 'Maître Grand-Duc', html: '<p>« Ce matin, c’est toi qu’on attendait. Ce soir, c’est toi qui ramènes les autres. »</p>', bouton: 'Houuu !' },
      ],
      morale: '« Demain, pas de leçon. Tu l’as bien mérité. »',
      bilan: 'Mirette est sauvée',
    },
  });
})();
