// Niveau 12 : Le Capitaine Nelson (fin du Vol 3). Mêmes unités que le niveau 1. Le duel est réglé dans duel.js.
(function () {
  const lucioles = [];
  const arc = (x0, h0, x1, h1, s, n) => {
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); lucioles.push({ x: x0 + (x1 - x0) * k, h: h0 + (h1 - h0) * k + s * 4 * k * (1 - k) }); }
  };
  arc(6, 1.8, 13, 1.8, 0.8, 5); arc(21, 4.3, 27, 4.3, 0.4, 4);
  arc(31, 5.6, 39, 5.6, -1.4, 4); arc(39.5, 5.6, 47, 5.6, -1.4, 4); arc(55, 5.6, 63, 5.6, -1.4, 4); arc(63.5, 5.6, 71, 5.6, -1.4, 4);
  arc(90, 5, 90, 13, 0, 5); arc(90, 16, 90, 22, 0, 3); arc(82.6, 23, 82.6, 26.5, 0, 2); arc(74.3, 28, 74.3, 32, 0, 3); arc(83, 34, 93, 34, 0, 5); arc(104, 27.6, 134, 27.6, 0, 12);
  arc(142, 19.6, 148, 19.6, 0.4, 4); arc(156, 22.6, 163, 22.6, 0.6, 4); arc(166.5, 18.4, 176, 18.4, 0, 5); arc(169, 22.4, 176, 22.4, 0, 4);

  (globalThis.NIVEAUX ||= []).push({
    T: 48,
    nom: 'Le Capitaine Nelson',
    leconDepart: 9,
    depart: { x: 1.5, h: 0 },
    finX: 194,
    duel: { x: 189, h: 21 }, // Nelson attend là : le duel musical commence
    compagne: true, // Mirette accompagne Plumo
    limites: { x0: -4.6, x1: 212, plafond: 48 },
    sols: [
      [-20, -5, 9, undefined, 'pont'],
      // le pont, des tonneaux dans l'escalier
      [-5, 15, 0, undefined, 'pont'], [15, 19, 1.5, undefined, 'pont'], [19, 30, 3, undefined, 'pont'],
      // un îlot entre deux paires de cordes
      [48.5, 54, 3, undefined, 'pont'],
      // le grand mât : une halte à h 12, puis les vergues de l'énigme (voir flux)
      [72.5, 101.5, 3, undefined, 'pont'], [100, 101.5, 30, 3, 'mat'], [92.5, 100, 12, 11, 'pont'], [71.3, 72.5, 38, 10, 'mat'],
      // le château arrière et sa cale
      [138, 149.5, 18, undefined, 'pont'], [149.5, 153, 19.5, undefined, 'pont'], [153, 165, 21, undefined, 'pont'],
      [165, 179.5, 17, undefined, 'pont'], [168.5, 177, 21, 20, 'pont'], [179.5, 181, 18.3, undefined, 'pont'], [181, 182.5, 19.6, undefined, 'pont'],
      [182.5, 206, 21, undefined, 'pont'], [206, 230, 32, undefined, 'pont'],
    ],
    branches: [[85, 21, 3], [79.2, 21.5, 1.3], [92.2, 21, 3.8], [76, 26, 4.5], [76, 33, 4], [95, 30, 5]], // vergue du milieu, support de la girouette bleue, vergue de droite, de gauche, du haut, puis le nid du perroquet
    vergues: true, fragiles: [],
    tonneaux: [
      { c: [[27.2, 3], [18.6, 3], [18.6, 1.5], [14.6, 1.5], [14.6, 0], [4, 0]], v: 4, per: 6.4, dec: 0 },
      { c: [[161.8, 21], [152.6, 21], [152.6, 19.5], [149.1, 19.5], [149.1, 18], [143.2, 18]], v: 4, per: 5.4, dec: 1 },
    ],
    canons: [[178.8, 17.6, -1, 10, 4.2, 0], [184.5, 21.6, -1, 13, 4.2, 2.1]],
    cordes: [[35, 11, 6.5, 0.7, 3.6, 0], [43.5, 11, 6.5, 0.7, 3.6, Math.PI], [59, 11, 6.5, 0.75, 3.4, 0], [67.5, 11, 6.5, 0.75, 3.4, Math.PI]],
    roulis: { x0: 138, x1: 182, periode: 7, force: 100 },
    flux: [
      { z: [88.2, 92.2, 3, 23.5], dirs: ['b', 'h'], g: 0 }, { z: [77, 88.2, 11.6, 15.5], dir: 'g' },
      // L'énigme du mât. Bleue (1) : monte à la vergue de gauche, mais ferme le vent du nid. Verte (2) : au repos, monte tout en haut.
      // De la vergue du milieu, un « hou » tourne les deux ; de celle de droite, la verte seule ; de celle de gauche, la bleue seule.
      { z: [80.5, 85, 16, 27.5], dirs: ['b', 'h'], g: 1 },
      { z: [72.6, 76, 24, 35.5], dirs: ['h', 'b'], g: 2 },
      { z: [80, 96, 32, 37], dirs: ['d', 'g'], g: 1 },
      { z: [100.2, 138.5, 25, 33], dirs: ['g', 'd'], g: 3 },
    ],
    girouettes: [{ x: 83, h: 3, teinte: '#ffb85c' }, { x: 80.1, h: 21.5, teinte: '#7fd0ff' }, { x: 93, h: 21, teinte: '#a6e07a' }, { x: 95.8, h: 30, teinte: '#ff9d6b', nez: true }],
    ennemis: [
      { type: 'matelot', x0: 21, x1: 25, h: 3, v: 1.1 },
      { type: 'sabreur', x0: 76, x1: 81, h: 3, v: 1 },
      { type: 'mouette', x: 113, h: 29.8, ax: 1.2, ah: 1.4, v: 1.1 },
      { type: 'mouette', x: 126, h: 25.8, ax: 1.2, ah: 1.4, v: 1.1 },
      { type: 'matelot', x0: 155, x1: 160, h: 21, v: 1.3 },
      { type: 'sabreur', x0: 170, x1: 175.5, h: 21, v: 1 },
    ],
    lanternes: [{ x: 29, h: 3 }, { x: 51, h: 3 }, { x: 74.5, h: 3 }, { x: 98.6, h: 12 }, { x: 99.3, h: 30 }, { x: 140.5, h: 18 }, { x: 163.5, h: 21 }, { x: 186.6, h: 21 }],
    plumes: [{ x: 39.3, h: 9 }, { x: 78.5, h: 13 }, { x: 166, h: 17.9 }],
    nez: { x: 95.8, h: 30, x0: 94.6, x1: 102 }, // accroché à la girouette du nid : elle ne tourne pas tant qu'on ne l'a pas pris
    pages: [],
    panneaux: [
      { x: 85, h: 3, texte: 'La girouette commande le vent de sa couleur : fais « hou » ({hou}), puis garde Saut enfoncé pour monter.' },
      { x: 87.2, h: 21, texte: 'Un « hou » fait tourner toutes les girouettes que son cercle touche. Ici, il en touche deux.' },
    ],
    // Ce que dit Mirette en chemin
    repliques: [
      { x: 4, h: 0, texte: 'Mirette : « Nelson est au bout du bateau, tout en haut. Je te suis ! »' },
      { x: 73.5, h: 3, texte: 'Mirette : « Le perroquet cache tout ce qui brille en haut du grand mât. »' },
      { x: 98, h: 12, texte: 'Mirette : « Son nid est au-dessus de nous. Reprends le vent, plus haut ! »' },
      { x: 78, h: 26, texte: 'Mirette : « Avant de partir, regarde où souffle le vent d’après. »' },
      { x: 78, h: 33, texte: 'Mirette : « Le nid ! Si le vent bleu voulait bien aller par là… »' },
      { x: 139.5, h: 18, texte: 'Mirette : « Tu entends la jambe de bois ? Il est tout près. »' },
    ],
    maitres: [{ x: 194, h: 21, dir: -1, qui: 'nelson', present: true, vue: 23 }],
    vide: [[-20, -8], [101.5, -8], [102, 8], [138, 8], [230, 8]],
    lucioles,

    // --- Apparence ---
    roule: 170,
    mats: [[10, 0, 15], [35, -9, 16], [43.5, -9, 16], [59, -9, 16], [67.5, -9, 16], [147, 18, 34], [173, 17, 36, 21], [198, 21, 37]],
    cavernes: [[165, 182.5, 17, 20]],
    ecole: { x: -99, h: 0 },
    sansArbres: [[-99, 299]],
    nuages: [-10, 9, 14, 40],
    heures: [
      { t: 0, haut: '#140d22', bas: '#7a4250', loin: '#54304a', pres: '#201426', terre: '#5a4030', fond: '#1b1720', herbe: '#7c7a5a', feuille: '#5c5c48', nuage: '#7a5468', voile: 0.45, nuit: 0.7, jour: 0, pluie: 0 },
      { t: 0.6, haut: '#101634', bas: '#5a4a7c', loin: '#40376a', pres: '#1a1836', terre: '#5a4030', fond: '#1b1720', herbe: '#64807a', feuille: '#4a6668', nuage: '#6f6896', voile: 0.45, nuit: 0.9, jour: 0, pluie: 0 },
      { t: 1, haut: '#0f1230', bas: '#5c4672', loin: '#41386a', pres: '#1c1938', terre: '#5a4030', fond: '#1b1720', herbe: '#7c7a8a', feuille: '#5c5c78', nuage: '#7a6a98', voile: 0.4, nuit: 0.8, jour: 0, pluie: 0 },
    ],

    textes: {
      debut: [
        { classe: 'bas', titre: 'Capitaine Nelson', html: '<p>« Mon perroquet ne chante plus. Et moi, je n’ai plus de nez. Personne ne descend de ce bateau tant que ça ne tourne pas rond ! »</p><p>Il s’en va vers l’arrière. Toc. Toc. Toc.</p>', bouton: 'Son nez…' },
        { classe: 'bas', titre: 'Mirette', html: '<p>« Le perroquet l’a volé. Si on le retrouve, il nous ramènera peut-être ! »</p>', bouton: 'On y va ensemble' },
      ],
      lecons: {},
      nez: { classe: 'bas', titre: 'Le nid du perroquet', html: '<p>Des boutons, trois cuillères, un dé à coudre… et, coincé dans la girouette, un nez en or.</p><p>« Il est tout là-bas, à l’arrière », dit Mirette. « La girouette est libre : le vent peut nous y porter ! »</p>', bouton: 'Prendre le nez' },
      coincee: 'La girouette est coincée : quelque chose brille dedans.',
      sansNez: [{ classe: 'bas', titre: 'Mirette', html: '<p>« Tu cherches le nez ? Tu l’avais oublié dans le nid ! »</p><p>Elle le sort de sous son aile. « Heureusement que je suis là. »</p>', bouton: 'Merci, Mirette !' }],
      duel: [
        { classe: 'bas', titre: 'Capitaine Nelson', html: '<p>« Mon nez ! Alors c’est toi qui l’avais ! »</p>', bouton: 'C’est ton perroquet !' },
        { classe: 'bas', titre: 'Capitaine Nelson', html: '<p>« C’est ce qu’on va voir. Un menteur, ça chante faux. »</p><p>Il frappe le pont de sa jambe de bois, et tout le bateau se met à battre la mesure.</p>', bouton: 'Relever le défi' },
      ],
      gagne: [
        { classe: 'haut', titre: 'Mon nez !', html: '<p>Nelson l’enfile, se racle la gorge… et chante juste, pour la première fois depuis des années.</p>', bouton: 'Bravo, capitaine !' },
        { classe: 'haut', titre: 'Capitaine Nelson', html: '<p>« Tu chantais juste, petit. Alors tu disais vrai. »</p><p>« Moussaillons, demi-tour ! On ramène ces deux-là chez eux. »</p>', bouton: 'À la maison' },
      ],
      fin: [
        { classe: 'bas', titre: 'Maître Grand-Duc', html: '<p>« Vous voilà ! Et… pourquoi y a-t-il un bateau dans la forêt ? »</p>', bouton: 'C’est une longue histoire' },
        { classe: 'bas', titre: 'Mirette', html: '<p>« La prochaine fois que quelqu’un me raconte de belles histoires, je t’emmène les écouter avec moi. »</p>', bouton: 'Promis ?' },
        { classe: 'bas', depart: true, titre: 'Capitaine Nelson', html: '<p>« Si jamais il vous manque un baryton, sifflez ! »</p><p>Dans son seau, le perroquet soupire : « Baryton, baryton… »</p>', bouton: 'Au revoir !' },
      ],
      morale: '« J’ai appris à voler, à plonger et à écouter le vent. Mais c’est à deux qu’on chante le mieux. »',
      bilan: 'Fin',
    },
  });
})();
