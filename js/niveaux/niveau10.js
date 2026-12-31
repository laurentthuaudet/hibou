// Niveau 10 : La Poursuite (Vol 3). Règles dans poursuite.js, dessin dans poursuite-vue.js.
// L'écran monte tout seul entre deux troncs distants de 14 cases ; tout est réglé en secondes depuis le départ.
(function () {
  const lucioles = [];
  const traine = (t0, x0, t1, x1, n) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); lucioles.push([t0 + (t1 - t0) * k, x0 + (x1 - x0) * k + Math.sin(k * Math.PI) * 0.6]); } };
  // Les lucioles tracent un chemin sûr ; juste avant une plume dorée, elles y mènent
  traine(2.4, 7, 6.5, 10, 8); traine(9.6, 8, 11, 4.6, 5); traine(15, 8.4, 19, 4.6, 7); traine(22, 5, 24.5, 7, 5);
  traine(28, 7, 32, 4.8, 7); traine(34, 5, 37, 7, 5); traine(41, 7, 45, 9.6, 7); traine(47, 9, 51, 7.5, 6);
  traine(55, 8, 60, 9.6, 8); traine(62, 9, 65, 7, 5); traine(68.4, 5.6, 72.6, 4.2, 7); traine(73.4, 7, 74.4, 9.6, 4);
  traine(82, 5.4, 86.4, 4, 7); traine(88, 5, 91, 7, 5); traine(94.5, 8.4, 98.6, 9.8, 7); traine(99.4, 7.6, 100.5, 4.6, 4);
  traine(108, 8.4, 111.6, 10, 6); traine(113.8, 9.6, 117, 8, 5); traine(120, 4.8, 124, 4, 7); traine(126.4, 3.8, 129.5, 5, 5);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'La Poursuite',
    leconDepart: 9,
    // Vides : le moteur de plateforme ne sert pas ici
    sols: [], branches: [], fragiles: [], ennemis: [], lanternes: [], panneaux: [], heures: [], sansArbres: [], nuages: [], limites: { x0: 0, x1: 14, plafond: 14 },
    // [instant d'entrée en haut de l'écran, x]
    plumes: [[11.4, 3], [74.8, 11], [100.9, 3]],
    lucioles,

    poursuite: {
      fin: 131,
      // Une lanterne au début de chaque partie ; v : vitesse de défilement, en cases par seconde.
      // Une seule nouveauté par partie, et jamais deux dangers rapides en même temps : tests/poursuite-humain.mjs mesure la difficulté.
      sections: [
        { t: 0, v: 4 },
        { t: 26, v: 4.6, texte: 'Lanterne ! Et maintenant, Nelson sort les canons.' },
        { t: 53, v: 5.3, texte: 'Lanterne ! Des abeilles ! Hulule ({hou}) dès que tu les vois.' },
        { t: 80, v: 6, texte: 'Lanterne ! Le vent se lève : quand il souffle, vole contre lui.' },
        { t: 106, v: 6.8, texte: 'Lanterne ! Plus vite, on y est presque !' },
      ],
      // Le bateau change de tronc : [instant, nouveau côté] (1 = droite). Les longues branches poussent en face de lui.
      traversees: [[13.2, -1], [38.5, 1], [66, -1], [92, 1], [118, -1]],
      // [instant d'entrée en haut de l'écran, côté, longueur]
      branches: [
        [3.5, -1, 5], [6.5, -1, 6.5], [9.5, -1, 5.5], [16, 1, 5.5], [19, 1, 7], [22.5, 1, 6],
        [28.8, 1, 6], [32, 1, 7], [35.2, 1, 5.5], [41.6, -1, 6], [45, -1, 7], [48.6, -1, 5.5],
        [56, -1, 7], [58.8, -1, 7.8], [61.8, -1, 6.5], [69.2, 1, 7], [72.2, 1, 7.8], [77.8, 1, 7],
        [82.8, 1, 7], [85.2, 1, 8.2], [87.8, 1, 7], [94.8, -1, 7], [97.2, -1, 8.2], [102.8, -1, 7],
        [108.2, -1, 7], [110.3, -1, 8.4], [112.6, -1, 6.5], [114.4, -1, 8.4], [120.6, 1, 7.5], [122.6, 1, 8.4], [124.8, 1, 6.5], [126.8, 1, 8.4], [128.8, 1, 6],
      ],
      tonneaux: [ // [instant du lâcher, x]
        [7.8, 11.4], [17.6, 3], [22, 2.6], [30.4, 3.4], [37, 3], [43.4, 11], [50.4, 11.2], [60.4, 11], [70.6, 3], [76.6, 3], [84.2, 3.4], [88, 3], [96.2, 11], [110, 11.2], [114.4, 10.8], [122.6, 3], [126, 4],
      ],
      tirs: [33.8, 40.8, 47, 109.4, 116.4, 121.6, 128.4], // boulets visés
      abeilles: [[57.8, 1], [61.6, 1], [65, -1], [71, 1], [112.8, 1], [125.6, -1]], // [instant de l'attaque, d'où elles viennent]
      rafales: [[84, 1], [87.2, 1], [90.4, -1], [95.8, -1], [99.6, -1], [103.8, -1], [109.4, -1], [119.8, 1], [125, 1]], // [instant du souffle, sens]
      repliques: [
        [4.4, 'Capitaine Nelson : « Encore un hibou ? Jetez-lui les tonneaux ! »'],
        [38.6, 'Le perroquet : « Accrochez-vous, on change d’arbre ! »'],
        [66.4, 'Capitaine Nelson : « Mais il ne lâche donc jamais ? »'],
        [92.4, 'Mirette : « Tiens bon, Plumo ! Je cherche une corde ! »'],
        [118.4, 'Le perroquet : « Il vole mieux que moi, c’est agaçant… »'],
        [131, 'Mirette : « La corde ! Attrape-la ! »'],
      ],
    },

    textes: {
      debut: [
        { titre: 'Les arbres géants', html: '<p>Le bateau pirate ne ralentit pas devant la forêt : il roule tout droit… puis tout droit vers le haut.</p>', bouton: 'Moi aussi, alors' },
        { titre: 'En chasse !', html: '<p>L’écran monte tout seul. Vole dans toutes les directions, évite les branches et ce qui tombe du bateau.</p><p class="touches">{chasse}</p>', bouton: 'Rendez-moi Mirette !' },
      ],
      fin: [
        { classe: 'bas', titre: 'Mirette', html: '<p>« Tu m’as suivie jusqu’ici ? Tout là-haut ? Dans ce vent ? »</p><p>« Tu avais perdu des plumes. Je te les rapporte. »</p>', bouton: 'Tirer sur la corde' },
        { classe: 'bas', titre: 'Le perroquet', html: '<p>« Capitaine ! Il y a un hibou qui pend du bateau ! »</p><p>« Alors sortez les tonneaux. Les gros. »</p>', bouton: 'À l’abordage !' },
      ],
      morale: '« Un bateau qui grimpe aux arbres, ça se rattrape. Il suffit de grimper plus vite. »',
      bilan: 'Plumo tient la corde',
    },
  });
})();
