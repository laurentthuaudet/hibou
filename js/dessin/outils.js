// Outils communs du dessin : couleurs, hasard reproductible, lueurs et formes simples. Chaque fichier du dossier ajoute ses fonctions à PINCEAUX.
(function () {
  const TAU = Math.PI * 2;

  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const hasard = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const melange = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

  const halo = document.createElement('canvas');
  halo.width = halo.height = 64;
  { const g = halo.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, 'rgba(255,240,170,1)'); d.addColorStop(0.18, 'rgba(255,214,100,.65)'); d.addColorStop(1, 'rgba(255,190,70,0)');
    g.fillStyle = d; g.fillRect(0, 0, 64, 64); }
  const lueur = (c, x, y, r, a = 1) => { c.globalAlpha = a; c.drawImage(halo, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  const ovale = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
  function etoile(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }

  globalThis.PINCEAUX = { calme, borne, hasard, hex, melange, rgb, lueur, ovale, etoile };
})();
