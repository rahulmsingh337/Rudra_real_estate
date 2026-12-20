/* Renders client-controlled content from js/config.js */
(function () {
  const S = window.SITE || {}, q = s => document.querySelector(s);
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  if (S.address && String(S.address).trim()) { const a = q('#addr'); if (a) a.textContent = String(S.address).trim(); }
  if (S.rera && String(S.rera).trim()) { const r = q('#reraLine'); if (r) r.innerHTML = '<b>RERA registration: ' + esc(String(S.rera).trim()) + '.</b> '; }
  const P = (S.photos || []).filter(p => p && p.src);
  if (P.length >= 3) {
    const sec = document.createElement('section');
    sec.className = 'projects'; sec.id = 'projects'; sec.setAttribute('aria-label', 'Our projects');
    sec.innerHTML = '<h2>Properties we have worked on.</h2><div class="rail" tabindex="0" role="region" aria-label="Project photos, scroll sideways">' +
      P.map(p => '<figure class="ph"><img src="' + esc(p.src) + '" alt="' + esc(p.alt || p.title || 'Property photo') + '" loading="lazy" decoding="async"><figcaption><b>' + esc(p.title || '') + '</b><span>' + esc(p.place || '') + '</span></figcaption></figure>').join('') + '</div>';
    q('#ride').insertAdjacentElement('afterend', sec);
  }
})();
