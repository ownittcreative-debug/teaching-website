'use strict';
/* StudySphere – one site for teachers & students, online and offline classes.
   Everything is stored in the browser (localStorage), so the app keeps working
   with no internet. See README.md for how to add a real backend for syncing. */

// ---------- site content: edit these to change the home page ----------
const SITE = {
  name: 'StudySphere',
  // "Find your teacher" is hidden on the live site. Open the site with ?preview at the end of the
  // address to see it. Change to true to show it to everyone.
  showFindTeacher: false,
  tagline: 'Learning online, in person and offline.',
  about: 'StudySphere is a learning platform that brings tutors and students together in one place. Join live online classes from home or attend in-person sessions at our centre. Every class, homework task, note and grade lives here, and the app keeps working even when your internet doesn\'t.',
  courses: [
    { icon: '➗', title: 'Mathematics', level: 'Grades 6–12', desc: 'Algebra, geometry and problem-solving, built step by step with regular practice tests.', modes: ['online', 'offline'] },
    { icon: '🔬', title: 'Science', level: 'Grades 6–12', desc: 'Physics, chemistry and biology with clear explanations and real-world examples.', modes: ['online', 'offline'] },
    { icon: '📖', title: 'English', level: 'All levels', desc: 'Grammar, reading, writing and speaking skills for school and everyday confidence.', modes: ['online', 'offline'] },
    { icon: '💻', title: 'Computer & Coding', level: 'Beginners to intermediate', desc: 'Computer basics, then programming with fun hands-on projects.', modes: ['online'] },
    { icon: '🌍', title: 'Social Studies', level: 'Grades 6–10', desc: 'History, geography and civics made simple, with notes and revision maps.', modes: ['offline'] },
    { icon: '📝', title: 'Exam Preparation', level: 'Board & entrance exams', desc: 'Mock tests, past papers and doubt-clearing sessions before exams.', modes: ['online', 'offline'] },
  ],
  reasons: [
    { icon: '🔀', title: 'Online or in person – your choice', text: 'Attend from home or in our classroom. Switch any week.' },
    { icon: '📶', title: 'Works without internet', text: 'Notes, homework and timetables open offline. Install it like an app.' },
    { icon: '👩‍🏫', title: 'Caring, qualified tutors', text: 'Small batches so every student gets personal attention.' },
    { icon: '📊', title: 'Track progress easily', text: 'See grades, homework status and attendance at a glance.' },
    { icon: '🗂️', title: 'Everything in one place', text: 'Announcements, study material and homework – no lost papers.' },
    { icon: '💰', title: 'Affordable fees', text: 'Quality learning at fair prices, with flexible plans.' },
  ],
  // Sample tutors for "Find your teacher" – replace with your real tutors.
  tutors: [
    { name: 'Ananya Sharma', subjects: ['Mathematics', 'Exam Preparation'], exp: 8, modes: ['online', 'offline'], langs: ['English', 'Hindi'], bio: 'Makes algebra and geometry feel easy with step-by-step methods and weekly practice tests.' },
    { name: 'Rahul Verma', subjects: ['Science', 'Exam Preparation'], exp: 6, modes: ['online', 'offline'], langs: ['English', 'Hindi'], bio: 'Physics and chemistry through everyday experiments and clear diagrams.' },
    { name: 'Priya Nair', subjects: ['English'], exp: 10, modes: ['online'], langs: ['English', 'Malayalam'], bio: 'Grammar, writing and spoken English, with a focus on building confidence.' },
    { name: 'Arjun Mehta', subjects: ['Computer & Coding'], exp: 5, modes: ['online'], langs: ['English', 'Hindi', 'Gujarati'], bio: 'Teaches coding with fun projects – from first programs to simple websites and games.' },
    { name: 'Sneha Kapoor', subjects: ['Social Studies'], exp: 7, modes: ['offline'], langs: ['English', 'Hindi', 'Punjabi'], bio: 'Brings history and geography to life with stories, maps and revision notes.' },
    { name: 'Vikram Singh', subjects: ['Mathematics', 'Science'], exp: 12, modes: ['offline'], langs: ['English', 'Hindi'], bio: 'Patient classroom teacher who keeps batches small so every doubt gets answered.' },
  ],
  contact: {
    phone: '+91 95829 70410',
    whatsapp: '+91 95829 70410',
    email: 'studysphere099@gmail.com',
    address: '',                       // ← add your address here later (leave '' to hide it)
    hours: 'Open 24 hours, 7 days a week',
  },
};

// ---------- helpers ----------
const PREVIEW = new URLSearchParams(location.search).has('preview');
const showFind = () => SITE.showFindTeacher || PREVIEW;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const COLORS = ['#1f7a3f', '#0f766e', '#9a6400', '#4d7c0f', '#2563eb', '#be185d', '#7c3aed'];
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const todayISO = () => iso(new Date());
const fmtDate = s => new Date(s + 'T00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const fmtTime = t => { const [h, m] = t.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
const ago = ts => { const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; const h = Math.round(m / 60); if (h < 24) return h + ' h ago'; return Math.round(h / 24) + ' d ago'; };
const initials = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const firstName = n => /\.$/.test(n.split(' ')[0]) ? n : n.split(' ')[0];
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

// ---------- data ----------
const KEY = 'eduhub-v1';
let db = load();
db.requests = db.requests || [];
function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.users) return d; } catch {} return seed(); }
(db.classes || []).forEach(c => { c.color = { '#4f46e5': '#1f7a3f', '#0d9488': '#0f766e', '#c2410c': '#9a6400', '#15803d': '#4d7c0f' }[c.color] || c.color; });
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { toast('Could not save on this device'); } }

function seed() {
  const d = new Date().getDay(), now = Date.now();
  const plus = n => iso(new Date(now + n * 864e5));
  return {
    users: [
      { id: 'u1', name: 'Ms. Rivera', email: 'teacher@demo.com', pass: 'demo', role: 'teacher' },
      { id: 'u2', name: 'Alex Kim', email: 'student@demo.com', pass: 'demo', role: 'student' },
      { id: 'u3', name: 'Priya Shah', email: 'priya@demo.com', pass: 'demo', role: 'student' },
      { id: 'u4', name: 'Sam Lee', email: 'sam@demo.com', pass: 'demo', role: 'student' },
    ],
    classes: [
      { id: 'c1', name: 'Algebra I', subject: 'Mathematics', code: 'ALG101', teacherId: 'u1', color: COLORS[0],
        link: 'https://meet.example.com/algebra', room: 'Room 204', students: ['u2', 'u3', 'u4'],
        schedule: [{ day: d, time: '09:00', mode: 'offline' }, { day: (d + 2) % 7, time: '09:00', mode: 'online' }] },
      { id: 'c2', name: 'World History', subject: 'Social Studies', code: 'HIS202', teacherId: 'u1', color: COLORS[1],
        link: 'https://meet.example.com/history', room: 'Room 110', students: ['u2', 'u3'],
        schedule: [{ day: d, time: '14:00', mode: 'online' }, { day: (d + 3) % 7, time: '11:00', mode: 'offline' }] },
    ],
    assignments: [
      { id: 'a1', classId: 'c1', title: 'Linear equations worksheet', desc: 'Solve problems 1–20 from Chapter 2. Show your working.', due: plus(3), points: 20, at: now - 864e5 },
      { id: 'a2', classId: 'c2', title: 'Essay: Causes of World War I', desc: 'Write 500 words on the main causes. Cite at least two sources.', due: plus(7), points: 50, at: now - 36e5 },
    ],
    submissions: [
      { id: 's1', assignmentId: 'a1', studentId: 'u3', text: 'All 20 answers done. Q14 was tricky – I used substitution.', at: now - 18e5, grade: null },
    ],
    materials: [
      { id: 'm1', classId: 'c1', title: 'Chapter 2 notes – Linear equations', link: '', at: now - 2 * 864e5,
        body: 'A linear equation has the form ax + b = c.\n\nSteps to solve:\n1. Move constants to one side.\n2. Divide by the coefficient of x.\n3. Check your answer by substituting back.' },
    ],
    announcements: [
      { id: 'n1', classId: 'c1', by: 'u1', at: now - 72e5, text: "Welcome to Algebra I! Today's class is in person in Room 204 – bring your notebook." },
      { id: 'n2', classId: 'c2', by: 'u1', at: now - 5e6, text: "Today's history lesson is online. Use the Join button on your dashboard." },
    ],
    attendance: [],
    session: null,
  };
}

