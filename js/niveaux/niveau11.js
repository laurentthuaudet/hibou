// Niveau 11 : Le Pont du bateau (Vol 3). Mêmes unités que le niveau 1. Le combat est réglé dans perroquet.js (ORDRES).
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  arc(6, 1.8, 12.5, 1.8, 0.8, 6); arc(20, 3.9, 27, 3.9, 0.8, 5); arc(34, 2.8, 38, 2.8, 0, 3); arc(40.5, 3.9, 54.5, 3.9, 0, 7);
  arc(63, 5.6, 71, 5.6, -1.4, 5); arc(71.6, 5.6, 79.5, 5.6, -1.4, 5); arc(80, 5.6, 88, 5.6, -1.4, 5);
  arc(103, 4.2, 108, 4.2, 1.2, 4); arc(100.5, -1.2, 109, -1.2, 0, 5); arc(113, 4.2, 118, 4.2, 1.2, 4);
  arc(132.5, 7, 132.5, 11, 0, 2); arc(137.7, 12, 137.7, 28, 0, 7); arc(139, 30, 143, 29.5, 0.6, 3); arc(143.5, 26, 143.5, 8, 0, 6);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'Le Pont du bateau',
    leconDepart: 9,
    depart: { x: 1.5, h: 0 },
    finX: 165, finSansVol: true, finBoss: true, // terminé quand le perroquet est battu
    limites: { x0: -4.6, x1: 184, plafond: 40 },
    sols: [
      [-20, -5, 9, undefined, 'pont'],
      // la poupe et ses tonneaux, le pont des canons
      [-5, 14, 0, undefined, 'pont'], [14, 18, 1.5, undefined, 'pont'], [18, 32, 3, undefined, 'pont'], [32, 58, 1, undefined, 'pont'], [58, 62, 3, undefined, 'pont'],
      // après les cordes : le grand pont et sa cale
      [89, 98, 3, undefined, 'pont'], [98, 117, -2, undefined, 'pont'], [98, 104, 3, 2, 'pont'], [107, 114, 3, 2, 'pont'], [111.4, 114.2, -0.8, -2, 'caisse'], [114.2, 115.6, 0.6, undefined, 'pont'], [115.6, 117, 1.8, undefined, 'pont'], [117, 130, 3, undefined, 'pont'],
      // le grand mât
      [130, 141.5, 3, undefined, 'pont'], [140, 141.5, 28, 3, 'mat'],
      // la proue, où attend le perroquet
      [141.5, 177, 6, undefined, 'pont'], [177, 200, 17, undefined, 'pont'],
    ],
    branches: [[40, 3, 3], [46, 3, 3], [52, 3, 3], [131, 6, 3], [135.8, 9, 4.2], [131, 12, 3], [126.3, 21.5, 2.6]],
    vergues: true, // les plateformes sont en bois de gréement
    fragiles: [],
    // Tonneaux qui roulent : chemin en cases (à plat ou tout droit vers le bas), vitesse, période, décalage
    tonneaux: [
      { c: [[29, 3], [17.6, 3], [17.6, 1.5], [13.6, 1.5], [13.6, 0], [4, 0]], v: 4, per: 5.6, dec: 0 },
      { c: [[128.6, 3], [116.6, 3], [116.6, 1.8], [115.2, 1.8], [115.2, 0.6], [114.6, 0.6]], v: 4, per: 5.6, dec: 1 },
    ],
    // Canons : [x, h du boulet, sens, portée, période, décalage]
    canons: [[57.6, 1.6, -1, 17, 4.2, 0], [58.8, 3.6, -1, 10, 4.2, 2.1], [139.4, 9.6, -1, 9, 3.6, 0]],
    // Cordes : [x, h d'attache, longueur, amplitude (radians), période, décalage]
    cordes: [[67, 11, 6.5, 0.7, 3.6, 0], [75.5, 11, 6.5, 0.7, 3.6, Math.PI], [84, 11, 6.5, 0.7, 3.6, 0]],
    // L'ascenseur à vent du grand mât : sa girouette le fait souffler vers le haut
    flux: [{ z: [135.6, 139.9, 9.2, 30], dirs: ['b', 'h'], g: 0 }],
    girouettes: [{ x: 131.8, h: 12, teinte: '#7fd0ff' }],
    // Le pont penche d'un bord à l'autre : on glisse
    roulis: { x0: 89, x1: 130, periode: 7, force: 100 },
    ennemis: [
      { type: 'matelot', x0: 34, x1: 40, h: 1, v: 1.3 },
      { type: 'matelot', x0: 45, x1: 50, h: 1, v: 1.3 },
      { type: 'sabreur', x0: 108.2, x1: 112.8, h: 3, v: 1 },
      { type: 'matelot', x0: 101, x1: 108.5, h: -2, v: 1.4 },
      { type: 'matelot', x0: 121, x1: 126, h: 3, v: 1.3 },
      { type: 'mouette', x: 135, h: 13.8, ax: 2.6, ah: 0.4, v: 1.1 },
      { type: 'mouette', x: 137.8, h: 24, ax: 2.6, ah: 0.5, v: 1.1 },
    ],
    lanternes: [{ x: 31, h: 3 }, { x: 60, h: 3 }, { x: 91.5, h: 3 }, { x: 131.8, h: 3 }, { x: 146, h: 6 }],
    plumes: [{ x: 75.5, h: 8.6 }, { x: 99.2, h: -1.1 }, { x: 127.6, h: 22.6 }],
    pages: [],
    panneaux: [
      { x: 3, h: 0, texte: 'Attention aux tonneaux ! Saute par-dessus, ou rebondis dessus.' },
      { x: 33, h: 1, texte: 'La mèche brûle, puis le boulet part tout droit.' },
      { x: 61, h: 3, texte: 'Saute vers une corde : tu t’y accroches tout seul. Saute encore pour la lâcher.' },
      { x: 94, h: 3, texte: 'Le pont penche ! Et les matelots au sabre ont horreur des fantômes : fais-leur « hou » ({hou}).' },
      { x: 133.4, h: 12, texte: 'Un ascenseur ! Fais « hou » ({hou}) pour tourner la girouette, entre dans le vent et garde Saut enfoncé.' },
      { x: 149.5, h: 6, texte: 'Un perroquet répète tout ce qu’il entend. Même quand il est en train de voler.' },
    ],
    boss: { qui: 'perroquet', nom: 'Le perroquet', pv: 4, x0: 153, x1: 177, h: 6, vue: { x: 165, h: 6 } },
    cage: { x: 165, h: 13 },
    maitres: [{ x: 172, h: 6, dir: -1, qui: 'nelson', vue: 8 }],
    vide: [[-20, -8], [200, -8]],
    lucioles,

    // --- Apparence ---
    roule: 170, // le paysage défile : le bateau avance
    mats: [[10, 0, 15], [46, 1, 15], [67, -9, 16], [84, -9, 16], [110, -2, 17, 3], [158, 6, 21]],
    cavernes: [[98, 117, -2, 2]],
    ecole: { x: -99, h: 0 },
    sansArbres: [[-99, 299]],
    nuages: [-10, 9, 14, 40],
    heures: [
      { t: 0, haut: '#0c1026', bas: '#33406a', loin: '#2a3458', pres: '#121a30', terre: '#5a4030', fond: '#1b1720', herbe: '#5f8468', feuille: '#456a58', nuage: '#566085', voile: 0.45, nuit: 0.9, jour: 0, pluie: 0 },
      { t: 0.6, haut: '#0d0e24', bas: '#463f6c', loin: '#362f58', pres: '#171530', terre: '#5a4030', fond: '#1b1720', herbe: '#64807a', feuille: '#4a6668', nuage: '#625a86', voile: 0.45, nuit: 0.9, jour: 0, pluie: 0 },
      { t: 1, haut: '#140d22', bas: '#7a4250', loin: '#54304a', pres: '#201426', terre: '#5a4030', fond: '#1b1720', herbe: '#7c7a5a', feuille: '#5c5c48', nuage: '#7a5468', voile: 0.45, nuit: 0.7, jour: 0, pluie: 0 },
    ],

    textes: {
      debut: [
        { classe: 'bas', titre: 'À bord', html: '<p>Plumo se hisse sur la poupe. Le bateau roule à toute allure au-dessus de la forêt.</p><p>Quelque part vers l’avant, Mirette appelle.</p>', bouton: 'J’arrive !' },
      ],
      lecons: {},
      boss: [
        { classe: 'bas', titre: 'Mirette', html: '<p>« Plumo ! Il m’a mise en cage ! Il disait que j’avais une jolie voix… il voulait juste me la voler ! »</p>', bouton: 'Quoi ?' },
        { classe: 'bas', titre: 'Le perroquet', html: '<p>« Une jolie voix ? Une jolie voix ! Je les ai toutes, moi, les voix. Même celle du capitaine. »</p><p>« Je n’ai plus besoin d’elle. Ni de toi. »</p>', bouton: 'Laisse-la partir !' },
      ],
      ordres: ['Avec la voix du capitaine : « LES TONNEAUX ! »', 'Avec la voix du capitaine : « FEU ! »', 'Avec la voix du capitaine : « VENT DEBOUT ! »', 'Avec la voix du capitaine : « TOUT À LA FOIS ! »'],
      vise: 'Il va plonger ! Hulule ({hou}) : il voudra t’imiter, et il oubliera de voler.',
      etourdi: 'Il s’est emmêlé les ailes : saute-lui dessus !',
      fin: [
        { classe: 'bas', titre: 'Mirette', html: '<p>« Il racontait de si belles histoires. Elles étaient toutes volées. »</p><p>« Et toi, tu es venu jusqu’ici avec la tienne. »</p>', bouton: 'On rentre ?' },
        { classe: 'bas', titre: 'Le perroquet', html: '<p>« Pas les plumes ! D’accord, j’avoue tout ! Les histoires, les voix… et le nez du capitaine, aussi. »</p><p>« Il était en or. Il brillait. J’ai craqué. »</p>', bouton: 'Le nez du capitaine ?' },
        { classe: 'bas', depart: true, titre: 'Toc. Toc. Toc.', html: '<p>Une jambe de bois frappe le pont.</p><p>« Qui », gronde une grosse voix, « a cassé mon perroquet ? »</p>', bouton: 'Oh, oh' },
      ],
      morale: '« Un perroquet, ça répète. Un ami, ça répond. »',
      bilan: 'Le perroquet est battu',
    },
  });
})();
