/* כושר ותזונה – כל הנתונים נשמרים מקומית במכשיר (localStorage) */
{
const KEY = 'fitapp_v1';
const $ = s => document.querySelector(s);
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const r0 = n => Math.round(n || 0);
const r1 = n => Math.round((n || 0) * 10) / 10;
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const weekStart = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return ymd(x); }; // יום ראשון 00:00
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };

/* ---------- בנק מזונות התחלתי (ערכים משוערים, ניתנים לעריכה) ----------
   u:'g' = ערכים ל-100 גרם ; u:'u' = ערכים ליחידה אחת (ul = שם היחידה) */
const CATS = {carb:'פחמימות', protein:'חלבונים', veg:'ירקות', fat:'שומנים', fruit:'פירות', sauce:'רטבים ותוספות', sweet:'מתוקים', other:'אחר'};
const CATC = {carb:'#b9fbc0', protein:'#a3c4f3', fat:'#8eecf5', veg:'#98f5e1', fruit:'#cfbaf0', sauce:'#e8defa', sweet:'#ffd6e6', other:'#eeeeee'};
const F = (n, cat, u, k, p, f, c, ul) => ({n, cat, u, k, p, f, c, ul: ul || (u === 'u' ? 'יחידה' : '')});
const DEFAULT_FOODS = [
  F('אורז לבן (מבושל)','carb','g',130,2.7,0.3,28),
  F('בורגול (מבושל)','carb','g',83,3.1,0.2,18.6),
  F('פסטה (מבושלת)','carb','g',158,5.8,0.9,31),
  F('קינואה (מבושלת)','carb','g',120,4.4,1.9,21.3),
  F('תפוח אדמה (מבושל)','carb','g',87,1.9,0.1,20),
  F('בטטה (אפויה)','carb','g',90,2,0.2,20.7),
  F('פיתה כוסמין','carb','u',180,7,1.5,34,'פיתה'),
  F('פיתה רגילה','carb','u',270,9,1.2,55,'פיתה'),
  F('לחם לבן פרוס','carb','u',80,2.7,1,15,'פרוסה'),
  F('שיבולת שועל (יבשה)','carb','g',389,16.9,6.9,66),
  F('פריכייה','carb','u',35,0.8,0.3,7.3,'פריכייה'),
  F('טורטייה','carb','u',120,3.5,3,20,'טורטייה'),
  F('קוסקוס (מבושל)','carb','g',112,3.8,0.2,23),
  F('עדשים (מבושלות)','carb','g',116,9,0.4,20),
  F('גרגירי חומוס (מבושלים)','carb','g',164,8.9,2.6,27.4),
  F('חזה עוף (מבושל)','protein','g',165,31,3.6,0),
  F('פרגית (מבושלת)','protein','g',190,25,10,0),
  F('טופו','protein','g',144,17,9,3),
  F('ביצה (L)','protein','u',78,6.3,5.3,0.6,'ביצה'),
  F('גבנץ','protein','u',70,6,5,0.5,'יחידה'),
  F('טונה בשימורים (במים, מסוננת)','protein','g',116,26,1,0),
  F('דג אמנון (מבושל)','protein','g',128,26,2.7,0),
  F('דג לברק (מבושל)','protein','g',135,23,5,0),
  F('דג סלמון (מבושל)','protein','g',206,22,13,0),
  F("קוטג' 5%",'protein','g',95,11,5,1.5),
  F('גבינה לבנה 5%','protein','g',96,9,5,4),
  F('לאבנה 5%','protein','g',110,8,5,5),
  F('יוגורט חלבון (0%)','protein','g',62,10,0.2,4.5),
  F('חזה הודו פרוס','protein','g',105,20,2,2),
  F('בקר טחון רזה 5% (מבושל)','protein','g',175,26,8,0),
  F('סקיר','protein','g',63,11,0.2,4),
  F('משקה חלבון יופלה GO','protein','u',200,25,2,20,'בקבוק'),
  F('אבקת חלבון (מנה 30 ג)','protein','u',120,24,1.5,3,'מנה'),
  F('חטיף חלבון Quest','protein','u',190,21,8,22,'חטיף'),
  F('חטיף חלבון (20 ג חלבון)','protein','u',210,20,8,20,'חטיף'),
  F('מעדן חלבון דנונה PRO','protein','u',150,20,2,13,'גביע'),
  F('מעדן חלבון מולר','protein','u',150,20,3,10,'גביע'),
  F('עגבנייה','veg','u',22,1.1,0.2,4.8,'עגבנייה'),
  F('מלפפון','veg','u',15,0.7,0.1,3.6,'מלפפון'),
  F('פלפל','veg','u',31,1,0.4,7,'פלפל'),
  F('גזר','veg','u',25,0.6,0.1,6,'גזר'),
  F('בצל','veg','u',44,1.2,0.1,10,'בצל'),
  F('קישוא','veg','u',34,2.4,0.6,6.2,'קישוא'),
  F('חציל','veg','u',110,4.4,0.8,27,'חציל'),
  F('ברוקולי','veg','u',31,2.5,0.3,6,'כוס'),
  F('כרובית','veg','u',25,2,0.3,5,'כוס'),
  F('פטריות','veg','u',15,2.2,0.2,2.3,'כוס'),
  F('חסה','veg','u',8,0.6,0.1,1.5,'כוס'),
  F('תרד','veg','u',7,0.9,0.1,1.1,'כוס'),
  F('אבוקדו','fat','g',160,2,15,9),
  F('טחינה גולמית','fat','g',595,24,54,10),
  F('שמן זית','fat','g',884,0,100,0),
  F('שקדים','fat','g',579,21,50,22),
  F('אגוזי מלך','fat','g',654,15,65,14),
  F('חמאת בוטנים','fat','g',588,25,50,20),
  F('זיתים','fat','g',115,0.8,10.7,6),
  F('בננה','fruit','u',105,1.3,0.4,27,'בננה'),
  F('תפוח','fruit','u',95,0.5,0.3,25,'תפוח'),
  F("תמר מג'הול",'fruit','u',66,0.4,0,18,'תמר'),
  F('פירות יער','fruit','g',50,0.7,0.3,12),
  F('קטשופ','sauce','g',101,1,0.1,27),
  F('סילאן','sauce','g',290,1,0,72),
  F('דבש','sauce','g',304,0.3,0,82),
  F('רוטב סויה','sauce','g',53,8,0.6,5)
].map((x, i) => ({id: 'f' + i, ...x}));
/* תוספת מזונות – דצמבר 2026 (ערכים משוערים לפי מוצרים נפוצים, ניתנים לעריכה) */
const NEW_FOODS = [
  F('קולורבי','veg','u',41,2.6,0.2,9.3,'קולורבי'),
  F('עגבניות שרי','veg','u',3,0.1,0,0.6,'עגבנייה'),
  F('ביצה (M)','protein','u',70,6,4.8,0.5,'ביצה'),
  F('גבינה צהובה 5%','protein','u',38,6,1,0.2,'פרוסה'),
  F('גבינה צהובה 9%','protein','u',46,6.2,1.8,0.2,'פרוסה'),
  F('גבינה צהובה 12%','protein','u',54,5.8,2.4,0.2,'פרוסה'),
  F("קוטג' 1%",'protein','g',72,12,1,3.5),
  F("קוטג' 3%",'protein','g',82,11,3,3),
  F("קוטג' 9%",'protein','g',125,10,9,2),
  F('מעדן חלבון 120 קלוריות','protein','u',120,15,1.5,11,'גביע'),
  F('משקה חלבון 130 קלוריות','protein','u',130,20,1,10,'בקבוק'),
  F('טונה בשמן (מסוננת)','protein','g',198,29,8,0),
  F('סינטה (מבושלת)','protein','g',200,28,9.5,0),
  F('עוף כרעיים (מבושל, בלי עור)','protein','g',175,27,7,0),
  F('צפתית 5%','protein','g',115,16,5,1.5),
  F('פסטרמה (הודו)','protein','g',105,20,1.5,2.5),
  F('בייבי מוצרלה','protein','u',38,2.8,2.9,0.3,'כדור'),
  F('סלים דליס','carb','u',30,0.7,0.2,6.5,'יחידה'),
  F('פיתה כוסמין 100 קלוריות','carb','u',100,4,1,19,'פיתה'),
  F('חטיף אנרגיה 100 קלוריות','sweet','u',100,2,3.5,16,'חטיף'),
  F('אפרסמון','fruit','u',120,1,0.3,31,'אפרסמון'),
  F('אגס','fruit','u',100,0.7,0.2,27,'אגס'),
  F('תותים','fruit','g',32,0.7,0.3,7.7),
  F('אבטיח','fruit','g',30,0.6,0.2,7.6),
  F('מלון','fruit','g',34,0.8,0.2,8.2),
  F('זרעי צ׳יה','fat','g',486,17,31,42),
  F('רוטב טריאקי','sauce','g',89,5.9,0,15.6),
  F('חומץ בלסמי מצומצם','sauce','g',250,0.5,0,60),
  F('ממרח שוקולד שחר','sweet','u',81,0.6,4.5,9.3,'כף'),
  F('נוטלה','sweet','u',80,0.9,4.6,8.6,'כף'),
  F('שוקולד סוויטנגו','sweet','u',25,0.4,1.8,2,'קובייה'),
  F('שוקולד חלב','sweet','u',107,1.5,6,11.8,'4 קוביות'),
  F('שוקולד מריר','sweet','u',110,1.6,8,8,'4 קוביות'),
  F('שוקולד לבן','sweet','u',108,1.2,6.5,11.8,'4 קוביות'),
  F('אוכמניות','fruit','g',57,0.7,0.3,14.5),
  F('גרנולה','carb','g',450,10,16,64),
  F('ברנפלקס','carb','g',340,11,2.5,64)
].map((x, i) => ({id: 'n' + i, ...x}));
const V3_FOODS = ['n34', 'n35', 'n36'];
const REC_CATS = ['מתוקים', 'מלוחים', 'בריאים', 'תבשילים'];

/* ---------- אחסון ---------- */
let S, mem = null;
function load() {
  try { const t = localStorage.getItem(KEY); return t ? JSON.parse(t) : null; } catch (e) { return mem; }
}
function saveRaw() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { mem = JSON.parse(JSON.stringify(S)); }
}
function save() { if (S) S.upd = Date.now(); saveRaw(); cloudQueue(); }
const ui = {tab: 'home', wid: null, edit: false, rid: null, redit: false, hist: {}, timer: null, openEx: {}, openMeal: {}, rcat: 'all'};

/* ---------- איפוסים ---------- */
function newDay() { return {date: ymd(new Date()), eaten: {}, water: 0, lastNote: -1}; }
function checkResets() {
  if (!S) return false;
  let changed = false;
  if (!S.day || S.day.date !== ymd(new Date())) { S.day = newDay(); changed = true; }
  const ws = weekStart();
  if (!S.week || S.week.start !== ws) {
    if (S.week) archiveWeek();
    S.week = {start: ws, prog: {}};
    changed = true;
  }
  if (changed) saveRaw();
  return changed;
}
function archiveWeek() {
  for (const w of S.workouts) if (isCardio(w) && S.week.prog['c_' + w.id] && S.week.prog['c_' + w.id].done) S.history.push({wk: S.week.start, ex: w.id, name: w.name, cardio: true, min: S.week.prog['c_' + w.id].min || '', sets: []});
  for (const w of S.workouts) for (const ex of (w.ex || [])) {
    const sets = ex.sets.map(s => S.week.prog[s.id]).filter(p => p && p.done).map(p => ({w: p.w, r: p.r, d: p.d}));
    if (sets.length) S.history.push({wk: S.week.start, ex: ex.id, name: ex.name, sets});
  }
}

/* ---------- חישובי תזונה ---------- */
const food = id => S.foods.find(f => f.id === id) || {id, n: 'מזון שנמחק', cat: 'other', u: 'g', k: 0, p: 0, f: 0, c: 0, ul: ''};
const fac = (f, q) => f.u === 'g' ? q / 100 : q;
const mac = (f, q) => { const x = fac(f, q); return {k: f.k * x, p: f.p * x, f: f.f * x, c: f.c * x}; };
const add = (a, b) => ({k: a.k + b.k, p: a.p + b.p, f: a.f + b.f, c: a.c + b.c});
const Z = () => ({k: 0, p: 0, f: 0, c: 0});
const mealMac = m => m.items.reduce((t, it) => add(t, mac(food(it.food), it.q)), Z());
const qtyFor = (f, kcal) => { if (!f.k) return f.u === 'g' ? 100 : 1; const q = f.u === 'g' ? kcal / f.k * 100 : kcal / f.k; return f.u === 'g' ? Math.max(1, Math.round(q)) : Math.max(0.5, Math.round(q * 2) / 2); };
const qtyLabel = (f, q) => f.u === 'g' ? r0(q) + ' גרם' : r1(q) + ' ' + (f.ul || 'יחידה');

/* ---------- אימונים ---------- */
const prog = id => S.week.prog[id] || {};
const exDone = ex => ex.sets.length > 0 && ex.sets.every(s => prog(s.id).done);
const isCardio = w => w.type === 'cardio';
const wDone = w => isCardio(w) ? !!prog('c_' + w.id).done : w.ex.length > 0 && w.ex.every(exDone);
const wSets = w => { let t = 0, d = 0; for (const ex of w.ex) for (const s of ex.sets) { t++; if (prog(s.id).done) d++; } return [d, t]; };
function exEntries(ex) {
  const entries = S.history.filter(e => e.ex === ex.id).map(e => ({wk: e.wk, sets: e.sets}));
  const cur = ex.sets.map(s => prog(s.id)).filter(p => p.done);
  if (cur.length) entries.push({wk: S.week.start, sets: cur, cur: true, full: exDone(ex)});
  return entries.sort((a, b) => a.wk < b.wk ? -1 : 1);
}
const maxW = e => Math.max(0, ...e.sets.map(s => num(s.w)));
const avgD = e => { const d = e.sets.filter(s => s.d).map(s => s.d); return d.length ? d.reduce((a, b) => a + b, 0) / d.length : 0; };
/* הצעה: שלושה שבועות רצופים אחרונים, אותו משקל בכל הסטים ובכל השבועות, וכל הסטים דורגו מתחת ל־4 */
function suggestUp(ex) {
  const all = exEntries(ex).filter(e => !e.cur || e.full);
  const last = all.slice(-3);
  if (last.length < 3) return null;
  const w0 = num(last[0].sets[0] && last[0].sets[0].w);
  if (!w0) return null;
  const ok = last.every(e => e.sets.length && e.sets.every(s => s.d && s.d < 4 && num(s.w) === w0));
  if (!ok || ex.dismiss === last[2].wk) return null;
  return {w: w0, next: Math.round((w0 + (w0 >= 10 ? 2.5 : 1)) * 10) / 10, wk: last[2].wk};
}
const DCOL = d => !d ? '#b9b2c4' : d < 2.5 ? '#2fbf71' : d < 3.5 ? '#f2b705' : d < 4.5 ? '#ff8a3d' : '#e5484d';
function chartSvg(ex) {
  const es = exEntries(ex).slice(-10), sg = suggestUp(ex);
  if (!es.length) return '<p class="mute">עוד אין נתונים. אחרי שתסמני סטים כהושלמו, יופיע כאן הגרף.</p>';
  const W = 320, H = 150, L = 46, Rr = 12, T = 14, B = 28;
  const ws = es.map(maxW), lo = Math.min(...ws), hi = Math.max(...ws), span = hi - lo || 1;
  const X = i => es.length === 1 ? (L + W - Rr) / 2 : L + i * (W - L - Rr) / (es.length - 1);
  const Y = v => hi === lo ? (T + H - B) / 2 : T + (hi - v) / span * (H - T - B);
  const pts = es.map((e, i) => `${X(i)},${Y(ws[i])}`).join(' ');
  const lab = wk => wk.split('-').reverse().slice(0, 2).join('/');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="משקל מקסימלי לפי שבוע">
    <text x="${L - 6}" y="${Y(hi) + 4}" text-anchor="end" class="ax">${hi}</text>${hi !== lo ? `<text x="${L - 6}" y="${Y(lo) + 4}" text-anchor="end" class="ax">${lo}</text>` : ''}
    <line x1="${L}" x2="${W - Rr}" y1="${H - B}" y2="${H - B}" class="gl"/>
    <polyline points="${pts}" fill="none" stroke="var(--pri)" stroke-width="2.5" stroke-linejoin="round"/>
    ${es.map((e, i) => `${sg && e.wk === sg.wk ? `<circle cx="${X(i)}" cy="${Y(ws[i])}" r="11" fill="none" stroke="var(--acc)" stroke-width="2" stroke-dasharray="3 2"/>` : ''}<circle cx="${X(i)}" cy="${Y(ws[i])}" r="6" fill="${DCOL(avgD(e))}" stroke="var(--card)" stroke-width="2"/><text x="${X(i)}" y="${H - 10}" text-anchor="middle" class="ax">${e.cur ? 'השבוע' : lab(e.wk)}</text>`).join('')}
  </svg>
  <div class="legend"><span><i style="background:#2fbf71"></i>קל</span><span><i style="background:#f2b705"></i>בינוני</span><span><i style="background:#ff8a3d"></i>קשה</span><span><i style="background:#e5484d"></i>קשה מאוד</span>${sg ? '<span><i class="ring"></i>זמן להעלות</span>' : ''}</div>`;
}

/* ---------- מים ---------- */
const mins = t => { const [a, b] = String(t || '0:0').split(':').map(Number); return a * 60 + (b || 0); };
function waterNow() {
  const p = S.profile, goal = p.water || 2, n = Math.max(1, Math.ceil(goal / 0.5));
  let w = mins(p.wake), s = mins(p.sleep); const d = new Date(); let now = d.getHours() * 60 + d.getMinutes();
  if (s <= w) { s += 1440; if (now < w) now += 1440; }
  const frac = now <= w ? 0 : now >= s ? 1 : (now - w) / (s - w);
  const exp = goal * frac;
  const idx = Math.min(n - 1, Math.floor(exp / 0.5));
  const pct = exp >= goal ? 100 : r0((exp - idx * 0.5) / 0.5 * 100);
  const per = (s - w) / n; // דקות לכל בקבוק
  return {goal, n, exp, idx, pct, boundary: Math.floor(exp / 0.5 + 1e-9), per};
}
function bottleTimes() {
  const p = S.profile, n = Math.max(1, Math.ceil((p.water || 2) / 0.5)); let w = mins(p.wake), s = mins(p.sleep); if (s <= w) s += 1440;
  return Array.from({length: n}, (_, i) => { const t = Math.round((w + (s - w) * (i + 1) / n) / 5) * 5 % 1440; return pad(Math.floor(t / 60)) + ':' + pad(t % 60); });
}
function makeIcs() {
  const T = bottleTimes(), n = T.length, d = new Date(), ds = ymd(d).replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ev = T.map((t, i) => ['BEGIN:VEVENT', `UID:myway-water-${i + 1}@myway`, `DTSTAMP:${stamp}`, `DTSTART:${ds}T${t.replace(':', '')}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', `SUMMARY:💧 לסיים בקבוק ${i + 1} מתוך ${n}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:לסיים בקבוק ${i + 1}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n'));
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//My Way//Water//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...ev, 'END:VCALENDAR'].join('\r\n');
  try {
    const a = document.createElement('a');
    a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics); a.download = 'my-way-water.ics';
    document.body.appendChild(a); a.click(); a.remove();
  } catch (e) { toast('לא הצלחתי לפתוח את הקובץ'); }
}
const icsHow = () => `<button style="width:100%;margin:6px 0" data-a="ics">הוספת התזכורות ללוח השנה</button><p class="mute" style="font-size:13px">האייפון יציג את רשימת האירועים. לוחצים "הוספת הכל" ובוחרים לוח שנה. כל אירוע חוזר כל יום ומתריע בשעה שלו. אם הכפתור לא עובד מתוך האפליקציה במסך הבית, פותחים את האתר בספארי ולוחצים שם. אם משנים יעד מים או שעות ערות, מוחקים את האירועים הישנים מלוח השנה ומוסיפים מחדש.</p><details><summary class="link mute" style="font-size:13px;cursor:pointer">או ידנית באפליקציית תזכורות</summary>${remindHow()}</details>`;
const remindHow = () => `<ol class="steps"><li>פותחים את אפליקציית <b>תזכורות</b> באייפון.</li><li>"תזכורת חדשה", ורושמים למשל "לסיים בקבוק 1".</li><li>לוחצים על ⓘ, מפעילים <b>תאריך</b> ו<b>שעה</b>, ובוחרים את השעה מהרשימה.</li><li>ב<b>חזרה</b> בוחרים "כל יום" ולוחצים "סיום".</li></ol><p class="mute">חוזרים על זה לכל שעה ברשימה. אם משנים יעד או שעות ערות, הרשימה מתעדכנת לבד.</p>`;
const wavePath = top => { let d = `M-34 64 L-34 ${top}`; for (let x = -34; x <= 68; x += 2) d += ` L${x} ${(top + 1.8 * Math.sin(2 * Math.PI * x / 34)).toFixed(2)}`; return d + ' L68 64 Z'; };
function bottleSvg(fill, mark, rise) {
  const B = 'M8 10 Q8 7 12 7 H22 Q26 7 26 10 L30 18 V60 Q30 63 27 63 H7 Q4 63 4 60 V18 Z', id = 'bc' + uid(), top = 13 + 50 * (1 - fill);
  return `<svg viewBox="0 0 34 64" aria-hidden="true"><defs><clipPath id="${id}"><path d="${B}"/></clipPath></defs>
  <rect x="12" y="1" width="10" height="6" rx="2" fill="var(--pri)"/>
  <path d="${B}" fill="var(--pri2)"/>
  ${fill > 0 ? `<g clip-path="url(#${id})"><g class="${rise ? 'wrise' : ''}"><path class="wv" d="${wavePath(top)}" fill="var(--water)"/></g></g>` : ''}
  <path d="${B}" fill="none" stroke="${mark ? 'var(--acc)' : 'var(--pri)'}" stroke-width="${mark ? 2.5 : 1.5}" ${mark ? 'stroke-dasharray="4 3"' : ''}/>
  </svg>`;
}

