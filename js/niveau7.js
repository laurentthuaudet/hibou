// Niveau 7 : Les Abysses (Vol 2). Mêmes unités que le niveau 1 ; ici on descend, les hauteurs sont négatives.
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  // --- Le puits ---
  arc(5, 0.8, 8, 0.8, 0, 3); arc(14, -3, 20, -4, 0, 4); arc(21.5, -6, 21.5, -10, 0, 3); arc(18, -10.5, 14.5, -11, 0, 3); arc(14.5, -14, 18, -18, 0, 4);
  // --- La première nuit ---
  arc(33, -16.5, 38.5, -16.5, 0.6, 4); arc(46, -18, 52, -17, 0, 4);
  arc(59.5, -17, 68, -18, 0.8, 5); arc(72, -26.5, 79, -27.5, 0, 4); arc(65, -27, 60.5, -28.5, 0, 3); arc(87, -27, 92, -27, 0, 3);
  // --- Les coquilles ---
  arc(98.5, -26.5, 106, -26.5, 0.8, 5); arc(110, -28, 118, -28, -0.5, 4);
  // --- Le grand gouffre ---
  arc(131, -28, 141, -28, 1, 6); arc(143, -30, 143, -38, 0, 5); arc(149, -39.5, 162, -39.5, 0.8, 7); arc(150, -26, 150, -22.5, 0, 3);
  arc(166.5, -39.5, 168.5, -39.5, 0, 2); arc(175, -39.5, 177, -39.5, 0, 2);
  // --- La baleine ---
  arc(190, -40, 207, -38, 4, 10); arc(193, -30, 193, -24, 0, 4);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'Les Abysses',
    leconDepart: 7,
    depart: { x: 3, h: 0 },
    finX: 207, finSansVol: true,
    finEnNage: { x: 213, h: -36.2 }, // la ligne finX suffit, à toute hauteur ; Plumo dérive ensuite jusqu'ici, face à l'œil
    nageDouce: true,
    limites: { x0: -4.6, x1: 233, plafond: 20 },
    sols: [
      [-20, -5, 9], [-5, 12, 0],
      [12, 57, -20], [57, 126, -30], [126, 236, -42], // fonds
      [12, 19, -6, -7.5], [17, 24, -12, -13.5], // corniches du puits
      // la falaise, dont le dessous fait le plafond des grottes
      [24, 92, 14, -13], [92, 147, 14, -24], [147, 153, 14, -19], [153, 164, 14, -24], [164, 187, 14, -37], [187, 236, 14, -20],
      [57, 66, -22, -24], [126, 140, -31, -33], [146, 164, -35, -37],
      [215.5, 236, -20, -42, 'baleine'], // son flanc : dessiné avec elle
    ],
    branches: [], fragiles: [], mobiles: [], champignons: [],
    eaux: [[12, 24, -20, -0.4, 'bassin'], [24, 236, -42, -12, 'profond']],
    // Coquilles géantes : [x, h bas, h haut] ; un hululement les ouvre quelques secondes
    portes: [[56, -20, -13], [96, -30, -24], [108, -30, -24], [120, -30, -24], [186, -42, -37]],
    hic: { premier: 12, periode: 9 },
    ennemis: [
      { type: 'baudroie', x: 43, h: -17 },
      { type: 'meduse', x: 77, h: -21, ax: 1, ah: 2.4, v: 0.8 },
      { type: 'baudroie', x: 71, h: -18.5 },
      { type: 'baudroie', x: 83.5, h: -26 },
      { type: 'oursin', x0: 100, x1: 105, h: -30, v: 0.7 },
      { type: 'baudroie', x: 114, h: -26.5 },
      { type: 'crabe', x0: 131, x1: 137, h: -31, v: 1.3 },
      { type: 'baudroie', x: 150.5, h: -30 },
      { type: 'baudroie', x: 135, h: -38 },
      { type: 'meduse', x: 155, h: -39, ax: 1, ah: 1.4, v: 1 },
      { type: 'baudroie', x: 172, h: -40 },
      { type: 'baudroie', x: 180.5, h: -40 },
    ],
    lanternes: [{ x: 25.5, h: -20 }, { x: 54.2, h: -20 }, { x: 93.6, h: -30 }, { x: 127.6, h: -31 }, { x: 165.2, h: -42 }, { x: 188.6, h: -42 }],
    plumes: [{ x: 58.6, h: -28.6 }, { x: 150, h: -20.6 }, { x: 193, h: -21.8 }],
    pages: [{ x: 30, h: -18.9, lecon: 8 }],
    panneaux: [
      { x: 9, h: 0, texte: 'En bas, plus une étoile. Descends avec {bas}, et garde l’oreille ouverte.' },
      { x: 35.5, h: -20, texte: 'Toutes les lumières ne sont pas des lucioles. Dans le doute, hulule ({hou}) !' },
      { x: 51.6, h: -20, texte: 'Une coquille géante barre le passage. Elle s’ouvre quand on hulule ({hou}), mais pas longtemps.' },
      { x: 168, h: -42, texte: 'Trop étroit pour esquiver. Un poisson-lanterne effrayé ferme les yeux et te laisse passer.' },
    ],
    maitres: [{ x: 0.5, h: 0, dir: 1, qui: 'corbeau' }, { x: 218, h: -42, dir: -1, qui: 'baleine', vue: -37.5 }],
    vide: [[-20, -60], [240, -60]],
    lucioles,

    // --- Apparence ---
    ocean: true, iles: true,
    noir: [-5, -14], // la lumière du jour disparaît entre ces deux hauteurs
    ecole: { x: -99, h: 0 },
    sansArbres: [[-99, 2.5], [24, 29], [211, 236]],
    nuages: [-10, 1, 20, 24],
    heures: [
      { t: 0, haut: '#060a1e', bas: '#1f3f66', loin: '#254468', pres: '#0e1c38', terre: '#2f3d5c', fond: '#10182c', herbe: '#5b9cc0', feuille: '#e0709a', nuage: '#6f8fc0', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 0.5, haut: '#05081a', bas: '#1a2f58', loin: '#1f3560', pres: '#0c1630', terre: '#3a3560', fond: '#14132e', herbe: '#8a7fd0', feuille: '#4fd0b8', nuage: '#6f8fc0', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 1, haut: '#05081a', bas: '#1a2f58', loin: '#1f3560', pres: '#0c1630', terre: '#2c4668', fond: '#0f1a30', herbe: '#69c9d8', feuille: '#f0c070', nuage: '#6f8fc0', voile: 0, nuit: 1, jour: 0, pluie: 0 },
    ],

    textes: {
      debut: [
        { classe: 'haut', titre: 'Le Roi Corbeau', html: '<p>« Elle est descendue par là. C’est… très noir. Moi, le noir, j’en ai eu assez dans ma tour. »</p><p>« Je garde l’entrée. Hulule fort, que je sache que tu vas bien. »</p>', bouton: 'Promis' },
      ],
      lecons: {
        8: { titre: 'Leçon 8 : écouter', html: '<p>« Un hibou ne voit pas dans le noir. Il l’écoute. »</p><p><b>Hulule ({hou}) : l’écho dessine ce qui t’entoure</b> pendant quelques secondes. Et guette les « hic » : la lune éclaire un instant les abysses.</p>', bouton: 'Hou !' },
      },
      fin: [
        { classe: 'bas', titre: 'Un œil s’ouvre', html: '<p>Il est plus grand que Plumo tout entier. Et il a l’air bien fatigué.</p><p>« Pardon pour les vagues, petit, dit une voix immense. J’ai bâillé, la lune passait… et je l’ai avalée de travers. Hic. »</p>', bouton: 'Ça fait mal ?' },
        { classe: 'bas', titre: 'La baleine', html: '<p>« Ça pique, et ça ne passe pas. Toute la mer sursaute à cause de moi. »</p><p>« J’ai essayé de retenir mon souffle. Trois cents ans. »</p>', bouton: 'Je vais t’aider' },
      ],
      morale: '« Alors accroche-toi à mon dos, petit. On remonte. »',
      bilan: 'La baleine est retrouvée',
    },
  });
})();
