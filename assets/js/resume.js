(() => {
  const D = window.PORTFOLIO, R = window.RESUMES;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const params = new URLSearchParams(location.search);
  let id = R.some((r) => r.id === params.get('role')) ? params.get('role') : R[0].id;
  let layout = params.get('layout') === 'ats' ? 'ats' : 'modern';

  const select = $('#resumeSelect'), tabs = $('#tabs'), page = $('#page');
  select.innerHTML = R.map((r) => `<option value="${r.id}">${esc(r.label)}</option>`).join('');
  tabs.innerHTML = R.map((r) => `<button type="button" data-id="${r.id}">${esc(r.label)}</button>`).join('');

  $('#projects').innerHTML = D.projects.map((p) => `
    <article class="proj" style="--c:${p.color[0]}">
      <div class="proj-top"><h3>${esc(p.name)}</h3><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.domain)}</a></div>
      <p>${esc(p.desc)}</p>
    </article>`).join('');
  $('#jobs').innerHTML = D.employment.map((c) => `
    <div class="job">
      <div class="job-top"><h3>${esc(c.company)}</h3><span class="when">${esc(c.period)}</span></div>
      ${c.tagline ? `<p class="sub">${esc(c.tagline)}</p>` : ''}
      ${c.roles.map((r) => `<div class="jrole"><span>${esc(r.title)}</span>${c.roles.length > 1 ? `<small>${esc(r.period)}</small>` : ''}</div>`).join('')}
    </div>`).join('');
  $('#awards').innerHTML = D.awards.map((a) => `<div class="award"><b>${esc(a.title)} Award</b><span>${esc(a.by)}</span></div>`).join('');
  $('#strengths').innerHTML = D.services.map((s) => `<span>${esc(s.title)}</span>`).join('');

  function render() {
    const r = R.find((x) => x.id === id);
    select.value = id;
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
    document.querySelectorAll('[data-layout]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.layout === layout));
    page.className = `page ${layout}`;
    $('#role').textContent = r.title;
    $('#summary').textContent = r.summary;
    $('#highlights').innerHTML = r.highlights.map((h) => `<li>${esc(h)}</li>`).join('');
    $('#skills').innerHTML = r.skills.map((g) => {
      const grp = D.skills.find((s) => s.group === g);
      if (!grp) return '';
      const first = r.first || [];
      const items = [...grp.items].sort((a, b) => (first.includes(a) ? first.indexOf(a) : 99) - (first.includes(b) ? first.indexOf(b) : 99));
      return `<div class="group"><h4>${esc(g)}</h4><div class="tags">${items.map((i) => `<span>${esc(i)}</span>`).join('')}</div></div>`;
    }).join('');
    document.title = `Tridev Kumar - ${r.label} Resume`;
    history.replaceState(null, '', `?role=${id}${layout === 'ats' ? '&layout=ats' : ''}`);
  }

  select.addEventListener('change', () => { id = select.value; render(); });
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { id = b.dataset.id; render(); } });
  document.querySelectorAll('[data-layout]').forEach((b) => b.addEventListener('click', () => { layout = b.dataset.layout; render(); }));
  $('#download').addEventListener('click', () => window.print());
  render();
})();
