// Zone d'essai de la nage (prototype du Vol 2). Mêmes unités que le niveau 1. Page : tests/essai-nage.html
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  arc(13.5, -1.5, 22.5, -1.5, -3, 8); arc(38, -5.5, 41.5, 5.5, 0.5, 7);
  arc(58, 5, 62, 6, 0, 3); arc(63.5, 9, 67, 10, 1, 4); arc(73.5, 12, 77, 13, 1, 4); arc(79, 12, 82, 13.5, 0, 3);
  arc(102, 13, 108, 15.8, 0.5, 5); arc(113.5, 10, 121, 13, -0.5, 6);

  (globalThis.NIVEAUX ||= []).push({
    essai: true,
    T: 48,
    nom: 'Essai de nage',
    leconDepart: 7,
    depart: { x: 4, h: 0 },
    finX: 130, finSansVol: true,
    limites: { x0: -4.6, x1: 141, plafond: 36 },
    sols: [
      [-14, -5, 9], [-5, 12, 0], [12, 24, -6], [24, 32, 0], [32, 44, -8], [44, 54, 5],
      [88, 98, 13], [126, 142, 17],
      // rochers dans la grande masse d'eau
      [109, 111, 14, 10.5, 'pierre'], [116, 118, 18, 14, 'pierre'],
    ],
    branches: [], fragiles: [], mobiles: [], champignons: [],
    // [x0, x1, h bas, h haut, genre] : « bassin » entre deux rives, sinon goutte flottante
    eaux: [
      [12, 24, -6, -0.4, 'bassin'], [32, 44, -8, -0.4, 'bassin'],
      [57, 63, 3, 8], [67, 73, 5.5, 11], [77, 83, 8, 14.5],
      [100, 123, 7.5, 17.5],
    ],
    ennemis: [
      { type: 'meduse', x: 105.5, h: 12, ax: 0.6, ah: 2.4, v: 0.9 },
      { type: 'meduse', x: 113.6, h: 13, ax: 0.8, ah: 2.6, v: 1.1 },
      { type: 'meduse', x: 120.5, h: 11.5, ax: 1, ah: 2, v: 1 },
    ],
    lanternes: [{ x: 26, h: 0 }, { x: 46.5, h: 5 }, { x: 90, h: 13 }],
    plumes: [{ x: 38, h: -7 }, { x: 70, h: 16.5 }, { x: 112, h: 9.5 }],
    pages: [],
    panneaux: [
      { x: 8.5, h: 0, texte: 'Dans l’eau, Saut donne une brasse ; garde-le enfoncé pour remonter. Près de la surface, il fait sauter.' },
      { x: 29.5, h: 0, texte: 'Bond de dauphin : plonge avec {bas}, puis Saut. Plus tu descends, plus tu bondis haut.' },
      { x: 51.5, h: 5, texte: 'L’eau flotte, ici. Traverse chaque goutte et saute vers la suivante.' },
      { x: 95.5, h: 13, texte: 'Les méduses piquent. Faufile-toi !' },
    ],
    maitres: [{ x: 137, h: 17, dir: -1 }],
    vide: [[-20, -10], [44, -10], [56, -4], [86, -2], [100, 0], [142, 2]],
    lucioles,

    // --- Apparence provisoire ---
    ecole: { x: -99, h: 0 },
    sansArbres: [[-99, 999]],
    nuages: [-10, 1, 20, 24],
    heures: [
      { t: 0, haut: '#070b22', bas: '#2c2f6b', loin: '#34386f', pres: '#151a3c', terre: '#3a3a5e', fond: '#15162c', herbe: '#4f9aa0', feuille: '#3f7f8c', nuage: '#7d86c9', voile: 0.2, nuit: 1, jour: 0, pluie: 0 },
      { t: 1, haut: '#0a0a26', bas: '#51367c', loin: '#463a78', pres: '#1b1a40', terre: '#40385f', fond: '#17142c', herbe: '#5fa3b0', feuille: '#48809a', nuage: '#8f7fc9', voile: 0.2, nuit: 1, jour: 0, pluie: 0 },
    ],

    textes: {
      debut: [{ classe: 'haut', titre: 'Essai de nage', html: '<p>Une petite zone pour sentir la nage : deux bassins, trois gouttes flottantes, puis des méduses.</p><p>Le décor est provisoire.</p>', bouton: 'À l’eau !' }],
      lecons: {},
      fin: [], morale: 'Alors, elle est comment ?', bilan: 'Essai terminé',
    },
  });
})();
