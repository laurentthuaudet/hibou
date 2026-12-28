// Niveau 3 : Les Grottes de givre. Mêmes unités que le niveau 1.
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  arc(9, 0.8, 12, 0.8, 0, 3); arc(15.5, 1.5, 19.5, 1.5, 1.2, 4); arc(22, 0.8, 26, 0.8, 0, 4); arc(33.5, 1.2, 37.5, 1.2, 1.6, 5);
  arc(43.5, 4, 47, 4, 0, 3); arc(58.5, 5, 71, 8.5, 1.5, 9);
  arc(82.8, 7.8, 87.2, 7.8, 0, 3); arc(92, 9, 96, 9, 1, 4); arc(101.5, 7.8, 103, 7.8, 0, 2);
  arc(111.5, 6, 111.5, 0, 0, 5); arc(115.5, 0, 133, 0, 1.6, 10);
  arc(137, -1.2, 142, -1.2, 0, 4); arc(147.7, 0, 147.7, 13, 0, 8);
  arc(153, 12.8, 155, 12.8, 0, 2); arc(162, 12.8, 164.5, 12.8, 0, 3);
  arc(169.5, 14.4, 175, 16, 0.8, 5); arc(179.5, 17.4, 189, 18.6, 0.8, 7); arc(193.5, 20.4, 199, 22.2, 0.8, 5); arc(203, 21.8, 208, 21.8, 0, 4);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'Les Grottes de givre',
    leconDepart: 4,
    depart: { x: 6, h: 0 },
    finX: 213, finSansVol: true,
    limites: { x0: -4.6, x1: 225, plafond: 34 },
    // Aspect « glace » : Plumo y glisse
    sols: [
      [-20, -5, 9], [-5, 16, 0], [19, 40, 0, undefined, 'glace'], [40, 43, -3], [43, 58, 3],
      [71, 92, 7], [96, 110, 7, undefined, 'glace'],
      [78, 134, 22, 12], [113, 134, 12, 3],
      [110, 115, -2], [133, 150, -2],
      [150, 166, 12, undefined, 'glace'], [198, 226, 21],
    ],
    pourris: [[40, 0, 3], [110, 7, 3]],
    branches: [[140, 13, 2.5]],
    fragiles: [[174, 14.5, 2.2]],
    mobiles: [[183, 187.5, 17, 2.6, 5]],
    // Ponts de cristal [x, h, largeur] : ils n'existent que quelques secondes après un hululement
    cristaux: [[61, 4, 2.5], [66, 5.5, 2.5], [120, -2, 2.5], [126.5, -1.5, 2.5], [169, 13, 2.2], [176.5, 9, 2.5], [179, 16, 2.2], [193, 19, 2.2]],
    // Stalactites [x, h du plafond, h du sol]
    stalactites: [[81.5, 12, 7], [85, 12, 7], [89, 12, 7], [99.5, 12, 7], [104, 12, 7]],
    vents: [[146, 149.5, -1.5, 14], [181.5, 184.5, 6, 19.5]],
    ronces: [[34.8, 36.2, 0], [157, 158.4, 12]],
    ennemis: [
      { type: 'herisson', x0: 25, x1: 31, h: 0, v: 1.1 },
      { type: 'scarabee', x0: 73, x1: 77, h: 7, v: 1.2 },
      { type: 'chauvesouris', x: 107.6, h: 7.4, ax: 0.5, ah: 0.2, v: 1.6 },
      { type: 'chauvesouris', x: 107.6, h: 9, ax: 0.5, ah: 0.2, v: 1.9 },
      { type: 'chauvesouris', x: 107.6, h: 10.6, ax: 0.5, ah: 0.2, v: 1.7 },
      { type: 'chauvesouris', x: 123.7, h: 0.4, ax: 1.2, ah: 0.6, v: 1.6 },
      { type: 'herisson', x0: 137.5, x1: 143, h: -2, v: 1.1 },
      { type: 'chauvesouris', x: 162.5, h: 14, ax: 1.8, ah: 0.6, v: 1.6 },
      { type: 'chauvesouris', x: 190.5, h: 20.6, ax: 0.8, ah: 0.8, v: 1.7 },
    ],
    lanternes: [{ x: 20.5, h: 0 }, { x: 44.6, h: 3 }, { x: 72.3, h: 7 }, { x: 97.3, h: 7 }, { x: 135.4, h: -2 }, { x: 151.6, h: 12 }, { x: 200, h: 21 }],
    plumes: [{ x: 41.5, h: -1.9 }, { x: 141.2, h: 14.2 }, { x: 177.7, h: 10.2 }],
    pages: [{ x: 50.5, h: 4.1, lecon: 5 }],
    panneaux: [
      { x: 13.8, h: 0, texte: 'Le givre raidit tes plumes : pas de vol cette nuit. Un battement, et tu planes.' },
      { x: 22.8, h: 0, texte: 'Lac gelé. Ça glisse !' },
      { x: 56.2, h: 3, texte: 'Hulule ({hou}) : le cristal te répondra. Le pont ne dure que quelques secondes.' },
      { x: 79.4, h: 7, texte: 'Attention aux stalactites. Passe vite, ou recule dès que ça tremble.' },
      { x: 105.5, h: 7, texte: 'Les chauves-souris ont l’oreille fine. Un bon « HOU ! » les fait fuir.' },
      { x: 164.8, h: 12, texte: 'Tu peux hululer en plein saut.' },
    ],
    maitres: [{ x: 2.6, h: 0, dir: 1 }, { x: 219, h: 21, dir: -1, qui: 'corbeau' }],
    vide: [[-20, -6], [46, -6], [58, -4], [72, -2], [92, 2], [109.5, 2], [110.5, -8], [150, -8], [166, 3], [198, 4], [200, -6]],
    lucioles,

    // --- Apparence ---
    ecole: { x: -1.2, h: 0 }, hiver: true, aurore: true,
    cavernes: [[40, 43, -3, 0], [78, 113, -2, 12], [109.9, 134, -9, 7], [113, 134, -9, 3]],
    sansArbres: [[-99, 5], [77, 135], [214, 224]],
    nuages: [-10, 14, 16, 20],
    heures: [
      { t: 0, haut: '#0b1b33', bas: '#3f6f8c', loin: '#4a7690', pres: '#17324a', terre: '#34495c', fond: '#16222f', herbe: '#dbeaf2', feuille: '#9fc0cf', nuage: '#aac4d4', voile: 0.25, nuit: 1, jour: 0, pluie: 0, neige: 0.5 },
      { t: 0.45, haut: '#0a1a2e', bas: '#2f6076', loin: '#3d6a80', pres: '#142c40', terre: '#30485c', fond: '#131e2a', herbe: '#cfe4ee', feuille: '#8fb4c6', nuage: '#93b0c2', voile: 0.25, nuit: 1, jour: 0, pluie: 0, neige: 0.8 },
      { t: 1, haut: '#0d1626', bas: '#4d6272', loin: '#4b6070', pres: '#182633', terre: '#33414e', fond: '#131a22', herbe: '#c3d3dc', feuille: '#7f9aa8', nuage: '#7f919e', voile: 0.4, nuit: 0.7, jour: 0, pluie: 0, neige: 1 },
    ],

    textes: {
      debut: [
        { classe: 'haut', titre: 'Maître Grand-Duc', html: '<p>« Quelqu’un a volé la Grande Lanterne de l’école ! Sans elle, l’hiver ne finira pas. »</p><p>« Le voleur a semé des plumes noires vers la montagne. Suis-les, mais prends garde au froid. »</p>', bouton: 'Je la retrouverai' },
      ],
      lecons: {
        5: { titre: 'Leçon 5 : hululer', html: '<p>« Un hibou qui se tait est à moitié perdu. »</p><p><b>Appuie sur {hou} pour hululer.</b> Le cristal s’illumine et devient solide, et les chauves-souris s’enfuient.</p>', bouton: 'Hou !' },
      },
      fin: [
        { classe: 'bas', titre: 'Le Roi Corbeau', html: '<p>« Croâ ! Tu as traversé ma montagne pour une simple lanterne ? »</p><p>« Elle est à moi, maintenant. Viens donc la chercher dans mon nid… si tu oses. »</p>', bouton: 'J’arrive.' },
      ],
      morale: 'Au loin, une couronne brille au sommet d’une tour en ruine.',
      bilan: 'Le voleur est démasqué',
    },
  });
})();