/* ---------- התראות (בזמן שהאפליקציה פתוחה או ברקע) ---------- */
let swReg = null;
if ('serviceWorker' in navigator) {
  try { navigator.serviceWorker.register('sw.js').then(r => swReg = r).catch(() => {}); } catch (e) {}
}
const canNotify = () => 'Notification' in window;
const standalone = () => { try { return navigator.standalone || matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } };
async function notify(title, body) {
  if (!canNotify() || Notification.permission !== 'granted') return;
  try {
    const reg = swReg || (navigator.serviceWorker && await navigator.serviceWorker.getRegistration());
    if (reg) reg.showNotification(title, {body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'water'});
    else new Notification(title, {body, icon: 'icon-192.png'});
  } catch (e) {}
}
function waterTick(silent) {
  if (!S || !S.profile) return;
  const w = waterNow();
  if (w.boundary > S.day.lastNote) {
    if (!silent && w.boundary > 0 && w.boundary <= w.n) notify('זמן לסיים בקבוק 💧', `עכשיו את אמורה לסיים בקבוק ${w.boundary} מתוך ${w.n}`);
    S.day.lastNote = w.boundary; saveRaw();
  }
}

/* ---------- רכיבים ---------- */
const IS = "fill='none' stroke='currentColor' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'";
const ICON = {
  home: `<g ${IS}><path d="M3 11 12 3.5 21 11"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/></g>`,
  work: `<g ${IS}><rect x="4.5" y="7" width="3" height="10" rx="1"/><rect x="16.5" y="7" width="3" height="10" rx="1"/><path d="M7.5 12h9M2.5 10v4M21.5 10v4"/></g>`,
  menu: `<g ${IS}><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="3"/><path d="M2.5 4v5.5a1.5 1.5 0 0 0 1.5 1.5v9M21 4c-1.5 1-2 3-2 5h2v11"/></g>`,
  rec: `<g ${IS}><path d="M12 6.5C10 5 7 4.5 3 5v13.5c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z"/><path d="M12 6.5V20"/></g>`
};
function renderNav() {
  const tabs = [['home','בית'],['work','אימונים'],['menu','תפריט יומי'],['rec','מתכונים']];
  const n = $('#nav'); n.hidden = false;
  const cur = ui.tab === 'foods' ? 'menu' : ui.tab === 'settings' ? 'home' : ui.tab;
  n.innerHTML = tabs.map(([k, l]) => `<button data-a="tab" data-k="${k}" class="${cur === k ? 'on' : ''}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${l}</button>`).join('');
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function confirmBox(text, yes) {
  ui.confirm = yes;
  $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><div class="sheet" data-stop="1"><h2>${h(text)}</h2><div class="row"><button data-a="confirmYes" class="grow" style="background:var(--acc)">כן</button><button class="sec grow" data-a="closeModal">ביטול</button></div></div></div>`;
}
const closeModal = () => { $('#modal').innerHTML = ''; };

/* ---------- מסכים ---------- */
const segAuth = up => `<div class="seg" role="tablist"><button role="tab" aria-selected="${up}" class="${up ? 'on' : ''}" data-a="authOpen" data-k="up">הרשמה<small>משתמשת חדשה</small></button><button role="tab" aria-selected="${!up}" class="${up ? '' : 'on'}" data-a="authOpen" data-k="in">התחברות<small>כבר יש לי חשבון</small></button></div>`;
function vOnboard() {
  const signup = cloud.on && !cloud.user;
  return `<div class="band" style="text-align:center"><h1>ברוכה הבאה${cloud.on ? ' ל־My Way' : ''}</h1><p>${signup ? 'משתמשת חדשה? נרשמים כאן. כבר יש לך חשבון? לוחצים על "התחברות".' : 'כמה פרטים קצרים ונתחיל'}</p></div>
  ${signup ? segAuth(true) : cloud.user ? `<div class="card" style="text-align:center"><p class="mute">מחוברת בתור <bdi>${h(cloud.user.email || '')}</bdi>. ממלאים פרטים פעם אחת והם יישמרו בחשבון.</p></div>` : ''}
  <form class="card" id="onb">
    ${signup ? `<h2 style="margin-top:0">הרשמה</h2><label for="o-e">מייל <span class="req">*</span></label><input id="o-e" type="email" autocomplete="email" inputmode="email" required dir="ltr" value="${h(ui.authEmail || '')}">
    <label for="o-pw">סיסמה (לפחות 6 תווים) <span class="req">*</span></label><input id="o-pw" type="password" autocomplete="new-password" required dir="ltr">
    <h3 style="margin:16px 0 0">הפרטים שלך</h3>` : ''}
    <div class="grid2"><div><label for="o-name">שם פרטי <span class="req">*</span></label><input id="o-name" required autocomplete="given-name"></div><div><label for="o-last">שם משפחה <span class="req">*</span></label><input id="o-last" required autocomplete="family-name"></div></div>
    <label for="o-w">כמות אימונים רצויים בשבוע <span class="req">*</span></label><input id="o-w" type="number" inputmode="numeric" min="1" max="14" value="3" required>
    <div class="grid2"><div><label for="o-water">מים ביום (ליטרים) <span class="req">*</span></label><input id="o-water" type="number" inputmode="decimal" step="0.5" min="0.5" value="3" required></div>
    <div><label for="o-steps">יעד צעדים ביום <span class="req">*</span></label><input id="o-steps" type="number" inputmode="numeric" min="500" step="500" value="8000" required></div></div>
    <div class="grid2"><div><label for="o-wake">שעת קימה <span class="req">*</span></label><input id="o-wake" type="time" value="07:00" required></div>
    <div><label for="o-sleep">שעת שינה <span class="req">*</span></label><input id="o-sleep" type="time" value="23:00" required></div></div>
    <div class="grid2"><div><label for="o-k">קלוריות יומיות</label><input id="o-k" type="number" inputmode="numeric" placeholder="למשל 1500"></div>
    <div><label for="o-p">חלבון יומי (גרם)</label><input id="o-p" type="number" inputmode="numeric" placeholder="למשל 110"></div></div>
    <p class="req" id="o-msg" role="alert" style="min-height:1.2em;margin:8px 0"></p><button style="width:100%" id="o-go">יאללה, מתחילים</button>
  </form><p class="mute" style="text-align:center;font-size:13px">אפשר לשנות הכל אחר כך בהגדרות</p>`;
}
const HEART = '<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2.3 4.5 6 4.5c2.2 0 3.6 1.2 4.4 2.5h3.2c.8-1.3 2.2-2.5 4.4-2.5 3.7 0 5.6 3.9 4 7.2C19.5 16.4 12 21 12 21z" fill="currentColor"/></svg>';
const first = () => { const p = S.profile; return p.first || String(p.name || '').trim().split(/\s+/)[0] || ''; };
function greeting() { const hr = new Date().getHours(); return hr < 12 ? 'בוקר טוב' : hr < 17 ? 'צהריים טובים' : 'ערב טוב'; }

function vHome() {
  const p = S.profile, w = waterNow(), drunk = S.day.water;
  const done = S.workouts.filter(wDone).length, goal = p.goal;
  const eaten = S.meals.filter(m => S.day.eaten[m.id]).reduce((t, m) => add(t, mealMac(m)), Z());
  const bottles = Array.from({length: w.n}, (_, i) => `<button class="bt ghost" style="padding:0" data-a="water" data-i="${i}" aria-label="בקבוק ${i + 1}">${bottleSvg(i < drunk ? 1 : 0, i === w.idx && w.exp < w.goal, i < drunk && ui.justFilled === i)}</button>`).join('');
  const behind = w.boundary - drunk;
  const status = w.exp <= 0 ? 'היום עוד לא התחיל לפי שעות הערות שלך.' : w.exp >= w.goal ? 'לפי השעה, היית אמורה לסיים את כל הבקבוקים.' :
    `לפי השעה את אמורה להיות בבקבוק ${w.idx + 1}, בערך ב־${w.pct}% ממנו.`;
  const note = canNotify() && Notification.permission !== 'granted' ? `<button class="sec sm" data-a="notif">הפעלת תזכורות מים</button>` : '';
  return `<section class="hero"><i class="hblob" aria-hidden="true"></i><div class="row sp" style="position:relative;align-items:flex-start;flex-wrap:nowrap"><div><h1>${greeting()}, ${h(first())} ${HEART}</h1><p class="hdate">${new Date().toLocaleDateString('he-IL', {weekday: 'long', day: 'numeric', month: 'long'})}</p></div>
    <button class="ghost hgear" data-a="tab" data-k="settings" aria-label="הגדרות"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7 7 0 0 0-1.7-1L15 3h-4l-.4 2.9a7 7 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7 7 0 0 0 1.7 1L11 21h4l.4-2.9a7 7 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg></button></div></section>
  <div class="lift">${stepsCard()}</div>
  <section class="card water">
    <div class="row sp"><h3>מים היום</h3><span class="wbig">${r1(drunk * 0.5)}<small> / ${w.goal} ל׳</small></span></div>
    <div class="bottles">${bottles}</div>
    <p style="font-size:15px">${status}</p>
    ${w.exp > 0 && w.exp < w.goal ? `<p class="mute">${behind > 0 ? `את מאחור ב־${behind} ${behind === 1 ? 'בקבוק' : 'בקבוקים'}` : behind < 0 ? 'את לפני הזמן, כל הכבוד' : 'את בדיוק בזמן'} · בקבוק כל ${r0(w.per)} דקות</p>` : ''}
  </section>
  <div class="grid2 htiles">
    <button class="card tile tp" data-a="tab" data-k="work"><span class="tl">אימונים השבוע</span><span class="tn">${done}/${goal}</span><span class="bar" style="display:block;margin-top:8px"><i style="width:${Math.min(100, done / Math.max(1, goal) * 100)}%"></i></span></button>
    <button class="card tile tb" data-a="tab" data-k="menu"><span class="tl">אכלת היום</span><span class="tn">${r0(eaten.k)}</span><span class="mute">${p.kcal ? 'מתוך ' + p.kcal + ' קלוריות' : 'קלוריות'}${p.protein ? ` · ${r0(eaten.p)}/${p.protein} ג׳ חלבון` : ''}</span></button>
  </div>
  ${cloudBanner()}
  ${!standalone() ? `<p class="mute" style="font-size:13px">* להתקנה כאפליקציה: בספארי לוחצים על כפתור השיתוף ואז "הוספה למסך הבית".</p>` : ''}
  <div class="card"><h3>שעות הבקבוקים שלך</h3><p style="margin:6px 0">${bottleTimes().map((t, i) => `<span class="pill" style="margin:2px">${i + 1} · ${t}</span>`).join(' ')}</p><button class="ghost link sm" style="padding:0" data-a="remindHelp">תזכורות אוטומטיות באייפון</button></div>
  ${false ? `<div class="card"><p>תזכורת לטלפון בכל פעם שצריך לסיים חצי ליטר.</p>${note}<p class="mute" style="margin-top:6px">באייפון זה עובד רק אחרי הוספה למסך הבית, וכשהאפליקציה פתוחה או ברקע.</p></div>` : ''}
`;
}

function vWork() {
  if (ui.wid) return vWorkout(S.workouts.find(w => w.id === ui.wid));
  const done = S.workouts.filter(wDone).length, goal = S.profile.goal;
  return `<section class="band bw top"><h2 class="tt">אימונים שבועיים</h2><div class="tnum">${done}/${goal}</div>
    <div class="bar" style="background:#fff3;margin-top:10px"><i style="width:${Math.min(100, done / Math.max(1, goal) * 100)}%;background:#fff"></i></div>
    <div class="row" style="margin-top:10px;justify-content:center"><span class="row"><button class="sm sec" data-a="goal" data-d="-1" aria-label="פחות">−</button><span>יעד ${goal}</span><button class="sm sec" data-a="goal" data-d="1" aria-label="יותר">+</button></span></div></section>
  ${(() => { const r = []; for (const w of S.workouts) for (const ex of w.ex) if (suggestUp(ex)) r.push([w, ex]);
    return r.length ? `<div class="card upban"><b>⬆ מוכנים להעלאת משקל</b>${r.map(([w, ex]) => `<button class="ghost link" style="display:block;padding:4px 0;min-height:36px" data-a="openEx" data-w="${w.id}" data-ex="${ex.id}">${h(ex.name)} · ${h(w.name)}</button>`).join('')}</div>` : ''; })()}
  ${S.workouts.map((w, wi) => { const [d, t] = wSets(w), ok = wDone(w);
    return `<button class="card row sp tint c${wi % 5 + 1}" style="width:100%;color:var(--ink);height:auto;text-align:start" data-a="openW" data-id="${w.id}">
      <span><h3>${h(w.name)}</h3><span class="mute">${isCardio(w) ? 'אימון אירובי' : `${w.ex.length} תרגילים · ${d}/${t} סטים`}</span></span>
      <span class="pill ${ok ? 'ok' : ''}">${ok ? 'הושלם' : d ? 'בתהליך' : 'לא בוצע'}</span></button>`; }).join('') || '<p class="empty">אין עדיין אימונים</p>'}
  <div class="grid2"><button class="sec" data-a="addW">+ אימון כוח</button><button class="sec" data-a="addCardio">+ אימון אירובי</button></div><p></p><button class="ghost link" style="width:100%" data-a="importBox" data-k="workout">העלאת אימון מתמונה</button>`;
}

function vCardio(w) {
  const pr = prog('c_' + w.id), ok = !!pr.done;
  const last = S.history.filter(e => e.ex === w.id).slice(-6).reverse();
  return `<div class="row sp"><button class="ghost" data-a="backW">→ חזרה</button></div>
  <label for="wn">שם האימון</label><input id="wn" data-f="wname" value="${h(w.name)}" placeholder="למשל ריצה, ספינינג">
  <div class="card" style="margin-top:14px;text-align:center"><span class="pill">אימון אירובי</span>
    <label for="cmin" style="text-align:start">כמה דקות (לא חובה)</label><input id="cmin" inputmode="numeric" data-f="cmin" data-w="${w.id}" value="${h(pr.min || '')}" placeholder="למשל 30">
    <p></p>${ok ? `<button class="sec" style="width:100%" data-a="cardioDone" data-id="${w.id}">✓ בוצע (ביטול)</button>` : `<button style="width:100%" data-a="cardioDone" data-id="${w.id}">בוצע</button>`}</div>
  ${last.length ? `<div class="card"><h3>שבועות קודמים</h3>${last.map(e => `<div class="mute">${e.wk.split('-').reverse().slice(0, 2).join('/')} · בוצע${e.min ? ' · ' + h(e.min) + ' דקות' : ''}</div>`).join('')}</div>` : ''}
  ${sessCard(w)}
  <button class="del" style="width:100%" data-a="delW">מחיקת האימון</button>`;
}
function vWorkout(w) {
  if (!w) { ui.wid = null; return vWork(); }
  if (isCardio(w)) return vCardio(w);
  const E = ui.edit;
  const head = `<div class="row sp"><button class="ghost" data-a="backW">→ חזרה</button>${E ? '' : '<button class="sec sm" data-a="toggleEdit">עריכה</button>'}</div>`;
  const title = E ? `<label for="wn">שם האימון</label><input id="wn" data-f="wname" value="${h(w.name)}" placeholder="שם האימון">
    ${w.ex.length ? `<div class="card" style="margin-top:12px"><label for="wrest" style="margin-top:0">מנוחה בין סטים לכל התרגילים (שניות)</label><div class="row" style="flex-wrap:nowrap"><input id="wrest" inputmode="numeric" style="width:110px" value="${h(w.ex[0].rest)}"><button class="sec grow" data-a="restAll">החלה על כל האימון</button></div></div>` : ''}` : `<h1>${h(w.name)}</h1>${wDone(w) ? '<span class="pill ok">האימון הושלם</span>' : ''}`;
  const exs = w.ex.map((ex, ei) => {
    const open = !E && !!ui.openEx[ex.id];
    const sg = !E && suggestUp(ex), hint = sg ? `<div class="hint uphint"><b>⬆ זמן להעלות משקל</b><br>שלושה שבועות ברצף על ${sg.w} ק״ג, וכל הסטים דורגו מתחת ל־4 ברמת קושי. מה דעתך לנסות ${sg.next} ק״ג?
      <div class="row" style="margin-top:8px"><button class="sm" style="background:#e5484d;color:#fff" data-a="applyUp" data-ex="${ex.id}" data-w="${sg.next}">להעלות ל־${sg.next} ק״ג</button><button class="sm" style="background:transparent;color:#e5484d;border:1px solid #e5484d" data-a="dismissUp" data-ex="${ex.id}" data-wk="${sg.wk}">לא עכשיו</button></div></div>` : '';
    const sets = ex.sets.map((s, si) => {
      const pr = prog(s.id);
      if (E) return `<div class="set ed"><b>${si + 1}</b><div><label>משקל (ק״ג)</label><input inputmode="decimal" data-f="sw" data-ex="${ex.id}" data-s="${s.id}" value="${h(s.w)}"></div><div class="row" style="align-items:flex-end"><div class="grow"><label>חזרות</label><input inputmode="numeric" data-f="sr" data-ex="${ex.id}" data-s="${s.id}" value="${h(s.r)}"></div><button class="ghost sm" data-a="dupSet" data-ex="${ex.id}" data-s="${s.id}">שכפול</button><button class="del" data-a="delSet" data-ex="${ex.id}" data-s="${s.id}" aria-label="מחיקת סט">✕</button></div></div>`;
      return `<div class="set ${pr.done ? 'done' : ''}"><b>${si + 1}</b>
        <div><label>משקל (ק״ג)</label><input inputmode="decimal" data-f="sw" data-ex="${ex.id}" data-s="${s.id}" value="${h(s.w)}"></div>
        <div><label>חזרות</label><input inputmode="numeric" data-f="sr" data-ex="${ex.id}" data-s="${s.id}" value="${h(s.r)}"></div>
        <span class="setbtns"><button class="sec dup" data-a="dupSet" data-ex="${ex.id}" data-s="${s.id}">שכפול</button><button class="del sdel" data-a="delSet" data-ex="${ex.id}" data-s="${s.id}" aria-label="מחיקת סט ${si + 1}">✕</button></span>
        <div class="dline" role="group" aria-label="רמת קושי"><span class="mute">קושי</span><div class="dtrack" style="--fill:${pr.d ? (pr.d - 1) * 25 : 0}%;--dc:${DCOL(pr.d || 0)}"><i class="dbar"></i>${[1,2,3,4,5].map(n => `<button class="dpt ${pr.d && n <= pr.d ? 'on' : ''} ${pr.d === n ? 'cur' : ''}" data-a="diff" data-s="${s.id}" data-n="${n}" aria-label="קושי ${n}"><span>${n}</span></button>`).join('')}</div></div>
        <div class="setact">${pr.done ? `<button class="sec grow" data-a="undoSet" data-s="${s.id}">✓ הושלם (ביטול)</button>` : `<button class="grow" data-a="doneSet" data-ex="${ex.id}" data-s="${s.id}">הושלם</button>`}</div></div>`;
    }).join('');
    const hist = S.history.filter(e => e.ex === ex.id).slice(-8).reverse();
    const histHtml = ui.hist[ex.id] ? `<div class="hist">${chartSvg(ex)}${hist.length ? hist.map(e => `<div><i class="hdot" style="background:${DCOL(avgD(e))}"></i><b>${e.wk.split('-').reverse().slice(0, 2).join('/')}</b> · ${e.sets.map(s => `<bdi>${h(s.w)} ק״ג × ${h(s.r)}</bdi>`).join(' · ')}</div>`).join('') : '<span class="mute">אין עדיין היסטוריה משבועות קודמים</span>'}</div>` : '';
    return `<div class="card">
      ${E ? `<div class="row"><input class="grow" style="width:auto" data-f="exname" data-ex="${ex.id}" value="${h(ex.name)}" placeholder="שם התרגיל" aria-label="שם התרגיל"><button class="del" data-a="delEx" data-ex="${ex.id}">מחיקה</button></div>
        <div class="row" style="margin-top:6px"><label style="margin:0">מנוחה בין סטים (שניות)</label><input style="width:90px" inputmode="numeric" data-f="exrest" data-ex="${ex.id}" value="${h(ex.rest)}"></div>`
        : `<button class="exhead" data-a="toggleEx" data-ex="${ex.id}" aria-expanded="${open}"><h3>${h(ex.name)}</h3><span class="row"><span class="pill ${exDone(ex) ? 'ok' : ''}">${exDone(ex) ? '✓ הושלם' : ex.sets.filter(s => prog(s.id).done).length + '/' + ex.sets.length + ' סטים'}</span><span class="chev ${open ? 'up' : ''}" aria-hidden="true"></span></span></button>`}
      ${E || open ? `${hint}${sets}
      ${E ? `<button class="sec sm" data-a="addSet" data-ex="${ex.id}">+ סט</button>` : `<div class="row sp" style="margin-top:6px"><button class="sec sm" data-a="addSet" data-ex="${ex.id}">+ סט</button><button class="ghost sm link histbtn" data-a="hist" data-ex="${ex.id}">גרף והיסטוריה</button></div>${histHtml}`}` : (sg ? '<div class="mute" style="color:#e5484d;margin-top:4px">⬆ זמן להעלות משקל</div>' : '')}
    </div>`;
  }).join('');
  return `${head}${title}<p></p>${exs || `<p class="empty">${E ? '' : 'אין עדיין תרגילים. לחצי על "עריכה" כדי להוסיף.'}</p>`}${E ? '' : sessCard(w)}
  ${E ? `<button class="sec" style="width:100%" data-a="addEx">+ הוספת תרגיל</button><p></p><button style="width:100%" data-a="toggleEdit">סיום עריכה</button><p></p><button class="del" style="width:100%" data-a="delW">מחיקת האימון</button>` : ''}`;
}

const macroCells = (m, goal) => `<div class="macros"><div class="m1"><b>${r0(m.k)}</b><span>קלוריות${goal && goal.k ? ' / ' + goal.k : ''}</span></div><div class="m2"><b>${r0(m.p)}</b><span>חלבון${goal && goal.p ? ' / ' + goal.p : ''}</span></div><div class="m3"><b>${r0(m.f)}</b><span>שומן</span></div><div class="m4"><b>${r0(m.c)}</b><span>פחמימה</span></div></div>`;
function vMenu() {
  const p = S.profile;
  const eaten = S.meals.filter(m => S.day.eaten[m.id]).reduce((t, m) => add(t, mealMac(m)), Z());
  const planned = S.meals.reduce((t, m) => add(t, mealMac(m)), Z());
  const tgt = S.meals.reduce((t, m) => t + (num(m.tk) || 0), 0);
  const plan = p.kcal ? `<div class="card"><div class="row sp"><h3>בניית התפריט</h3><span class="pill ${p.kcal - planned.k < 0 ? 'acc' : ''}">נותרו ${r0(p.kcal - planned.k)} קלוריות</span></div>
    <p class="mute" style="margin-top:6px">בתפריט ${r0(planned.k)} מתוך ${p.kcal} קלוריות${p.protein ? ` · ${r0(planned.p)} מתוך ${p.protein} ג׳ חלבון` : ''} ${tgt ? '· יעדי הארוחות יחד: ' + r0(tgt) : ''}</p></div>` : '';
  const meals = S.meals.map((m, mi) => {
    const mm = mealMac(m), on = !!S.day.eaten[m.id];
    const open = !!ui.openMeal[m.id];
    return `<div class="card tint c${mi % 5 + 1}" data-meal="${m.id}">
      <div class="row" style="flex-wrap:nowrap"><button class="ghost" style="padding:0;min-height:44px" data-a="eat" data-id="${m.id}" aria-label="${on ? 'ביטול סימון' : 'סימון שנאכלה'}"><span class="chk ${on ? 'on' : ''}">${on ? '✓' : ''}</span></button>
        <button class="exhead grow" data-a="toggleMeal" data-m="${m.id}" aria-expanded="${open}"><span><h3>${h(m.name)}</h3><span class="mute" style="font-size:13px">${m.items.length} פריטים · ${r0(mm.k)} קלוריות${num(m.tk) ? ' / ' + num(m.tk) : ''} · חלבון ${r0(mm.p)}</span></span><span class="row"><span class="pill ${on ? 'ok' : ''}">${on ? 'נאכלה' : 'לא נאכלה'}</span><span class="chev ${open ? 'up' : ''}" aria-hidden="true"></span></span></button></div>
      ${open ? `<div style="margin:10px 0">${macroCells(mm, {k: num(m.tk), p: num(m.tp)})}</div>
      ${m.items.map(it => { const f = food(it.food), x = mac(f, it.q);
        return `<div class="irow"><button class="iline" data-a="editItem" data-m="${m.id}" data-it="${it.id}"><b>${h(f.n)}</b> · ${qtyLabel(f, it.q)} · ${r0(x.k)} קלוריות · חלבון ${r0(x.p)} · שומן ${r0(x.f)} · פחמימה ${r0(x.c)}</button><button class="iswap" data-a="swap" data-m="${m.id}" data-it="${it.id}" aria-label="החלפת ${h(f.n)} לפי קלוריות"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg></button></div>`; }).join('')}
      <div class="row sp" style="margin-top:8px"><button class="sec sm" data-a="addItem" data-m="${m.id}">+ פריטים</button><button class="ghost sm" data-a="editMeal" data-m="${m.id}">יעד ועריכה</button></div>` : ''}
    </div>`;
  }).join('');
  return `<div class="band bdots sticky top"><h2 class="tt">תפריט יומי</h2><div class="mute" style="text-align:start;margin-top:4px">אכלתי היום:</div><div style="margin-top:6px">${macroCells(eaten, {k: p.kcal, p: p.protein})}</div>
    ${p.kcal ? `<div class="bar" style="background:#fff3;margin-top:10px"><i style="background:#fff;width:${Math.min(100, eaten.k / p.kcal * 100)}%"></i></div>` : ''}</div>
  ${plan}${meals}
  <button class="sec" style="width:100%" data-a="addMeal">+ הוספת ארוחה</button><p></p><button class="ghost link" style="width:100%" data-a="importBox" data-k="meal">העלאת ארוחה מתמונה</button>
  <button class="ghost link" style="width:100%" data-a="tab" data-k="foods">בנק המזונות שלי</button>`;
}

function vFoods() {
  const by = Object.keys(CATS).map(c => [c, S.foods.filter(f => f.cat === c)]).filter(x => x[1].length);
  return `<div class="row sp"><button class="ghost" data-a="tab" data-k="menu">→ לתפריט</button><button class="sm" data-a="editFood">+ הוספת מזון</button></div>
  <h1>בנק המזונות</h1><p class="mute">הערכים משוערים. ${'ל־100 גרם, או ליחידה כשמצוין'}. לחצי על מזון כדי לעדכן לפי התווית.</p>
  ${by.map(([c, l]) => `<div class="card"><h2 class="cath" style="background:${CATC[c]}">${CATS[c]}</h2>${l.map(f => `<button class="opt row sp" style="width:100%;background:none;color:var(--ink);border-top:1px solid var(--line);border-radius:0;height:auto;padding:10px 0;text-align:start" data-a="editFood" data-id="${f.id}"><span><b>${h(f.n)}</b><br><span class="mute">${f.u === 'g' ? 'ל־100 ג׳' : 'ל' + h(f.ul || 'יחידה')}: ${r0(f.k)} קלוריות · חלבון ${r1(f.p)} · שומן ${r1(f.f)} · פחמימה ${r1(f.c)}</span></span><span class="mute">עריכה</span></button>`).join('')}<button class="sec sm" style="margin-top:8px" data-a="editFood" data-cat="${c}">+ הוספה ל${CATS[c]}</button></div>`).join('')}`;
}

function vRec() {
  if (ui.rid) {
    const r = S.recipes.find(x => x.id === ui.rid);
    if (!r) { ui.rid = null; return vRec(); }
    if (ui.redit) return `<div class="row sp"><button class="ghost" data-a="recBack">→ חזרה</button></div>
      <div class="card"><label for="rn">שם המתכון</label><input id="rn" value="${h(r.name)}">
      <label for="rc">תיקייה</label><select id="rc">${catOpts(r.cat)}</select>
      <label>מצרכים</label><div id="ings">${(r.ing.length ? r.ing : [{n: '', a: ''}]).map(ingRow).join('')}</div>
      <button class="sec sm" data-a="addIng">+ מצרך</button>
      <label for="rt">אופן ההכנה</label><textarea id="rt">${h(r.text)}</textarea></div>
      <button style="width:100%" data-a="recSave">שמירה</button><p></p>
      <button class="del" style="width:100%" data-a="delRec">מחיקת המתכון</button>`;
    return `<div class="row sp"><button class="ghost" data-a="recBack">→ חזרה</button><button class="sec sm" data-a="recEdit">עריכה</button></div>
      <h1>${h(r.name)}</h1>
      <div class="row" style="margin-bottom:12px"><label for="rmv" style="margin:0">תיקייה:</label><select id="rmv" style="width:auto;flex:1" data-f="rmove" data-id="${r.id}">${catOpts(r.cat)}</select></div>
      <div class="card"><h2>מצרכים</h2>${r.ing.length ? r.ing.map(i => `<div class="row sp item"><span>${h(i.n)}</span><b>${h(i.a)}</b></div>`).join('') : '<p class="mute">לא הוזנו מצרכים</p>'}</div>
      <div class="card"><h2>אופן ההכנה</h2><p style="white-space:pre-wrap">${h(r.text) || '<span class="mute">אין טקסט</span>'}</p></div>`;
  }
  const cats = S.recCats || [], cn = id => (cats.find(c => c.id === id) || {}).name;
  if (ui.rcat !== 'all' && ui.rcat !== 'none' && !cats.some(c => c.id === ui.rcat)) ui.rcat = 'all';
  const hasNone = S.recipes.some(r => !cn(r.cat));
  const list = S.recipes.filter(r => ui.rcat === 'all' || (ui.rcat === 'none' ? !cn(r.cat) : r.cat === ui.rcat));
  return `<section class="band br top small"><h2 class="tt">מתכונים</h2></section>
  <div class="chips" role="tablist">${[['all', 'הכל'], ...cats.map(c => [c.id, c.name]), ...(hasNone ? [['none', 'בלי תיקייה']] : [])].map(([k, l]) => `<button class="chip ${ui.rcat === k ? 'on' : ''}" role="tab" aria-selected="${ui.rcat === k}" data-a="rcat" data-k="${k}">${h(l)}</button>`).join('')}<button class="chip edit" data-a="recCats">✎ תיקיות</button></div>
  ${list.map((r, ri) => `<button class="card tint c${ri % 5 + 1}" style="width:100%;color:var(--ink);height:auto;text-align:start;display:block" data-a="openRec" data-id="${r.id}"><h3>${h(r.name)}</h3><span class="mute">${r.ing.length} מצרכים${ui.rcat === 'all' && cn(r.cat) ? ' · ' + h(cn(r.cat)) : ''}</span></button>`).join('') || `<p class="empty">${S.recipes.length ? 'אין מתכונים בתיקייה הזו' : 'עוד אין מתכונים'}</p>`}
  <button style="width:100%" data-a="addRec">+ מתכון חדש</button><p></p><button class="ghost link" style="width:100%" data-a="importBox" data-k="recipe">העלאת מתכון מתמונה</button>`;
}
const catOpts = cur => `<option value="">בלי תיקייה</option>` + (S.recCats || []).map(c => `<option value="${c.id}" ${cur === c.id ? 'selected' : ''}>${h(c.name)}</option>`).join('');
function recCatEditor(focusLast) {
  $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><div class="sheet" data-stop="1">
    <div class="row sp"><h2 style="margin:0">תיקיות מתכונים</h2><button class="ghost" data-a="closeModal">סיום</button></div>
    <p class="mute">משנים שם בלחיצה על השם. כדי להעביר מתכון, פותחים אותו ובוחרים תיקייה.</p>
    ${(S.recCats || []).map(c => `<div class="row" style="margin-bottom:8px;flex-wrap:nowrap"><input class="grow" style="width:auto" data-f="rcname" data-id="${c.id}" value="${h(c.name)}" aria-label="שם התיקייה"><span class="mute">${S.recipes.filter(r => r.cat === c.id).length}</span><button class="del" data-a="rcDel" data-id="${c.id}" aria-label="מחיקת ${h(c.name)}">✕</button></div>`).join('') || '<p class="empty">אין תיקיות</p>'}
    <button class="sec" style="width:100%" data-a="rcAdd">+ תיקייה חדשה</button></div></div>`;
  if (focusLast) { const ins = document.querySelectorAll('#modal [data-f=rcname]'); const l = ins[ins.length - 1]; if (l) { l.focus(); l.select(); } }
}
const ingRow = i => `<div class="row ing" style="margin-bottom:6px"><input class="grow" style="width:auto" placeholder="מצרך" value="${h(i.n)}" data-ing="n"><input style="width:110px" placeholder="כמות" value="${h(i.a)}" data-ing="a"><button class="del" data-a="delIng" aria-label="מחיקה">✕</button></div>`;

function vSettings() {
  const p = S.profile;
  return `<button class="ghost" data-a="tab" data-k="home">→ חזרה</button><h1>הגדרות</h1>
  <form class="card" id="prof">
    <div class="grid2"><div><label for="s-name">שם פרטי</label><input id="s-name" value="${h(first())}" required></div><div><label for="s-last">שם משפחה</label><input id="s-last" value="${h(p.last ?? String(p.name || '').trim().split(/\s+/).slice(1).join(' '))}"></div></div>
    <div class="grid2"><div><label for="s-goal">יעד אימונים בשבוע</label><input id="s-goal" type="number" min="1" value="${p.goal}"></div>
    <div><label for="s-water">מים ביום (ליטרים)</label><input id="s-water" type="number" step="0.5" min="0.5" value="${p.water}"></div></div>
    <div class="grid2"><div><label for="s-wake">שעת קימה</label><input id="s-wake" type="time" value="${h(p.wake)}"></div><div><label for="s-sleep">שעת שינה</label><input id="s-sleep" type="time" value="${h(p.sleep)}"></div></div>
    <div class="grid2"><div><label for="s-k">קלוריות יומיות</label><input id="s-k" type="number" value="${p.kcal || ''}"></div><div><label for="s-p">חלבון יומי (ג׳)</label><input id="s-p" type="number" value="${p.protein || ''}"></div></div>
    <label for="s-steps">יעד צעדים ביום</label><input id="s-steps" type="number" inputmode="numeric" min="500" step="500" value="${stepGoal()}">
    <p></p><button style="width:100%">שמירה</button></form>
  <div class="card" id="healthcard"><h2>חיבור לבריאות ולשעון</h2>${healthGuide()}</div>
  <div class="card"><h2>תזכורות מים</h2><p>השעות שלך: ${bottleTimes().join(' · ')}</p><p class="mute">הדרך האוטומטית: "קיצור 2" בחיבור לבריאות כאן למעלה יוצר כל בוקר תזכורות באפליקציית התזכורות.</p><details><summary class="link mute" style="font-size:13px;cursor:pointer">דרכים אחרות (לוח שנה או ידני)</summary>${icsHow()}</details></div>
  <div class="card"><h2>צבע האפליקציה</h2><div class="row">${Object.entries(THEMES).map(([k, t]) => `<button class="swatch ${(p.theme || 'purple') === k ? 'on' : ''}" style="background:${t[1]}" data-a="setTheme" data-k="${k}">${t[0]}</button>`).join('')}</div><p class="mute" style="font-size:13px;margin-top:10px">* כדי שגם האייקון במסך הבית יקבל את הצבע החדש, מוחקים אותו ממסך הבית ומוסיפים שוב מספארי. הנתונים לא נמחקים.</p></div>
  ${cloudCard()}
  <div class="card"><h2>גיבוי</h2><p class="mute">כל הנתונים נשמרים רק בטלפון הזה. כדאי לשמור קובץ גיבוי מדי פעם.</p>
    <div class="row"><button data-a="export">שמירת קובץ גיבוי</button><button class="sec" data-a="copyBackup">העתקה</button>
    <label class="btn sec" style="display:inline-flex;align-items:center;margin:0;color:var(--pri);background:var(--pri2)">שחזור מקובץ<input type="file" accept=".json,application/json" id="imp" hidden></label></div></div>
  <div class="card"><h2>הוספה למסך הבית</h2><p class="mute">בספארי: כפתור השיתוף ← "הוספה למסך הבית".</p></div>
  <button class="del" style="width:100%" data-a="resetAll">מחיקת כל הנתונים</button>
  <p class="mute" style="text-align:center;font-size:12px;margin-top:14px">גרסה ${APPV}</p>`;
}

/* ---------- ערכות צבע ---------- */
const THEMES = {
  purple: ['סגול', '#5b2a86', '#653196', '#efe5fb', '#f6f1fd', '#7b4fc9', '#c86fd0', '#ff9ec4', '#b98ce8'],
  pink: ['ורוד', '#b0306a', '#bd3b76', '#fde4ef', '#fff4f8', '#e0457b', '#ff7aa8', '#ffc1d6', '#ff8fb8'],
  blue: ['כחול', '#1f5fa8', '#2869b3', '#e2eefc', '#f2f7fd', '#2f6fd6', '#4fa3e8', '#9fd8ff', '#8cc4ff'],
  green: ['ירוק', '#1f7a5c', '#268567', '#dff5ec', '#f2fbf7', '#1f9e74', '#47c79b', '#b5ecd4', '#7fdcb7'],
  orange: ['כתום', '#c2551b', '#cd6024', '#fde9dc', '#fff6f0', '#e46a2a', '#ff9a5a', '#ffd0a8', '#ffb07f'],
  red: ['אדום', '#b3242f', '#c02e3a', '#fde2e4', '#fff5f5', '#d93a48', '#ff6b77', '#ffb3ba', '#ff8f99'],
  wine: ['בורדו', '#7a1f3d', '#862848', '#f6e1e8', '#fcf4f7', '#9c2c52', '#c95b80', '#f0b6c9', '#e88fae'],
  teal: ['טורקיז', '#0f7c86', '#158892', '#dcf4f5', '#f1fbfb', '#139aa6', '#3fc3cc', '#a8e9ec', '#7fdde3'],
  indigo: ['אינדיגו', '#3730a3', '#4038b0', '#e4e3fb', '#f4f4fe', '#4f46e5', '#818cf8', '#c7d2fe', '#a5b4fc'],
  lilac: ['לילך', '#8b5cc6', '#9566cf', '#f1e9fc', '#faf6ff', '#a87de0', '#c9a6f0', '#ead9fb', '#d4b8f5'],
  mustard: ['חרדל', '#9a6b00', '#a67500', '#fbf0d4', '#fffaee', '#c48a00', '#e8b730', '#f7dc8a', '#f0c75a'],
  mocha: ['מוקה', '#6f4e37', '#7a5840', '#f1e7df', '#fbf7f3', '#8c6248', '#b88a6c', '#e3cbb8', '#d6b49b'],
  graphite: ['גרפיט', '#374151', '#414b5c', '#e5e7eb', '#f6f7f9', '#4b5563', '#7b8494', '#cbd2dc', '#aab3c0']
};
function applyTheme() {
  const t = THEMES[(S && S.profile && S.profile.theme) || 'purple'] || THEMES.purple, st = document.documentElement.style;
  ['--tb', '--tb2', '--tl', '--tbg', '--g1', '--g2', '--g3', '--tdk'].forEach((k, i) => st.setProperty(k, t[i + 1]));
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t[1];
  const k = (S && S.profile && S.profile.theme && THEMES[S.profile.theme]) ? S.profile.theme : 'purple', ic = document.querySelector('link[rel=apple-touch-icon]'); if (ic) ic.href = 'apple-' + k + '.png';
}

/* ---------- ציור ---------- */
function render() {
  const app = $('#app');
  if ((!S || !S.profile) && authPage()) {
    if ($('#fauth') && $('#au-e') && $('#au-e').value) return; // לא למחוק מה שכבר הוקלד
    $('#nav').hidden = true; app.innerHTML = vAuth(); return;
  }
  if (!S || !S.profile) {
    const f = $('#onb'); if (f && [...f.querySelectorAll('#o-name,#o-last,#o-k,#o-p,#o-e')].some(i => i.value)) return; // לא למחוק מה שכבר הוקלד
    $('#nav').hidden = true; app.innerHTML = vOnboard(); return;
  }
  checkResets(); applyTheme();
  const y = window.scrollY, same = render.last === ui.tab + ui.wid + ui.rid;
  app.innerHTML = ({home: vHome, work: vWork, menu: vMenu, rec: vRec, foods: vFoods, settings: vSettings}[ui.tab] || vHome)();
  renderNav(); renderTimer();
  try { const th = THEMES[S.profile.theme] || THEMES.purple; localStorage.setItem('fitapp_splash', JSON.stringify({n: first(), c: th[1], c2: th[6], c3: th[7]})); } catch (e) {}
  window.scrollTo(0, same ? y : 0); render.last = ui.tab + ui.wid + ui.rid;
  if (ui.scrollMeal) { const el = document.querySelector(`[data-meal="${ui.scrollMeal}"]`); ui.scrollMeal = null; if (el) { const band = document.querySelector('.band.sticky'), off = band ? band.getBoundingClientRect().height : 0; window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - off - 10)); } }
}

