/** Contrôles visuels automatiques sur une page : débordement, texte coupé, contraste, éléments sans nom. */
export async function controler(p) {
  return await p.evaluate(() => {
    const out = [];
    const W = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > W + 1) {
      const c = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && getComputedStyle(e).visibility !== 'hidden'; }).slice(0, 3);
      out.push(`déborde à droite (${document.documentElement.scrollWidth} > ${W}) : ${c.map((e) => `${e.tagName}.${e.className}`).join(', ')}`);
    }
    for (const b of document.querySelectorAll('button, a[href], input, select, textarea')) {
      const r = b.getBoundingClientRect();
      if (!r.width || getComputedStyle(b).visibility === 'hidden') continue;
      const nom = b.getAttribute('aria-label') || b.textContent.trim() || b.title || b.labels?.length || b.placeholder;
      if (!nom) out.push(`sans nom : ${b.outerHTML.slice(0, 90)}`);
      if (b.matches('.btn') && b.scrollWidth > b.clientWidth + 2) out.push(`bouton coupé : ${b.textContent}`);
    }
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
    const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    if (dup.length) out.push(`id en double : ${dup}`);
    if ([...document.querySelectorAll('h1')].filter((x) => x.offsetParent).length !== 1) out.push(`${document.querySelectorAll('h1').length} titre(s) h1`);
    // contraste du texte (WCAG AA)
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
    const vus = new Set();
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
      if (!tw.currentNode.data.trim()) continue;
      const e = tw.currentNode.parentElement;
      const s = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      if (!r.width || s.visibility === 'hidden' || e.closest('noscript,script,style,.sr,.katex,option,[disabled],[aria-disabled=true],.ouverture,.sommaire,.art') || e.closest('.msg .heure')) continue;
      const piles = [];
      let image = false;
      for (let x = e; x; x = x.parentElement) { const st = getComputedStyle(x); if (Number(st.opacity) < 0.99) image = true; const b = rgba(st.backgroundColor); piles.push(b); if (/gradient/.test(st.backgroundImage) && !x.matches('.seyes')) image = true; if (b[3] === 1) break; }
      if (image) continue;
      let fond = [0, 0, 0];
      for (const b of piles.reverse()) fond = fond.map((v, i) => v * (1 - b[3]) + b[i] * b[3]);
      const t = rgba(s.color);
      const l1 = lum(t);
      const l2 = lum(fond);
      const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const grand = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && Number(s.fontWeight) >= 700);
      if (k < (grand ? 3 : 4.5)) { const m = `contraste ${k.toFixed(2)} : « ${tw.currentNode.data.trim().slice(0, 30)} » (${e.tagName}.${e.className})`; if (!vus.has(m)) { vus.add(m); out.push(m); } }
    }
    return out.slice(0, 12);
  });
}
