// Ce qui bouge tout seul, calculé d’après le temps : troncs, ennemis, foudre, vents, rafales, stalactites.
(function () {
  const { T, triangle, lisse } = globalThis.REGLES;
  let N, sols; // le niveau chargé
  globalThis.REGLES.quandCharge((m) => { ({ N, sols } = m); });

  function mobile(i, t) {
    const [a, b, h, w, periode] = N.mobiles[i];
    return { x: (a + (b - a) * lisse(triangle((2 * t) / periode))) * T, y: -h * T, w: w * T, genre: 'mobile', i };
  }
  const PIQUANTS = ['herisson', 'meduse', 'oursin', 'baudroie', 'sabreur']; // on ne peut pas leur sauter dessus
  const PEUREUX = ['chauvesouris', 'corneille', 'baudroie', 'mouette', 'matelot', 'sabreur']; // un hululement les fait fuir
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
  const ventActif = (v, t) => !v[4] || (t + v[5]) % v[4] < v[4] * 0.66;
  // Stalactite : elle tremble, tombe, puis repousse. `depuis` = temps depuis le déclenchement (0 = au repos).
  const TREMBLE = 0.55, REPOUSSE = 3.6;
  function stalactite(i, depuis) {
    const [x, haut, bas] = N.stalactites[i], libre = Math.max(0, depuis - TREMBLE);
    const pointe = -haut * T + 58 + 0.5 * 1700 * libre * libre, sol = -bas * T;
    return { x: x * T, haut: -haut * T, sol, pointe: Math.min(pointe, sol), tremble: depuis > 0 && libre === 0, tombe: libre > 0 && pointe < sol, brisee: pointe >= sol };
  }

  Object.assign(globalThis.REGLES, {
    PIQUANTS, PEUREUX, mobile, ennemi, eclair, sensFlux, fluxEn, cap, rafale, abrite, pousseeRafale, ventActif, REPOUSSE, stalactite,
  });
})();