function hideSplash() {
  const el = document.getElementById('splash'); if (!el) return;
  const wait = Math.max(0, 1100 - performance.now());
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); }, wait);
}

/* ---------- טיימר מנוחה ---------- */
let actx = null;
function beep() { try { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.value = 0.2; o.start(); o.stop(actx.currentTime + 0.4); } catch (e) {} }
let wake = null;
async function keepAwake(on) {
  try { if (on && !wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } else if (!on && wake) { await wake.release(); wake = null; } } catch (e) { wake = null; }
}
function ambientAudio() { try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {} }
ambientAudio();
function startTimer(sec) {
  ambientAudio();
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume && actx.resume(); } catch (e) {}
  ui.timer = {end: Date.now() + sec * 1000}; keepAwake(true); renderTimer();
}
function renderTimer() {
  const el = $('#timer');
  if (!ui.timer) { el.innerHTML = ''; return; }
  const left = Math.max(0, Math.ceil((ui.timer.end - Date.now()) / 1000));
  el.innerHTML = `<div class="timer" role="timer"><span>מנוחה</span><b>${Math.floor(left / 60)}:${pad(left % 60)}</b><button class="sm" data-a="tplus">+15</button><button class="sm" data-a="tstop">סיום</button></div>`;
  if (left <= 0) { beep(); keepAwake(false); try { navigator.vibrate && navigator.vibrate([300, 100, 300]); } catch (e) {} if (document.hidden) notify('המנוחה נגמרה', 'זמן לסט הבא'); ui.timer = null; setTimeout(() => { el.innerHTML = ''; toast('המנוחה נגמרה, לסט הבא!'); }, 50); }
}
setInterval(() => { if (ui.timer) renderTimer(); }, 1000);

