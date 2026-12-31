// Musique du duel (niveau 12) : une chanson de marins à deux temps, en ré mineur. Tout est programmé d'avance sur l'horloge audio,
// jamais au rythme des images : c'est ce qui garde la mesure régulière.
(function () {
  const D = globalThis.DUEL, S = globalThis.SON;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const ACCORDS = { Dm: [38, 57, 62, 65], C: [36, 55, 60, 64], Gm: [43, 58, 62, 67], F: [41, 57, 60, 65], Bb: [34, 58, 62, 65], A: [45, 57, 61, 64] };
  let ctx, sortie, echo, bruit, prevu = null, horloge = null;

  function brancher(c, vers, b) { // voix et accompagnement passent par un filtre doux et un léger écho
    ctx = c; bruit = b; sortie = c.createGain(); sortie.gain.value = 1.6;
    const doux = c.createBiquadFilter(), frein = c.createDynamicsCompressor(); doux.type = 'lowpass'; doux.frequency.value = 5200; frein.threshold.value = -16; frein.ratio.value = 4;
    sortie.connect(doux); doux.connect(frein); frein.connect(vers);
    echo = c.createGain(); echo.gain.value = 0.2; const d = c.createDelay(1), r = c.createGain(), f = c.createBiquadFilter(); d.delayTime.value = 0.23; r.gain.value = 0.28; f.type = 'lowpass'; f.frequency.value = 1800;
    echo.connect(d); d.connect(f); f.connect(r); r.connect(d); f.connect(sortie);
  }
  const pret = () => { S.essai((c, vers, b) => { if (ctx !== c) brancher(c, vers, b); }); return !!ctx; };
  // Une note : attaque, tenue, relâche, sans claquement
  function note(m, t, duree, vol, { type = 'sine', attaque = 0.02, relache = 0.09, glisse = 0, vibrato = 0, filtre = 0, loin = false } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = hz(m); o.type = type;
    o.frequency.setValueAtTime(f * (1 - glisse), t); if (glisse) o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    if (vibrato) { const v = ctx.createOscillator(), a = ctx.createGain(); v.frequency.value = 5.4; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(f * vibrato, t + duree); v.connect(a); a.connect(o.frequency); v.start(t); v.stop(t + duree + relache); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attaque); g.gain.linearRampToValueAtTime(vol * 0.65, t + duree); g.gain.linearRampToValueAtTime(0, t + duree + relache);
    let fin = o; if (filtre) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.Q.value = 1.5; q.frequency.setValueAtTime(filtre * 0.6, t); q.frequency.linearRampToValueAtTime(filtre, t + 0.07); q.frequency.linearRampToValueAtTime(filtre * 0.55, t + duree); o.connect(q); fin = q; }
    fin.connect(g); g.connect(sortie); if (loin) g.connect(echo); o.start(t); o.stop(t + duree + relache + 0.02);
  }
  function pince(m, t, vol, duree = 0.22) { // corde pincée
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + duree); o.connect(g); g.connect(sortie); o.start(t); o.stop(t + duree + 0.02);
  }
  function frotte(t, vol) { // petit coup de balai, à contretemps
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bruit; q.type = 'bandpass'; q.frequency.value = 3600; q.Q.value = 0.8;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.06); s.connect(q); q.connect(g); g.connect(sortie); s.start(t, 0.2, 0.08);
  }
  const bois = (t, vol) => { pince(74, t, vol, 0.05); pince(50, t, vol * 0.9, 0.08); }; // la jambe de bois
  const voix = {
    nelson: (m, t) => { bois(t, 0.16); note(m - 12, t, 0.2, 0.13, { type: 'sawtooth', filtre: 620, attaque: 0.03, glisse: 0.03, loin: true }); note(m - 24, t, 0.2, 0.12, { attaque: 0.03 }); }, // baryton rond, une octave plus bas
    plumo: (m, t) => { note(m, t, 0.2, 0.3, { glisse: 0.05, vibrato: 0.008, loin: true }); note(m + 12, t, 0.12, 0.05, { loin: true }); }, // ocarina
    mirette: (m, t) => { note(m, t, 0.2, 0.17, { type: 'triangle', filtre: 2200, glisse: 0.03, vibrato: 0.01, loin: true }); },
  };
  function temps(b, accord, t, nu) { // poum… tchac
    if (nu) { pince(b % 2 ? 69 : 74, t, 0.14, 0.07); return; }
    const a = ACCORDS[accord]; if (b % 2 === 0) { pince(a[0], t, 0.34, 0.34); pince(a[0] + 12, t, 0.1, 0.2); } else for (const m of a.slice(1)) pince(m, t, 0.055, 0.16);
  }
  // Tout ce qui sonne entre les instants a et b d'une phrase : f(genre, instant, détail)
  function partition(e, a, b, f) {
    const n = D.noire(e), dans = (q) => q >= a && q < b, L = D.duree(e);
    for (let k = Math.ceil(a / n - 1e-6); k * n < b; k++) if (dans(k * n)) f('temps', k * n, { b: ((k % 2) + 2) % 2, nu: k < 0, accord: D.accord(e, k) });
    for (let k = Math.ceil(a / n - 0.5 - 1e-6); (k + 0.5) * n < b; k++) if (k >= 0 && dans((k + 0.5) * n)) f('frotte', (k + 0.5) * n, {});
    for (const q of D.notes(e)) { const p = D.tAppel(e, q.i), r = D.tNote(e, q.i); if (dans(p) && p < L) f(q.touche === 'M' ? 'mirette' : 'nelson', p, q); if (q.touche === 'M' && dans(r)) f('mirette', r, q); }
  }
  function sonner(genre, t, d) { if (genre === 'temps') temps(d.b, d.accord, t, d.nu); else if (genre === 'frotte') frotte(t, 0.045); else voix[genre](d.m, t); }
  const AVANCE = 0.16;
  // Appelé à chaque image. `ms` : heure de l'image, à laquelle correspond e.t
  function suivre(e, ms) {
    if (!pret() || ctx.state !== 'running' || e.fini || e.perdu) return;
    const reel = ctx.currentTime - performance.now() / 1000; horloge = horloge === null || Math.abs(reel - horloge) > 0.08 ? reel : horloge + (reel - horloge) * 0.03; // horloge lissée
    const latence = Math.min(0.2, ctx.outputLatency || ctx.baseLatency || 0), jusque = e.t + AVANCE + latence; // on part plus tôt pour être entendu à l'heure
    if (prevu === null) prevu = e.t;
    if (jusque <= prevu) return;
    partition(e, prevu, jusque, (genre, q, d) => sonner(genre, Math.max(ctx.currentTime + 0.002, ms / 1000 + horloge + q - e.t - latence), d));
    prevu = jusque;
  }
  const bientot = () => ctx.currentTime + 0.002;
  globalThis.DUEL_SON = {
    suivre, partition, sonner, brancher,
    recaler: () => { prevu = null; },            // la phrase reprend de zéro
    boucler: (d) => { if (prevu !== null) prevu -= d; }, // on passe à la phrase suivante sans couper la mesure
    plumo: (m) => pret() && voix.plumo(m, bientot()),
    etouffe: () => pret() && pince(45, bientot(), 0.16, 0.09),
    reussi: (n) => pret() && [74, 77, 81].forEach((m, i) => note(m, bientot() + (i * n) / 4, 0.12, 0.1, { loin: true })),
    manque: (n) => pret() && [65, 64, 62].forEach((m, i) => note(m - 12, bientot() + (i * n) / 2, 0.12, 0.16, { type: 'triangle', filtre: 900 })),
    finale: () => { if (!pret()) return; const t = bientot(); [62, 65, 69, 67, 65, 64, 62].forEach((m, i) => { const q = t + i * 0.27; voix.nelson(m, q); voix.plumo(m, q); voix.mirette(m + 12, q); temps(i, ['Dm', 'Dm', 'Dm', 'C', 'Dm', 'A', 'Dm'][i], q); }); }, // à trois voix, et Nelson chante enfin avec les autres
  };
})();
