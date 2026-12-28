// Niveau 6 : Les Récifs flottants (Vol 2). Mêmes unités que le niveau 1.
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  // --- Presque sans poids ---
  arc(5, 0.8, 8, 0.8, 0, 3); arc(12.5, 2, 19.5, 6.5, 2.5, 7); arc(26.5, 7, 32, 12.5, 2.5, 6); arc(37.5, 13, 43, 9.5, 3, 6); arc(50, 8.8, 54, 8.8, 0, 3);
  // --- Les courants ---
  arc(63, 9, 67, 7, -0.5, 4); arc(70, 7.6, 84, 7.6, -1, 8); arc(94.5, 13.8, 97, 13.8, 0, 3); arc(103, 9, 119, 9, 1.5, 9);
  // --- Les bulles ---
  arc(127, 13.8, 130, 13.8, 0, 3); arc(136.5, 14, 136.5, 25, 0, 6); arc(150, 22.4, 162, 25.8, 0, 6); arc(167.5, 24.6, 177, 29.6, 0, 5);
  // --- Le grand bond ---
  arc(186, 30.8, 189, 30.8, 0, 3); arc(198, 24, 198, 44, 0, 9); arc(201, 47, 207, 46, 1, 4); arc(217, 46, 231, 37, 2, 8);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'Les Récifs flottants',
    leconDepart: 7,
    depart: { x: 4, h: 0 },
    finX: 239, finSansVol: true,
    limites: { x0: -4.6, x1: 254, plafond: 64 },
    sols: [
      [-20, -5, 9], [-5, 12, 0],
      [20, 26, 5, 3], [32, 37, 11, 9], [43, 60, 8, 5], // îlots
      [66, 86, 10.8, 9.2], [91, 99, 13, 10], // rivière à deux étages
      [101, 121, 22, 13.9], [101, 121, 4, 2], [123, 133, 13, 9], // tunnel du courant contraire
      [141, 146.5, 24, 21.5], [181, 192, 30, 26],
      [207, 215, 45, 42], [231, 255, 34],
    ],
    branches: [], fragiles: [], mobiles: [], champignons: [],
    eaux: [[61, 91, 5, 15], [99, 123, 4, 14], [195, 201, 21.5, 29.5]],
    // Zones de gravité faible : [x0, x1, h bas, h haut, part de la gravité]
    apesanteur: [[12, 43, -10, 30, 0.35], [193, 230, 10, 64, 0.35]],
    // Courants : [x0, x1, h bas, h haut, poussée px/s, inversé par le « hic »]
    courants: [[64, 88, 10.8, 15, -330], [64, 88, 5, 9.2, 260], [102, 120, 4, 13.9, -340, true]],
    // Bulles : [x, h, x final, h final, durée s, nombre]
    bulles: [[136.5, 10, 136.5, 26, 6, 3], [149.5, 22, 163, 26, 6, 3], [166.5, 24, 178, 30, 6, 3]],
    hic: { premier: 10, periode: 9 },
    ennemis: [
      { type: 'crabe', x0: 21.5, x1: 25, h: 5, v: 1 },
      { type: 'meduse', x: 40, h: 15, ax: 0.8, ah: 1.6, v: 0.9 },
      { type: 'crabe', x0: 49, x1: 55, h: 8, v: 1.5 },
      { type: 'meduse', x: 73, h: 6.6, ax: 0.5, ah: 1.1, v: 1 },
      { type: 'meduse', x: 81, h: 7.4, ax: 0.5, ah: 1.1, v: 1.2 },
      { type: 'oursin', x0: 108, x1: 109.5, h: 4, v: 0.4 },
      { type: 'oursin', x0: 126.5, x1: 129.5, h: 13, v: 0.6 },
      { type: 'crabe', x0: 185, x1: 189.5, h: 30, v: 1.5 },
      { type: 'meduse', x: 222, h: 44, ax: 1.2, ah: 1.8, v: 0.9 },
    ],
    lanternes: [{ x: 33, h: 11 }, { x: 45, h: 8 }, { x: 92.6, h: 13 }, { x: 124.6, h: 13 }, { x: 142.4, h: 24 }, { x: 182.6, h: 30 }, { x: 208.6, h: 45 }],
    plumes: [{ x: 34.5, h: 20.5 }, { x: 76, h: 12.8 }, { x: 136.5, h: 30.2 }],
    pages: [],
    panneaux: [
      { x: 9.8, h: 0, texte: 'Au-delà de ce bord, tu ne pèses presque plus rien. Un petit saut t’emmène très haut.' },
      { x: 57.6, h: 8, texte: 'Deux courants, deux sens. Celui du bas file vers l’est.' },
      { x: 97.2, h: 13, texte: 'Courant contraire, trop fort pour nager. Mais quand la mer a le hoquet, tout se renverse…' },
      { x: 131.4, h: 13, texte: 'Entre dans une bulle, elle t’emporte. Saut pour en sortir ! Quand elle rougit, elle va éclater.' },
      { x: 145.2, h: 24, texte: 'D’une bulle à l’autre. Il en passe toujours une nouvelle.' },
      { x: 190.6, h: 30, texte: 'Plus de poids, et de l’eau pour plonger : voilà de quoi faire le plus grand bond du monde.' },
    ],
    maitres: [{ x: 1, h: 0, dir: 1, qui: 'corbeau' }, { x: 245, h: 34, dir: -1, qui: 'corbeau' }],
    vide: [[-20, -10], [60, -8], [98, -5], [134, 2], [150, 9], [180, 14], [230, 16], [232, 14], [256, 14]],
    lucioles,

    // --- Apparence ---
    ocean: true, iles: true, lueurLune: true,
    ecole: { x: -99, h: 0 },
    sansArbres: [[-99, 3], [66, 86], [101, 121], [241, 249]],
    nuages: [-10, 1, 20, 24],
    heures: [
      { t: 0, haut: '#0d0a2c', bas: '#5a3f8c', loin: '#54428e', pres: '#221d50', terre: '#4f4072', fond: '#1c1636', herbe: '#a893d0', feuille: '#5cc0c4', nuage: '#8f7fc9', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 0.5, haut: '#08132e', bas: '#2a6a86', loin: '#2f6482', pres: '#12304e', terre: '#35506a', fond: '#132338', herbe: '#6fc7b4', feuille: '#f0a35e', nuage: '#7fb0c9', voile: 0, nuit: 1, jour: 0, pluie: 0 },
      { t: 1, haut: '#060a1e', bas: '#1f3f66', loin: '#254468', pres: '#0e1c38', terre: '#2f3d5c', fond: '#10182c', herbe: '#5b9cc0', feuille: '#e0709a', nuage: '#6f8fc0', voile: 0, nuit: 1, jour: 0, pluie: 0 },
    ],

    textes: {
      debut: [
        { classe: 'haut', titre: 'Le Roi Corbeau', html: '<p>« Regarde ça : même les cailloux flottent, par ici. Croâ… j’ai le mal de mer. »</p><p>« Pars devant, je te retrouve de l’autre côté. Quelqu’un doit bien surveiller les arrières. »</p>', bouton: 'À tout de suite' },
      ],
      lecons: {},
      fin: [
        { classe: 'bas', titre: 'Le Roi Corbeau', html: '<p>« Là ! Derrière les étoiles ! Une baleine, grande comme une montagne. »</p><p>« Et à chaque hoquet, son ventre s’éclaire… »</p>', bouton: 'La lune ! Elle l’a avalée !' },
        { classe: 'bas', titre: 'L’ombre s’éloigne', html: '<p>La baleine gémit, bascule, et plonge vers les abysses.</p><p>« Elle n’a pas l’air méchante, dit le Corbeau. Elle a l’air d’avoir mal. »</p>', bouton: 'Alors on la suit' },
      ],
      morale: 'En bas, là où aucune étoile ne brille, un hoquet résonne encore.',
      bilan: 'Les récifs sont franchis',
    },
  });
})();
