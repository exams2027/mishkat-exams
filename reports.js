'use strict';
/* التقارير المطبوعة: كل قسم له مستند منسق يُبنى لحظة الطباعة في #pdoc، فتبقى الشاشة كما هي */
const dt = d => d ? `${wday(d)} ${greg(d)}` : '';
const doc = (sec, title, meta, cards, body, cls = '') => `<div class="rdoc ${cls}">${dHead(sec, title, meta, cards)}${body}</div>`;
const tb = (heads, rows, cls = '') => `<table class="mt dt ${cls}"><thead><tr>${heads.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
const tr = (cells, cls = '') => `<tr class="${cls}">${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
const nm = v => `<b class="nm">${v}</b>`, tag = (c, t) => `<span class="tag ${c}">${t}</span>`, OKV = '<b class="ck">✓</b>', NOV = '<i class="nk">ــ</i>';
const waits = (n, w) => !n ? '' : !w ? `${n}` : w === n ? `${n} بلا قرار` : `${n}، منها ${w} بلا قرار`;
const signs = l => `<div class="msign">${l.map(x => `<p>${x}: <i></i></p>`).join('')}</div>`;
const boss = () => `مدير المدرسة${S.settings.director ? `، ${h(S.settings.director)}` : ''}`;
const gMeta = () => ['القسم', `${SEC[V.sec].name}${V.grade ? `، ${V.grade}` : ''}`];
const mine = () => examsOf(V.sec).filter(e => !V.grade || e.grade === V.grade).sort(byDate);

const DOCS = {
  tracks() {
    const l = mine(), done = l.filter(e => doneCount(e) === 14), late = l.filter(isLate);
    return doc(V.sec, 'تقرير سير الاختبارات', [gMeta()], [['مادة', l.length], ['نسبة الإنجاز', `${pct(l)}%`, 'g'], ['خطوة منجزة', l.reduce((a, e) => a + doneCount(e), 0)], ['مواد اكتملت', done.length, 'g'], ['مواد متأخرة', late.length, late.length ? 'w' : 'g']],
      `${SEC[V.sec].grades.map(g => { const x = l.filter(e => e.grade === g); return x.length ? `<section class="blk"><h4>${g}<small>${pct(x)}%</small></h4>${tb(['المادة', 'المعلم', 'موعد الاختبار', 'خط السير', 'الخطوة الحالية'], x.map(e => { const n = doneCount(e); return tr([nm(h(e.subject)), h(e.teacher || ''), dt(e.date), `<span class="dots">${ST.map((s, i) => `<i style="${i < n ? `background:${s[2]};color:#fff` : ''}">${i + 1}</i>`).join('')}</span>`, n === 14 ? tag('g', 'اكتملت') : `${ST[n][0]}${isLate(e) ? ` ${tag('w', 'متأخرة')}` : ''}`]); }), 'trk')}</section>` : ''; }).join('')}
      <ol class="legend">${ST.map((s, i) => `<li><i style="background:${s[2]}">${i + 1}</i>${s[0]}</li>`).join('')}</ol>${signs(['مسؤول الاختبارات', boss()])}`);
  },
  recv() {
    const l = mine(), full = l.filter(recFull), none = l.filter(e => !recGot(e) && doneCount(e) < 2), part = l.filter(e => recGot(e) && !recFull(e));
    return doc(V.sec, 'كشاف استلام الاختبارات', [gMeta()], [['مادة', l.length], ['اكتمل استلامها', full.length, 'g'], ['ناقصة', part.length, part.length ? 'w' : 'g'], ['لم تُسلَّم', none.length, none.length ? 'w' : 'g'], ['رجعت من التصوير', l.filter(e => recOf(e).cp).length]],
      `${tb(['م', 'المعلم', 'المادة', 'الصف', 'الاختبار', ...RC.map(x => x[1]), 'من التصوير', 'الحالة', 'ملحوظات'], l.map((e, i) => tr([i + 1, nm(h(e.teacher || '')), h(e.subject), h(e.grade.split(' ')[0]), e.date ? greg(e.date) : '', ...RC.map(([k]) => central(e) && (k === 'a' || k === 'aa') ? 'مركزي' : recOf(e)[k] ? OKV : NOV), recOf(e).cp ? OKV : NOV, doneCount(e) >= 2 || recFull(e) ? tag('g', recFull(e) ? 'مكتمل' : 'معتمد') : recGot(e) ? tag('w', `ناقص ${recNeed(e).length - recGot(e)}`) : tag('w', 'لم يُسلَّم'), h(recOf(e).note || '')])), 'cen')}${signs(['المستلم', boss()])}`, 'land');
  },
  dates() {
    const l = mine().filter(e => e.date), gs = SEC[V.sec].grades.filter(g => l.some(e => e.grade === g)), ds = [...new Set(l.map(e => e.date))], two = l.some(e => e.period == 2);
    const cell = (d, p, g) => l.filter(e => e.date === d && (e.period == 2 ? 2 : 1) === p && e.grade === g).map(e => `<b>${h(e.subject)}</b>${e.time ? `<small dir="ltr">${h(e.time)}</small>` : ''}${e.teacher ? `<small>${h(e.teacher)}</small>` : ''}`).join('<br>');
    return doc(V.sec, 'جدول الاختبارات', [gMeta()], [['مادة', l.length], ['يوم اختبار', ds.length], ['صفوف', gs.length], ['البداية', ds.length ? greg(ds[0]) : ''], ['النهاية', ds.length ? greg(ds[ds.length - 1]) : '']],
      `${tb(['اليوم', 'التاريخ', ...(two ? ['الفترة'] : []), ...gs], ds.flatMap(d => { const ps = [1, 2].filter(p => l.some(e => e.date === d && (e.period == 2 ? 2 : 1) === p)); return ps.map((p, i) => `<tr>${i ? '' : `<td rowspan="${ps.length}"><b class="big">${wday(d)}</b></td><td rowspan="${ps.length}">${hij(d)}<small>${greg(d)}</small></td>`}${two ? `<td>${p === 2 ? 'الثانية' : 'الأولى'}</td>` : ''}${gs.map(g => `<td>${cell(d, p, g) || NOV}</td>`).join('')}</tr>`); }), 'cen sch')}${signs(['مسؤول الاختبارات', boss()])}`);
  },
  assign() {
    const on = a => secOf(a.g) === V.sec && (!V.grade || a.g === V.grade), a = (S.lib.assign || []).filter(on), d = (S.lib.decl || []).filter(on), key = x => `${x.t}|${x.m}|${x.g}`, all = [...new Map([...a, ...d].map(x => [key(x), x])).values()], ts = [...new Set(all.map(x => x.t))], miss = a.filter(x => !declOf(x.t, x.m, x.g)), notes = d.filter((x, i) => x.x && d.findIndex(y => y.p === x.p) === i);
    return doc(V.sec, 'التكاليف والإقرارات', [gMeta()], [['معلم', ts.length], ['تكليف بوضع أسئلة', a.length], ['إقرار بإنهاء منهج', d.length, 'g'], ['تكليف بلا إقرار', miss.length, miss.length ? 'w' : 'g']],
      `${tb(['م', 'المعلم', 'المادة', 'الصف', 'التكليف', 'الإقرار', 'الفصول'], ts.flatMap((t, i) => { const x = all.filter(y => y.t === t); return x.map((y, j) => { const q = declOf(y.t, y.m, y.g), k = a.some(z => key(z) === key(y)); return `<tr class="${k && !q ? 'tr-bad' : ''}">${j ? '' : `<td rowspan="${x.length}">${i + 1}</td><td rowspan="${x.length}">${nm(h(t))}</td>`}<td>${h(y.m)}</td><td>${h(y.g)}</td><td>${k ? OKV : NOV}</td><td>${q ? OKV : k ? tag('w', 'لا يوجد') : NOV}</td><td>${h((q && q.c) || '')}</td></tr>`; }); }), 'cen n2 tight')}
      ${notes.length ? `<section class="blk"><h4>ملحوظات الإقرارات</h4><ul class="plain">${notes.map(x => `<li><b>${h(x.t)}</b>: ${h(x.x)}</li>`).join('')}</ul></section>` : ''}${signs(['مسؤول الاختبارات', boss()])}`);
  },
  halls() {
    const l = S.lib['halls' + V.sec] || [], t = S.lib['team' + V.sec] || [], g = SEC[V.sec].grades, tot = c => g.reduce((a, _, i) => a + (c[i] || 0), 0), sum = i => l.reduce((a, x) => a + (x.c[i] || 0), 0), ts = [...new Set(t.map(x => x.t))];
    return doc(V.sec, 'لجان الاختبار وفرق العمل', [['القسم', SEC[V.sec].name]], [['لجنة', l.length], ['طالب', l.reduce((a, x) => a + tot(x.c), 0), 'g'], ...g.map((x, i) => [x, sum(i)])],
      `${l.length ? tb(['اللجنة', 'المقر', ...g.map(x => x.split(' ')[0]), 'المجموع'], [...l.map(x => tr([`<b class="big">${h(x.no)}</b>`, h(x.place), ...g.map((_, i) => h(x.c[i] || 0)), `<b>${tot(x.c)}</b>`])), tr(['<b>المجموع</b>', '', ...g.map((_, i) => `<b>${sum(i)}</b>`), `<b>${l.reduce((a, x) => a + tot(x.c), 0)}</b>`], 'tot')], 'cen tight') : ''}
      ${ts.length ? `<h4 class="hh">فرق العمل</h4><div class="rgrid">${ts.map(n => `<section><h4>${h(n)}</h4><ul class="plain">${t.filter(x => x.t === n).map(x => `<li><b>${h(x.n)}</b><span>${h(x.r)}${x.w ? `، ${h(x.w)}` : ''}</span></li>`).join('')}</ul></section>`).join('')}</div>` : ''}${signs(['مسؤول الاختبارات', boss()])}`);
  },
  pupils() {
    const all = (S.lib['pupils' + V.sec] || []).filter(x => !V.grade || x.g === V.grade), ex = V.sess ? mine().filter(e => e.date && sessOf(e) === V.sess) : [], of = x => ex.find(e => e.grade === x.g), st = x => { const e = of(x), a = e && absOf(e)[x.s]; return a ? (a.l ? 2 : 1) : 0; };
    const l = all.filter(of), a = l.filter(x => st(x) === 1), t = l.filter(x => st(x) === 2), hs = [...new Set(l.map(x => x.h))].sort((x, y) => x - y), d = V.sess ? V.sess.slice(0, 10) : '';
    return doc(V.sec, 'تقرير الغياب والتأخر', [gMeta(), ...(d ? [['يوم الاختبار', `${dt(d)}، الفترة ${V.sess.endsWith('2') ? 'الثانية' : 'الأولى'}`]] : [])], [['طالب', l.length], ['حاضر', l.length - a.length, 'g'], ['غائب', a.length, a.length ? 'w' : 'g'], ['متأخر', t.length, t.length ? 'w' : 'g'], ['لجنة', hs.length]],
      `<p class="exs"><b>المواد:</b> ${ex.map(e => `${h(e.subject)} (${h(e.grade.split(' ')[0])})`).join('، ') || 'لا اختبارات'}</p>
      ${a.length || t.length ? `<section class="blk"><h4>الغائبون والمتأخرون</h4>${tb(['م', 'الطالب', 'رقم الجلوس', 'اللجنة', 'الصف', 'المادة', 'الحالة'], [...a, ...t].map((x, i) => tr([i + 1, nm(h(x.n)), h(x.s), h(x.h), h(x.g.split(' ')[0]), h(of(x).subject), st(x) === 1 ? tag('w', 'غائب') : tag('m', 'متأخر')])), 'cen n2')}</section>` : '<p class="dok">لا غياب ولا تأخر في هذا الاختبار.</p>'}
      ${hs.length ? `<section class="blk"><h4>الحضور حسب اللجان</h4>${tb(['اللجنة', 'المقر', 'المسجلون', 'الحاضرون', 'الغائبون', 'المتأخرون'], hs.map(k => { const m = l.filter(x => x.h === k), n = i => m.filter(x => st(x) === i).length, r = (S.lib['halls' + V.sec] || []).find(x => String(x.no) === String(k)); return tr([`<b class="big">${h(k)}</b>`, h(r ? r.place : ''), m.length, m.length - n(1), n(1) ? `<b class="chg">${n(1)}</b>` : 0, n(2) ? `<b class="chg">${n(2)}</b>` : 0]); }), 'cen')}</section>` : ''}${signs(['المرشد الطلابي', boss()])}`);
  },
  files() {
    const l = filesOf(V.sec), cs = [...new Set([...CATS, ...l.map(f => f.c)])].filter(c => l.some(f => f.c === c)); let i = 0;
    return doc(V.sec, 'فهرس ملفات الكنترول', [['القسم', SEC[V.sec].name]], [['ملف', l.length], ['تصنيف', cs.length]], `${tb(['م', 'الملف', 'التصنيف', 'الخطوات المرتبطة'], cs.flatMap(c => l.filter(f => f.c === c).map(f => tr([++i, nm(h(f.n)), h(c), f.s.map(n => `${n}. ${ST[n - 1][0]}`).join('، ')]))), 'cen n2')}`);
  },
  log() {
    const ids = new Set(mine().map(e => e.id)), l = S.log.filter(x => x.section === V.sec && ids.has(x.examId)).sort((a, b) => b.at - a.at).slice(0, 80), u = l.filter(x => x.action === 'undo').length;
    return doc(V.sec, 'سجل الحركة', [gMeta()], [['حركة', l.length], ['اعتماد', l.length - u, 'g'], ['تراجع', u, u ? 'w' : ''], ['مادة', new Set(l.map(x => x.examId)).size], ['عضو', new Set(l.map(x => x.by)).size]],
      l.length ? tb(['م', 'المنفذ', 'الإجراء', 'الخطوة', 'المادة', 'الصف', 'الوقت'], l.map((x, i) => tr([i + 1, nm(h(x.by)), x.action === 'undo' ? tag('w', 'تراجع') : tag('g', 'اعتماد'), `${x.step}. ${ST[x.step - 1][0]}`, h(x.subject), h(x.grade), stamp(x.at)])), 'cen n2') : '<p class="dok">لا حركات مسجلة بعد.</p>');
  },
  home() {
    const st = mine().map(e => [e, stats(e)]), d = st.filter(x => x[1] && !x[1].m.trial), n = d.reduce((a, x) => a + x[1].l.length, 0), av = d.length ? d.reduce((a, x) => a + x[1].avg / x[1].m.max * 100, 0) / d.length : 0, w = d.reduce((a, x) => a + x[1].wait, 0);
    return doc(V.sec, 'ملخص نتائج المواد', [gMeta()], [['مادة روجعت', `${d.length} من ${st.length}`], ['ورقة', n], ['متوسط الإتقان', d.length ? `${Math.round(av)}%` : '', 'g'], ['ملاحظة بلا قرار', w, w ? 'w' : 'g']],
      `${tb(['م', 'المادة', 'الصف', 'الأوراق', 'المتوسط', 'الإتقان', 'أعلى', 'أدنى', '50% فأكثر', 'الملاحظات'], st.map(([e, s], i) => s ? tr([i + 1, nm(h(plain(e.subject)) + TR(e)), h(e.grade), s.l.length, `<b>${num(s.avg)}</b> من ${num(s.m.max)}`, tag(s.avg / s.m.max < .6 ? 'w' : s.avg / s.m.max < .8 ? 'm' : 'g', `${Math.round(s.avg / s.m.max * 100)}%`), num(s.hi), num(s.lo), `${Math.round(s.half)}%`, waits(s.notes.length, s.wait) || 'لا يوجد']) : `<tr><td>${i + 1}</td><td>${nm(h(plain(e.subject)))}</td><td>${h(e.grade)}</td><td colspan="7" class="quiet">لم تُراجع أوراقها بعد</td></tr>`), 'cen n2')}${signs(['لجنة التدقيق', boss()])}`);
  },
  pupil(s) {
    const x = pupilBy(s), l = examsOf(V.sec).filter(e => e.grade === x.g).sort(byDate), d = l.map(e => [markOf(e, s), mkOf(e)]).filter(y => y[0] && y[0].now !== null && !y[1].trial), p = d.map(y => y[0].now / y[1].max * 100), av = p.length ? p.reduce((a, b) => a + b, 0) / p.length : null;
    return doc(V.sec, 'تقرير الطالب', [['الطالب', h(x.n)], ['الصف', h(x.g)], ['رقم الجلوس', h(s)], ['اللجنة', h(x.h)]], [['مادة روجعت', `${d.length} من ${l.length}`], ['المتوسط', av === null ? '' : `${num(av)}%`, 'g'], ['أعلى نسبة', p.length ? `${Math.round(Math.max(...p))}%` : ''], ['أدنى نسبة', p.length ? `${Math.round(Math.min(...p))}%` : '']],
      `${tb(['المادة', 'درجة المصحح', 'بعد المراجعة', 'النسبة', 'متوسط الصف', 'الترتيب', 'الملاحظات'], l.map(e => { const m = markOf(e, s), t = stats(e), a = absOf(e)[s]; return m && m.now !== null ? tr([nm(h(plain(e.subject)) + TR(e)), num(m.was), `<b>${num(m.now)}</b> من ${num(t.m.max)}`, tag(m.now / t.m.max < .5 ? 'w' : m.now / t.m.max < .7 ? 'm' : 'g', `${Math.round(m.now / t.m.max * 100)}%`), num(t.avg), t.v.filter(y => y.now > m.now).length + 1, m.n.length || 'لا يوجد']) : `<tr><td>${nm(h(plain(e.subject)))}</td><td colspan="6" class="quiet">${a && !a.l ? 'غائب' : 'لا توجد ورقة بعد'}</td></tr>`; }), 'cen n1')}
      ${l.some(e => (mkOf(e) || { rows: {} }).rows[s] && mkOf(e).rows[s].c) ? `<section class="blk"><h4>تحليل الأداء</h4><ul class="plain">${l.filter(e => mkOf(e) && mkOf(e).rows[s] && mkOf(e).rows[s].c).map(e => `<li><b>${h(plain(e.subject))}</b>: ${h(mkOf(e).rows[s].c)}</li>`).join('')}</ul></section>` : ''}${signs(['الموجه الطلابي', 'ولي الأمر', 'مدير المدرسة'])}`);
  },
  list(e) {
    const t = stats(e), a = absOf(e), l = pupilsOf(e), ab = l.filter(x => a[x.s] && !a[x.s].l && !markOf(e, x.s)).length;
    return doc(e.section, `كشف درجات المادة${TR(e)}`, exMeta(e), [['طالب', l.length], ['المتوسط', num(t.avg), 'g'], ['أعلى درجة', num(t.hi)], ['أدنى درجة', num(t.lo)], ['غائب', ab, ab ? 'w' : 'g']],
      `${tb(['م', 'رقم الجلوس', 'الطالب', 'اللجنة', ...t.m.qs.map(q => h(q.n.replace('السؤال ', ''))), 'المصحح', 'المعتمدة', 'الملاحظات'], l.map((x, i) => { const m = markOf(e, x.s); return m ? tr([i + 1, h(x.s), nm(h(x.n)), h(x.h), ...m.qs.map(num), num(m.was), `<b class="${m.now !== m.was ? 'chg' : ''}">${num(m.now)}</b>`, waits(m.n.length, m.wait)]) : `<tr><td>${i + 1}</td><td>${h(x.s)}</td><td>${nm(h(x.n))}</td><td>${h(x.h)}</td><td colspan="${t.m.qs.length + 3}" class="quiet">${a[x.s] && !a[x.s].l ? 'غائب' : 'لا توجد ورقة'}</td></tr>`; }), 'cen n3 tight')}${signs(['المصحح', 'المراجع', 'مدير المدرسة'])}`);
  },
  key(e) {
    const m = mkOf(e); return doc(e.section, `نموذج الإجابة${TR(e)}`, exMeta(e), [['الدرجة الكاملة', num(m.max), 'g'], ['سؤال', m.qs.length], ['فقرة', m.items ? m.items.length : ''], ['فقرة عُدّل نموذجها', editsOf(e, m).length]],
      m.items ? m.qs.map((q, j) => `<section class="blk"><h4>${h(q.n)}<small>${q.t ? `${h(q.t)}، ` : ''}${num(q.max)} درجات</small></h4>${tb(['الفقرة', 'السؤال', 'الإجابة المعتمدة', 'الدرجة'], m.items.map((it, i) => it.q === j ? tr([h(it.n), ltr(it.t), `<b>${keyOf(e, m, i).map(x => ltr(ansText(it, x))).join(' أو ')}</b>`, num(it.max)]) : ''), 'cen nx')}</section>`).join('') : '') + shots(e, 'key', m.key);
  },
  paper(e, s) {
    const m = mkOf(e), x = pupilBy(s) || { n: s, g: e.grade, h: '' }, k = markOf(e, s), t = stats(e), rank = k.now === null ? '' : t.v.filter(y => y.now > k.now).length + 1;
    return doc(e.section, `تقرير ورقة الطالب${TR(e)}`, [['الطالب', h(x.n)], ['رقم الجلوس', h(s)], ['اللجنة', h(x.h)], ['المادة', h(plain(e.subject))], ['الصف', h(e.grade)]], [['درجة المصحح', num(k.was)], [`بعد المراجعة من ${num(m.max)}`, num(k.now), k.now === k.was ? 'g' : 'w'], ['متوسط الصف', num(t.avg)], ['الترتيب', rank], ['ملاحظة', k.n.length, k.n.length ? 'w' : 'g']],
      `${k.r.c ? `<p class="exs"><b>التحليل:</b> ${h(k.r.c)}</p>` : ''}<section class="blk"><h4>تفصيل الأسئلة</h4>${tb(['السؤال', 'الدرجة', 'المصحح', 'بعد المراجعة', 'إتقان الصف'], m.qs.map((q, j) => tr([`${nm(h(q.n))}${q.t ? `<small>${h(q.t)}</small>` : ''}`, num(q.max), num(k.r.q[j]), `<b class="${k.qs[j] !== k.r.q[j] ? 'chg' : ''}">${num(k.qs[j])}</b>`, t.qs[j].pct === null ? '' : `${Math.round(t.qs[j].pct)}%`])), 'cen n1')}</section>
      <section class="blk"><h4>ملاحظات التصحيح</h4>${k.n.length ? repTable(e, k.n.map(n => ({ ...n, s })), true) : '<p class="dok">التصحيح مطابق لنموذج الإجابة.</p>'}</section>
      ${m.items && k.r.a ? `<section class="long"><h4>إجابات الطالب فقرة فقرة</h4>${tb(['الفقرة', 'السؤال', 'إجابة الطالب', 'النموذج', 'الدرجة'], m.items.map((it, i) => tr([`${h(m.qs[it.q].n.replace('السؤال ', ''))}، ${h(it.n)}`, ltr(it.t), ltr(ansText(it, k.r.a[i])), keyOf(e, m, i).map(y => ltr(ansText(it, y))).join(' أو '), k.r.g[i] < it.max ? `<b class="chg">${num(k.r.g[i])} من ${num(it.max)}</b>` : `${num(k.r.g[i])} من ${num(it.max)}`])), 'cen nx tight')}</section>` : ''}${signs(['المصحح', 'المراجع', 'مدير المدرسة'])}`) + shots(e, s, k.r.pg || 0);
  },
  errors(e, s) {
    const x = pupilBy(s) || { n: s, h: '' }, k = markOf(e, s);
    return doc(e.section, `تقرير أخطاء التصحيح${TR(e)}`, [['الطالب', h(x.n)], ['رقم الجلوس', h(s)], ['اللجنة', h(x.h)], ['المادة', h(plain(e.subject))], ['الصف', h(e.grade)]], [['درجة المصحح', num(k.was)], ['بعد المراجعة', num(k.now), k.now === k.was ? '' : 'w'], ['ملاحظة', k.n.length, k.n.length ? 'w' : 'g'], ['بلا قرار', k.wait, k.wait ? 'w' : 'g']], (k.n.length ? repTable(e, k.n.map(n => ({ ...n, s })), true) : '<p class="dok">التصحيح مطابق لنموذج الإجابة.</p>') + SIGN);
  }
};
const shots = (e, s, n) => Array.from({ length: n || 0 }, (_, i) => IMG[`${e.id}-${s}-${i + 1}`]).filter(u => u && u !== 'load' && u !== 'none').map(u => `<div class="shot"><img src="${u}" alt=""></div>`).join('');
/* أي مستند يناسب الشاشة المفتوحة؟ التقارير الثلاثة والاستمارة اليومية تُطبع من الشاشة نفسها */
function pickDoc() {
  if (!V.sec || V.show || !S.me || !examsOf(V.sec).length) return '';
  if (V.tab !== 'marks') { const k = V.tab === 'wheel' ? 'tracks' : V.tab; return k !== 'daily' && DOCS[k] ? DOCS[k]() : ''; }
  const m = V.mk || {}, e = S.exams.find(x => x.id === m.id && x.section === V.sec);
  if (!e) return m.seat ? (pupilBy(m.seat) ? DOCS.pupil(m.seat) : '') : DOCS.home();
  if (!mkOf(e)) return '';
  if (m.seat === 'key') return DOCS.key(e);
  if (m.seat) return markOf(e, m.seat) ? DOCS[document.body.dataset.pp ? 'errors' : 'paper'](e, m.seat) : '';
  return !m.v || m.v === 'list' ? DOCS.list(e) : m.v === 'notes' ? mReport(e, stats(e)) : '';
}
const fillDoc = () => { let x = ''; try { x = pickDoc(); } catch (er) { console.error(er); } let p = $('#pdoc'); if (!p) { p = document.createElement('div'); p.id = 'pdoc'; document.body.append(p); } p.innerHTML = x; document.body.classList.toggle('hasdoc', !!x); return p; };
addEventListener('beforeprint', () => { if (!document.body.classList.contains('hasdoc')) fillDoc(); }); // يشمل Ctrl+P
addEventListener('afterprint', () => { document.body.classList.remove('hasdoc'); const p = $('#pdoc'); if (p) p.innerHTML = ''; });
async function printNow() { const p = fillDoc(); await Promise.all([...p.querySelectorAll('img')].map(i => i.decode().catch(() => {}))); window.print(); }
