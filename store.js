/* طبقة البيانات: Firebase عند وجود الإعدادات، وإلا نسخة عرض محلية */
'use strict';
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
const LIVE = !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey);
const DEFAULTS = {
  school: 'متوسطة وثانوية مشكاة الشعلة الأهلية',
  term: 'الفصل الدراسي الأول', year: '1448',
  director: '',
  offsets: [-7, -4, -1, 0, 0, 0, 0, 1, 1, 2, 2, 3, 4, 5]
};
const S = { ready: false, user: null, me: null, denied: false, error: '', exams: [], members: [], log: [], lib: {}, settings: { ...DEFAULTS } };

const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
const today = () => iso(new Date());
const doneCount = e => { let n = 0; while (e.steps && e.steps[n + 1]) n++; return n; };
const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/* ---------- نسخة العرض ---------- */
function demoData() {
  const T = ['أ. سامي', 'أ. ماجد', 'أ. طارق', 'أ. نواف', 'أ. ياسر', 'أ. بدر', 'أ. راشد'];
  const list = {
    mid: [['الأول المتوسط', 'الثاني المتوسط', 'الثالث المتوسط'], ['القرآن الكريم والدراسات الإسلامية', 'الرياضيات', 'لغتي الخالدة', 'العلوم', 'اللغة الإنجليزية', 'الدراسات الاجتماعية', 'المهارات الرقمية']],
    sec: [['الأول الثانوي', 'الثاني الثانوي'], ['الرياضيات', 'الكفايات اللغوية', 'الفيزياء', 'اللغة الإنجليزية', 'الكيمياء', 'الأحياء', 'التقنية الرقمية']]
  };
  const exams = [], log = [], t = today();
  for (const sec of ['mid', 'sec']) {
    const days = []; let k = sec === 'mid' ? -8 : -5;
    while (days.length < 7) { const d = addDays(t, k++); if (![5, 6].includes(fromIso(d).getDay())) days.push(d); }
    list[sec][0].forEach((grade, g) => list[sec][1].forEach((subject, i) => {
      const date = days[i];
      let n = DEFAULTS.offsets.filter(o => addDays(date, o) <= t).length;
      if ((i * 3 + g * 5) % 7 === 0) n = Math.max(1, n - 2); else if ((i + g) % 3 === 0) n = Math.min(14, n + 1);
      if (date > t) n = Math.min(n, 3);
      const steps = {}, e = { id: `${sec}${g}${i}`, section: sec, grade, subject, track: '', teacher: T[(i + g) % 7], date, period: 1 + (g % 2), time: g % 2 ? '9:45 - 12:15' : '7:30 - 9:30', steps };
      for (let s = 1; s <= n; s++) {
        let at = fromIso(addDays(date, DEFAULTS.offsets[s - 1])).getTime() + (7 + s % 6) * 36e5 + i * 42e4;
        at = Math.min(at, Date.now() - (15 - s) * 9e5);
        steps[s] = { by: T[(i + s) % 7], at, note: '' };
        log.push({ id: e.id + s, examId: e.id, section: sec, subject, grade, step: s, action: 'done', by: steps[s].by, at });
      }
      exams.push(e);
    }));
  }
  const n = (n, c, s, k) => ({ n, u: 'https://drive.google.com/', c, s, k });
  const lib = {
    files: [n('نموذج مراجعة ورقة اختبار', 'النماذج', [2], 'all'), n('محضر فتح مظروف الأسئلة', 'المحاضر', [4], 'all'), n('كشف استلام أوراق الإجابة من الملاحظ', 'الكشوفات', [6], 'mid'), n('محضر متابعة لجنة التدقيق', 'المحاضر', [10], 'sec')],
    hallsmid: [1, 2, 3].map(i => ({ no: i, place: `أول متوسط ${i}`, c: [5, 10, 6] })), hallssec: [1, 2, 3].map(i => ({ no: i, place: `أول ثانوي ${i}`, c: [10, 6] })),
    teammid: [{ t: 'لجنة التحكم والضبط', n: 'أ. سامي', r: 'وكيل المدرسة' }, { t: 'لجنة التحكم والضبط', n: 'أ. ماجد', r: 'عضو' }], teamsec: [{ t: 'لجنة التحكم والضبط', n: 'أ. نواف', r: 'وكيل المدرسة' }, { t: 'لجنة التحكم والضبط', n: 'أ. بدر', r: 'عضو' }]
  };
  return { exams, log, lib, members: [], settings: { ...DEFAULTS } };
}
const KEY = 'mishkat-exams-demo-6';
const demo = {
  async start(paint) {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (_) { /* التخزين غير متاح */ }
    if (!d || d.day !== today()) d = demoData();
    Object.assign(S, { exams: d.exams, log: d.log, lib: d.lib || {}, members: d.members, settings: { ...DEFAULTS, ...d.settings } });
    S.user = { name: 'مستخدم العرض', email: 'demo' }; S.me = { role: 'admin', section: 'all' }; S.ready = true;
    this.paint = paint; paint();
  },
  keep() {
    try { localStorage.setItem(KEY, JSON.stringify({ day: today(), exams: S.exams, log: S.log, lib: S.lib, members: S.members, settings: S.settings })); } catch (_) { /* تجاهل */ }
    this.paint();
  },
  async setSteps(id, from, to, on, note) {
    const e = S.exams.find(x => x.id === id);
    if (doneCount(e) !== (on ? from - 1 : from)) throw new Error('stale');
    for (let n = from; n <= to; n++) {
      if (on) e.steps[n] = { by: S.user.name, at: Date.now(), note: n === to ? note : '' }; else delete e.steps[n];
      S.log.push({ id: newId(), examId: id, section: e.section, subject: e.subject, grade: e.grade, step: n, action: on ? 'done' : 'undo', by: S.user.name, at: Date.now() });
    }
    this.keep();
  },
  async patchSteps(id, o) {
    const e = S.exams.find(x => x.id === id); e.steps = JSON.parse(JSON.stringify(e.steps || {}));
    for (const k in o) { const p = k.split('.'), z = p.pop(); let t = e.steps; for (const x of p) t = t[x] = t[x] || {}; if (o[k] === null) delete t[z]; else t[z] = o[k]; }
    this.keep();
  },
  async setAbs(id, seat, st) {
    const e = S.exams.find(x => x.id === id), a = { ...(e.steps && e.steps.abs) };
    if (st) a[seat] = { by: S.user.name, at: Date.now(), ...(st === 2 ? { l: 1 } : {}) }; else delete a[seat];
    e.steps = { ...e.steps, abs: a }; this.keep();
  },
  async setRec(id, p) {
    const e = S.exams.find(x => x.id === id);
    e.steps = { ...e.steps, rec: { ...(e.steps && e.steps.rec), ...p, by: S.user.name, at: Date.now() } };
    this.keep();
  },
  async saveExams(list) {
    for (const e of list) {
      const i = S.exams.findIndex(x => x.id === e.id);
      if (i < 0) S.exams.push({ ...e, id: newId(), steps: {} }); else S.exams[i] = { ...S.exams[i], ...e };
    }
    this.keep();
  },
  async removeExam(id) { S.exams = S.exams.filter(e => e.id !== id); this.keep(); },
  async saveSettings(s) { S.settings = { ...S.settings, ...s }; this.keep(); },
  async saveLib(p) { S.lib = { ...S.lib, ...p }; this.keep(); },
  marks: {}, imgs: {}, async getMark(id) { return this.marks[id]; }, async saveMark(id, m) { this.marks[id] = m; }, async getImg(k) { return this.imgs[k] ? 'data:image/webp;base64,' + this.imgs[k] : ''; }, async saveImg(k, b) { this.imgs[k] = b; }, async delMark(id) { delete this.marks[id]; }, async delImg(k) { delete this.imgs[k]; },
  scans: {}, async getScan(p) { return this.scans[p]; }, async saveScan(p, u) { this.scans[p] = u; },
  async saveMember(m) { S.members = S.members.filter(x => x.email !== m.email).concat(m); this.keep(); },
  async removeMember(email) { S.members = S.members.filter(x => x.email !== email); this.keep(); },
  async reset() { try { localStorage.removeItem(KEY); } catch (_) { /* تجاهل */ } await this.start(this.paint); },
  async signIn() {}, async signOut() {}
};

