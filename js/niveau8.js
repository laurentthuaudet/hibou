// Niveau 8 : La Baleine-Lune (Vol 2, final). Mêmes unités que le niveau 1. Les phases sont réglées dans moteur.js (majBaleine).
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  // --- Sur son dos ---
  arc(8, -2, 17, -8, 0, 6); arc(18, -5, 18, 5.5, 0, 5); arc(24, -9, 33, -9, 0, 4); arc(39, -9, 48, -9, 0, 4);
  // --- Dans son ventre ---
  arc(106.5, -50, 110.5, -56, 0, 4); arc(115.5, -57, 124, -57, 0.5, 5); arc(131, -53, 134, -49, 0, 3);
  // --- Le geyser ---
  for (let h = -24, i = 0; h < 54; h += 3, i++) lucioles.push({ x: 156 + Math.sin(i * 0.55) * 4.6, h });
  // --- Le retour ---
  arc(166, 62, 180, 68, 2, 8); arc(183, 68, 197, 62, -3, 8); arc(199, 62, 213, 61, 3, 8);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'La Baleine-Lune',
    leconDepart: 8,
    depart: { x: 1.5, h: 0 },
    finX: 223,
    limites: { x0: -4.6, x1: 241, plafond: 84 },
    sols: [
      [-20, -5, 9], [-5, 6, 0], [6, 70, -12], [66, 74, 24], // la mer
      [20, 52, 4, -6, 'dos'], // la baleine elle-même
      // son ventre
      [97, 100, -20, -60], [98, 149, -20, -34], [97, 168, -60], [163, 168, -20, -60],
      [100, 105, -47, -49], [112, 114, -47], [126, 128, -44.5],
      [218, 242, 58],
    ],
    branches: [], fragiles: [], mobiles: [], champignons: [],
    eaux: [[6, 66, -12, -0.4, 'bassin'], [100, 163, -60, -52, 'bassin', 4]],
    // La membrane de l'évent : elle ne s'ouvre qu'à la grande frayeur
    portes: [[147.5, -60, -34, 'membrane']],
    hic: { premier: 7, periode: 7 },
    baleine: {
      dos: [20, 52, 4], eclats: [26, 36, 46], coups: 2, // éclats de lune plantés dans son dos
      entree: { x: 102.5, h: -47 }, lune: { x: 138, h: -47.5 },
      echos: [[131, -57], [145, -57], [138, -40]], portee: 4.6, tenue: 14, // cases, secondes
      jet: [149, 162.6, -60, 58], envol: 141,
    },
    ventDoux: [140, 218, 20, 46],
    ennemis: [
      { type: 'meduse', x: 14, h: -7, ax: 1, ah: 2, v: 0.9 },
      { type: 'meduse', x: 58, h: -6, ax: 1.4, ah: 2.4, v: 1 },
      { type: 'meduse', x: 120, h: -55.5, ax: 1.6, ah: 1.4, v: 1 },
      // dans le geyser
      { type: 'meduse', x: 156, h: -26, ax: 4.6, ah: 0, v: 0.9 },
      { type: 'meduse', x: 153, h: -14, ax: 2.4, ah: 0, v: 1.3 }, { type: 'meduse', x: 160, h: -8, ax: 1.4, ah: 0, v: 1.1 },
      { type: 'meduse', x: 156, h: 3, ax: 5, ah: 0, v: 1.2 },
      { type: 'meduse', x: 152, h: 14, ax: 1.6, ah: 0, v: 1.2 }, { type: 'meduse', x: 159.5, h: 18, ax: 2, ah: 0, v: 1.4 },
      { type: 'meduse', x: 156, h: 29, ax: 5, ah: 0, v: 1.4 }, { type: 'meduse', x: 156, h: 35, ax: 5, ah: 0, v: 1.1 },
      { type: 'meduse', x: 152.5, h: 46, ax: 2.2, ah: 0, v: 1.2 }, { type: 'meduse', x: 160, h: 46, ax: 1.6, ah: 0, v: 1.2 },
    ],
    lanternes: [{ x: 4, h: 0 }, { x: 101.6, h: -47 }, { x: 127, h: -44.5 }, { x: 141.5, h: -60 }],
    plumes: [{ x: 36, h: -10.6 }, { x: 124.8, h: -58.6 }, { x: 188, h: 76 }],
    pages: [],
    panneaux: [
      { x: 2.6, h: 0, texte: 'Les éclats de lune plantés dans son dos la font souffrir. Déloge-les en piqué !' },
    ],
    maitres: [
      { x: -1.5, h: 0, dir: 1, qui: 'corbeau', avantCloche: true },
      { x: 234, h: 58, dir: -1, qui: 'mirette', apresCloche: true }, { x: 237.5, h: 58, dir: -1, qui: 'corbeau', apresCloche: true },
      { x: 229.5, h: 58, dir: -1, apresCloche: true },
    ],
    vide: [[-20, -20], [76, -20], [80, -66], [168, -66], [172, 8], [214, 10], [219, 50], [244, 50]],
    lucioles,

    // --- Apparence ---
    ocean: true,
    noir: [-33, -37],
    cavernes: [[99, 164, -60, -33]],
    ecole: { x: 239, h: 58 },
    sansArbres: [[-99, 6], [97, 168], [226, 242]],
    nuages: [-10, 1, 20, 24],
    heures: [
      { t: 0, haut: '#070a24', bas: '#31508e', loin: '#35538f', pres: '#141f4c', terre: '#3c4468', fond: '#161a36', herbe: '#7fa9d0', feuille: '#e8718a', nuage: '#7d86c9', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 0.4, haut: '#070a24', bas: '#31508e', loin: '#35538f', pres: '#141f4c', terre: '#8a4268', fond: '#451c40', herbe: '#d9789a', feuille: '#f09ab0', nuage: '#7d86c9', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 0.68, haut: '#070a24', bas: '#31508e', loin: '#35538f', pres: '#141f4c', terre: '#8a4268', fond: '#451c40', herbe: '#d9789a', feuille: '#f09ab0', nuage: '#7d86c9', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 1, haut: '#0b1238', bas: '#4a6cb0', loin: '#4c6cac', pres: '#1f2f66', terre: '#4b4a66', fond: '#1e2038', herbe: '#8fc9b0', feuille: '#8fb0e0', nuage: '#c4d0f4', voile: 0, nuit: 1, jour: 0, pluie: 0 },
    ],
    eclaircie: { t: 1, haut: '#1a2c66', bas: '#9fb8e8', loin: '#8aa4d8', pres: '#3a549a', terre: '#5b5570', fond: '#2a2a44', herbe: '#9fdcb8', feuille: '#a9c4f0', nuage: '#eef2ff', voile: 0.5, nuit: 1, jour: 0, pluie: 0 },

    textes: {
      debut: [
        { classe: 'bas', titre: 'La baleine', html: '<p>« Nous voilà en haut. Tu vois ces éclats dans mon dos ? La lune s’est ébréchée en passant. »</p><p>« Attention à toi, petit : quand je… hic… je ne contrôle plus rien. »</p>', bouton: 'Je monte !' },
      ],
      lecons: {},
      avalee: [
        { classe: 'bas', titre: 'La baleine', html: '<p>« Oh, ça fait du bien ! Je respire enfin à fond… »</p><p>Elle inspire. Très fort. Beaucoup trop fort.</p>', bouton: 'Oh non' },
        { classe: 'haut', titre: 'Dans son ventre', html: '<p>« Pardon ! dit une voix tout autour. Tant que tu es là… tu vois la lune, quelque part ? »</p><p>L’eau monte à chaque hoquet. Profites-en pour franchir ses côtes.</p>', bouton: 'Je cherche' },
      ],
      lune: [
        { classe: 'bas', titre: 'La lune !', html: '<p>Elle est coincée là, toute pâle. Impossible de la pousser.</p><p>« Comment fait-on passer un hoquet ? » demande la baleine.</p>', bouton: 'En faisant peur !' },
        { classe: 'bas', titre: 'Le plus grand « Hou » du monde', html: '<p>Trois échos dorment dans cette salle : deux au fond, un tout en haut.</p><p><b>Hulule ({hou}) tout près de chacun.</b> Quand les trois chanteront ensemble, ça va faire du bruit. Mais ils se rendorment vite !</p>', bouton: 'Hou !' },
      ],
      peur: [
        { classe: 'bas', titre: 'HOOOUUUU !', html: '<p>« AAAH ! » fait la baleine.</p><p>Tout son corps sursaute. La membrane s’ouvre, l’eau gronde : la lune s’en va par l’évent !</p><p><b>File dans le geyser, à droite, et évite les méduses.</b></p>', bouton: 'Accroche-toi !' },
      ],
      vaincu: [
        { classe: 'bas', titre: 'La lune se lève', html: '<p>Elle monte, monte, et reprend sa place dans le ciel. En bas, la mer se calme.</p><p>« Hi… Tiens ? Plus rien. PLUS RIEN ! »</p>', bouton: 'C’est fini !' },
        { classe: 'bas', titre: 'La baleine', html: '<p>« Trois cents ans que j’attendais ça. Merci, petit. Rentre vite, je pousse le vent sous tes ailes. »</p><p><b>Tu peux de nouveau voler.</b> L’école est à l’est !</p>', bouton: 'S’envoler' },
      ],
      fin: [
        { classe: 'bas', titre: 'Maître Grand-Duc', html: '<p>« Tu es parti chercher la lune, et tu as guéri la mer. »</p><p>« Je n’ai plus grand-chose à t’apprendre, Plumo. Demain, c’est toi qui feras la leçon. »</p>', bouton: 'Moi ?' },
        { classe: 'bas', titre: 'Le Roi Corbeau', html: '<p>« Croâ. J’ai gardé l’entrée tout du long, moi. Personne n’en parle. »</p>', bouton: 'Merci, Corbeau' },
      ],
      morale: 'Fin du Vol 2. Certaines nuits, on entend encore la baleine chanter.',
      bilan: 'La lune est revenue',
    },
  });
})();