const me = () => db.users.find(u => u.id === db.session) || null;
const user = id => db.users.find(u => u.id === id) || { name: 'Unknown' };
const cls = id => db.classes.find(c => c.id === id);
const isTeacher = u => u && u.role === 'teacher';
const myClasses = u => db.classes.filter(c => isTeacher(u) ? c.teacherId === u.id : c.students.includes(u.id));
const mySub = (aId, sId) => db.submissions.find(s => s.assignmentId === aId && s.studentId === sId);
function attendancePct(classIds, sid) {
  const recs = db.attendance.filter(r => classIds.includes(r.classId));
  if (!recs.length) return null;
  return Math.round(100 * recs.filter(r => r.present.includes(sid)).length / recs.length);
}

// ---------- network status ----------
function updateNet() {
  const on = navigator.onLine;
  const p = $('#net');
  p.className = 'pill ' + (on ? 'on' : 'off');
  p.textContent = on ? '● Online' : '● Offline – saved on device';
  document.body.classList.toggle('is-offline', !on);
}
addEventListener('online', () => { updateNet(); toast('Back online'); });
addEventListener('offline', () => { updateNet(); toast('You are offline – everything still works'); });

// ---------- modal form ----------
let modalHandler = null;
function openForm(title, html, onSave, okLabel = 'Save') {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = html;
  $('#modalOk').textContent = okLabel;
  modalHandler = onSave;
  $('#modal').showModal();
  const f = $('#modalBody input, #modalBody textarea, #modalBody select'); if (f) f.focus();
}
$('#modalCancel').onclick = () => $('#modal').close();
$('#modalForm').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  if (!form.checkValidity()) { form.reportValidity(); return; }
  const data = Object.fromEntries(new FormData(form));
  if (modalHandler && modalHandler(data, form) === false) return;
  $('#modal').close(); save(); render();
});

// ---------- routing ----------
addEventListener('hashchange', render);
function render() {
  const u = me();
  renderUserbox(u);
  const [, view, id, tab] = location.hash.split('/');
  if (view === 'find' && showFind()) return renderFind();
  if (view === 'help') return renderHelp();
  if (!u || view === 'home') return renderLogin();
  const c = view === 'class' && cls(id);
  if (c && (isTeacher(u) ? c.teacherId === u.id : c.students.includes(u.id))) return renderClass(u, c, tab || 'stream');
  renderDashboard(u);
}

function renderUserbox(u) {
  renderDrawer(u);
  const onHome = !u || location.hash.split('/')[1] === 'home';
  const landNav = `<nav class="landnav">${[['about', 'About'], ['courses', 'Courses'], ['find', 'Find teacher'], ['why', 'Why us'], ['contact', 'Contact']].filter(([t]) => t !== 'find' || showFind()).map(([t, l]) => `<button class="btn ghost sm" data-act="goto" data-target="${t}">${l}</button>`).join('')}</nav>`;
  if (PREVIEW && !$('#previewTag')) $('#net').insertAdjacentHTML('afterend', '<span id="previewTag" class="pill off" title="You are seeing hidden sections">Preview</span>');
  $('#userbox').innerHTML = !u ? `${landNav}
    <button class="btn accent sm" data-act="goto" data-target="login">Log in</button>` : `
    ${onHome ? landNav + '<a class="btn accent sm" href="#/">📚 <span class="hide-sm">My&nbsp;</span>Dashboard</a>' : '<a class="btn sm" href="#/home" aria-label="Home">🏠<span class="hide-sm">&nbsp;Home</span></a>'}
    <span class="uname small"><b>${esc(u.name)}</b> <span class="muted">· ${roleName(u.role)}</span></span>
    <span class="avatar" aria-hidden="true">${esc(initials(u.name))}</span>
    <button class="btn sm ghost ${onHome ? 'hide-sm' : ''}" data-act="logout">Sign out</button>`;
}

