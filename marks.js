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
const fixOf = (e, s, n) => ((e.steps && e.steps.fix) || {})[`${s}_${n.q}${n.k}`];
/* درجة الطالب: درجة المعلم مضافًا إليها فروق الملاحظات المعتمدة */
function markOf(e, s) {
  const m = mkOf(e), r = m && m.rows[s]; if (!r) return null;
  const n = (r.n || []).map(x => ({ ...x, f: fixOf(e, s, x) })), ok = n.filter(x => x.f && x.f.d === 1);
  return { r, n, wait: n.filter(x => !x.f).length, was: r.tot, now: r.tot === null ? null : r.tot + ok.reduce((a, x) => a + (x.d || 0), 0), qs: r.q.map((v, i) => v === null && !ok.some(x => x.q === i) ? null : (v || 0) + ok.filter(x => x.q === i).reduce((a, x) => a + (x.d || 0), 0)) };
}
function stats(e) {
  const m = mkOf(e); if (!m) return null;
  const l = Object.keys(m.rows).map(s => ({ s, p: pupilBy(s), ...markOf(e, s) })), v = l.filter(x => x.now !== null).sort((a, b) => b.now - a.now), n = v.length, at = p => v.filter(x => x.now / m.max * 100 >= p).length;
  const notes = l.flatMap(x => x.n.map(y => ({ ...y, s: x.s, p: x.p, r: x.r })));
  return { m, l, v, n, notes, wait: notes.filter(x => !x.f).length, avg: n ? v.reduce((a, x) => a + x.now, 0) / n : 0, med: n ? (v[Math.floor((n - 1) / 2)].now + v[Math.ceil((n - 1) / 2)].now) / 2 : 0, hi: n ? v[0].now : 0, lo: n ? v[n - 1].now : 0, half: n ? at(50) / n * 100 : 0,
    bands: [[90, 101], [80, 90], [70, 80], [60, 70], [50, 60], [0, 50]].map(([a, b]) => [a === 0 ? 'أقل من 50%' : b === 101 ? '90% فأكثر' : `${a}% إلى ${b - 1}%`, v.filter(x => { const p = x.now / m.max * 100; return p >= a && p < b; }).length]),
    qs: m.qs.map((q, i) => { const a = l.map(x => x.qs[i]).filter(x => x !== null); return { ...q, i, pct: a.length ? a.reduce((s, x) => s + x, 0) / a.length / q.max * 100 : null, zero: a.filter(x => x === 0).length, full: a.filter(x => x >= q.max).length }; }) };
}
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
  const st = l.map(e => [e, stats(e)]), has = st.filter(x => x[1]), w = has.reduce((a, x) => a + x[1].wait, 0);
  return `${wrapHead('التصحيح والأرشيف', 'أوراق إجابات الطلاب، ومراجعة تصحيحها، وتحليل درجات كل مادة.', `${isAdmin() ? '<label class="btn line up">إضافة نتائج مراجعة<input type="file" id="f-marks" accept=".json" multiple></label>' : ''}${has.length ? PR() : ''}`)}
  <div class="mfind nopr"><input id="mfind" type="search" placeholder="اسم الطالب أو رقم الجلوس" aria-label="ابحث عن طالب لفتح أوراقه" autocomplete="off" value="${h(V.mk.q || '')}"><ul id="mres" class="mres">${pupilHits(V.mk.q)}</ul></div>
  ${w ? `<div class="review"><h3>${count(w, 'ملاحظة واحدة تنتظر', 'ملاحظتان تنتظران', 'ملاحظات تنتظر', 'ملاحظة تنتظر')} قرار المراجع</h3><ul>${has.filter(x => x[1].wait).map(([x, s]) => `<li>${exName(x)}: ${s.wait}</li>`).join('')}</ul></div>` : ''}
  ${loadingMk(l) ? '<p class="quiet">جارٍ فتح الأرشيف…</p>' : ''}
  <div class="mscroll"><table class="mt"><thead><tr><th>المادة</th><th>الأوراق</th><th>المتوسط</th><th>أعلى درجة</th><th>أدنى درجة</th><th>50% فأكثر</th><th>الملاحظات</th><th class="nopr"></th></tr></thead><tbody>${st.map(([e, s]) => { const t = pupilsOf(e).length - Object.values(absOf(e)).filter(a => !a.l).length; return `<tr><td><b>${h(plain(e.subject))}</b><small>${h(e.grade)}</small></td>${s ? `<td>${s.l.length} من ${t}</td><td><b>${num(s.avg)}</b> من ${num(s.m.max)}</td><td>${num(s.hi)}</td><td>${num(s.lo)}</td><td>${Math.round(s.half)}%</td><td>${s.notes.length ? `${s.notes.length}${s.wait ? `<small class="late">${s.wait} بلا قرار</small>` : ''}` : 'لا يوجد'}</td><td class="nopr">${mbtn({ id: e.id }, 'فتح المادة', 'mini')}</td>` : `<td colspan="6" class="quiet">لم تُراجع أوراقها بعد</td><td class="nopr"></td>`}</tr>`; }).join('')}</tbody></table></div>`;
}
function pupilHits(q) {
  const n = norm((q || '').trim()); if (n.length < 2) return '';
  const l = (S.lib['pupils' + V.sec] || []).filter(x => pupilHit(x, n)).slice(0, 12);
  return l.length ? l.map(x => `<li>${mbtn({ seat: x.s }, `<b>${h(x.n)}</b><small>${h(x.g)}، ${h(x.s)}، لجنة ${h(x.h)}</small>`, '')}</li>`).join('') : '<li class="quiet">لا يوجد طالب بهذا الاسم أو الرقم.</li>';
}
function pupilFile(s) {
  const x = pupilBy(s); if (!x) return '<p class="quiet">هذا الطالب غير مسجل.</p>';
  const l = examsOf(V.sec).filter(e => e.grade === x.g).sort(byDate), d = l.map(e => [e, markOf(e, s), mkOf(e)]).filter(y => y[1] && y[1].now !== null), p = d.length ? d.reduce((a, y) => a + y[1].now / y[2].max * 100, 0) / d.length : null;
  return `${wrapHead(h(x.n), `${h(x.g)}، رقم الجلوس ${h(s)}، لجنة ${h(x.h)}${p === null ? '' : `. متوسطه ${num(p)}% في ${nExams(d.length)}`}`, `${mbtn({}, 'رجوع', 'btn line')}${PR()}`)}
  <div class="mscroll"><table class="mt"><thead><tr><th>المادة</th><th>درجة المعلم</th><th>بعد المراجعة</th><th>متوسط الصف</th><th>الترتيب</th><th>الملاحظات</th><th class="nopr"></th></tr></thead><tbody>${l.map(e => { const m = markOf(e, s), t = stats(e), a = absOf(e)[s]; return `<tr><td><b>${h(plain(e.subject))}</b></td>${m ? `<td>${num(m.was)}</td><td><b>${num(m.now)}</b> من ${num(t.m.max)}</td><td>${num(t.avg)}</td><td>${m.now === null ? '' : t.v.filter(y => y.now > m.now).length + 1}</td><td>${m.n.length || 'لا يوجد'}</td><td class="nopr">${mbtn({ id: e.id, seat: s }, 'فتح الورقة', 'mini')}</td>` : `<td colspan="6" class="quiet">${a && !a.l ? 'غائب' : 'لا توجد ورقة بعد'}</td>`}</tr>`; }).join('')}</tbody></table></div>`;
}
function markExam(e) {
  const t = stats(e), v = V.mk.v || 'list';
  const head = wrapHead(exName(e), t ? `${t.l.length} ورقة، الدرجة من ${num(t.m.max)}${e.teacher ? `، المعلم ${h(e.teacher)}` : ''}` : '', `${mbtn({}, 'كل المواد', 'btn line')}${t && t.m.key ? mbtn({ id: e.id, seat: 'key' }, 'نموذج الإجابة', 'btn line') : ''}${PR()}`);
  if (!t) return `${head}<p class="quiet">${MK[e.id] === 'none' ? 'لم تُراجع أوراق هذه المادة بعد.' : 'جارٍ فتح الأرشيف…'}</p>`;
  return `${head}<div class="sess nopr" role="group" aria-label="عرض المادة">${[['list', 'الطلاب', t.l.length], ['notes', 'ملاحظات التصحيح', t.notes.length], ['stat', 'تحليل الدرجات', `${num(t.avg)} متوسط`]].map(([k, n, c]) => `<button data-a="mk" data-id="${h(e.id)}" data-v="${k}" aria-pressed="${k === v}"><b>${n}</b><small>${c}</small></button>`).join('')}</div>${{ list: mList, notes: mNotes, stat: mStat }[v](e, t)}`;
}
function mList(e, t) {
  const a = absOf(e);
  return `<div class="mscroll"><table class="mt"><thead><tr><th>رقم الجلوس</th><th>الطالب</th><th>اللجنة</th><th>درجة المعلم</th><th>بعد المراجعة</th><th>الملاحظات</th><th class="nopr"></th></tr></thead><tbody>${pupilsOf(e).map(x => { const m = markOf(e, x.s); return `<tr><td>${h(x.s)}</td><td><b>${h(x.n)}</b></td><td>${h(x.h)}</td>${m ? `<td>${num(m.was)}</td><td><b class="${m.now !== m.was ? 'chg' : ''}">${num(m.now)}</b></td><td>${m.n.length ? `${m.n.length}${m.wait ? `<small class="late">${m.wait} بلا قرار</small>` : ''}` : 'لا يوجد'}</td><td class="nopr">${mbtn({ id: e.id, seat: x.s }, 'فتح الورقة', 'mini')}</td>` : `<td colspan="4" class="quiet">${a[x.s] && !a[x.s].l ? 'غائب' : 'لا توجد ورقة'}</td>`}</tr>`; }).join('')}</tbody></table></div>`;
}
const noteRow = (e, s, n, who) => { const q = mkOf(e).qs[n.q], ed = canEdit(e.section), d = n.f && n.f.d; return `<li class="${d === 1 ? 'yes' : d === -1 ? 'no' : ''}"><div>${who || ''}<b>${NK[n.k] || ''}${q ? `، ${h(q.n)}` : ''}</b><p>${h(n.t)}</p>${n.d ? `<p class="dl">الفرق المقترح: <bdi dir="ltr">${n.d > 0 ? '+' : ''}${num(n.d)}</bdi></p>` : ''}${d ? `<small>${d === 1 ? 'اعتُمدت الملاحظة' : 'درجة المعلم صحيحة'}، ${h(n.f.by)}، ${stamp(n.f.at)}</small>` : ''}</div>${ed ? `<div class="acts nopr"><button class="mini ${d === 1 ? '' : 'line'}" data-a="fix" data-id="${h(e.id)}" data-k="${h(`${s}_${n.q}${n.k}`)}" data-d="1" aria-pressed="${d === 1}">الملاحظة صحيحة</button><button class="mini ${d === -1 ? '' : 'line'}" data-a="fix" data-id="${h(e.id)}" data-k="${h(`${s}_${n.q}${n.k}`)}" data-d="-1" aria-pressed="${d === -1}">درجة المعلم صحيحة</button></div>` : ''}</li>`; };
function mNotes(e, t) {
  if (!t.notes.length) return '<p class="dok">لا ملاحظات على تصحيح هذه المادة.</p>';
  const by = Object.keys(NK).map(k => [NK[k], t.notes.filter(n => n.k === k).length]).filter(x => x[1]);
  return `<p class="mline">${by.map(([k, n]) => `${k}: <b>${n}</b>`).join('، ')}. لا تتغير درجة أي طالب إلا بعد اعتماد الملاحظة.</p><ul class="mnotes">${[...t.notes].sort((a, b) => (a.f ? 1 : 0) - (b.f ? 1 : 0)).map(n => noteRow(e, n.s, n, `<button class="who" data-a="mk" data-id="${h(e.id)}" data-seat="${h(n.s)}">${h(n.p ? n.p.n : n.s)}<small>${h(n.s)}${n.p ? `، لجنة ${h(n.p.h)}` : ''}</small></button>`)).join('')}</ul>`;
}
const barRow = (t, p, v, c = '') => `<li class="${c}"><span>${t}</span><i><u style="width:${Math.max(0, Math.min(100, p))}%"></u></i><b>${v}</b></li>`;
function mStat(e, t) {
  const mx = Math.max(1, ...t.bands.map(b => b[1])), low = t.v.filter(x => x.now / t.m.max < .5).reverse(), hard = t.qs.filter(q => q.pct !== null && q.pct < 60).sort((a, b) => a.pct - b.pct), li = x => `<li><b>${h(x.p ? x.p.n : x.s)}</b><span>${num(x.now)}</span></li>`;
  return `<dl class="mnums">${[['المتوسط', num(t.avg)], ['الوسيط', num(t.med)], ['أعلى درجة', num(t.hi)], ['أدنى درجة', num(t.lo)], ['حصلوا على 50% فأكثر', `${Math.round(t.half)}%`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  <div class="mgrid"><section><h3>توزيع الطلاب على الدرجات</h3><ul class="bars">${t.bands.map(([n, c]) => barRow(n, c / mx * 100, c)).join('')}</ul></section>
  <section><h3>نسبة إتقان كل سؤال</h3><ul class="bars">${t.qs.map(q => barRow(`${h(q.n)}${q.t ? `<small>${h(q.t)}</small>` : ''}`, q.pct || 0, q.pct === null ? '' : `${Math.round(q.pct)}%`, q.pct !== null && q.pct < 60 ? 'low' : '')).join('')}</ul></section>
  <section><h3>الأعلى درجة</h3><ol class="mrank">${t.v.slice(0, 5).map(li).join('')}</ol></section>
  <section><h3>أقل من 50%</h3>${low.length ? `<ul class="mrank">${low.map(li).join('')}</ul>` : '<p>لا يوجد.</p>'}</section></div>
  ${hard.length ? `<div class="review"><h3>أسئلة تحتاج إعادة شرح</h3><ul>${hard.map(q => `<li><b>${h(q.n)}</b>${q.t ? ` (${h(q.t)})` : ''}: الإتقان ${Math.round(q.pct)}%${q.zero ? `، و${count(q.zero, 'طالب واحد حصل', 'طالبان حصلا', 'طلاب حصلوا', 'طالبًا حصلوا')} على صفر` : ''}</li>`).join('')}</ul></div>` : ''}`;
}
function pages(e, s, n) {
  const k = i => `${e.id}-${s}-${i}`; for (let i = 1; i <= n; i++) if (!IMG[k(i)]) { IMG[k(i)] = 'load'; store.getImg(k(i)).then(u => { IMG[k(i)] = u || 'none'; paint(); }).catch(er => { console.error(er); IMG[k(i)] = 'none'; paint(); }); }
  return n ? Array.from({ length: n }, (_, i) => { const u = IMG[k(i + 1)]; return u === 'load' ? '<p class="quiet">جارٍ فتح الصفحة…</p>' : u === 'none' ? `<p class="err">صورة الصفحة ${i + 1} غير مرفوعة.</p>` : `<img src="${u}" data-a="zoom" alt="صفحة ${i + 1}">`; }).join('') : '<p class="quiet">لا صور لهذه الورقة.</p>';
}
function paper(e, s) {
  const m = mkOf(e); if (!m) return '<p class="quiet">جارٍ فتح الأرشيف…</p>';
  if (s === 'key') return `${wrapHead('نموذج الإجابة', exName(e), mbtn({ id: e.id }, 'رجوع للمادة', 'btn line'))}<div class="mpages one">${pages(e, 'key', m.key)}</div>`;
  const x = pupilBy(s) || { n: s, g: e.grade, h: '' }, k = markOf(e, s); if (!k) return `${wrapHead(h(x.n), exName(e), mbtn({ id: e.id }, 'رجوع للمادة', 'btn line'))}<p class="quiet">لا توجد ورقة لهذا الطالب.</p>`;
  const o = pupilsOf(e).filter(y => m.rows[y.s]), i = o.findIndex(y => y.s === s), t = stats(e), side = V.mk.key;
  return `${wrapHead(h(x.n), `${exName(e)}. رقم الجلوس ${h(s)}، لجنة ${h(x.h)}`, `${i > 0 ? mbtn({ id: e.id, seat: o[i - 1].s }, 'السابق', 'btn line') : ''}${i < o.length - 1 ? mbtn({ id: e.id, seat: o[i + 1].s }, 'التالي', 'btn line') : ''}${mbtn({ id: e.id }, 'طلاب المادة', 'btn line')}${mbtn({ seat: s }, 'كل مواد الطالب', 'btn line')}${PR()}`)}
  <div class="mpaper"><div class="minfo"><dl class="mnums"><div><dt>درجة المعلم</dt><dd>${num(k.was)}</dd></div><div class="${k.now !== k.was ? 'chg' : ''}"><dt>بعد المراجعة</dt><dd>${num(k.now)}<small>من ${num(m.max)}</small></dd></div><div><dt>متوسط الصف</dt><dd>${num(t.avg)}</dd></div></dl>
    <h3>ملاحظات التصحيح</h3>${k.n.length ? `<ul class="mnotes">${k.n.map(n => noteRow(e, s, n)).join('')}</ul>` : '<p class="dok">التصحيح مطابق لنموذج الإجابة.</p>'}
    <h3>تفصيل الأسئلة</h3><table class="mt"><thead><tr><th>السؤال</th><th>الدرجة</th><th>المعلم</th><th>بعد المراجعة</th><th>إتقان الصف</th></tr></thead><tbody>${m.qs.map((q, j) => `<tr><td><b>${h(q.n)}</b>${q.t ? `<small>${h(q.t)}</small>` : ''}</td><td>${num(q.max)}</td><td>${num(k.r.q[j])}</td><td><b class="${k.qs[j] !== k.r.q[j] ? 'chg' : ''}">${num(k.qs[j])}</b></td><td>${t.qs[j].pct === null ? '' : `${Math.round(t.qs[j].pct)}%`}</td></tr>`).join('')}</tbody></table>
    ${k.r.c ? `<h3>تحليل إجابة الطالب</h3><p>${h(k.r.c)}</p>` : ''}</div>
  <div class="mpages">${m.key ? `<div class="sess nopr" role="group" aria-label="الورقة المعروضة"><button data-a="mkey" data-v="" aria-pressed="${!side}"><b>ورقة الطالب</b></button><button data-a="mkey" data-v="1" aria-pressed="${!!side}"><b>نموذج الإجابة</b></button></div>` : ''}${side ? pages(e, 'key', m.key) : pages(e, s, k.r.pg || 0)}</div></div>`;
}
/* ملف النتائج: { exam:{g,m}, mark:{max,qs,key,rows}, img:{'رقم الجلوس-الصفحة': webp base64} } وقد يُقسم على عدة ملفات */
async function importMarks(files) {
  const err = t => { const x = new Error(t); x.code = t; throw x; }; let n = 0; const seen = new Set();
  const parts = []; for (const f of files) { let j; try { j = JSON.parse(await f.text()); } catch (_) { err(`الملف «${f.name}» غير صالح`); } const e = S.exams.find(x => j.exam && x.grade === j.exam.g && plain(x.subject) === j.exam.m); if (!e) err(`لم أجد مادة الملف «${f.name}»`); parts.push([e, j]); }
  for (const [e, j] of parts) {
    for (const k in j.img || {}) { await store.saveImg(`${e.id}-${k}`, j.img[k]); delete IMG[`${e.id}-${k}`]; n++; }
    if (j.mark) { const o = await store.getMark(e.id), m = { ...o, ...j.mark, rows: { ...(o && o.rows), ...j.mark.rows }, at: Date.now(), by: S.user.name }; await store.saveMark(e.id, m); MK[e.id] = m; seen.add(e.id); }
  }
  return n;
}
const MACT = {
  mk: d => { V.mk = { sec: V.sec, id: d.id || '', seat: d.seat || '', v: d.v || (d.id && V.mk.id === d.id ? V.mk.v : ''), q: V.mk.q }; paint(); if (!d.v) scrollTo({ top: Math.min(scrollY, Math.max(0, ($('.sheet') || { offsetTop: 0 }).offsetTop - 90)) }); },
  mkey: d => { V.mk.key = d.v; paint(); }, zoom: (d, b) => b.classList.toggle('big'),
  fix: d => { const e = S.exams.find(x => x.id === d.id), c = ((e.steps && e.steps.fix) || {})[d.k]; patch(d.id, { ['fix.' + d.k]: c && c.d === +d.d ? null : { d: +d.d, by: S.user.name, at: Date.now() } }); }
};
document.addEventListener('change', e => { if (e.target.id !== 'f-marks' || !e.target.files.length) return; const f = [...e.target.files]; toast('جارٍ إضافة النتائج…'); run(async () => { const n = await importMarks(f); setTimeout(() => toast(`أُضيفت النتائج و${n} صورة`), 50); }).then(() => paint()); });
document.addEventListener('input', e => { if (e.target.id === 'mfind') { V.mk.q = e.target.value; $('#mres').innerHTML = pupilHits(V.mk.q); } });
