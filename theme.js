// Réglages d'apparence, appliqués avant l'affichage pour éviter un flash. Nuit par défaut.
(() => {
  const clair = matchMedia('(prefers-color-scheme: light)');
  let dernier = {};
  window.internateApparence = (p) => {
    dernier = p;
    const r = document.documentElement;
    const d = r.dataset;
    d.theme = p.theme === 'jour' || (p.theme === 'auto' && clair.matches) ? 'jour' : 'nuit';
    for (const [k, normal] of [['accent', 'jaune'], ['police', 'standard'], ['densite', 'aere'], ['lateral', 'complet'], ['couvertures', 'illustrees']]) { if (p[k] && p[k] !== normal) d[k] = p[k]; else delete d[k]; }
    if (p.contraste) d.contraste = 'fort'; else delete d.contraste;
    if (p.animations === false) d.anim = 'non'; else delete d.anim;
    r.style.setProperty('--zoom', [90, 100, 110, 125].includes(p.taille) ? p.taille / 100 : 1);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', d.theme === 'jour' ? '#e7e7ea' : '#09090b');
  };
  clair.addEventListener('change', () => { if (dernier.theme === 'auto') { window.internateApparence(dernier); dispatchEvent(new Event('theme')); } });
  let p = null;
  try { p = JSON.parse(localStorage.getItem('internate:prefs')); } catch { /* illisible */ }
  window.internateApparence((p && p.d) || { theme: localStorage.getItem('internate:theme') });
})();
