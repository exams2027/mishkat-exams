'use strict';
/* المحطات الأربع عشرة بنص المخطط وألوانه */
const ST = [
  ['تكليف', 'تكليف المعلم بوضع الأسئلة', '#1b7fc0'],
  ['استلام الأسئلة', 'استلام الأسئلة من قبل المعلم', '#17939b'],
  ['تصوير', 'تصوير الاختبار من قبل المعلم ووضعه في الخزنة (مدير المدرسة)', '#0b8a5f'],
  ['فتح', 'فتح مظاريف (الأسئلة) في الوقت المحدد', '#3a9b45'],
  ['توزيع', 'تجهيز الأسئلة لتوزيعها في الوقت المحدد', '#6aa33a'],
  ['استلام من الملاحظين', 'استلام أوراق الإجابات كاملة من الملاحظين', '#a8860a'],
  ['تسليم', 'تسليم أوراق الإجابات كاملة للجنة التصحيح', '#dd841f'],
  ['استلام من التصحيح', 'استلام أوراق الإجابات كاملة من لجنة التصحيح', '#dd5a3a'],
  ['رصد', 'رصد درجات المادة في نور', '#d94a6a'],
  ['التدقيق', 'تدقيق أوراق الإجابة من قبل لجنة التدقيق', '#c84a80'],
  ['المطابقة', 'مطابقة كشوفات الرصد من الحاسب الآلي مع أوراق الإجابة', '#a04fa8'],
  ['مراجعة', 'مراجعة الطلاب الأوائل من قبل الموجه الطلابي', '#6a68c0'],
  ['النتائج', 'التأكد من إدخال جميع درجات المواد', '#3f7fc0'],
  ['إغلاق', 'التأكد من إغلاق الدرجات بنور', '#1f5fa8']
];
const SEC = {
  mid: { name: 'المتوسط', grades: ['الأول المتوسط', 'الثاني المتوسط', 'الثالث المتوسط'], subjects: ['القرآن الكريم والدراسات الإسلامية', 'لغتي الخالدة', 'الرياضيات', 'العلوم', 'الدراسات الاجتماعية', 'اللغة الإنجليزية', 'المهارات الرقمية'] },
  sec: { name: 'الثانوي', grades: ['الأول الثانوي', 'الثاني الثانوي'], subjects: ['القرآن الكريم وتفسيره', 'الرياضيات', 'الكفايات اللغوية', 'اللغة الإنجليزية', 'الفيزياء', 'الكيمياء', 'الأحياء', 'التقنية الرقمية'] }
};
const TIC = {
  wheel: 'M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0M12 3v5M12 16v5M3 12h5M16 12h5', tracks: 'M4 6h16M4 12h16M4 18h16M8 4v4M15 10v4M10 16v4', dates: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3M14 14h2',
  recv: 'M4 13v7h16v-7M4 13l3-9h10l3 9M4 13h5l1 3h4l1-3h5', assign: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5', halls: 'M9 5a3 3 0 1 0 .1 0M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M16 5.500a3 3 0 0 1 0 5.500M18 14a5 5 0 0 1 3 4v2',
  marks: 'M5 3h10l4 4v14H5zM8 12l2.500 2.500L16 9M8 18h8', daily: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z', pupils: 'M12 4 2 9l10 5 10-5zM6 11.500V16c3 3 9 3 12 0v-4.500M22 9v6', files: 'M3 6h7l2 2h9v12H3zM3 12h18', log: 'M12 4a8 8 0 1 0 .1 0M12 8v4l3 2'
};
const TABS = [['wheel', 'لوحة المتابعة'], ['tracks', 'تفاصيل المواد'], ['dates', 'جدول الاختبارات'], ['recv', 'كشاف الاستلام'], ['assign', 'التكاليف والإقرارات'], ['halls', 'اللجان وفرق العمل'], ['pupils', 'الطلاب والغياب'], ['files', 'ملفات الكنترول'], ['log', 'سجل الحركة'], ['daily', 'الاستمارة اليومية'], ['marks', 'التصحيح والأرشيف']];
const ROLES = { admin: 'مدير المنصة', editor: 'يعتمد الخطوات', viewer: 'مشاهدة فقط' };
const PREVIEW = !!window.PREVIEW;

const V = { fresh: true, sec: '', tab: 'wheel', grade: '', show: false, dlg: null };
const $ = s => document.querySelector(s);
const h = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const col = n => ST[n - 1][2];
const examsOf = sec => S.exams.filter(e => e.section === sec);
const pct = list => list.length ? Math.round(list.reduce((a, e) => a + doneCount(e), 0) / (list.length * 14) * 100) : 0;
const dueOf = e => { const n = doneCount(e); return n < 14 && e.date ? addDays(e.date, Number(S.settings.offsets[n]) || 0) : ''; };
const isLate = e => { const d = dueOf(e); return !!d && d < today(); };
const canEdit = sec => S.me && (S.me.role === 'admin' || (S.me.role === 'editor' && ['all', sec].includes(S.me.section)));
const isAdmin = () => S.me && S.me.role === 'admin';
const count = (n, one, two, few, many) => n === 0 ? `لا ${many}` : n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const nLate = n => n === 1 ? 'مادة واحدة متأخرة' : n === 2 ? 'مادتان متأخرتان' : `${nExams(n)} متأخرة`;
const nExams = n => n === 0 ? 'لا مواد' : count(n, 'مادة واحدة', 'مادتان', 'مواد', 'مادة');

/* ---------- التواريخ ---------- */
const fmt = (o, loc) => { const f = new Intl.DateTimeFormat(loc, o); return s => f.format(fromIso(s)); };
const HJ = 'ar-SA-u-ca-islamic-umalqura-nu-latn', GR = 'ar-SA-u-ca-gregory-nu-latn';
const hij = fmt({ day: 'numeric', month: 'long' }, HJ), greg = fmt({ day: 'numeric', month: 'long' }, GR), wday = fmt({ weekday: 'long' }, GR);
const stamp = ms => new Intl.DateTimeFormat(GR, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(ms);
let hijriMap;
function parseDate(txt) {
  const t = String(txt || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d/.-]/g, '');
  const p = t.split(/[/.-]/).filter(Boolean).map(Number);
  if (p.length !== 3) return '';
  if (p[0] < 1000) p.reverse();
  const [y, m, d] = p;
  if (y >= 1440 && y < 1500) {
    if (!hijriMap) {
      hijriMap = {};
      const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' });
      const c = new Date(); c.setHours(12, 0, 0, 0); c.setDate(c.getDate() - 500);
      for (let i = 0; i < 1100; i++, c.setDate(c.getDate() + 1)) {
        const q = {}; f.formatToParts(c).forEach(x => q[x.type] = parseInt(x.value, 10));
        hijriMap[`${q.year}-${q.month}-${q.day}`] = iso(c);
      }
    }
    return hijriMap[`${y}-${m}-${d}`] || '';
  }
  const g = new Date(y, m - 1, d);
  return y > 2000 && g.getMonth() === m - 1 && g.getDate() === d ? iso(g) : '';
}