/* ---------- הוראות ל־AI ---------- */
function aiPrompt(type) {
  const tail = 'Reply with ONE line only: the text MYWAY: followed directly by minified JSON. No explanations, no code fences. Keep names in the language of the photo (Hebrew if Hebrew).';
  if (type === 'meal') return `You convert a photo of a meal or menu into an import code for a nutrition app.
JSON format: {"type":"meal","name":"<meal name>","tk":<target calories or omit>,"tp":<target protein grams or omit>,"items":[{"food":"<food name>","q":<amount>}]}
For each item use EXACTLY one of these food names when it fits (q is grams for foods marked g, or number of units for foods marked u):
${S.foods.map(f => f.n + ' [' + (f.u === 'g' ? 'g' : 'u:' + (f.ul || 'unit')) + ']').join('; ')}
If a food is not in the list, add it with its values: {"food":"<name>","q":<amount>,"u":"g","k":<kcal per 100g>,"p":<protein per 100g>,"f":<fat per 100g>,"c":<carbs per 100g>,"cat":"carb|protein|veg|fat|fruit|sauce|sweet"}.
${tail}`;
  if (type === 'recipe') return `You convert a photo of a recipe into an import code for a recipe app.
JSON format: {"type":"recipe","name":"<recipe name>","ingredients":[{"n":"<ingredient>","a":"<amount with unit>"}],"text":"<preparation steps as plain text, one step per line>"}
Transcribe the recipe faithfully.
${tail}`;
  return `You convert a photo of a workout plan into an import code for a workout app.
JSON format: {"type":"workout","name":"<workout name>","exercises":[{"name":"<exercise>","rest":<rest seconds, default 90>,"sets":[{"w":<weight kg or "">,"r":<reps>}]}]}
One object in "sets" per set (3 sets of 10 = three objects). If the photo has several workouts, reply with a JSON array of workout objects.
${tail}`;
}

/* ---------- קונפטי ---------- */
function celebrate(title, text) {
  const wrap = document.createElement('div'); wrap.className = 'party'; wrap.setAttribute('role', 'status');
  wrap.innerHTML = `<canvas></canvas><div class="party-msg"><b>${h(title)} ${HEART}</b><span>${h(text)}</span></div>`;
  document.body.appendChild(wrap);
  const done = () => wrap.remove(); wrap.addEventListener('click', done); setTimeout(done, 4500);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = wrap.querySelector('canvas'), cx = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight;
  const cols = ['#ff5c8a', '#7fd3ff', '#ffc145', '#b98ce8', '#5b2a86', '#8ee6c9'];
  const ps = Array.from({length: 180}, () => { const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 10; return {x: W / 2, y: H / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: Math.random() * 6, s: 5 + Math.random() * 6, c: cols[Math.random() * cols.length | 0]}; });
  const t0 = performance.now();
  (function frame(t) {
    if (!wrap.isConnected) return;
    cx.clearRect(0, 0, W, H);
    for (const p of ps) { p.vx *= .985; p.vy = p.vy * .985 + .18; p.x += p.vx; p.y += p.vy; p.r += .12; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); }
    if (t - t0 < 4200) requestAnimationFrame(frame);
  })(t0);
}

