// Règles et physique du jeu. Aucun accès à la page : ce fichier tourne aussi dans Node (voir tests/).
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

  let portes; // coquilles géantes, en rectangles
  let bulles; // une entrée par bulle : [x, h, x final, h final, durée, décalage]
  let N, sols, branches, fragiles, pourris, cristaux, trappes, herse;
  const VIDE = { souffles: [], pourris: [], eclairs: [], ronces: [], vents: [], champignons: [], mobiles: [], fragiles: [], pages: [],
    cristaux: [], trappes: [], stalactites: [], eaux: [], apesanteur: [], courants: [], bulles: [], portes: [], ventDoux: [0, 0, 0, 0], maitres: [], flux: [], girouettes: [], rafales: [], tonneaux: [], canons: [], cordes: [] };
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
    return N;
  }

  // Masses d'eau : [x0, x1, h bas, h haut] ; on nage dès que le milieu du corps y est
  const dansEau = (x, y, t) => N.eaux.some(([a, b, bas, haut, , gain]) => x >= a * T && x < b * T && y < -bas * T && y > -(haut + (gain ? gain * maree(t) : 0)) * T);
  // Le hoquet : temps écoulé depuis le dernier « hic » (négatif pendant la seconde d'alerte qui précède le suivant)
  const ALERTE = 1;
  function hoquet(t) {
    if (!N.hic) return null;
    const d = t - N.hic.premier; if (d < 0) return d > -ALERTE ? d : null;
    const u = d % N.hic.periode; return u > N.hic.periode - ALERTE ? u - N.hic.periode : u;
  }
  // Marée, de 0 (basse) à 1 (haute) : elle monte d'un coup après le hic, reste, puis redescend
  function maree(t) {
    const u = hoquet(t); if (u === null || u < 0) return 0;
    return u < 0.7 ? lisse(u / 0.7) : u < 3.6 ? 1 : u < 5.6 ? 1 - lisse((u - 3.6) / 2) : 0;
  }

  const PIQUANTS = ['herisson', 'meduse', 'oursin', 'baudroie', 'sabreur'];
  const PEUREUX = ['chauvesouris', 'corneille', 'baudroie', 'mouette', 'matelot', 'sabreur']; // un hululement les fait fuir // on ne peut pas leur sauter dessus
  // Les courants poussent les nageurs ; certains s'inversent tant que la mer est haute
  const pousse = (c, t) => (c[5] && maree(t) > 0.5 ? -c[4] : c[4]);
  const courant = (x, y, t) => N.courants.reduce((s, c) => s + (x > c[0] * T && x < c[1] * T && y < -c[2] * T && y > -c[3] * T ? pousse(c, t) : 0), 0);
  const poids = (x, y) => { const z = N.apesanteur.find(([a, b, bas, haut]) => x > a * T && x < b * T && y < -bas * T && y > -haut * T); return z ? z[4] : 1; };
  // Bulle : elle suit son trajet, éclate au bout, puis renaît au départ. `tour` compte ses vies.
  const PAUSE_BULLE = 0.4, RAYON_BULLE = 34, ALERTE_BULLE = 1.6; // elle prévient pendant ses dernières secondes
  function bulle(i, t) {
    const [a, b, c, d, duree, decalage] = bulles[i], s = t + decalage, cycle = duree + PAUSE_BULLE, k = (s % cycle) / duree;
    return { x: (a + (c - a) * k) * T, y: -(b + (d - b) * k) * T, vive: k < 1, tour: Math.floor(s / cycle), k, alerte: Math.max(0, 1 - ((1 - k) * duree) / ALERTE_BULLE) }; // alerte : 0, puis monte à 1 à l'éclatement
  }
  // Poisson-lanterne : il guette, ouvre les yeux (alerte), fonce tout droit, puis revient. e.guet = temps depuis qu'il a vu Plumo.
  const GUET = { portee: 4.2, alerte: 0.55, charge: 0.5, distance: 5, retour: 2, repos: 0.6 };
  function place(e, i) {
    const m = ennemi(i, e.t);
    if (m.type !== 'baudroie') return m;
    const g = e.guet[i], [ux, uy] = e.vise[i], c = GUET.alerte + GUET.charge;
    const k = g <= GUET.alerte ? 0 : g < c ? lisse((g - GUET.alerte) / GUET.charge) : g < c + GUET.retour ? 1 - lisse((g - c) / GUET.retour) : 0;
    m.x += ux * k * GUET.distance * T; m.y += uy * k * GUET.distance * T;
    m.etat = g === 0 ? 'guet' : g <= GUET.alerte ? 'alerte' : g < c ? 'charge' : 'retour';
    m.dir = m.etat === 'guet' ? (e.x > m.x ? 1 : -1) : ux < 0 ? -1 : 1;
    return m;
  }
  function majGuet(e, dt, dire) {
    N.ennemis.forEach((m, i) => {
      if (m.type !== 'baudroie') return;
      if (e.fuite[i] > 0) { e.guet[i] = 0; return; } // effrayé : il ferme les yeux
      if (e.guet[i] > 0) { e.guet[i] += dt; if (e.guet[i] > GUET.alerte + GUET.charge + GUET.retour + GUET.repos) e.guet[i] = 0; return; }
      const q = ennemi(i, e.t), dx = e.x - q.x, dy = e.y - q.y, d = Math.hypot(dx, dy);
      if (e.nage && e.invincible <= 0 && d < GUET.portee * T) { e.guet[i] = dt; e.vise[i] = [dx / (d || 1), dy / (d || 1)]; dire('baudroie', { x: q.x, y: q.y }); }
    });
  }
  function creverBulle(e, dire) {
    if (e.bulle < 0) return;
    const b = bulle(e.bulle, e.t); e.crevees[e.bulle] = b.tour; e.bulle = -1;
    dire('pop', { x: e.x, y: e.y - 19 });
  }

  const triangle = (u) => { u = ((u % 2) + 2) % 2; return u < 1 ? u : 2 - u; };
  const lisse = (u) => u * u * (3 - 2 * u);

  function mobile(i, t) {
    const [a, b, h, w, periode] = N.mobiles[i];
    return { x: (a + (b - a) * lisse(triangle((2 * t) / periode))) * T, y: -h * T, w: w * T, genre: 'mobile', i };
  }
  // Les ennemis suivent une ronde qui ne dépend que du temps.
  function ennemi(i, t) {
    const m = N.ennemis[i];
    if (m.type === 'chauvesouris' || m.type === 'corneille' || m.type === 'mouette' || m.type === 'meduse') {
      const a = t * m.v;
      return { type: m.type, x: (m.x + Math.sin(a) * m.ax) * T, y: -(m.h + Math.sin(2 * a) * m.ah) * T, dir: Math.cos(a) > 0 ? 1 : -1, w: 34, h: 24 };
    }
    if (m.type === 'baudroie') return { type: m.type, x: m.x * T, y: (-m.h + Math.sin(t * 1.3 + m.x) * 0.15) * T, dir: 1, w: 50, h: 40 };
    const d = m.x1 - m.x0, u = (t * m.v) / d;
    return { type: m.type, x: (m.x0 + d * triangle(u)) * T, y: -m.h * T, dir: u % 2 < 1 ? 1 : -1, w: 34, h: m.type === 'matelot' || m.type === 'sabreur' ? 36 : m.type === 'herisson' || m.type === 'oursin' ? 26 : 22 };
  }
  // Foudre : le sol brille (alerte 0 à 1), puis l'éclair frappe un court instant.
  function eclair(i, t) {
    const [x, h, periode, decalage] = N.eclairs[i], u = (t + decalage) % periode, a = periode - 1.2;
    return { x: x * T, y: -h * T, alerte: u > a && u < a + 0.95 ? (u - a) / 0.95 : 0, frappe: u >= a + 0.95 };
  }
  // Grands vents : sens actuel [vers la droite, vers le haut], selon la girouette qui les commande
  const SENS = { d: [1, 0], g: [-1, 0], h: [0, 1], b: [0, -1] };
  const sensFlux = (f, girouettes) => SENS[f.dirs ? f.dirs[girouettes[f.g] % f.dirs.length] : f.dir];
  const fluxEn = (x, h) => N.flux.find(({ z }) => x > z[0] && x < z[1] && h > z[2] && h < z[3]);
  // Cap d'une girouette (radians, y vers le bas) : celui des vents qu'elle commande
  const cap = (i, girouettes) => { const [x, y] = sensFlux(N.flux.find((f) => f.g === i), girouettes); return Math.atan2(-y, x); };
  // Rafale : k = 0 au calme, `alerte` monte de 0 à 1 avant le souffle, puis k = 1
  const RAFALE = { alerte: 1.1, souffle: 1.3 };
  function rafale(i, t) {
    const per = N.rafales[i][5], u = t % per, a = per - RAFALE.souffle - RAFALE.alerte;
    return { alerte: u > a && u < a + RAFALE.alerte ? (u - a) / RAFALE.alerte : 0, souffle: u >= a + RAFALE.alerte };
  }
  // À l'abri si un rocher se dresse juste du côté d'où vient le vent
  const abrite = (e, s) => sols.some((q) => q.aspect === 'rocher' && e.y > q.y + 12 && e.y <= q.y + q.h + 4 && (s < 0 ? q.x + 8 > e.x && q.x - e.x < 2.4 * T : q.x + q.w - 8 < e.x && e.x - q.x - q.w < 2.4 * T));
  const pousseeRafale = (e) => N.rafales.reduce((s, [a, b, bas, haut, v], i) => s + (e.x > a * T && e.x < b * T && e.y <= -bas * T + 1 && e.y > -haut * T && rafale(i, e.t).souffle && !abrite(e, v) ? v : 0), 0);
  // ---------- Le bateau pirate ----------
  // Tonneaux d'un chemin à l'instant t : ils tremblent (alerte) au départ, roulent, tombent d'un pont à l'autre
  const TONNEAU = { alerte: 0.9, chute: 9, rayon: 18 };
  function tonneauxDe(i, t) {
    const { c, v, per, dec } = N.tonneaux[i], liste = [];
    const durees = c.slice(1).map(([x, h], k) => Math.abs(x - c[k][0]) / v + Math.abs(h - c[k][1]) / TONNEAU.chute), total = durees.reduce((a, b) => a + b, TONNEAU.alerte);
    for (let u = (((t + dec) % per) + per) % per; u < total; u += per) {
      if (u < TONNEAU.alerte) { liste.push({ x: c[0][0] * T, y: -c[0][1] * T, alerte: 1 - u / TONNEAU.alerte, tour: 0 }); continue; }
      let s = u - TONNEAU.alerte, k = 0, roule = 0; while (k < durees.length - 1 && s > durees[k]) { s -= durees[k]; roule += Math.abs(c[k + 1][0] - c[k][0]); k++; }
      const q = Math.min(1, s / durees[k]), [x0, h0] = c[k], [x1, h1] = c[k + 1];
      liste.push({ x: (x0 + (x1 - x0) * q) * T, y: -(h0 + (h1 - h0) * q) * T, alerte: 0, tour: ((roule + Math.abs(x1 - x0) * q) * T) / TONNEAU.rayon * Math.sign(c[1][0] - c[0][0]) });
    }
    return liste;
  }
  const CANON = { alerte: 1, vitesse: 7.2 };
  function canon(i, t) {
    const [x, h, sens, portee, per, dec] = N.canons[i], u = (t + dec) % per, d = u * CANON.vitesse;
    return { x: x * T, y: -h * T, sens, alerte: u > per - CANON.alerte ? 1 - (per - u) / CANON.alerte : 0, boulet: d < portee ? { x: (x + sens * (0.6 + d)) * T, y: -h * T } : null, u };
  }
  function noeud(i, t) { // bout d'une corde qui se balance
    const [x, h, l, a, per, dec] = N.cordes[i], g = a * Math.sin((t * Math.PI * 2) / per + dec);
    return { x: (x + Math.sin(g) * l) * T, y: (-h + Math.cos(g) * l) * T, ax: x * T, ay: -h * T };
  }
  // Inclinaison du pont, de -1 à 1, avec un palier de chaque côté
  const penche = (e) => { const r = N.roulis; if (!r || e.x < r.x0 * T || e.x > r.x1 * T) return 0; return Math.max(-1, Math.min(1, 1.5 * Math.sin((e.t * Math.PI * 2) / r.periode))); };
  // Un tonneau : on rebondit dessus en tombant, sinon il blesse
  function contactTonneau(e, q, yAvant, dire) {
    const sommet = q.y - 2 * TONNEAU.rayon;
    if (Math.abs(q.x - e.x) > TONNEAU.rayon + 12 || e.y <= sommet || e.y - P.hauteur > q.y - 4) return;
    if (e.vy > 0 && yAvant <= sommet + 14) { e.y = sommet; e.vy = -P.rebond; e.auSol = false; e.support = null; e.coyote = 0; e.pique = false; e.libre = true; e.ailes = 1; dire('tonneauRebond', { x: q.x, y: sommet }); } else blesser(e, q.x, dire);
  }
  const contactBoulet = (e, q, dire) => { if (Math.abs(q.x - e.x) < 24 && q.y > e.y - P.hauteur - 6 && q.y < e.y + 8) blesser(e, q.x, dire); };
  function majBateau(e, yAvant, dt, dire) {
    N.tonneaux.forEach((_, i) => tonneauxDe(i, e.t).forEach((q) => !q.alerte && contactTonneau(e, q, yAvant, dire)));
    N.canons.forEach((_, i) => { const q = canon(i, e.t); if (Math.abs(q.x - e.x) < 16 * T && Math.abs(q.y - e.y) < 9 * T) { if (q.u < dt * 1.01) dire('tir', { x: q.x + q.sens * 30, y: q.y }); if (q.alerte > 0 && q.alerte <= dt * 1.01 / CANON.alerte) dire('meche'); } if (q.boulet) contactBoulet(e, q.boulet, dire); });
    e.lache = Math.max(0, e.lache - dt);
    if (e.corde < 0 && !e.auSol && e.lache <= 0 && e.sonne <= 0) N.cordes.forEach((_, i) => {
      const q = noeud(i, e.t), mx = e.x, my = e.y - 34; let pres = false; // on peut attraper tout le bas de la corde
      for (const k of [0.68, 0.76, 0.84, 0.92, 1]) if (Math.hypot(q.ax + (q.x - q.ax) * k - mx, q.ay + (q.y - q.ay) * k - my) < 34) pres = true;
      if (pres && e.corde < 0) { e.corde = i; e.pique = false; e.vy = 0; dire('corde'); }
    });
  }

  // ---------- Le perroquet ----------
  // vol -> ordre (tonneaux, canons, puis vent) -> annonce -> plonge -> remonte (une à trois fois) -> on recommence.
  // Un hululement pendant l'annonce ou le plongeon l'étourdit : il veut l'imiter et oublie de voler. À la fin, il répond une fois.
  const PERRO = { etourdi: 4.5, annonce: 1.5, vitesse: 500, hauteur: 46 };
  function lancer(b, genre, cote, h, v) { const A = N.boss; b.plumes.push({ genre, x: (cote < 0 ? A.x0 + 0.6 : A.x1 - 0.6) * T, y: -(A.h + h) * T, vx: -cote * v, t: 0, tour: 0 }); }
  function houPerroquet(e, dire) {
    const b = e.boss; if (b.etat !== 'annonce' && b.etat !== 'plonge') return;
    if (b.repond > 0) { b.repond--; e.vx = (e.x < b.x ? -1 : 1) * 380; passer(b, 'annonce'); dire('imite', { x: b.x, y: b.y }); } else { passer(b, 'etourdi'); b.vy = 0; dire('etourdi', { x: b.x, y: b.y }); }
  }
  function majPerroquet(e, yAvant, dt, dire) {
    const A = N.boss, b = e.boss, gauche = A.x0 * T, droite = A.x1 * T, sol = -A.h * T, phase = phaseDe(b), debut = b.t === 0; b.t += dt;
    const vers = (x, y, v) => { const k = Math.min(1, v * dt); b.x += (x - b.x) * k; b.y += (y - b.y) * k; };
    if (b.etat !== 'ordre') b.vent = 0;
    if (['vol', 'ordre', 'annonce'].includes(b.etat)) b.dir = e.x > b.x ? 1 : -1;
    switch (b.etat) {
      case 'attente': if (e.x > gauche + 2.5 * T && e.y <= sol + 1) { passer(b, 'vol'); b.cote = 1; b.plumes = []; dire('boss'); } return;
      case 'vaincu': b.y += (sol - b.y) * Math.min(1, 6 * dt); return;
      case 'vol': vers((gauche + droite) / 2, sol - 6 * T, 3); if (b.t > 1.2) { b.lancees = 0; b.cote = e.x > (gauche + droite) / 2 ? -1 : 1; passer(b, 'ordre'); } break;
      case 'ordre': {
        if (debut) dire('ordre', { n: phase });
        vers((gauche + droite) / 2 + Math.sin(b.t * 1.4) * 5 * T, sol - 6.2 * T, 3);
        const [n, ecart] = [[3, 1.5], [4, 1.35], [3, 1.6]][phase];
        if (phase === 2) b.vent = b.t > 0.8 ? -b.cote * 95 : 0;
        if (b.lancees < n && b.t > 0.7 + b.lancees * ecart) {
          if (phase === 1) { lancer(b, 'boulet', b.lancees % 2 ? -b.cote : b.cote, 0.55, 330); dire('meche'); } else { lancer(b, 'tonneau', phase === 2 && b.lancees === 1 ? -b.cote : b.cote, 0, 215); dire('tonneau'); }
          b.lancees++;
        }
        if (b.t > 0.7 + n * ecart + 0.6 && !b.plumes.length) { // le pont est dégagé : un seul danger à la fois
          b.charges = phase + 1; b.repond = phase === 2 ? 1 : 0; passer(b, 'annonce'); }
        break;
      }
      case 'annonce': {
        if (debut) dire('vise', { n: phase });
        const s = b.x > e.x ? 1 : -1; vers(Math.max(gauche + 50, Math.min(droite - 50, e.x + s * 4.2 * T)), sol - 4.4 * T, 4);
        if (b.t > PERRO.annonce) { const dx = e.x - b.x, dy = e.y - 20 - b.y, l = Math.hypot(dx, dy) || 1; b.vise = [dx / l, Math.max(0.35, dy / l)]; passer(b, 'plonge'); dire('croa'); }
        break;
      }
      case 'plonge':
        b.x += b.vise[0] * PERRO.vitesse * dt; b.y += b.vise[1] * PERRO.vitesse * dt; b.dir = b.vise[0] > 0 ? 1 : -1;
        if (Math.abs(b.x - e.x) < 34 && b.y > e.y - P.hauteur - 14 && b.y - 34 < e.y) blesser(e, b.x, dire);
        if (b.y > sol - 6 || b.x < gauche + 20 || b.x > droite - 20) { b.y = Math.min(b.y, sol - 6); b.charges--; passer(b, 'remonte'); }
        break;
      case 'remonte': vers(b.x, sol - 5 * T, 3.5); if (b.t > 1) passer(b, b.charges > 0 ? 'annonce' : 'vol'); break;
      case 'etourdi': {
        b.vy = Math.min(700, b.vy + 1500 * dt); b.y = Math.min(sol, b.y + b.vy * dt);
        const sommet = b.y - PERRO.hauteur;
        if (b.t > 0.15 && e.vy > 0 && Math.abs(e.x - b.x) < 54 && yAvant <= sommet + 14 && e.y >= sommet) {
          e.y = sommet; e.vy = -600; e.auSol = false; e.libre = true; e.pique = false; e.ailes = 1; e.invincible = Math.max(e.invincible, 1); b.pv--; b.plumes = [];
          if (b.pv > 0) { passer(b, 'touche'); dire('bossTouche', { x: b.x, y: b.y - 30 }); } else { passer(b, 'vaincu'); e.vaincu = true; dire('vaincu', { x: b.x, y: b.y - 30 }); }
        } else if (b.t > PERRO.etourdi) passer(b, 'vol');
        break;
      }
      case 'touche': vers(b.x, sol - 6 * T, 3); if (b.t > 1.3) passer(b, 'vol'); break;
    }
    for (const q of b.plumes) {
      q.t += dt; if (q.t < 1) continue;
      q.x += q.vx * dt; q.tour += (q.vx * dt) / TONNEAU.rayon;
      if (q.genre === 'boulet') { if (q.t - dt < 1) dire('tir', { x: q.x, y: q.y }); contactBoulet(e, q, dire); } else contactTonneau(e, q, yAvant, dire);
    }
    b.plumes = b.plumes.filter((q) => q.x > gauche && q.x < droite);
  }
  const ventActif = (v, t) => !v[4] || (t + v[5]) % v[4] < v[4] * 0.66;
  // Stalactite : elle tremble, tombe, puis repousse. `depuis` = temps depuis le déclenchement (0 = au repos).
  const TREMBLE = 0.55, REPOUSSE = 3.6;
  function stalactite(i, depuis) {
    const [x, haut, bas] = N.stalactites[i], libre = Math.max(0, depuis - TREMBLE);
    const pointe = -haut * T + 58 + 0.5 * 1700 * libre * libre, sol = -bas * T;
    return { x: x * T, haut: -haut * T, sol, pointe: Math.min(pointe, sol), tremble: depuis > 0 && libre === 0, tombe: libre > 0 && pointe < sol, brisee: pointe >= sol };
  }

  // ---------- Le Roi Corbeau ----------
  // perche -> (plumes) -> annonce -> charge (une à trois fois) -> assommé -> on recommence
  const BOSS = { pv: 3, largeur: 38, hauteur: 62, assomme: 4.2 };
  const phaseDe = (b) => BOSS.pv - b.pv; // 0, 1 ou 2
  const combat = (e) => !!e.boss && e.boss.etat !== 'attente' && e.boss.etat !== 'vaincu';
  function passer(b, etat) { b.etat = etat; b.t = 0; }
  function majBoss(e, dt, dire) {
    const A = N.boss, b = e.boss, gauche = A.x0 * T, droite = A.x1 * T, sol = -A.h * T;
    b.t += dt;
    const phase = phaseDe(b), bord = b.cote < 0 ? gauche + 80 : droite - 80;
    const vers = (x, y, v) => { const k = Math.min(1, v * dt); b.x += (x - b.x) * k; b.y += (y - b.y) * k; };
    switch (b.etat) {
      case 'attente':
        if (e.x > gauche + 2.5 * T && e.y <= sol + 1) { passer(b, 'perche'); b.cote = 1; b.ombre = false; b.plumes = []; b.salve = false; dire('boss'); }
        return;
      case 'vaincu': return;
      case 'perche':
        if (b.t <= dt * 1.5) { b.ombre = phase > 0; if (b.ombre) dire('ombre'); }
        vers(bord, sol - 5.5 * T, 4); b.dir = -b.cote;
        if (b.t > 1.3) { b.charges = phase + 1; b.lancees = 0; passer(b, 'plumes'); }
        break;
      case 'plumes': {
        const n = 4 + phase * 2;
        vers((gauche + droite) / 2 + Math.sin(b.t * 1.8) * 8 * T * b.cote, sol - 6.5 * T, 3); b.dir = e.x > b.x ? 1 : -1;
        if (b.lancees < n && b.t > 0.5 + b.lancees * 0.5) {
          // une sur deux vise Plumo, les autres ferment les côtés
          const ecart = [0, 3, 0, -3][b.lancees % 4] * T;
          b.plumes.push({ x: Math.max(gauche + 30, Math.min(droite - 30, e.x + ecart)), y: sol - 9 * T, t: 0 });
          b.lancees++; dire('plumeNoire');
        }
        if (b.lancees >= n && b.t > 0.5 + n * 0.5 + 0.7) passer(b, 'annonce');
        break;
      }
      case 'annonce':
        vers(bord, sol, 9); b.dir = -b.cote;
        if (b.t <= dt * 1.5) dire('croa');
        if (b.t > (b.enchaine ? 0.75 : 1)) { b.y = sol; passer(b, 'charge'); }
        break;
      case 'charge':
        b.dir = -b.cote; b.x += b.dir * (560 + phase * 70) * dt; b.y = sol;
        if (b.dir > 0 ? b.x > droite - 60 : b.x < gauche + 60) {
          b.x = b.dir > 0 ? droite - 60 : gauche + 60;
          b.cote = -b.cote; b.charges--; b.enchaine = b.charges > 0;
          passer(b, b.enchaine ? 'annonce' : 'assomme'); dire(b.enchaine ? 'frein' : 'choc', { x: b.x, y: b.y });
        }
        break;
      case 'assomme': if (b.t > BOSS.assomme) passer(b, 'perche'); break;
      case 'touche': vers(b.x, sol - 5 * T, 3); if (b.t > 1.2) passer(b, 'perche'); break;
    }
    for (const q of b.plumes) {
      q.t += dt; if (q.t > 0.65) q.y += 640 * dt;
      if (q.t > 0.65 && Math.abs(q.x - e.x) < 24 && q.y > e.y - 44 && q.y - 34 < e.y) { q.y = sol + 99; blesser(e, q.x, dire); }
    }
    b.plumes = b.plumes.filter((q) => q.y < sol);
  }
  function contactBoss(e, yAvant, pique, dire) {
    const b = e.boss, dx = Math.abs(e.x - b.x), sommet = b.y - BOSS.hauteur;
    if (b.etat === 'charge' && dx < BOSS.largeur + 12 && e.y > sommet + 8) return blesser(e, b.x, dire);
    if (b.etat !== 'assomme' || e.vy <= 0 || dx > 62 || yAvant > sommet + 12 || e.y < sommet) return;
    e.y = sommet; e.vy = -640; e.auSol = false; e.libre = true; e.pique = false; e.ailes = 1;
    if (!pique || b.ombre) { dire(b.ombre ? 'bouclier' : 'ding'); return; }
    b.pv--; b.plumes = []; e.invincible = Math.max(e.invincible, 1);
    if (b.pv > 0) { passer(b, 'touche'); dire('bossTouche', { x: b.x, y: b.y - 40 }); }
    else { passer(b, 'vaincu'); e.vaincu = true; e.vol = true; dire('vaincu', { x: b.x, y: b.y - 40 }); }
  }

  // ---------- La baleine ----------
  // e.phase : 0 sur son dos (déloger les éclats), 1 dans son ventre (trouver la lune), 2 réveiller les trois échos,
  // 3 le geyser, 4 guérie. C'est aussi le nombre d'étoiles rallumées, sauf 4.
  const dansJet = (e) => { const B = N.baleine; return !!B && e.phase === 3 && e.x > B.jet[0] * T && e.x < (B.jet[1] + 1) * T && -e.y / T >= B.jet[2] - 1; };
  function majBaleine(e, dt, hic, pique, dire) {
    const B = N.baleine, [d0, d1, dh] = B.dos, dos = -dh * T;
    if (e.phase === 0) {
      const reste = e.eclats.filter((v) => v > 0).length;
      if (hic) { // la secousse court sur son dos : d'un côté, de l'autre, puis des deux
        const droite = { x: d1 * T, dir: -1 }, gauche = { x: d0 * T, dir: 1 };
        e.vagues = reste === 1 ? [gauche, droite] : reste === 2 ? [gauche] : [droite];
      }
      e.vagues = e.vagues.map((v) => ({ x: v.x + v.dir * 390 * dt, dir: v.dir })).filter((v) => v.x > d0 * T - 5 && v.x < d1 * T + 5);
      for (const v of e.vagues) if (Math.abs(v.x - e.x) < 32 && e.y > dos - 40 && e.y <= dos + 2) blesser(e, v.x, dire);
      if (pique && e.auSol && e.y === dos) B.eclats.forEach((x, i) => {
        if (e.eclats[i] <= 0 || Math.abs(e.x - x * T) > 46) return;
        e.eclats[i]--; e.vy = -430; e.auSol = false; e.libre = true;
        dire(e.eclats[i] ? 'eclatFendu' : 'eclat', { x: x * T, y: dos });
      });
      if (e.eclats.every((v) => v <= 0)) {
        e.phase = 1; e.vagues = [];
        dire('avalee');
        reapparaitre(e, B.entree.x * T, -B.entree.h * T); e.surX = e.x; e.surY = e.y; e.coeurs = P.coeurs;
      }
    } else if (e.phase === 1) {
      if (Math.hypot(e.x - B.lune.x * T, e.y - 19 + B.lune.h * T) < 100) { e.phase = 2; dire('lune'); }
    } else if (e.phase === 2) {
      e.echos = e.echos.map((v) => Math.max(0, v - dt));
      if (e.hulule === 0) B.echos.forEach(([x, h], i) => {
        if (Math.hypot(e.x - x * T, e.y - 19 + h * T) > B.portee * T) return;
        e.echos[i] = B.tenue; dire('echo', { x: x * T, y: -h * T, n: e.echos.filter((v) => v > 0).length });
      });
      if (e.echos.every((v) => v > 0)) { e.phase = 3; e.portes = e.portes.map(() => Infinity); dire('peur'); }
    } else if (e.phase === 3 && -e.y / T > B.jet[3]) { e.phase = 4; e.vaincu = true; e.vol = true; e.nage = false; e.libre = true; dire('vaincu', { x: e.x, y: e.y - 40 }); }
  }

  function hauteurVide(xc) {
    const v = N.vide;
    if (xc <= v[0][0]) return v[0][1];
    for (let i = 1; i < v.length; i++) if (xc <= v[i][0]) {
      const k = (xc - v[i - 1][0]) / (v[i][0] - v[i - 1][0]);
      return v[i - 1][1] + k * (v[i][1] - v[i - 1][1]);
    }
    return v[v.length - 1][1];
  }

  function creer() {
    const x = N.depart.x * T, y = -N.depart.h * T;
    return {
      t: 0, chrono: 0,
      x, y, vx: 0, vy: 0, dir: 1,
      auSol: true, support: null, coyote: 0, tampon: 0, ailes: 0, planeur: false, dansVent: false, libre: false, battu: 9,
      nage: false, elan: 0, fond: 0, bond: 0, bulle: -1, corde: -1, lache: 0, repos: 0, crevees: bulles.map(() => -1),
      lecon: N.leconDepart, vol: false, pique: false, trouvee: false, cloche: false,
      perces: N.pourris.map(() => false),
      hulule: 9, cristaux: N.cristaux.map(() => 0), fuite: N.ennemis.map(() => 0), guet: N.ennemis.map(() => 0), vise: N.ennemis.map(() => [0, 0]), portes: N.portes.map(() => 0), girouettes: N.girouettes.map(() => 0), porte: null, stal: N.stalactites.map(() => 0),
      vaincu: false,
      phase: 0, eclats: N.baleine ? N.baleine.eclats.map(() => N.baleine.coups) : [], vagues: [], echos: N.baleine ? N.baleine.echos.map(() => 0) : [],
      boss: N.boss ? { pv: BOSS.pv, etat: 'attente', t: 0, x: (N.boss.x1 - 5) * T, y: -N.boss.h * T, dir: -1, cote: 1, ombre: false, plumes: [], charges: 0, lancees: 0, enchaine: false } : null,
      coeurs: P.coeurs, invincible: 0, sonne: 0,
      surX: x, surY: y, lanterne: -1,
      morts: N.ennemis.map(() => false),
      casse: N.fragiles.map(() => 0), // 0 = intacte, >0 = temps depuis le contact
      prises: new Uint8Array(N.lucioles.length), nbLucioles: 0,
      plumes: N.plumes.map(() => false), chutes: 0, fini: false,
    };
  }

  const DUREE_CASSE = 0.65, DUREE_RETOUR = 3;
  const fragileActive = (e, i) => e.casse[i] < DUREE_CASSE;

  function reapparaitre(e, x, y) {
    Object.assign(e, { x, y, vx: 0, vy: 0, auSol: true, support: null, planeur: false, pique: false, invincible: 1.6, sonne: 0.25, tampon: 0, libre: false, nage: false, elan: 0, bond: 0, bulle: -1, porte: null, corde: -1 });
  }
  function perdreCoeur(e, dire) {
    e.coeurs--;
    if (e.coeurs > 0) return false;
    // Plus de cœurs : retour à la dernière lanterne, sans autre pénalité.
    const l = N.lanternes[e.lanterne];
    const x = (l ? l.x : N.depart.x) * T, y = -(l ? l.h : N.depart.h) * T;
    reapparaitre(e, x, y);
    e.surX = x; e.surY = y;
    e.coeurs = P.coeurs; e.morts.fill(false);
    // Le Roi Corbeau garde ses blessures : on reprend le combat là où on en était
    if (combat(e)) Object.assign(e.boss, { etat: 'attente', t: 0, x: (N.boss.x1 - 5) * T, y: -N.boss.h * T, dir: -1, plumes: [], ombre: false, vent: 0 });
    dire('evanoui');
    return true;
  }
  function chuter(e, dire) {
    e.chutes++;
    dire('chute');
    if (!perdreCoeur(e, dire)) reapparaitre(e, e.surX, e.surY);
  }
  function blesser(e, depuisX, dire) {
    if (e.invincible > 0) return;
    creverBulle(e, dire); e.corde = -1; e.lache = 0.6;
    dire('blesse');
    if (perdreCoeur(e, dire)) return;
    e.pique = false; e.invincible = 1.6; e.sonne = 0.28; e.auSol = false; e.libre = true;
    e.vx = (e.x < depuisX ? -1 : 1) * 260; e.vy = -360;
  }

  // Avance d'un pas. entree = { dir: -1|0|1, saut: tenu, appui: vient d'être pressé, bas: piqué demandé, basTenu: tenu, hou: hululement demandé }
  function avancer(e, entree, dt, dire) {
    if (e.fini) return;
    const tAvant = e.t;
    e.t += dt; e.chrono += dt; e.battu += dt; e.hulule += dt;
    e.invincible = Math.max(0, e.invincible - dt);
    e.sonne = Math.max(0, e.sonne - dt);
    for (let i = 0; i < e.cristaux.length; i++) e.cristaux[i] = Math.max(0, e.cristaux[i] - dt);
    for (let i = 0; i < e.fuite.length; i++) e.fuite[i] = Math.max(0, e.fuite[i] - dt);
    if (entree.hou && e.lecon >= 5 && e.hulule > P.poseHou) {
      e.hulule = 0; dire('hou');
      const r = P.rayonHou * T, pres = (x, y) => Math.hypot(x - e.x, y - e.y) < r;
      cristaux.forEach((s, i) => { if (pres(Math.max(s.x, Math.min(s.x + s.w, e.x)), s.y)) e.cristaux[i] = P.dureeCristal; });
      N.ennemis.forEach((m, i) => { if (PEUREUX.includes(m.type) && !e.morts[i]) { const q = ennemi(i, e.t); if (pres(q.x, q.y)) e.fuite[i] = P.dureeFuite; } });
      portes.forEach((s, i) => { if (!s.aspect && pres(s.x + s.w / 2, Math.max(s.y, Math.min(s.y + s.h, e.y)))) { if (!e.portes[i]) dire('porte', { x: s.x + s.w / 2, y: s.y + s.h / 2 }); e.portes[i] = P.dureePorte; } });
      N.girouettes.forEach((q, i) => { if (pres(q.x * T, (-q.h - 1.5) * T)) { e.girouettes[i]++; dire('girouette', { i, x: q.x * T, y: (-q.h - 2) * T }); } });
      if (e.boss && N.boss.qui === 'perroquet' && pres(e.boss.x, e.boss.y)) houPerroquet(e, dire);
      if (e.boss && e.boss.ombre && pres(e.boss.x, e.boss.y)) { e.boss.ombre = false; dire('dissipe', { x: e.boss.x, y: e.boss.y - 40 }); }
    }
    for (let i = 0; i < e.stal.length; i++) {
      const s = stalactite(i, e.stal[i]);
      if (e.stal[i] > 0) {
        e.stal[i] += dt;
        if (!s.brisee && stalactite(i, e.stal[i]).brisee) dire('brise', { x: s.x, y: s.sol });
        if (e.stal[i] > REPOUSSE) e.stal[i] = 0;
      } else if (Math.abs(e.x - s.x) < 62 && e.y > s.haut && e.y <= s.sol + 1) { e.stal[i] = dt; dire('tremble', { x: s.x, y: s.haut }); }
    }
    majGuet(e, dt, dire);
    portes.forEach((s, i) => { // une coquille ne se referme jamais sur Plumo
      if (e.portes[i] > 0) e.portes[i] = Math.max(e.x + P.largeur > s.x && e.x - P.largeur < s.x + s.w ? 0.05 : 0, e.portes[i] - dt);
    });
    const murs = combat(e) ? [...sols, herse] : portes.length ? [...sols, ...portes.filter((s) => !(e.portes[s.i] > 0))] : sols;
    for (let i = 0; i < e.casse.length; i++) if (e.casse[i] > 0) {
      const avant = e.casse[i];
      e.casse[i] += dt;
      if (avant < DUREE_CASSE && e.casse[i] >= DUREE_CASSE) dire('casse', { i });
      if (e.casse[i] > DUREE_CASSE + DUREE_RETOUR) e.casse[i] = 0;
    }

    // Un tronc flottant emmène son passager
    if (e.auSol && e.support && e.support.genre === 'mobile') {
      e.x += mobile(e.support.i, e.t).x - mobile(e.support.i, tAvant).x;
    }

    const hAvant = hoquet(tAvant), hApres = e.phase >= 3 ? null : hoquet(e.t); // la grande frayeur le guérit
    const hic = hApres !== null && hApres >= 0 && (hAvant === null || hAvant < 0);
    if (hApres !== null) {
      if (hApres < 0 && !(hAvant < 0)) dire('grondement');
      if (hic) dire('hic');
    }

    // --- Entrée et sortie de l'eau ---
    e.elan = Math.max(0, e.elan - dt); e.bond = Math.max(0, e.bond - dt);
    const nageait = e.nage;
    const jet = dansJet(e);
    e.nage = jet || dansEau(e.x, e.y - 19, e.t);
    if (e.nage !== nageait) {
      if (Math.abs(e.vy) > 160) dire('plouf', { x: e.x, y: e.y - 19, force: Math.abs(e.vy) });
      if (!e.nage) { e.libre = true; e.elan = 0; }
      else if (e.pique) { e.pique = false; e.elan = e.lecon >= 7 ? P.dureeElan : 0; e.fond = P.fondBond * T / 2; e.vy = P.plongeon; }
    }
    const surface = e.nage && !dansEau(e.x, e.y - 49, e.t);

    // --- Commandes ---
    const dir = e.sonne > 0 ? 0 : entree.dir;
    if (dir) e.dir = dir;
    const centre = -e.y / T + 0.4;
    // Les bourrasques poussent les ailes ouvertes
    const souffle = e.planeur ? N.souffles.reduce((s, [a, b, bas, haut, f]) => s + (e.x > a * T && e.x < b * T && centre > bas && centre < haut ? f : 0), 0) : 0;
    const but = e.nage ? dir * (e.bond > 0 ? P.vitesseBond : P.nage) : dir * (e.vol && !e.auSol ? P.vitesseVol : P.vitesse) * (e.pique ? 0.5 : 1) + souffle + pousseeRafale(e) + (e.boss?.vent || 0) + (e.auSol && N.roulis ? penche(e) * N.roulis.force : 0);
    const grand = e.nage || !N.flux.length ? null : fluxEn(e.x / T, centre), [fx, fy] = grand ? sensFlux(grand, e.girouettes) : [0, 0], vFlux = grand ? grand.v || P.grandVent : 0;
    const flot = e.nage ? courant(e.x, e.y - 19, e.t) : 0;
    if (e.sonne <= 0) {
      const a = (e.nage ? P.accNage : e.auSol ? (e.support && e.support.aspect === 'glace' ? P.accGlace : P.accSol) : P.accAir) * dt;
      // Porté : dans l'axe, le vent décide ; en travers, on se déplace, ou on se recentre tout seul
      const porte = e.planeur && grand ? (fx ? fx * vFlux * (dir === -fx ? 0.6 : 1) : dir ? dir * P.travers : Math.max(-90, Math.min(90, ((grand.z[0] + grand.z[1]) * T / 2 - e.x) * 2))) : null;
      e.vx += Math.max(-a, Math.min(a, (porte ?? but + flot) - e.vx));
    }
    e.tampon = entree.appui ? P.memoire : Math.max(0, e.tampon - dt);
    if (e.nage) { e.coyote = surface ? P.coyote : 0; e.ailes = e.lecon >= 1 ? 1 : 0; } // près de la surface, on saute comme depuis le sol
    else if (e.auSol) { e.coyote = P.coyote; e.ailes = e.lecon >= 1 ? 1 : 0; } else e.coyote = Math.max(0, e.coyote - dt);

    if (e.bulle >= 0) {
      const b = bulle(e.bulle, e.t);
      if (b.vive && Math.ceil(b.alerte * 4) > Math.ceil(bulle(e.bulle, tAvant).alerte * 4)) dire('bulleAlerte', { alerte: b.alerte });
      if (e.tampon > 0) { creverBulle(e, dire); e.coyote = P.coyote; e.ailes = e.lecon >= 1 ? 1 : 0; } // on saute depuis la bulle
      else if (!b.vive || e.crevees[e.bulle] === b.tour || entree.bas) { creverBulle(e, dire); e.vy = entree.bas ? 0 : -300; e.libre = true; e.ailes = e.lecon >= 1 ? 1 : 0; }
    }
    if (e.corde >= 0 && (e.tampon > 0 || entree.bas)) { // on lâche avec l'élan du balancier
      const q = noeud(e.corde, e.t), r = noeud(e.corde, tAvant); e.vx = (q.x - r.x) / dt + dir * 80; e.vy = 0; e.corde = -1; e.lache = 0.5; e.ailes = 1; if (e.tampon > 0) e.coyote = P.coyote;
      entree = { ...entree, bas: false };
    }
    if (e.tampon > 0 && e.sonne <= 0) {
      if (e.nage && N.nageDouce && !surface) {
        e.auSol = false; e.tampon = 0; e.battu = 0; dire('brasse');
      } else if (e.nage && e.elan > 0 && !N.nageDouce) {
        e.vy = -(P.bondMin + (P.bondMax - P.bondMin) * Math.min(1, e.fond / (P.fondBond * T)));
        e.bond = P.dureeBond; e.elan = 0; e.auSol = false; e.coyote = 0; e.tampon = 0; e.battu = 0; dire('bond');
      } else if (e.nage && !surface) {
        e.vy = Math.min(e.vy, -P.brasse); e.auSol = false; e.tampon = 0; e.battu = 0; dire('brasse');
      } else if (e.coyote > 0) {
        if (e.nage) e.bond = 0.12;
        e.vy = -P.saut; e.auSol = false; e.coyote = 0; e.tampon = 0; e.libre = false; dire('saut');
      } else if (e.vol) {
        e.pique = false; e.vy = Math.min(e.vy, -P.battementVol); e.tampon = 0; e.battu = 0; dire('battement');
      } else if (e.ailes > 0) {
        e.ailes--; e.pique = false; e.vy = Math.min(e.vy, -P.battement); e.tampon = 0; e.libre = false; e.battu = 0; dire('battement');
      }
    }

    if (e.nage && entree.bas && e.lecon >= 4 && e.sonne <= 0) {
      if (e.elan <= 0) e.fond = 0;
      e.vy = Math.max(e.vy, P.plongeon); e.elan = e.lecon >= 7 ? P.dureeElan : 0; // le bond s'apprend à la leçon 7
      e.bond = 0; dire('plongeon');
    }
    if (entree.bas && !e.nage && e.bulle < 0 && !e.auSol && !e.pique && e.lecon >= 4 && e.sonne <= 0) { e.pique = true; dire('pique'); }

    // --- Air ---
    const cx = e.x / T, ch = (-e.y + 19) / T;
    e.dansVent = N.vents.some((v) => cx > v[0] && cx < v[1] && ch > v[2] && ch < v[3] && ventActif(v, e.t));
    const [da, db, dbas, dhaut] = N.ventDoux;
    const porte = e.vol && cx > da && cx < db && ch > dbas && ch < dhaut;
    if (porte) e.pique = false;
    e.planeur = !e.nage && !e.auSol && !e.pique && e.lecon >= 2 && entree.saut && e.sonne <= 0 && (e.vy >= 0 || e.dansVent || !!grand);
    const portait = e.porte; e.porte = e.planeur && grand ? grand : null;
    if (e.porte && !portait) dire('emporte');
    if (e.nage) {
      const bas = entree.basTenu && e.lecon >= 4;
      if (e.elan > 0 && e.vy > 0) { e.fond += e.vy * dt; if (bas && !e.auSol) e.elan = P.dureeElan; }
      if (e.bond <= 0) {
        const [cible, k] = bas ? [P.nageBas, 5] : entree.saut ? (N.nageDouce ? [-P.monteeDouce, 5] : [-P.nageHaut, 3.5]) : [P.coule, 2.5];
        e.vy += (cible - e.vy) * Math.min(1, k * dt);
      }
    } else if (porte) {
      e.vy += (-P.montee - e.vy) * Math.min(1, 4 * dt);
    } else if (e.pique) {
      e.vy = P.pique;
    } else if (e.porte) { // le vent ne rend pas de battement d'ailes : sinon on volerait contre lui
      const milieu = -(grand.m ?? grand.z[2] + Math.min(2, (grand.z[3] - grand.z[2]) / 2)) * T + 19; // à l'horizontale, il garde Plumo au milieu
      const cible = fy ? -fy * vFlux : Math.max(-200, Math.min(200, (milieu - e.y) * 3));
      e.vy += (cible - e.vy) * Math.min(1, 7 * dt);
    } else if (e.planeur) {
      const cible = e.dansVent ? -P.montee : P.chutePlanee;
      if (e.vy < cible) e.vy = Math.min(cible, e.vy + P.gravite * 0.6 * dt);
      else e.vy += (cible - e.vy) * Math.min(1, (e.dansVent ? 6 : 12) * dt);
    } else {
      let g = e.vol ? P.graviteVol : P.gravite;
      if (e.vy < 0 && !entree.saut && !e.libre && !e.vol) g *= 2.2; // saut court si on relâche
      const m = poids(e.x, e.y - 19);
      e.vy = Math.min(P.chuteMax * (m < 1 ? 0.6 : 1), e.vy + g * m * dt);
    }
    if (e.bulle >= 0) {
      const b = bulle(e.bulle, e.t), k = Math.min(1 / dt, 14);
      e.vx = (b.x - e.x) * k; e.vy = (b.y + 19 - e.y) * k; e.planeur = false;
    }

    if (e.corde >= 0) { const q = noeud(e.corde, e.t), k = Math.min(1 / dt, 40); e.vx = (q.x - e.x) * k; e.vy = (q.y + 34 - e.y) * k; e.planeur = false; e.libre = true; }

    // --- Déplacement et collisions ---
    const dl = P.largeur / 2;
    if (jet) { // le geyser emporte Plumo ; Saut accélère, bas freine
      const cible = -330 - (entree.saut ? 70 : 0) + (entree.basTenu ? 110 : 0);
      e.vy += (cible - e.vy) * Math.min(1, 5 * dt); e.bond = 0; e.elan = 0; e.auSol = false;
      e.x = Math.max(N.baleine.jet[0] * T + 18, Math.min(N.baleine.jet[1] * T - 18, e.x));
    }
    if (e.phase === 4) e.x = Math.max(N.baleine.envol * T, e.x);
    e.x = Math.max(N.limites.x0 * T, Math.min(N.limites.x1 * T, e.x + e.vx * dt));
    for (const s of murs) {
      if (e.x + dl > s.x && e.x - dl < s.x + s.w && e.y > s.y + 0.01 && e.y - P.hauteur < s.y + s.h) {
        e.x = e.x < s.x + s.w / 2 ? s.x - dl : s.x + s.w + dl;
        if (e.sonne <= 0) e.vx = 0;
      }
    }
    const yAvant = e.y, etaitAuSol = e.auSol, etaitPique = e.pique, vChute = e.vy;
    e.y += e.vy * dt;
    if (e.vy < 0) for (const s of sols) { // plafonds
      const dessous = s.y + s.h + P.hauteur;
      if (!s.epais && e.x + dl > s.x && e.x - dl < s.x + s.w && yAvant >= dessous - 0.5 && e.y < dessous) { e.y = dessous; e.vy = 0; }
    }
    if (e.y < -N.limites.plafond * T) { e.y = -N.limites.plafond * T; e.vy = Math.max(0, e.vy); }
    e.auSol = false; e.support = null;
    if (e.vy >= 0) {
      let mieux = null;
      const essayer = (s) => {
        if (e.x + dl > s.x && e.x - dl < s.x + s.w && yAvant <= s.y + 0.5 && e.y >= s.y && (!mieux || s.y < mieux.y)) mieux = s;
      };
      sols.forEach(essayer); branches.forEach(essayer);
      if (e.pique) pourris.forEach((s) => {
        if (e.perces[s.i] || e.x + dl <= s.x || e.x - dl >= s.x + s.w || yAvant > s.y + 0.5 || e.y < s.y) return;
        e.perces[s.i] = true; e.pique = false; e.vy = 420; dire('perce', { i: s.i });
      });
      pourris.forEach((s) => e.perces[s.i] || essayer(s));
      fragiles.forEach((s) => fragileActive(e, s.i) && essayer(s));
      cristaux.forEach((s) => e.cristaux[s.i] > 0 && essayer(s));
      if (!e.pique) trappes.forEach((s) => e.lanterne >= s.lanterne && essayer(s));
      N.mobiles.forEach((_, i) => essayer(mobile(i, e.t)));
      if (mieux) {
        e.y = mieux.y; e.vy = 0; e.auSol = true; e.support = { genre: mieux.genre, i: mieux.i, aspect: mieux.aspect };
        e.libre = false;
        if (e.pique) { dire('impact'); e.pique = false; }
        if (!etaitAuSol && vChute > 150) dire('pose', { force: vChute });
        if (mieux.genre === 'fragile' && e.casse[mieux.i] === 0) { e.casse[mieux.i] = dt; dire('craque', { i: mieux.i }); }
        if (mieux.genre === 'sol' && e.invincible <= 0) {
          // Dernier endroit sûr : on y revient après une chute, un peu en retrait du bord
          const x = Math.max(mieux.x + 40, Math.min(mieux.x + mieux.w - 40, e.x));
          const surRonce = N.ronces.some(([a, b, h]) => -h * T === mieux.y && x > a * T - 50 && x < b * T + 50);
          if (!surRonce) { e.surX = x; e.surY = mieux.y; }
        }
      }
    }

    // --- Rencontres ---
    if (e.bulle >= 0 && e.auSol) creverBulle(e, dire);
    else if (e.bulle < 0 && !e.nage && !e.auSol && e.sonne <= 0) for (let i = 0; i < bulles.length; i++) {
      const b = bulle(i, e.t);
      if (!b.vive || b.k > 0.94 || e.crevees[i] === b.tour || Math.hypot(b.x - e.x, b.y - e.y + 19) > RAYON_BULLE + 10) continue;
      e.bulle = i; e.pique = false; e.coyote = 0; dire('bulle', { x: b.x, y: b.y }); break;
    }
    const gauche = e.x - dl, droite = e.x + dl, haut = e.y - P.hauteur;
    for (const c of N.champignons) {
      if (e.vy >= 0 && !(etaitAuSol && e.vy > 0) && Math.abs(e.x - c.x * T) < 40 && e.y > -c.h * T - 26 && yAvant <= -c.h * T + 1) {
        e.y = Math.min(e.y, -c.h * T - 26); e.vy = etaitPique ? -P.champignonPique : -P.champignon; e.pique = false; e.auSol = false; e.support = null; e.coyote = 0; e.libre = true;
        e.ailes = e.lecon >= 1 ? 1 : 0;
        dire('champignon', { x: c.x * T, y: -c.h * T });
      }
    }
    for (let i = 0; i < N.ennemis.length; i++) {
      if (e.morts[i] || e.fuite[i] > 0) continue;
      const m = place(e, i);
      if (droite < m.x - m.w / 2 || gauche > m.x + m.w / 2 || e.y < m.y - m.h || haut > m.y) continue;
      if (!PIQUANTS.includes(m.type) && e.vy > 0 && yAvant <= m.y - m.h * 0.35) {
        e.morts[i] = true; e.pique = false; e.vy = -P.rebond; e.auSol = false; e.coyote = 0; e.libre = true;
        e.ailes = e.lecon >= 1 ? 1 : 0;
        dire('ecrase', { x: m.x, y: m.y, type: m.type });
      } else blesser(e, m.x, dire);
    }
    for (const [a, b, h] of N.ronces) {
      if (droite > a * T + 8 && gauche < b * T - 8 && e.y > -h * T - 20 && haut < -h * T && e.invincible <= 0) { chuter(e, dire); return; }
    }

    for (let i = 0; i < N.eclairs.length; i++) {
      const f = eclair(i, e.t);
      if (f.frappe && Math.abs(e.x - f.x) < 34 && e.y <= f.y + 1) blesser(e, f.x, dire);
    }
    for (let i = 0; i < e.stal.length; i++) {
      const s = stalactite(i, e.stal[i]);
      if (s.tombe && Math.abs(e.x - s.x) < 26 && s.pointe > haut && s.pointe - 58 < e.y) blesser(e, s.x, dire);
    }
    if (N.tonneaux.length || N.canons.length || N.cordes.length) majBateau(e, yAvant, dt, dire);
    if (e.boss && N.boss.qui === 'perroquet') majPerroquet(e, yAvant, dt, dire);
    else if (e.boss) { majBoss(e, dt, dire); contactBoss(e, yAvant, etaitPique, dire); }
    if (N.baleine) majBaleine(e, dt, hic, etaitPique, dire);
    if (N.cloche) {
      const cy = -N.cloche.h * T;
      if (e.vy > 0 && yAvant <= cy + 1 && e.y >= cy && Math.abs(e.x - N.cloche.x * T) < 58) {
        const fort = etaitPique;
        e.y = cy; e.vy = -P.rebond; e.auSol = false; e.pique = false; e.libre = true; e.ailes = 1;
        if (fort && !e.cloche) { e.cloche = true; e.vol = true; dire('cloche'); } else dire('ding');
      }
    }
    if (N.mirette && !e.trouvee && e.auSol && e.y <= -N.mirette.h * T && Math.abs(e.x - N.mirette.x * T) < 11 * T) { e.trouvee = true; dire('mirette'); }

    const my = e.y - 20;
    for (let i = 0; i < N.lucioles.length; i++) {
      if (e.prises[i]) continue;
      const l = N.lucioles[i], dx = l.x * T - e.x, dy = -l.h * T - my;
      if (dx * dx + dy * dy < 36 * 36) { e.prises[i] = 1; e.nbLucioles++; dire('luciole', { x: l.x * T, y: -l.h * T }); }
    }
    N.plumes.forEach((q, i) => {
      if (!e.plumes[i] && Math.hypot(q.x * T - e.x, -q.h * T - my) < 42) { e.plumes[i] = true; dire('plume', { x: q.x * T, y: -q.h * T }); }
    });
    N.lanternes.forEach((l, i) => {
      if (i > e.lanterne && Math.abs(l.x * T - e.x) < 34 && Math.abs(-l.h * T - e.y) < 130) {
        e.lanterne = i; e.coeurs = P.coeurs; dire('lanterne', { x: l.x * T, y: -l.h * T - 62 });
      }
    });
    for (const g of N.pages) {
      // Condition sur x seulement : impossible de rater une leçon en sautant par-dessus.
      if (e.lecon < g.lecon && e.x > g.x * T - 30 && e.y < -(g.h - 2) * T) { e.lecon = g.lecon; dire('lecon', { lecon: g.lecon, x: g.x * T, y: -g.h * T }); }
    }
    if (N.rencontreX && !e.vol && e.x > N.rencontreX * T) { e.vol = true; dire('rencontre'); }
    if (N.nez && !e.nez && Math.abs(e.x - N.nez.x * T) < 40 && Math.abs(e.y + N.nez.h * T) < 60) { e.nez = true; dire('nez', { x: N.nez.x * T, y: -N.nez.h * T - 20 }); }
    if (N.duel) { if (!e.duel && e.auSol && e.x > N.duel.x * T) { if (e.nez) { e.duel = true; dire('duel'); } else if (!e.averti) { e.averti = true; dire('sansNez'); } } }
    else if (N.finBoss) { if (e.vaincu && e.auSol && (e.repos += dt) > 1.8) { e.fini = true; dire('fin'); return; } }
    else if ((e.vol || N.finSansVol) && (e.auSol || N.finEnNage) && e.x > N.finX * T) { e.fini = true; dire('fin'); return; }
    if (e.y > -hauteurVide(e.x / T) * T) chuter(e, dire);
  }

  globalThis.MOTEUR = {
    charger,
    get N() { return N; }, get sols() { return sols; }, get branches() { return branches; }, get fragiles() { return fragiles; }, get pourris() { return pourris; }, get cristaux() { return cristaux; }, get trappes() { return trappes; }, get herse() { return herse; },
    sensFlux, cap, rafale, abrite, tonneauxDe, canon, noeud, penche, PERRO, ventActif, dansEau, hoquet, maree, bulle, pousse, place, dansJet, RAYON_BULLE, get portes() { return portes; },
    get bulles() { return bulles; }, stalactite, combat, BOSS,
    eclair, P, T, mobile, ennemi, hauteurVide, creer, avancer, fragileActive, DUREE_CASSE, DUREE_RETOUR,
  };
})();