/* ---------- Firebase ---------- */
const live = {
  async start(paint) {
    let wait; this.paint = () => { clearTimeout(wait); wait = setTimeout(paint, 40); }; this.offs = [];
    const [app, auth, fs] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(`${SDK}firebase-${m}.js`)));
    this.A = auth; this.F = fs;
    const a = app.initializeApp(window.FIREBASE_CONFIG);
    this.auth = auth.getAuth(a); this.db = fs.getFirestore(a);
    if (window.USE_EMULATOR) { auth.connectAuthEmulator(this.auth, 'http://127.0.0.1:9099', { disableWarnings: true }); fs.connectFirestoreEmulator(this.db, '127.0.0.1', 8080); }
    auth.onAuthStateChanged(this.auth, u => this.enter(u).catch(e => { S.error = errText(e); S.ready = true; paint(); }));
  },
  async enter(u) {
    this.offs.forEach(f => f()); this.offs = [];
    Object.assign(S, { user: null, me: null, denied: false, error: '', exams: [], members: [], log: [], lib: {}, settings: { ...DEFAULTS } });
    if (!u) { S.ready = true; return this.paint(); }
    const F = this.F, email = (u.email || '').toLowerCase();
    S.user = { name: u.displayName || email, email };
    const snap = await F.getDoc(F.doc(this.db, 'members', email));
    if (snap.exists()) S.me = snap.data();
    if (email === window.OWNER_EMAIL.toLowerCase()) S.me = { name: u.displayName, ...S.me, role: 'admin', section: 'all' };
    if (!S.me) { S.denied = true; S.ready = true; return this.paint(); }
    if (S.me.name) S.user.name = S.me.name;
    const col = n => F.collection(this.db, n), rows = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
    const fail = e => { S.error = errText(e); S.ready = true; this.paint(); }, seen = new Set(), got = k => { seen.add(k); if (seen.size === 4) S.ready = true; this.paint(); };
    this.offs.push(
      F.onSnapshot(col('exams'), s => { S.exams = rows(s); got('exams'); }, fail),
      F.onSnapshot(F.doc(this.db, 'settings', 'app'), s => { S.settings = { ...DEFAULTS, ...(s.data() || {}) }; got('app'); }, fail),
      F.onSnapshot(F.doc(this.db, 'settings', 'library'), s => { S.lib = s.data() || {}; got('lib'); }, fail),
      F.onSnapshot(F.query(col('log'), F.orderBy('at', 'desc'), F.limit(300)), s => { S.log = rows(s); got('log'); }, fail));
    if (S.me.role === 'admin') this.offs.push(F.onSnapshot(col('members'), s => { S.members = s.docs.map(d => ({ ...d.data(), email: d.id })); this.paint(); }, fail));
  },
  async setSteps(id, from, to, on, note) {
    const F = this.F, ref = F.doc(this.db, 'exams', id);
    await F.runTransaction(this.db, async tx => {
      const snap = await tx.get(ref), e = snap.data();
      if (!e || doneCount(e) !== (on ? from - 1 : from)) throw new Error('stale');
      const up = { updatedAt: Date.now() };
      for (let n = from; n <= to; n++) {
        up[`steps.${n}`] = on ? { by: S.user.name, email: S.user.email, at: Date.now(), note: n === to ? note : '' } : F.deleteField();
        tx.set(F.doc(F.collection(this.db, 'log')), { examId: id, section: e.section, subject: e.subject, grade: e.grade, step: n, action: on ? 'done' : 'undo', by: S.user.name, email: S.user.email, at: Date.now() });
      }
      tx.update(ref, up);
    });
  },
  patchSteps(id, o) {
    const up = { updatedAt: Date.now() }; for (const k in o) up['steps.' + k] = o[k] === null ? this.F.deleteField() : o[k];
    return this.F.updateDoc(this.F.doc(this.db, 'exams', id), up);
  },
  setAbs(id, seat, st) {
    return this.F.updateDoc(this.F.doc(this.db, 'exams', id), { [`steps.abs.${seat}`]: st ? { by: S.user.name, at: Date.now(), ...(st === 2 ? { l: 1 } : {}) } : this.F.deleteField(), updatedAt: Date.now() });
  },
  setRec(id, p) {
    const up = { 'steps.rec.by': S.user.name, 'steps.rec.at': Date.now(), updatedAt: Date.now() };
    for (const k in p) up[`steps.rec.${k}`] = p[k];
    return this.F.updateDoc(this.F.doc(this.db, 'exams', id), up);
  },
  async saveExams(list) {
    const F = this.F, b = F.writeBatch(this.db);
    for (const { id, ...e } of list) {
      if (id) b.update(F.doc(this.db, 'exams', id), { ...e, updatedAt: Date.now() });
      else b.set(F.doc(F.collection(this.db, 'exams')), { ...e, steps: {}, updatedAt: Date.now() });
    }
    await b.commit();
  },
  removeExam(id) { return this.F.deleteDoc(this.F.doc(this.db, 'exams', id)); },
  saveSettings(s) { return this.F.setDoc(this.F.doc(this.db, 'settings', 'app'), s, { merge: true }); },
  saveLib(p) { return this.F.setDoc(this.F.doc(this.db, 'settings', 'library'), p, { merge: true }); },
  async getScan(p) { const s = await this.F.getDoc(this.F.doc(this.db, 'settings', `scan-${p}`)); return s.exists() ? s.data().u : ''; },
  saveScan(p, u) { return this.F.setDoc(this.F.doc(this.db, 'settings', `scan-${p}`), { u }); },
  async getMark(id) { const s = await this.F.getDoc(this.F.doc(this.db, 'settings', `mark-${id}`)); return s.exists() ? JSON.parse(s.data().j) : null; },
  saveMark(id, m) { return this.F.setDoc(this.F.doc(this.db, 'settings', `mark-${id}`), { j: JSON.stringify(m) }); },
  async getImg(k) { const s = await this.F.getDoc(this.F.doc(this.db, 'settings', `ans-${k}`)); return s.exists() ? URL.createObjectURL(new Blob([s.data().b.toUint8Array()], { type: 'image/webp' })) : ''; },
  saveImg(k, b) { return this.F.setDoc(this.F.doc(this.db, 'settings', `ans-${k}`), { b: this.F.Bytes.fromBase64String(b) }); },
  delMark(id) { return this.F.deleteDoc(this.F.doc(this.db, 'settings', `mark-${id}`)); },
  delImg(k) { return this.F.deleteDoc(this.F.doc(this.db, 'settings', `ans-${k}`)); },
  saveMember({ email, ...m }) { return this.F.setDoc(this.F.doc(this.db, 'members', email), m); },
  removeMember(email) { return this.F.deleteDoc(this.F.doc(this.db, 'members', email)); },
  signIn() { return this.A.signInWithPopup(this.auth, new this.A.GoogleAuthProvider()); },
  signOut() { return this.A.signOut(this.auth); }
};
function errText(e) {
  const c = (e && (e.code || e.message)) || '';
  if (c === 'stale') return 'غيّر زميل آخر هذه المادة قبل لحظات. راجع حالتها ثم أعد المحاولة.';
  if (c.includes('permission-denied')) return 'حسابك لا يملك صلاحية هذا الإجراء، أو لم تُنشر قواعد firestore.rules بعد.';
  if (c.includes('unauthorized-domain')) return 'أضف نطاق الموقع في Firebase ← Authentication ← Settings ← Authorized domains.';
  if (c.includes('popup-closed') || c.includes('cancelled-popup')) return 'أُغلقت نافذة الدخول قبل اكتمالها.';
  if (c.includes('popup-blocked')) return 'المتصفح منع نافذة الدخول. اسمح بالنوافذ المنبثقة لهذا الموقع.';
  if (c.includes('unavailable') || c.includes('network')) return 'لا يوجد اتصال بالإنترنت الآن.';
  if (/[\u0600-\u06ff]/.test(c)) return c;
  return 'تعذّر تنفيذ الإجراء: ' + c;
}
const store = LIVE ? live : demo;