/* ---------- מודלים ---------- */
function foodPicker(m, it) {
  const meal = S.meals.find(x => x.id === m), item = it && meal.items.find(x => x.id === it);
  const cur = item && food(item.food), kcal = item ? mac(cur, item.q).k : 0;
  ui.pick = {m, it, cat: cur ? cur.cat : 'all', q: '', basket: []};
  drawPicker(kcal, cur);
}
function drawPicker(kcal, cur) {
  const P = ui.pick, q = P.q.trim();
  const list = S.foods.filter(f => (P.cat === 'all' || f.cat === P.cat) && (!q || f.n.includes(q)) && (!cur || f.id !== cur.id));
  $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><div class="sheet" data-stop="1">
    <div class="row sp"><h2 style="margin:0">${cur ? 'החלפת ' + h(cur.n) : 'הוספת פריט'}</h2><button class="ghost" data-a="closeModal">סגירה</button></div>
    ${cur ? `<p class="mute">ההחלפה שומרת על ${r0(kcal)} קלוריות ומחשבת כמה לשים.</p>` : ''}
    <input id="pq" placeholder="חיפוש" value="${h(P.q)}" style="margin:8px 0">
    <div class="row" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:6px">${[['all', 'הכל'], ...Object.entries(CATS)].map(([k, l]) => `<button class="sm ${P.cat === k ? '' : 'sec'}" style="flex:none" data-a="pcat" data-k="${k}">${l}</button>`).join('')}</div>
    ${cur ? '' : `<p class="mute" style="margin:0 0 6px">אפשר לבחור כמה מזונות, לקבוע כמות לכל אחד, ובסוף ללחוץ "הוספה לארוחה".</p>`}
    <div class="list">${list.map(f => { const inB = !cur && P.basket.some(b => b.fid === f.id); return `<button class="opt ${inB ? 'inb' : ''}" style="height:auto;padding:10px 4px" data-a="pick" data-id="${f.id}"><span>${inB ? '✓ ' : ''}${h(f.n)}</span><span class="mute">${cur ? qtyLabel(f, qtyFor(f, kcal)) : (f.u === 'g' ? r0(f.k) + ' ל־100ג׳' : r0(f.k) + ' ל' + h(f.ul))}</span></button>`; }).join('') || '<p class="empty">לא נמצא. אפשר להוסיף מזון בבנק המזונות.</p>'}</div>
    ${cur ? '' : `<div class="basket" id="basket">${basketHtml()}</div>`}
  </div></div>`;
  ui.pick.kcal = kcal; ui.pick.cur = cur;
}
const bmac = b => { const x = mac(food(b.fid), num(b.q)); return `${r0(x.k)} קל׳ · חלבון ${r1(x.p)}`; };
function basketHtml() {
  const B = ui.pick.basket;
  if (!B.length) return '<p class="mute" style="margin:0;text-align:center">עוד לא נבחרו מזונות</p>';
  const tot = B.reduce((t, b) => add(t, mac(food(b.fid), num(b.q))), Z());
  return `<div class="bhead"><b>נבחרו ${B.length}</b><span class="mute">${r0(tot.k)} קלוריות · חלבון ${r0(tot.p)}</span></div>
    <div class="blist">${B.map((b, i) => { const f = food(b.fid); return `<div class="brow"><span class="grow"><b>${h(f.n)}</b><br><span class="mute" data-bm="${i}">${bmac(b)}</span></span><input inputmode="decimal" data-bq="${i}" value="${h(b.q)}" aria-label="כמות ${h(f.n)}"><span class="mute bu">${f.u === 'g' ? 'גרם' : h(f.ul || 'יח׳')}</span><button class="del" data-a="bdel" data-i="${i}" aria-label="הסרה">✕</button></div>`; }).join('')}</div>
    <button style="width:100%;margin-top:8px" data-a="basketOk">הוספה לארוחה (${B.length})</button>`;
}
function redrawPicker(focusNew) {
  const sh = $('#modal .sheet'), ls = $('#modal .list'), st = sh ? sh.scrollTop : 0, lt = ls ? ls.scrollTop : 0;
  drawPicker(ui.pick.kcal, ui.pick.cur);
  const sh2 = $('#modal .sheet'), ls2 = $('#modal .list'); if (sh2) sh2.scrollTop = st; if (ls2) ls2.scrollTop = lt;
  if (focusNew) { const ins = document.querySelectorAll('#basket [data-bq]'); const last = ins[ins.length - 1]; if (last) { try { last.focus({preventScroll: true}); last.select(); } catch (e) {} } }
}
function foodEditor(id, cat) {
  const f = id ? S.foods.find(x => x.id === id) : {n: '', cat: cat || 'protein', u: 'g', k: '', p: '', f: '', c: '', ul: ''};
  ui.fid = id || null;
  $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><form class="sheet" data-stop="1" id="ffood">
    <h2>${id ? 'עריכת מזון' : 'מזון חדש'}</h2>
    <label for="fn">שם</label><input id="fn" required value="${h(f.n)}">
    <div class="grid2"><div><label for="fc">קטגוריה</label><select id="fc">${Object.entries(CATS).map(([k, l]) => `<option value="${k}" ${f.cat === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div><label for="fu">הערכים הם</label><select id="fu"><option value="g" ${f.u === 'g' ? 'selected' : ''}>ל־100 גרם</option><option value="u" ${f.u === 'u' ? 'selected' : ''}>ליחידה</option></select></div></div>
    <label for="ful">שם היחידה (אם לפי יחידה)</label><input id="ful" value="${h(f.ul)}" placeholder="למשל ביצה, פרוסה">
    <div class="grid2"><div><label for="fk">קלוריות</label><input id="fk" inputmode="decimal" required value="${h(f.k)}"></div><div><label for="fp">חלבון</label><input id="fp" inputmode="decimal" value="${h(f.p)}"></div>
    <div><label for="ff">שומן</label><input id="ff" inputmode="decimal" value="${h(f.f)}"></div><div><label for="fcb">פחמימה</label><input id="fcb" inputmode="decimal" value="${h(f.c)}"></div></div>
    <p></p><div class="row"><button class="grow">שמירה</button>${id ? '<button type="button" class="del" data-a="delFood">מחיקה</button>' : ''}<button type="button" class="sec" data-a="closeModal">ביטול</button></div>
  </form></div>`;
}
function itemEditor(m, it) {
  const meal = MEAL(m), item = meal && meal.items.find(i => i.id === it); if (!item) return closeModal();
  const f = food(item.food), x = mac(f, item.q);
  $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><div class="sheet" data-stop="1">
    <div class="row sp"><h2 style="margin:0">${h(f.n)}</h2><button class="ghost" data-a="closeModal">סגירה</button></div>
    <div class="grid2"><div><label>${f.u === 'g' ? 'כמה גרם' : 'כמה ' + h(f.ul || 'יחידות')}</label><input inputmode="decimal" data-f="iq" data-m="${m}" data-it="${it}" value="${f.u === 'g' ? r0(item.q) : r1(item.q)}"></div>
    <div><label>קלוריות מבוקשות</label><input inputmode="numeric" data-f="ik" data-m="${m}" data-it="${it}" value="${r0(x.k)}"></div></div>
    <p class="mute" id="imac" style="margin-top:8px">${r0(x.k)} קלוריות · חלבון ${r1(x.p)} · שומן ${r1(x.f)} · פחמימה ${r1(x.c)}</p>
    <div class="row"><button class="sec grow" data-a="swap" data-m="${m}" data-it="${it}">החלפה במזון אחר</button><button class="del" data-a="delItem" data-m="${m}" data-it="${it}">מחיקה</button></div>
  </div></div>`;
}
function mealEditor(id) {
  const m = S.meals.find(x => x.id === id); ui.mid = id;
  $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><form class="sheet" data-stop="1" id="fmeal">
    <h2>עריכת ארוחה</h2><label for="mn">שם הארוחה</label><input id="mn" required value="${h(m.name)}" placeholder="שם הארוחה">
    <div class="grid2"><div><label for="mk">יעד קלוריות</label><input id="mk" inputmode="numeric" value="${h(m.tk)}"></div><div><label for="mp">יעד חלבון (ג׳)</label><input id="mp" inputmode="numeric" value="${h(m.tp)}"></div></div>
    <p></p><div class="row"><button class="grow">שמירה</button><button type="button" class="del" data-a="delMeal">מחיקת ארוחה</button></div></form></div>`;
}

/* ---------- אירועים ---------- */
const W = () => S.workouts.find(w => w.id === ui.wid);
const EX = id => { for (const w of S.workouts) for (const e of w.ex) if (e.id === id) return e; };
const SET = (ex, id) => ex && ex.sets.find(s => s.id === id);
const MEAL = id => S.meals.find(m => m.id === id);
const act = {
  tab: d => { ui.stepDay = 0; ui.tab = d.k; ui.wid = null; ui.edit = false; ui.rid = null; ui.redit = false; },
  water: d => { const i = +d.i, n = waterNow().n, was = S.day.water; S.day.water = was === i + 1 ? i : i + 1; ui.justFilled = S.day.water > was ? i : -1; setTimeout(() => { ui.justFilled = -1; }, 1500); if (S.day.water >= n && was < n) celebrate(`כל הכבוד ${first()}`, 'הגעת לכמות המים הרצויה היום'); },
  waterAdd: () => { S.day.water = Math.min(waterNow().n, S.day.water + 1); },
  waterSub: () => { S.day.water = Math.max(0, S.day.water - 1); },
  notif: async () => {
    if (!canNotify()) return toast('באייפון: קודם להוסיף למסך הבית ולפתוח משם');
    try { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'התזכורות הופעלו' : 'ההתראות לא אושרו'); if (r === 'granted') waterTick(true); } catch (e) {}
    render();
  },
  goal: d => { if (+d.d > 0) { S.profile.goal++; if (S.workouts.length < S.profile.goal) S.workouts.push({id: uid(), name: 'אימון ' + (S.workouts.length + 1), ex: []}); } else S.profile.goal = Math.max(1, S.profile.goal - 1); },
  openW: d => { ui.wid = d.id; ui.edit = false; },
  backW: () => { ui.wid = null; ui.edit = false; },
  toggleEdit: () => { ui.edit = !ui.edit; },
  importBox: d => { const W = d.k === 'meal' ? ['ארוחה', 'את הארוחה או התפריט', 'הארוחה תתווסף'] : d.k === 'recipe' ? ['מתכון', 'את המתכון', 'המתכון יתווסף'] : ['אימון', 'את תוכנית האימון', 'האימון יתווסף']; ui.impType = d.k || 'workout'; $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><div class="sheet" data-stop="1">
    <div class="row sp"><h2 style="margin:0">העלאת ${W[0]} מתמונה</h2><button class="ghost" data-a="closeModal">סגירה</button></div>
    <p>ככה מוסיפים ${W[0]} מתמונה, בלי להקליד:</p>
    <ol class="steps"><li>מצלמים ${W[1]}.</li><li>לוחצים על "העתקת הוראות ל־AI" כאן למטה.</li><li>פותחים אפליקציית AI כמו Claude, ChatGPT או Gemini, מדביקים את ההוראות ומצרפים את התמונה.</li><li>מעתיקים את הקוד שהיא מחזירה (מתחיל ב־MYWAY).</li><li>מדביקים אותו בתיבה למטה ולוחצים "העלאה", ו${W[2]} לבד.</li></ol>
    <button class="sec" style="width:100%;margin-bottom:10px" data-a="copyPrompt">העתקת הוראות ל־AI</button><div id="promptBox"></div>
    <textarea id="impcode" placeholder="הדביקי כאן את הקוד" style="min-height:110px"></textarea><p></p>
    <button style="width:100%" data-a="importCode">העלאה</button></div></div>`; return 'nr'; },
  copyPrompt: async () => {
    const t = aiPrompt(ui.impType);
    try { await navigator.clipboard.writeText(t); toast('ההוראות הועתקו. עכשיו מדביקים באפליקציית ה־AI עם התמונה.'); }
    catch (e) { $('#promptBox').innerHTML = `<p class="mute">לא הצלחתי להעתיק אוטומטית. סמני את הטקסט והעתיקי:</p><textarea readonly style="min-height:120px;font-size:13px">${h(t)}</textarea><p></p>`; }
    return 'nr';
  },
  importCode: () => {
    const raw = ($('#impcode').value || '').trim().replace(/^MYWAY:/i, '');
    let o; try { o = JSON.parse(raw); } catch (e) { toast('הקוד לא תקין'); return 'nr'; }
    const list = Array.isArray(o) ? o : [o]; let nW = 0, nM = 0, nR = 0;
    for (const x of list) {
      if (x.type === 'workout') {
        S.workouts.push({id: uid(), name: String(x.name || 'אימון'), ex: (x.exercises || []).map(e => ({id: uid(), name: String(e.name || 'תרגיל'), rest: num(e.rest) || 90, sets: (e.sets || []).map(t => ({id: uid(), w: String(t.w ?? ''), r: String(t.r ?? '')}))}))}); nW++;
      } else if (x.type === 'meal') {
        const items = (x.items || []).map(it => {
          let f = S.foods.find(z => z.n === it.food) || S.foods.find(z => z.n.includes(it.food) || String(it.food).includes(z.n.split(' (')[0]));
          if (!f && it.k != null) { f = {id: 'u' + uid(), n: String(it.food), cat: CATS[it.cat] ? it.cat : 'other', u: it.u === 'u' ? 'u' : 'g', ul: String(it.ul || ''), k: num(it.k), p: num(it.p), f: num(it.f), c: num(it.c)}; S.foods.push(f); }
          return f ? {id: uid(), food: f.id, q: num(it.q) || (f.u === 'g' ? 100 : 1)} : null;
        }).filter(Boolean);
        S.meals.push({id: uid(), name: String(x.name || 'ארוחה'), tk: x.tk ? String(x.tk) : '', tp: x.tp ? String(x.tp) : '', items}); nM++;
      } else if (x.type === 'recipe') {
        S.recipes.push({id: uid(), name: String(x.name || 'מתכון'), ing: (x.ingredients || []).map(i => ({n: String(i.n ?? i.name ?? ''), a: String(i.a ?? i.amount ?? '')})).filter(i => i.n), text: String(x.text || '')}); nR++;
      }
    }
    closeModal();
    const parts = [nW && nW + ' אימונים', nM && nM + ' ארוחות', nR && nR + ' מתכונים'].filter(Boolean); toast(parts.length ? 'נוספו ' + parts.join(' ו־') : 'לא נמצא מה לייבא');
  },
  remindHelp: () => { $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><div class="sheet" data-stop="1"><div class="row sp"><h2 style="margin:0">תזכורות מים באייפון</h2><button class="ghost" data-a="closeModal">סגירה</button></div><p>השעות שלך: ${bottleTimes().join(' · ')}</p><p>הדרך האוטומטית היא קיצור דרך שיוצר כל בוקר תזכורות באפליקציית התזכורות.</p><button style="width:100%" data-a="healthSetup">להוראות</button><details><summary class="link mute" style="font-size:13px;cursor:pointer">דרכים אחרות</summary>${icsHow()}</details></div></div>`; return 'nr'; },
  setTheme: d => { S.profile.theme = d.k; applyTheme(); },
  healthSetup: () => { if (!H().token) { H().token = newToken(); } ui.tab = 'settings'; save(); render(); setTimeout(() => { const c = $('#healthcard'); if (c) c.scrollIntoView({block: 'start'}); }, 50); fetchHealth(); return 'nr'; },
  stepOlder: () => { goStepDay((ui.stepDay || 0) + 1); return 'nr'; },
  stepNewer: () => { goStepDay((ui.stepDay || 0) - 1); return 'nr'; },
  stepToday: () => { goStepDay(0); return 'nr'; },
  stepsMore: () => { ui.stepsOpen = !ui.stepsOpen; },
  healthRun: () => { runShortcut(SC_HEALTH); return 'nr'; },
  waterRun: () => { fetchHealth().then(() => runShortcut(SC_WATER)); return 'nr'; },
  copyTxt: async d => { const t = d.k === 'pre' ? fsPre() : d.k === 'sufh' ? urlSuffixH() : d.k === 'sufw' ? urlSuffixW() : d.t; try { await navigator.clipboard.writeText(t); toast('הועתק'); } catch (e) { $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><div class="sheet" data-stop="1"><p>לא הצלחתי להעתיק. סמני והעתיקי:</p><textarea readonly style="min-height:90px;font-size:13px" dir="ltr">${h(t)}</textarea><p></p><button style="width:100%" data-a="closeModal">סגירה</button></div></div>`; } return 'nr'; },
  sessEdit: d => { sessEditor(d.id); return 'nr'; },
  restAll: () => { const v = num($('#wrest').value); if (!(v > 0)) { toast('צריך לכתוב מספר שניות'); return 'nr'; } W().ex.forEach(e => { e.rest = v; }); toast(`המנוחה עודכנה ל־${v} שניות בכל התרגילים`); },
  toggleEx: d => { ui.openEx[d.ex] = !ui.openEx[d.ex]; },
  toggleMeal: d => { ui.openMeal[d.m] = !ui.openMeal[d.m]; },
  addCardio: () => { const w = {id: uid(), type: 'cardio', name: 'אירובי', ex: []}; S.workouts.push(w); ui.wid = w.id; ui.edit = false; },
  cardioDone: d => { const p = S.week.prog['c_' + d.id] || (S.week.prog['c_' + d.id] = {}); p.done = !p.done; const mi = $('#cmin'); if (mi) p.min = mi.value.trim(); if (p.done) { const w0 = W(), now = Date.now(); if (w0) sessTouch(w0, now - (num(p.min) || 30) * 60000, now); const all = S.workouts.filter(wDone).length >= S.profile.goal; const w = W(); celebrate(`כל הכבוד ${first()}`, all ? 'השלמת את כל האימונים של השבוע' : `סיימת את ${w ? w.name : 'האימון'}`); } },
  rcat: d => { ui.rcat = d.k; },
  recCats: () => { recCatEditor(); return 'nr'; },
  rcAdd: () => { S.recCats.push({id: uid(), name: 'תיקייה חדשה'}); save(); recCatEditor(true); return 'nr'; },
  rcDel: d => { const c = S.recCats.find(x => x.id === d.id); confirmBox(`למחוק את התיקייה "${c ? c.name : ''}"? המתכונים שבה לא יימחקו.`, () => { S.recCats = S.recCats.filter(x => x.id !== d.id); S.recipes.forEach(r => { if (r.cat === d.id) r.cat = ''; }); if (ui.rcat === d.id) ui.rcat = 'all'; }); return 'nr'; },
  ics: () => { makeIcs(); return 'nr'; },
  addW: () => { const w = {id: uid(), name: 'אימון ' + (S.workouts.length + 1), ex: []}; S.workouts.push(w); ui.wid = w.id; ui.edit = true; },
  delW: () => confirmBox('למחוק את האימון?', () => { S.workouts = S.workouts.filter(w => w.id !== ui.wid); ui.wid = null; ui.edit = false; }),
  addEx: () => { W().ex.push({id: uid(), name: 'תרגיל חדש', rest: 90, sets: [{id: uid(), w: '', r: ''}, {id: uid(), w: '', r: ''}, {id: uid(), w: '', r: ''}]}); },
  delEx: d => confirmBox('למחוק את התרגיל?', () => { const w = W(); w.ex = w.ex.filter(e => e.id !== d.ex); }),
  addSet: d => { const ex = EX(d.ex), l = ex.sets[ex.sets.length - 1]; ex.sets.push({id: uid(), w: l ? l.w : '', r: l ? l.r : ''}); },
  dupSet: d => { const ex = EX(d.ex), i = ex.sets.findIndex(s => s.id === d.s), o = ex.sets[i]; ex.sets.splice(i + 1, 0, {id: uid(), w: o.w, r: o.r}); },
  delSet: d => { const ex = EX(d.ex); ex.sets = ex.sets.filter(s => s.id !== d.s); },
  diff: d => { const p = S.week.prog[d.s] || (S.week.prog[d.s] = {}); p.d = +d.n; },
  doneSet: d => { const ex = EX(d.ex), s = SET(ex, d.s), p = S.week.prog[d.s] || (S.week.prog[d.s] = {}); p.done = true; p.w = s.w; p.r = s.r; const w = W(); if (w) { const now = Date.now(); sessTouch(w, now - 3 * 60000, now); } if (w && wDone(w)) { ui.timer = null; const all = S.workouts.filter(wDone).length >= S.profile.goal; celebrate(`כל הכבוד ${first()}`, all ? 'השלמת את כל האימונים של השבוע' : `סיימת את ${w.name}`); } else if (!exDone(ex)) startTimer(num(ex.rest) || 90); },
  undoSet: d => { const p = S.week.prog[d.s]; if (p) p.done = false; },
  rest: d => startTimer(num(EX(d.ex).rest) || 90),
  hist: d => { ui.hist[d.ex] = !ui.hist[d.ex]; },
  applyUp: d => { const ex = EX(d.ex); ex.sets.forEach(s => { s.w = String(d.w); }); toast(`המשקל עודכן ל־${d.w} ק״ג, בהצלחה!`); },
  dismissUp: d => { EX(d.ex).dismiss = d.wk; },
  openEx: d => { ui.wid = d.w; ui.edit = false; ui.hist[d.ex] = true; },
  tplus: () => { if (ui.timer) ui.timer.end += 15000; },
  tstop: () => { ui.timer = null; keepAwake(false); },
  eat: d => { S.day.eaten[d.id] = !S.day.eaten[d.id]; },
  addMeal: () => { const m = {id: uid(), name: 'ארוחה חדשה', tk: '', tp: '', items: []}; S.meals.push(m); save(); mealEditor(m.id); },
  editMeal: d => mealEditor(d.m),
  delMeal: () => confirmBox('למחוק את הארוחה?', () => { S.meals = S.meals.filter(m => m.id !== ui.mid); }),
  addItem: d => foodPicker(d.m),
  swap: d => foodPicker(d.m, d.it),
  delItem: d => { const m = MEAL(d.m); m.items = m.items.filter(i => i.id !== d.it); closeModal(); },
  editItem: d => itemEditor(d.m, d.it),
  pcat: d => { ui.pick.cat = d.k; drawPicker(ui.pick.kcal, ui.pick.cur); },
  pick: d => {
    const P = ui.pick, m = MEAL(P.m), f = food(d.id);
    if (P.it) { const it = m.items.find(i => i.id === P.it); it.food = f.id; it.q = qtyFor(f, P.kcal); closeModal(); ui.openMeal[P.m] = true; ui.scrollMeal = P.m; return; }
    const i = P.basket.findIndex(b => b.fid === f.id);
    if (i >= 0) P.basket.splice(i, 1); else P.basket.push({fid: f.id, q: f.u === 'g' ? 100 : 1});
    redrawPicker(i < 0);
    return 'nr';
  },
  bdel: d => { ui.pick.basket.splice(+d.i, 1); redrawPicker(); return 'nr'; },
  basketOk: () => {
    const P = ui.pick, m = MEAL(P.m);
    for (const b of P.basket) { const q = Math.max(0, num(b.q)); if (q > 0) m.items.push({id: uid(), food: b.fid, q}); }
    closeModal(); ui.openMeal[P.m] = true; ui.scrollMeal = P.m;
  },
  editFood: d => foodEditor(d.id, d.cat),
  delFood: () => confirmBox('למחוק את המזון מהבנק?', () => { S.foods = S.foods.filter(f => f.id !== ui.fid); }),
  openRec: d => { ui.rid = d.id; ui.redit = false; },
  addRec: () => { const r = {id: uid(), name: 'מתכון חדש', ing: [], text: '', cat: ui.rcat !== 'all' && ui.rcat !== 'none' ? ui.rcat : ''}; S.recipes.push(r); ui.rid = r.id; ui.redit = true; },
  recBack: () => { if (ui.redit) act.recSave(); ui.rid = null; ui.redit = false; },
  recEdit: () => { ui.redit = true; },
  recSave: () => {
    const r = S.recipes.find(x => x.id === ui.rid); if (!r || !$('#rn')) return;
    r.name = $('#rn').value.trim() || 'מתכון'; r.text = $('#rt').value; if ($('#rc')) r.cat = $('#rc').value;
    r.ing = [...document.querySelectorAll('.ing')].map(e => ({n: e.querySelector('[data-ing=n]').value.trim(), a: e.querySelector('[data-ing=a]').value.trim()})).filter(i => i.n);
    ui.redit = false;
  },
  addIng: () => { $('#ings').insertAdjacentHTML('beforeend', ingRow({n: '', a: ''})); return 'nr'; },
  delIng: (d, el) => { el.closest('.ing').remove(); return 'nr'; },
  delRec: () => confirmBox('למחוק את המתכון?', () => { S.recipes = S.recipes.filter(r => r.id !== ui.rid); ui.rid = null; ui.redit = false; }),
  export: () => {
    try {
      const b = new Blob([JSON.stringify(S, null, 1)], {type: 'application/json'}), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'גיבוי-כושר-' + ymd(new Date()) + '.json'; document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { toast('לא הצלחתי לשמור קובץ. נסי "העתקה".'); }
    return 'nr';
  },
  copyBackup: async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('הגיבוי הועתק. אפשר להדביק בפתקים.'); } catch (e) { toast('ההעתקה לא הצליחה'); } return 'nr'; },
  resetAll: () => confirmBox(cloud.user ? 'למחוק את כל הנתונים מהטלפון הזה? מה שבחשבון לא יימחק, ותתנתקי ממנו.' : 'למחוק את כל הנתונים? אי אפשר לבטל.', () => { if (cloud.user) { try { cloud.fb.F.signOut(cloud.fb.auth); } catch (e) {} cloud.user = null; } try { localStorage.removeItem(SKEY); } catch (e) {} S = null; try { localStorage.removeItem(KEY); } catch (e) {} mem = null; ui.tab = 'home'; }),
  closeModal: () => { closeModal(); return 'nr'; },
  authOpen: d => { authBox(d.k); return 'nr'; },
  skipAuth: () => { ui.skipAuth = true; render(); return 'nr'; },
  authMode: d => { ui.authEmail = $('#au-e') ? $('#au-e').value.trim() : ui.authEmail; authBox(d.k); return 'nr'; },
  hideBanner: () => { ui.noBanner = true; try { localStorage.setItem('fitapp_nobanner', '1'); } catch (e) {} return 'nr2'; },
  syncNow: async () => { if (!cloud.fb) { await cloudInit(); } await syncNow(); toast(cloud.err ? 'אין חיבור כרגע, ננסה שוב אחר כך' : 'נשמר בחשבון'); },
  logout: () => confirmBox('להתנתק? הנתונים יישארו בטלפון הזה.', async () => { try { await cloud.fb.F.signOut(cloud.fb.auth); } catch (e) {} cloud.user = null; render(); }),
  pickRemote: () => { const r = cloud.conflict; cloud.conflict = null; takeRemote(r, true); closeModal(); toast('נטענו הנתונים מהחשבון'); },
  pickLocal: async () => { const r = cloud.conflict; cloud.conflict = null; try { localStorage.setItem(BKEY, JSON.stringify(r.data)); } catch (e) {} closeModal(); try { await putRemote(); toast('הנתונים מהטלפון נשמרו בחשבון'); } catch (e) { cloud.err = 'offline'; toast('אין חיבור כרגע, ננסה שוב אחר כך'); } render(); return 'nr'; },
  confirmYes: () => { const f = ui.confirm; closeModal(); f && f(); }
};

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  if (el.dataset.a === 'closeModal' && e.target.closest('[data-stop]') && !e.target.closest('button[data-a=closeModal]')) return;
  if (el.closest('[data-stop]') && el === el.closest('.modal')) return;
  const fn = act[el.dataset.a]; if (!fn) return;
  e.preventDefault();
  const res = await fn(el.dataset, el);
  if (res === 'nr2') { render(); return; }
  if (res === 'nr' || !S) { if (!S) render(); return; }
  save(); if ($('#modal').innerHTML === '' || el.dataset.a === 'pcat') render(); else if (!/^(addItem|swap|pick|bdel|editItem|importBox|remindHelp|editMeal|editFood|pcat|delW|delEx|delMeal|delFood|delRec|resetAll)$/.test(el.dataset.a)) render();
});

