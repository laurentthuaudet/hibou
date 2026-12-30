// Affichage et commandes de la poursuite (prototype du Vol 3). Page : essai-poursuite.html
(function () {
  const J = globalThis.POURSUITE, S = globalThis.SON, { hibou, lueur, ovale, etoile, MIRETTE } = globalThis.DESSIN.outils;
  const $ = (id) => document.getElementById(id), toile = $('scene'), c = toile.getContext('2d');
  const U = 48, { LARGE, HAUT } = J, TAU = Math.PI * 2, W = LARGE * U;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const auDoigt = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
  const hasard = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const Y = (y) => -y * U; // hauteur en cases -> pixels du monde
  let L, H, ech, ox, oy, etat = 'carte', e = J.creer(), t = 0, secousse = 0, ouvert = 1, eclats = [], suite = null, tenu = {}, hou = false, message = 0;

  function taille() {
    const d = Math.min(devicePixelRatio || 1, 2); L = innerWidth; H = innerHeight;
    toile.width = L * d; toile.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    ech = Math.min(H / (HAUT * U), L / ((LARGE + 0.8) * U));
    ox = (L - W * ech) / 2; oy = H - Math.min(190, Math.max(0, H - HAUT * U * ech)); // en portrait, la place des pouces reste libre
  }
  addEventListener('resize', taille); taille();

  // ---------- Cartes ----------
  function carte(o) {
    etat = 'carte'; tenu = {}; $('voile').className = o.classe || ''; $('voile').hidden = false; $('panneau').hidden = true;
    $('carte-titre').textContent = o.titre; $('carte-texte').innerHTML = o.html; $('carte-ok').textContent = o.bouton; suite = o.puis;
    $('carte-autres').replaceChildren(...(o.choix || []).map(([nom, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = nom; b.onclick = () => { S.demarrer(); fermer(); f(); }; return b; }));
    $('carte-ok').focus({ preventScroll: true });
  }
  const fermer = () => { $('voile').hidden = true; etat = 'jeu'; };
  const valider = () => { if (etat !== 'carte') return; S.demarrer(); const f = suite; fermer(); f && f(); };
  $('carte-ok').onclick = valider;
  const partir = (i) => { e = J.creer(i); eclats = []; hou = false; etat = 'jeu'; if (i) dire(J.SECTIONS[i].nom); majHud(); };
  const pause = () => etat === 'jeu' && carte({ titre: 'Pause', html: '<p>Le bateau t’attend… pour une fois.</p>', bouton: 'Reprendre', choix: J.SECTIONS.map((s, i) => [`Partie ${i + 1} : ${s.nom}`, () => partir(i)]) });
  function dire(texte) { $('panneau').textContent = texte; $('panneau').hidden = false; message = 2.6; }
  let vu = '';
  function majHud() {
    const n = `${e.coeurs}|${e.lucioles.size}|${e.plumes.size}`; if (n === vu) return; vu = n;
    $('coeurs').innerHTML = [0, 1, 2].map((i) => `<i class="${i < e.coeurs ? '' : 'vide'}"></i>`).join('');
    $('nb-lucioles').textContent = `${e.lucioles.size} / ${J.LUCIOLES.length}`; $('nb-plumes').textContent = `${e.plumes.size} / ${J.PLUMES.length}`;
  }
  const majSon = () => { $('btn-son').textContent = S.coupe ? 'Son coupé' : 'Son'; };
  $('btn-son').onclick = () => { S.demarrer(); S.basculer(); majSon(); }; $('btn-pause').onclick = pause; majSon();
  $('hud').hidden = false; $('tactile').hidden = !auDoigt; document.body.classList.toggle('au-doigt', auDoigt);

  // ---------- Commandes ----------
  const TOUCHES = { ArrowLeft: 'gauche', KeyA: 'gauche', ArrowRight: 'droite', KeyD: 'droite', ArrowUp: 'haut', KeyW: 'haut', Space: 'haut', ArrowDown: 'bas', KeyS: 'bas', KeyE: 'hou' };
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.code === 'Escape' || ev.code === 'KeyP') { if (!ev.repeat) etat === 'jeu' ? pause() : valider(); return; }
    if (ev.key.toLowerCase() === 'm') { if (!ev.repeat) { S.basculer(); majSon(); } return; }
    if (etat === 'carte') { if (['Space', 'Enter'].includes(ev.code) && (document.activeElement === $('carte-ok') || document.activeElement === document.body)) { ev.preventDefault(); if (!ev.repeat) valider(); } return; }
    const a = TOUCHES[ev.code]; if (!a) return;
    ev.preventDefault(); if (a === 'hou') { if (!ev.repeat) hou = true; } else tenu[a] = true;
  });
  addEventListener('keyup', (ev) => { const a = TOUCHES[ev.code]; if (a) tenu[a] = false; });
  addEventListener('blur', () => { tenu = {}; pause(); }); document.addEventListener('visibilitychange', () => document.hidden && pause());
  document.querySelectorAll('#tactile button').forEach((b) => {
    const a = b.dataset.t;
    b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (a === 'hou') hou = true; else tenu[a] = true; b.classList.add('actif'); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { tenu[a] = false; b.classList.remove('actif'); });
    b.addEventListener('contextmenu', (ev) => ev.preventDefault());
  });

  // ---------- Événements ----------
  function gerbe(x, y, n, teintes, force = 4) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = force * (0.3 + Math.random()); eclats.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0.7, r: 3 + Math.random() * 5, teinte: teintes[i % teintes.length] }); } }
  const SONS = { aile: 'brasse', tonneau: 'craque', meche: 'tremble', tir: 'choc', abeilles: 'bulleAlerte', hou: 'hou', disperse: 'dissipe', blesse: 'blesse', traverse: 'grondement', atterrit: 'casse', section: 'lanterne', luciole: 'luciole', plume: 'plume', perdu: 'evanoui', fini: 'fin' };
  function evenement(nom, d) {
    S.jouer(SONS[nom]);
    if (nom === 'blesse') { secousse = 0.35; gerbe(e.x, e.y, 10, ['#8f6440', '#f0dcb4'], 5); }
    if (nom === 'atterrit') { secousse = 0.5; const b = J.bateau(e.t); for (let i = 0; i < 4; i++) gerbe(J.bord(b.cote, 0.3), b.y + 1 + i * 1.4, 7, ['#6d4a32', '#4d7a5c'], 6); }
    if (nom === 'tir') { const b = J.bouche(e.t); secousse = 0.2; gerbe(b.x, b.y, 12, ['#d8d3cc', '#ffb347'], 4); }
    if (nom === 'disperse') gerbe(d.x, d.y, 14, ['#ffd24d', '#fff3b0'], 6);
    if (nom === 'plume') gerbe(d.x, d.y, 10, ['#fff4e2', '#f0b93a'], 4);
    if (nom === 'section') dire(`${J.SECTIONS[d].nom} : cœurs refaits, tu repartiras d’ici`);
    if (nom === 'perdu') setTimeout(() => carte({ titre: 'Aïe !', html: '<p>Plumo lâche prise, mais le bateau n’est pas loin.</p>', bouton: 'Repartir de la dernière lanterne', puis: () => { const { lucioles, plumes, section } = e; partir(section); e.lucioles = lucioles; e.plumes = plumes; majHud(); } }), 700);
    if (nom === 'fini') setTimeout(() => carte({ titre: 'À l’abordage !', html: `<p>Plumo attrape la corde que Mirette a laissée pendre.</p><p>${e.lucioles.size} lucioles, ${e.plumes.size} plume${e.plumes.size > 1 ? 's' : ''} de Mirette. Alors, elle est comment, cette poursuite ?</p>`, bouton: 'Recommencer', puis: () => partir(0), choix: J.SECTIONS.map((s, i) => [`Partie ${i + 1} : ${s.nom}`, () => partir(i)]) }), 1200);
  }

  // ---------- Décor ----------
  function ciel() {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#10142e'); g.addColorStop(0.6, '#26305a'); g.addColorStop(1, '#3d4a74');
    c.fillStyle = g; c.fillRect(0, 0, L, H);
    const d = J.chemin(e.t) * U * ech;
    for (let k = 0; k < 2; k++) { // houppiers lointains, de plus en plus rapides
      const v = 0.18 + k * 0.22, pas = 300 * ech + 60; c.fillStyle = k ? '#1b2347' : '#222c55';
      for (let i = -1; i < H / pas + 1; i++) {
        const n = i - Math.floor((d * v) / pas), y = i * pas + ((d * v) % pas), x = hasard(n * 3 + k * 50) * L, r = (90 + hasard(n + k * 9) * 90) * ech + 20;
        ovale(c, x, y, r * 1.5, r * 0.62); ovale(c, x + r, y + r * 0.3, r, r * 0.45); ovale(c, x - r, y + r * 0.25, r * 0.9, r * 0.4);
      }
    }
    c.strokeStyle = '#a9b8e030'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); // bourrasques
    for (let i = 0; i < (calme ? 8 : 22); i++) { const x = ((hasard(i) * L + t * (260 + 200 * hasard(i + 7))) % (L + 200)) - 100, y = (hasard(i + 31) * H + d * 0.7) % H; c.moveTo(x, y); c.quadraticCurveTo(x + 40, y - 9, x + 80, y + 4); }
    c.stroke();
  }
  function troncs(haut, bas) {
    const d = J.chemin(e.t) * U, larg = Math.min(5 * U, Math.max(ox / ech + 10, 10));
    for (const s of [-1, 1]) {
      c.save(); c.translate(s < 0 ? 0 : W, 0); c.scale(s, 1);
      const g = c.createLinearGradient(0, 0, larg, 0); g.addColorStop(0, '#5a3d2c'); g.addColorStop(0.25, '#432d24'); g.addColorStop(1, '#251b20');
      c.fillStyle = g; c.fillRect(0, haut, larg, bas - haut);
      c.strokeStyle = '#2b1d1c'; c.lineWidth = 5; c.lineCap = 'round';
      const pas = 130, n0 = Math.floor((haut - d) / pas) - 1;
      for (let n = n0; n * pas + d < bas + pas; n++) {
        const y = n * pas + d;
        for (let k = 0; k < 3; k++) { const x = 18 + hasard(n * 7 + k * 13 + s) * 190, l = 50 + hasard(n + k) * 70; if (x < larg) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9, y + l / 2, x - 3, y + l); c.stroke(); } }
        c.fillStyle = '#4d7a5c'; if (hasard(n * 5 + s) > 0.45) { ovale(c, 2, y + 30, 11, 26); ovale(c, 7, y + 52, 9, 15); }
      }
      c.fillStyle = '#7a553b'; c.fillRect(0, haut, 5, bas - haut);
      c.restore();
    }
  }
  function branche(b) {
    const l = b.l * U, casse = b.l < 3; // tronçon : le bateau l'a brisée au passage
    c.save(); c.translate(b.cote < 0 ? 0 : W, Y(b.y)); c.scale(-b.cote, 1);
    if (!casse) { // feuillage derrière : la masse visible annonce toute la longueur dangereuse
      c.fillStyle = '#2f5e52'; for (let i = 0; i < b.l; i++) ovale(c, 40 + i * U * 0.93, (hasard(b.g + i) - 0.5) * 16 - 4, 31, 21);
    }
    c.fillStyle = '#7c5439'; c.beginPath(); c.moveTo(-4, -24); c.quadraticCurveTo(l * 0.4, -10, l, casse ? -15 : -5); c.lineTo(casse ? l - 12 : l, 0); c.lineTo(l, casse ? 15 : 5); c.quadraticCurveTo(l * 0.4, 13, -4, 26); c.fill();
    c.strokeStyle = '#b07d54'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(2, -16); c.quadraticCurveTo(l * 0.4, -7, l - 8, casse ? -11 : -3); c.stroke();
    if (!casse) for (let i = 0; i < b.l; i++) { c.fillStyle = i % 2 ? '#5f9d72' : '#4c8a68'; const x = 34 + i * U * 0.95; ovale(c, x, -17 + hasard(b.g * 3 + i) * 6, 17, 7, -0.4); ovale(c, x + 14, 15 - hasard(b.g + i * 5) * 5, 15, 6, 0.45); }
    else { c.fillStyle = '#e0b483'; ovale(c, l - 4, 0, 6, 14); }
    c.restore();
  }

  // ---------- Bateau : dessiné comme s'il roulait vers la droite, puis dressé contre son tronc ----------
  function roue(x, r, tour) {
    c.save(); c.translate(x, -r); c.fillStyle = '#2a1c1a'; ovale(c, 0, 0, r, r); c.fillStyle = '#a06a3c'; ovale(c, 0, 0, r * 0.8, r * 0.8); c.fillStyle = '#2a1c1a'; ovale(c, 0, 0, r * 0.62, r * 0.62);
    c.rotate(tour / r); c.strokeStyle = '#c48a52'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; c.moveTo(-Math.cos(a) * r * 0.72, -Math.sin(a) * r * 0.72); c.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); } c.stroke();
    c.fillStyle = '#f0b93a'; ovale(c, 0, 0, 6, 6); c.restore();
  }
  function coque() {
    const tour = J.chemin(e.t) * U, tangue = calme ? 0 : Math.sin(t * 17) * 1.5;
    c.save(); c.translate(0, tangue);
    for (const [x, h] of [[150, 175], [300, 145]]) { // mâts et voiles
      c.fillStyle = '#6b4629'; c.fillRect(x - 5, -120 - h, 10, h + 20);
      const g = Math.sin(t * 3 + x) * 5; c.fillStyle = '#3a3450'; c.beginPath(); c.moveTo(x - 46, -108 - h); c.lineTo(x + 46, -108 - h); c.quadraticCurveTo(x + 14 + g, -112 - h / 2, x + 52, -150); c.lineTo(x - 52, -150); c.quadraticCurveTo(x - 78 + g, -112 - h / 2, x - 46, -108 - h); c.fill();
      if (x === 150) { c.fillStyle = '#efe6d2'; ovale(c, x - 12, -212, 17, 15); c.fillRect(x - 21, -203, 18, 12); c.fillStyle = '#3a3450'; ovale(c, x - 18, -212, 4.5, 5); ovale(c, x - 5, -212, 4.5, 5); }
    }
    c.fillStyle = '#7a4a2a'; c.beginPath(); c.moveTo(0, -150); c.lineTo(100, -150); c.lineTo(108, -118); c.lineTo(350, -112); c.quadraticCurveTo(410, -118, 446, -142); c.quadraticCurveTo(425, -46, 352, -34); c.lineTo(34, -34); c.quadraticCurveTo(8, -70, 0, -150); c.fill();
    c.strokeStyle = '#5a3520'; c.lineWidth = 3; c.beginPath(); for (const y of [-94, -74, -54]) { c.moveTo(14, y); c.lineTo(400, y - 3); } c.stroke();
    c.strokeStyle = '#d9a13c'; c.lineWidth = 6; c.beginPath(); c.moveTo(1, -150); c.lineTo(100, -150); c.lineTo(108, -116); c.lineTo(350, -110); c.quadraticCurveTo(410, -116, 444, -140); c.stroke();
    for (const x of [150, 220, 290]) { c.fillStyle = '#2a1c1a'; ovale(c, x, -84, 12, 12); lueur(c, x, -84, 24, 0.35); }
    c.fillStyle = '#ffd98a'; c.fillRect(28, -134, 20, 24); c.fillRect(58, -134, 20, 24); lueur(c, 52, -122, 60, 0.45);
    c.fillStyle = '#33303a'; c.fillRect(-24, -132, 34, 24); c.fillStyle = '#4a4653'; c.fillRect(-28, -136, 8, 32); // canon de poupe
    c.restore();
    roue(64, 30, tour); roue(182, 24, tour); roue(296, 30, tour);
  }
  function nelson(x, y, leve) { // il n'a pas de nez
    c.save(); c.translate(x, y); c.fillStyle = '#8f2f38'; c.beginPath(); c.roundRect(-20, -12, 40, 30, 10); c.fill();
    c.strokeStyle = '#8f2f38'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 16, -4); c.lineTo(s * 28, leve ? -32 : 8); } c.stroke();
    c.fillStyle = '#e9b48f'; ovale(c, 0, -26, 17, 17); c.fillStyle = '#4c3227'; ovale(c, 0, -15, 14, 9); c.fillStyle = '#e9b48f'; ovale(c, 0, -20, 9, 5);
    c.fillStyle = '#fff'; ovale(c, -6, -29, 4, 4.5); ovale(c, 6, -29, 4, 4.5); c.fillStyle = '#1d1a1a'; ovale(c, -6, -27.5, 2, 2.4); ovale(c, 6, -27.5, 2, 2.4);
    c.fillStyle = '#23212e'; c.beginPath(); c.moveTo(-31, -36); c.quadraticCurveTo(0, -66, 31, -36); c.quadraticCurveTo(0, -46, -31, -36); c.fill(); c.fillStyle = '#efe6d2'; ovale(c, 0, -47, 4, 4); c.restore();
  }
  function perroquet(x, y) {
    c.save(); c.translate(x, y + Math.sin(t * 6) * 2); c.fillStyle = '#d8432f'; ovale(c, 0, 0, 11, 16); ovale(c, 0, -17, 10, 9); c.fillStyle = '#2f7fd0'; ovale(c, -7, 2, 5, 12, 0.2); c.fillStyle = '#ffd24d'; ovale(c, -7, -4, 4, 5);
    c.fillStyle = '#fff'; ovale(c, 3, -19, 4, 4); c.fillStyle = '#1d1a1a'; ovale(c, 4, -19, 1.8, 1.8); c.fillStyle = '#efe0b8'; c.beginPath(); c.moveTo(8, -22); c.quadraticCurveTo(19, -19, 11, -9); c.lineTo(7, -14); c.fill(); c.restore();
  }
  function bateau(o) {
    const b = J.bateau(e.t), face = (b.cote < 0 ? -1 : 1) * Math.max(0.08, Math.abs(b.cote)); // il pivote sur lui-même en sautant
    c.save(); c.translate(J.bord(b.cote, 0) * U - b.cote * b.saut * 20, Y(b.y)); c.scale(face, 1); c.rotate(-Math.PI / 2 - b.saut * 0.16); coque(); c.restore();
    // l'équipage reste droit, penché à la poupe
    const lance = o.tonneaux.some((q) => q.alerte), x = (d) => J.bord(b.cote, d) * U;
    c.fillStyle = '#5a3520'; c.beginPath(); c.roundRect(Math.min(x(3.1), x(4.9)), Y(b.y) - 24, 1.8 * U, 13, 4); c.fill();
    if (e.t < J.FIN) nelson(x(4.3), Y(b.y) - 42, lance); perroquet(x(3.4), Y(b.y) - 42);
  }
  function tonneau(q) {
    if (q.alerte) { // une ligne montre où il va tomber
      c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 24); c.strokeStyle = '#ff9d5c'; c.lineWidth = 4; c.setLineDash([12, 14]); c.beginPath(); c.moveTo(q.x * U, Y(q.y) + 30); c.lineTo(q.x * U, Y(q.y - 6)); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    }
    c.save(); c.translate(q.x * U + (q.alerte ? Math.sin(t * 40) * 2 : 0), Y(q.y)); c.rotate(q.alerte ? 0 : q.s * 5);
    c.fillStyle = '#a86d3b'; c.strokeStyle = '#ffd9a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, -25); c.quadraticCurveTo(-30, 0, -17, 25); c.lineTo(17, 25); c.quadraticCurveTo(30, 0, 17, -25); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#4a4653'; c.lineWidth = 5; c.beginPath(); c.moveTo(-22, -13); c.lineTo(22, -13); c.moveTo(-22, 13); c.lineTo(22, 13); c.stroke(); c.restore();
  }
  function boulet(q) {
    if (q.alerte) {
      lueur(c, q.x * U, Y(q.y), 26 + 40 * (1 - q.alerte), 0.9);
      if (q.v) { c.globalAlpha = 0.75; c.strokeStyle = '#ff7a5c'; c.lineWidth = 4; c.setLineDash([12, 14]); c.beginPath(); c.moveTo(q.v.x * U, Y(q.v.y)); c.lineTo((q.v.x + q.v.dx * 12) * U, Y(q.v.y + q.v.dy * 12)); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
      return;
    }
    lueur(c, q.x * U, Y(q.y), 46, 0.8); c.fillStyle = '#1d1b24'; ovale(c, q.x * U, Y(q.y), 16, 16); c.fillStyle = '#6d6a7c'; ovale(c, q.x * U - 5, Y(q.y) - 5, 5, 4);
  }
  function abeilles(a) {
    if (a.alerte) { // d'où et à quelle hauteur elles arrivent
      const x = a.cote > 0 ? W - 34 : 34, y = Y(a.y), bat = 1 + 0.15 * Math.sin(t * 26);
      c.globalAlpha = 0.16 + 0.1 * Math.sin(t * 20); c.fillStyle = '#ffd24d'; c.fillRect(0, y - 0.65 * U, W, 1.3 * U); c.globalAlpha = 1;
      c.save(); c.translate(x, y); c.scale(-a.cote * bat, bat); c.fillStyle = '#ffd24d'; c.strokeStyle = '#2a1c1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-22, -20); c.lineTo(20, 0); c.lineTo(-22, 20); c.closePath(); c.stroke(); c.fill(); c.restore(); return;
    }
    for (let i = 0; i < 13; i++) {
      const n = hasard(i) * TAU, r = (10 + hasard(i + 40) * 24) * (1 + a.fuite * 9), x = a.x * U + Math.cos(n + t * 7) * r, y = Y(a.y) + Math.sin(n * 2 + t * 9) * r * 0.8;
      c.globalAlpha = Math.max(0, 1 - a.fuite * 1.4); c.fillStyle = '#ffffffb0'; ovale(c, x + 1, y - 7, 4, 6, Math.sin(t * 60 + i) * 0.6); c.fillStyle = '#ffd24d'; ovale(c, x, y, 8, 6); c.fillStyle = '#2a1c1a'; c.fillRect(x - 3, y - 5, 2.5, 10); c.fillRect(x + 2, y - 5, 2.5, 10);
    }
    c.globalAlpha = 1;
  }
  function corde() {
    if (e.t < J.FIN) return;
    const q = J.corde(e.t), x = q.x * U, y = Y(q.y); c.strokeStyle = '#e8d3a2'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(J.bord(1, 4.85) * U, Y(J.POUPE) - 20); c.quadraticCurveTo(x - 10, (y + Y(J.POUPE)) / 2, x, y); c.stroke(); lueur(c, x, y, 60 + Math.sin(t * 6) * 8, 0.6); ovale(c, x, y, 9, 11);
    hibou(c, J.bord(1, 4.4) * U, Y(J.POUPE) - 22, { dir: -1, vx: 0, vy: 0, auSol: true, ouvert: 0, battu: 9, marche: 0, clin: t % 3 < 0.12 }, t, MIRETTE, 0.82);
  }

  function rendre() {
    ciel();
    c.save();
    const s = calme ? 0 : secousse * 16; c.translate(ox + (Math.random() - 0.5) * s, oy + (Math.random() - 0.5) * s); c.scale(ech, ech);
    const haut = -oy / ech - 20, bas = (H - oy) / ech + 20, o = J.objets(e);
    troncs(haut, bas); o.branches.forEach(branche);
    J.LUCIOLES.forEach(([q, x], i) => { if (e.t < q || e.lucioles.has(i)) return; const y = J.descendu(q, e.t); if (y < -4) return; lueur(c, x * U, Y(y), 22 + Math.sin(t * 5 + i) * 3, 0.9); c.fillStyle = '#fffbe0'; ovale(c, x * U, Y(y), 4, 4); });
    J.PLUMES.forEach(([q, x], i) => { if (e.t < q || e.plumes.has(i)) return; const y = J.descendu(q, e.t); if (y < -4) return; c.save(); c.translate(x * U, Y(y)); lueur(c, 0, 0, 44, 0.6); c.rotate(0.5 + Math.sin(t * 2) * 0.2); c.fillStyle = '#fff4e2'; ovale(c, 0, 0, 8, 22); c.strokeStyle = '#b7a08a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 27); c.lineTo(0, -16); c.stroke(); c.restore(); });
    bateau(o); corde(); o.tonneaux.forEach(tonneau); o.tirs.forEach(boulet); o.abeilles.forEach(abeilles);
    if (e.hou < 0.45) { c.strokeStyle = '#c9f6ff'; for (const d of [0, 0.1]) { const k = (e.hou - d) / 0.35; if (k > 0 && k < 1) { c.globalAlpha = 1 - k; c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.arc(e.x * U, Y(e.y), k * J.P.rayonHou * U, 0, TAU); c.stroke(); } } c.globalAlpha = 1; }
    if (e.invincible <= 0 || Math.floor(e.invincible * 14) % 2 === 0) hibou(c, e.x * U, Y(e.y) + 25, { dir: e.dir, vx: e.vx * U, vy: -e.vy * U, auSol: false, ouvert, battu: tenu.bas ? 9 : e.battu, marche: 0, clin: t % 3.4 < 0.12, inquiet: e.coeurs === 1 }, t);
    for (const q of eclats) { c.globalAlpha = Math.max(0, q.vie / 0.7); c.fillStyle = q.teinte; ovale(c, q.x * U, Y(q.y), q.r, q.r * 0.6, q.vie * 6); } c.globalAlpha = 1;
    c.restore();
  }

  const DT = 1 / 120; let dernier = 0, reste = 0;
  function pas(dt) {
    J.avancer(e, { dir: (tenu.droite ? 1 : 0) - (tenu.gauche ? 1 : 0), haut: !!tenu.haut, bas: !!tenu.bas, hou }, dt, evenement); hou = false;
    ouvert += ((tenu.bas ? 0.25 : 1) - ouvert) * Math.min(1, 12 * dt);
  }
  function image(ms) {
    const d = Math.min(0.05, (ms - dernier) / 1000 || 0); dernier = ms; t += d;
    if (etat === 'jeu') {
      for (reste += d; reste >= DT; reste -= DT) pas(DT);
      if (message > 0 && (message -= d) <= 0) $('panneau').hidden = true;
      S.jouerMusique(false, true, false);
    }
    secousse = Math.max(0, secousse - d);
    eclats = eclats.filter((q) => { q.vie -= d; q.x += q.vx * d; q.y += q.vy * d; q.vy -= 12 * d; return q.vie > 0; });
    majHud(); rendre(); requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
  carte({ titre: 'Essai de poursuite', html: `<p>Le bateau pirate roule le long des arbres géants, et Mirette est à bord. Suis-le ! Il fonce : l’écran monte tout seul.</p><p class="touches">${auDoigt ? 'Les flèches pour voler dans tous les sens, Hou pour disperser les abeilles.' : 'Flèches pour voler dans tous les sens, E pour hululer et disperser les abeilles.<br>Échap pour la pause, M pour le son.'}</p>`, bouton: 'En chasse !', puis: () => partir(0) });
  // Console : ESSAI.voir(12.5) fige la scène à cet instant
  globalThis.ESSAI = { get e() { return e; }, partir, voir(q) { let i = J.SECTIONS.length - 1; while (J.SECTIONS[i].t > q) i--; fermer(); partir(i); while (e.t < q) { e.coeurs = 3; J.avancer(e, { dir: 0, haut: e.y < 3.4 }, DT); } e.invincible = 0; etat = 'fige'; } };
})();
