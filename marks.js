'use strict';
/* التصحيح والأرشيف: نتائج كل مادة في settings/mark-<المادة>، وصور الأوراق في settings/ans-<المادة>-<رقم الجلوس>-<الصفحة>، وقرار المراجع في steps.fix */
const MK = {}, IMG = {};
const NK = { sum: 'خطأ في الجمع', key: 'مخالف لنموذج الإجابة', miss: 'إجابة بلا تصحيح', over: 'أعلى من درجة السؤال', judge: 'يحتاج رأي المعلم', read: 'خط غير واضح' };
const num = v => v === null || v === undefined || Number.isNaN(v) ? '' : String(Math.round(v * 100) / 100);
const mkOf = e => MK[e.id] && MK[e.id] !== 'load' && MK[e.id] !== 'none' ? MK[e.id] : null;
async function loadMarks(l) {
  const w = l.filter(e => !MK[e.id]); if (!w.length) return; w.forEach(e => { MK[e.id] = 'load'; });
  await Promise.all(w.map(async e => { try { MK[e.id] = await store.getMark(e.id) || 'none'; } catch (er) { console.error(er); delete MK[e.id]; toast(errText(er), true); MK[e.id] = 'none'; } }));
  paint();
}
const pupilsOf = e => (S.lib['pupils' + e.section] || []).filter(x => x.g === e.grade);
const pupilBy = s => [...(S.lib.pupilsmid || []), ...(S.lib.pupilssec || [])].find(x => x.s === s);
const nid = n => `${n.q}${n.k}${n.i === undefined ? '' : n.i}`;
const fixOf = (e, s, n) => ((e.steps && e.steps.fix) || {})[`${s}_${nid(n)}`];
/* نموذج الإجابة: الأصل في m.items، وتعديلاته في steps.key، وعليها يُعاد تصحيح إجابات الطلاب المسجلة فقرة فقرة */
const nk = v => norm(String(v === undefined || v === null ? '' : v).toLowerCase()).replace(/\s+/g, ' ').trim();
const keyEdit = (e, i) => ((e.steps && e.steps.key) || {})[i];
const keyOf = (e, m, i) => (keyEdit(e, i) || m.items[i]).k;
const autoMark = (it, k, a) => k.includes('*') ? it.max : it.y === 't' ? null : nk(a) && k.some(x => nk(x) === nk(a)) ? it.max : 0;
const itemName = (m, i) => `${m.qs[m.items[i].q].n}، ${m.items[i].n}`;
const ansText = (it, a) => a === '*' ? 'الدرجة للجميع' : !a ? 'بلا إجابة' : it.o && it.o[a] ? `${a}) ${it.o[a]}` : a;
const ltr = t => `<bdi dir="auto">${h(t)}</bdi>`;
function recheck(e, m, r, keys) {
  const out = { n: [], adj: m.qs.map(() => 0), ch: [] }, K = i => keys ? (keys[i] || m.items[i].k) : keyOf(e, m, i), ed = i => keys ? !!keys[i] : !!keyEdit(e, i);
  if (!m.items || !r.a) { out.n = r.n || []; return out; }
  m.qs.forEach((q, j) => { const l = m.items.map((x, i) => i).filter(i => m.items[i].q === j), g = l.reduce((a, i) => a + (r.g[i] || 0), 0), cut = l.filter(i => (r.g[i] || 0) < m.items[i].max); if (r.q[j] !== null && Math.abs(g - r.q[j]) > .001) out.n.push({ q: j, k: 'sum', d: g - r.q[j], t: `الدرجة المكتوبة ${num(r.q[j])} من ${num(q.max)}، ومجموع درجات الفقرات كما وضعها المصحح ${num(g)}.${cut.length ? ` الخصم في ${cut.length === 1 ? 'فقرة واحدة فقط' : 'الفقرات'}: ${cut.map(i => m.items[i].n).join('، ')}.` : ''}` }); });
  if (r.tot !== null && r.q.every(v => v !== null)) { const t = r.q.reduce((a, v) => a + v, 0); if (Math.abs(t - r.tot) > .001) out.n.push({ q: -1, k: 'sum', d: t - r.tot, t: `المجموع المكتوب ${num(r.tot)}، ومجموع درجات الأسئلة ${num(t)}.` }); }
  m.items.forEach((it, i) => {
    const g = r.g[i] || 0, a = autoMark(it, K(i), r.a[i]), x = (r.x || []).includes(i); /* x: فقرة نالت درجة جزئية أو قرارها للمعلم */
    if (x && a < g) return;
    if (ed(i)) { if (a === null) out.n.push({ q: it.q, k: 'judge', i, d: null, t: `تغيّر نموذج إجابة الفقرة ${it.n}. راجع إجابة الطالب: «${r.a[i]}».` }); else if (a !== g) { out.adj[it.q] += a - g; out.ch.push({ i, d: a - g }); } }
    else if (!x && a !== null && a !== g) out.n.push({ q: it.q, k: 'key', i, d: a - g, t: `الفقرة ${it.n}: إجابة الطالب «${ansText(it, r.a[i])}»، والنموذج «${K(i).map(x => ansText(it, x)).join(' أو ')}». وضع المصحح ${num(g)}، والصحيح ${num(a)}.` });
  });
  out.n.push(...(r.n || []).filter(n => n.i === undefined || !ed(n.i))); return out;
}
/* درجة الطالب: درجة المصحح مضافًا إليها فروق الملاحظات المعتمدة */
function markOf(e, s) {
  const m = mkOf(e), r = m && m.rows[s]; if (!r) return null;
  const c = recheck(e, m, r), n = c.n.map(x => { const f = fixOf(e, s, x); return { ...x, f, v: f && f.m !== undefined ? f.m : x.d || 0 }; }), ok = n.filter(x => x.f && x.f.d === 1), adj = c.adj.reduce((a, x) => a + x, 0);
  return { r, n, ch: c.ch, wait: n.filter(x => !x.f).length, was: r.tot, now: r.tot === null ? null : r.tot + adj + ok.reduce((a, x) => a + x.v, 0), qs: r.q.map((v, i) => v === null && !ok.some(x => x.q === i) ? null : (v || 0) + c.adj[i] + ok.filter(x => x.q === i).reduce((a, x) => a + x.v, 0)) };
}
function stats(e) {
  const m = mkOf(e); if (!m) return null;
  const l = Object.keys(m.rows).map(s => ({ s, p: pupilBy(s), ...markOf(e, s) })), v = l.filter(x => x.now !== null).sort((a, b) => b.now - a.now), n = v.length, at = p => v.filter(x => x.now / m.max * 100 >= p).length;
  const notes = l.flatMap(x => x.n.map(y => ({ ...y, s: x.s, p: x.p, r: x.r })));
  return { m, l, v, n, notes, wait: notes.filter(x => !x.f).length, avg: n ? v.reduce((a, x) => a + x.now, 0) / n : 0, med: n ? (v[Math.floor((n - 1) / 2)].now + v[Math.ceil((n - 1) / 2)].now) / 2 : 0, hi: n ? v[0].now : 0, lo: n ? v[n - 1].now : 0, half: n ? at(50) / n * 100 : 0,
    bands: [[90, 101], [80, 90], [70, 80], [60, 70], [50, 60], [0, 50]].map(([a, b]) => [a === 0 ? 'أقل من 50%' : b === 101 ? '90% فأكثر' : `${a}% إلى ${b - 1}%`, v.filter(x => { const p = x.now / m.max * 100; return p >= a && p < b; }).length]),
    qs: m.qs.map((q, i) => { const a = l.map(x => x.qs[i]).filter(x => x !== null); return { ...q, i, pct: a.length ? a.reduce((s, x) => s + x, 0) / a.length / q.max * 100 : null, zero: a.filter(x => x === 0).length, full: a.filter(x => x >= q.max).length }; }) };
}
const TR = e => mkOf(e) && mkOf(e).trial ? ' <em class="trial">تجريبي</em>' : '';
const trialBar = e => TR(e) ? `<div class="review trialbar"><p><b>نموذج تجريبي</b> لتجربة مراجعة التصحيح، ولا يُعد نتيجة معتمدة. يُستبدل تلقائيًا عند إضافة نتائج المادة الفعلية.</p>${isAdmin() ? `<button class="mini line nopr" data-a="deltrial" data-id="${h(e.id)}">${V.mk.del === e.id ? 'تأكيد الحذف' : 'حذف النموذج التجريبي'}</button>` : ''}</div>` : '';
const exName = e => `${h(plain(e.subject))}، ${h(e.grade)}`;
const mbtn = (o, t, c = 'mini line') => `<button class="${c}" data-a="mk" ${Object.entries(o).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')}>${t}</button>`;
function marks() {
  const m = V.mk = V.mk || {}, l = examsOf(V.sec).filter(e => !V.grade || e.grade === V.grade).sort(byDate);
  if (m.sec !== V.sec) V.mk = { sec: V.sec };
  loadMarks(examsOf(V.sec));
  const e = S.exams.find(x => x.id === V.mk.id && x.section === V.sec);
  if (V.mk.seat) return e ? paper(e, V.mk.seat) : pupilFile(V.mk.seat);
  return e ? markExam(e) : markHome(l);
}
const wrapHead = (t, sub, acts = '') => `<div class="sheethead"><h2>${t}<small>${sub}</small></h2><div class="acts">${acts}</div></div>`;
const PR = () => PREVIEW ? '' : '<button class="btn line" data-a="print">طباعة</button>';
const loadingMk = l => l.some(e => MK[e.id] === 'load' || !MK[e.id]);
function markHome(l) {
  const st = l.map(e => [e, stats(e)]), has = st.filter(x => x[1]), w = has.filter(x => !x[1].m.trial).reduce((a, x) => a + x[1].wait, 0);
  return `${wrapHead('التصحيح والأرشيف', 'أوراق إجابات الطلاب، ومراجعة تصحيحها، وتحليل درجات كل مادة.', `${isAdmin() ? '<label class="btn line up">إضافة نتائج مراجعة<input type="file" id="f-marks" accept=".json" multiple></label>' : ''}${has.length ? PR() : ''}`)}
  <div class="mfind nopr"><input id="mfind" type="search" placeholder="اسم الطالب أو رقم الجلوس" aria-label="ابحث عن طالب لفتح أوراقه" autocomplete="off" value="${h(V.mk.q || '')}"><ul id="mres" class="mres">${pupilHits(V.mk.q)}</ul></div>
  ${w ? `<div class="review"><h3>${count(w, 'ملاحظة واحدة تنتظر', 'ملاحظتان تنتظران', 'ملاحظات تنتظر', 'ملاحظة تنتظر')} قرار المراجع</h3><ul>${has.filter(x => x[1].wait && !x[1].m.trial).map(([x, s]) => `<li>${exName(x)}: ${s.wait}</li>`).join('')}</ul></div>` : ''}
  ${l.some(x => knOf(x).some(n => !n[1].r)) ? `<div class="review"><h3>ملاحظات على نموذج الإجابة بانتظار إعادة التصحيح</h3><ul>${l.filter(x => knOf(x).some(n => !n[1].r)).map(x => `<li>${exName(x)}</li>`).join('')}</ul></div>` : ''}
  ${loadingMk(l) ? '<p class="quiet">جارٍ فتح الأرشيف…</p>' : ''}
  <div class="mscroll"><table class="mt"><thead><tr><th>المادة</th><th>الأوراق</th><th>المتوسط</th><th>أعلى درجة</th><th>أدنى درجة</th><th>50% فأكثر</th><th>الملاحظات</th><th class="nopr"></th></tr></thead><tbody>${st.map(([e, s]) => { const t = pupilsOf(e).length - Object.values(absOf(e)).filter(a => !a.l).length; return `<tr><td><b>${h(plain(e.subject))}</b>${TR(e)}<small>${h(e.grade)}</small></td>${s ? `<td>${s.l.length} من ${t}</td><td><b>${num(s.avg)}</b> من ${num(s.m.max)}</td><td>${num(s.hi)}</td><td>${num(s.lo)}</td><td>${Math.round(s.half)}%</td><td>${s.notes.length ? `${s.notes.length}${s.wait ? `<small class="late">${s.wait} بلا قرار</small>` : ''}` : 'لا يوجد'}</td><td class="nopr">${mbtn({ id: e.id }, 'فتح المادة', 'mini')}</td>` : `<td colspan="6" class="quiet">لم تُراجع أوراقها بعد</td><td class="nopr"></td>`}</tr>`; }).join('')}</tbody></table></div>`;
}
function pupilHits(q) {
  const n = norm((q || '').trim()); if (n.length < 2) return '';
  const l = (S.lib['pupils' + V.sec] || []).filter(x => pupilHit(x, n)).slice(0, 12);
  return l.length ? l.map(x => `<li>${mbtn({ seat: x.s }, `<b>${h(x.n)}</b><small>${h(x.g)}، ${h(x.s)}، لجنة ${h(x.h)}</small>`, '')}</li>`).join('') : '<li class="quiet">لا يوجد طالب بهذا الاسم أو الرقم.</li>';
}
function pupilFile(s) {
  const x = pupilBy(s); if (!x) return '<p class="quiet">هذا الطالب غير مسجل.</p>';
  const l = examsOf(V.sec).filter(e => e.grade === x.g).sort(byDate), d = l.map(e => [e, markOf(e, s), mkOf(e)]).filter(y => y[1] && y[1].now !== null && !y[2].trial), p = d.length ? d.reduce((a, y) => a + y[1].now / y[2].max * 100, 0) / d.length : null;
  return `${wrapHead(h(x.n), `${h(x.g)}، رقم الجلوس ${h(s)}، لجنة ${h(x.h)}${p === null ? '' : `. متوسطه ${num(p)}% في ${nExams(d.length)}`}`, `${mbtn({}, 'رجوع', 'btn line')}${PR()}`)}
  <div class="mscroll"><table class="mt"><thead><tr><th>المادة</th><th>درجة المصحح</th><th>بعد المراجعة</th><th>متوسط الصف</th><th>الترتيب</th><th>الملاحظات</th><th class="nopr"></th></tr></thead><tbody>${l.map(e => { const m = markOf(e, s), t = stats(e), a = absOf(e)[s]; return `<tr><td><b>${h(plain(e.subject))}</b>${TR(e)}</td>${m ? `<td>${num(m.was)}</td><td><b>${num(m.now)}</b> من ${num(t.m.max)}</td><td>${num(t.avg)}</td><td>${m.now === null ? '' : t.v.filter(y => y.now > m.now).length + 1}</td><td>${m.n.length || 'لا يوجد'}</td><td class="nopr">${mbtn({ id: e.id, seat: s }, 'فتح الورقة', 'mini')}</td>` : `<td colspan="6" class="quiet">${a && !a.l ? 'غائب' : 'لا توجد ورقة بعد'}</td>`}</tr>`; }).join('')}</tbody></table></div>`;
}
function markExam(e) {
  const t = stats(e), v = V.mk.v || 'list';
  const head = wrapHead(exName(e), t ? `${t.l.length} ورقة، الدرجة من ${num(t.m.max)}${e.teacher ? `، المعلم ${h(e.teacher)}` : ''}` : '', `${mbtn({}, 'كل المواد', 'btn line')}${t && t.m.key ? mbtn({ id: e.id, seat: 'key' }, 'نموذج الإجابة', 'btn line') : ''}${PR()}`);
  if (!t) return `${head}<p class="quiet">${MK[e.id] === 'none' ? 'لم تُراجع أوراق هذه المادة بعد.' : 'جارٍ فتح الأرشيف…'}</p>`;
  return `${head}${trialBar(e)}<div class="sess nopr" role="group" aria-label="عرض المادة">${[['list', 'الطلاب', t.l.length], ['notes', 'ملاحظات التصحيح', t.notes.length], ['rep', 'تقرير الأخطاء', t.wait ? `${t.wait} بلا قرار` : 'مكتمل'], ['sum', 'تقرير التجميعات', (n => n ? count(n, 'خطأ واحد', 'خطآن', 'أخطاء', 'خطأ') : 'سليم')(tally(e, t).filter(x => x.bad).length)], ['stat', 'تحليل الدرجات', `${num(t.avg)} متوسط`]].map(([k, n, c]) => `<button data-a="mk" data-id="${h(e.id)}" data-v="${k}" aria-pressed="${k === v}"><b>${n}</b><small>${c}</small></button>`).join('')}</div>${{ list: mList, notes: mNotes, rep: mReport, sum: mSum, stat: mStat }[v](e, t)}`;
}
function mList(e, t) {
  const a = absOf(e);
  return `<div class="mscroll"><table class="mt"><thead><tr><th>رقم الجلوس</th><th>الطالب</th><th>اللجنة</th><th>درجة المصحح</th><th>بعد المراجعة</th><th>الملاحظات</th><th class="nopr"></th></tr></thead><tbody>${pupilsOf(e).map(x => { const m = markOf(e, x.s); return `<tr><td>${h(x.s)}</td><td><b>${h(x.n)}</b></td><td>${h(x.h)}</td>${m ? `<td>${num(m.was)}</td><td><b class="${m.now !== m.was ? 'chg' : ''}">${num(m.now)}</b></td><td>${m.n.length ? `${m.n.length}${m.wait ? `<small class="late">${m.wait} بلا قرار</small>` : ''}` : 'لا يوجد'}</td><td class="nopr">${mbtn({ id: e.id, seat: x.s }, 'فتح الورقة', 'mini')}</td>` : `<td colspan="4" class="quiet">${a[x.s] && !a[x.s].l ? 'غائب' : 'لا توجد ورقة'}</td>`}</tr>`; }).join('')}</tbody></table></div>`;
}
const decision = n => { const d = n.f && n.f.d, j = n.k === 'judge'; return d === 1 ? (j ? (n.f.m !== undefined ? 'عدّل المراجع الدرجة' : 'اعتُمدت الإجابة') : 'اعتُمدت الملاحظة') : d === -1 ? (j ? 'بقيت درجة المصحح' : 'درجة المصحح صحيحة') : 'بلا قرار'; };
const signed = v => `<bdi dir="ltr">${v > 0 ? '+' : ''}${num(v)}</bdi>`;
function noteRow(e, s, n, who) {
  const m = mkOf(e), q = m.qs[n.q], ed = canEdit(e.section), d = n.f && n.f.d, j = n.k === 'judge', k = h(`${s}_${nid(n)}`), id = h(e.id), cur = q ? m.rows[s].q[n.q] : null;
  const b = (v, t) => `<button class="mini ${d === v && !(n.f && n.f.m !== undefined) ? '' : 'line'}" data-a="fix" data-id="${id}" data-k="${k}" data-d="${v}" aria-pressed="${d === v}">${t}</button>`;
  return `<li class="${d === 1 ? 'yes' : d === -1 ? 'no' : ''}"><div>${who || ''}<b>${NK[n.k] || ''}${q ? `، ${h(q.n)}` : ''}</b><p>${h(n.t)}</p>${n.d ? `<p class="dl">${j ? 'عند اعتماد الإجابة' : 'الفرق المقترح'}: ${signed(n.d)}</p>` : ''}${d ? `<small>${decision(n)}${n.f.m !== undefined ? ` (${signed(n.f.m)})` : ''}، ${h(n.f.by)}، ${stamp(n.f.at)}</small>` : ''}</div>${ed ? `<div class="acts nopr">${j ? b(1, 'اعتماد الإجابة') + (n.d ? b(-1, 'إبقاء درجة المصحح') : '') + (q && cur !== null ? `<form data-f="fixv" class="fixv" data-id="${id}" data-k="${k}" data-cur="${cur}" data-max="${q.max}"><label>درجة أخرى للسؤال<input type="number" step="0.5" min="0" max="${q.max}" value="${num(cur + (n.f && n.f.m !== undefined ? n.f.m : 0))}" id="v-${k}"></label><button class="mini line">حفظ</button></form>` : '') : b(1, 'الملاحظة صحيحة') + b(-1, 'درجة المصحح صحيحة')}</div>` : ''}</li>`;
}
function mNotes(e, t) {
  if (!t.notes.length) return '<p class="dok">لا ملاحظات على تصحيح هذه المادة.</p>';
  const by = Object.keys(NK).map(k => [NK[k], t.notes.filter(n => n.k === k).length]).filter(x => x[1]);
  return `<p class="mline">${by.map(([k, n]) => `${k}: <b>${n}</b>`).join('، ')}. لا تتغير درجة أي طالب إلا بعد اعتماد الملاحظة.</p><ul class="mnotes">${[...t.notes].sort((a, b) => (a.f ? 1 : 0) - (b.f ? 1 : 0)).map(n => noteRow(e, n.s, n, `<button class="who" data-a="mk" data-id="${h(e.id)}" data-seat="${h(n.s)}">${h(n.p ? n.p.n : n.s)}<small>${h(n.s)}${n.p ? `، لجنة ${h(n.p.h)}` : ''}</small></button>`)).join('')}</ul>`;
}
const editsOf = (e, m) => m.items ? m.items.map((_, i) => i).filter(i => keyEdit(e, i)) : [];
const editList = (e, m) => { const l = editsOf(e, m); return l.length ? `<h3>تعديلات نموذج الإجابة</h3><ul class="medits">${l.map(i => { const it = m.items[i], k = keyEdit(e, i); return `<li><b>${h(itemName(m, i))}</b>: ${k.k.map(x => ltr(ansText(it, x))).join(' أو ')} <small>كان ${it.k.map(x => ltr(ansText(it, x))).join(' أو ')}. ${h(k.by)}، ${stamp(k.at)}</small></li>`; }).join('')}</ul>` : ''; };
const repTable = (e, l, one) => { const m = mkOf(e); return `<div class="mscroll"><table class="mt mrep"><thead><tr>${one ? '' : '<th>الطالب</th>'}<th>السؤال</th><th>نوع الخطأ</th><th>البيان</th><th>درجة المصحح</th><th>الفرق</th><th>القرار</th></tr></thead><tbody>${l.map(n => { const q = m.qs[n.q], r = m.rows[n.s]; return `<tr>${one ? '' : `<td><b>${h(n.p ? n.p.n : n.s)}</b><small>${h(n.s)}</small></td>`}<td>${q ? h(q.n) : 'المجموع'}</td><td>${NK[n.k]}</td><td>${h(n.t)}</td><td>${q ? `${num(r.q[n.q])} من ${num(q.max)}` : num(r.tot)}</td><td>${n.f && n.f.d === 1 ? signed(n.v) : n.d ? signed(n.d) : ''}</td><td class="nw">${decision(n)}${n.f ? `<small>${h(n.f.by)}</small>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`; };
const knOf = e => Object.entries((e.steps && e.steps.knote) || {}).sort((a, b) => a[0] < b[0] ? -1 : 1);
const knList = (e, ed) => knOf(e).map(([k, n]) => `<li class="${n.r ? 'yes' : ''}"><div><p><b>${h(n.t)}</b></p><small>${h(n.by)}، ${stamp(n.at)}</small>${n.r ? `<p>أُعيد التصحيح: ${h(n.r)}</p>` : '<p class="dl">بانتظار إعادة التصحيح</p>'}</div>${ed && !n.r ? `<div class="acts nopr"><button class="mini line" data-a="kndel" data-id="${h(e.id)}" data-k="${k}">حذف الملاحظة</button></div>` : ''}</li>`).join('');
const knBox = (e, ed) => { const l = knList(e, ed); return ed || l ? `<section class="knote"><h3>ملاحظات على نموذج الإجابة</h3>${ed ? `<form data-f="knote" class="nopr" data-id="${h(e.id)}"><label for="kn-text">اكتب التعديل المطلوب بكلامك، مثل: في السؤال الرابع B3 اقبل passport أيضًا.</label><textarea id="kn-text" rows="3" maxlength="600">${h(V.mk.kn || '')}</textarea><button class="btn">إرسال الملاحظة</button></form>` : ''}${l ? `<ul class="mnotes">${l}</ul>` : ''}</section>` : ''; };
const SIGN = '<div class="msign"><p>المصحح: <i></i></p><p>المراجع: <i></i></p><p>مدير المدرسة: <i></i></p></div>';
/* ترويسة موحدة للتقارير المطبوعة، وتحتها أرقام التقرير */
const dHead = (sec, title, meta, cards) => `<header class="rhead"><img src="assets/logo.png?v=4" alt=""><div><b>${h(schoolOf(sec))}</b><span>${h(S.settings.term)} ${h(S.settings.year)}هـ</span></div><h3>${title}</h3><dl>${[...meta, ['التاريخ', `${hij(today())} ${h(S.settings.year)}هـ، ${today().split('-').reverse().map(Number).join('/')}م`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></header><ul class="rcards" style="--n:${cards.length}">${cards.map(([n, v, c]) => `<li class="${c || ''}"><b>${v}</b>${n}</li>`).join('')}</ul>`;
const exMeta = e => [['المادة', h(plain(e.subject))], ['الصف', h(e.grade)], ['المعلم', h(e.teacher || '')]];
const repHead = (e, t, title, cards) => dHead(e.section, title, exMeta(e), cards);
function mReport(e, t) {
  const ch = t.l.filter(x => x.now !== x.was), n = [...t.notes].sort((a, b) => String(a.s).localeCompare(String(b.s)) || a.q - b.q);
  return `<div class="rdoc">${repHead(e, t, 'تقرير أخطاء التصحيح', [['ورقة', t.l.length], ['ملاحظة', n.length, n.length ? 'w' : 'g'], ['عليها قرار', n.length - t.wait, 'g'], ['بلا قرار', t.wait, t.wait ? 'w' : 'g'], ['درجة تغيرت', ch.length]])}
  ${n.length ? repTable(e, n) : '<p class="dok">لا أخطاء في تصحيح هذه المادة.</p>'}
  ${ch.length ? `<h3>درجات تغيرت بعد المراجعة</h3><table class="mt"><thead><tr><th>الطالب</th><th>درجة المصحح</th><th>بعد المراجعة</th></tr></thead><tbody>${ch.map(x => `<tr><td><b>${h(x.p ? x.p.n : x.s)}</b></td><td>${num(x.was)}</td><td><b class="chg">${num(x.now)}</b></td></tr>`).join('')}</tbody></table>` : ''}${editList(e, t.m)}${knOf(e).length ? knBox(e, false) : ''}${SIGN}</div>`;
}
/* تقرير التجميعات: جمع الفقرات داخل كل سؤال، ثم جمع الأسئلة، ومقارنتهما بالمكتوب على الورقة */
const tally = (e, t) => t.l.map(x => {
  const r = x.r, q = t.m.qs.map((_, j) => t.m.items && r.g ? t.m.items.reduce((a, it, i) => a + (it.q === j ? r.g[i] || 0 : 0), 0) : r.q[j]), miss = r.tot === null || q.some(v => v === null);
  const ne = (a, b) => a !== null && b !== null && Math.abs(a - b) > .001, sum = l => l.reduce((a, v) => a + (v || 0), 0), right = sum(q);
  const why = [...q.map((v, j) => ne(v, r.q[j]) ? t.m.qs[j].n : '').filter(Boolean), !miss && ne(sum(r.q), r.tot) ? 'المجموع الكلي' : ''].filter(Boolean);
  return { ...x, q, right, miss, why, bad: why.length > 0, d: miss ? null : right - r.tot };
}).sort((a, b) => a.s < b.s ? -1 : 1);
function mSum(e, t) {
  const l = tally(e, t), bad = l.filter(x => x.bad), on = V.mk.so && bad.length, up = bad.filter(x => x.d > 0).length, dn = bad.filter(x => x.d < 0).length, fl = (v, n) => `<button class="mini ${!!on === !!v ? '' : 'line'}" data-a="msum" data-v="${v}" aria-pressed="${!!on === !!v}">${n}</button>`;
  const qc = (x, j) => { const w = x.r.q[j], c = x.q[j]; return w !== null && c !== null && Math.abs(w - c) > .001 ? `<td class="tbad"><s>${num(w)}</s> <b>${num(c)}</b></td>` : `<td>${num(w)}</td>`; };
  return `<div class="rdoc">${repHead(e, t, 'تقرير التجميعات', [['ورقة', l.length], ['تجميعها صحيح', l.length - bad.length, 'g'], ['فيها خطأ تجميع', bad.length, bad.length ? 'w' : 'g'], ['درجتها تزيد', up], ['درجتها تنقص', dn]])}
  ${bad.length ? `<p class="acts nopr">${fl('', 'كل الأوراق')}${fl(1, 'أخطاء التجميع فقط')}</p>` : ''}
  <div class="mscroll"><table class="mt msum"><thead><tr><th>م</th><th>رقم الجلوس</th><th>الطالب</th><th>اللجنة</th>${t.m.qs.map(q => `<th>${h(q.n.replace('السؤال ', ''))}<small>من ${num(q.max)}</small></th>`).join('')}<th>المكتوب</th><th>الصحيح</th><th>الفرق</th><th>موضع الخطأ</th></tr></thead><tbody>${(on ? bad : l).map((x, i) => `<tr class="${x.bad ? 'tr-bad' : ''}"><td>${i + 1}</td><td>${h(x.s)}</td><td><button class="who" data-a="mk" data-id="${h(e.id)}" data-seat="${h(x.s)}">${h(x.p ? x.p.n : x.s)}</button></td><td>${h(x.p ? x.p.h : '')}</td>${t.m.qs.map((_, j) => qc(x, j)).join('')}<td>${num(x.r.tot)}</td><td><b>${x.miss ? '' : num(x.right)}</b></td><td>${x.d ? signed(x.d) : ''}</td><td>${x.bad ? `<span class="tag w">${x.why.join('، ')}</span>` : x.miss ? '<span class="tag w">درجة ناقصة</span>' : '<span class="tag g">صحيح</span>'}</td></tr>`).join('')}</tbody></table></div>
  <p class="quiet">يراجع هذا التقرير الجمع فقط بالدرجات التي وضعها المصحح. لا تتغير درجة الطالب إلا بعد اعتماد الملاحظة في «ملاحظات التصحيح».</p><div class="msign"><p>جمعه: <i></i></p><p>راجعه: <i></i></p><p>دققه: <i></i></p></div></div>`;
}
/* صفحة نموذج الإجابة: التعديل يُجهَّز في V.mk.ke ولا يُحفظ إلا بزر الحفظ */
const draftKeys = (e, m) => { const o = {}; m.items.forEach((it, i) => { const k = V.mk.ke && V.mk.ke[i] ? V.mk.ke[i] : keyEdit(e, i) ? keyEdit(e, i).k : null; if (k && !sameKey(k, it.k)) o[i] = k; }); return o; };
const sameKey = (a, b) => a.length === b.length && a.every(x => b.some(y => nk(y) === nk(x)));
const autoTotal = (e, m, s, keys) => recheck(e, m, m.rows[s], keys).adj.reduce((a, x) => a + x, 0);
function keyPage(e, m) {
  const ed = canEdit(e.section) && m.items, on = ed && V.mk.kedit, dk = m.items ? draftKeys(e, m) : {}, dirty = on && m.items.some((it, i) => !sameKey(dk[i] || it.k, keyOf(e, m, i))), hit = dirty ? Object.keys(m.rows).filter(s => Math.abs(autoTotal(e, m, s, dk) - autoTotal(e, m, s)) > .001).length : 0;
  const item = (it, i) => { const k = dk[i] || it.k, star = k => on ? `<button class="all" data-a="kset" data-i="${i}" data-v="*" aria-pressed="${k.includes('*')}">الدرجة للجميع</button>` : k.includes('*') ? '<button class="all" disabled aria-pressed="true">الدرجة للجميع</button>' : '', c = a => Object.values(m.rows).filter(r => r.a && nk(r.a[i]) === nk(a)).length; return `<li class="${dk[i] ? 'ch' : ''}"><div><b>${h(it.n)}</b> ${ltr(it.t)}<small>${num(it.max)} ${it.max > 2 ? 'درجات' : 'درجة'}</small></div>${it.o ? `<div class="kopt" role="group" aria-label="${h(it.n)}">${Object.keys(it.o).map(a => `<button ${on ? `data-a="kset" data-i="${i}" data-v="${h(a)}"` : 'disabled'} aria-pressed="${k.includes(a)}">${ltr(ansText(it, a))}${c(a) ? `<small>اختارها ${c(a)}</small>` : ''}</button>`).join('')}${star(k)}</div>` : on ? `<input data-ki="${i}" id="ki-${i}" dir="auto" value="${h(k.filter(x => x !== '*').join(' | '))}" aria-label="إجابة الفقرة ${h(it.n)}"><div class="kopt">${star(k)}</div>` : `<p>${k.map(ltr).join(' أو ')}</p>`}${dk[i] ? `<small>الأصل: ${it.k.map(x => ltr(ansText(it, x))).join(' أو ')}</small>` : ''}</li>`; };
  return `${wrapHead('نموذج الإجابة', exName(e), `${ed && !on ? mbtn({ id: e.id, seat: 'key', v: 'edit' }, 'تعديل نموذج الإجابة', 'btn') : ''}${mbtn({ id: e.id }, 'رجوع للمادة', 'btn line')}${on ? '' : PR()}`)}${trialBar(e)}
  ${on ? `<div class="kbar ${dirty ? 'on' : ''}"><p>${dirty ? (hit ? `عند الحفظ يُعاد التصحيح، وتتغير درجة ${count(hit, 'طالب واحد', 'طالبين', 'طلاب', 'طالبًا')}.` : 'عند الحفظ يُعاد التصحيح، ولن تتغير أي درجة تلقائيًا.') : 'اضغط الإجابة لاعتمادها أو إلغائها. يمكن قبول أكثر من إجابة للفقرة الواحدة.'}</p><div class="acts"><button class="btn" data-a="ksave" data-id="${h(e.id)}" ${dirty ? '' : 'disabled'}>حفظ وإعادة التصحيح</button><button class="btn line" data-a="kcancel">إلغاء</button></div></div>` : ''}
  <div class="mpaper"><div class="minfo">${on ? '' : knBox(e, canEdit(e.section))}${m.items ? m.qs.map((q, j) => `<h3>${h(q.n)}<small>${h(q.t || '')}، ${num(q.max)} درجات</small></h3><ul class="kitems">${m.items.map((it, i) => it.q === j ? item(it, i) : '').join('')}</ul>`).join('') : '<p class="quiet">إجابات هذه المادة غير مسجلة فقرة فقرة، فلا يمكن إعادة التصحيح تلقائيًا.</p>'}${editList(e, m)}</div><div class="mpages">${pages(e, 'key', m.key || 0)}</div></div>`;
}
const barRow = (t, p, v, c = '') => `<li class="${c}"><span>${t}</span><i><u style="width:${Math.max(0, Math.min(100, p))}%"></u></i><b>${v}</b></li>`;
function mStat(e, t) {
  const m = t.m, mx = Math.max(1, ...t.bands.map(b => b[1])), top = t.v.filter((x, i) => i < 5 || (x.now === t.v[4].now && i < 10)), low = t.v.filter(x => x.now / m.max < .5).reverse(), pc = v => `${Math.round(v)}%`;
  const it = m.items ? m.items.map((x, i) => { const l = t.l.filter(r => r.r.g); return { q: m.qs[x.q].n, n: x.n, t: x.o && x.o['صح'] ? `الحكم على العبارة «${x.t}»` : x.t, pct: l.reduce((a, r) => a + (r.r.g[i] || 0), 0) / (l.length * x.max || 1) * 100, full: l.filter(r => (r.r.g[i] || 0) >= x.max).length, of: l.length }; }).sort((a, b) => a.pct - b.pct).slice(0, 6).filter(x => x.pct < 90) : [];
  const hl = [...new Set(t.v.map(x => x.p && x.p.h).filter(Boolean))].sort((a, b) => a - b).map(k => { const v = t.v.filter(x => x.p && x.p.h === k); return { k, n: v.length, avg: v.reduce((a, x) => a + x.now, 0) / v.length }; });
  const li = x => `<li><b>${h(x.p ? x.p.n : x.s)}</b><span>${num(x.now)}</span></li>`, lvl = p => p < 60 ? 'low' : p < 80 ? 'mid' : '', bq = [...t.qs].filter(q => q.pct !== null).sort((a, b) => b.pct - a.pct);
  const say = t.n ? [`متوسط الصف ${num(t.avg)} من ${num(m.max)}، أي ${pc(t.avg / m.max * 100)}، وحصل ${pc(t.half)} من الطلاب على نصف الدرجة أو أكثر.`, bq.length > 1 ? `الأعلى إتقانًا ${h(bq[0].n)} (${pc(bq[0].pct)})، والأقل ${h(bq[bq.length - 1].n)} (${pc(bq[bq.length - 1].pct)}).` : '', it.length ? `أكثر ما يحتاج إعادة شرح: ${it.slice(0, 3).map(x => h(x.t)).join('، ثم ')}.` : ''].filter(Boolean) : [];
  return `<div class="rdoc rstat">${repHead(e, t, 'تقرير تحليل الدرجات', [['المتوسط', num(t.avg)], ['الوسيط', num(t.med)], ['أعلى درجة', num(t.hi), 'g'], ['أدنى درجة', num(t.lo), 'w'], ['50% فأكثر', pc(t.half), 'g']])}
  ${say.length ? `<ul class="rsay">${say.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
  <div class="rgrid"><section><h4>توزيع الطلاب على الدرجات</h4><ul class="bars">${t.bands.map(([n, c], i) => barRow(n, c / mx * 100, c, i === 5 ? 'low' : i > 2 ? 'mid' : '')).join('')}</ul></section>
  <section><h4>نسبة إتقان كل سؤال</h4><ul class="bars">${t.qs.map(q => barRow(`${h(q.n)}${q.t ? `<small>${h(q.t)}</small>` : ''}`, q.pct || 0, q.pct === null ? '' : pc(q.pct), q.pct === null ? '' : lvl(q.pct))).join('')}</ul></section>
  ${it.length ? `<section class="wide"><h4>المهارات الأقل إتقانًا</h4><table class="mt"><thead><tr><th>المهارة</th><th>موضعها</th><th>الدرجة الكاملة</th><th>الإتقان</th></tr></thead><tbody>${it.map(x => `<tr><td>${ltr(x.t)}</td><td>${h(x.q)}، ${h(x.n)}</td><td>${x.full} من ${x.of}</td><td><span class="tag ${x.pct < 60 ? 'w' : 'm'}">${pc(x.pct)}</span></td></tr>`).join('')}</tbody></table></section>` : ''}
  ${hl.length > 1 ? `<section class="wide"><h4>متوسط كل لجنة</h4><ul class="rhalls">${hl.map(x => `<li><small>لجنة ${h(x.k)}</small><b>${num(x.avg)}</b><small>${count(x.n, 'طالب واحد', 'طالبان', 'طلاب', 'طالبًا')}</small></li>`).join('')}</ul></section>` : ''}
  <section><h4>الأعلى درجة</h4><ol class="mrank">${top.map(li).join('')}</ol></section>
  <section><h4>أقل من 50%</h4>${low.length ? `<ul class="mrank lowr">${low.map(li).join('')}</ul>` : '<p>لا يوجد.</p>'}</section></div>
  ${SIGN.replace('المصحح', 'معلم المادة')}</div>`;
}
function pages(e, s, n) {
  const k = i => `${e.id}-${s}-${i}`; for (let i = 1; i <= n; i++) if (!IMG[k(i)]) { IMG[k(i)] = 'load'; store.getImg(k(i)).then(u => { IMG[k(i)] = u || 'none'; paint(); }).catch(er => { console.error(er); IMG[k(i)] = 'none'; paint(); }); }
  return n ? Array.from({ length: n }, (_, i) => { const u = IMG[k(i + 1)]; return u === 'load' ? '<p class="quiet">جارٍ فتح الصفحة…</p>' : u === 'none' ? `<p class="err">صورة الصفحة ${i + 1} غير مرفوعة.</p>` : `<img src="${u}" data-a="zoom" alt="صفحة ${i + 1}">`; }).join('') : '<p class="quiet">لا صور لهذه الورقة.</p>';
}
function paper(e, s) {
  const m = mkOf(e); if (!m) return '<p class="quiet">جارٍ فتح الأرشيف…</p>';
  if (s === 'key') return keyPage(e, m);
  const x = pupilBy(s) || { n: s, g: e.grade, h: '' }, k = markOf(e, s); if (!k) return `${wrapHead(h(x.n), exName(e), mbtn({ id: e.id }, 'رجوع للمادة', 'btn line'))}<p class="quiet">لا توجد ورقة لهذا الطالب.</p>`;
  const o = pupilsOf(e).filter(y => m.rows[y.s]), i = o.findIndex(y => y.s === s), t = stats(e), side = V.mk.key;
  return `${wrapHead(h(x.n), `${exName(e)}. رقم الجلوس ${h(s)}، لجنة ${h(x.h)}`, `${i > 0 ? mbtn({ id: e.id, seat: o[i - 1].s }, 'السابق', 'btn line') : ''}${i < o.length - 1 ? mbtn({ id: e.id, seat: o[i + 1].s }, 'التالي', 'btn line') : ''}${mbtn({ id: e.id }, 'طلاب المادة', 'btn line')}${mbtn({ seat: s }, 'كل مواد الطالب', 'btn line')}${PREVIEW ? '' : '<button class="btn line" data-a="prep">طباعة تقرير الأخطاء</button>'}${PR()}${isAdmin() ? `<button class="btn line danger" data-a="delpaper" data-id="${h(e.id)}" data-s="${h(s)}">${V.mk.delp === s ? 'تأكيد حذف الورقة نهائيًا' : 'حذف الورقة'}</button>` : ''}`)}
  ${trialBar(e)}<div class="mpaper"><div class="minfo"><dl class="mnums"><div><dt>درجة المصحح</dt><dd>${num(k.was)}</dd></div><div class="${k.now !== k.was ? 'chg' : ''}"><dt>بعد المراجعة</dt><dd>${num(k.now)}<small>من ${num(m.max)}</small></dd></div><div><dt>متوسط الصف</dt><dd>${num(t.avg)}</dd></div></dl>
    <h3>ملاحظات التصحيح</h3>${k.n.length ? `<ul class="mnotes">${k.n.map(n => noteRow(e, s, n)).join('')}</ul>` : '<p class="dok">التصحيح مطابق لنموذج الإجابة.</p>'}${k.ch.length ? `<h3>أُعيد التصحيح بعد تعديل النموذج</h3><ul class="medits">${k.ch.map(c => `<li><b>${h(itemName(m, c.i))}</b>: ${ltr(ansText(m.items[c.i], k.r.a[c.i]))} ${signed(c.d)}</li>`).join('')}</ul>` : ''}
    <h3>تفصيل الأسئلة</h3><table class="mt"><thead><tr><th>السؤال</th><th>الدرجة</th><th>المصحح</th><th>بعد المراجعة</th><th>إتقان الصف</th></tr></thead><tbody>${m.qs.map((q, j) => `<tr><td><b>${h(q.n)}</b>${q.t ? `<small>${h(q.t)}</small>` : ''}</td><td>${num(q.max)}</td><td>${num(k.r.q[j])}</td><td><b class="${k.qs[j] !== k.r.q[j] ? 'chg' : ''}">${num(k.qs[j])}</b></td><td>${t.qs[j].pct === null ? '' : `${Math.round(t.qs[j].pct)}%`}</td></tr>`).join('')}</tbody></table>
    ${m.items && k.r.a ? `<details class="mdet"><summary>إجابات الطالب فقرة فقرة</summary><table class="mt"><thead><tr><th>الفقرة</th><th>إجابة الطالب</th><th>النموذج</th><th>الدرجة</th></tr></thead><tbody>${m.items.map((it, i) => `<tr><td>${h(m.qs[it.q].n.replace('السؤال ', ''))}، ${h(it.n)}</td><td>${ltr(ansText(it, k.r.a[i]))}</td><td>${it.y === 't' ? '' : keyOf(e, m, i).map(x => ltr(ansText(it, x))).join(' أو ')}</td><td>${num(k.r.g[i])} من ${num(it.max)}</td></tr>`).join('')}</tbody></table></details>` : ''}
    ${k.r.c ? `<h3>تحليل إجابة الطالب</h3><p>${h(k.r.c)}</p>` : ''}</div>
  <div class="prep"><h3 class="mrt">تقرير أخطاء التصحيح</h3>${repTable(e, k.n.map(n => ({ ...n, s })), true)}${SIGN}</div><div class="mpages">${m.key ? `<div class="sess nopr" role="group" aria-label="الورقة المعروضة"><button data-a="mkey" data-v="" aria-pressed="${!side}"><b>ورقة الطالب</b></button><button data-a="mkey" data-v="1" aria-pressed="${!!side}"><b>نموذج الإجابة</b></button></div>` : ''}${side ? pages(e, 'key', m.key) : pages(e, s, k.r.pg || 0)}</div></div>`;
}
async function wipePaper(e, m, s) {
  const st = {}; for (const k in (e.steps && e.steps.fix) || {}) if (k.startsWith(s + '_')) st['fix.' + k] = null;
  for (let i = 1; i <= ((m.rows[s] || {}).pg || 0); i++) { await store.delImg(`${e.id}-${s}-${i}`); delete IMG[`${e.id}-${s}-${i}`]; }
  if (Object.keys(st).length) await store.patchSteps(e.id, st);
}
async function wipeTrial(e, m) { for (const s in m.rows) await wipePaper(e, m, s); if (e.steps && (e.steps.key || e.steps.knote)) await store.patchSteps(e.id, { key: null, knote: null }); }
async function dropAll(e, m) { await wipeTrial(e, m); for (let i = 1; i <= (m.key || 0); i++) { await store.delImg(`${e.id}-key-${i}`); delete IMG[`${e.id}-key-${i}`]; } await store.delMark(e.id); MK[e.id] = 'none'; }
async function dropPaper(e, s) {
  const m = await store.getMark(e.id); if (!m || !m.rows[s]) return; const rows = { ...m.rows }; delete rows[s];
  if (!Object.keys(rows).length) return dropAll(e, m);
  await wipePaper(e, m, s); const o = { ...m, rows }; await store.saveMark(e.id, o); MK[e.id] = o;
}
async function dropTrial(e) { const m = mkOf(e); if (m && m.trial) await dropAll(e, m); }
/* ملف النتائج: { exam:{g,m}, mark:{max,qs,key,rows}, img:{'رقم الجلوس-الصفحة': webp base64} } وقد يُقسم على عدة ملفات */
async function importMarks(files) {
  const err = t => { const x = new Error(t); x.code = t; throw x; }; let n = 0; const seen = new Set();
  const parts = []; for (const f of files) { let j; try { j = JSON.parse(await f.text()); } catch (_) { err(`الملف «${f.name}» غير صالح`); } const e = S.exams.find(x => j.exam && x.grade === j.exam.g && plain(x.subject) === j.exam.m); if (!e) err(`لم أجد مادة الملف «${f.name}»`); parts.push([e, j]); }
  for (const [e, j] of parts) {
    if (!seen.has('w' + e.id)) { seen.add('w' + e.id); const o = await store.getMark(e.id), real = parts.some(([x, y]) => x === e && y.mark && !y.mark.trial); if (o && o.trial && real) { await wipeTrial(e, o); await store.delMark(e.id); } if (o && !o.trial && !real && parts.some(([x, y]) => x === e && y.mark)) err('لهذه المادة نتائج فعلية، فلا يُضاف إليها نموذج تجريبي'); }
    for (const k in j.img || {}) { await store.saveImg(`${e.id}-${k}`, j.img[k]); delete IMG[`${e.id}-${k}`]; n++; }
    if (j.mark) { const o = await store.getMark(e.id), m = { ...o, ...j.mark, rows: { ...(o && o.rows), ...j.mark.rows }, at: Date.now(), by: S.user.name }; await store.saveMark(e.id, m); MK[e.id] = m; seen.add(e.id); }
  }
  return n;
}
const MACT = {
  msum: d => { V.mk.so = d.v; paint(); },
  mk: d => { if (d.seat === 'key' && d.v === 'edit') { V.mk.kedit = 1; V.mk.ke = {}; return paint(); } V.mk = { sec: V.sec, id: d.id || '', seat: d.seat || '', v: d.v || (d.id && V.mk.id === d.id ? V.mk.v : ''), q: V.mk.q }; paint(); if (!d.v) scrollTo({ top: Math.min(scrollY, Math.max(0, ($('.sheet') || { offsetTop: 0 }).offsetTop - 90)) }); },
  deltrial: d => { if (V.mk.del !== d.id) { V.mk.del = d.id; return paint(); } V.mk.del = ''; const e = S.exams.find(x => x.id === d.id); run(async () => { await dropTrial(e); V.mk = { sec: V.sec }; setTimeout(() => toast('حُذف النموذج التجريبي'), 50); }).then(() => paint()); },
  delpaper: d => { if (V.mk.delp !== d.s) { V.mk.delp = d.s; return paint(); } const e = S.exams.find(x => x.id === d.id); run(async () => { await dropPaper(e, d.s); V.mk = { sec: V.sec, id: mkOf(e) ? e.id : '' }; setTimeout(() => toast('حُذفت الورقة'), 50); }).then(() => paint()); },
  prep: async () => { document.body.dataset.pp = '1'; try { await printNow(); } finally { delete document.body.dataset.pp; } },
  kset: d => { const e = S.exams.find(x => x.id === V.mk.id), m = mkOf(e), i = +d.i, c = [...(V.mk.ke[i] || keyOf(e, m, i))], n = d.v === '*' ? (c.includes('*') ? m.items[i].k : ['*']) : c.includes(d.v) ? c.filter(x => x !== d.v) : [...c.filter(x => x !== '*'), d.v]; if (!n.length) return toast('يلزم اختيار إجابة واحدة على الأقل. اختر الإجابة الجديدة أولًا.', true); V.mk.ke[i] = n; paint(); },
  kndel: d => patch(d.id, { ['knote.' + d.k]: null }),
  kcancel: () => { V.mk.kedit = 0; V.mk.ke = null; paint(); },
  ksave: d => { const e = S.exams.find(x => x.id === d.id), m = mkOf(e), dk = draftKeys(e, m), o = {}, b = Object.fromEntries(Object.keys(m.rows).map(s => [s, autoTotal(e, m, s)])), ch = Object.keys(m.rows).filter(s => Math.abs(autoTotal(e, m, s, dk) - b[s]) > .001).length; m.items.forEach((it, i) => { if (V.mk.ke[i]) o['key.' + i] = dk[i] ? { k: dk[i], by: S.user.name, at: Date.now() } : null; }); run(async () => { await store.patchSteps(e.id, o); V.mk.kedit = 0; V.mk.ke = null; setTimeout(() => toast(`أُعيد التصحيح. ${ch ? `تغيرت درجة ${count(ch, 'طالب واحد', 'طالبين', 'طلاب', 'طالبًا')}` : 'لم تتغير أي درجة'}`), 50); }).then(() => paint()); },
  mkey: d => { V.mk.key = d.v; paint(); }, zoom: (d, b) => b.classList.toggle('big'),
  fix: d => { const e = S.exams.find(x => x.id === d.id), c = ((e.steps && e.steps.fix) || {})[d.k]; patch(d.id, { ['fix.' + d.k]: c && c.d === +d.d ? null : { d: +d.d, by: S.user.name, at: Date.now() } }); }
};
document.addEventListener('change', e => { if (e.target.id !== 'f-marks' || !e.target.files.length) return; const f = [...e.target.files]; toast('جارٍ إضافة النتائج…'); run(async () => { const n = await importMarks(f); setTimeout(() => toast(`أُضيفت النتائج و${n} صورة`), 50); }).then(() => paint()); });
document.addEventListener('input', e => { if (e.target.id === 'mfind') { V.mk.q = e.target.value; $('#mres').innerHTML = pupilHits(V.mk.q); } });
document.addEventListener('change', e => { const i = e.target.dataset && e.target.dataset.ki; if (i === undefined || !V.mk.ke) return; const v = e.target.value.split('|').map(x => x.trim()).filter(Boolean); if (v.length) V.mk.ke[i] = v; paint(); });
document.addEventListener('submit', e => { const f = e.target; if (!f.matches('form.fixv')) return; e.preventDefault(); e.stopImmediatePropagation(); const v = parseFloat(f.querySelector('input').value), c = +f.dataset.cur; if (Number.isNaN(v) || v < 0 || v > +f.dataset.max) return toast(`اكتب درجة من 0 إلى ${f.dataset.max}`, true); patch(f.dataset.id, { ['fix.' + f.dataset.k]: { d: 1, m: v - c, by: S.user.name, at: Date.now() } }); }, true);
document.addEventListener('input', e => { if (e.target.id === 'kn-text') V.mk.kn = e.target.value; });
document.addEventListener('submit', e => { const f = e.target; if (!f.matches('form[data-f=knote]')) return; e.preventDefault(); e.stopImmediatePropagation(); const t = (V.mk.kn || '').trim(); if (t.length < 4) return toast('اكتب الملاحظة أولًا', true); V.mk.kn = ''; run(async () => { await store.patchSteps(f.dataset.id, { ['knote.n' + Date.now()]: { t, by: S.user.name, at: Date.now() } }); setTimeout(() => toast('حُفظت الملاحظة'), 50); }).then(() => paint()); }, true);