// ---------- course enrolment ----------
function courseStatus(u, title) {
  if (!u || isTeacher(u)) return null;
  if (myClasses(u).some(c => c.subject === title || c.name === title)) return 'enrolled';
  if (db.requests.some(r => r.studentId === u.id && r.course === title)) return 'requested';
  return 'open';
}
function courseAction(u, title) {
  const st = courseStatus(u, title);
  if (u && isTeacher(u)) return '';
  if (st === 'enrolled') return '<span class="badge done">✓ Enrolled</span>';
  if (st === 'requested') return '<span class="badge offline">Requested</span>';
  return `<button class="btn sm ${u ? 'primary' : ''}" data-act="enroll" data-course="${esc(title)}">Enroll</button>`;
}
function requestCourse(u, title) {
  db.requests.push({ id: uid(), studentId: u.id, course: title, at: Date.now() });
  save();
  const msg = `Hi ${SITE.name}, I'm ${u.name} (${u.email}). I'd like to enroll in the ${title} course.`;
  const C = SITE.contact;
  if (navigator.onLine) window.open(C.whatsapp ? `https://wa.me/${C.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}` : `mailto:${C.email}?subject=${encodeURIComponent('Enrollment: ' + title)}&body=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  toast(`Request sent for ${title} – we'll contact you soon`);
}

// ---------- side menu (☰) ----------
function renderDrawer(u) {
  const view = location.hash.split('/')[1] || '';
  const onLanding = !u ? view !== 'help' && view !== 'find' : view === 'home';
  const items = [
    ['home', '🏠', 'Home', onLanding],
    ...(u ? [['dashboard', '📚', 'My dashboard', !['home', 'help', 'find'].includes(view)]] : []),
    ['courses', '🎓', 'Find courses', false],
    ['about', 'ℹ️', 'About us', false],
    ['help', '🛟', 'Help center', view === 'help'],
  ];
  const C = SITE.contact;
  $('#drawer').innerHTML = `
    <div class="drawer-head">
      <span class="brand"><img src="icon.svg" alt="" width="28" height="28"> <span>Study<b>Sphere</b></span></span>
      <button class="drawer-close" data-act="menu-close" aria-label="Close menu">✕</button>
    </div>
    ${u ? `<div class="drawer-user"><span class="avatar">${esc(initials(u.name))}</span><div><b>${esc(u.name)}</b><div class="muted small">${roleName(u.role)}</div></div></div>` : ''}
    <ul class="drawer-list">${items.map(([k, ic, label, active]) => `
      <li><button class="drawer-item ${active ? 'active' : ''}" data-act="nav" data-to="${k}" ${active ? 'aria-current="page"' : ''}><span class="di-icon" aria-hidden="true">${ic}</span>${label}</button></li>`).join('')}
    </ul>
    <div class="drawer-foot">
      ${u ? '<button class="btn wide" data-act="logout">Sign out</button>' : '<button class="btn accent wide" data-act="nav" data-to="login">Log in</button>'}
      <p class="muted small" style="margin:14px 0 4px">Need help? ${esc(C.hours)}.</p>
      ${C.whatsapp ? `<a class="small needs-net" href="https://wa.me/${esc(C.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">💬 WhatsApp ${esc(C.whatsapp)}</a><br>` : ''}
      <a class="small" href="mailto:${esc(C.email)}">✉️ ${esc(C.email)}</a>
    </div>`;
}
function openMenu() {
  const d = $('#drawer'); d.removeAttribute('inert'); d.classList.add('open'); $('#drawerBackdrop').classList.add('open');
  $('#menuBtn').setAttribute('aria-expanded', 'true'); document.body.classList.add('menu-open');
  const f = d.querySelector('.drawer-item'); if (f) f.focus();
}
function closeMenu(returnFocus = true) {
  const d = $('#drawer'); if (!d.classList.contains('open')) return;
  d.classList.remove('open'); d.setAttribute('inert', ''); $('#drawerBackdrop').classList.remove('open');
  $('#menuBtn').setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open');
  if (returnFocus) $('#menuBtn').focus();
}
$('#menuBtn').addEventListener('click', openMenu);
$('#drawerBackdrop').addEventListener('click', () => closeMenu());
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
// show the home page (landing), then optionally scroll to one of its sections
function showHome(section) {
  const u = me(), view = location.hash.split('/')[1] || '';
  const onLanding = !!$('#courses') && (u ? view === 'home' : true);
  if (!onLanding) { history.pushState(null, '', location.pathname + location.search + (u ? '#/home' : '')); render(); }
  if (section) goTo(section); else scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
}
function navTo(to) {
  closeMenu(false);
  if (to === 'home') showHome();
  else if (to === 'courses' || to === 'about' || to === 'login') showHome(to);
  else if (to === 'help') { location.hash = '#/help'; scrollTo(0, 0); }
  else if (to === 'dashboard') { location.hash = '#/'; scrollTo(0, 0); }
}

// ---------- help center ----------
const HELP = [
  ['Getting started', [
    ['What is StudySphere?', 'StudySphere is one website for tutors and students. You can join live online classes, attend in-person classes at our centre, get homework and notes, and see your grades and attendance – all in one place.'],
    ['How do I create an account?', 'On the home page, choose “Login as Student” or “Login as Tutor”, then tap “Create a student account” (or tutor account). Enter your name, email and a password.'],
    ['How do I install StudySphere like an app?', 'Android (Chrome): tap ⋮ → “Add to Home screen” or “Install app”. iPhone (Safari): tap the Share button → “Add to Home Screen”. StudySphere then opens from its own icon.'],
  ]],
  ['For students', [
    ['How do I join my class?', 'Ask your tutor for the class code. On your dashboard, tap “+ Join with code”, type the code and tap Join.'],
    ['How do I enroll in another course?', 'Open “Find courses” from the ☰ menu (or “Explore all courses” on your dashboard) and tap Enroll. We get your request on WhatsApp and will contact you to set it up.'],
    ['How do I join an online class?', 'On your dashboard, look at “Today’s timetable”. Online classes have a green Join button – tap it at class time. You need internet for live classes.'],
    ['Where do I find and hand in homework?', 'Open your class and go to the “Homework” tab. Tap a task to read it, type your answer (or paste a link to your work) and tap “Hand in”.'],
    ['Where can I see my grades and attendance?', 'Grades appear on each homework task after your tutor marks it. Your attendance % is on your dashboard and in each class’s “Attendance” tab.'],
  ]],
  ['For tutors', [
    ['How do I create a class?', 'On your dashboard, tap “+ New class”. Add the name, classroom, online meeting link and weekly timetable. Share the class code with your students.'],
    ['How do I post homework or notes?', 'Open the class, then use the “Homework” tab (“+ Assignment”) or the “Notes & materials” tab (“+ Add notes”).'],
    ['How do I take attendance?', 'Open the class and go to the “Attendance” tab. Choose the date and whether it was online or in person, tick who was present and tap “Save attendance”.'],
  ]],
  ['Offline & account', [
    ['Does StudySphere work without internet?', 'Yes. Once you have opened it with internet, you can open StudySphere offline to read notes, see your timetable and homework, and write answers. Live online classes and WhatsApp/email links need internet.'],
    ['I forgot my password. What do I do?', 'Contact us on WhatsApp or email with the email address you signed up with, and we will help you get back into your account.'],
  ]],
];
let helpQ = '';
function helpListHtml() {
  const q = helpQ.trim().toLowerCase();
  const groups = HELP.map(([cat, qs]) => [cat, qs.filter(([h, a]) => !q || (h + ' ' + a).toLowerCase().includes(q))]).filter(([, qs]) => qs.length);
  if (!groups.length) return `<div class="card empty" style="text-align:center">No answers found for “${esc(helpQ)}”. Contact us below – we're happy to help.</div>`;
  return groups.map(([cat, qs]) => `
    <h2 class="help-cat">${esc(cat)}</h2>
    <div class="card faq">${qs.map(([h, a]) => `<details class="item" ${q ? 'open' : ''}><summary><b class="grow">${esc(h)}</b><span class="faq-plus" aria-hidden="true">+</span></summary><div class="inner"><p class="post" style="margin:0">${esc(a)}</p></div></details>`).join('')}</div>`).join('');
}
function renderHelp() {
  const C = SITE.contact;
  $('#app').innerHTML = `
    <div class="help-hero" data-reveal="up">
      <span class="eyebrow">Help center</span>
      <h1 class="big" style="margin-top:6px">How can we help?</h1>
      <label for="help-q" class="sr-only">Search help</label>
      <input id="help-q" type="search" placeholder="🔎 Search, e.g. homework or install" value="${esc(helpQ)}">
    </div>
    <div id="helpList">${helpListHtml()}</div>
    <h2 class="help-cat">Still need help?</h2>
    <div class="grid cols-3">
      ${C.whatsapp ? `<a class="card help-contact needs-net" href="https://wa.me/${esc(C.whatsapp.replace(/\D/g, ''))}?text=${encodeURIComponent('Hi ' + SITE.name + ', I need help with ')}" target="_blank" rel="noopener"><span class="ci">💬</span><b>Chat on WhatsApp</b><span class="muted small">${esc(C.whatsapp)}</span></a>` : ''}
      <a class="card help-contact" href="tel:${esc(C.phone.replace(/[^\d+]/g, ''))}"><span class="ci">📞</span><b>Call us</b><span class="muted small">${esc(C.phone)}</span></a>
      <a class="card help-contact" href="mailto:${esc(C.email)}?subject=${encodeURIComponent('Help request')}"><span class="ci">✉️</span><b>Email us</b><span class="muted small">${esc(C.email)}</span></a>
    </div>
    <p class="muted small center" style="margin-top:14px">🕘 ${esc(C.hours)}</p>`;
  setupMotion();
}
document.addEventListener('input', e => {
  if (e.target.id === 'help-q') { helpQ = e.target.value; $('#helpList').innerHTML = helpListHtml(); }
});

// ---------- home page (landing + login) ----------
let authMode = 'signin', loginRole = 'student';
const roleName = r => r === 'teacher' ? 'Tutor' : 'Student';
const TUTOR_COLORS = ['#1f7a3f', '#9a6400', '#0f766e', '#4d7c0f', '#166534', '#a16207', '#065f46'];

function loginCardHtml() {
  const cur = me();
  if (cur) return `
      <div class="welcome-back">
        <span class="avatar big-avatar" aria-hidden="true">${esc(initials(cur.name))}</span>
        <h2 style="margin:12px 0 4px">Welcome back, ${esc(firstName(cur.name))}!</h2>
        <p class="muted small" style="margin:0">You're logged in as a ${roleName(cur.role).toLowerCase()}.</p>
      </div>
      <a class="btn primary wide" style="margin-top:18px" href="#/">📚 Go to my dashboard</a>
      ${isTeacher(cur) ? '' : '<button class="btn wide" style="margin-top:10px" data-act="goto" data-target="courses">Browse all courses</button>'}
      <button class="btn ghost wide" style="margin-top:10px" data-act="logout">Sign out</button>`;
  const R = roleName(loginRole), r = R.toLowerCase();
  return `
      <div class="seg role-toggle" role="tablist" aria-label="Log in as">
        <button role="tab" aria-selected="${loginRole === 'teacher'}" class="${loginRole === 'teacher' ? 'active' : ''}" data-act="login-role" data-role="teacher">👩‍🏫 Login as Tutor</button>
        <button role="tab" aria-selected="${loginRole === 'student'}" class="${loginRole === 'student' ? 'active' : ''}" data-act="login-role" data-role="student">🎒 Login as Student</button>
      </div>
      <h2 style="margin-top:14px">${authMode === 'signin' ? `${R} login` : `Create a ${r} account`}</h2>
      <p class="muted small" style="margin:0">${loginRole === 'teacher' ? 'Manage your classes, homework, notes and attendance.' : 'See your timetable, join classes and hand in homework.'}</p>
      <form id="authForm">
        ${authMode === 'signup' ? '<label for="f-name">Full name</label><input id="f-name" name="name" required autocomplete="name">' : ''}
        <label for="f-email">Email</label><input id="f-email" name="email" type="email" required autocomplete="username">
        <label for="f-pass">Password</label><input id="f-pass" name="pass" type="password" required autocomplete="${authMode === 'signin' ? 'current-password' : 'new-password'}">
        <button class="btn primary wide" style="margin-top:16px">${authMode === 'signin' ? `Log in as ${R}` : `Create ${r} account`}</button>
      </form>
      <p class="small center" style="margin:12px 0 0">${authMode === 'signin'
        ? `New here? <button class="link" data-act="auth-mode" data-mode="signup">Create a ${r} account</button>`
        : `Already have an account? <button class="link" data-act="auth-mode" data-mode="signin">Log in</button>`}</p>
      <div class="divider"><span>or</span></div>
      <button class="btn wide" data-act="demo">Try the ${r} demo</button>`;
}
function refreshLoginCard() {
  const keep = ['#f-name', '#f-email', '#f-pass'].map(sel => [sel, $(sel) ? $(sel).value : '']);
  $('#login').innerHTML = loginCardHtml();
  keep.forEach(([sel, v]) => { if (v && $(sel)) $(sel).value = v; });
  bindAuthForm();
}
function bindAuthForm() {
  if (!$('#authForm')) return;
  $('#authForm').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const email = d.email.trim().toLowerCase();
    if (authMode === 'signin') {
      const u = db.users.find(x => x.email === email && x.pass === d.pass);
      if (!u) return toast('Wrong email or password');
      if (u.role !== loginRole) return toast(`That is a ${roleName(u.role).toLowerCase()} account – switch to “Login as ${roleName(u.role)}”`);
      return login(u);
    }
    if (db.users.some(x => x.email === email)) return toast('That email already has an account');
    const u = { id: uid(), name: d.name.trim(), email, pass: d.pass, role: loginRole };
    db.users.push(u); login(u);
  };
}

