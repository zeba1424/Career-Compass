// ===== Career Compass app logic (vanilla JS, hash routing) =====
const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const li = arr => arr.map(x => `<li>${esc(x)}</li>`).join('');
const empty = '<div class="note">No results found. Try a different word or clear the filters.</div>';
let state = {cat: 'All', q: ''};

// All careers flattened
const ALL = Object.entries(CATEGORIES).flatMap(([cat, c]) => c.careers.map(name => ({name, cat})));

function head(t, sub) { return `<h2>${t}</h2><p>${sub || ''}</p>`; }

// ----- Pages -----
const pages = {
 home() {
  return `<section class="hero"><h1>Your Future Starts With <span>the Right Direction</span></h1>
  <p>Career Compass helps students after SSLC, PUC and graduation explore careers, courses and scholarships.</p>
  <input class="search" id="heroSearch" placeholder="Search careers e.g. Data Scientist, Advocate…">
  <p style="margin-top:1rem"><button class="btn" id="heroGo">Search Careers</button> <a class="btn ghost" href="#quiz">Take the Quiz</a></p></section>
  <section>${head('Explore Career Categories')}<div class="grid">${Object.entries(CATEGORIES).map(([n, c]) =>
   `<div class="card"><div style="font-size:1.8rem">${c.icon}</div><h3>${n}</h3><p>${c.desc}</p><span class="tag">${c.careers.length} careers</span><p><button class="btn ghost" data-cat="${n}">Explore</button></p></div>`).join('')}</div></section>
  <div class="alt section"><section>${head('Quick Access')}<div class="grid">
   ${[['courses','Course Finder'],['scholarships','Scholarship Finder'],['colleges','College Explorer'],['internships','Internship Hub'],['skills','Skill Hub'],['contact','Contact Us']].map(([h, t]) => `<a class="card" href="#${h}"><h3>${t} →</h3></a>`).join('')}</div></section></div>`;
 },
 careers() {
  const cats = ['All', ...Object.keys(CATEGORIES)];
  const list = ALL.filter(c => (state.cat === 'All' || c.cat === state.cat) && c.name.toLowerCase().includes(state.q.toLowerCase()));
  return `<section>${head('Career Explorer', `${ALL.length} careers across ${cats.length - 1} categories.`)}
  <input id="careerQ" class="search" placeholder="Search all careers…" value="${esc(state.q)}">
  <div class="chips">${cats.map(c => `<button class="chip ${c === state.cat ? 'on' : ''}" data-cat="${c}">${c === 'All' ? 'All categories' : c}</button>`).join('')}</div>
  ${state.cat !== 'All' || state.q ? '<button class="btn ghost" id="clearF">Show all careers</button>' : ''}
  <p>${list.length} result(s)</p>${list.length ? `<div class="grid">${list.map(c => `<div class="card"><span class="tag">${c.cat}</span><h3>${esc(c.name)}</h3><p>${esc(DETAILS[c.name] ? DETAILS[c.name].overview : CATEGORIES[c.cat].desc)}</p><button class="btn" data-path="${esc(c.name)}">View Pathway</button></div>`).join('')}</div>` : empty}</section>`;
 },
 quiz() { return `<section>${head('Career Aptitude Quiz')}<div class="note">This quiz gives general guidance only. It is not a professional assessment.</div><div id="quizBox"></div></section>`; },
 courses() { return listPage('Course Finder', 'Sample course information. Confirm eligibility with the institution.', COURSES, r => `<span class="tag">${r[1]}</span><h3>${r[0]}</h3><p><b>Eligibility/Duration:</b> ${r[2]}</p><p><b>Careers:</b> ${r[3]}</p>`, true); },
 scholarships() { return listPage('Scholarship Finder', 'Deadlines are not listed here. Check the official site for current dates and eligibility.', SCHOLARSHIPS, r => `<h3>${r[0]}</h3><p>${r[1]}</p><p><b>Documents (typical):</b> ${r[2]}</p><a class="btn" target="_blank" rel="noopener" href="${r[3]}">Official site</a>`); },
 colleges() { return listPage('College Explorer', 'To avoid wrong affiliations, use these official directories to find colleges, locations and courses.', COLLEGES, r => `<h3>${r[0]}</h3><p>${r[1]}</p><a class="btn" target="_blank" rel="noopener" href="${r[2]}">Open official site</a>`); },
 internships() { return listPage('Internship Hub', 'Sample guidance. Check each provider for eligibility and dates.', INTERNSHIPS, r => `<h3>${r[0]}</h3><p><b>For:</b> ${r[1]}</p><p><b>Requirements:</b> ${r[2]}</p>${r[3] ? `<a class="btn" target="_blank" rel="noopener" href="${r[3]}">Visit</a>` : ''}`); },
 skills() { return listPage('Skill Development Hub', 'Build these alongside your studies.', SKILLS, r => `<h3>${r[0]} skills</h3><p>${r[1]}</p>`); },
 contact() { return `<section style="max-width:620px">${head('About Us & Contact', 'Career Compass is a student community project that helps learners in India explore careers, courses and scholarships.')}
  <form id="cf" novalidate><label>Name</label><input id="cn"><div class="err" id="en"></div><label>Email</label><input id="ce" type="email"><div class="err" id="ee"></div>
  <label>Message</label><textarea id="cm" rows="4"></textarea><div class="err" id="em"></div><p><button class="btn">Send</button></p><div id="cs" class="ok"></div></form></section>`; }
};