const DEFNAME = /^(אימון \d+|תרגיל חדש|ארוחה חדשה|מתכון חדש|אירובי|תיקייה חדשה)$/;
document.addEventListener('focusin', e => { const t = e.target; if ((t.dataset.f === 'wname' || t.dataset.f === 'exname' || t.dataset.f === 'rcname' || t.id === 'mn' || t.id === 'rn') && DEFNAME.test(t.value)) { t.dataset.def = t.value; t.placeholder = t.value; t.value = ''; } });
document.addEventListener('focusout', e => { const t = e.target; if (t.dataset.def && t.value === '') t.value = t.dataset.def; delete t.dataset.def; });
document.addEventListener('input', e => {
  if (e.target.dataset.bq != null) { const i = +e.target.dataset.bq, b = ui.pick.basket[i]; if (!b) return; b.q = e.target.value; const m = $(`[data-bm="${i}"]`); if (m) m.textContent = bmac(b); const B = ui.pick.basket, tot = B.reduce((t, x) => add(t, mac(food(x.fid), num(x.q))), Z()), hd = $('#basket .bhead .mute'); if (hd) hd.textContent = `${r0(tot.k)} קלוריות · חלבון ${r0(tot.p)}`; return; }
  if (e.target.id === 'pq') { ui.pick.q = e.target.value; const pos = e.target.selectionStart; drawPicker(ui.pick.kcal, ui.pick.cur); const n = $('#pq'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} }
});

document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'imp') return importFile(t.files[0]);
  if (!d.f) return;
  const v = t.value;
  if (d.f === 'wname') { W().name = v.trim() || 'אימון'; save(); return; }
  else if (d.f === 'exname') { EX(d.ex).name = v.trim() || 'תרגיל'; save(); return; }
  else if (d.f === 'cmin') { const p = S.week.prog['c_' + d.w] || (S.week.prog['c_' + d.w] = {}); p.min = v.trim(); save(); return; }
  else if (d.f === 'rcname') { const c = S.recCats.find(x => x.id === d.id); if (c) c.name = v.trim() || c.name; save(); render(); return; }
  else if (d.f === 'rmove') { const r = S.recipes.find(x => x.id === d.id); if (r) r.cat = v; save(); render(); toast('המתכון הועבר'); return; }
  else if (d.f === 'exrest') { EX(d.ex).rest = num(v) || 90; save(); return; }
  else if (d.f === 'sw' || d.f === 'sr') { const s = SET(EX(d.ex), d.s); s[d.f === 'sw' ? 'w' : 'r'] = v.trim(); const p = S.week.prog[d.s]; if (p && p.done) p[d.f === 'sw' ? 'w' : 'r'] = v.trim(); save(); return; }
  else if (d.f === 'iq' || d.f === 'ik') {
    const it = MEAL(d.m).items.find(i => i.id === d.it), f = food(it.food);
    it.q = d.f === 'iq' ? Math.max(0, num(v)) : qtyFor(f, num(v));
    save(); render();
    const x = mac(f, it.q), q = $('#modal [data-f=iq]'), k = $('#modal [data-f=ik]'), mt = $('#imac');
    if (q && t !== q) q.value = f.u === 'g' ? r0(it.q) : r1(it.q);
    if (k) k.value = r0(x.k);
    if (mt) mt.textContent = `${r0(x.k)} קלוריות · חלבון ${r1(x.p)} · שומן ${r1(x.f)} · פחמימה ${r1(x.c)}`;
    return;
  }
  save(); render();
});

function finishOnboard(V) {
    const n = Math.max(1, Math.min(14, num(V('o-w')) || 3));
    S = {v: 1, profile: {first: V('o-name'), last: V('o-last'), name: V('o-name') + ' ' + V('o-last'), goal: n, water: num(V('o-water')) || 3, steps: num(V('o-steps')) || 8000, wake: V('o-wake') || '07:00', sleep: V('o-sleep') || '23:00', kcal: num(V('o-k')) || 0, protein: num(V('o-p')) || 0},
      workouts: Array.from({length: n}, (_, i) => ({id: uid(), name: 'אימון ' + (i + 1), ex: []})),
      meals: ['ארוחת בוקר', 'ארוחת צהריים', 'ארוחת ערב'].map(x => ({id: uid(), name: x, tk: '', tp: '', items: []})),
      foods: JSON.parse(JSON.stringify(DEFAULT_FOODS.concat(NEW_FOODS))), foodsV: 3, recCats: REC_CATS.map(n => ({id: uid(), name: n})), recipes: [], history: [], day: null, week: null};
    checkResets(); waterTick(true); save(); ui.tab = 'home'; render();
}
document.addEventListener('submit', e => {
  e.preventDefault();
  const id = e.target.id, V = i => $('#' + i).value.trim();
  if (id === 'fauth') return authSubmit();
  if (id === 'fsess') {
    const s = (S.sessions || []).find(x => x.id === ui.sid);
    if (s) { const [y, m, dd] = s.date.split('-').map(Number), at = v => { const [a, b] = v.split(':').map(Number); return new Date(y, m - 1, dd, a, b).getTime(); }; const a = at(V('ss-a')), b = at(V('ss-b')); if (b > a) { s.start = a; s.end = b; delete s.hr; delete s.hrMax; sessHr(s); } else { toast('שעת הסיום צריכה להיות אחרי ההתחלה'); return; } }
    closeModal(); save(); render(); return;
  }
  if (id === 'onb' && cloud.on && !cloud.user && $('#o-e')) {
    (async () => {
      const msg = $('#o-msg'), go = $('#o-go'), F = cloud.fb && cloud.fb.F;
      ui.authEmail = V('o-e');
      if (!F) { msg.textContent = 'אין חיבור לאינטרנט כרגע. צריך אינטרנט כדי ליצור חשבון.'; cloudInit(); return; }
      go.disabled = true; msg.textContent = '';
      try { const cr = await F.createUserWithEmailAndPassword(cloud.fb.auth, V('o-e'), $('#o-pw').value); cloud.user = cr.user; }
      catch (x) { msg.textContent = aerr(x); go.disabled = false; return; }
      finishOnboard(V); toast('החשבון נוצר');
    })();
    return;
  }
  if (id === 'onb') { finishOnboard(V); return; }
  if (id === 'prof') {
    Object.assign(S.profile, {first: V('s-name') || first(), last: V('s-last'), name: (V('s-name') || first()) + ' ' + V('s-last'), goal: Math.max(1, num(V('s-goal')) || 1), water: num(V('s-water')) || 2, wake: V('s-wake'), sleep: V('s-sleep'), kcal: num(V('s-k')) || 0, protein: num(V('s-p')) || 0, steps: num(V('s-steps')) || 8000});
    S.day.lastNote = -1; waterTick(true); save(); toast('נשמר');
  } else if (id === 'ffood') {
    const f = {n: V('fn'), cat: V('fc'), u: V('fu'), ul: V('ful'), k: num(V('fk')), p: num(V('fp')), f: num(V('ff')), c: num(V('fcb'))};
    if (ui.fid) Object.assign(S.foods.find(x => x.id === ui.fid), f); else S.foods.push({id: 'u' + uid(), ...f});
    closeModal(); save();
  } else if (id === 'fmeal') {
    Object.assign(MEAL(ui.mid), {name: V('mn') || 'ארוחה', tk: V('mk'), tp: V('mp')}); closeModal(); save();
  }
  render();
});

function importFile(file) {
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => {
    try { const o = JSON.parse(rd.result); if (!o.profile || !o.workouts) throw 0; confirmBox('לשחזר מהגיבוי? הנתונים הנוכחיים יוחלפו.', () => { S = o; save(); toast('שוחזר בהצלחה'); }); }
    catch (e) { toast('הקובץ לא תקין'); }
  };
  rd.readAsText(file);
}

