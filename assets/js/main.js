(() => {
  const D = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  document.documentElement.classList.add('js');

  /* Loader */
  const hideLoader = () => $('#loader').classList.add('done');
  setTimeout(hideLoader, reduce ? 0 : 800);
  $('#year').textContent = new Date().getFullYear();

  /* Content */
  const allSkills = D.skills.flatMap((g) => g.items.map((name) => ({ name, group: g.group })));
  const marquee = allSkills.map((s) => `<span>${esc(s.name)}</span>`).join('');
  $('#marquee').innerHTML = marquee + marquee;

  $('#focusGrid').innerHTML = D.focus.map((f) => `<div class="card spot focus"><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('');
  $('#timeline').innerHTML = D.employment.map((c, i) => `
    <li class="card spot tl-item reveal" style="--d:${i * 0.1}s">
      <div class="exp-top">
        <div>
          <h3>${esc(c.company)}</h3>
          ${c.tagline ? `<p class="muted tl-tag">${esc(c.tagline)}</p>` : ''}
        </div>
        <span class="tag">${esc(c.period)}</span>
      </div>
      <ul class="tl-roles">
        ${c.roles.map((r, j) => `<li class="${c.current && j === 0 ? 'now' : ''}"><b>${esc(r.title)}${c.current && j === 0 ? ' <em>Current</em>' : ''}</b>${c.roles.length > 1 ? `<span>${esc(r.period)}</span>` : ''}</li>`).join('')}
      </ul>
    </li>`).join('');
  $('#awards').innerHTML = D.awards.map((a) => `
    <div class="card award reveal">
      ${a.photo ? `<button type="button" class="award-photo" data-photo="${esc(a.photo)}" data-caption="${esc(a.title)} Award · ${esc(a.by)}" aria-label="View ${esc(a.title)} award photo"><img src="${esc(a.photo)}" alt="Tridev Kumar receiving the ${esc(a.title)} award" width="868" height="846" loading="lazy" /></button>` : '<span class="award-icon" aria-hidden="true">🏆</span>'}
      <div><small>🏆 Achievement</small><h3>${esc(a.title)} Award</h3><p class="muted">${esc(a.by)}</p></div>
    </div>`).join('');
  const lightbox = $('#lightbox');
  $('#awards').addEventListener('click', (e) => {
    const b = e.target.closest('.award-photo'); if (!b) return;
    $('img', lightbox).src = b.dataset.photo;
    $('img', lightbox).alt = b.dataset.caption;
    $('p', lightbox).textContent = b.dataset.caption;
    lightbox.showModal();
  });
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox || e.target.closest('button')) lightbox.close(); });
  $('#services').innerHTML = D.services.map((s, i) => `<article class="card spot service reveal" style="--d:${i * 0.06}s"><div class="icon">${esc(s.icon)}</div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join('');
  $('#industryGrid').innerHTML = D.industries.map((s, i) => `<article class="card spot industry reveal" style="--d:${i * 0.08}s"><span class="emoji">${s.icon}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join('');

  /* Filters helper */
  function makeFilters(el, labels, onPick) {
    el.innerHTML = labels.map((l, i) => `<button class="filter${i ? '' : ' active'}" aria-pressed="${!i}" data-v="${esc(l)}">${esc(l)}</button>`).join('');
    const set = (v) => $$('.filter', el).forEach((b) => { const on = b.dataset.v === v; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    el.addEventListener('click', (e) => { const b = e.target.closest('.filter'); if (!b) return; set(b.dataset.v); onPick(b.dataset.v); });
    return set;
  }

  /* Skills */
  const palette = [['#7c5cff', '#4f46e5'], ['#0ea5e9', '#2563eb'], ['#10b981', '#0d9488'], ['#ec4899', '#a855f7'], ['#f59e0b', '#ef4444'], ['#06b6d4', '#6366f1'], ['#8b5cf6', '#ec4899']];
  const initials = (n) => n.replace(/[^A-Za-z0-9 .]/g, '').split(/[ .]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  function renderSkills(group) {
    const list = allSkills.filter((s) => group === 'All' || s.group === group);
    $('#skillGrid').innerHTML = list.map((s, i) => {
      const [h1, h2] = palette[D.skills.findIndex((g) => g.group === s.group) % palette.length];
      return `<div class="card spot skill" style="animation-delay:${Math.min(i, 20) * 0.025}s;--h1:${h1};--h2:${h2}"><span class="skill-logo">${initials(s.name)}</span><b>${esc(s.name)}</b><small>${esc(s.group)}</small></div>`;
    }).join('');
  }
  makeFilters($('#skillFilters'), ['All', ...D.skills.map((g) => g.group)], renderSkills);
  renderSkills('All');

  /* Projects */
  let pCat = 'All';
  const search = $('#projectSearch');
  function renderProjects() {
    const q = search.value.trim().toLowerCase();
    const list = D.projects.filter((p) => (pCat === 'All' || p.category === pCat) &&
      [p.name, p.domain, p.category, p.desc, ...p.tags].join(' ').toLowerCase().includes(q));
    $('#projectGrid').innerHTML = list.map((p, i) => `
      <article class="card project" style="--p1:${p.color[0]};--p2:${p.color[1]};animation-delay:${i * 0.08}s">
        <a class="preview" href="${esc(p.url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
          <span class="live"><span class="dot"></span>Live</span>
          <div class="browser">
            <div class="browser-bar"><i></i><i></i><i></i><span>${esc(p.domain)}</span></div>
            <div class="browser-body"><strong>${esc(p.name)}</strong><em></em><em></em></div>
          </div>
        </a>
        <div class="project-body">
          <span class="project-cat">${esc(p.category)} · Live</span>
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.desc)}</p>
          <div class="chips">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
          <a class="project-link" href="${esc(p.url)}" target="_blank" rel="noopener">Visit ${esc(p.domain)} <span>↗</span></a>
        </div>
      </article>`).join('');
    $('#projectEmpty').hidden = list.length > 0;
  }
  const setPFilter = makeFilters($('#projectFilters'), ['All', ...new Set(D.projects.map((p) => p.category))], (v) => { pCat = v; renderProjects(); });
  search.addEventListener('input', renderProjects);
  $('#clearProjects').addEventListener('click', () => { search.value = ''; pCat = 'All'; setPFilter('All'); renderProjects(); });
  renderProjects();

  /* FAQ */
  $('#faqList').innerHTML = D.faq.map(([q, a], i) => `
    <div class="faq reveal">
      <button aria-expanded="false" aria-controls="faq${i}">${esc(q)}<i aria-hidden="true">+</i></button>
      <div class="faq-a" id="faq${i}"><div><p>${esc(a)}</p></div></div>
    </div>`).join('');
  $('#faqList').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const item = b.parentElement, open = !item.classList.contains('open');
    $$('.faq').forEach((f) => { f.classList.remove('open'); $('button', f).setAttribute('aria-expanded', 'false'); });
    if (open) { item.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });

  /* Typing */
  const typed = $('#typed');
  if (!reduce) {
    let r = 0, c = D.roles[0].length, del = true;
    const tick = () => {
      const word = D.roles[r];
      c += del ? -1 : 1;
      typed.textContent = word.slice(0, c);
      let wait = del ? 35 : 70;
      if (!del && c === word.length) { del = true; wait = 1800; }
      else if (del && c === 0) { del = false; r = (r + 1) % D.roles.length; wait = 300; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 2200);
  }

  /* Counters */
  function count(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end + suf; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / 1600, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* Terminal */
  const term = $('#terminal');
  let termDone = false;
  async function runTerminal() {
    if (termDone) return; termDone = true;
    const sleep = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
    for (const [cmd, out] of D.terminal) {
      const c = document.createElement('div'); c.className = 'cmd'; term.appendChild(c);
      if (reduce) c.textContent = cmd;
      else for (const ch of cmd) { c.textContent += ch; await sleep(28); }
      await sleep(120);
      const o = document.createElement('div'); o.className = 'out'; o.textContent = out; term.appendChild(o);
      await sleep(180);
    }
  }

  /* Reveal */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    $$('[data-count]', en.target).forEach(count);
    if (en.target.classList.contains('terminal')) runTerminal();
    io.unobserve(en.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.hero .reveal').forEach((el, i) => el.style.setProperty('--d', `${0.6 + i * 0.08}s`));
  $$('.reveal').forEach((el) => io.observe(el));

  /* Nav */
  const nav = $('#nav'), links = $('#navLinks'), burger = $('#burger');
  const toggleMenu = (open) => { links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => toggleMenu(!links.classList.contains('open')));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) toggleMenu(false); });
  const cvMenu = $('#cvMenu'), cvToggle = $('#cvToggle'), cvList = $('#cvList');
  cvList.innerHTML = '<small>Choose a resume</small>' + window.RESUMES.map((r) => `<a href="resume.html?role=${r.id}">${esc(r.label)}</a>`).join('');
  const setCv = (open) => { cvList.hidden = !open; cvToggle.setAttribute('aria-expanded', open); };
  cvToggle.addEventListener('click', () => setCv(cvList.hidden));
  document.addEventListener('click', (e) => { if (!cvMenu.contains(e.target)) setCv(false); });
  const sections = $$('.nav-links a[href^="#"]').map((a) => [a, $(a.getAttribute('href'))]);
  const toTop = $('#toTop');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('scrolled', y > 20);
    toTop.classList.toggle('show', y > 600);
    let cur = null;
    sections.forEach(([a, s]) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = a; });
    sections.forEach(([a]) => a.classList.toggle('active', a === cur));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0 }));

  /* Pointer effects */
  if (matchMedia('(hover: hover)').matches && !reduce) {
    const glow = $('#glow');
    addEventListener('pointermove', (e) => {
      glow.style.opacity = 1;
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const s = e.target.closest && e.target.closest('.spot');
      if (s) { const r = s.getBoundingClientRect(); s.style.setProperty('--mx', `${e.clientX - r.left}px`); s.style.setProperty('--my', `${e.clientY - r.top}px`); }
    }, { passive: true });
    const card = $('#profileCard');
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    card.addEventListener('pointerleave', () => (card.style.transform = ''));
    $$('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.15}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
      });
      b.addEventListener('pointerleave', () => (b.style.transform = ''));
    });
  }

  /* Particle background */
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let W, H, pts = [];
  const mouse = { x: -999, y: -999 };
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(70, Math.floor((W * H) / 22000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (!reduce) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.fillStyle = 'rgba(167,139,250,.55)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.3, 0, 7); ctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) { ctx.strokeStyle = `rgba(139,108,255,${0.14 * (1 - d / 120)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 160) { ctx.strokeStyle = `rgba(34,211,238,${0.3 * (1 - dm / 160)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    }
    if (!reduce) requestAnimationFrame(draw);
  }
  resize(); draw();
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; resize(); if (reduce) draw(); } });
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

  /* Copy */
  const toast = $('#toast');
  let tt;
  const showToast = (m) => { toast.textContent = m; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 1800); };
  $$('.copy').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); showToast('Copied to clipboard'); }
    catch { showToast(b.dataset.copy); }
  }));

  /* Contact form */
  const form = $('#contactForm'), fmsg = $('#formMsg');
  form.addEventListener('input', (e) => {
    e.target.classList.remove('invalid');
    if (fmsg.classList.contains('error') && !$('.invalid', form)) fmsg.textContent = '';
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const via = (e.submitter && e.submitter.dataset.via) || 'email';
    const fields = [$('#cName'), $('#cEmail'), $('#cMsg')];
    let bad = null;
    fields.forEach((f) => {
      const ok = f.value.trim() && (f.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
      f.classList.toggle('invalid', !ok);
      if (!ok && !bad) bad = f;
    });
    if (bad) { fmsg.textContent = 'Please fill in your name, a valid email and a message.'; fmsg.classList.add('error'); bad.focus(); return; }
    const [name, email, msg] = fields.map((f) => f.value.trim());
    const body = `Name: ${name}\nEmail: ${email}\n\n${msg}`;
    fmsg.classList.remove('error');
    if (via === 'whatsapp') {
      window.open(`https://wa.me/918083490269?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
      fmsg.textContent = 'Opening WhatsApp with your message.';
    } else {
      location.href = `mailto:tridevkumar1115@gmail.com?subject=${encodeURIComponent('Portfolio enquiry from ' + name)}&body=${encodeURIComponent(body)}`;
      fmsg.textContent = 'Opening your email app with your message.';
    }
  });

  /* Chat assistant */
  const panel = $('#chatPanel'), toggle = $('#chatToggle'), body = $('#chatBody'), hint = $('#chatHint'), input = $('#chatInput');
  const group = (g) => D.skills.find((s) => s.group === g).items.join(', ');
  const contact = 'You can email <a href="mailto:tridevkumar1115@gmail.com">tridevkumar1115@gmail.com</a> or call <a href="tel:+918083490269">+91 8083490269</a>. He is also on <a href="https://www.linkedin.com/in/tridev-kumar-9bb7b0201/" target="_blank" rel="noopener">LinkedIn</a> and <a href="https://www.upwork.com/freelancers/~01f2b1087c94acd25a" target="_blank" rel="noopener">Upwork</a>.';
  const intents = [
    [/\b(contact|email|mail|phone|call|hire|whatsapp|reach|number|linkedin|upwork)\b/, () => contact],
    [/\b(resume|cv)\b/, () => 'You can view and save his resume <a href="resume.html">here</a>.'],
    [/\b(award|awards|achievement|achievements|silent hero)\b/, () => D.awards.map((a) => `He received the ${esc(a.title)} award at ${esc(a.by)}.`).join(' ')],
    [/\b(experience|years|exp|company|companies|employment|employer|career|softweaver|technaitra|freelancer|where (does|did|has) (he|tridev) work(ed)?)\b/, () => 'Tridev has 5+ years of experience across 30+ projects. ' + D.employment.map((c) => `${esc(c.company)}: ` + c.roles.map((r) => `${esc(r.title)} (${esc(r.period)})`).join(', ')).join('. ') + '.'],
    [/\b(location|where|based|city|address)\b/, () => 'He is based in Lakhisarai, Bihar, India.'],
    [/\b(available|availability|remote|onsite|job|freelance|open to work)\b/, () => 'Tridev is open to both remote and onsite work. ' + contact],
    [/\b(project|projects|portfolio|built)\b/, () => 'Featured live projects: ' + D.projects.map((p) => `<a href="${p.url}" target="_blank" rel="noopener">${esc(p.name)}</a>`).join(', ') + '. He has worked on 30+ projects in total.'],
    [/\b(mobile|android|ios|native|app|apps)\b/, () => `He works on ${group('Mobile & Apps')}.`],
    [/\b(server|hosting|vps|aws|cloud|cloudflare|cdn|cpanel|deploy|devops|hetzner|oracle|hostinger|godaddy|namecheap|cloudways|dns|backblaze|b2|storage|s3|r2)\b/, () => `Server & hosting: ${group('Server & Hosting')}. Cloud & CDN: ${group('Cloud & CDN')}.`],
    [/\b(database|db|sql|mysql|postgres|postgresql|mongo|mongodb)\b/, () => `Databases he works with: ${group('Database')}.`],
    [/\b(ai|openai|claude|cursor|deepseek|chatgpt)\b/, () => `He uses ${group('AI Tools')} and other AI tools in his development workflow.`],
    [/\b(bug|fix|optimi[sz]e|optimization|performance|security|service|services)\b/, () => 'His services include ' + D.services.map((s) => s.title.toLowerCase()).join(', ') + '.'],
    [/\b(skill|skills|stack|tech|technology|technologies|laravel|php|react|next|node|backend|frontend|tailwind|css)\b/, () => `Backend: ${group('Backend')}. Frontend: ${group('Frontend')}. Database: ${group('Database')}.`],
    [/\b(who|about|tridev|introduce)\b/, () => 'Tridev Kumar is a Senior Full Stack Developer from Lakhisarai, Bihar, with 5+ years of experience and 30+ projects.'],
    [/\b(hi|hello|hey|namaste)\b/, () => 'Hello! Ask me about Tridev\'s skills, projects, experience or how to contact him.']
  ];
  const addMsg = (html, who) => { const m = document.createElement('div'); m.className = `msg ${who}`; m.innerHTML = html; body.appendChild(m); body.scrollTop = body.scrollHeight; return m; };
  function ask(q) {
    q = q.trim(); if (!q) return;
    addMsg(esc(q), 'user');
    const t = addMsg('<span class="typing"><i></i><i></i><i></i></span>', 'bot');
    const lower = q.toLowerCase();
    const hit = intents.find(([re]) => re.test(lower));
    setTimeout(() => { t.innerHTML = hit ? hit[1]() : 'I can help with Tridev\'s skills, projects, experience, availability and contact details. ' + contact; body.scrollTop = body.scrollHeight; }, 550);
  }
  $('#chatQuick').innerHTML = ['Skills', 'Projects', 'Experience', 'Availability', 'Contact'].map((q) => `<button type="button">${q}</button>`).join('');
  $('#chatQuick').addEventListener('click', (e) => { if (e.target.closest('button')) ask(e.target.textContent); });
  $('#chatForm').addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });
  const setChat = (open) => {
    panel.hidden = !open; toggle.setAttribute('aria-expanded', open); hint.hidden = true;
    if (open) { if (!body.children.length) addMsg('Hi! I\'m Tri. What would you like to know about Tridev?', 'bot'); input.focus(); }
  };
  toggle.addEventListener('click', () => setChat(panel.hidden));
  $('#chatClose').addEventListener('click', () => setChat(false));
  $('#hintClose').addEventListener('click', () => (hint.hidden = true));
  setTimeout(() => (hint.hidden = true), 10000);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!panel.hidden) setChat(false); toggleMenu(false); setCv(false); } });
})();