// Generic list page with optional search
function listPage(title, sub, rows, fmt, filter) {
  return `<section>${head(title, sub)}<input class="search" id="listQ" placeholder="Search…"><div class="grid" id="listOut" style="margin-top:1rem">${rows.map(r => `<div class="card" data-s="${esc(r.join(' ').toLowerCase())}">${fmt(r)}</div>`).join('')}</div><div id="listNone" hidden>${empty}</div></section>`;
}

// ----- Router -----
function route() {
  const h = (location.hash || '#home').slice(1);
  app.innerHTML = (pages[h] || pages.home)();
  document.querySelectorAll('#menu a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + h));
  $('#menu').classList.remove('open'); window.scrollTo(0, 0);
  if (h === 'quiz') startQuiz();
  if (h === 'contact') $('#cf').addEventListener('submit', submitContact);
  const lq = $('#listQ');
  if (lq) lq.oninput = () => { let n = 0; document.querySelectorAll('#listOut .card').forEach(c => { const ok = c.dataset.s.includes(lq.value.toLowerCase()); c.hidden = !ok; n += ok; }); $('#listNone').hidden = n > 0; };
}

// ----- Pathway modal -----
function openPathway(name) {
  const c = ALL.find(x => x.name === name), cat = CATEGORIES[c.cat], d = DETAILS[name];
  const sec = (t, body) => `<h4>${t}</h4>${body}`;
  let html = `<span class="tag">${c.cat}</span><h2>${esc(name)}</h2>`;
  if (d) {
    html += sec('Overview', `<p>${d.overview}</p>`) + sec('What professionals do', `<p>${d.does}</p>`) + sec('Qualifications', `<p>${d.quals}</p>`) +
      sec('Recommended courses', `<p>${d.courses}</p>`) + sec('Entrance exams', `<p>${d.exams}</p>`) + sec('Key skills', `<ul>${li(d.skills)}</ul>`) +
      sec('Step-by-step roadmap', `<ol>${li(d.roadmap)}</ol>`) + sec('Job roles & specialisations', `<p>${d.roles}</p>`) + sec('Further study', `<p>${d.further}</p>`) +
      sec('Opportunities in India', `<p>${d.india}</p>`) + sec('Indicative salary', `<p>${d.salary}</p>`);
  } else {
    html += `<div class="note">Detailed career-specific page for this role is coming soon. Below is general guidance for the <b>${c.cat}</b> category.</div>` +
      sec('Category overview', `<p>${cat.desc}</p>`) + sec('Typical qualifications', `<p>${cat.quals}</p>`) + sec('Entrance exams (may vary)', `<p>${cat.exams}</p>`) +
      sec('Useful skills', `<ul>${li(cat.skills)}</ul>`) + sec('Further study', `<p>${cat.further}</p>`);
  }
  html += `<div class="note">Salary figures vary by location, qualification, experience and employer. Eligibility and exams change, so confirm on official websites.</div>`;
  $('#modalBody').innerHTML = html; $('#modal').hidden = false; document.body.style.overflow = 'hidden'; $('#modal').scrollTop = 0;
}
function closePathway() { $('#modal').hidden = true; document.body.style.overflow = ''; }

// ----- Quiz -----
function startQuiz() {
  let i = 0; const score = {}; const box = $('#quizBox');
  (function show() {
    if (i >= QUIZ.length) {
      const top = Object.entries(score).sort((a, b) => b[1] - a[1]).slice(0, 3);
      box.innerHTML = `<h3>Suggested categories</h3>` + top.map(([n]) => `<div class="card" style="margin:.6rem 0"><h3>${CATEGORIES[n].icon} ${n}</h3><p>${CATEGORIES[n].desc} Your answers matched this area's typical interests.</p><button class="btn ghost" data-cat="${n}">Explore careers</button></div>`).join('') + `<button class="btn" id="retake">Retake quiz</button>`;
      $('#retake').onclick = startQuiz; return;
    }
    const q = QUIZ[i];
    box.innerHTML = `<p>Question ${i + 1} of ${QUIZ.length}</p><h3>${q.q}</h3>` + q.o.map((o, k) => `<button class="opt" data-k="${k}">${o[0]}</button>`).join('');
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => { q.o[b.dataset.k][1].forEach(c => score[c] = (score[c] || 0) + 1); i++; show(); });
  })();
}