// ----- Find your teacher -----
const tf = { q: '', subject: 'All', mode: 'any' };
function contactTutorLink(t) {
  const msg = `Hi ${SITE.name}, I'd like to take classes with ${t.name} (${t.subjects.join(', ')}).`;
  const C = SITE.contact;
  if (C.whatsapp) return `https://wa.me/${C.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
  return `mailto:${C.email}?subject=${encodeURIComponent('Tutor request: ' + t.name)}&body=${encodeURIComponent(msg)}`;
}
function tutorCards() {
  const q = tf.q.trim().toLowerCase();
  const list = SITE.tutors.filter(t =>
    (tf.subject === 'All' || t.subjects.includes(tf.subject)) &&
    (tf.mode === 'any' || t.modes.includes(tf.mode)) &&
    (!q || [t.name, t.bio, ...t.subjects, ...t.langs].join(' ').toLowerCase().includes(q)));
  if (!list.length) return `<div class="card empty" style="grid-column:1/-1;text-align:center">No tutor matches that search yet. <button class="link" data-act="t-reset">Show all tutors</button> or <button class="link" data-act="goto" data-target="contact">ask us</button> and we'll find one for you.</div>`;
  return list.map((t, i) => `
    <article class="card tutor tilt" data-reveal="zoom" style="--d:${(i % 6) * 80}ms">
      <div class="tutor-top">
        <span class="tavatar" style="background:${TUTOR_COLORS[SITE.tutors.indexOf(t) % TUTOR_COLORS.length]}" aria-hidden="true">${esc(initials(t.name))}</span>
        <div><h3>${esc(t.name)}</h3><div class="muted small">${t.exp} years of teaching</div></div>
      </div>
      <div class="tags">${t.subjects.map(s => `<span class="tag">${esc(s)}</span>`).join('')}</div>
      <p class="small" style="flex:1">${esc(t.bio)}</p>
      <div class="muted small">🗣 ${t.langs.map(esc).join(', ')}</div>
      <div class="course-foot">
        <span>${t.modes.map(m => `<span class="badge ${m}">${m === 'online' ? 'Online' : 'In person'}</span>`).join(' ')}</span>
        <a class="btn sm primary needs-net" href="${esc(contactTutorLink(t))}" target="_blank" rel="noopener">Request tutor</a>
      </div>
    </article>`).join('');
}
function refreshTutors() { const g = $('#tutorGrid'); if (g) { g.innerHTML = tutorCards(); setupMotion(); } }
function tutorDirectoryHtml() {
  const subjects = ['All', ...new Set(SITE.tutors.flatMap(t => t.subjects))];
  return `
    <div class="card tfilters" data-reveal="up">
      <div class="row">
        <div style="flex:3 1 220px"><label for="t-q" class="sr-only">Search tutors</label>
          <input id="t-q" type="search" placeholder="🔎 Search by name, subject or language" value="${esc(tf.q)}"></div>
        <div style="flex:1 1 150px"><label for="t-mode" class="sr-only">Class type</label>
          <select id="t-mode">
            <option value="any" ${tf.mode === 'any' ? 'selected' : ''}>Online or in person</option>
            <option value="online" ${tf.mode === 'online' ? 'selected' : ''}>Online only</option>
            <option value="offline" ${tf.mode === 'offline' ? 'selected' : ''}>In person only</option>
          </select></div>
      </div>
      <div class="chips" role="group" aria-label="Subject">${subjects.map(s => `<button class="chip ${tf.subject === s ? 'active' : ''}" data-act="t-subject" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    </div>
    <div id="tutorGrid" class="grid cols-3" style="margin-top:16px">${tutorCards()}</div>`;
}
function renderFind() {
  $('#app').innerHTML = `
    <p><a href="#/">← Back</a></p>
    <h1 class="sec-title" data-reveal="blur">Find your teacher</h1>
    <p class="muted sec-sub">Search by subject, language or class type, then tap “Request tutor” to message us.</p>
    ${tutorDirectoryHtml()}`;
  setupMotion();
}

function renderLogin() {
  const C = SITE.contact;
  const words = `What is ${SITE.name}?`.split(' ');
  const ticker = [...SITE.courses.map(c => c.title), 'Learn online', 'Learn in person', 'Learn anywhere'];
  const tickRow = cls => `<div class="ticker-row ${cls}">${[0, 1, 2, 3].map(() => ticker.map(t => `<span>${esc(t)}</span><span class="dot">✦</span>`).join('')).join('')}</div>`;
  $('#app').innerHTML = `
  <div class="landing">
  <div class="scroll-progress" aria-hidden="true"></div>
  <section class="land-hero" id="about">
    <div class="blob b1" data-speed="0.25" aria-hidden="true"></div>
    <div class="blob b2" data-speed="-0.15" aria-hidden="true"></div>
    <div class="blob b3" data-speed="0.4" aria-hidden="true"></div>
    <div>
      <span class="eyebrow" data-reveal="up">Online · In person · Works offline</span>
      <h1 class="big words" aria-label="${esc(words.join(' '))}">${words.map((w, i) => `<span class="w" style="--i:${i}" aria-hidden="true">${esc(w)}</span>`).join(' ')}</h1>
      <p class="lead" data-reveal="blur" style="--d:250ms">${esc(SITE.about)}</p>
      <ul class="hero-points">
        <li data-reveal="left" style="--d:350ms"><span class="badge online">Online</span> Live video classes with one-tap Join links</li>
        <li data-reveal="left" style="--d:450ms"><span class="badge offline">In person</span> Classroom sessions with timetable and attendance</li>
        <li data-reveal="left" style="--d:550ms"><span class="badge done">Offline</span> Notes and homework open even without internet</li>
      </ul>
      <div class="row" style="justify-content:flex-start;margin-top:20px;--d:650ms" data-reveal="up">
        ${showFind() ? '<button class="btn primary" style="flex:0 0 auto" data-act="goto" data-target="find">🔎 Find your teacher</button>' : ''}
        <button class="btn ${showFind() ? '' : 'primary'}" style="flex:0 0 auto" data-act="goto" data-target="courses">Explore courses</button>
      </div>
    </div>
    <div class="card login-card" id="login" data-reveal="right" style="--d:200ms">${loginCardHtml()}</div>
  </section>

  <section class="stats-strip" aria-label="StudySphere at a glance">
    ${[[SITE.courses.length, '+', 'Courses'], ...(showFind() ? [[SITE.tutors.length, '+', 'Tutors']] : []), [24, '/7', 'Support'], [2, '', 'Ways to learn']].map(([n, suf, l], i) => `
      <div class="stat-pop" data-reveal="zoom" style="--d:${i * 120}ms"><div class="num"><span class="count" data-to="${n}">0</span>${suf}</div><div class="muted small">${l}</div></div>`).join('')}
  </section>

  <div class="ticker" aria-hidden="true">${tickRow('t1')}${tickRow('t2')}</div>

  <section class="land-section" id="courses">
    <h2 class="sec-title" data-reveal="blur">Courses we offer</h2>
    <p class="muted sec-sub" data-reveal="up">Pick a course and learn the way that suits you: online, in our classroom, or both.</p>
    <div class="grid cols-3">${SITE.courses.map((c, i) => `
      <article class="card course tilt" data-reveal="flip" style="--d:${(i % 3) * 110}ms">
        <div class="course-icon" aria-hidden="true">${c.icon}</div>
        <h3>${esc(c.title)}</h3>
        <p class="muted small" style="margin:0 0 8px">${esc(c.level)}</p>
        <p class="small">${esc(c.desc)}</p>
        <div class="course-foot">
          <span>${c.modes.map(m => `<span class="badge ${m}">${m === 'online' ? 'Online' : 'In person'}</span>`).join(' ')}</span>
          ${courseAction(me(), c.title)}
        </div>
      </article>`).join('')}</div>
  </section>

  ${showFind() ? `<section class="land-section" id="find">
    <h2 class="sec-title" data-reveal="blur">Find your teacher</h2>
    <p class="muted sec-sub" data-reveal="up">Search by subject, language or class type, then tap “Request tutor” to message us.</p>
    ${tutorDirectoryHtml()}
  </section>` : ''}

  <section class="land-section" id="why">
    <h2 class="sec-title" data-reveal="blur">Why choose ${esc(SITE.name)}?</h2>
    <p class="muted sec-sub" data-reveal="up">Everything tutors and students need, in one simple place.</p>
    <div class="grid cols-3">${SITE.reasons.map((x, i) => `
      <div class="card reason" data-reveal="${i % 2 ? 'right' : 'left'}" style="--d:${(i % 3) * 100}ms"><div class="reason-icon" aria-hidden="true">${x.icon}</div><div><h3>${esc(x.title)}</h3><p class="muted small" style="margin:0">${esc(x.text)}</p></div></div>`).join('')}</div>
  </section>

  <section class="land-section" id="contact">
    <h2 class="sec-title" data-reveal="blur">Contact us</h2>
    <p class="muted sec-sub" data-reveal="up">Questions about courses, timings or fees? We're happy to help.</p>
    <div class="contact-grid">
      <div class="card" data-reveal="left">
        <ul class="list contact-list">
          <li><span class="ci">📞</span><div class="grow"><b>Phone</b><br><a href="tel:${esc(C.phone.replace(/[^\d+]/g, ''))}">${esc(C.phone)}</a></div></li>
          ${C.whatsapp ? `<li><span class="ci">💬</span><div class="grow"><b>WhatsApp</b><br><a class="needs-net" href="https://wa.me/${esc(C.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(C.whatsapp)}</a></div></li>` : ''}
          <li><span class="ci">✉️</span><div class="grow"><b>Email</b><br><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></div></li>
          ${C.address ? `<li><span class="ci">📍</span><div class="grow"><b>Address</b><br>${esc(C.address)}</div></li>` : ''}
          <li><span class="ci">🕘</span><div class="grow"><b>Hours</b><br>${esc(C.hours)}</div></li>
        </ul>
      </div>
      <form class="card" id="contactForm" data-reveal="right" style="--d:120ms">
        <h3>Send us a message</h3>
        <label for="ct-name">Your name</label><input id="ct-name" name="name" required>
        <label for="ct-email">Your email or phone</label><input id="ct-email" name="from" required>
        <label for="ct-msg">Message</label><textarea id="ct-msg" name="msg" required placeholder="e.g. I'd like to know about the Maths course timings."></textarea>
        <button class="btn primary wide" style="margin-top:14px">Send message</button>
        <p class="muted small" style="margin:8px 0 0">This opens your email app with the message filled in.</p>
      </form>
    </div>
  </section>

  <footer class="land-foot" data-reveal="up">
    <div><b>${esc(SITE.name)}</b> · ${esc(SITE.tagline)}</div>
    <div class="muted small">© ${new Date().getFullYear()} ${esc(SITE.name)}. All rights reserved.</div>
  </footer>
  </div>`;

  bindAuthForm();
  $('#contactForm').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    location.href = `mailto:${C.email}?subject=${encodeURIComponent('Enquiry from ' + d.name)}&body=${encodeURIComponent(d.msg + '\n\n— ' + d.name + ' (' + d.from + ')')}`;
  };
  setupMotion();
}
function login(u) { db.session = u.id; save(); location.hash = '#/'; render(); scrollTo(0, 0); toast('Welcome, ' + firstName(u.name) + '!'); }
function goTo(id) { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' }); }

// ----- scroll motion: reveals, counters, parallax, ticker, progress bar, tilt -----
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let revealObserver = null;
function setupMotion() {
  document.documentElement.classList.add('anim');
  const els = [...document.querySelectorAll('[data-reveal]:not(.in)')];
  if (reduceMotion() || !('IntersectionObserver' in window)) { els.forEach(revealNow); return; }
  if (!revealObserver) revealObserver = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { revealNow(en.target); revealObserver.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach(el => revealObserver.observe(el));
  measureTicker(); onScrollFx();
}
function revealNow(el) {
  el.classList.add('in');
  el.querySelectorAll('.count').forEach(countUp);
}
function countUp(el) {
  const to = +el.dataset.to;
  if (reduceMotion()) { el.textContent = to; return; }
  const t0 = performance.now(), dur = 1400;
  const step = now => { const p = Math.min(1, (now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let tickW = 0;
function measureTicker() { const r = $('.ticker-row'); tickW = r ? r.scrollWidth / 4 : 0; }
let fxQueued = false;
function onScrollFx() {
  if (fxQueued) return; fxQueued = true;
  requestAnimationFrame(() => {
    fxQueued = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    const bar = $('.scroll-progress'); if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (reduceMotion()) return;
    document.querySelectorAll('.blob').forEach(b => { b.style.transform = `translate3d(0, ${y * +b.dataset.speed}px, 0) rotate(${y * 0.05}deg)`; });
    if (tickW) {
      const off = (y * 0.45) % tickW;
      const t1 = $('.ticker .t1'), t2 = $('.ticker .t2');
      if (t1) t1.style.transform = `translate3d(${-off}px,0,0)`;
      if (t2) t2.style.transform = `translate3d(${off - tickW}px,0,0)`;
    }
  });
}
addEventListener('scroll', onScrollFx, { passive: true });
addEventListener('resize', () => { measureTicker(); onScrollFx(); });
// gentle 3D tilt on cards (mouse only)
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || reduceMotion()) return;
  const card = e.target.closest('.tilt.in'); if (!card) return;
  const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  card.style.transitionDelay = '0ms';
  card.style.transform = `perspective(700px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-4px)`;
});
document.addEventListener('pointerout', e => {
  const card = e.target.closest('.tilt'); if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
});
document.addEventListener('input', e => {
  if (e.target.id === 't-q') { tf.q = e.target.value; refreshTutors(); }
});
document.addEventListener('change', e => {
  if (e.target.id === 't-mode') { tf.mode = e.target.value; refreshTutors(); }
});

// ---------- dashboard ----------
function sessionRow(c, s) {
  const online = s.mode === 'online';
  return `<li>
    <div style="min-width:70px"><b>${fmtTime(s.time)}</b></div>
    <div class="grow"><a href="#/class/${c.id}"><b>${esc(c.name)}</b></a><br>
      <span class="badge ${s.mode}">${online ? 'Online' : 'In person'}</span>
      <span class="muted small">${online ? 'Video lesson' : '📍 ' + esc(c.room || 'Room TBA')}</span></div>
    ${online && safeUrl(c.link) ? `<a class="btn sm primary needs-net" href="${esc(c.link)}" target="_blank" rel="noopener">Join</a>` : ''}
  </li>`;
}

function renderDashboard(u) {
  const classes = myClasses(u), ids = classes.map(c => c.id);
  const today = new Date().getDay();
  const sessions = classes.flatMap(c => c.schedule.filter(s => s.day === today).map(s => ({ c, s }))).sort((a, b) => a.s.time.localeCompare(b.s.time));
  const work = db.assignments.filter(a => ids.includes(a.classId)).sort((a, b) => a.due.localeCompare(b.due));
  let stats;
  if (isTeacher(u)) {
    const students = new Set(classes.flatMap(c => c.students)).size;
    const toGrade = db.submissions.filter(s => s.grade == null && work.some(a => a.id === s.assignmentId)).length;
    stats = [['Classes', classes.length], ['Students', students], ['To grade', toGrade], ["Today's sessions", sessions.length]];
  } else {
    const pending = work.filter(a => !mySub(a.id, u.id)).length;
    const pct = attendancePct(ids, u.id);
    stats = [['Classes', classes.length], ['Homework due', pending], ['Attendance', pct == null ? '—' : pct + '%'], ["Today's sessions", sessions.length]];
  }
  const upcoming = work.filter(a => a.due >= todayISO()).slice(0, 6);

  $('#app').innerHTML = `
    <h1>Hello, ${esc(firstName(u.name))} 👋</h1>
    <p class="muted">${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
    <div class="grid stats">${stats.map(([l, n]) => `<div class="card stat"><div class="num">${n}</div><div class="muted small">${l}</div></div>`).join('')}</div>

    <div class="dash" style="margin-top:16px">
      <div class="card"><h2>Today's timetable</h2>
        ${sessions.length ? `<ul class="list">${sessions.map(x => sessionRow(x.c, x.s)).join('')}</ul>` : '<p class="empty">No classes today. Enjoy!</p>'}
      </div>
      <div class="card"><h2>${isTeacher(u) ? 'Upcoming deadlines' : 'Your homework'}</h2>
        ${upcoming.length ? `<ul class="list">${upcoming.map(a => {
          const c = cls(a.classId);
          let tag = '';
          if (isTeacher(u)) { const n = db.submissions.filter(s => s.assignmentId === a.id).length; tag = `<span class="muted small">${n}/${c.students.length} handed in</span>`; }
          else tag = mySub(a.id, u.id) ? '<span class="badge done">Done</span>' : '<span class="badge offline">To do</span>';
          return `<li><div class="grow"><a href="#/class/${c.id}/work"><b>${esc(a.title)}</b></a><br><span class="muted small">${esc(c.name)} · due ${fmtDate(a.due)}</span></div>${tag}</li>`;
        }).join('')}</ul>` : '<p class="empty">Nothing due. 🎉</p>'}
      </div>
    </div>

    <div class="section-head"><h2>My classes</h2>
      ${isTeacher(u) ? '<button class="btn primary" data-act="new-class">+ New class</button>' : '<span class="row" style="flex:0 0 auto;gap:8px">' + (showFind() ? '<a class="btn" href="#/find">🔎 Find a teacher</a>' : '') + '<button class="btn primary" data-act="join-class">+ Join with code</button></span>'}
    </div>
    ${classes.length ? `<div class="grid cols-3">${classes.map(c => `
      <a class="card class-card" href="#/class/${c.id}">
        <div class="banner" style="background:${esc(c.color)}"><h3>${esc(c.name)}</h3><p>${[c.subject, user(c.teacherId).name].filter(Boolean).map(esc).join(' · ')}</p></div>
        <div class="body">${c.schedule.map(s => `<div>${DAYS[s.day].slice(0, 3)} ${fmtTime(s.time)} <span class="badge ${s.mode}">${s.mode === 'online' ? 'Online' : 'In person'}</span></div>`).join('') || 'No timetable yet'}</div>
      </a>`).join('')}</div>`
      : `<div class="card empty">${isTeacher(u) ? 'Create your first class to get started.' : 'Ask your teacher for a class code, then tap “Join with code”.'}</div>`}
    ${isTeacher(u) ? requestsHtml() : allCoursesHtml(u)}
  `;
}
function allCoursesHtml(u) {
  return `
    <div class="section-head"><h2>Explore all courses</h2><a class="btn sm ghost" href="#/home">See the home page →</a></div>
    <p class="muted small" style="margin-top:-6px">Already learning one subject? Add another. Tap Enroll and we'll get in touch.</p>
    <div class="grid cols-3">${SITE.courses.map(c => `
      <div class="card mini-course">
        <div class="course-icon" aria-hidden="true">${c.icon}</div>
        <div class="grow"><b>${esc(c.title)}</b><div class="muted small">${esc(c.level)}</div>
          <div style="margin-top:6px">${c.modes.map(m => `<span class="badge ${m}">${m === 'online' ? 'Online' : 'In person'}</span>`).join(' ')}</div></div>
        <div class="mc-action">${courseAction(u, c.title)}</div>
      </div>`).join('')}</div>`;
}
function requestsHtml() {
  const reqs = [...db.requests].sort((a, b) => b.at - a.at);
  if (!reqs.length) return '';
  return `
    <div class="section-head"><h2>Course requests</h2></div>
    <div class="card"><ul class="list">${reqs.map(r => `<li>
      <span class="avatar">${esc(initials(user(r.studentId).name))}</span>
      <div class="grow"><b>${esc(user(r.studentId).name)}</b> wants to join <b>${esc(r.course)}</b><br><span class="muted small">${ago(r.at)} · ${esc(user(r.studentId).email || '')}</span></div>
      <button class="btn sm" data-act="req-done" data-id="${r.id}">Mark as done</button></li>`).join('')}</ul></div>`;
}

// ---------- class page ----------
function renderClass(u, c, tab) {
  const T = isTeacher(u);
  const tabs = [['stream', 'Stream'], ['work', 'Homework'], ['materials', 'Notes & materials'], ['attendance', 'Attendance'], ['people', 'People']];
  let body = '';
  if (tab === 'work') body = workTab(u, c);
  else if (tab === 'materials') body = materialsTab(u, c);
  else if (tab === 'attendance') body = T ? attendanceTeacher(c) : attendanceStudent(u, c);
  else if (tab === 'people') body = peopleTab(u, c);
  else body = streamTab(u, c);

  $('#app').innerHTML = `
    <p><a href="#/">← Dashboard</a></p>
    <div class="hero" style="background:${esc(c.color)}">
      <div class="row" style="align-items:flex-start">
        <div style="flex:3 1 260px"><h1>${esc(c.name)}</h1><div>${[c.subject, user(c.teacherId).name].filter(Boolean).map(esc).join(' · ')}</div></div>
        ${T ? `<div style="flex:0 0 auto" class="row"><button class="btn sm" data-act="edit-class">Edit class</button></div>` : ''}
      </div>
      <div class="meta">
        ${T ? `<span>Class code: <code>${esc(c.code)}</code></span>` : ''}
        <span>📍 ${esc(c.room || 'No room set')}</span>
        ${safeUrl(c.link) ? `<a class="needs-net" style="color:#fff" href="${esc(c.link)}" target="_blank" rel="noopener">🎥 Online class link</a>` : ''}
        <span>🗓 ${c.schedule.map(s => `${DAYS[s.day].slice(0, 3)} ${fmtTime(s.time)} (${s.mode === 'online' ? 'online' : 'in person'})`).join(', ') || 'No timetable'}</span>
      </div>
    </div>
    <nav class="tabs">${tabs.map(([k, l]) => `<a href="#/class/${c.id}/${k}" class="${k === tab ? 'active' : ''}">${l}</a>`).join('')}</nav>
    ${body}`;
}

function streamTab(u, c) {
  const posts = db.announcements.filter(a => a.classId === c.id).sort((a, b) => b.at - a.at);
  return `
    ${isTeacher(u) ? `<form class="card" id="postForm" style="margin-bottom:16px">
      <label for="p-text" style="margin-top:0">Post an announcement</label>
      <textarea id="p-text" name="text" required placeholder="e.g. Tomorrow's class moves online – use the Join link."></textarea>
      <div style="text-align:right;margin-top:8px"><button class="btn primary">Post</button></div></form>` : ''}
    <div class="card">${posts.length ? `<ul class="list">${posts.map(p => `<li style="align-items:flex-start">
      <span class="avatar">${esc(initials(user(p.by).name))}</span>
      <div class="grow"><b>${esc(user(p.by).name)}</b> <span class="muted small">· ${ago(p.at)}</span><p class="post">${esc(p.text)}</p></div>
      ${isTeacher(u) ? `<button class="btn sm ghost danger" data-act="del" data-coll="announcements" data-id="${p.id}">Delete</button>` : ''}
    </li>`).join('')}</ul>` : '<p class="empty">No announcements yet.</p>'}</div>`;
}

function workTab(u, c) {
  const T = isTeacher(u);
  const list = db.assignments.filter(a => a.classId === c.id).sort((a, b) => a.due.localeCompare(b.due));
  return `
    <div class="section-head" style="margin-top:0"><h2>Homework</h2>${T ? '<button class="btn primary" data-act="new-assignment">+ Assignment</button>' : ''}</div>
    <div class="card">${list.length ? list.map(a => {
      const sub = !T && mySub(a.id, u.id);
      const late = a.due < todayISO();
      const subs = db.submissions.filter(s => s.assignmentId === a.id);
      const status = T ? `<span class="muted small">${subs.length}/${c.students.length} handed in</span>`
        : sub ? `<span class="badge done">${sub.grade != null ? `Graded ${sub.grade}/${a.points}` : 'Handed in'}</span>`
        : `<span class="badge ${late ? 'late' : 'offline'}">${late ? 'Missing' : 'To do'}</span>`;
      return `<details class="item"><summary><div class="grow"><b>${esc(a.title)}</b><br><span class="muted small">Due ${fmtDate(a.due)} · ${a.points} points</span></div>${status}</summary>
        <div class="inner"><p class="post">${esc(a.desc)}</p>
        ${T ? `
          <h3 style="margin-top:14px">Submissions</h3>
          ${c.students.length ? `<ul class="list">${c.students.map(sid => {
            const s = mySub(a.id, sid);
            return `<li style="align-items:flex-start"><div class="grow"><b>${esc(user(sid).name)}</b><br>
              ${s ? `<span class="muted small">Handed in ${ago(s.at)}</span><p class="post">${esc(s.text)}</p>` : '<span class="muted small">Not handed in</span>'}</div>
              ${s ? `<form class="row grade-form" data-sub="${s.id}" style="flex:0 0 170px"><input name="grade" type="number" min="0" max="${a.points}" value="${s.grade ?? ''}" placeholder="/${a.points}" aria-label="Grade"><button class="btn sm">Grade</button></form>` : ''}
            </li>`; }).join('')}</ul>` : '<p class="empty">No students in this class yet.</p>'}
          <button class="btn sm ghost danger" data-act="del" data-coll="assignments" data-id="${a.id}">Delete assignment</button>`
        : `<form class="submit-form" data-a="${a.id}">
            <label for="sub-${a.id}">Your answer</label>
            <textarea id="sub-${a.id}" name="text" required placeholder="Type your answer or a link to your work">${esc(sub ? sub.text : '')}</textarea>
            <div style="text-align:right;margin-top:8px"><button class="btn primary">${sub ? 'Update' : 'Hand in'}</button></div>
          </form>`}
        </div></details>`;
    }).join('') : '<p class="empty">No homework yet.</p>'}</div>`;
}

function materialsTab(u, c) {
  const T = isTeacher(u);
  const list = db.materials.filter(m => m.classId === c.id).sort((a, b) => b.at - a.at);
  return `
    <div class="section-head" style="margin-top:0"><h2>Notes & materials</h2>${T ? '<button class="btn primary" data-act="new-material">+ Add notes</button>' : ''}</div>
    <p class="muted small">Notes are stored on this device, so students can read them without internet. Download a copy to keep it anywhere.</p>
    <div class="card">${list.length ? list.map(m => `
      <details class="item"><summary><div class="grow"><b>📄 ${esc(m.title)}</b><br><span class="muted small">Added ${ago(m.at)}</span></div></summary>
        <div class="inner"><p class="post">${esc(m.body)}</p>
          ${safeUrl(m.link) ? `<p><a class="needs-net" href="${esc(m.link)}" target="_blank" rel="noopener">Open link ↗</a></p>` : ''}
          <div class="row" style="justify-content:flex-start"><button class="btn sm" style="flex:0 0 auto" data-act="download" data-id="${m.id}">⬇ Download</button>
          ${T ? `<button class="btn sm ghost danger" style="flex:0 0 auto" data-act="del" data-coll="materials" data-id="${m.id}">Delete</button>` : ''}</div>
        </div></details>`).join('') : '<p class="empty">No notes shared yet.</p>'}</div>`;
}

function attendanceTeacher(c) {
  const recs = db.attendance.filter(r => r.classId === c.id).sort((a, b) => b.date.localeCompare(a.date));
  const todaySession = c.schedule.find(s => s.day === new Date().getDay());
  const existing = recs.find(r => r.date === todayISO());
  return `
    <form class="card" id="attForm">
      <h2>Take attendance</h2>
      <div class="row">
        <div><label for="att-date">Date</label><input id="att-date" type="date" name="date" value="${todayISO()}" required></div>
        <div><label for="att-mode">Session type</label><select id="att-mode" name="mode">
          <option value="offline" ${todaySession && todaySession.mode === 'offline' ? 'selected' : ''}>In person</option>
          <option value="online" ${todaySession && todaySession.mode === 'online' ? 'selected' : ''}>Online</option></select></div>
      </div>
      <div style="margin-top:12px">${c.students.map(sid => `<label class="check"><input type="checkbox" name="p" value="${sid}" ${!existing || existing.present.includes(sid) ? 'checked' : ''}> ${esc(user(sid).name)}</label>`).join('') || '<p class="empty">No students yet.</p>'}</div>
      <div style="text-align:right;margin-top:10px"><button class="btn primary">Save attendance</button></div>
    </form>
    <div class="card" style="margin-top:16px"><h2>History</h2>
      ${recs.length ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Present</th><th>Absent</th></tr></thead><tbody>
      ${recs.map(r => `<tr><td>${fmtDate(r.date)}</td><td><span class="badge ${r.mode}">${r.mode === 'online' ? 'Online' : 'In person'}</span></td>
        <td>${r.present.length}/${c.students.length}</td><td class="small muted">${c.students.filter(s => !r.present.includes(s)).map(s => esc(user(s).name)).join(', ') || '—'}</td></tr>`).join('')}
      </tbody></table></div>` : '<p class="empty">No attendance taken yet.</p>'}</div>`;
}

function attendanceStudent(u, c) {
  const recs = db.attendance.filter(r => r.classId === c.id).sort((a, b) => b.date.localeCompare(a.date));
  const pct = attendancePct([c.id], u.id);
  return `<div class="card"><h2>My attendance ${pct != null ? `· ${pct}%` : ''}</h2>
    ${recs.length ? `<ul class="list">${recs.map(r => `<li><div class="grow">${fmtDate(r.date)} <span class="badge ${r.mode}">${r.mode === 'online' ? 'Online' : 'In person'}</span></div>
      ${r.present.includes(u.id) ? '<span class="badge done">Present</span>' : '<span class="badge late">Absent</span>'}</li>`).join('')}</ul>` : '<p class="empty">Your teacher has not taken attendance yet.</p>'}</div>`;
}

function peopleTab(u, c) {
  const T = isTeacher(u);
  return `<div class="card"><h2>Teacher</h2><ul class="list"><li><span class="avatar">${esc(initials(user(c.teacherId).name))}</span><div class="grow">${esc(user(c.teacherId).name)}</div></li></ul>
    <h2 style="margin-top:16px">Students (${c.students.length})</h2>
    ${T ? `<p class="muted small">Students join with the class code <b>${esc(c.code)}</b>.</p>` : ''}
    <ul class="list">${c.students.map(sid => `<li><span class="avatar">${esc(initials(user(sid).name))}</span><div class="grow">${esc(user(sid).name)}${T ? ` <span class="muted small">${esc(user(sid).email)}</span>` : ''}</div>
      ${T ? `<button class="btn sm ghost danger" data-act="remove-student" data-id="${sid}">Remove</button>` : ''}</li>`).join('') || '<li class="empty">No students yet.</li>'}</ul></div>`;
}

// ---------- forms ----------
function classForm(c = {}) {
  const sched = c.schedule || [];
  const rows = [0, 1, 2, 3].map(i => {
    const s = sched[i] || {};
    return `<div class="row" style="margin-top:6px">
      <select name="day${i}" aria-label="Day"><option value="">— day —</option>${DAYS.map((d, n) => `<option value="${n}" ${s.day === n ? 'selected' : ''}>${d}</option>`).join('')}</select>
      <input type="time" name="time${i}" value="${s.time || '09:00'}" aria-label="Time">
      <select name="mode${i}" aria-label="Type"><option value="offline" ${s.mode !== 'online' ? 'selected' : ''}>In person</option><option value="online" ${s.mode === 'online' ? 'selected' : ''}>Online</option></select>
    </div>`;
  }).join('');
  return `
    <label for="c-name">Class name</label><input id="c-name" name="name" required value="${esc(c.name || '')}" placeholder="e.g. Biology 9A">
    <label for="c-subj">Subject</label><input id="c-subj" name="subject" value="${esc(c.subject || '')}" placeholder="e.g. Science">
    <label for="c-room">Classroom (for in-person sessions)</label><input id="c-room" name="room" value="${esc(c.room || '')}" placeholder="e.g. Room 12">
    <label for="c-link">Online meeting link (Zoom, Meet, Teams…)</label><input id="c-link" name="link" type="url" value="${esc(c.link || '')}" placeholder="https://">
    <label>Weekly timetable</label>${rows}
    <label for="c-color">Colour</label><select id="c-color" name="color">${COLORS.map((col, i) => `<option value="${col}" ${c.color === col ? 'selected' : ''}>${['Green', 'Teal', 'Mustard', 'Olive', 'Blue', 'Pink', 'Purple'][i]}</option>`).join('')}</select>
    ${c.id ? '<p style="margin-top:16px"><button type="button" class="btn sm ghost danger" data-act="delete-class">Delete this class</button></p>' : ''}`;
}
function readClassForm(d) {
  const schedule = [0, 1, 2, 3].filter(i => d['day' + i] !== '').map(i => ({ day: +d['day' + i], time: d['time' + i] || '09:00', mode: d['mode' + i] }));
  return { name: d.name.trim(), subject: d.subject.trim(), room: d.room.trim(), link: d.link.trim(), color: d.color, schedule };
}
function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s;
  do { s = Array.from({ length: 6 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (db.classes.some(c => c.code === s));
  return s;
}

// ---------- actions (event delegation) ----------
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const u = me(), act = el.dataset.act;
  const [, , classId] = location.hash.split('/');
  const c = cls(classId);

  switch (act) {
    case 'logout': closeMenu(false); db.session = null; save(); history.replaceState(null, '', location.pathname + location.search); render(); scrollTo(0, 0); toast('Signed out'); break;
    case 'auth-mode': authMode = el.dataset.mode; refreshLoginCard(); goTo('login'); break;
    case 'login-role': loginRole = el.dataset.role; refreshLoginCard(); break;
    case 'nav': navTo(el.dataset.to); break;
    case 'menu-close': closeMenu(); break;
    case 'goto':
      if (!document.getElementById(el.dataset.target)) { history.replaceState(null, '', location.pathname + location.search + '#/home'); render(); }
      goTo(el.dataset.target); break;
    case 'enroll':
      if (u) { requestCourse(u, el.dataset.course); el.outerHTML = '<span class="badge offline">Requested</span>'; break; }
      loginRole = 'student'; authMode = 'signup'; refreshLoginCard(); goTo('login'); toast('Create a student account to enroll'); break;
    case 'req-done': db.requests = db.requests.filter(r => r.id !== el.dataset.id); save(); render(); break;
    case 't-subject': tf.subject = el.dataset.s; document.querySelectorAll('.chip').forEach(ch => ch.classList.toggle('active', ch === el)); refreshTutors(); break;
    case 't-reset': tf.q = ''; tf.subject = 'All'; tf.mode = 'any'; $('#t-q').value = ''; $('#t-mode').value = 'any';
      document.querySelectorAll('.chip').forEach(ch => ch.classList.toggle('active', ch.dataset.s === 'All')); refreshTutors(); break;
    case 'demo': login(db.users.find(x => x.email === (loginRole === 'teacher' ? 'teacher@demo.com' : 'student@demo.com'))); break;

    case 'new-class':
      openForm('New class', classForm(), d => {
        db.classes.push({ id: uid(), code: newCode(), teacherId: u.id, students: [], ...readClassForm(d) });
        toast('Class created – share the code with students');
      }, 'Create'); break;
    case 'edit-class':
      openForm('Edit class', classForm(c), d => { Object.assign(c, readClassForm(d)); toast('Class updated'); }); break;
    case 'delete-class':
      if (!confirm(`Delete “${c.name}” and all its homework, notes and attendance?`)) return;
      ['assignments', 'materials', 'announcements', 'attendance'].forEach(k => db[k] = db[k].filter(x => x.classId !== c.id));
      db.classes = db.classes.filter(x => x !== c);
      $('#modal').close(); save(); location.hash = '#/'; toast('Class deleted'); break;
    case 'join-class':
      openForm('Join a class', `<label for="j-code">Class code from your teacher</label><input id="j-code" name="code" required placeholder="e.g. ALG101" style="text-transform:uppercase">`, d => {
        const k = db.classes.find(x => x.code === d.code.trim().toUpperCase());
        if (!k) { toast('No class with that code'); return false; }
        if (k.students.includes(u.id)) { toast('You are already in this class'); return false; }
        k.students.push(u.id); toast('Joined ' + k.name);
      }, 'Join'); break;
    case 'remove-student':
      if (!confirm(`Remove ${user(el.dataset.id).name} from this class?`)) return;
      c.students = c.students.filter(s => s !== el.dataset.id); save(); render(); break;

    case 'new-assignment':
      openForm('New assignment', `
        <label for="a-title">Title</label><input id="a-title" name="title" required>
        <label for="a-desc">Instructions</label><textarea id="a-desc" name="desc"></textarea>
        <div class="row"><div><label for="a-due">Due date</label><input id="a-due" type="date" name="due" required value="${iso(new Date(Date.now() + 7 * 864e5))}"></div>
        <div><label for="a-pts">Points</label><input id="a-pts" type="number" name="points" min="1" value="10" required></div></div>`, d => {
        db.assignments.push({ id: uid(), classId: c.id, title: d.title.trim(), desc: d.desc.trim(), due: d.due, points: +d.points, at: Date.now() });
        toast('Assignment posted');
      }, 'Post'); break;
    case 'new-material':
      openForm('Add notes', `
        <label for="m-title">Title</label><input id="m-title" name="title" required placeholder="e.g. Week 3 notes">
        <label for="m-body">Notes</label><textarea id="m-body" name="body" style="min-height:160px" placeholder="Type or paste the notes here – students can read them offline."></textarea>
        <label for="m-link">Link (optional – video, PDF, website)</label><input id="m-link" name="link" type="url" placeholder="https://">`, d => {
        db.materials.push({ id: uid(), classId: c.id, title: d.title.trim(), body: d.body.trim(), link: d.link.trim(), at: Date.now() });
        toast('Notes shared');
      }, 'Share'); break;
    case 'download': {
      const m = db.materials.find(x => x.id === el.dataset.id);
      const blob = new Blob([`${m.title}\n${'='.repeat(m.title.length)}\n\n${m.body}${m.link ? '\n\nLink: ' + m.link : ''}\n`], { type: 'text/plain' });
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: m.title.replace(/[^\w\- ]+/g, '') + '.txt' });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); break;
    }
    case 'del':
      if (!confirm('Delete this item?')) return;
      db[el.dataset.coll] = db[el.dataset.coll].filter(x => x.id !== el.dataset.id);
      if (el.dataset.coll === 'assignments') db.submissions = db.submissions.filter(s => s.assignmentId !== el.dataset.id);
      save(); render(); break;
  }
});

