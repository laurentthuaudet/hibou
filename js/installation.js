// Installation du jeu comme une application, et mode hors ligne.
(function () {
  let invite = null;
  const installe = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // Un iPad récent se présente comme un Mac, mais avec un écran tactile.
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  // Android, Windows : le navigateur signale que l'installation est possible.
  const prevenir = () => dispatchEvent(new Event('installation-change'));
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invite = e; prevenir(); });
  addEventListener('appinstalled', () => { invite = null; prevenir(); });

  // Rien à préparer quand le fichier est ouvert par double-clic.
  if ('serviceWorker' in navigator && isSecureContext && location.protocol.startsWith('http')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Mode hors ligne indisponible', e)));
  }

  globalThis.INSTALLATION = {
    // 'direct' : fenêtre du navigateur ; 'manuel' : marche à suivre sur iPhone ; null : rien à proposer
    get mode() { return installe() ? null : invite ? 'direct' : apple && location.protocol === 'https:' ? 'manuel' : null; },
    lancer() { const i = invite; invite = null; if (i) i.prompt(); },
  };
})();