/* ---------- בריאות: צעדים, דופק, סטרייק (מקיצור דרך באייפון) ---------- */
const SC_HEALTH = 'MyWay Health', SC_WATER = 'MyWay Water';
const stepGoal = () => num(S.profile.steps) || 8000;
const APPV = 'fit-v30';
const H = () => S.health || (S.health = {days: {}, hr: []});
const fmtN = n => r0(n).toLocaleString('en-US');
function newToken() { const a = new Uint8Array(18); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('') + uid() + uid(); }
/* קישורי iCloud לקיצורים המוכנים. כל עוד ריק, מוצגות הוראות בנייה (פעם אחת, למי שמכינה את הקיצור) */
const SC_LINKS = {health: '', water: ''};
const fsPre = () => { const c = window.FB_CONFIG || {}; return `https://firestore.googleapis.com/v1/projects/${c.projectId}/databases/(default)/documents/health/`; };
const urlSuffixH = () => `?key=${(window.FB_CONFIG || {}).apiKey}&updateMask.fieldPaths=raw`;
const urlSuffixW = () => `?key=${(window.FB_CONFIG || {}).apiKey}`;
/* הקוד האישי עובר לקיצור כקלט, כך שאותו קיצור עובד לכל משתמשת בלי עריכה */
const scUrl = name => fsPre() + (H().token || '') + (name === SC_WATER ? urlSuffixW() : urlSuffixH());
const runShortcut = name => { location.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent(name) + '&input=text&text=' + encodeURIComponent(scUrl(name)); };
const HSTAT = {
  rules: 'Firebase חוסם את הנתונים: צריך להדביק את הכללים החדשים ב־Firestore ← Rules ← Publish.',
  nodata: 'החיבור תקין, אבל הקיצור "MyWay Health" עוד לא שלח נתונים. בדקי שהוא קיים בשם הזה בדיוק, ושהוא רץ בלי שגיאה.',
  badformat: 'הקיצור שלח נתונים, אבל בלי מספרי צעדים מתחת ל־#S. בהגדרות ← חיבור לבריאות אפשר לראות מה הגיע.',
  offline: 'אין חיבור לאינטרנט כרגע, ננסה שוב כשיחזור.'
};
const ago = t => { if (!t) return 'עוד לא עודכן'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'עודכן עכשיו' : m < 60 ? `עודכן לפני ${m} דק׳` : m < 1440 ? `עודכן לפני ${Math.round(m / 60)} שע׳` : 'עודכן ' + hm(t); };
function pnum(l) {
  let t = String(l).replace(/[^\d.,]/g, '');
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); else t = t.replace(',', '.');
  const n = parseFloat(t); return isFinite(n) ? n : null;
}
const HEB_M = ['ינו', 'פבר', 'מרץ', 'מרס', 'אפר', 'מאי', 'יונ', 'יול', 'אוג', 'ספט', 'אוק', 'נוב', 'דצמ'], HEB_N = [0, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
function pdate(l) {
  l = String(l).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\u00a0\u202f]/g, ' ');
  const tm = l.match(/(\d{1,2}):(\d{2})(?!.*\d{1,2}:\d{2})/), hh = tm ? +tm[1] + (/PM|אחה״צ|אחה"צ|בערב/i.test(l) && +tm[1] < 12 ? 12 : 0) : 0, mm = tm ? +tm[2] : 0;
  let d = l.match(/(\d{1,2})[./](\d{1,2})[./](\d{2,4})/);
  if (d) { const y = +d[3] < 100 ? 2000 + +d[3] : +d[3]; return new Date(y, d[2] - 1, +d[1], hh, mm).getTime(); }
  d = l.match(/(\d{1,2})\s*ב?([\u0590-\u05ff]+)\s*,?\s*(\d{4})/);
  if (d) { const i = HEB_M.findIndex(x => d[2].startsWith(x)); if (i >= 0) return new Date(+d[3], HEB_N[i], +d[1], hh, mm).getTime(); }
  const m = String(l).match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (m) return new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)).getTime();
  const t = Date.parse(l.replace(/\s+at\s+/i, ' ')); return isFinite(t) ? t : null;
}
/* פורמט הטקסט שהקיצור שולח: שורות #S (צעדים לפי יום, הישן קודם), #H (ערכי דופק), #HD (שעות הדופק), #T (מתי הקיצור רץ) */
function parseRaw(raw) {
  const sec = {}; let cur = null;
  for (const line of String(raw || '').split(/\r?\n/)) { const l = line.trim(); if (!l) continue; const m = l.match(/^#\s*([A-Z]+)/i); if (m) { cur = m[1].toUpperCase(); sec[cur] = []; continue; } if (cur) sec[cur].push(l); }
  const steps = (sec.S || []).map(pnum).filter(v => v != null);
  const hv = (sec.H || []).map(pnum), hd = (sec.HD || []).map(pdate);
  const hr = hv.length === hd.length ? hv.map((v, i) => [hd[i], v]).filter(x => x[0] && x[1] > 25 && x[1] < 240) : [];
  const hrVals = hv.filter(v => v != null && v > 25 && v < 240);
  const sent = sec.T && sec.T[0] ? pdate(sec.T[0]) : null;
  return {steps, hr, hrVals, sent};
}
function rawSummary(raw) {
  const sec = {}; let cur = null;
  for (const line of String(raw || '').split(/\r?\n/)) { const l = line.trim(); if (!l) continue; const m = l.match(/^#\s*([A-Z]+)/i); if (m) { cur = m[1].toUpperCase(); sec[cur] = []; continue; } if (cur) sec[cur].push(l); }
  const k = Object.keys(sec); if (!k.length) return String(raw).slice(0, 400);
  return k.map(n => `#${n} (${sec[n].length})\n` + sec[n].slice(0, 3).join('\n') + (sec[n].length > 3 ? '\n…\n' + sec[n][sec[n].length - 1] : '')).join('\n\n');
}
function applyHealth(raw) {
  const p = parseRaw(raw), h = H(), today = new Date();
  p.steps.slice(-8).reverse().forEach((v, i) => { const d = new Date(today); d.setDate(d.getDate() - i); const k = ymd(d); h.days[k] = Object.assign(h.days[k] || {}, {s: Math.round(v)}); });
  // דגימות עם שעה סבירה (3 הימים האחרונים). אם השעות לא נקראו נכון, נופלים לממוצע של כל הערכים להיום
  const cut = Date.now() - 3 * 864e5, fresh = p.hr.filter(x => x[0] > cut && x[0] < Date.now() + 36e5);
  if (fresh.length) {
    const map = new Map(h.hr.filter(x => x[0] > cut).map(x => [x[0], x[1]]));
    for (const [t, v] of fresh) map.set(t, v);
    h.hr = [...map.entries()].sort((a, b) => a[0] - b[0]);
    const byDay = {};
    for (const [t, v] of h.hr) { const k = ymd(new Date(t)); (byDay[k] = byDay[k] || []).push(v); }
    for (const [k, v] of Object.entries(byDay)) h.days[k] = Object.assign(h.days[k] || {}, {hr: Math.round(v.reduce((a, b) => a + b, 0) / v.length)});
  } else if (p.hrVals.length) h.days[ymd(today)] = Object.assign(h.days[ymd(today)] || {}, {hr: Math.round(p.hrVals.reduce((a, b) => a + b, 0) / p.hrVals.length)});
  const keep = new Date(today); keep.setDate(keep.getDate() - 60); for (const k of Object.keys(h.days)) if (k < ymd(keep)) delete h.days[k];
  for (const s of S.sessions || []) sessHr(s);
}
/* off = כמה ימים אחורה (0 = היום) */
const dayBack = off => { const d = new Date(); d.setDate(d.getDate() - off); return d; };
function streak(off = 0) {
  const h = H(), g = stepGoal(), d = dayBack(off); let n = 0;
  if (!off && !((h.days[ymd(d)] || {}).s >= g)) d.setDate(d.getDate() - 1);
  while ((h.days[ymd(d)] || {}).s >= g) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function weekAvg(off = 0) { const h = H(), d = dayBack(off), v = []; for (let i = 0; i < 7; i++) { const s = (h.days[ymd(d)] || {}).s; if (s != null) v.push(s); d.setDate(d.getDate() - 1); } return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }
async function fetchHealth() {
  if (!S || !S.profile || !S.health || !S.health.token) return;
  if (!cloud.fb) { try { await cloudInit(); } catch (e) {} if (!cloud.fb) return; }
  const F = cloud.fb.F, ref = F.doc(cloud.fb.db, 'health', S.health.token);
  try {
    const snap = await F.getDoc(ref), d = snap.exists() ? snap.data() : {};
    ui.hRaw = d.raw || '';
    ui.hStat = !d.raw ? 'nodata' : parseRaw(d.raw).steps.length ? 'ok' : 'badformat';
    if (d.raw && (d.raw !== S.health.lastRaw || S.health.pv !== 3)) { applyHealth(d.raw); S.health.lastRaw = d.raw; S.health.pv = 3; { const t = parseRaw(d.raw).sent; S.health.updated = t && t < Date.now() + 6e4 && t > Date.now() - 864e5 ? Math.min(t, Date.now()) : Date.now(); } save(); }
    const times = bottleTimes().join('\n');
    if (d.water !== times) await F.setDoc(ref, {water: times}, {merge: true});
  } catch (e) { ui.hStat = /permission/i.test(String(e && (e.code || e.message))) ? 'rules' : 'offline'; if (!$('#modal').innerHTML && !document.activeElement.matches('input,textarea,select')) render(); return; }
  const t = (H().days[ymd(new Date())] || {}).s || 0;
  if (t >= stepGoal() && !S.day.stepsParty) { S.day.stepsParty = true; save(); celebrate(`כל הכבוד ${first()}`, 'הגעת למטרת הצעדים היומית'); }
  if (!$('#modal').innerHTML && !document.activeElement.matches('input,textarea,select')) render();
}
/* כמה ימים אחורה יש נתוני צעדים, עד שבוע (לכל היותר 7 בדיקות) */
const STEP_BACK = 7;
function stepsMaxBack() {
  const h = H(); let n = STEP_BACK;
  while (n > 0 && (h.days[ymd(dayBack(n))] || {}).s == null) n--;
  return n;
}
const stepDayName = off => off === 0 ? 'היום' : off === 1 ? 'אתמול' : off === 2 ? 'שלשום' : 'ב' + dayBack(off).toLocaleDateString('he-IL', {weekday: 'long'});
function stepsCard() {
  const h = H(), g = stepGoal();
  if (!h.token) return `<div class="card stepc"><div class="row sp"><h3>צעדים</h3><span class="mute">יעד ${fmtN(g)}</span></div><p class="mute" style="margin:6px 0">מחברים פעם אחת את אפליקציית הבריאות (גם עם Apple Watch או Garmin), ופה יופיעו הצעדים, הדופק והסטרייק.</p><button class="sec sm" data-a="healthSetup">חיבור לבריאות</button></div>`;
  const max = stepsMaxBack(), off = ui.stepDay = Math.min(ui.stepDay || 0, max), day = h.days[ymd(dayBack(off))] || {};
  const t = day.s, hr = day.hr, k = streak(off), wa = weekAvg(off), open = !!ui.stepsOpen, hit = (t || 0) >= g;
  const arrow = (a, label, dis, cls) => `<button class="ghost sarr" data-a="${a}" aria-label="${label}" ${dis ? 'disabled' : ''}><i class="${cls}" aria-hidden="true"></i></button>`;
  return `<div class="card stepc"><div class="row sp shead"><div><h3>צעדים ${stepDayName(off)}</h3><span class="mute">${off ? dayBack(off).toLocaleDateString('he-IL', {day: 'numeric', month: 'long'}) + ' · ' : ''}יעד ${fmtN(g)}</span></div>
    <div class="snav">${arrow('stepOlder', 'יום אחורה', off >= max, 'nw')}${arrow('stepNewer', 'יום קדימה', !off, 'od')}</div></div>
    <button class="snum" data-a="stepsMore" aria-expanded="${open}"><b>${t != null ? fmtN(t) : '—'}</b><span>/ ${fmtN(g)}</span>${k ? `<span class="fire">🔥 ${k}</span>` : ''}<span class="chev ${open ? 'up' : ''}" aria-hidden="true" style="margin-inline-start:auto"></span></button>
    <div class="bar"><i style="width:${Math.min(100, (t || 0) / g * 100)}%;${hit ? 'background:var(--ok)' : ''}"></i></div>
    ${hit ? `<p class="mute" style="margin:8px 0 0">הגעת ליעד ${off ? '' : 'היום '}🎉</p>` : ''}
    ${open ? `<div class="smore"><div><b>${wa != null ? fmtN(wa) : '—'}</b><span>${off ? 'ממוצע שבועי' : 'ממוצע שבועי ביום'}</span></div><div><b>${hr || '—'}</b><span>דופק ממוצע${off ? '' : ' היום'}</span></div><div><b>${k}</b><span>${k === 1 ? 'יום' : 'ימים'} ברצף ביעד</span></div></div>` : ''}
    ${!off && ui.hStat && ui.hStat !== 'ok' ? `<p class="hwarn">${HSTAT[ui.hStat]}</p>` : ''}
    <div class="row sp sfoot">${off ? '<span></span><button class="sec sm" data-a="stepToday">חזרה להיום</button>' : `<span class="mute" style="font-size:12px">${ago(h.updated)}</span><button class="sec sm" data-a="healthRun">עדכון מהבריאות</button>`}</div></div>`;
}
/* מעבר בין ימים: החלקה שמאלה = יום אחורה, ימינה = יום קדימה */
function goStepDay(n) {
  const cur = ui.stepDay || 0, to = Math.max(0, Math.min(stepsMaxBack(), n)); if (to === cur) return false;
  ui.stepDay = to; render();
  const c = $('.stepc'), dir = to > cur ? 1 : -1;
  if (c && c.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) c.animate([{transform: `translateX(${dir * 70}px)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 220, easing: 'ease-out'});
  return true;
}
document.addEventListener('touchstart', e => {
  const el = e.target; if (e.touches.length !== 1 || !el.closest('.stepc') || !H().token) return;
  const x0 = e.touches[0].clientX, y0 = e.touches[0].clientY; const max = stepsMaxBack(); let dx = 0, side = null;
  const put = v => { const c = $('.stepc'); if (c) { c.style.transition = v ? 'none' : 'transform .2s'; c.style.transform = v ? `translateX(${v}px)` : ''; } };
  const move = ev => {
    dx = ev.touches[0].clientX - x0; const dy = ev.touches[0].clientY - y0;
    if (side === null && Math.hypot(dx, dy) > 8) side = Math.abs(dx) > Math.abs(dy);
    if (!side) return;
    if (ev.cancelable) ev.preventDefault();
    const can = dx < 0 ? (ui.stepDay || 0) < max : (ui.stepDay || 0) > 0;
    put(dx * (can ? 0.7 : 0.15));
  };
  const end = ev => {
    // המאזינים על האלמנט עצמו, כדי שרענון המסך באמצע החלקה לא יקטע אותה
    el.removeEventListener('touchmove', move); el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end);
    if (!side) return;
    if (ev.type === 'touchend' && Math.abs(dx) > 45 && goStepDay((ui.stepDay || 0) + (dx < 0 ? 1 : -1))) return;
    put(0);
  };
  el.addEventListener('touchmove', move, {passive: false}); el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
}, {passive: true});
document.addEventListener('visibilitychange', () => { if (document.hidden && ui.stepDay) { ui.stepDay = 0; if (ui.tab === 'home' && !$('#modal').innerHTML) render(); } });
/* אימונים מתועדים עם שעות, לחיבור לדופק מהשעון */
function sessTouch(w, start, end) {
  S.sessions = S.sessions || [];
  const d = ymd(new Date()); let s = S.sessions.find(x => x.wid === w.id && x.date === d);
  if (!s) { s = {id: uid(), wid: w.id, name: w.name, date: d, start, end}; S.sessions.push(s); } else { s.end = Math.max(s.end, end); s.start = Math.min(s.start, start); }
  if (S.sessions.length > 200) S.sessions = S.sessions.slice(-200);
  sessHr(s); return s;
}
function sessHr(s) {
  const pts = (H().hr || []).filter(x => x[0] >= s.start && x[0] <= s.end);
  if (pts.length >= 2) { s.hr = Math.round(pts.reduce((a, x) => a + x[1], 0) / pts.length); s.hrMax = Math.round(Math.max(...pts.map(x => x[1]))); }
}
const tm = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
function sessCard(w) {
  const l = (S.sessions || []).filter(s => s.wid === w.id).slice(-5).reverse();
  if (!l.length) return '';
  return `<div class="card"><h3>❤ דופק באימונים</h3><p class="mute" style="font-size:13px;margin:2px 0 6px">השעות נרשמות לבד כשמסמנים סטים. אם השעון רשם שעות אחרות, אפשר לתקן, והדופק יחושב לפי השעון.</p>
    ${l.map(s => `<div class="row sp sess"><span><b>${s.date.split('-').reverse().slice(0, 2).join('/')}</b> · <bdi>${tm(s.start)}–${tm(s.end)}</bdi><br><span class="mute">${s.hr ? `ממוצע ${s.hr} · שיא ${s.hrMax}` : 'אין עדיין נתוני דופק לשעות האלה'}</span></span><button class="ghost sm link" data-a="sessEdit" data-id="${s.id}">שינוי שעות</button></div>`).join('')}</div>`;
}
function sessEditor(id) {
  const s = (S.sessions || []).find(x => x.id === id); if (!s) return;
  ui.sid = id;
  $('#modal').innerHTML = `<div class="modal" data-a="closeModal"><form class="sheet" data-stop="1" id="fsess">
    <h2>שעות האימון ${s.date.split('-').reverse().slice(0, 2).join('/')}</h2><p class="mute">מעתיקים את שעות ההתחלה והסיום מהאימון בשעון (באפליקציית כושר או Garmin Connect).</p>
    <div class="grid2"><div><label for="ss-a">התחלה</label><input id="ss-a" type="time" value="${tm(s.start)}"></div><div><label for="ss-b">סיום</label><input id="ss-b" type="time" value="${tm(s.end)}"></div></div>
    <p></p><div class="row"><button class="grow">שמירה</button><button type="button" class="sec" data-a="closeModal">ביטול</button></div></form></div>`;
}
function healthGuide() {
  const hh = H();
  if (!window.FB_CONFIG) return '<p class="mute">החיבור לבריאות דורש את החיבור לחשבון.</p>';
  if (!hh.token) return `<p>מחברים פעם אחת, ואז הצעדים, הדופק והאימונים מהשעון מגיעים לאפליקציה. עובד עם Apple Watch, ועם Garmin אם Garmin Connect מחובר לאפליקציית הבריאות.</p><button style="width:100%" data-a="healthSetup">התחלת חיבור</button>`;
  const ready = SC_LINKS.health && SC_LINKS.water;
  const user = `<ol class="steps">
    <li>לוחצים <a class="link" href="${SC_LINKS.health}" target="_blank" rel="noopener">הוספת קיצור הצעדים</a> ← "הוספת קיצור".</li>
    <li>לוחצים <a class="link" href="${SC_LINKS.water}" target="_blank" rel="noopener">הוספת קיצור המים</a> ← "הוספת קיצור".</li>
    <li>חוזרים לכאן ולוחצים "עדכון מהבריאות". בפעם הראשונה האייפון שואל אם לאשר גישה לבריאות: מאשרים הכל.</li>
    <li>לוחצים "יצירת תזכורות להיום" ומאשרים גישה לתזכורות.</li></ol>
    <p class="mute">רוצה שזה יקרה לבד? ב"קיצורים" ← <b>אוטומציה</b> ← <b>אפליקציה</b> ← וואטסאפ (או אפליקציה שפותחים הרבה) ← "נפתחת" ← <b>הפעלה מיידית</b> ← ${SC_HEALTH}. ולמים: <b>שעה ביום</b> ← שעת הקימה ← כל יום ← <b>הפעלה מיידית</b> ← ${SC_WATER}.</p>`;
  const cp = (k, t) => `<button class="ghost link sm cp" data-a="copyTxt" ${k ? `data-k="${k}"` : `data-t="${h(t)}"`}>${k ? (k === 'pre' ? 'העתקת תחילת הכתובת' : 'העתקת סוף הכתובת') : h(t)}</button>`;
  const start = f => `<li>מוסיפים פעולת <b>אם</b> (If): <b>קלט של קיצור</b> ← "יש ערך כלשהו". בתוך ה"אם" מוסיפים <b>שמירת קובץ</b> (Save File) של <b>קלט של קיצור</b>: מכבים "לשאול איפה לשמור", נתיב ${cp('', f)}, ומפעילים "החלפה".</li>
     <li>אחרי ה"סוף אם" מוסיפים <b>קבלת קובץ מתיקייה</b> (Get File): תיקיית קיצורים, נתיב ${cp('', f)}, ומכבים "שגיאה אם לא נמצא".</li>`;
  const builder = `<p class="mute">ההוראות האלה הן רק בשבילך, פעם אחת. אחרי שתשתפי את שני הקיצורים, כל מי שמשתמשת באפליקציה רק לוחצת "הוספה".</p>
  <h3 style="margin-top:10px">קיצור 1: צעדים ודופק</h3>
  <ol class="steps">
   <li>ב"קיצורים" לוחצים <b>+</b> ומשנים את השם ל־${cp('', SC_HEALTH)}</li>
   ${start('myway.txt')}
   <li><b>מצא דגימות בריאות</b> (לב ורוד): סוג <b>צעדים</b>, תאריך התחלה "בשבעת הימים האחרונים", <b>קיבוץ לפי יום</b>, מיון מהישן לחדש.</li>
   <li><b>קבלת פרטים של דגימות בריאות</b> ← <b>ערך</b>.</li>
   <li>שוב <b>מצא דגימות בריאות</b>: סוג <b>דופק</b>, "ביומיים האחרונים", בלי קיבוץ.</li>
   <li><b>קבלת פרטים</b> ← <b>ערך</b>. ועוד <b>קבלת פרטים</b> על אותן דגימות דופק ← <b>תאריך התחלה</b>.</li>
   <li><b>עיצוב תאריך</b> על תאריכי ההתחלה: מותאם אישית ${cp('', 'yyyy-MM-dd HH:mm')}</li>
   <li>פעולת <b>טקסט</b> עם 4 כותרות, כל אחת בשורה משלה: <b>#S</b> ומתחתיה ערכי הצעדים, <b>#H</b> ומתחתיה ערכי הדופק, <b>#HD</b> ומתחתיה התאריך המעוצב, ובסוף <b>#T</b> ומתחתיה המשתנה <b>תאריך נוכחי</b> (כדי שהאפליקציה תדע מתי הקיצור רץ).</li>
   <li><b>קבלת תוכן של כתובת אינטרנט</b>. בכתובת שמים רק משתנה אחד: <b>קובץ</b> משלב 3 (האפליקציה שולחת את הכתובת המלאה).</li>
   <li>בחץ של הפעולה: שיטה <b>PATCH</b>, גוף <b>JSON</b>: מילון <b>fields</b> ← בתוכו מילון <b>raw</b> ← בתוכו טקסט <b>stringValue</b> = משתנה ה<b>טקסט</b>.</li>
  </ol>
  <h3 style="margin-top:10px">קיצור 2: תזכורות מים</h3>
  <ol class="steps">
   <li>קיצור חדש בשם ${cp('', SC_WATER)}</li>
   ${start('mywater.txt')}
   <li><b>קבלת תוכן של כתובת אינטרנט</b>: בכתובת רק המשתנה <b>קובץ</b>.</li>
   <li><b>קבלת ערך מילון</b>, מפתח ${cp('', 'fields.water.stringValue')}</li>
   <li><b>פיצול טקסט</b> לפי שורות חדשות.</li>
   <li><b>חזרה עם כל אחד</b>, ובתוכה <b>הוספת תזכורת חדשה</b>: "💧 לסיים בקבוק", <b>התראה</b> = <b>פריט חוזר</b>.</li>
  </ol>
  <p class="mute">בדיקה: חוזרים לכאן ולוחצים "הרצת קיצור 1". כשהבדיקה למטה אומרת ✓, משתפים כל קיצור: לחיצה ארוכה ← <b>שיתוף</b> ← <b>העתקת קישור iCloud</b>, ושולחים לי את שני הקישורים.</p>`;
  return `${ready ? user : builder}
  <div class="row"><button class="sec sm" data-a="healthRun">${ready ? 'עדכון מהבריאות' : 'הרצת קיצור 1 לבדיקה'}</button><button class="sec sm" data-a="waterRun">יצירת תזכורות להיום</button></div>
  <h3 style="margin-top:14px">בדיקת חיבור</h3>
  <p class="mute">${ui.hStat === 'ok' ? '✓ הנתונים מגיעים. ' + ago(hh.updated) : ui.hStat ? HSTAT[ui.hStat] : 'בודק…'}</p>
  ${ui.hRaw ? `<details><summary class="link mute" style="font-size:13px;cursor:pointer">מה הגיע מהקיצור</summary><pre class="rawbox" dir="ltr">${h(rawSummary(ui.hRaw))}</pre></details>` : ''}`;
}

/* ---------- חשבון ושמירה בענן (Firebase) ---------- */
const SKEY = 'fitapp_sync', BKEY = 'fitapp_prev';
const cloud = {on: false, ready: false, user: null, busy: false, timer: null, err: '', last: 0, conflict: null, skip: false};
const meta = () => { try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) { return {}; } };
const setMeta = m => { try { localStorage.setItem(SKEY, JSON.stringify(m)); } catch (e) {} };
const hm = t => t ? new Date(t).toLocaleString('he-IL', {day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit'}) : 'לא ידוע';
const AUTHERR = {
  'auth/email-already-in-use': 'כבר יש חשבון עם המייל הזה. נסי "התחברות".',
  'auth/invalid-email': 'כתובת המייל לא תקינה',
  'auth/weak-password': 'הסיסמה צריכה להיות לפחות 6 תווים',
  'auth/missing-password': 'צריך לכתוב סיסמה',
  'auth/invalid-credential': 'המייל או הסיסמה לא נכונים',
  'auth/wrong-password': 'המייל או הסיסמה לא נכונים',
  'auth/user-not-found': 'אין חשבון עם המייל הזה',
  'auth/too-many-requests': 'יותר מדי ניסיונות. חכי כמה דקות ונסי שוב.',
  'auth/network-request-failed': 'אין חיבור לאינטרנט כרגע'
};
const aerr = e => AUTHERR[e && e.code] || 'משהו השתבש. נסי שוב.';
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function cloudInit() {
  const cfg = window.FB_CONFIG;
  if (!cfg || !cfg.apiKey) return;
  cloud.on = true;
  try { if (!window.FBSDK) await loadScript('fb.js'); } catch (e) { cloud.err = 'offline'; setTimeout(cloudInit, 20000); return; }
  if (cloud.fb) return;
  const F = window.FBSDK, app = F.initializeApp(cfg);
  const auth = F.initializeAuth(app, {persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence]});
  const db = F.getFirestore(app);
  if (window.FB_EMU) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings: true}); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  cloud.fb = {F, auth, db};
  F.onAuthStateChanged(auth, u => {
    cloud.user = u; cloud.ready = true;
    if (u) syncNow(); else if (!$('#modal').innerHTML) render();
  });
}
const ref = () => cloud.fb.F.doc(cloud.fb.db, 'users', cloud.user.uid);
async function getRemote() { const s = await cloud.fb.F.getDoc(ref()); if (!s.exists()) return null; const d = s.data(); try { return {upd: d.upd || 0, data: JSON.parse(d.data)}; } catch (e) { return null; } }
async function putRemote() {
  const upd = S.upd || Date.now();
  await cloud.fb.F.setDoc(ref(), {data: JSON.stringify(S), upd, email: cloud.user.email || ''});
  setMeta({uid: cloud.user.uid, synced: upd}); cloud.last = Date.now(); cloud.err = '';
}
function takeRemote(r, keepCopy) {
  if (keepCopy && S) { try { localStorage.setItem(BKEY, JSON.stringify(S)); } catch (e) {} }
  S = r.data;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { mem = JSON.parse(JSON.stringify(S)); }
  setMeta({uid: cloud.user.uid, synced: r.upd}); cloud.last = Date.now(); cloud.err = '';
  if (S && S.profile) { checkResets(); }
}
/* מסנכרן בלי לדרוס אף פעם בשקט: אם שני הצדדים השתנו, שואלים */
async function syncNow() {
  if (!cloud.user || cloud.busy || cloud.conflict) return;
  cloud.busy = true;
  try {
    const r = await getRemote(), m = meta(), mine = m.uid === cloud.user.uid;
    const hasLocal = !!(S && S.profile);
    if (!r) { if (hasLocal) await putRemote(); }
    else if (!hasLocal) takeRemote(r);
    else if (mine) {
      const lc = (S.upd || 0) > (m.synced || 0), rc = r.upd > (m.synced || 0);
      if (rc && lc) cloud.conflict = r; else if (rc) takeRemote(r); else if (lc) await putRemote();
    } else if (r.upd === S.upd) setMeta({uid: cloud.user.uid, synced: r.upd});
    else cloud.conflict = r;
  } catch (e) { cloud.err = 'offline'; }
  cloud.busy = false;
  if (cloud.conflict) return conflictBox();
  setTimeout(fetchHealth, 100);
  if (!$('#modal').innerHTML && !document.activeElement.matches('input,textarea,select')) render();
}
function cloudQueue() {
  if (!cloud.user) return;
  clearTimeout(cloud.timer); cloud.timer = setTimeout(syncNow, 1500);
}
function conflictBox() {
  const r = cloud.conflict, rp = r.data && r.data.profile ? r.data : {};
  const cnt = x => `${(x.workouts || []).length} אימונים · ${(x.meals || []).length} ארוחות · ${(x.recipes || []).length} מתכונים`;
  $('#modal').innerHTML = `<div class="modal"><div class="sheet">
    <h2>איזה נתונים לשמור?</h2>
    <p>יש נתונים גם בחשבון וגם בטלפון הזה, והם שונים. בחרי מה להשאיר. העותק השני יישמר בצד בטלפון, כך ששום דבר לא נמחק.</p>
    <div class="card" style="border:2px solid var(--pri2)"><b>הנתונים מהחשבון</b><br><span class="mute">עודכן ${hm(r.upd)}<br>${cnt(rp)}</span><p></p><button style="width:100%" data-a="pickRemote">לשמור את הנתונים מהחשבון</button></div>
    <div class="card" style="border:2px solid var(--pri2)"><b>הנתונים מהטלפון הזה</b><br><span class="mute">עודכן ${hm(S.upd)}<br>${cnt(S)}</span><p></p><button class="sec" style="width:100%" data-a="pickLocal">לשמור את הנתונים מהטלפון</button></div>
  </div></div>`;
}
const authPage = () => !(S && S.profile) && cloud.on && !cloud.user && (ui.authMode === 'in' || ui.authMode === 'reset');
function authBox(mode, msg) {
  ui.authMode = mode || 'up';
  if (!(S && S.profile) && cloud.on && !cloud.user) { closeModal(); $('#nav').hidden = true; $('#app').innerHTML = authPage() ? vAuth() : vOnboard(); window.scrollTo(0, 0); return; }
  $('#modal').innerHTML = `<div class="modal" data-a="closeModal">${authForm(msg, false)}</div>`;
}
function vAuth() {
  return `<div class="band" style="text-align:center"><h1>ברוכה הבאה ל־My Way</h1><p>משתמשת חדשה? נרשמים כאן. כבר יש לך חשבון? לוחצים על "התחברות".</p></div>
  ${segAuth(false)}${authForm('', true)}`;
}
function authForm(msg, page) {
  const up = ui.authMode === 'up', reset = ui.authMode === 'reset';
  const hasLocal = !!(S && S.profile);
  return `<form class="${page ? 'card' : 'sheet'}" ${page ? '' : 'data-stop="1"'} id="fauth">
    <div class="row sp"><h2 style="margin:0">${reset ? 'איפוס סיסמה' : up ? 'הרשמה' : 'התחברות'}</h2>${page ? '' : '<button type="button" class="ghost" data-a="closeModal">סגירה</button>'}</div>
    ${reset ? '<p class="mute">נשלח לך מייל עם קישור לבחירת סיסמה חדשה.</p>' : up ? `<p class="mute">${hasLocal ? 'כל מה שכבר שמור באפליקציה יעבור לחשבון.' : 'עם חשבון, הנתונים נשמרים גם אם מוחקים את האפליקציה או מחליפים טלפון.'}</p>` : ''}
    <label for="au-e">מייל</label><input id="au-e" type="email" autocomplete="email" inputmode="email" required dir="ltr" value="${h(ui.authEmail || '')}">
    ${reset ? '' : `<label for="au-p">סיסמה${up ? ' (לפחות 6 תווים)' : ''}</label><input id="au-p" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" required dir="ltr">`}
    <p class="req" id="au-msg" role="alert" style="min-height:1.2em;margin:8px 0">${h(msg || '')}</p>
    <button style="width:100%" id="au-go">${reset ? 'שליחת מייל' : up ? 'יצירת חשבון' : 'התחברות'}</button>
    <p style="text-align:center;margin-top:12px">${page ? (reset ? '<button type="button" class="ghost link" data-a="authMode" data-k="in">חזרה להתחברות</button>' : '<button type="button" class="ghost link" data-a="authMode" data-k="reset">שכחתי סיסמה</button>') : up ? '<button type="button" class="ghost link" data-a="authMode" data-k="in">כבר יש לי חשבון, להתחברות</button>' : `<button type="button" class="ghost link" data-a="authMode" data-k="up">אין לי חשבון, להרשמה</button>${reset ? '' : '<br><button type="button" class="ghost link" data-a="authMode" data-k="reset">שכחתי סיסמה</button>'}`}</p>
  </form>`;
}
async function authSubmit() {
  const F = cloud.fb && cloud.fb.F, e = $('#au-e').value.trim(), pw = $('#au-p') ? $('#au-p').value : '', msg = $('#au-msg'), go = $('#au-go');
  ui.authEmail = e;
  if (!F) { msg.textContent = 'אין חיבור לאינטרנט כרגע'; cloudInit(); return; }
  go.disabled = true; msg.textContent = '';
  try {
    if (ui.authMode === 'reset') { await F.sendPasswordResetEmail(cloud.fb.auth, e); toast('נשלח מייל לאיפוס הסיסמה. כדאי לבדוק גם בספאם.'); authBox('in'); return; }
    const cr = ui.authMode === 'up' ? await F.createUserWithEmailAndPassword(cloud.fb.auth, e, pw) : await F.signInWithEmailAndPassword(cloud.fb.auth, e, pw);
    if (cr && cr.user) cloud.user = cr.user;
    closeModal(); toast(ui.authMode === 'up' ? 'החשבון נוצר' : 'התחברת'); render();
  } catch (x) { msg.textContent = aerr(x); go.disabled = false; }
}
const cloudCard = () => !cloud.on ? '' : cloud.user ? `<div class="card"><h2>החשבון שלי</h2><p dir="ltr" style="text-align:end">${h(cloud.user.email || '')}</p>
    <p class="mute">${cloud.err ? 'אין חיבור כרגע. הנתונים שמורים בטלפון ויעלו לחשבון כשיחזור האינטרנט.' : cloud.last ? 'נשמר בחשבון ' + hm(cloud.last) : 'מחובר'}</p>
    <div class="row"><button class="sec" data-a="syncNow">לשמור עכשיו</button><button class="ghost" data-a="logout">התנתקות</button></div></div>`
  : `<div class="card"><h2>חשבון</h2><p class="mute">בלי חשבון, הנתונים שמורים רק בטלפון הזה. עם חשבון הם נשמרים גם אם מוחקים את האפליקציה.</p>
    <div class="row"><button data-a="authOpen" data-k="up">הרשמה</button><button class="sec" data-a="authOpen" data-k="in">התחברות</button></div></div>`;
const cloudBanner = () => cloud.on && cloud.ready && !cloud.user && !ui.noBanner ? `<div class="card" style="border:2px dashed var(--pri2)"><b>לשמור את הנתונים בחשבון?</b><p class="mute" style="margin:4px 0 8px">ככה שום דבר לא יימחק אם תמחקי את האפליקציה או תחליפי טלפון.</p><div class="row"><button class="sm" data-a="authOpen" data-k="up">הרשמה</button><button class="sm sec" data-a="authOpen" data-k="in">התחברות</button><button class="sm ghost" data-a="hideBanner">אחר כך</button></div></div>` : '';
addEventListener('online', () => { cloud.err = ''; if (!cloud.fb) cloudInit(); else syncNow(); });

/* ---------- הפעלה ---------- */
S = load();
if (S && S.foods && !(S.foodsV >= 3)) { for (const f of NEW_FOODS) if ((!(S.foodsV >= 2) || V3_FOODS.includes(f.id)) && !S.foods.some(x => x.id === f.id)) S.foods.push({...f}); S.foodsV = 3; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
if (S && S.profile && !S.recCats) { S.recCats = REC_CATS.map(n => ({id: uid(), name: n})); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
if (S) { checkResets(); waterTick(true); }
try { ui.noBanner = localStorage.getItem('fitapp_nobanner') === '1'; } catch (e) {}
cloud.on = !!(window.FB_CONFIG && window.FB_CONFIG.apiKey);
render();
hideSplash();
cloudInit().then(fetchHealth);
setInterval(() => { if (!S || !S.profile) return; const ch = checkResets(); waterTick(false); if ((ch || ui.tab === 'home') && !$('#modal').innerHTML && !document.activeElement.matches('input,textarea,select')) render(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { setTimeout(fetchHealth, 600); setTimeout(fetchHealth, 4000); } if (!document.hidden && cloud.user) syncNow(); if (!document.hidden && S && S.profile) { checkResets(); waterTick(true); if (!document.activeElement.matches('input,textarea,select')) render(); } });
}
