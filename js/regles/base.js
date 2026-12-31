// Règles du jeu, sans aucun accès à la page : ce dossier tourne aussi dans Node (voir tests/). Ici : réglages et niveau chargé. Chaque fichier ajoute ses fonctions à REGLES ; moteur.js les réunit dans MOTEUR.
(function () {
  const T = 48;
  const P = {
    largeur: 30, hauteur: 38,
    vitesse: 270, vitesseVol: 340, accSol: 2400, accAir: 1700,
    gravite: 1900, saut: 645, battement: 560, chuteMax: 720,
    chutePlanee: 90, montee: 310, champignon: 1010, rebond: 540, pique: 950, champignonPique: 1400,
    graviteVol: 1000, battementVol: 430,
    accGlace: 520, rayonHou: 8.5, dureeCristal: 5, dureeFuite: 4.5, dureePorte: 4, poseHou: 0.7,
    // Nage : l'élan pris en plongeant (dureeElan, en s) se rend en bond, d'autant plus fort qu'on est descendu (jusqu'à `fondBond` cases)
    nage: 250, accNage: 1300, brasse: 330, nageHaut: 200, coule: 60, plongeon: 520, nageBas: 330,
    monteeDouce: 280, // niveaux `nageDouce` : on monte comme on descend, sans à-coup ni bond
    bondMin: 650, bondMax: 1000, fondBond: 3, dureeElan: 0.9, dureeBond: 0.45, vitesseBond: 380,
    grandVent: 430, travers: 240, // porté par un grand vent, et vitesse pour s'en écarter
    coyote: 0.1, memoire: 0.12, coeurs: 3,
  };
  const PAUSE_BULLE = 0.4; // entre deux vies d’une bulle

  let portes; // coquilles géantes, en rectangles
  let bulles; // une entrée par bulle : [x, h, x final, h final, durée, décalage]
  let N, sols, branches, fragiles, pourris, cristaux, trappes, herse;
  const VIDE = { souffles: [], pourris: [], eclairs: [], ronces: [], vents: [], champignons: [], mobiles: [], fragiles: [], pages: [],
    cristaux: [], trappes: [], stalactites: [], eaux: [], apesanteur: [], courants: [], bulles: [], portes: [], ventDoux: [0, 0, 0, 0], maitres: [], flux: [], girouettes: [], rafales: [], tonneaux: [], canons: [], cordes: [] };

  // Les autres fichiers gardent sous la main ce qui vient d’être chargé
  const suiveurs = [], quandCharge = (f) => { suiveurs.push(f); };
  function charger(niveau) {
    N = { ...VIDE, ...niveau };
    // Rectangles en pixels (y vers le bas)
    const planche = (genre) => ([x, h, w], i) => ({ x: x * T, w: w * T, y: -h * T, genre, i });
    sols = N.sols.map(([a, b, h, dessous, aspect]) => ({ x: a * T, w: (b - a) * T, y: -h * T, h: (dessous === undefined ? 60 : h - dessous) * T, genre: 'sol', aspect, epais: dessous === undefined }));
    branches = N.branches.map(planche('branche'));
    fragiles = N.fragiles.map(planche('fragile'));
    pourris = N.pourris.map(planche('pourri'));
    cristaux = N.cristaux.map(planche('cristal'));
    trappes = N.trappes.map((q, i) => ({ ...planche('trappe')(q, i), lanterne: q[3], cote: q[4] }));
    // La porte de l'arène, fermée pendant le combat
    portes = N.portes.map(([x, bas, haut, aspect], i) => ({ aspect, x: x * T, w: T, y: -haut * T, h: (haut - bas) * T, genre: 'sol', i }));
    bulles = N.bulles.flatMap(([a, b, c, d, duree, nb]) => Array.from({ length: nb }, (_, i) => [a, b, c, d, duree, (i * (duree + PAUSE_BULLE)) / nb]));
    herse = N.boss && { x: (N.boss.x0 - 1) * T, w: T, y: -(N.boss.h + 28) * T, h: 28 * T, genre: 'sol', aspect: 'pierre' };
    const m = { N, sols, branches, fragiles, pourris, cristaux, trappes, herse, portes, bulles };
    suiveurs.forEach((f) => f(m));
    return N;
  }

  const triangle = (u) => { u = ((u % 2) + 2) % 2; return u < 1 ? u : 2 - u; };
  const lisse = (u) => u * u * (3 - 2 * u);

  function hauteurVide(xc) {
    const v = N.vide;
    if (xc <= v[0][0]) return v[0][1];
    for (let i = 1; i < v.length; i++) if (xc <= v[i][0]) {
      const k = (xc - v[i - 1][0]) / (v[i][0] - v[i - 1][0]);
      return v[i - 1][1] + k * (v[i][1] - v[i - 1][1]);
    }
    return v[v.length - 1][1];
  }

  globalThis.REGLES = { quandCharge, T, P, charger, triangle, lisse, hauteurVide, PAUSE_BULLE };
})();