/* ---------- الشاشات ---------- */
function paint() {
  const app = $('#app');
  if (V.sec && !SEC[V.sec]) V.sec = '';
  if (!S.ready) return;
  const fresh = V.fresh; V.fresh = false;
  document.body.className = [S.me ? V.sec || 'home' : 'login', V.show ? 'show' : '', PREVIEW ? 'preview' : '', fresh ? 'fresh' : ''].join(' ');
  const keep = tokenSpots(), y = scrollY, ae = document.activeElement, fid = ae && /^(pfind|mfind|kn-text|d-(notes|prevnote|visitor))$/.test(ae.id) ? ae.id : '', foc = fid ? ae.selectionStart : -1;
  app.innerHTML = !S.me ? gate() : V.sec ? section() : home();
  if (S.me && V.sec) moveTokens(keep);
  if (V.sec === 'sec' || V.sec === 'mid') document.querySelectorAll('.card').forEach(c => c.classList.toggle('busy', +c.dataset.w > 0));
  scrollTo(0, y); FX.after(fresh);
  const fe = fid && document.getElementById(fid); if (fe) { fe.focus({ preventScroll: true }); fe.setSelectionRange(foc, foc); }
  if (V.dlg) openDlg();
}
function gate() {
  const msg = S.denied
    ? `<h1>حسابك غير مضاف بعد</h1><p>اطلب من مدير المنصة إضافة بريدك: <b dir="ltr">${h(S.user.email)}</b></p><button class="btn" data-a="out">الدخول بحساب آخر</button>`
    : `<h1>متابعة اختبارات ${h(DEFAULTS.term)}</h1><p>الدخول لمنسوبي المدرسة المضافين في المنصة.</p><button class="btn" data-a="in">الدخول بحساب Google</button>`;
  return `<main class="gate">${orbit()}<div class="gatebox"><img src="assets/logo.png?v=4" alt="شعار مجموعة المشكاة التعليمية">${msg}${S.error ? `<p class="err">${h(S.error)}</p>` : ''}</div></main>`;
}
/* الشعار من ثلاث طبقات تتحرك منفصلة: الشمس والكتاب والقوسان */
const emblem = () => `<span class="emblem" role="img" aria-label="شعار مشكاة الشعلة">${['arc2', 'arc', 'book', 'sun'].map(x => `<img class="e-${x}" src="assets/emblem-${x}.png" alt="">`).join('')}</span>`;
/* أيقونة لكل محطة من الـ14 */
const IC = ['M4 20h4L19 9l-4-4L4 16zM13 7l4 4', 'M12 3v10m-4-4 4 4 4-4M4 14v6h16v-6', 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z', 'M3 10l9-6 9 6v10H3zM3 10l9 6 9-6', 'M12 12 5 6m7 6 7-6m-7 6v8M5 6a2 2 0 1 0-.1 0M19 6a2 2 0 1 0 .1 0M12 21a1 1 0 1 0 .1 0', 'M8 4h8v4H8zM8 6H5v15h14V6h-3M8 13h8M8 17h5', 'M3 12h13m-5-5 5 5-5 5M20 4v16', 'M20 12v8H4V4h11M8 11l4 4 9-10', 'M3 5h18v12H3zM9 21h6M12 17v4M7 12l3-3 3 3 4-4', 'M11 4a7 7 0 1 0 .1 0M16 16l5 5', 'M4 4h6v16H4zM14 4h6v16h-6zM10 9h4M10 15h4', 'M12 3l2.8 5.8 6.2.9-4.500 4.400 1.100 6.200L12 17.300 6.400 20.300l1.100-6.200L3 9.700l6.200-.9z', 'M4 20V10M10 20V4M16 20v-8M21 20H3', 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2'];
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n - 1]}"/></svg>`;
/* شعار تدور حوله المحطات؛ المحطة تضيء عندما تعبرها أي مادة */
function orbit(cards = '') {
  const l = S.exams, node = (n, r, k, of) => { const p = l.length ? l.filter(e => doneCount(e) >= n).length / l.length : 0; return `<span class="node ${p ? 'lit' : ''}" style="--a:${k / of * 360}deg;--r:${r};--c:${col(n)}" title="${ST[n - 1][0]}"><i>${icon(n)}</i></span>`; };
  return `<div class="orbit" data-tilt><div class="ring r1">${[8, 9, 10, 11, 12, 13, 14].map((n, k) => node(n, 47, k, 7)).join('')}</div><div class="ring r2">${[1, 2, 3, 4, 5, 6, 7].map((n, k) => node(n, 34.5, k, 7)).join('')}</div><div class="disc">${emblem()}</div>${cards}</div>`;
}
/* المراحل الأربع: تجميع مبسّط للمحطات الـ14 */
const PH = [['قبل الاختبار', 'التكليف واستلام الأسئلة وتصويرها', 3], ['يوم الاختبار', 'فتح المظاريف وتوزيعها وجمع الأوراق', 7], ['التصحيح والرصد', 'التصحيح والرصد والتدقيق والمطابقة', 11], ['اعتماد النتائج', 'مراجعة الأوائل وإغلاق الدرجات في نور', 14]];
const startOf = e => { const t = (e.time || '').match(/(\d{1,2}):(\d{2})/), d = fromIso(e.date); d.setHours(t ? +t[1] : 7, t ? +t[2] : 0); return d.getTime(); };
const ringPct = (p, cls = '') => { const C = 2 * Math.PI * 52; return `<svg class="pring ${cls}" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="${C * p / 100} ${C}" style="--len:${C}"/></svg>`; };
function home() {
  const all = S.exams, steps = all.reduce((a, e) => a + doneCount(e), 0), P = pct(all), teachers = new Set([...(S.lib.assign || []), ...(S.lib.decl || [])].map(a => a.t)).size;
  const next = all.filter(e => e.date && startOf(e) > Date.now()).sort((a, b) => startOf(a) - startOf(b))[0], last = [...S.log].sort((a, b) => b.at - a.at)[0];
  const quick = sec => `<div class="quick"><button data-a="jump" data-sec="${sec}" data-t="assign">التكاليف والإقرارات</button><button data-a="jump" data-sec="${sec}" data-t="files">ملفات الكنترول</button><button data-a="jump" data-sec="${sec}" data-t="halls">اللجان وفرق العمل</button><button data-a="jump" data-sec="${sec}" data-t="dates">جدول الاختبارات</button></div>`;
  const panel = sec => {
    const l = examsOf(sec), late = l.filter(isLate).length, fin = l.filter(e => doneCount(e) === 14).length, name = SEC[sec].name, p = pct(l);
    if (!l.length) return `<section class="panel p-${sec} rv"><h2>القسم ${name}</h2><p class="pline">لم تُضف مواد الاختبارات بعد.${isAdmin() ? ' ابدأ بإضافة مواد كل صف.' : ''}</p><button class="enter" data-a="${isAdmin() ? 'startbulk' : 'go'}" data-sec="${sec}">${isAdmin() ? `إضافة مواد ${name}` : `فتح القسم ${name}`}</button>${quick(sec)}</section>`;
    return `<section class="panel p-${sec} rv" data-tilt="3"><div class="phead"><h2>القسم ${name}</h2><div class="pwrap">${ringPct(p)}<b><span data-n="${p}">${p}</span>%</b></div></div>
      <dl class="nums"><div><dt>مواد الاختبارات</dt><dd data-n="${l.length}">${l.length}</dd></div><div><dt>انتهت تمامًا</dt><dd data-n="${fin}">${fin}</dd></div><div class="${late ? 'hot' : ''}"><dt>متأخرة</dt><dd data-n="${late}">${late}</dd></div></dl>
      <ol class="phases" aria-label="كم مادة أنهت كل مرحلة">${PH.map(([t, d, n]) => { const c = l.filter(e => doneCount(e) >= n).length; return `<li><span><b>${t}</b><small>${d}</small></span><strong>${c} من ${l.length}</strong><i><u style="width:${c / l.length * 100}%"></u></i></li>`; }).join('')}</ol>
      <button class="enter shine" data-a="go" data-sec="${sec}">فتح القسم ${name}</button>${quick(sec)}</section>`;
  };
  const due = all.filter(e => { const d = dueOf(e); return d && d <= today(); }).sort((a, b) => dueOf(a) < dueOf(b) ? -1 : 1).slice(0, 8);
  const how = [['أضف المواد', 'المادة ومعلمها وتاريخ اختبارها، مرة واحدة في بداية الفترة.'], ['اعتمد كل خطوة عند إنجازها', 'لكل مادة 14 خطوة، من تكليف المعلم بوضع الأسئلة حتى إغلاق الدرجات في نور.'], ['تابع المتأخر', 'المنصة تنبهك إلى كل مادة تجاوزت موعد خطوتها.']];
  const soon = all.filter(e => e.date && e.date >= today()).sort(byDate).slice(0, 14), tick = soon.map(e => `<span>${h(e.subject)}، ${place(e)}<em>${wday(e.date)} ${greg(e.date)}</em></span>`).join('');
  const cards = `${next ? `<button class="fcard c1" data-a="exam" data-id="${h(next.id)}"><i>${icon(4)}</i><span><b>الاختبار القادم</b><small>${h(next.subject)}، ${h(next.grade)}</small></span></button>` : ''}${last ? `<div class="fcard c2"><i>${icon(8)}</i><span><b>${last.action === 'undo' ? 'تراجع' : 'اعتماد'}: ${ST[last.step - 1][0]}</b><small>${h(last.subject)}، ${h(last.grade)}</small></span></div>` : ''}${all.length ? `<div class="fcard c3"><i>${icon(13)}</i><span><b><span data-n="${P}">${P}</span>% من الطريق</b><small>${steps} خطوة من ${all.length * 14}</small></span></div>` : ''}`;
  return `${demoBar()}<header class="bar hbar"><span class="brand"><img src="assets/logo.png?v=4" alt="شعار مجموعة المشكاة التعليمية"><span>${h(S.settings.school)}</span></span>${tools()}</header>
  <section class="hero"><div class="htext"><p class="badge"><i></i>${h(S.settings.term)} ${h(S.settings.year)}هـ</p>
    <h1>متابعة اختبارات<br><span class="gold">مشكاة الشعلة</span></h1><p class="typed" data-type="${h(JSON.stringify(due.length ? due.map(e => `${ST[doneCount(e)][0]}: ${e.subject}، ${e.grade}`) : ST.map(s => s[1])))}"><span></span></p>
    <p class="hdesc">من وضع الأسئلة حتى إغلاق الدرجات في نور: 14 خطوة لكل مادة، وكل خطوة باسم من اعتمدها ووقتها.</p>
    <div class="hbtns"><button class="cta gold-b shine" data-a="go" data-sec="mid">القسم المتوسط</button><button class="cta red-b shine" data-a="go" data-sec="sec">القسم الثانوي</button></div>
    ${next ? `<div class="count" data-to="${startOf(next)}" role="timer" aria-label="الوقت المتبقي على الاختبار القادم"><p>يبدأ أقرب اختبار بعد</p><div>${['يوم', 'ساعة', 'دقيقة', 'ثانية'].map(x => `<span><b>0</b><small>${x}</small></span>`).join('')}</div></div>` : ''}
    <dl class="hstats"><div><dd data-n="${all.length}">${all.length}</dd><dt>مادة اختبار</dt></div><div><dd data-n="${steps}">${steps}</dd><dt>خطوة أُنجزت</dt></div>${teachers ? `<div><dd data-n="${teachers}">${teachers}</dd><dt>معلمًا في الكنترول</dt></div>` : ''}<div><dd data-n="${(S.lib.files || []).length}">${(S.lib.files || []).length}</dd><dt>ملف كنترول</dt></div></dl></div>${orbit(cards)}</section>
  ${soon.length ? `<div class="ticker" aria-label="الاختبارات القادمة"><div class="tk">${[0, 1].map(k => `<div ${k ? 'aria-hidden="true"' : ''}>${soon.length < 6 ? tick + tick + tick : tick}</div>`).join('')}</div></div>` : ''}
  <main class="home-main"><div class="gates">${panel('mid')}${panel('sec')}</div>
    <section class="road"><h2 class="rv">رحلة ورقة الاختبار</h2><p class="rv">مرّر للأسفل وتابع الورقة وهي تعبر المحطات الأربع عشرة.</p>${road()}</section>
    <div class="sheet ${all.length ? 'two' : ''}">${all.length ? `<section class="rv"><h2>مطلوب اليوم في القسمين</h2>${due.length ? `<ul class="rows">${due.map(e => { const n = doneCount(e) + 1; return `<li><button class="rowmain" data-a="exam" data-id="${h(e.id)}"><i style="--c:${col(n)}">${n}</i><span><b>${h(e.subject)}، ${place(e)}</b><small>الخطوة المطلوبة: ${ST[n - 1][1]}</small></span></button><span class="due ${isLate(e) ? 'late' : ''}">${dueText(e)}</span></li>`; }).join('')}</ul>` : `<p class="quiet">لا يوجد شيء مطلوب اليوم ولا مواد متأخرة. القادم:</p><ul class="rows">${all.filter(e => dueOf(e) > today()).sort((a, b) => dueOf(a) < dueOf(b) ? -1 : 1).slice(0, 5).map(e => { const n = doneCount(e) + 1; return `<li><button class="rowmain" data-a="exam" data-id="${h(e.id)}"><i style="--c:${col(n)}">${n}</i><span><b>${h(e.subject)}، ${place(e)}</b><small>${ST[n - 1][1]}</small></span></button><span class="due">${dueText(e)}</span></li>`; }).join('')}</ul>`}</section>` : ''}
      <section class="rv"><h2>كيف تعمل المنصة؟</h2><ol class="how">${how.map(([t, d], i) => `<li><i>${i + 1}</i><span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ol></section></div></main>
  <footer class="foot"><span>${h(S.settings.school)}</span>${S.settings.director ? `<span>مدير المدرسة ورئيس لجنة التحصيل الدراسي: ${h(S.settings.director)}</span>` : ''}</footer>`;
}
/* الطريق: مسار متعرج عليه المحطات، وورقة تتحرك مع التمرير */
function road() {
  const pts = ST.map((_, i) => { const row = Math.floor(i / 5), k = i % 5, x = row % 2 ? 100 + k * 250 : 1100 - k * 250; return [i > 9 ? 1100 - (i - 10) * 333 : x, 90 + row * 190]; });
  let d = `M${pts[0]}`; pts.slice(1).forEach(([x, y], i) => { const [a, b] = pts[i]; d += b === y ? `L${x} ${y}` : `C${a + (a > 600 ? 130 : -130)} ${b} ${x + (x > 600 ? 130 : -130)} ${y} ${x} ${y}`; });
  const all = S.exams;
  return `<div class="roadbox"><svg viewBox="0 0 1200 560" aria-hidden="true"><path class="rd0" d="${d}"/><path class="rd1" d="${d}" pathLength="1"/><path class="rd2" d="${d}"/><g class="paper"><path d="M-19 -25H9L19 -15V25H-19Z"/><path class="ln" d="M-11 -8H11M-11 1H11M-11 10H3"/></g></svg><ol>${ST.map((s, i) => { const c = all.filter(e => doneCount(e) > i).length; return `<li style="--c:${s[2]};left:${pts[i][0] / 12}%;top:${pts[i][1] / 5.6}%"><i>${icon(i + 1)}</i><b>${s[0]}</b>${all.length ? `<small>${c} من ${all.length}</small>` : ''}</li>`; }).join('')}</ol></div>`;
}
const demoBar = () => LIVE ? '' : `<p class="demo">نسخة عرض: المواد والمعلمون والتواريخ هنا تجريبية، والتعديل يُحفظ على جهازك فقط. <button data-a="reset">إعادة البيانات</button></p>`;
const tools = () => `<nav class="tools" aria-label="أدوات">${isAdmin() ? '<button data-a="admin">الإدارة</button>' : ''}<button data-a="show">شاشة العرض</button>${LIVE ? `<button data-a="out" title="${h(S.user.email)}">خروج</button>` : ''}</nav>`;

function section() {
  const sec = V.sec, all = examsOf(sec), list = all.filter(e => !V.grade || e.grade === V.grade);
  const late = list.filter(isLate).length, steps = list.reduce((a, e) => a + doneCount(e), 0);
  const other = sec === 'mid' ? 'sec' : 'mid';
  const body = ['files', 'halls', 'assign', 'pupils', 'daily', 'marks'].includes(V.tab) ? `<main class="sheet">${{ files, halls, assign, pupils, daily, marks }[V.tab]()}</main>` : !all.length ? empty() : V.tab === 'wheel' || V.show ? '' : `<main class="sheet">${{ tracks, dates, recv, log: logView }[V.tab](list)}</main>`;
  return `${demoBar()}<header class="bar"><button class="brand" data-a="home" aria-label="الشاشة الرئيسة"><img src="assets/logo.png?v=4" alt=""><span>${h(S.settings.school)}</span></button>
    <div class="swap" role="group" aria-label="القسم"><button aria-pressed="${sec === 'mid'}" data-a="go" data-sec="mid">المتوسط</button><button aria-pressed="${sec === 'sec'}" data-a="go" data-sec="sec">الثانوي</button></div>${tools()}</header>
  <section class="field"><div class="fieldtop"><div><h1>${V.show ? `اختبارات القسم ${SEC[sec].name}` : `القسم ${SEC[sec].name}`}</h1>
    <p>${all.length ? `أُنجزت ${steps} خطوة من ${list.length * 14}${late ? `، و<b class="late">${nLate(late)}</b>` : '، والسير في موعده'}` : `${h(S.settings.term)} ${h(S.settings.year)}هـ`}</p></div>
    ${V.show ? `<div class="clock" id="clock"></div><button class="ghost" data-a="unshow">إنهاء العرض</button>` : `<div class="chips" role="group" aria-label="الصف"><button data-a="grade" data-g="" aria-pressed="${!V.grade}">كل الصفوف</button>${SEC[sec].grades.map(g => `<button data-a="grade" data-g="${h(g)}" aria-pressed="${V.grade === g}">${g.split(' ')[0]}</button>`).join('')}</div>`}</div>
    ${V.show ? '' : `<nav class="tabs" aria-label="العرض">${TABS.map(([k, t]) => `<button data-a="tab" data-t="${k}" ${V.tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TIC[k]}"/></svg><span>${t}</span></button>`).join('')}</nav>`}
    ${all.length && (V.tab === 'wheel' || V.show) ? wheel(list) : ''}</section>
  ${body}${all.length && V.tab === 'wheel' && !V.show ? `<main class="sheet two">${nowList(list)}${dayList(list)}</main>` : ''}
  <footer class="foot"><span>${h(S.settings.school)}</span>${S.settings.director ? `<span>مدير المدرسة ورئيس لجنة التحصيل الدراسي: ${h(S.settings.director)}</span>` : ''}</footer>`;
}
const empty = () => `<main class="sheet"><div class="empty"><h2>أضف مواد القسم ${SEC[V.sec].name} لتبدأ المتابعة</h2><p>الصق جدول الاختبارات من Excel دفعة واحدة، أو أضف مادة مادة.</p>${isAdmin() ? '<button class="btn" data-a="bulk">إضافة مواد صف كامل</button> <button class="btn line" data-a="new">إضافة مادة واحدة</button>' : '<p>إضافة المواد من صلاحية مدير المنصة.</p>'}</div></main>`;

/* ---------- العجلة ---------- */
const W = 1200, H = 760, CX = 600, CY = 380;
const SPOTS = [[215, -308], [0, -316], [-215, -308], [-402, -205], [-505, -70], [-505, 74], [-402, 210], [-215, 308], [0, 316], [215, 308], [402, 210], [505, 74], [505, -70], [402, -205]];
const spot = n => [CX + SPOTS[n - 1][0], CY + SPOTS[n - 1][1]];
function wheel(list) {
  const passed = ST.map((_, i) => list.filter(e => doneCount(e) > i).length);
  const wait = ST.map((_, i) => list.filter(e => doneCount(e) === i));
  const N = list.length || 1, p = pct(list), C = 2 * Math.PI * 146;
  let rays = '', toks = '', cards = '';
  ST.forEach((s, i) => {
    const [x, y] = spot(i + 1), dx = x - CX, dy = y - CY, D = Math.hypot(dx, dy), ux = dx / D, uy = dy / D;
    const R = 160, r2 = D - 30;
    const wedge = (r, cls) => { const a = 8, b = 8 + (r - R) * .1, q = (rr, w) => `${(CX + ux * rr - uy * w).toFixed(1)} ${(CY + uy * rr + ux * w).toFixed(1)}`; return `<path class="${cls}" style="--c:${s[2]}" d="M${q(R, a)}L${q(r, b)}L${q(r, -b)}L${q(R, -a)}Z"/>`; };
    rays += wedge(r2, 'ray0') + (passed[i] ? wedge(R + (r2 - R) * passed[i] / N, 'ray1') : '') + `<path class="flow" style="--i:${i}" d="M${CX + ux * R} ${CY + uy * R}L${CX + ux * r2} ${CY + uy * r2}"/>`;
    wait[i].slice(0, 6).forEach((e, k) => {
      const rr = 178 + Math.floor(k / 2) * 25, w = (k % 2 ? 1 : -1) * (wait[i].length > 1 ? 10 : 0);
      toks += `<g class="tok ${isLate(e) ? 'islate' : ''}" data-id="${h(e.id)}" data-x="${(CX + ux * rr - uy * w).toFixed(1)}" data-y="${(CY + uy * rr + ux * w).toFixed(1)}"><title>${h(e.subject)}، ${h(e.grade)}</title><path d="M-7 -9H3L7 -5V9H-7Z"/><path class="ln" d="M-4 -2H4M-4 2H4M-4 6H1"/></g>`;
    });
    const lt = wait[i].filter(isLate).length;
    cards += `<button class="card" data-w="${wait[i].length}" style="--c:${s[2]};--i:${i};left:${x / W * 100}%;top:${y / H * 100}%" data-a="station" data-n="${i + 1}"><i>${i + 1}</i><b>${icon(i + 1)}${s[0]}</b><span class="cdesc">${s[1]}</span><span class="cnum">عبرها ${passed[i]} من ${list.length}${lt ? ` <em>${lt} متأخرة</em>` : ''}</span></button>`;
  });
  return `<div class="wheel"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><g>${rays}</g><circle cx="${CX}" cy="${CY}" r="158" class="ringd"/><circle cx="${CX}" cy="${CY}" r="146" class="ring0"/><circle cx="${CX}" cy="${CY}" r="146" class="ring1" stroke-dasharray="${C * p / 100} ${C}" transform="rotate(-90 ${CX} ${CY}) scale(1 1)"/><circle cx="${CX}" cy="${CY}" r="134" fill="#fff"/><g>${toks}</g></svg>
    <div class="core">${emblem()}<strong><span data-n="${p}">${p}</span>%</strong></div>${cards}</div>
    <p class="hint">كل ورقة على الشعاع مادة تنتظر هذه المحطة، والورقة الصفراء متأخرة. طول الشعاع يبيّن كم مادة عبرت.</p>`;
}
const tokenSpots = () => { const m = {}; document.querySelectorAll('.tok').forEach(t => m[t.dataset.id] = t.style.transform); return m; };
function moveTokens(old) {
  const ts = [...document.querySelectorAll('.tok')], to = t => `translate(${t.dataset.x}px,${t.dataset.y}px)`;
  ts.forEach(t => { t.style.transition = 'none'; t.style.transform = old[t.dataset.id] || to(t); });
  if (ts.length) document.body.getBoundingClientRect();
  ts.forEach(t => { t.style.transition = ''; t.style.transform = to(t); });
}

/* ---------- القوائم ---------- */
const dueText = e => { const d = dueOf(e); if (!d) return 'بلا تاريخ'; const n = Math.round((fromIso(d) - fromIso(today())) / 864e5); return n < 0 ? `متأخرة ${count(-n, 'يومًا', 'يومين', 'أيام', 'يومًا')}` : n === 0 ? 'اليوم' : n === 1 ? 'غدًا' : `خلال ${count(n, '', 'يومين', 'أيام', 'يومًا')}`; };
const place = e => `${h(e.grade)}${e.track ? `، ${h(e.track)}` : ''}`;
function nowList(list) {
  const l = list.filter(e => doneCount(e) < 14 && e.date).sort((a, b) => dueOf(a) < dueOf(b) ? -1 : dueOf(a) > dueOf(b) ? 1 : 0).slice(0, 7);
  return `<section><h2>المطلوب الآن</h2>${l.length ? `<ul class="rows">${l.map(e => {
    const n = doneCount(e) + 1;
    return `<li><button class="rowmain" data-a="exam" data-id="${h(e.id)}"><i style="--c:${col(n)}">${n}</i><span><b>${h(e.subject)}</b><small>${place(e)}. ${ST[n - 1][1]}</small></span></button><span class="due ${isLate(e) ? 'late' : ''}">${dueText(e)}</span>${canEdit(e.section) ? `<button class="mini" data-a="ok" data-id="${h(e.id)}" data-n="${n}">اعتماد</button>` : ''}</li>`;
  }).join('')}</ul>` : '<p class="quiet">لا خطوات معلّقة لها موعد.</p>'}</section>`;
}
function dayList(list) {
  const day = list.map(e => e.date).filter(d => d && d >= today()).sort()[0];
  const l = list.filter(e => e.date === day);
  return `<section><h2>${!day ? 'الاختبار القادم' : day === today() ? 'اختبارات اليوم' : 'الاختبار القادم'}</h2>${!day ? '<p class="quiet">لا اختبارات قادمة في الجدول.</p>' : `<div class="day"><p class="dayname">${wday(day)}<small>${hij(day)}، ${greg(day)}</small></p>${l.map(e => `<button class="slot" data-a="exam" data-id="${h(e.id)}"><b>${h(e.subject)}</b><small>${place(e)}، الفترة ${e.period == 2 ? 'الثانية' : 'الأولى'}</small>${e.time ? `<small class="time" dir="ltr">${h(e.time)}</small>` : ''}</button>`).join('')}</div>`}</section>`;
}
function tracks(list) {
  return `<div class="sheethead"><h2>خط سير كل مادة</h2><div class="acts">${isAdmin() ? '<button class="btn" data-a="bulk">إضافة مواد صف</button><button class="btn line" data-a="new">إضافة مادة</button>' : ''}${PREVIEW ? '' : '<button class="btn line" data-a="print">طباعة التقرير</button>'}</div></div>
  <p class="printhead">تقرير سير اختبارات القسم ${SEC[V.sec].name}، ${h(S.settings.term)} ${h(S.settings.year)}هـ. ${h(schoolOf(V.sec))}. ${hij(today())}</p>
  <div class="trow thead" aria-hidden="true"><span></span><span class="track">${ST.map((s, i) => `<i style="--c:${s[2]}" class="on">${i + 1}</i>`).join('')}</span><span></span></div>
  ${SEC[V.sec].grades.filter(g => !V.grade || g === V.grade).map(g => {
    const l = list.filter(e => e.grade === g).sort(byDate); if (!l.length) return '';
    return `<section class="grade"><h3>${g}<small>${pct(l)}%</small></h3>${l.map(e => { const n = doneCount(e); return `<button class="trow" data-a="exam" data-id="${h(e.id)}"><span class="tname"><b>${h(e.subject)}</b><small>${[h(e.track), h(e.teacher)].filter(Boolean).join('، ')}</small></span><span class="track" role="img" aria-label="أُنجز ${n} من 14">${ST.map((s, i) => `<i style="--c:${s[2]}" class="${i < n ? 'on' : i === n ? (isLate(e) ? 'nx bad' : 'nx') : ''}"></i>`).join('')}</span><span class="tnow">${n === 14 ? 'اكتملت' : ST[n][0]}${isLate(e) ? `<small class="late">${dueText(e)}</small>` : ''}</span></button>`; }).join('')}</section>`;
  }).join('')}
  <p class="sign">مدير المدرسة ورئيس لجنة التحصيل الدراسي<br><b>${h(S.settings.director)}</b><br>التوقيع: ............................</p>`;
}
/* كشاف استلام الاختبارات: ما سلّمه المعلم من كل مادة. يُحفظ مع خطوات المادة (steps.rec) فيكتبه من يعتمد الخطوات */
const RC = [['a', 'أساسي'], ['aa', 'إجابة الأساسي'], ['b', 'بديل'], ['ba', 'إجابة البديل'], ['m', 'جدول المواصفات'], ['r', 'دور ثانٍ'], ['ra', 'إجابة الدور الثاني']];
const central = e => /مركزي/.test(e.subject);
const recOf = e => (e.steps && e.steps.rec) || {};
const recNeed = e => RC.filter(([k]) => !(central(e) && (k === 'a' || k === 'aa')));
const recGot = e => recNeed(e).filter(([k]) => recOf(e)[k]).length;
const recFull = e => recGot(e) === recNeed(e).length;
const PAPER = 46; // رقم صورة الكشاف الورقي
function recv(list) {
  const l = [...list].sort((a, b) => byDate(a, b) || a.grade.localeCompare(b.grade)), none = l.filter(e => !recGot(e) && doneCount(e) < 2), part = l.filter(e => recGot(e) && !recFull(e)), wait = l.filter(e => recFull(e) && doneCount(e) < 2), ed = canEdit(V.sec);
  const state = e => doneCount(e) >= 3 && (recFull(e) || !recGot(e)) ? ['ok', 'اعتُمد الاستلام والتصوير'] : doneCount(e) >= 2 ? (recFull(e) || !recGot(e) ? ['ok', 'اعتُمد الاستلام'] : ['part', 'اعتُمد وينقصه شيء']) : recFull(e) ? ['full', 'اكتمل، ينتظر الاعتماد'] : recGot(e) ? ['part', `ناقص ${recNeed(e).length - recGot(e)}`] : ['none', 'لم يُسلَّم'];
  const who = e => `<li><b>${h(e.teacher || 'بلا معلم')}</b>: ${h(e.subject)}، ${h(e.grade)}${e.date ? `، اختبارها ${wday(e.date)} ${greg(e.date)}` : ''}`;
  return `<div class="sheethead"><h2>كشاف استلام الاختبارات<small>${ed ? 'اضغط كل ورقة تستلمها من المعلم، ثم اعتمد الاستلام. وعند رجوعها من التصوير اضغط «استُلمت من التصوير».' : 'ما استُلم من كل معلم.'}</small></h2><div class="acts">${ed && wait.length > 1 ? `<button class="btn" data-a="recall">اعتماد كل المكتمل (${wait.length})</button>` : ''}<button class="btn line" data-a="scan" data-p="${PAPER}">الكشاف الورقي</button>${PREVIEW ? '' : '<button class="btn line" data-a="print">طباعة الكشاف</button>'}</div></div>
  ${none.length || part.length ? `<div class="review"><h3>المتبقي</h3><ul>${none.map(e => `${who(e)}. لم يُسلَّم شيء</li>`).join('')}${part.map(e => `${who(e)}. ينقصها ${recNeed(e).filter(([k]) => !recOf(e)[k]).map(x => x[1]).join('، ')}</li>`).join('')}</ul></div>` : ''}
  <div class="recs">${l.map(e => { const c = recOf(e), [k, t] = state(e), n = doneCount(e); return `<section class="rec is-${k}"><header><button class="rowmain" data-a="exam" data-id="${h(e.id)}"><span><b>${h(e.teacher || 'بلا معلم')}</b><small>${h(e.subject)}، ${h(e.grade)}${e.date ? `<br>${wday(e.date)} ${greg(e.date)}` : ''}</small></span></button><em>${t}</em></header>
    <div class="ticks" role="group" aria-label="أوراق ${h(e.subject)}، ${h(e.grade)}">${RC.map(([x, w]) => central(e) && (x === 'a' || x === 'aa') ? `<span class="pc cen">${w}: مركزي</span>` : `<button class="pc" data-a="rec" data-id="${h(e.id)}" data-x="${x}" aria-pressed="${!!c[x]}" ${ed ? '' : 'disabled'}>${w}</button>`).join('')}<button class="pc copy" data-a="rec" data-id="${h(e.id)}" data-x="cp" aria-pressed="${!!c.cp}" ${ed ? '' : 'disabled'}>استُلمت من التصوير</button></div>
    ${c.note ? `<p class="rnote">${h(c.note)}</p>` : ''}${c.by ? `<p class="small">آخر تسجيل: ${h(c.by)}، ${stamp(c.at)}</p>` : ''}
    ${ed ? `<div class="acts">${n < 2 && recFull(e) ? `<button class="mini" data-a="ok" data-id="${h(e.id)}" data-n="${c.cp ? 3 : 2}">${c.cp ? 'اعتماد الاستلام والتصوير' : 'اعتماد الاستلام'}</button>` : ''}${n === 2 && c.cp ? `<button class="mini" data-a="ok" data-id="${h(e.id)}" data-n="3">اعتماد التصوير</button>` : ''}${recFull(e) ? '' : `<button class="mini line" data-a="recfull" data-id="${h(e.id)}">استلمت الكل</button>`}<button class="mini line" data-a="recnote" data-id="${h(e.id)}">${c.note ? 'تعديل الملحوظة' : 'ملحوظة'}</button></div>` : ''}</section>`; }).join('')}</div>
  <div class="recprint"><h2>كشاف استلام الاختبارات النهائية، القسم ${SEC[V.sec].name}، ${h(S.settings.term)} ${h(S.settings.year)}هـ</h2><p>${h(schoolOf(V.sec))}، ${hij(today())}</p><table><thead><tr><th>م</th><th>المعلم</th><th>المادة</th>${RC.map(x => `<th>${x[1]}</th>`).join('')}<th>من التصوير</th><th>ملحوظات</th></tr></thead><tbody>${l.map((e, i) => `<tr><td>${i + 1}</td><td>${h(e.teacher)}</td><td>${h(e.subject)}، ${h(e.grade)}</td>${RC.map(([k]) => `<td>${central(e) && (k === 'a' || k === 'aa') ? 'مركزي' : recOf(e)[k] ? '✓' : ''}</td>`).join('')}<td>${recOf(e).cp ? '✓' : ''}</td><td>${h(recOf(e).note || '')}</td></tr>`).join('')}</tbody></table><p class="sign">مدير المدرسة<br><b>${h(S.settings.director)}</b><br>التوقيع: ............................</p></div>`;
}
const setRec = (id, p) => store.setRec(id, p).catch(e => { console.error(e); toast(errText(e), true); });
const schoolOf = sec => S.settings.school.replace('متوسطة وثانوية', sec === 'sec' ? 'ثانوية' : 'متوسطة'); // اسم القسم في المطبوعات
const byDate = (a, b) => (a.date || '9').localeCompare(b.date || '9') || a.period - b.period;
function dates(list) {
  const days = [...new Set(list.map(e => e.date || ''))].sort((a, b) => (a || '9').localeCompare(b || '9'));
  return `<div class="sheethead"><h2>جدول الاختبارات</h2></div><div class="days">${days.map(d => `<section class="day ${d === today() ? 'istoday' : ''}"><p class="dayname">${d ? wday(d) : 'بلا تاريخ'}${d ? `<small>${hij(d)}، ${greg(d)}</small>` : ''}</p>${list.filter(e => (e.date || '') === d).sort(byDate).map(e => `<button class="slot" data-a="exam" data-id="${h(e.id)}"><b>${h(e.subject)}</b><small>${place(e)}، الفترة ${e.period == 2 ? 'الثانية' : 'الأولى'}</small>${e.time ? `<small class="time" dir="ltr">${h(e.time)}</small>` : ''}<span class="bar14"><i style="width:${doneCount(e) / 14 * 100}%"></i></span></button>`).join('')}</section>`).join('')}</div>`;
}
function logView(list) {
  const ids = new Set(list.map(e => e.id));
  const l = S.log.filter(x => x.section === V.sec && ids.has(x.examId)).sort((a, b) => b.at - a.at).slice(0, 80);
  return `<div class="sheethead"><h2>آخر الحركات</h2></div>${l.length ? `<ul class="rows log">${l.map(x => `<li><i style="--c:${col(x.step)}">${x.step}</i><span><b>${h(x.by)}</b> ${x.action === 'undo' ? 'تراجع عن' : 'اعتمد'} «${ST[x.step - 1][0]}» لمادة ${h(x.subject)}<small>${h(x.grade)}</small></span><time>${stamp(x.at)}</time></li>`).join('')}</ul>` : '<p class="quiet">تظهر هنا كل خطوة يعتمدها الفريق، باسم من اعتمدها ووقتها.</p>'}`;
}

/* ---------- اللجان والملفات (محفوظة في قاعدة البيانات لا في الكود) ---------- */
const CATS = ['المحاضر', 'الكشوفات', 'النماذج', 'التعهدات', 'اللجان والتنظيم', 'الملصقات', 'أغلفة السجلات'];
const KN = { mid: 'متوسط', sec: 'ثانوي', all: 'الكل' };
const okUrl = u => /^https:\/\//.test(u) || /^forms\/[\w.-]+$/.test(u);
const link = u => okUrl(u) ? h(u) : '#';
const filesOf = sec => (S.lib.files || []).filter(f => f.k === sec || f.k === 'all');
const fileRow = f => `<li data-find="${h(`${f.n} ${f.c}`)}"><a href="${link(f.u)}" ${f.u.startsWith('forms/') ? `download="${h(f.n)}${h(f.u.slice(f.u.lastIndexOf('.')))}"` : 'target="_blank" rel="noopener"'}><em class="ft ft-${h(f.u.slice(f.u.lastIndexOf('.') + 1, f.u.lastIndexOf('.') + 5).replace(/\W/g, ''))}" aria-hidden="true">${{ docx: 'W', pptx: 'P', xlsx: 'X' }[f.u.slice(f.u.lastIndexOf('.') + 1)] || '↗'}</em><b>${h(f.n)}</b></a>${f.s.length ? `<small>${f.s.length > 1 ? 'الخطوتان' : 'الخطوة'} ${f.s.map(n => `${n} (${ST[n - 1][0]})`).join(' و')}</small>` : ''}</li>`;
function files() {
  const l = filesOf(V.sec), cats = [...new Set([...CATS, ...l.map(f => f.c)])].filter(c => l.some(f => f.c === c));
  const edit = isAdmin() ? '<button class="btn line" data-a="lib" data-k="files">تعديل القائمة</button>' : '';
  if (!l.length) return `<div class="sheethead"><h2>ملفات الكنترول</h2>${edit}</div><p class="quiet">لم تُضف ملفات بعد.</p>`;
  return `<div class="sheethead"><h2>ملفات الكنترول<small>${l.length} ملفًا للقسم ${SEC[V.sec].name}. اضغط اسم الملف لتنزيله.</small></h2><div class="acts"><input id="find" type="search" placeholder="ابحث باسم الملف" aria-label="ابحث باسم الملف">${edit}</div></div>
    <div class="cats">${cats.map(c => { const g = l.filter(f => f.c === c); return `<section class="cat"><h3>${h(c)}<small>${g.length}</small></h3><ul>${g.map(fileRow).join('')}</ul></section>`; }).join('')}</div><p class="quiet" id="nofind" hidden>لا يوجد ملف بهذا الاسم.</p>`;
}
function halls() {
  const l = S.lib['halls' + V.sec] || [], t = S.lib['team' + V.sec] || [], cols = SEC[V.sec].grades, tot = c => cols.reduce((a, _, i) => a + (c[i] || 0), 0), sum = i => l.reduce((a, x) => a + (x.c[i] || 0), 0), all = l.reduce((a, x) => a + tot(x.c), 0), teams = [...new Set(t.map(x => x.t))];
  const btn = (k, x) => isAdmin() ? `<button class="btn line" data-a="lib" data-k="${k}">${x}</button>` : '';
  return `<div class="sheethead"><h2>فرق العمل</h2>${btn('team' + V.sec, 'تعديل الفرق')}</div>${teams.length ? `<div class="teams asg">${teams.map(n => { const m = t.filter(x => x.t === n); return `<section><h3>${h(n)}</h3><ul>${m.map(x => `<li><b>${h(x.n)}</b><small>${h(x.r)}${x.w ? `، ${h(x.w)}` : ''}</small></li>`).join('')}</ul>${scanBtn((m.find(x => x.p) || {}).p, 'عرض قرار التشكيل')}</section>`; }).join('')}</div>` : '<p class="quiet">لم تُضف فرق العمل بعد.</p>'}
  <div class="sheethead gap"><h2>لجان الاختبار${l.length ? `<small>${count(l.length, 'لجنة واحدة', 'لجنتان', 'لجان', 'لجنة')}، ${all} طالبًا</small>` : ''}</h2>${btn('halls' + V.sec, 'تعديل اللجان')}</div>${l.length ? `<div class="scroll"><table><thead><tr><th>اللجنة</th><th>المقر</th>${cols.map(g => `<th>${g.split(' ')[0]}</th>`).join('')}<th>المجموع</th></tr></thead><tbody>${l.map(x => `<tr><th>${h(x.no)}</th><td>${h(x.place)}</td>${cols.map((_, i) => `<td>${h(x.c[i] || 0)}</td>`).join('')}<td><b>${tot(x.c)}</b></td></tr>`).join('')}</tbody><tfoot><tr><th>المجموع</th><td></td>${cols.map((_, i) => `<td>${sum(i)}</td>`).join('')}<td>${all}</td></tr></tfoot></table></div>` : '<p class="quiet">لم تُضف اللجان بعد.</p>'}`;
}
/* الطلاب: من لجنة كل طالب، وغياب كل اختبار. القائمة في قاعدة البيانات لأعضاء المنصة فقط، والغياب يُحفظ مع خطوات المادة (steps.abs) */
const norm = s => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْ]/g, '').replace(/عبد ال/g, 'عبدال').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const absOf = e => (e.steps && e.steps.abs) || {};
const sessOf = e => `${e.date}/${e.period}`;
const sessions = () => [...new Map(examsOf(V.sec).filter(e => e.date).sort(byDate).map(e => [sessOf(e), e])).keys()].sort();
const pupilHit = (x, q) => !q || q.split(/\s+/).every(w => norm(`${x.n} ${x.s}`).includes(w));
function pupils() {
  const all = S.lib['pupils' + V.sec] || [], hs = S.lib['halls' + V.sec] || [], ed = canEdit(V.sec), edit = isAdmin() ? `<button class="btn line" data-a="lib" data-k="pupils${V.sec}">تعديل الطلاب</button>` : '';
  if (!all.length) return `<div class="sheethead"><h2>الطلاب والغياب</h2>${edit}</div><p class="quiet">لم تُضف أسماء طلاب القسم ${SEC[V.sec].name} بعد.</p>`;
  const ss = sessions(), se = ss.includes(V.sess) ? V.sess : ss.find(x => x.slice(0, 10) >= today()) || ss[ss.length - 1] || '', ex = se ? examsOf(V.sec).filter(e => sessOf(e) === se) : [], exOf = x => ex.find(e => e.grade === x.g), multi = ss.some((x, i) => i && x.slice(0, 10) === ss[i - 1].slice(0, 10));
  V.sess = se;
  const l = all.filter(x => !V.grade || x.g === V.grade), q = norm((V.q || '').trim()), nos = [...new Set(all.map(x => x.h))].sort((a, b) => a - b), gone = l.filter(x => { const e = exOf(x), a = e && absOf(e)[x.s]; return a && !a.l; });
  const lates = l.filter(x => { const e = exOf(x), a = e && absOf(e)[x.s]; return a && a.l; });
  const row = x => { const e = exOf(x), m = e && absOf(e)[x.s], a = m && !m.l, t = m ? (m.l ? 'متأخر' : 'غائب') : 'حاضر'; return `<li data-find="${h(norm(`${x.n} ${x.s}`))}" class="${a ? 'gone' : m ? 'late' : ''}" ${pupilHit(x, q) ? '' : 'hidden'}><span><b>${h(x.n)}</b><small>${h(x.s)}، ${h(x.g.split(' ')[0])}</small></span>${!e ? '<em>لا اختبار له</em>' : ed ? `<button class="ab" data-a="abs" data-id="${h(e.id)}" data-s="${h(x.s)}" data-st="${m ? (m.l ? 2 : 1) : 0}" aria-label="${h(x.n)}: ${t}">${t}</button>` : `<em>${m ? t : ''}</em>`}</li>`; };
  return `<div class="sheethead"><h2>الطلاب والغياب<small>${l.length} طالبًا في ${count(nos.length, 'لجنة واحدة', 'لجنتين', 'لجان', 'لجنة')}. ابحث عن أي طالب لتعرف لجنته.</small></h2>${edit}</div>
  <input id="pfind" type="search" placeholder="اسم الطالب أو رقم الجلوس" aria-label="ابحث باسم الطالب أو رقم الجلوس" autocomplete="off" value="${h(V.q || '')}">
  ${ss.length ? `<div class="sess" role="group" aria-label="اختبار الغياب">${ss.map(x => { const [d, p] = x.split('/'); return `<button data-a="sess" data-x="${x}" aria-pressed="${x === se}"><b>${wday(d)}</b><small>${greg(d)}${multi ? `، ${p === '2' ? 'الثانية' : 'الأولى'}` : ''}</small></button>`; }).join('')}</div>
  <div class="abssum" ${q ? 'hidden' : ''}><p><b>${gone.length ? `الغائبون: ${gone.length}` : 'لا غياب مسجل'}</b> في ${ex.filter(e => !V.grade || e.grade === V.grade).map(e => `${h(e.subject)} (${h(e.grade.split(' ')[0])})`).join('، ')}</p>${gone.length ? `<ul>${gone.map(x => `<li><b>${h(x.n)}</b> لجنة ${h(x.h)}، ${h(x.s)}، ${h(exOf(x).subject)}</li>`).join('')}</ul>` : ''}${lates.length ? `<p><b>المتأخرون: ${lates.length}</b></p><ul>${lates.map(x => `<li><b>${h(x.n)}</b> لجنة ${h(x.h)}، ${h(x.s)}، ${h(exOf(x).subject)}</li>`).join('')}</ul>` : ''}${ed ? '<p class="small">اضغط «حاضر» أمام الطالب مرة ليصبح «غائب»، ومرة ثانية ليصبح «متأخر».</p>' : ''}</div>` : ''}
  <p class="quiet" id="nopupil" hidden>لا يوجد طالب بهذا الاسم أو الرقم.</p>
  <div class="phalls">${nos.map(n => { const m = l.filter(x => x.h === n), hl = hs.find(x => String(x.no) === String(n)), a = m.filter(x => gone.includes(x)).length, hit = q && m.some(x => pupilHit(x, q)); return m.length ? `<details class="ph" data-h="${h(n)}" ${hit || (!q && V.open && V.open[V.sec + n]) ? 'open' : ''} ${q && !hit ? 'hidden' : ''}><summary><b>لجنة ${h(n)}</b><span>${hl ? h(hl.place) : ''}</span><em class="${a ? 'has' : ''}">${a ? `غائب ${a} من ${m.length}` : `${m.length} طالبًا`}</em></summary><ul>${m.map(row).join('')}</ul></details>` : ''; }).join('')}</div>`;
}
/* الاستمارة اليومية: نموذج إدارة المجمعات معبأً من المنصة. إجابات كل مادة في steps.day، وبيانات اليوم في steps.form لأول مواده */
const PRE = [['task', 'تكليف المعلمين رسمياً بوضع الأسئلة'], ['mix', 'تنوع الصفوف في القاعة باستثناء (ب)'], ['mins', 'إعداد محاضر أعمال الاختبارات'], ['rooms', 'تهيئة قاعات اختبارات الطلاب'], ['coms', 'تشكيل لجان الاختبارات'], ['obsl', 'إعداد كشوف بأسماء الملاحظين وتوقيعهم'], ['lists', 'إعداد قوائم الطلاب وإبرازها'], ['hq', 'تجهيز مقر لجان أعمال الاختبارات'], ['work', 'رصد درجات أعمال السنة لجميع المواد']];
const QS = [['obs', 'كفاية الملاحظين'], ['open', 'تفعيل محضر فتح المظاريف'], ['start', 'بدء الاختبار في موعده'], ['sign', 'توقيع الطلاب على كشوف المناداة بعد مضي نصف الوقت']];
const hijNum = d => { const q = {}; new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(fromIso(d)).forEach(x => q[x.type] = parseInt(x.value, 10)); return q; };
const daysOf = sec => [...new Set(examsOf(sec).map(e => e.date).filter(Boolean))].sort();
const dayExams = (sec, d) => examsOf(sec).filter(e => e.date === d).sort((a, b) => a.period - b.period || SEC[sec].grades.indexOf(a.grade) - SEC[sec].grades.indexOf(b.grade));
const formOf = l => (l.find(e => e.steps && e.steps.form) || { steps: {} }).steps.form || {};
const yn = v => v === 1 ? 'نعم' : v === 0 ? 'لا' : '';
function dayData(sec, d) {
  const l = dayExams(sec, d), f = formOf(l), all = examsOf(sec), pu = S.lib['pupils' + sec] || [], hs = S.lib['halls' + sec] || [], first = daysOf(sec)[0] === d;
  const auto = { task: all.length && all.every(e => doneCount(e) >= 1), mix: hs.length && hs.every(x => x.c.filter(Boolean).length > 1), coms: (S.lib['team' + sec] || []).length, lists: pu.length };
  const pre = Object.fromEntries(PRE.map(([k]) => [k, f.p && k in f.p ? (f.p[k] < 0 ? null : f.p[k]) : auto[k] ? 1 : null]));
  const rows = l.map(e => { const a = absOf(e), k = (e.steps && e.steps.day) || {}, m = Object.values(a), g = pu.filter(x => x.g === e.grade).length, late = m.filter(x => x.l).length, gone = m.length - late, att = !!k.att || m.length > 0; return { e, g, late, gone, att, here: g - gone, q: Object.fromEntries(QS.map(([x]) => [x, x in k ? (k[x] < 0 ? null : k[x]) : x === 'open' && doneCount(e) >= 4 ? 1 : null])) }; });
  const old = all.filter(e => e.date && e.date < d), n = s => old.filter(e => doneCount(e) >= s).length;
  return { l, f, first, pre, rows, old, prev: [8, 8, 9, 10, 14].map(n) };
}
function dform(sec, d, cls) {
  const x = dayData(sec, d), q = hijNum(d), per = p => { const r = x.rows.filter(y => (y.e.period === 2 ? 2 : 1) === p), n = Math.max(4, r.length); return Array.from({ length: n }, (_, i) => { const y = r[i]; return `<tr>${i ? '' : `<th rowspan="${n}">${p === 1 ? 'الأولى' : 'الثانية'}</th>`}${y ? `<td>${h(plain(y.e.subject))}</td><td>${h(y.e.grade.split(' ')[0])}</td><td>${y.att && y.g ? y.here : ''}</td><td>${y.att ? y.late : ''}</td><td>${y.att ? y.gone : ''}</td>${QS.map(([k]) => `<td>${yn(y.q[k])}</td>`).join('')}` : '<td></td>'.repeat(9)}</tr>`; }).join(''); };
  const N = x.old.length, notes = String(x.f.notes || '').slice(0, 330);
  return `<div class="dform ${cls}"><img src="assets/form-daily.jpg" alt=""><div class="dfin">
    <h2>استمارة متابعة سير الاختبارات<br>${h(S.settings.term)} للعام الدراسي ${h(S.settings.year)}هـ</h2>
    <h3>أولاً: بيانات أولية:</h3><table class="d1"><tr><th>المدرسة</th><th>المرحلة</th><th>اليوم</th><th>التاريخ</th></tr><tr><td>${h(schoolOf(sec))}</td><td>${sec === 'mid' ? 'المتوسطة' : 'الثانوية'}</td><td>${wday(d)}</td><td>${q.day} / ${q.month} / ${q.year}هـ</td></tr></table>
    <h3>ثانياً: متابعة أعمال ما قبل الاختبارات (تتم تعبئتها في اليوم الأول فقط):</h3><table class="d2"><tr>${'<th rowspan="2">العنصر</th><th colspan="2">مدى التنفيذ</th>'.repeat(3)}</tr><tr>${'<th>نعم</th><th>لا</th>'.repeat(3)}</tr>${[0, 3, 6].map(i => `<tr>${PRE.slice(i, i + 3).map(([k, t]) => `<td>${t}</td><td class="ck">${x.first && x.pre[k] === 1 ? '✓' : ''}</td><td class="ck">${x.first && x.pre[k] === 0 ? '✓' : ''}</td>`).join('')}</tr>`).join('')}</table>
    <h3>ثالثاً: متابعة سير الاختبارات:</h3><table class="d3"><tr><th rowspan="2">الفترة</th><th rowspan="2">المادة</th><th rowspan="2">الصف</th><th colspan="3">أعداد الطلاب</th>${QS.map(k => `<th rowspan="2">${k[1]}</th>`).join('')}</tr><tr><th>متقدمون</th><th>متأخرون</th><th>غائبون</th></tr>${per(1)}${per(2)}</table>
    <h3>رابعاً: متابعة اختبارات الأيام السابقة:</h3><table class="d4"><tr><th>العنصر</th><th colspan="5">مدى إنجاز الأعمال في المواد التي تم اختبارها سابقاً</th><th rowspan="2">ملاحظات</th></tr><tr><th>عدد المواد</th><th>التصحيح</th><th>المراجعة</th><th>الرصد</th><th>التدقيق</th><th>الاعتماد</th></tr><tr><td>${N || 'لا يوجد'}</td>${x.prev.map(n => `<td>${!N ? '-' : n === N ? 'مكتمل' : `${n} من ${N}`}</td>`).join('')}<td>${h(x.f.prevnote || '')}</td></tr></table>
    <h3>خامساً: ملحوظات وتوصيات:</h3><div class="dn">${h(notes)}</div>
    <div class="dsg"><p>اسم المدير / <b>${h(S.settings.director)}</b></p><p>اسم الزائر / <b>${h(x.f.visitor || '')}</b></p><p>التوقيع / <b></b></p><p>التوقيع / <b></b></p></div></div></div>`;
}
function daily() {
  const sec = V.sec, ds = daysOf(sec), ed = canEdit(sec); if (!ds.length) return '<p class="quiet">أضف تواريخ الاختبارات أولًا لتظهر الاستمارة.</p>';
  if (!ds.includes(V.day)) V.day = ds.find(d => d >= today()) || ds[ds.length - 1];
  const d = V.day, x = dayData(sec, d), o = sec === 'mid' ? 'sec' : 'mid', fid = (x.l.find(e => e.steps && e.steps.form) || x.l[0]).id, miss = [];
  const pair = (id, k, v, t) => `<div class="yn"><span>${t}</span><span role="group" aria-label="${t}">${[[1, 'نعم'], [0, 'لا']].map(([n, w]) => `<button data-a="ans" data-id="${h(id)}" data-k="${k}" data-v="${n}" aria-pressed="${v === n}" ${ed ? '' : 'disabled'}>${w}</button>`).join('')}</span></div>`;
  if (x.first && Object.values(x.pre).some(v => v === null)) miss.push('أعمال ما قبل الاختبارات');
  x.rows.forEach(y => { const m = []; if (!y.att) m.push('حصر الغياب'); QS.forEach(([k, t]) => { if (y.q[k] === null) m.push(t.split(' بعد ')[0]); }); if (m.length) miss.push(`${plain(y.e.subject)} (${y.e.grade.split(' ')[0]}): ${m.join('، ')}`); });
  const val = k => h(V.draft && V.draft[k + d + sec] !== undefined ? V.draft[k + d + sec] : x.f[k] || '');
  const other = daysOf(o).includes(d);
  return `<div class="sheethead"><h2>الاستمارة اليومية<small>استمارة متابعة سير الاختبارات. البيانات تأتي من المنصة، وتجيب أنت عن الباقي بنعم أو لا.</small></h2><div class="acts">${PREVIEW ? '' : `<button class="btn" data-a="pform" data-w="one">طباعة استمارة ${SEC[sec].name}</button>${other ? '<button class="btn line" data-a="pform" data-w="both">طباعة القسمين</button>' : ''}`}</div></div>
  <div class="sess" role="group" aria-label="يوم الاستمارة">${ds.map(q => `<button data-a="day" data-d="${q}" aria-pressed="${q === d}"><b>${wday(q)}</b><small>${greg(q)}</small></button>`).join('')}</div>
  <div class="dwrap"><div class="dctl">${miss.length ? `<div class="review"><h3>ينقص الاستمارة</h3><ul>${miss.map(m => `<li>${h(m)}</li>`).join('')}</ul></div>` : '<p class="dok">الاستمارة مكتملة وجاهزة للطباعة.</p>'}
    ${x.rows.map(y => `<section><h3>${h(plain(y.e.subject))}<small>${h(y.e.grade)}، الفترة ${y.e.period === 2 ? 'الثانية' : 'الأولى'}</small></h3><p>${y.g ? `المسجلون ${y.g}. ${y.att ? `الحاضرون ${y.here}، المتأخرون ${y.late}، الغائبون ${y.gone}.` : 'لم يُحصر الغياب بعد.'}` : 'لم تُضف أسماء طلاب هذا الصف.'}</p>${ed ? `<div class="acts"><button class="mini line" data-a="toabs" data-x="${h(sessOf(y.e))}">تسجيل الغياب والتأخر</button>${y.late + y.gone ? '' : `<button class="mini ${y.att ? '' : 'line'}" data-a="ans" data-id="${h(y.e.id)}" data-k="day.att" data-v="1" aria-pressed="${y.att}">${y.att ? '✓ حضر الجميع' : 'حضر الجميع'}</button>`}<button class="mini line" data-a="allyes" data-id="${h(y.e.id)}">الكل نعم</button></div>` : ''}${QS.map(([k, t]) => pair(y.e.id, 'day.' + k, y.q[k], t)).join('')}</section>`).join('')}
    ${x.first ? `<section><h3>أعمال ما قبل الاختبارات<small>تُعبأ في اليوم الأول فقط</small></h3>${PRE.map(([k, t]) => pair(fid, 'form.p.' + k, x.pre[k], t)).join('')}</section>` : ''}
    <section><h3>ملحوظات اليوم</h3>${[['notes', 'ملحوظات وتوصيات', 330], ['prevnote', 'ملاحظات على الأيام السابقة', 60], ['visitor', 'اسم الزائر (اتركه فارغًا ليُكتب باليد)', 50]].map(([k, t, n]) => `<label>${t}${k === 'notes' ? `<textarea id="d-${k}" data-id="${h(fid)}" rows="3" maxlength="${n}" ${ed ? '' : 'disabled'}>${val(k)}</textarea>` : `<input id="d-${k}" data-id="${h(fid)}" maxlength="${n}" autocomplete="off" ${ed ? '' : 'disabled'} value="${val(k)}">`}</label>`).join('')}</section></div>
    <div class="dprev"><p class="small">معاينة الورقة</p>${dform(sec, d, 'own')}${other ? dform(o, d, 'oth') : ''}</div></div>`;
}
const eff = (id, k) => { const e = S.exams.find(x => x.id === id), x = dayData(e.section, e.date), y = x.rows.find(y => y.e.id === id), n = k.split('.').pop(); return k === 'day.att' ? (y.att ? 1 : null) : k.startsWith('form.p.') ? x.pre[n] : y.q[n]; };
const patch = (id, o) => store.patchSteps(id, o).catch(e => { console.error(e); toast(errText(e), true); });
/* تكاليف المعلمين: القائمة في قاعدة البيانات، وصورة كل تكليف في مستند مستقل لا يفتحه إلا أعضاء المنصة */
const plain = x => x.replace(/\s*\(.*\)\s*/g, '').trim();
const secOf = g => Object.keys(SEC).find(k => SEC[k].grades.includes(g));
const asgOf = e => (S.lib.assign || []).find(a => a.g === e.grade && a.m === plain(e.subject));
const SCAN = {};
const scanBtn = (p, t) => p ? `<button class="mini line" data-a="scan" data-p="${p}">${t}</button>` : '';
const declOf = (t, m, g) => (S.lib.decl || []).find(d => d.t === t && d.m === m && d.g === g);
function assign() {
  const on = a => secOf(a.g) === V.sec && (!V.grade || a.g === V.grade), l = (S.lib.assign || []).filter(on), q = (S.lib.decl || []).filter(on), names = [...new Set([...l, ...q].map(a => a.t))];
  const edit = isAdmin() ? '<div class="acts"><button class="btn line" data-a="lib" data-k="assign">تعديل التكاليف</button><button class="btn line" data-a="lib" data-k="decl">تعديل الإقرارات</button></div>' : '';
  if (!names.length) return `<div class="sheethead"><h2>التكاليف والإقرارات</h2>${edit}</div><p class="quiet">لم تُضف تكاليف بعد.</p>`;
  const miss = l.filter(a => !declOf(a.t, a.m, a.g)), notes = q.filter((d, i) => d.x && q.findIndex(x => x.p === d.p) === i);
  return `<div class="sheethead"><h2>التكاليف والإقرارات<small>${count(names.length, 'معلم واحد', 'معلمان', 'معلمين', 'معلمًا')}: من كُلّف بوضع الأسئلة، ومن أقرّ بإنهاء المنهج. الأزرار تفتح الأوراق الأصلية.</small></h2>${edit}</div>
  ${q.length && (miss.length || notes.length) ? `<div class="review"><h3>للمراجعة</h3><ul>${miss.map(a => `<li><b>${h(a.t)}</b>: لا يوجد إقرار بإنهاء مادة ${h(a.m)}، ${h(a.g)}</li>`).join('')}${notes.map(d => `<li><b>${h(d.t)}</b>: في ورقة الإقرار، ${h(d.x)}</li>`).join('')}</ul></div>` : ''}
  <div class="teams asg">${names.map(n => { const g = l.filter(a => a.t === n), d = q.filter(a => a.t === n), x = g.find(a => a.p) || {}, ys = [...new Set(d.map(a => a.p).filter(Boolean))]; return `<section><h3>${h(n)}</h3>
    ${g.length ? `<h4>كُلّف بوضع أسئلة</h4><ul>${g.map(a => `<li><b>${h(a.m)}</b><small>${h(a.g)}</small></li>`).join('')}</ul>` : ''}
    ${d.length ? `<h4>أقرّ بإنهاء منهج</h4><ul>${d.map(a => `<li><b>${h(a.m)}</b><small>${h(a.g)}${a.c ? `، ${/،/.test(a.c) ? 'الفصول' : 'الفصل'} ${h(a.c)}` : ''}</small></li>`).join('')}</ul>` : ''}
    <div class="acts">${scanBtn(x.p, 'عرض التكليف')}${ys.map((p, i) => scanBtn(p, ys.length > 1 ? `عرض الإقرار ${i + 1}` : 'عرض الإقرار')).join('')}</div></section>`; }).join('')}</div>`;
}
async function loadScan(p) {
  try { SCAN[p] = await store.getScan(p) || 'none'; } catch (e) { console.error(e); SCAN[p] = 'none'; }
  if (V.dlg && V.dlg.k === 'scan' && V.dlg.p === p) { $('#dlg').dataset.k = ''; openDlg(); }
}
const shrink = async file => {
  const b = await createImageBitmap(file), k = Math.min(1, 1300 / b.width), c = document.createElement('canvas');
  c.width = b.width * k; c.height = b.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
  let q = .72, u; do { u = c.toDataURL('image/jpeg', q); q -= .1; } while (u.length > 9e5 && q > .2);
  return u;
};
/* تحرير القوائم كنص: سطر لكل عنصر والأعمدة يفصلها | أو Tab */
const LIBS = {
  files: { t: 'ملفات الكنترول', d: 'اسم الملف | الرابط | التصنيف | رقم الخطوة (اختياري، مثل 7,8) | متوسط أو ثانوي أو الكل', out: f => [f.n, f.u, f.c, f.s.join(','), KN[f.k]], in: c => { const s = (c[3] || '').split(/[,،]/).map(Number).filter(Boolean), k = Object.keys(KN).find(x => KN[x] === (c[4] || 'الكل')); return c[0] && okUrl(c[1] || '') && k && s.every(n => n >= 1 && n <= 14) ? { n: c[0], u: c[1], c: c[2] || 'النماذج', s, k } : null; } },
  assign: { t: 'تكاليف المعلمين', d: 'المعلم | المادة | الصف | رقم صورة التكليف (اختياري)', out: a => [a.t, a.m, a.g, a.p || ''], in: c => c[0] && c[1] && secOf(c[2]) && /^\d{0,3}$/.test(c[3] || '') ? { t: c[0], m: c[1], g: c[2], p: +(c[3] || 0) } : null },
  pupils: { t: 'الطلاب ولجانهم', d: 'رقم الجلوس | اسم الطالب | رقم اللجنة | الصف', out: x => [x.s, x.n, x.h, x.g], in: c => /^\d{3,12}$/.test(c[0] || '') && c[1] && /^\d{1,3}$/.test(c[2] || '') && secOf(c[3]) ? { s: c[0], n: c[1].slice(0, 90), h: +c[2], g: c[3] } : null },
  halls: { t: 'لجان الاختبار', d: 'رقم اللجنة | المقر | عدد الأول | عدد الثاني | عدد الثالث (للمتوسط)', out: x => [x.no, x.place, ...x.c], in: c => { const n = [2, 3, 4].map(i => Number(c[i] || 0)); return c[0] && n.every(v => Number.isInteger(v) && v >= 0) ? { no: c[0], place: c[1] || '', c: n } : null; } },
  decl: { t: 'إقرارات إنهاء المنهج', d: 'المعلم | المادة | الصف | الفصول (اختياري) | رقم صورة الإقرار (اختياري) | ملاحظة (اختيارية)', out: a => [a.t, a.m, a.g, a.c, a.p || '', a.x], in: c => c[0] && c[1] && secOf(c[2]) && /^\d{0,3}$/.test(c[4] || '') ? { t: c[0], m: c[1], g: c[2], c: c[3] || '', p: +(c[4] || 0), x: c[5] || '' } : null },
  team: { t: 'فرق العمل', d: 'اسم اللجنة | الاسم | الصفة | المهمة (اختياري) | رقم صورة القرار (اختياري)', out: x => [x.t, x.n, x.r, x.w || '', x.p || ''], in: c => c[0] && c[1] && /^\d{0,3}$/.test(c[4] || '') ? { t: c[0], n: c[1], r: c[2] || 'عضو', w: c[3] || '', p: +(c[4] || 0) } : null }
};
const libOf = k => LIBS[k.replace(/(mid|sec)$/, '')];

/* ---------- النوافذ ---------- */
const D = {
  scan({ p }) {
    const by = k => (S.lib[k] || []).filter(x => x.p === p), a = by('assign'), q = by('decl'), m = [...by('teammid'), ...by('teamsec')], u = SCAN[p];
    const name = a[0] ? `تكليف ${a[0].t}` : q[0] ? `إقرار ${q[0].t}` : m[0] ? `قرار تشكيل ${m[0].t}` : p === PAPER ? 'كشاف استلام الاختبارات الورقي' : `ورقة ${p}`;
    if (!u) loadScan(p);
    return `<h2>${h(name)}</h2><p>${[...a, ...q].map(x => `${h(x.m)}، ${h(x.g)}`).join('<br>')}</p>${!u ? '<p class="quiet">جارٍ فتح الورقة…</p>' : u === 'none' ? '<p class="err">لم تُرفع صورة هذه الورقة بعد.</p>' : `<div class="acts"><a class="btn line" href="${h(u)}" download="${h(name)}.jpg">تنزيل</a></div><img class="scan" src="${h(u)}" alt="${h(name)}">`}`;
  },
  station({ n }) {
    const l = examsOf(V.sec).filter(e => (!V.grade || e.grade === V.grade) && doneCount(e) === n - 1).sort(byDate);
    return `<header style="--c:${col(n)}"><i>${n}</i><div><h2>${ST[n - 1][0]}</h2><p>${ST[n - 1][1]}</p></div></header><h3>${l.length ? `تنتظر هنا ${nExams(l.length)}` : 'لا مادة تنتظر هذه المحطة'}</h3><ul class="rows">${l.map(e => `<li><button class="rowmain" data-a="exam" data-id="${h(e.id)}"><span><b>${h(e.subject)}</b><small>${place(e)}</small></span></button><span class="due ${isLate(e) ? 'late' : ''}">${dueText(e)}</span>${canEdit(e.section) ? `<button class="mini" data-a="ok" data-id="${h(e.id)}" data-n="${n}">اعتماد</button>` : ''}</li>`).join('')}</ul>`;
  },
  exam({ id, ask }) {
    const e = S.exams.find(x => x.id === id); if (!e) return '<p>حُذفت هذه المادة.</p>';
    const n = doneCount(e), ed = canEdit(e.section);
    return `<header style="--c:${n < 14 ? col(n + 1) : col(14)}"><i>${n < 14 ? n + 1 : 14}</i><div><h2>${h(e.subject)}</h2><p>${place(e)}${e.teacher ? `، ${h(e.teacher)}` : ''}${e.date ? `<br>${wday(e.date)} ${hij(e.date)}، ${greg(e.date)}${e.time ? `، <bdi dir="ltr">${h(e.time)}</bdi>` : ''}` : ''}</p></div></header>
    ${n === 14 ? '<p class="done">اكتمل سير هذه المادة وأُغلقت درجاتها في نور.</p>' : `<div class="next"><p>الخطوة التالية${isLate(e) ? ` <span class="late">${dueText(e)}</span>` : ''}</p><strong>${ST[n][1]}</strong>${ed ? `<label>ملاحظة (اختيارية)<input id="f-note" maxlength="200" autocomplete="off"></label><button class="btn" data-a="ok" data-id="${h(id)}" data-n="${n + 1}" data-note="1">اعتماد «${ST[n][0]}»</button>` : ''}</div>`}
    ${n < 14 ? (l => l.length ? `<h3>ملفات هذه الخطوة</h3><ul class="dfiles">${l.map(fileRow).join('')}</ul>` : '')(filesOf(e.section).filter(f => f.s.includes(n + 1))) : ''}
    ${(a => a && a.p ? `<h3>أوراق المادة</h3><div class="acts"><button class="btn line" data-a="scan" data-p="${a.p}">تكليف ${h(a.t)}</button>${(S.lib.decl || []).filter(d => d.g === a.g && d.m === a.m && d.p).map(d => `<button class="btn line" data-a="scan" data-p="${d.p}">إقرار ${h(d.t)}</button>`).join('')}</div>` : '')(asgOf(e))}
    <ol class="steps">${ST.map((s, i) => { const st = e.steps && e.steps[i + 1]; return `<li class="${i < n ? 'on' : ''}" style="--c:${s[2]}"><i>${i + 1}</i><span>${s[1]}${i < n && st ? `<small>${h(st.by)}، ${stamp(st.at)}${st.note ? `<br>${h(st.note)}` : ''}</small>` : ''}</span>${ed && i === n - 1 ? `<button class="mini line" data-a="undo" data-id="${h(id)}" data-n="${i + 1}">تراجع</button>` : ed && i > n ? `<button class="mini line" data-a="ok" data-id="${h(id)}" data-n="${i + 1}">اعتماد حتى هنا</button>` : ''}</li>`; }).join('')}</ol>
    ${isAdmin() ? `<div class="acts">${ask ? `<span>حذف المادة وكل خطواتها نهائيًا؟</span><button class="btn bad" data-a="del" data-id="${h(id)}">حذف نهائي</button><button class="btn line" data-a="exam" data-id="${h(id)}">إبقاء المادة</button>` : `<button class="btn line" data-a="edit" data-id="${h(id)}">تعديل البيانات</button><button class="btn line" data-a="askdel" data-id="${h(id)}">حذف المادة</button>`}</div>` : ''}`;
  },
  recnote({ id }) {
    const e = S.exams.find(x => x.id === id); if (!e) return '<p>حُذفت هذه المادة.</p>';
    return `<h2>ملحوظة على الاستلام</h2><p>${h(e.subject)}، ${h(e.grade)}<br>${h(e.teacher)}</p><form data-f="recnote" data-id="${h(id)}"><label>الملحوظة<input name="note" id="f-recnote" maxlength="200" autocomplete="off" value="${h(recOf(e).note || '')}"></label><button class="btn">حفظ الملحوظة</button></form>`;
  },
  edit({ id }) {
    const e = S.exams.find(x => x.id === id) || { section: V.sec, grade: V.grade, subject: '', teacher: '', track: '', date: '', period: 1 };
    return `<h2>${id ? 'تعديل بيانات المادة' : `إضافة مادة للقسم ${SEC[e.section].name}`}</h2><form data-f="exam" data-id="${h(id || '')}" data-sec="${e.section}">
    <label>المادة<input name="subject" id="f-subject" required maxlength="80" value="${h(e.subject)}"></label>
    <label>الصف<select name="grade" id="f-grade">${SEC[e.section].grades.map(g => `<option ${g === e.grade ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    <label>المسار أو الفصل (اختياري)<input name="track" id="f-track" maxlength="60" value="${h(e.track)}"></label>
    <label>المعلم<input name="teacher" id="f-teacher" maxlength="80" value="${h(e.teacher)}"></label>
    <label>تاريخ الاختبار (ميلادي)<input type="date" name="date" id="f-date" value="${h(e.date)}"></label>
    <label>الفترة<select name="period" id="f-period"><option value="1">الأولى</option><option value="2" ${e.period == 2 ? 'selected' : ''}>الثانية</option></select></label>
    <label>الوقت (اختياري)<input name="time" id="f-time" dir="ltr" maxlength="20" placeholder="7:30 - 9:30" value="${h(e.time)}"></label>
    <button class="btn">حفظ المادة</button></form>`;
  },
  bulk() {
    return `<h2>إضافة مواد صف كامل</h2><p>انسخ الأعمدة من Excel بهذا الترتيب والصقها: المادة، المعلم، التاريخ، الفترة، الوقت. التاريخ هجري أو ميلادي، ويمكن ترك أي عمود بعد المادة فارغًا.</p>
    <form data-f="bulk"><label>الصف<select name="grade" id="f-grade">${SEC[V.sec].grades.map(g => `<option ${g === V.grade ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    <label>المسار (اختياري)<input name="track" id="f-track" maxlength="60"></label>
    <label>المواد، كل مادة في سطر<textarea name="rows" id="f-rows" rows="9" required>${SEC[V.sec].subjects.join('\n')}</textarea></label><p class="small">القائمة المكتوبة مقترحة؛ عدّلها حسب خطة مدرستك.</p><p class="err" id="bulkerr"></p><button class="btn">إضافة المواد</button></form>`;
  },
  lib({ key }) {
    const L = libOf(key), sec = key.slice(-3);
    return `<h2>تعديل ${L.t}${SEC[sec] ? ` للقسم ${SEC[sec].name}` : ''}</h2><p>سطر لكل عنصر بهذا الترتيب:</p><p class="small">${L.d}</p><form data-f="lib" data-k="${h(key)}"><label>استيراد من ملف نصي (اختياري)<input type="file" id="f-libfile" accept=".txt,.csv,.tsv"></label><label>القائمة<textarea name="rows" id="f-lib" rows="14">${h((S.lib[key] || []).map(x => L.out(x).join(' | ')).join('\n'))}</textarea></label>${/^(assign|decl|team)/.test(key) ? `<label>صور الأوراق (اختياري)، واسم كل صورة رقمها مثل 01.jpg<input type="file" id="f-scans" accept="image/*" multiple></label>${key === 'assign' ? '<p class="small">عند الحفظ يُكتب اسم المعلم في المادة المطابقة إن كان فارغًا.</p>' : ''}` : ''}<p class="err" id="liberr"></p><button class="btn">حفظ القائمة</button></form>`;
  },
  admin() {
    const s = S.settings;
    return `<h2>الإدارة</h2>
    ${LIVE ? `<h3>فريق المتابعة</h3><ul class="rows">${S.members.map(m => `<li><span><b>${h(m.name || m.email)}</b><small dir="ltr">${h(m.email)}</small><small>${ROLES[m.role] || ''}، ${m.section === 'all' ? 'القسمان' : (SEC[m.section] || {}).name || ''}</small></span><button class="mini line" data-a="rmmember" data-id="${h(m.email)}">إزالة</button></li>`).join('')}</ul>` : '<h3>إضافة عضو</h3><p class="small">في نسخة العرض لا يوجد دخول حقيقي؛ هذه الأسماء للتجربة.</p>'}
    <form data-f="member" class="grid"><label>الاسم<input name="name" id="m-name" required maxlength="80"></label><label>بريد Google<input name="email" id="m-email" type="email" dir="ltr" required></label>
    <label>الصلاحية<select name="role" id="m-role"><option value="editor">يعتمد الخطوات</option><option value="viewer">مشاهدة فقط</option><option value="admin">مدير المنصة</option></select></label><label>القسم<select name="section" id="m-sec"><option value="all">القسمان</option><option value="mid">المتوسط</option><option value="sec">الثانوي</option></select></label><button class="btn">إضافة العضو</button></form>
    <h3>بيانات المدرسة</h3><form data-f="settings" class="grid"><label>اسم المدرسة<input name="school" id="s-school" required value="${h(s.school)}"></label><label>مدير المدرسة<input name="director" id="s-dir" value="${h(s.director)}"></label><label>الفصل الدراسي<input name="term" id="s-term" value="${h(s.term)}"></label><label>العام الهجري<input name="year" id="s-year" value="${h(s.year)}"></label>
    <fieldset><legend>موعد كل خطوة بالأيام من يوم الاختبار</legend><p class="small">السالب قبل الاختبار، والصفر يوم الاختبار، والموجب بعده. عليه تُحسب المواد المتأخرة.</p><div class="offs">${ST.map((t, i) => `<label style="--c:${t[2]}">${i + 1}. ${t[0]}<input type="number" name="o${i}" id="s-o${i}" min="-60" max="60" required value="${Number(s.offsets[i])}"></label>`).join('')}</div></fieldset><button class="btn">حفظ البيانات</button></form>`;
  }
};
function openDlg() {
  const d = $('#dlg'), typing = d.open && d.querySelector('form') && d.dataset.k === JSON.stringify(V.dlg);
  if (typing) return; // لا نمسح ما يكتبه المستخدم عند وصول تحديث
  const note = $('#f-note'), same = d.dataset.k === JSON.stringify(V.dlg), was = same && note ? note.value : '', foc = same && document.activeElement === note, top = same ? d.scrollTop : 0;
  d.innerHTML = `<button class="x" data-a="close" aria-label="إغلاق">✕</button>${D[V.dlg.k](V.dlg)}`;
  d.dataset.k = JSON.stringify(V.dlg);
  if (was && $('#f-note')) { $('#f-note').value = was; if (foc) $('#f-note').focus(); }
  if (!d.open) d.showModal();
  d.scrollTop = top;
}
const dlg = v => { V.dlg = v; openDlg(); };
const closeDlg = () => { V.dlg = null; const d = $('#dlg'); d.dataset.k = ''; if (d.open) d.close(); };
const TOAST = $('#toast');
let tt; const toast = (m, bad) => { const t = TOAST, d = $('#dlg'); (d.open ? d : document.body).append(t); t.textContent = m; t.className = bad ? 'on bad' : 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', bad ? 6000 : 3000); };
let busy = false;
async function run(fn, okMsg) {
  if (busy) return false; busy = true;
  try { await fn(); if (okMsg) toast(okMsg); return true; } catch (e) { console.error(e); toast(errText(e), true); return false; } finally { busy = false; }
}

/* ---------- الأفعال ---------- */
const route = () => { V.sec = location.hash.includes('sec') ? 'sec' : location.hash.includes('mid') ? 'mid' : ''; const t = location.hash.split('-')[1]; V.tab = TABS.some(x => x[0] === t) ? t : 'wheel'; };
const nav = (sec, tab) => { if (sec !== V.sec) V.grade = ''; V.sec = sec; V.tab = tab || 'wheel'; V.fresh = true; try { history.replaceState(null, '', sec ? `#${sec}-${V.tab}` : '#home'); } catch (_) { /* تجاهل */ } paint(); };
let tick;
function show(on) {
  V.show = on; clearInterval(tick); closeDlg();
  if (on) {
    if (!V.sec) V.sec = 'mid';
    V.grade = '';
    try { document.documentElement.requestFullscreen?.()?.catch(() => {}); } catch (_) { /* تجاهل */ }
    let n = 0; const clock = () => { const c = $('#clock'); if (c) c.textContent = new Intl.DateTimeFormat(GR, { hour: 'numeric', minute: '2-digit' }).format(new Date()); };
    tick = setInterval(() => { if (++n % 20 === 0) { V.sec = V.sec === 'mid' ? 'sec' : 'mid'; V.fresh = true; paint(); } clock(); }, 1000);
    paint(); clock();
  } else { if (document.fullscreenElement) document.exitFullscreen(); paint(); }
}
const ACT = {
  go: d => { nav(d.sec, V.sec ? V.tab : 'wheel'); scrollTo(0, 0); }, home: () => nav(''), tab: d => nav(V.sec, d.t), grade: d => { V.grade = d.g; V.fresh = true; paint(); },
  jump: d => { nav(d.sec, d.t); scrollTo(0, 0); },
  startbulk: d => { nav(d.sec); dlg({ k: 'bulk' }); },
  station: d => dlg({ k: 'station', n: +d.n }), exam: d => dlg({ k: 'exam', id: d.id }), askdel: d => dlg({ k: 'exam', id: d.id, ask: 1 }),
  edit: d => dlg({ k: 'edit', id: d.id }), new: () => dlg({ k: 'edit' }), bulk: () => dlg({ k: 'bulk' }), admin: () => dlg({ k: 'admin' }), lib: d => dlg({ k: 'lib', key: d.k }), close: closeDlg, scan: d => dlg({ k: 'scan', p: +d.p }),
  ok: d => { const e = S.exams.find(x => x.id === d.id), n = +d.n, note = d.note ? $('#f-note').value.trim() : ''; if (d.note) $('#f-note').value = ''; return run(() => store.setSteps(d.id, doneCount(e) + 1, n, true, note), n === 14 ? `اكتمل سير مادة ${e.subject}` : `اعتُمدت «${ST[n - 1][0]}» لمادة ${e.subject}`).then(ok => ok && FX.burst(n === 14 ? 170 : 46, col(n))); },
  undo: d => run(() => store.setSteps(d.id, +d.n, +d.n, false, ''), 'تم التراجع عن الخطوة'),
  del: d => run(() => store.removeExam(d.id), 'حُذفت المادة').then(ok => ok && closeDlg()),
  rmmember: d => run(() => store.removeMember(d.id), 'أُزيل العضو').then(ok => { if (ok) { $('#dlg').dataset.k = ''; dlg({ k: 'admin' }); } }),
  rec: d => { const e = S.exams.find(x => x.id === d.id); setRec(d.id, { [d.x]: !recOf(e)[d.x] }); },
  recfull: d => { const e = S.exams.find(x => x.id === d.id); setRec(d.id, Object.fromEntries(recNeed(e).map(([k]) => [k, true]))); },
  day: d => { V.day = d.d; paint(); },
  ans: d => { const v = eff(d.id, d.k); patch(d.id, { [d.k]: v === +d.v ? (d.k === 'day.att' ? null : d.k.startsWith('form.p.') || d.k === 'day.open' ? -1 : null) : +d.v }); },
  allyes: d => patch(d.id, Object.fromEntries(QS.map(([k]) => ['day.' + k, 1]))),
  toabs: d => { V.sess = d.x; nav(V.sec, 'pupils'); scrollTo(0, 0); },
  pform: d => { document.body.dataset.pf = d.w; window.print(); },
  sess: d => { V.sess = d.x; paint(); },
  abs: d => { store.setAbs(d.id, d.s, (+d.st + 1) % 3).catch(er => { console.error(er); toast(errText(er), true); }); },
  recnote: d => dlg({ k: 'recnote', id: d.id }),
  recall: () => { const l = examsOf(V.sec).filter(e => (!V.grade || e.grade === V.grade) && recFull(e) && doneCount(e) < 2); return run(async () => { for (const e of l) await store.setSteps(e.id, doneCount(e) + 1, recOf(e).cp ? 3 : 2, true, ''); }, `اعتُمد استلام ${nExams(l.length)}`).then(ok => ok && FX.burst(120, col(2))); },
  print: () => window.print(), show: () => show(true), unshow: () => show(false),
  reset: () => run(() => store.reset(), 'عادت البيانات التجريبية'), in: () => run(() => store.signIn()), out: () => run(() => store.signOut())
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) ACT[b.dataset.a](b.dataset, b); else if (ev.target === $('#dlg')) { if (!$('#dlg').querySelector('form')) closeDlg(); } });
$('#dlg').addEventListener('close', () => { V.dlg = null; $('#dlg').dataset.k = ''; document.body.append(TOAST); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && V.show) show(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && V.show) show(false); });
addEventListener('hashchange', () => { route(); V.fresh = true; paint(); });
document.addEventListener('submit', async ev => {
  ev.preventDefault();
  const f = ev.target, v = Object.fromEntries(new FormData(f)), k = f.dataset.f;
  if (k === 'exam') {
    const e = { section: f.dataset.sec, subject: v.subject.trim(), grade: v.grade, track: v.track.trim(), teacher: v.teacher.trim(), date: v.date, period: +v.period, time: v.time.trim() };
    if (f.dataset.id) e.id = f.dataset.id;
    if (await run(() => store.saveExams([e]), 'حُفظت المادة')) closeDlg();
  } else if (k === 'recnote') {
    if (await run(() => store.setRec(f.dataset.id, { note: v.note.trim() }), 'حُفظت الملحوظة')) closeDlg();
  } else if (k === 'bulk') {
    const bad = [], list = v.rows.split(/\r?\n/).map(r => r.split(/\t|\|/).map(c => c.trim())).filter(c => c[0]).map(([subject, teacher = '', d = '', per = '', time = '', grade = ''], i) => {
      const date = parseDate(d); if (d && !date) bad.push(`السطر ${i + 1}: «${d}»`);
      const g = grade || v.grade; if (!SEC[V.sec].grades.includes(g)) bad.push(`السطر ${i + 1}: صف غير معروف «${grade}»`);
      return { section: V.sec, time: time.slice(0, 20), grade: g, track: v.track.trim(), subject: subject.slice(0, 80), teacher: teacher.slice(0, 80), date, period: /2|٢|ثاني/.test(per) ? 2 : 1 };
    });
    if (bad.length) { $('#bulkerr').textContent = `راجع ${bad.join('، ')}. اكتب التاريخ مثل 1448/7/20 أو 2026/12/29.`; return; }
    if (await run(() => store.saveExams(list), `أُضيفت ${nExams(list.length)}`)) closeDlg();
  } else if (k === 'lib') {
    const key = f.dataset.k, L = libOf(key), lines = v.rows.split(/\r?\n/).filter(x => x.trim()), out = lines.map(x => L.in(x.split(/\t|\|/).map(c => c.trim()))), bad = out.findIndex(x => !x);
    if (bad >= 0) { $('#liberr').textContent = `السطر ${bad + 1} غير مكتمل: «${lines[bad].slice(0, 70)}»`; return; }
    const fill = key !== 'assign' ? [] : S.exams.filter(e => !e.teacher).map(e => ({ id: e.id, teacher: (out.find(a => a.g === e.grade && a.m === plain(e.subject)) || {}).t })).filter(e => e.teacher);
    if (await run(async () => { await store.saveLib({ [key]: out }); if (fill.length) await store.saveExams(fill); }, fill.length ? `حُفظت القائمة وكُتب اسم المعلم في ${nExams(fill.length)}` : 'حُفظت القائمة')) closeDlg();
  } else if (k === 'member') {
    if (await run(() => store.saveMember({ ...v, email: v.email.trim().toLowerCase() }), 'أُضيف العضو')) setTimeout(() => { $('#dlg').dataset.k = ''; dlg({ k: 'admin' }); }, 300);
  } else if (k === 'settings') {
    const { school, director, term, year } = v;
    if (await run(() => store.saveSettings({ school, director, term, year, offsets: ST.map((_, i) => +v['o' + i]) }), 'حُفظت البيانات')) closeDlg();
  }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'f-scans') {
    const fs = [...e.target.files], bad = fs.filter(f => !parseInt(f.name, 10));
    if (bad.length) { $('#liberr').textContent = `سمِّ الصورة برقمها: «${bad[0].name}»`; return; }
    await run(async () => { for (const f of fs) { const p = parseInt(f.name, 10); const u = await shrink(f); await store.saveScan(p, u); SCAN[p] = u; } }, `رُفعت الصور: ${fs.length}`);
    return;
  }
  if (/^d-(notes|prevnote|visitor)$/.test(e.target.id)) { const k = e.target.id.slice(2), v = e.target.value.trim(); patch(e.target.dataset.id, { ['form.' + k]: v }).then(() => { if (V.draft) delete V.draft[k + V.day + V.sec]; }); return; }
  if (e.target.id === 'f-libfile' && e.target.files[0]) $('#f-lib').value = (await e.target.files[0].text()).trim(); });
document.addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('ph') && !V.q) (V.open = V.open || {})[V.sec + d.dataset.h] = d.open; }, true);
document.addEventListener('input', e => {
  if (/^d-(notes|prevnote|visitor)$/.test(e.target.id)) { (V.draft = V.draft || {})[e.target.id.slice(2) + V.day + V.sec] = e.target.value; return; }
  if (e.target.id === 'pfind') {
    V.q = e.target.value; const q = norm(V.q.trim()); let any = false;
    document.querySelectorAll('.ph').forEach(d => { let n = 0; d.querySelectorAll('li').forEach(li => { li.hidden = !!q && !q.split(/\s+/).every(w => li.dataset.find.includes(w)); if (!li.hidden) n++; }); d.hidden = !n; any = any || n; d.open = q ? !!n : !!(V.open && V.open[V.sec + d.dataset.h]); });
    $('#nopupil').hidden = !!any; const sm = $('.abssum'); if (sm) sm.hidden = !!q; return;
  }
  if (e.target.id !== 'find') return;
  const q = norm(e.target.value.trim()); let any = false;
  document.querySelectorAll('.cat').forEach(c => { let n = 0; c.querySelectorAll('li').forEach(li => { li.hidden = !norm(li.dataset.find).includes(q); if (!li.hidden) n++; }); c.hidden = !n; any = any || n; });
  $('#nofind').hidden = !!any;
});
Object.assign(ACT, MACT);
route();
store.start(paint).catch(e => { console.error(e); S.ready = true; S.error = errText(e); paint(); });
