// Niveau 5 : La Marée d'étoiles (Vol 2). Mêmes unités que le niveau 1.
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  // --- Le rivage ---
  arc(5.5, 0.8, 8.5, 0.8, 0, 3); arc(15.5, -1.2, 25.5, -1.2, -3, 8); arc(31, 0.8, 35, 0.8, 0, 3);
  arc(40, -2, 47, -7, 0, 5); arc(49, -7, 57, -2, -1, 6);
  // --- Le bond de dauphin ---
  arc(67, 0.8, 70, 0.8, 0, 3); arc(76, -5.5, 82.5, 5.8, 1, 8); arc(88, 5.8, 92, 5.8, 0, 3);
  arc(102, -1.5, 102, 7, 0, 6); arc(111, 10.3, 113, 10.3, 0, 2);
  // --- Les gouttes ---
  arc(120.5, 11.5, 125, 10, 1, 4); arc(128.5, 12.5, 134, 12.5, 1.6, 5); arc(138.5, 15, 144, 14.5, 1.6, 5); arc(149.5, 17, 153.5, 16.5, 0.8, 4);
  // --- Le récif ---
  arc(167, 13, 175, 10.5, -1, 7); arc(176, 12, 183, 12, 1.5, 6); arc(186, 9, 193.5, 17, -1, 8); arc(196, 21.5, 199.5, 20.5, 0.6, 4);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'La Marée d’étoiles',
    leconDepart: 5,
    depart: { x: 3, h: 0 },
    finX: 207, finSansVol: true,
    limites: { x0: -4.6, x1: 221, plafond: 38 },
    sols: [
      [-20, -5, 9], [-5, 14, 0],
      [14, 27, -6], [27, 38, 0], // premier bassin
      [38, 60, -9], [46, 49.5, 6, -4.5], [60, 72, 0], // passage sous le rocher
      [72, 84, -8], [84, 96, 5], // bond de dauphin
      [96, 108, -3], [108, 120, 9.5], // bassin à marée
      [153, 163, 15],
      [171, 174, 16, 11.5], [178, 181, 22, 13.5], [179, 182, 10, 7.5], [187, 190, 15.5, 10.5], // rochers du récif
      [199, 222, 19],
    ],
    branches: [], fragiles: [], mobiles: [], champignons: [],
    // Masses d'eau : [x0, x1, h bas, h haut, genre, hauteur gagnée à marée haute]
    eaux: [
      [14, 27, -6, -0.4, 'bassin'], [38, 60, -9, -0.4, 'bassin'], [72, 84, -8, -0.4, 'bassin'],
      [96, 108, -3, 1, 'bassin', 3],
      [123, 128.5, 6.5, 12], [133, 138.5, 9, 14.5], [143, 149, 11, 17],
      [165, 196, 6, 20],
    ],
    // Le hoquet venu de loin : premier « hic » (s), puis un toutes les `periode` secondes. La marée monte juste après.
    hic: { premier: 12, periode: 9 },
    ennemis: [
      { type: 'crabe', x0: 30.5, x1: 36.5, h: 0, v: 1.2 },
      { type: 'meduse', x: 54, h: -5, ax: 1, ah: 2.2, v: 0.9 },
      { type: 'crabe', x0: 87.5, x1: 91.5, h: 5, v: 1.4 },
      { type: 'oursin', x0: 113, x1: 117, h: 9.5, v: 0.6 },
      { type: 'crabe', x0: 156.5, x1: 161, h: 15, v: 1.4 },
      { type: 'meduse', x: 168.5, h: 12, ax: 0.8, ah: 2.6, v: 0.9 },
      { type: 'meduse', x: 176, h: 12.5, ax: 0.6, ah: 3, v: 1 },
      { type: 'meduse', x: 184.5, h: 13, ax: 1, ah: 3, v: 1.1 },
      { type: 'meduse', x: 193, h: 11, ax: 0.8, ah: 2.6, v: 0.9 },
    ],
    lanternes: [{ x: 28.4, h: 0 }, { x: 61.5, h: 0 }, { x: 85.6, h: 5 }, { x: 109.6, h: 9.5 }, { x: 154.6, h: 15 }],
    plumes: [{ x: 58.4, h: -8 }, { x: 76, h: 6.6 }, { x: 184.4, h: 6.9 }],
    pages: [{ x: 10.5, h: 1.1, lecon: 6 }, { x: 65, h: 1.1, lecon: 7 }],
    panneaux: [
      { x: 6, h: 0, texte: 'La lune a disparu, et l’océan du ciel est descendu jusqu’ici.' },
      { x: 36.8, h: 0, texte: 'Un passage s’ouvre sous le rocher. Descends avec {bas}.' },
      { x: 70.4, h: 0, texte: 'Trop haut pour un simple saut ? Plonge d’abord, bien profond.' },
      { x: 94.2, h: 5, texte: 'Hic ! Après chaque secousse, la mer monte un instant. Profites-en pour bondir.' },
      { x: 118.4, h: 9.5, texte: 'Ici, l’eau flotte. Traverse une goutte, puis saute vers la suivante.' },
      { x: 162, h: 15, texte: 'Le grand récif. Les méduses piquent : regarde-les passer avant d’avancer.' },
    ],
    maitres: [{ x: 1, h: 0, dir: 1 }, { x: 213, h: 19, dir: -1, qui: 'corbeau' }],
    vide: [[-20, -12], [108, -12], [122, 0], [152, 3], [164, 1], [198, 1], [200, -4], [222, -4]],
    lucioles,

    // --- Apparence ---
    ocean: true,
    ecole: { x: -2.6, h: 0 },
    sansArbres: [[-99, 2.5], [209, 217]],
    nuages: [-10, 1, 20, 24],
    heures: [
      { t: 0, haut: '#080d2a', bas: '#2f4c8a', loin: '#33508c', pres: '#141f4c', terre: '#4a4568', fond: '#191a36', herbe: '#e0a489', feuille: '#e8718a', nuage: '#7d86c9', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 0.55, haut: '#0a0c2c', bas: '#3b4490', loin: '#424a92', pres: '#1a1f52', terre: '#4a4270', fond: '#1a1838', herbe: '#c891a8', feuille: '#b86fd0', nuage: '#7d86c9', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 1, haut: '#0d0a2c', bas: '#63408c', loin: '#5a448e', pres: '#241d50', terre: '#4f4072', fond: '#1c1636', herbe: '#a893d0', feuille: '#5cc0c4', nuage: '#8f7fc9', voile: 0, nuit: 1, jour: 0, pluie: 0 },
    ],

    textes: {
      debut: [
        { classe: 'haut', titre: 'Maître Grand-Duc', html: '<p>« Cette nuit, la lune n’est pas montée. À sa place, c’est la mer des étoiles qui est descendue ! »</p><p>« Là-haut, il n’y a plus d’air pour porter tes ailes. Mais une aile, dans l’eau, ça s’appelle une nageoire. »</p>', bouton: 'Je pars la chercher' },
      ],
      lecons: {
        6: { titre: 'Leçon 6 : nager', html: '<p>« L’eau porte ceux qui ne se débattent pas. »</p><p><b>Dans l’eau, Saut donne une brasse.</b> Garde-le enfoncé pour remonter, et {bas} pour descendre. À la surface, Saut te fait sortir.</p>', bouton: 'À l’eau !' },
        7: { titre: 'Leçon 7 : le bond de dauphin', html: '<p>« Pour monter très haut, commence par descendre très bas. »</p><p><b>Plonge avec {bas}, puis appuie sur Saut.</b> Plus tu plonges profond, plus tu bondis haut.</p>', bouton: 'Essayer' },
      },
      hic: 'Hic ! … Tu as entendu ? L’eau a tremblé.',
      fin: [
        { classe: 'bas', titre: 'Le Roi Corbeau', html: '<p>« Croâ ! Tu en as mis du temps. J’ai suivi la dernière lueur de la lune jusqu’ici, et puis… plus rien. »</p><p>« Et ce bruit, tu l’entends aussi ? »</p>', bouton: 'Hic ?' },
        { classe: 'bas', titre: 'Au loin', html: '<p>Une ombre immense glisse derrière les étoiles. L’océan tout entier sursaute.</p><p>« Ça vient des récifs, dit le Corbeau. Je t’accompagne. Pas parce que j’ai peur, hein. »</p>', bouton: 'Bien sûr que non' },
      ],
      morale: 'Quelque part dans le noir, quelqu’un a le hoquet.',
      bilan: 'La mer est traversée',
    },
  });
})();
