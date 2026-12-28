// Menu, "Coming Soon" shop note and film player, shared by every page.
(() => {
  const menu = document.querySelector('.menu'), toggle = menu.querySelector('.toggle');
  const setMenu = on => { menu.classList.toggle('open', on); document.body.classList.toggle('lock', on); toggle.setAttribute('aria-expanded', on); toggle.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.querySelector('nav').addEventListener('click', e => { if (e.target.closest('a,button')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); } });
  matchMedia('(min-width:834px)').addEventListener('change', () => setMenu(false));

  const dialog = (cls, label, html) => {
    const d = document.createElement('dialog'); d.className = cls; d.setAttribute('aria-label', label); d.innerHTML = html; document.body.append(d);
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    return d;
  };

  const shop = dialog('', 'Shop', '<h2>Coming Soon</h2><p>The SuperOS shop is under development.</p><button type="button" class="pill-btn" data-close>Close</button>');
  document.querySelectorAll('[data-shop]').forEach(b => b.addEventListener('click', () => shop.showModal()));

  const player = dialog('player', 'Film', '<button type="button" data-close>Close</button><video controls playsinline preload="none"></video>');
  const video = player.querySelector('video');
  document.querySelectorAll('[data-film]').forEach(f => f.addEventListener('click', () => { video.src = f.dataset.film; player.setAttribute('aria-label', f.dataset.name); player.showModal(); video.play().catch(() => {}); }));
  player.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });
})();
