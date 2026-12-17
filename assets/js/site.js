// Make It Now: small progressive enhancements. Everything works without JS.
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  d.documentElement.classList.add('js');

  // pitch notes
  if (/[?&]notes=1/.test(location.search)) d.body.classList.add('show-notes');

  // header border once scrolled
  const top = $('.top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // circuit lines draw in when a section heading or the process comes into view
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }) : null;
  $$('.head, .steps').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  // today's hours
  const day = new Date().getDay();
  $$('.hours tr[data-days]').forEach((tr) => { if (tr.dataset.days.split(',').includes(String(day))) tr.classList.add('today'); });

  // project tabs + "flip the switch"
  const tabs = $$('.tab'), shot = $('.shot'), flip = $('.flip');
  if (shot && flip) {
    const setOn = (on) => { flip.setAttribute('aria-checked', String(on)); shot.classList.toggle('on', on); $('.stamp', shot).textContent = on ? 'Finished' : 'In progress'; $('.state', flip).textContent = on ? 'Showing: finished' : 'Showing: in progress'; };
    flip.addEventListener('click', () => setOn(flip.getAttribute('aria-checked') !== 'true'));
    const show = (t, focus) => {
      tabs.forEach((x) => { const sel = x === t; x.setAttribute('aria-selected', String(sel)); x.tabIndex = sel ? 0 : -1; });
      const p = JSON.parse(t.dataset.p);
      const [b, a] = $$('img', shot);
      for (const [img, k] of [[b, 'b'], [a, 'a']]) { img.srcset = p[k].srcset; img.src = p[k].src; img.alt = p[k].alt; }
      $('#sw-title').textContent = p.title; $('#sw-text').textContent = p.text;
      setOn(false);
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (k) { e.preventDefault(); show(tabs[(i + k + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); show(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); show(tabs[tabs.length - 1], true); }
      });
    });
  }

  // gallery lightbox
  const lb = $('#lightbox');
  const items = $$('.gallery button');
  if (lb && items.length && lb.showModal) {
    let i = 0;
    const img = $('img', lb), cap = $('figcaption span', lb);
    const open = (n) => { i = (n + items.length) % items.length; const b = items[i]; img.src = b.dataset.full; img.alt = $('img', b).alt; cap.textContent = `${$('img', b).alt} (${i + 1} of ${items.length})`; };
    items.forEach((b, n) => b.addEventListener('click', () => { open(n); lb.showModal(); }));
    $('[data-prev]', lb).addEventListener('click', () => open(i - 1));
    $('[data-next]', lb).addEventListener('click', () => open(i + 1));
    $('[data-close]', lb).addEventListener('click', () => lb.close());
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') open(i - 1); if (e.key === 'ArrowRight') open(i + 1); });
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('close', () => items[i].focus());
  }

  // quote form -> opens the visitor's email app (no server)
  const f = $('#quote');
  if (f) {
    f.setAttribute('novalidate', '');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      $$('[required]', f).forEach((el) => {
        const bad = !el.value.trim() || (el.type === 'email' && el.value && !/^\S+@\S+\.\S+$/.test(el.value));
        el.setAttribute('aria-invalid', String(bad));
        const msg = $(`#${el.id}-err`);
        if (msg) msg.textContent = bad ? (el.type === 'email' && el.value ? 'Enter an email like name@example.com.' : `Enter your ${el.dataset.label}.`) : '';
        if (bad && !first) first = el;
      });
      if (first) { first.focus(); return; }
      const v = (n) => (f.elements[n]?.value || '').trim();
      const body = [`Name: ${v('name')}`, `Phone: ${v('phone')}`, `Email: ${v('email')}`, `Service: ${v('service') || 'Not sure yet'}`, `Address or town: ${v('town')}`, '', v('message')].join('\n');
      location.href = `mailto:${f.dataset.to}?subject=${encodeURIComponent(`Free estimate request: ${v('service') || 'home services'}`)}&body=${encodeURIComponent(body)}`;
      $('.form-status', f).textContent = 'Your email app should open with the request filled in. Press send there. No email app? Call (571) 458-7075.';
    });
  }
})();