document.addEventListener('submit', e => {
  const f = e.target, u = me();
  const c = cls(location.hash.split('/')[2]);
  if (f.id === 'postForm') {
    e.preventDefault();
    db.announcements.push({ id: uid(), classId: c.id, by: u.id, at: Date.now(), text: f.text.value.trim() });
    toast('Posted');
  } else if (f.classList.contains('submit-form')) {
    e.preventDefault();
    const existing = mySub(f.dataset.a, u.id);
    if (existing) Object.assign(existing, { text: f.text.value.trim(), at: Date.now(), grade: null });
    else db.submissions.push({ id: uid(), assignmentId: f.dataset.a, studentId: u.id, text: f.text.value.trim(), at: Date.now(), grade: null });
    toast('Handed in ✔');
  } else if (f.classList.contains('grade-form')) {
    e.preventDefault();
    const s = db.submissions.find(x => x.id === f.dataset.sub);
    s.grade = f.grade.value === '' ? null : +f.grade.value;
    toast('Grade saved');
  } else if (f.id === 'attForm') {
    e.preventDefault();
    const present = [...f.querySelectorAll('[name=p]:checked')].map(i => i.value);
    db.attendance = db.attendance.filter(r => !(r.classId === c.id && r.date === f.date.value));
    db.attendance.push({ id: uid(), classId: c.id, date: f.date.value, mode: f.mode.value, present });
    toast('Attendance saved');
  } else return;
  save(); render();
});

// ---------- start ----------
updateNet();
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