// ----- Contact form (sends real messages) -----
async function submitContact(e) {
  e.preventDefault();
  const n = $('#cn').value.trim(), m = $('#ce').value.trim(), t = $('#cm').value.trim();
  const okE = /^\S+@\S+\.\S+$/.test(m);
  $('#en').textContent = n.length < 2 ? 'Please enter your name.' : '';
  $('#ee').textContent = okE ? '' : 'Please enter a valid email.';
  $('#em').textContent = t.length < 10 ? 'Message must be at least 10 characters.' : '';
  if (n.length < 2 || !okE || t.length < 10) { $('#cs').textContent = ''; return; }
  const out = $('#cs');
  if (FORM_ENDPOINT) {                       // Option A: Formspree delivers to your email
    out.textContent = 'Sending…';
    try {
      const r = await fetch(FORM_ENDPOINT, {method: 'POST', headers: {'Content-Type': 'application/json', 'Accept': 'application/json'}, body: JSON.stringify({name: n, email: m, message: t})});
      if (!r.ok) throw new Error();
      out.textContent = 'Thank you! Your message has been sent. We will reply to your email.'; $('#cf').reset();
    } catch (err) { out.innerHTML = '<span class="err">Sorry, the message could not be sent. Please try again later.</span>'; }
  } else if (CONTACT_EMAIL) {                // Option B: opens the visitor's email app
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Career Compass query from ' + n)}&body=${encodeURIComponent(t + '\n\nFrom: ' + n + ' (' + m + ')')}`;
    out.textContent = 'Your email app should open. Press Send there to deliver your message.';
  } else { out.innerHTML = '<span class="err">Contact is not set up yet. The site owner must add an email in data.js.</span>'; }
}

// ----- Global events -----
document.addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.path) return openPathway(t.dataset.path);
  if (t.dataset.cat) { state.cat = t.dataset.cat; state.q = ''; if (location.hash === '#careers') route(); else location.hash = '#careers'; }
  if (t.id === 'clearF') { state = {cat: 'All', q: ''}; route(); }
  if (t.id === 'heroGo') { state = {cat: 'All', q: $('#heroSearch').value}; location.hash = '#careers'; if (location.hash === '#careers') route(); }
});
document.addEventListener('input', e => { if (e.target.id === 'careerQ') { state.q = e.target.value; const p = e.target.selectionStart; route(); const n = $('#careerQ'); n.focus(); n.setSelectionRange(p, p); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePathway(); if (e.key === 'Enter' && e.target.id === 'heroSearch') $('#heroGo').click(); });
$('#closeModal').onclick = closePathway;
$('#modal').onclick = e => { if (e.target.id === 'modal') closePathway(); };
$('#menuBtn').onclick = () => $('#menu').classList.toggle('open');
window.addEventListener('hashchange', route); route();
