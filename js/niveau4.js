// Niveau 4 : Le Nid du Roi Corbeau. Mêmes unités que le niveau 1. Le combat est réglé dans moteur.js (BOSS).
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  arc(7.5, 0.8, 10, 0.8, 0, 3); arc(17.5, 1, 17.5, 11, 0, 6); arc(20, 11.5, 25.5, 9.5, 0.3, 4); arc(31, 8.8, 35, 8.8, 0, 4);
  arc(45, 11, 60, 11, 0.4, 9); arc(70.2, 4, 70.2, 14, 0, 6); arc(74.6, 14.8, 76, 14.8, 0, 2); arc(80.2, 14, 80.2, 23, 0, 6);
  arc(87.5, 22.8, 90, 22.8, 0, 3); arc(98, 25, 98, 33, 0, 6);
  arc(139, 45, 152, 40, 2, 8); arc(154, 39, 168, 39, -3, 8); arc(170, 40, 184, 42, 2.5, 8);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'Le Nid du Roi Corbeau',
    leconDepart: 5,
    depart: { x: 1, h: 0 },
    finX: 191,
    limites: { x0: -4.6, x1: 209, plafond: 62 },
    sols: [
      [-14, -5, 9], [-5, 12, 0], [26, 66, 8], [40, 66, 20, 13, 'pierre'],
      [84, 92, 22], [92, 95, 19], [95, 100, 22],
      [100, 135, 33, undefined, 'pierre'], [135, 137, 50, undefined, 'pierre'],
      [185, 210, 40],
    ],
    pourris: [[92, 22, 3]],
    branches: [[74, 14, 2.5], [113.5, 36, 3], [127.5, 36, 3]],
    fragiles: [], mobiles: [],
    cristaux: [[47.5, 9.6, 2], [52, 9.6, 2], [56.5, 9.6, 2]],
    champignons: [{ x: 98, h: 22 }],
    // Vents intermittents : [x0, x1, h bas, h haut, période s, décalage s]
    vents: [[16, 19, -3, 12, 4.6, 0], [69, 71.5, 0, 15.5, 4.6, 1], [79, 81.7, 6, 27, 4.6, 3]],
    ventDoux: [137, 185, 18, 36],
    ronces: [[44.5, 60.5, 8]],
    ennemis: [
      { type: 'herisson', x0: 31, x1: 37, h: 8, v: 1.1 },
      { type: 'corneille', x: 23, h: 13.2, ax: 1.4, ah: 0.6, v: 1.6 },
      { type: 'corneille', x: 75.2, h: 17, ax: 1.8, ah: 0.7, v: 1.7 },
      { type: 'scarabee', x0: 87, x1: 91, h: 22, v: 1.3 },
    ],
    lanternes: [{ x: 28, h: 8 }, { x: 63.4, h: 8 }, { x: 85.6, h: 22 }, { x: 103.6, h: 33 }],
    plumes: [{ x: 50, h: 21.2 }, { x: 93.5, h: 20.1 }, { x: 136, h: 51.2 }],
    pages: [],
    panneaux: [
      { x: 9.6, h: 0, texte: 'Le vent respire. Attends qu’il souffle avant de t’élancer.' },
      { x: 42.2, h: 8, texte: 'Des ronces partout. Il y avait un pont de cristal, autrefois…' },
      { x: 96, h: 22, texte: 'Tout là-haut, une lumière. Il faudra un sacré rebond.' },
      { x: 106, h: 33, texte: 'Le Roi Corbeau fonce sans regarder. Quand il s’assomme contre un mur : piqué !' },
    ],
    // Arène du boss : murs gauche et droit, hauteur du sol
    boss: { x0: 109, x1: 135, h: 33 },
    grandesLanternes: [{ x: 122, h: 33, avantCloche: true }, { x: 206, h: 40, apresCloche: true }],
    maitres: [
      { x: 196, h: 40, dir: -1, qui: 'mirette', apresCloche: true }, { x: 203, h: 40, dir: -1, qui: 'corbeau', apresCloche: true },
      { x: 199, h: 40, dir: -1, apresCloche: true },
    ],
    vide: [[-20, -6], [12, -5], [26, -4], [30, 2], [66, -1], [80, 2], [86, 14], [137, 14], [138, 16], [184, 16], [186, 8]],
    lucioles,

    // --- Apparence ---
    ecole: { x: -99, h: 0 },
    cavernes: [[40, 66, 7, 13]],
    sansArbres: [[-99, 0], [39, 67], [95, 137], [193, 206]],
    nuages: [-10, 8, 14, 40],
    heures: [
      { t: 0, haut: '#121722', bas: '#6d4a48', loin: '#5a4447', pres: '#20232d', terre: '#38302f', fond: '#17161a', herbe: '#6a6f62', feuille: '#3f4a48', nuage: '#3a3a44', voile: 0.7, nuit: 0.8, jour: 0, pluie: 0 },
      { t: 0.6, haut: '#12131c', bas: '#8c4238', loin: '#683d3c', pres: '#1e1c25', terre: '#352b2b', fond: '#151317', herbe: '#6d6656', feuille: '#46423c', nuage: '#40333a', voile: 0.8, nuit: 0.7, jour: 0, pluie: 0 },
      { t: 1, haut: '#12131c', bas: '#8c4238', loin: '#683d3c', pres: '#1e1c25', terre: '#352b2b', fond: '#151317', herbe: '#6d6656', feuille: '#46423c', nuage: '#40333a', voile: 0.8, nuit: 0.7, jour: 0, pluie: 0 },
    ],
    eclaircie: { t: 1, haut: '#5fa9d3', bas: '#ffe6b5', loin: '#c9c39a', pres: '#66896f', terre: '#74553b', fond: '#46372d', herbe: '#9ccb5e', feuille: '#e79ab0', nuage: '#fff6e4', voile: 0.85, nuit: 0, jour: 1, pluie: 0 },

    textes: {
      debut: [
        { classe: 'bas', titre: 'Aux portes du nid', html: '<p>La tour en ruine se dresse devant Plumo. Tout en haut, la Grande Lanterne brille entre deux branches mortes.</p>', bouton: 'En avant' },
      ],
      lecons: {},
      boss: [
        { classe: 'bas', titre: 'Le Roi Corbeau', html: '<p>« Croâ ! Un poussin dans MON nid ! »</p><p>« Cette lumière ne quittera plus jamais ma tour. »</p>', bouton: 'Rends-la !' },
      ],
      ombre: 'Il s’enveloppe d’ombre ! Quand il est assommé, hulule ({hou}) avant de piquer.',
      vaincu: [
        { classe: 'bas', titre: 'Le Roi Corbeau', html: '<p>« Aïe… Garde-la, ta lanterne. »</p><p>« C’est juste que… il fait si noir ici, l’hiver. Et personne ne vient jamais. »</p>', bouton: 'Alors viens avec nous' },
        { classe: 'bas', titre: 'Le printemps revient', html: '<p>La Grande Lanterne se rallume. Le ciel s’ouvre, et tes plumes se réchauffent.</p><p><b>Tu peux de nouveau voler.</b> L’école est à l’est !</p>', bouton: 'S’envoler' },
      ],
      fin: [
        { classe: 'bas', titre: 'Maître Grand-Duc', html: '<p>« Un hibou qui a peur du vide, une chouette tombée du nid, et maintenant un corbeau. Ma classe est au complet ! »</p>', bouton: 'Houuu !' },
        { classe: 'bas', titre: 'Le Roi Corbeau', html: '<p>« Croâ. Je m’assois où ? »</p>', bouton: 'À côté de moi' },
      ],
      morale: 'Fin. Merci d’avoir volé avec Plumo !',
      bilan: 'La lumière est revenue',
    },
  });
})();
