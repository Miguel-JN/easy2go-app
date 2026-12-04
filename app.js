/* Easy2Go · Centro de Operaciones
   App 100% cliente. Datos en localStorage del navegador + respaldo JSON exportable. */
(() => {
'use strict';

/* ================= utilidades ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const num = v => { const n = parseFloat(String(v ?? '').replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const numRaw = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
const NF = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const money = n => (n < 0 ? '-$' : '$') + NF.format(Math.abs(Math.round(n || 0)));
const compact = n => { const a = Math.abs(n || 0), s = n < 0 ? '-' : '';
  if (a >= 1e9) return s + '$' + (a / 1e9).toFixed(2).replace('.', ',') + ' MM';
  if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(1).replace('.', ',') + ' M';
  if (a >= 1e3) return s + '$' + Math.round(a / 1e3) + ' mil';
  return s + '$' + Math.round(a); };
const pct = (n, d = 0) => (isFinite(n) ? n : 0).toFixed(d).replace('.', ',') + '%';
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const D = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const TODAY = () => iso(new Date());
const addDays = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const addMonths = (s, n) => { const d = D(s); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return iso(d); };
const diffDays = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const MES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const MESL = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const fdate = s => { const d = D(s); return d ? d.getDate() + ' ' + MES[d.getMonth()] + ' ' + d.getFullYear() : '—'; };
const fdateS = s => { const d = D(s); return d ? d.getDate() + ' ' + MES[d.getMonth()] : '—'; };
const mkey = s => s ? s.slice(0, 7) : '';
const mlabel = k => { const [y, m] = k.split('-').map(Number); return MES[m - 1] + ' ' + String(y).slice(2); };
const sum = (a, f = x => x) => a.reduce((t, x) => t + (f(x) || 0), 0);
const groupBy = (a, f) => a.reduce((m, x) => { const k = f(x); (m[k] = m[k] || []).push(x); return m; }, {});
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const avStyle = s => { const h = hue(s); return `--a1:hsl(${h} 70% 50%);--a2:hsl(${(h + 40) % 360} 80% 62%)`; };

/* ================= catálogos ================= */
const CATS = [
  { id: 'idiomas', name: 'Curso de idiomas', color: '#4FC3F7', weeks: 24 },
  { id: 'pregrado', name: 'Pregrado / Licenciatura', color: '#FF7A1A', weeks: 208 },
  { id: 'posgrado', name: 'Posgrado / Maestría', color: '#9C8CFF', weeks: 52 },
  { id: 'college', name: 'College / Técnico', color: '#2BD49A', weeks: 104 },
  { id: 'workstudy', name: 'Work & Study', color: '#FFC24B', weeks: 52 },
  { id: 'vacacional', name: 'Vacacional / Campamento', color: '#FF5C7A', weeks: 4 },
  { id: 'otro', name: 'Otro servicio (visa, seguro…)', color: '#7183AD', weeks: 0 }
];
const CAT = id => CATS.find(c => c.id === id) || CATS[CATS.length - 1];
const COUNTRIES = {
  'Canadá':['YYZ','Toronto',43.65,-79.38],'Estados Unidos':['JFK','Nueva York',40.71,-74],'Reino Unido':['LHR','Londres',51.5,-.12],
  'Irlanda':['DUB','Dublín',53.35,-6.26],'Australia':['SYD','Sídney',-33.87,151.2],'Nueva Zelanda':['AKL','Auckland',-36.85,174.76],
  'Malta':['MLA','La Valeta',35.9,14.51],'España':['MAD','Madrid',40.42,-3.7],'Francia':['CDG','París',48.86,2.35],
  'Alemania':['BER','Berlín',52.52,13.4],'Italia':['FCO','Roma',41.9,12.5],'Portugal':['LIS','Lisboa',38.72,-9.14],
  'Países Bajos':['AMS','Ámsterdam',52.37,4.9],'Suiza':['ZRH','Zúrich',47.37,8.54],'Emiratos Árabes':['DXB','Dubái',25.2,55.27],
  'Sudáfrica':['CPT','Ciudad del Cabo',-33.92,18.42],'Japón':['HND','Tokio',35.68,139.7],'Corea del Sur':['ICN','Seúl',37.56,126.98],
  'China':['PEK','Pekín',39.9,116.4],'México':['MEX','Ciudad de México',19.43,-99.13],'Chile':['SCL','Santiago',-33.45,-70.66],
  'Argentina':['EZE','Buenos Aires',-34.6,-58.38],'Brasil':['GRU','São Paulo',-23.55,-46.63],'Otro':['INT','Internacional',20,0]
};
const BOG = [4.71, -74.07];
const CURR = ['COP','USD','CAD','AUD','EUR','GBP','NZD'];
const STAGES = ['Asesoría','Inscrito','Admisión','Visa en trámite','Visa aprobada'];
const STATUS_C = {'Asesoría':'113,131,173','Inscrito':'79,195,247','Admisión':'156,140,255','Visa en trámite':'255,194,75','Visa aprobada':'43,212,154','En el exterior':'255,122,26','Finalizado':'169,182,214','Cancelado':'255,92,122'};
const SOURCES = ['Instagram','Referido','WhatsApp','Feria / Evento','Página web','Meta Ads','TikTok','Cliente recurrente','Otro'];
const METHODS = ['Transferencia','Efectivo','Tarjeta','Crédito educativo','Consignación','Otro'];
const EXP_CATS = ['Marketing y pauta','Nómina y honorarios','Arriendo y oficina','Software y herramientas','Ferias y eventos','Viajes y representación','Impuestos y bancos','Otros'];
const EXP_COL = ['#FF7A1A','#4FC3F7','#9C8CFF','#2BD49A','#FFC24B','#FF5C7A','#7183AD','#A9B6D6'];

/* ================= almacenamiento ================= */
const KEY = 'easy2go:ops:v1';
let S = null;
const blank = () => ({ v: 1, demo: false, created: TODAY(), settings: { company: 'Easy2Go S.A.S.', rates: { COP: 1, USD: 4000, CAD: 2900, AUD: 2600, EUR: 4500, GBP: 5300, NZD: 2350 }, ratesDate: TODAY() }, institutions: [], products: [], advisors: [], sales: [], expenses: [] });
function load() { try { const r = localStorage.getItem(KEY); if (r) { S = JSON.parse(r); return true; } } catch (e) {} return false; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('No se pudo guardar en este navegador', 'bad'); } }
const byId = (arr, id) => arr.find(x => x.id === id);

/* ================= cálculos de negocio ================= */
function rate(cur) { return cur === 'COP' ? 1 : (numRaw(S.settings.rates[cur]) || 1); }
function calc(s) {
  const trm = s.currency === 'COP' ? 1 : (numRaw(s.trm) || rate(s.currency));
  const total = numRaw(s.price) * trm;
  const profit = total * numRaw(s.margin) / 100;           // ganancia de Easy2Go (comisión de la institución o margen)
  const cost = total - profit;                              // lo que se le gira a la institución
  const base = s.advBasis === 'venta' ? total : profit;
  const commission = s.advisorId ? base * numRaw(s.advPct) / 100 : 0;
  const net = profit - commission;
  const paid = sum(s.payments || [], p => numRaw(p.amount));
  const instPaid = sum(s.instPayments || [], p => numRaw(p.amount));
  const comPaid = sum(s.comPayments || [], p => numRaw(p.amount));
  const balance = Math.max(0, total - paid);
  const paidPct = total ? Math.min(100, paid / total * 100) : 0;
  const comEarned = commission * paidPct / 100;           // comisión causada en proporción a lo cobrado
  const weeks = numRaw(s.weeks);
  const end = s.startDate && weeks ? addDays(s.startDate, Math.round(weeks * 7)) : (s.startDate || null);
  const t = TODAY();
  let status = s.stage || 'Asesoría';
  if (s.cancelled) status = 'Cancelado';
  else if (s.startDate && t >= s.startDate && (!end || t < end)) status = 'En el exterior';
  else if (end && t >= end) status = 'Finalizado';
  const last = (s.payments || []).map(p => p.date).sort().pop();
  const daysToPay = balance <= 1 && last ? Math.max(0, diffDays(s.saleDate, last)) : null;
  const lead = s.startDate ? diffDays(s.saleDate, s.startDate) : null;
  return { trm, total, profit, cost, commission, net, paid, balance, paidPct, instPaid, instDue: Math.max(0, cost - instPaid), comPaid, comEarned, comDue: Math.max(0, comEarned - comPaid), comPending: Math.max(0, commission - comPaid), end, status, daysToPay, lead, weeks };
}
function plan(s, c) {
  c = c || calc(s);
  const n = Math.max(1, parseInt(s.planN) || 1), first = s.planFirst || s.saleDate;
  const per = Math.round(c.total / n); let acc = 0, rem = c.paid; const t = TODAY(); const rows = [];
  for (let i = 0; i < n; i++) {
    const amount = i === n - 1 ? c.total - acc : per; acc += amount;
    const date = addMonths(first, i); const cov = Math.min(rem, amount); rem -= cov; const due = amount - cov;
    const days = diffDays(t, date);
    const st = due <= 1 ? 'Pagada' : date < t ? 'Vencida' : days <= 15 ? 'Próxima' : 'Programada';
    rows.push({ i: i + 1, n, date, amount, paid: cov, due, st, days });
  }
  return rows;
}
function enrich() { return S.sales.map(s => { const c = calc(s); const p = byId(S.products, s.productId) || {}; return { s, c, p, cat: CAT(p.category), inst: byId(S.institutions, p.institutionId) || {}, adv: byId(S.advisors, s.advisorId) || null }; }); }
function range() {
  const per = $('#period')?.value || '12m'; const t = new Date(); let from;
  if (per === 'month') from = new Date(t.getFullYear(), t.getMonth(), 1);
  else if (per === '3m') from = new Date(t.getFullYear(), t.getMonth() - 2, 1);
  else if (per === 'year') from = new Date(t.getFullYear(), 0, 1);
  else if (per === '12m') from = new Date(t.getFullYear(), t.getMonth() - 11, 1);
  else from = new Date(2000, 0, 1);
  return { from: iso(from), to: '2999-12-31', per };
}
const inR = (d, r) => d && d >= r.from && d <= r.to;
function monthKeys(r, E) {
  let start = r.from;
  if (r.per === 'all') { const ds = [...E.map(e => e.s.saleDate), ...S.expenses.map(e => e.date)].filter(Boolean).sort(); start = ds[0] || TODAY(); }
  const keys = []; let d = D(start); d.setDate(1); const end = new Date(); end.setDate(1);
  while (d <= end && keys.length < 60) { keys.push(iso(d).slice(0, 7)); d.setMonth(d.getMonth() + 1); }
  return keys;
}
function allMoves(E) {
  const mv = [];
  E.forEach(({ s, p, inst, adv }) => {
    (s.payments || []).forEach(x => mv.push({ ...x, kind: 'in', label: 'Abono de ' + s.student, sale: s, who: p.name }));
    (s.instPayments || []).forEach(x => mv.push({ ...x, kind: 'inst', label: 'Pago a ' + (inst.name || 'institución'), sale: s, who: s.student }));
    (s.comPayments || []).forEach(x => mv.push({ ...x, kind: 'com', label: 'Comisión ' + (adv?.name || 'asesor'), sale: s, who: s.student }));
  });
  S.expenses.forEach(x => mv.push({ ...x, kind: 'exp', label: x.desc || x.category, who: x.category }));
  return mv.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

/* ================= iconos ================= */
const I = {
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  users:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
  wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
  plane:'<path d="M2 16l20-8-6 13-3-6-6-2z" transform="rotate(0)"/>',
  box:'<path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  receipt:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 15l4-5 4 3 5-7"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', down:'<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>', up:'<path d="M12 20V8M6 14l6-6 6 6M4 4h16"/>',
  coin:'<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>',
  trend:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', alert:'<path d="M12 3l10 18H2zM12 10v4M12 17v.5"/>', cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', bank:'<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3 3-3 15 0 18M12 3c3 3 3 15 0 18"/>', check:'<path d="M5 12l5 5 9-10"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'
};
const ic = (n, sw = 2) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${I[n] || ''}</svg>`;
const PLANE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';

/* ================= colores del tema ================= */
let CC = null;
function C() { if (CC) return CC; const cs = getComputedStyle(document.documentElement); const g = n => cs.getPropertyValue(n).trim();
  CC = { or: g('--or'), or2: g('--or2'), sky: g('--sky'), blue: g('--blue'), ok: g('--ok'), warn: g('--warn'), bad: g('--bad'), vio: g('--vio'), ink: g('--ink'), ink2: g('--ink2'), ink3: g('--ink3'), bg: g('--bg'), t: g('--t'), atmo: g('--atmo') }; return CC; }
const timers = [];
/* ================= UI comunes ================= */
const pill = st => `<span class="pill" style="--pc:${STATUS_C[st] || '113,131,173'}">${esc(st)}</span>`;
const stPill = st => { const m = { 'Pagada':'43,212,154','Vencida':'255,92,122','Próxima':'255,194,75','Programada':'79,195,247' }; return `<span class="pill" style="--pc:${m[st]}">${st}</span>`; };
const av = (name, sz) => `<div class="av" style="${avStyle(name)}${sz ? ';width:' + sz + 'px;height:' + sz + 'px' : ''}">${esc(initials(name))}</div>`;
function toast(msg, kind) {
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<i style="${kind === 'bad' ? 'background:var(--bad);color:#fff' : ''}">${kind === 'bad' ? '!' : '✓'}</i><span></span>`; t.querySelector('span').textContent = msg;
  $('#toasts').append(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 2600);
}
const tip = $('#tip');
document.addEventListener('mousemove', e => {
  const el = e.target.closest?.('[data-tip]');
  if (el) { tip.innerHTML = el.dataset.tip; tip.classList.add('on'); placeTip(e); }
  else if (!(e.target.id === 'hov')) tip.classList.remove('on');
});
function placeTip(e) { const w = tip.offsetWidth, h = tip.offsetHeight; let x = e.clientX + 14, y = e.clientY - h - 10; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y < 8) y = e.clientY + 16; tip.style.left = x + 'px'; tip.style.top = y + 'px'; }

function countUp(root) {
  $$('[data-count]', root).forEach(el => {
    const to = parseFloat(el.dataset.count) || 0, f = el.dataset.fmt || 'money', t0 = performance.now(), dur = 1100;
    const F = v => f === 'int' ? NF.format(Math.round(v)) : f === 'pct' ? pct(v, 1) : f === 'compact' ? compact(v) : money(v);
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = F(to * e); if (k < 1) requestAnimationFrame(step); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) el.textContent = F(to); else requestAnimationFrame(step);
  });
}
function reveal(root) { $$('.reveal', root).forEach((el, i) => { el.style.setProperty('--d', Math.min(i * 60, 700) + 'ms'); el.addEventListener('animationend', ev => { if (ev.target === el) el.classList.remove('reveal', 'in'); }); requestAnimationFrame(() => el.classList.add('in')); }); }
function fillBars(root) { requestAnimationFrame(() => setTimeout(() => $$('[data-w]', root).forEach(el => el.style.width = el.dataset.w + '%'), 60)); }

/* ================= gráficas SVG ================= */
const observers = [];
function cleanupObservers() { while (observers.length) observers.pop().disconnect(); }
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
function smooth(pts) { if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : ''; let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2; const t = .18; const lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1]); const cl = v => Math.max(lo, Math.min(hi, v));
    d += ` C${p1[0] + (p2[0] - p0[0]) * t},${cl(p1[1] + (p2[1] - p0[1]) * t)} ${p2[0] - (p3[0] - p1[0]) * t},${cl(p2[1] - (p3[1] - p1[1]) * t)} ${p2[0]},${p2[1]}`; } return d; }
function lineChart(host, { labels, series, type = 'line' }) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); host.append(svg); let first = true;
  const draw = () => {
    const W = host.clientWidth, H = host.clientHeight; if (!W) return; const narrow = W < 520;
    const L = narrow ? 44 : 62, R = 10, T = 12, B = 28, iw = W - L - R, ih = H - T - B;
    const max = niceMax(Math.max(1, ...series.flatMap(s => s.values))); const n = labels.length;
    const x = i => L + (n === 1 ? iw / 2 : iw * i / (n - 1)); const y = v => T + ih - ih * v / max;
    let g = `<defs>${series.map((s, k) => `<linearGradient id="lg${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".35"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`).join('')}</defs>`;
    for (let i = 0; i <= 4; i++) { const v = max * i / 4, yy = y(v); g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="rgba(${C().t},.1)"/><text x="${L - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="${C().ink3}">${compact(v).replace('$', '')}</text>`; }
    const step = Math.ceil(n / (narrow ? 5 : 12));
    labels.forEach((l, i) => { if (i % step === 0 || i === n - 1) g += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="${C().ink3}">${esc(narrow ? l.split(' ')[0] : l)}</text>`; });
    if (type === 'bar') {
      const bw = Math.max(4, iw / n / (series.length + .8)); series.forEach((s, k) => s.values.forEach((v, i) => { const bx = L + iw * (i + .5) / n - bw * series.length / 2 + k * bw, by = y(v);
        g += `<rect class="gbar" x="${bx}" y="${by}" width="${bw - 2}" height="${Math.max(0, T + ih - by)}" rx="4" fill="${s.color}" style="transform-box:fill-box;transform-origin:bottom;${first ? `animation:grow2 .8s cubic-bezier(.2,.8,.2,1) ${i * 30}ms both` : ''}"/>`; }));
    } else {
      series.forEach((s, k) => { const pts = s.values.map((v, i) => [x(i), y(v)]); const d = smooth(pts);
        if (!s.noArea) g += `<path d="${d} L${x(n - 1)},${T + ih} L${x(0)},${T + ih}Z" fill="url(#lg${k})" style="${first ? 'animation:fadeA 1.2s ease both' : ''}"/>`;
        g += `<path class="ln" d="${d}" fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="5 5"' : ''}/>`; });
    }
    g += `<line id="hx" y1="${T}" y2="${T + ih}" stroke="rgba(${C().t},.35)" opacity="0"/><g id="hd"></g><rect x="${L}" y="${T}" width="${iw}" height="${ih}" fill="transparent" id="hov"/>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g;
    if (first && type !== 'bar') $$('path.ln', svg).forEach(p => { if (p.getAttribute('stroke-dasharray')) return; const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)'; p.style.strokeDashoffset = 0; });
    first = false;
    const hov = $('#hov', svg), hx = $('#hx', svg), hd = $('#hd', svg);
    hov.onmousemove = e => { const r = svg.getBoundingClientRect(); const mx = e.clientX - r.left; const i = Math.max(0, Math.min(n - 1, Math.round((mx - L) / iw * (n - 1))));
      const xx = type === 'bar' ? L + iw * (i + .5) / n : x(i); hx.setAttribute('x1', xx); hx.setAttribute('x2', xx); hx.setAttribute('opacity', 1);
      hd.innerHTML = type === 'bar' ? '' : series.map(s => `<circle cx="${xx}" cy="${y(s.values[i])}" r="5" fill="${s.color}" stroke="${C().bg}" stroke-width="2"/>`).join('');
      tip.innerHTML = `<b>${esc(labels[i])}</b><br>` + series.map(s => `<span style="color:${s.color}">●</span> ${esc(s.name)}: <b>${money(s.values[i])}</b>`).join('<br>'); tip.classList.add('on'); placeTip(e); };
    hov.onmouseleave = () => { hx.setAttribute('opacity', 0); hd.innerHTML = ''; tip.classList.remove('on'); };
  };
  const ro = new ResizeObserver(draw); ro.observe(host); observers.push(ro);
}
function donut(items, { size = 180, label = 'Total', fmtFn = compact } = {}) {
  const tot = sum(items, i => i.value) || 1, r = 70, CIR = 2 * Math.PI * r; let off = 0;
  const segs = items.map((it, k) => { const len = CIR * it.value / tot; const s = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${it.color}" stroke-width="20" stroke-dasharray="0 ${CIR}" data-len="${Math.max(0, len - 2)}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)" style="transition:stroke-dasharray 1.1s cubic-bezier(.2,.8,.2,1) ${k * 90}ms;cursor:pointer" data-tip="<b>${esc(it.name)}</b><br>${esc(fmtFn(it.value))} · ${pct(it.value / tot * 100, 1)}"/>`; off += len; return s; }).join('');
  return `<svg viewBox="0 0 180 180" class="donut"><circle cx="90" cy="90" r="${r}" fill="none" stroke="rgba(${C().t},.08)" stroke-width="20"/>${segs}<text x="90" y="86" text-anchor="middle" font-size="12" fill="${C().ink2}">${esc(label)}</text><text x="90" y="108" text-anchor="middle" font-size="19" font-weight="700" fill="${C().ink}" font-family="Sora, Inter, sans-serif">${esc(fmtFn(sum(items, i => i.value)))}</text></svg>`;
}
function animDonuts(root) { requestAnimationFrame(() => setTimeout(() => $$('.donut circle[data-len]', root).forEach(c => c.setAttribute('stroke-dasharray', c.dataset.len + ' 1000')), 80)); }
const hbars = (rows, fmtFn = compact, c1, c2) => { const mx = Math.max(1, ...rows.map(r => r.value)); return rows.map(r => `<div class="hbar"><span class="nm" title="${esc(r.name)}">${esc(r.name)}</span><div class="tr"><div class="fl" data-w="${(r.value / mx * 100).toFixed(1)}" style="${r.c1 || c1 ? `--c1:${r.c1 || c1};--c2:${r.c2 || c2 || r.c1 || c1}` : ''}"></div></div><span class="v">${esc(fmtFn(r.value))}</span></div>`).join('') || '<div class="muted small">Sin datos aún.</div>'; };
const spark = (vals, color) => { if (vals.length < 2) return ''; const mx = Math.max(1, ...vals), w = 200, h = 48; const pts = vals.map((v, i) => [i / (vals.length - 1) * w, h - 4 - (v / mx) * (h - 10)]); const d = smooth(pts);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="sp${color.slice(1)}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${w},${h} L0,${h}Z" fill="url(#sp${color.slice(1)})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2"/></svg>`; };
const ring = (p, sz = 62, col = 'var(--ok)') => { const r = 26, CIR = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 62 62" style="width:${sz}px;height:${sz}px"><circle cx="31" cy="31" r="${r}" fill="none" stroke="rgba(${C().t},.12)" stroke-width="6"/><circle cx="31" cy="31" r="${r}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${CIR * p / 100} ${CIR}" transform="rotate(-90 31 31)"/><text x="31" y="36" text-anchor="middle">${Math.round(p)}%</text></svg>`; };
const st = document.createElement('style'); st.textContent = '@keyframes grow2{from{transform:scaleY(0)}}@keyframes fadeA{from{opacity:0}}'; document.head.append(st);

/* ================= globo 3D ================= */
let globeRAF = 0;
function globe(canvas, dests) {
  cancelAnimationFrame(globeRAF);
  const ctx = canvas.getContext('2d'); const N = 1500, pts = [];
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963; pts.push([Math.asin(y) * 180 / Math.PI, (Math.atan2(Math.sin(th) * rr, Math.cos(th) * rr)) * 180 / Math.PI]); }
  const rad = Math.PI / 180; let lon0 = -45, phi0 = 12, drag = null, t0 = performance.now();
  const toV = (lat, lon) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)];
  const toLL = v => [Math.asin(Math.max(-1, Math.min(1, v[2]))) / rad, Math.atan2(v[1], v[0]) / rad];
  const arcs = dests.map((d, k) => { const a = toV(...BOG), b = toV(d.lat, d.lon); const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])); const om = Math.acos(dot); const seg = [];
    for (let i = 0; i <= 48; i++) { const t = i / 48; const s1 = Math.sin((1 - t) * om) / Math.sin(om || 1), s2 = Math.sin(t * om) / Math.sin(om || 1); const v = om < 1e-6 ? a : [a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2]; seg.push([...toLL(v), Math.sin(Math.PI * t) * (0.08 + om * 0.12)]); }
    return { seg, d, off: k * 0.37 }; });
  function proj(lat, lon, R, cx, cy, h = 0) { const l = (lon - lon0) * rad, p = lat * rad, p0 = phi0 * rad; const k = 1 + h;
    const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
    const x = R * k * Math.cos(p) * Math.sin(l), y = R * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l));
    return [cx + x, cy - y, cosc > 0 || (cosc > -.3 && (x * x + y * y) > R * R * 1.02)]; }
  canvas.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, l: lon0, p: phi0 }; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (!drag) return; lon0 = drag.l - (e.clientX - drag.x) * .35; phi0 = Math.max(-60, Math.min(60, drag.p + (e.clientY - drag.y) * .25)); };
  canvas.onpointerup = () => drag = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = now => {
    if (!canvas.isConnected) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== W * dpr) { canvas.width = W * dpr; canvas.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const R = Math.min(W, H) * .4, cx = W * .52, cy = H * .5, t = (now - t0) / 1000;
    if (!drag && !reduce) lon0 += .06;
    const g = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R * 1.05);
    g.addColorStop(0, '#1F3F8F'); g.addColorStop(.7, '#0E2156'); g.addColorStop(1, '#081536');
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    const halo = ctx.createRadialGradient(cx, cy, R * .95, cx, cy, R * 1.25); halo.addColorStop(0, 'rgba(79,195,247,.25)'); halo.addColorStop(1, 'rgba(79,195,247,0)');
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.fillStyle = halo; ctx.fill();
    for (const [la, lo] of pts) { const l = (lo - lon0) * rad, p = la * rad, p0 = phi0 * rad; const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l); if (cosc <= 0) continue;
      const [x, y] = proj(la, lo, R, cx, cy); ctx.fillStyle = `rgba(148,190,255,${.15 + cosc * .5})`; ctx.fillRect(x - .9, y - .9, 1.8, 1.8); }
    arcs.forEach(a => { ctx.beginPath(); let started = false;
      a.seg.forEach(([la, lo, h]) => { const [x, y, vis] = proj(la, lo, R, cx, cy, h); if (vis) { started ? ctx.lineTo(x, y) : ctx.moveTo(x, y); started = true; } else started = false; });
      ctx.strokeStyle = 'rgba(255,162,90,.55)'; ctx.lineWidth = 1.4; ctx.stroke();
      const prog = ((t * .25 + a.off) % 1); const idx = Math.floor(prog * 48);
      for (let k = 0; k < 8; k++) { const j = idx - k; if (j < 0) break; const [la, lo, h] = a.seg[j]; const [x, y, vis] = proj(la, lo, R, cx, cy, h); if (!vis) continue; ctx.beginPath(); ctx.arc(x, y, 2.8 - k * .3, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,${180 - k * 8},${110 - k * 8},${1 - k / 8})`; ctx.fill(); }
      const [ex, ey, ev] = proj(a.d.lat, a.d.lon, R, cx, cy); if (ev) { const pulse = (t * 1.2 + a.off) % 1; ctx.beginPath(); ctx.arc(ex, ey, 3 + pulse * 12, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,122,26,${1 - pulse})`; ctx.lineWidth = 1.5; ctx.stroke(); ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, Math.PI * 2); ctx.fillStyle = '#FF7A1A'; ctx.fill();
        if (R > 110) { ctx.font = '600 11px Inter'; ctx.fillStyle = 'rgba(234,240,255,.9)'; ctx.fillText(a.d.code + ' · ' + a.d.n, ex + 7, ey - 6); } } });
    const [bx, by, bv] = proj(...BOG, R, cx, cy); if (bv) { ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fillStyle = '#4FC3F7'; ctx.shadowColor = '#4FC3F7'; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0; ctx.font = '700 11px Inter'; ctx.fillStyle = '#fff'; ctx.fillText('BOG', bx + 8, by + 4); }
    globeRAF = requestAnimationFrame(frame);
  };
  globeRAF = requestAnimationFrame(frame);
}

/* ================= navegación ================= */
const VIEWS = [
  { id: 'panel', name: 'Panel', icon: 'home', sub: 'Resumen en vivo del negocio' },
  { id: 'clientes', name: 'Estudiantes', icon: 'users', sub: 'Cada venta es un pasabordo' },
  { id: 'pagos', name: 'Pagos y cartera', icon: 'wallet', sub: 'Lo que entra, lo que falta y lo que se debe' },
  { id: 'viajes', name: 'Viajes y temporadas', icon: 'plane', sub: 'Quién se va, cuándo y por cuánto tiempo' },
  { sep: 'Catálogo' },
  { id: 'productos', name: 'Productos', icon: 'box', sub: 'Programas, instituciones y márgenes' },
  { id: 'asesores', name: 'Asesores', icon: 'star', sub: 'Ventas y comisiones del equipo' },
  { id: 'gastos', name: 'Gastos', icon: 'receipt', sub: 'Costos operativos de la agencia' },
  { sep: 'Análisis' },
  { id: 'informes', name: 'Informes', icon: 'chart', sub: 'Rentabilidad, tiempos y hallazgos' },
  { id: 'ajustes', name: 'Ajustes y respaldo', icon: 'gear', sub: 'TRM, copia de seguridad y datos' }
];
let current = 'panel'; const ui = { cFilter: 'Todos', cView: 'cards', cQ: '', cCat: '', cAdv: '', pTab: 'cuotas', prTab: 'productos' };
function renderNav() {
  const E = enrich(); const overdue = E.filter(e => e.c.status !== 'Cancelado').reduce((n, e) => n + plan(e.s, e.c).filter(r => r.st === 'Vencida').length, 0);
  $('#nav').innerHTML = VIEWS.map(v => v.sep ? `<div class="nav-sep">${v.sep}</div>` : `<button data-go="${v.id}" class="${v.id === current ? 'on' : ''}">${ic(v.icon)}<span>${v.name}</span>${v.id === 'pagos' && overdue ? `<span class="badge">${overdue}</span>` : ''}</button>`).join('');
  $('#sideFoot').innerHTML = S.demo ? `<b>Datos de ejemplo activos</b>Explora todo y luego bórralos en Ajustes para cargar los reales.` : `<b>${esc(S.settings.company)}</b>${S.sales.length} ventas · ${S.products.length} productos · ${S.advisors.length} asesores`;
}
function go(id) { current = VIEWS.some(v => v.id === id) ? id : 'panel'; if (location.hash.slice(1) !== current) history.replaceState(null, '', '#' + current); render(); toggleMenu(false); }
function render() {
  cleanupObservers(); cancelAnimationFrame(globeRAF); destroyGlobe(); while (timers.length) clearInterval(timers.pop()); CC = null;
  const v = VIEWS.find(x => x.id === current); $('#viewTitle').textContent = v.name; $('#viewSub').textContent = v.sub;
  renderNav(); syncBnav(); const el = $('#view'); el.classList.remove('view-enter'); void el.offsetWidth; el.classList.add('view-enter');
  el.innerHTML = (R[current] || R.panel)(); (AFTER[current] || (() => {}))(el); reveal(el); countUp(el); fillBars(el); animDonuts(el); window.scrollTo({ top: 0 });
}
const sampleNote = () => S.demo ? `<span class="sample-note">${ic('alert')}Datos de ejemplo: bórralos en Ajustes cuando cargues los reales</span>` : '';
const emptyBlock = (title, text, act, label) => `<div class="panel empty reveal">${ic('globe', 1.4)}<h4>${title}</h4><p>${text}</p>${act ? `<button class="btn pri" data-act="${act}">${ic('plus')}${label}</button>` : ''}</div>`;

/* ================= VISTAS ================= */
const R = {}, AFTER = {};

/* ---- PANEL ---- */
function prevRange(r) { if (r.per === 'all') return null; const t = TODAY(); const days = diffDays(r.from, t); return { from: addDays(r.from, -days - 1), to: addDays(r.from, -1) }; }
const inR2 = (d, r) => d && r && d >= r.from && d <= r.to;
function delta(cur, prev) { if (prev == null || !prev) return ''; const p = (cur - prev) / Math.abs(prev) * 100; if (!isFinite(p)) return ''; return `<span class="delta ${p >= 0 ? 'u' : 'd'}">${p >= 0 ? '▲' : '▼'} ${pct(Math.abs(p))}</span><span>vs periodo anterior</span>`; }
R.panel = () => {
  const E = enrich(), r = range(), pr = prevRange(r), t = TODAY(); const live = E.filter(e => e.c.status !== 'Cancelado');
  const sold = live.filter(e => inR(e.s.saleDate, r)), soldP = pr ? live.filter(e => inR2(e.s.saleDate, pr)) : [];
  const MV = allMoves(E), mv = MV.filter(m => inR(m.date, r)), mvP = pr ? MV.filter(m => inR2(m.date, pr)) : [];
  const ventas = sum(sold, e => e.c.total), utilidad = sum(sold, e => e.c.net), cobrado = sum(mv.filter(m => m.kind === 'in'), m => numRaw(m.amount)), gastos = sum(mv.filter(m => m.kind === 'exp'), m => numRaw(m.amount));
  const ventasP = sum(soldP, e => e.c.total), cobradoP = sum(mvP.filter(m => m.kind === 'in'), m => numRaw(m.amount)), netaP = sum(soldP, e => e.c.net) - sum(mvP.filter(m => m.kind === 'exp'), m => numRaw(m.amount));
  const porCobrar = sum(live, e => e.c.balance); const vencido = sum(live, e => sum(plan(e.s, e.c).filter(x => x.st === 'Vencida'), x => x.due));
  const abroad = live.filter(e => e.c.status === 'En el exterior'); const soon = live.filter(e => e.s.startDate && e.s.startDate > t && diffDays(t, e.s.startDate) <= 90);
  const keys = monthKeys(r, E); const cc = C();
  const byM = k => sum(sold.filter(e => mkey(e.s.saleDate) === k), e => e.c.total), cobM = k => sum(mv.filter(m => m.kind === 'in' && mkey(m.date) === k), m => numRaw(m.amount)), gasM = k => sum(mv.filter(m => m.kind === 'exp' && mkey(m.date) === k), m => numRaw(m.amount)), netM = k => sum(sold.filter(e => mkey(e.s.saleDate) === k), e => e.c.net);
  const byCat = CATS.map(c => ({ name: c.name, color: c.color, value: sum(sold.filter(e => e.cat.id === c.id), e => e.c.total) })).filter(x => x.value > 0);
  const dues = live.flatMap(e => plan(e.s, e.c).filter(x => x.st === 'Vencida' || x.st === 'Próxima').map(x => ({ ...x, e }))).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
  const topProd = Object.values(groupBy(sold, e => e.p.name || 'Sin producto')).map(g => ({ name: g[0].p.name || 'Sin producto', value: sum(g, e => e.c.net), c1: g[0].cat.color })).sort((a, b) => b.value - a.value).slice(0, 6);
  const byCountry = Object.values(groupBy(live.filter(e => inR(e.s.saleDate, r)), e => e.p.country || 'Otro')).map(g => ({ name: (COUNTRIES[g[0].p.country] || COUNTRIES.Otro)[0] + ' · ' + (g[0].p.country || 'Otro') + ' (' + g.length + ')', value: sum(g, e => e.c.total) })).sort((a, b) => b.value - a.value).slice(0, 6);
  const next = live.filter(e => e.s.startDate && e.s.startDate >= t).sort((a, b) => a.s.startDate.localeCompare(b.s.startDate));
  const cobMes = sum(MV.filter(m => m.kind === 'in' && mkey(m.date) === mkey(t)), m => numRaw(m.amount));
  if (!S.sales.length && !S.products.length) return `<div class="grid">${heroHTML(0, 0, 0, 0, null, 0, 0)}<div class="c12">${emptyBlock('Empecemos a cargar la operación', 'Primero crea tus productos (programas e instituciones) y tus asesores; luego registra cada estudiante que te ha comprado.', 'new-product', 'Crear primer producto')}</div></div>`;
  // embudo acumulado
  const order = ['Asesoría', 'Inscrito', 'Admisión', 'Visa en trámite', 'Visa aprobada', 'En el exterior', 'Finalizado'];
  const lvl = st => order.indexOf(st); const stagesF = [['Asesoría', 0], ['Inscrito', 1], ['Admisión', 2], ['Visa', 3], ['En el exterior', 5], ['Finalizado', 6]];
  const fun = stagesF.map(([n, i]) => ({ n, v: live.filter(e => lvl(e.c.status) >= i).length })); const fmx = Math.max(1, fun[0].v);
  const fc = [[cc.sky, cc.blue], [cc.blue, cc.vio], [cc.vio, cc.or], [cc.or, cc.or2], [cc.or2, cc.warn], [cc.ok, cc.sky]];
  // medidores
  const g1 = ventas ? Math.min(100, cobrado / ventas * 100) : 0, gan = sum(sold, e => e.c.profit), g2 = ventas ? gan / ventas * 100 : 0, g3 = porCobrar ? Math.max(0, 100 - vencido / porCobrar * 100) : 100;
  return `<div class="grid">
  ${heroHTML(abroad.length, soon.length, porCobrar, utilidad, next[0], new Set(abroad.map(e => e.p.country)).size, cobMes)}
  ${tickerHTML(E)}
  ${kpi('Ventas del periodo', ventas, 'trend', '79,195,247', pr ? delta(ventas, ventasP) : `${sold.length} matrículas`, spark(keys.map(byM), cc.sky), 0, `${sold.length} matrículas · ticket ${compact(sold.length ? ventas / sold.length : 0)}`)}
  ${kpi('Dinero cobrado', cobrado, 'coin', '43,212,154', pr ? delta(cobrado, cobradoP) : '', spark(keys.map(cobM), cc.ok), 1, `${pct(ventas ? cobrado / ventas * 100 : 0)} de lo vendido en el periodo`)}
  ${kpi('Utilidad neta estimada', utilidad - gastos, 'spark', '255,122,26', pr ? delta(utilidad - gastos, netaP) : '', spark(keys.map(k => Math.max(0, netM(k) - gasM(k))), cc.or), 2, `Ganancia ${compact(utilidad)} − gastos ${compact(gastos)}`)}
  ${kpi('Cartera por cobrar', porCobrar, 'alert', '255,92,122', vencido ? `<span class="delta d">${compact(vencido)} vencido</span>` : '<span class="delta u">Nada vencido</span>', '', 3, `${live.filter(e => e.c.balance > 1).length} estudiantes con saldo`)}
  <section class="panel c8 reveal"><div class="panel-h"><div><h3>Flujo mensual</h3><p>Vendido vs. cobrado vs. gastos</p></div><div class="r legend"><span style="--c:var(--sky)">Vendido</span><span style="--c:var(--ok)">Cobrado</span><span style="--c:var(--bad)">Gastos</span></div></div><div class="fig" id="flow" style="min-height:300px"></div></section>
  <section class="panel c4 reveal"><div class="panel-h"><div><h3>¿Qué se vende?</h3><p>Ventas por tipo de programa</p></div></div>${byCat.length ? `<div class="donut-wrap" style="grid-template-columns:1fr;justify-items:center">${donut(byCat, { label: 'Vendido' })}<div class="dl" style="width:100%">${byCat.map(c => `<div><i style="--c:${c.color}"></i><span>${esc(c.name)}</span><b>${compact(c.value)}</b></div>`).join('')}</div></div>` : '<div class="muted small">Sin ventas en el periodo.</div>'}</section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Embudo del proceso</h3><p>Estudiantes que han llegado a cada etapa</p></div><div class="r"><button class="btn sm" data-go="clientes">Ver estudiantes</button></div></div><div class="funnel">${fun.map((f, i) => `<div class="fn"><span>${f.n}</span><div class="bar" data-w="${Math.max(6, f.v / fmx * 100).toFixed(1)}" style="--c1:${fc[i][0]};--c2:${fc[i][1]}"></div><b>${f.v}</b></div>`).join('')}</div><p class="small muted" style="margin:12px 0 0">Conversión asesoría → viaje: <b style="color:var(--ink)">${pct(fun[0].v ? fun[4].v / fun[0].v * 100 : 0)}</b></p></section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Salud financiera</h3><p>Indicadores clave del periodo</p></div></div><div class="gauges">${gauge(g1, 100, 'Cobro', 'Cobrado ÷ vendido', cc.ok)}${gauge(g2, 40, 'Margen bruto', 'Ganancia ÷ ventas', cc.or)}${gauge(g3, 100, 'Cartera al día', 'Saldo sin vencer', cc.sky)}</div></section>
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Tablero de salidas</h3><p>Próximos estudiantes en despegar desde Bogotá</p></div><div class="r"><span class="live">En vivo</span><button class="btn sm" data-go="viajes">Calendario completo</button></div></div>${boardHTML(next.slice(0, 7))}</section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Cobros que requieren atención</h3><p>Cuotas vencidas y próximas a vencer</p></div><div class="r"><button class="btn sm" data-go="pagos">Ver cartera</button></div></div>${dues.length ? dues.map(d => `<div class="mv" data-open="${d.e.s.id}" style="cursor:pointer"><div class="ic" style="${d.st === 'Vencida' ? 'background:rgba(255,92,122,.14);color:var(--bad)' : 'background:rgba(255,194,75,.14);color:var(--warn)'}">${ic('clock')}</div><div><b style="font-weight:600">${esc(d.e.s.student)}</b><div class="small muted">Cuota ${d.i}/${d.n} · ${d.st === 'Vencida' ? 'venció hace ' + (-d.days) + ' días' : d.days === 0 ? 'vence hoy' : 'vence en ' + d.days + ' días'}</div></div>${stPill(d.st)}<b>${money(d.due)}</b></div>`).join('') : '<div class="muted small">Todo al día.</div>'}</section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Destinos más vendidos</h3><p>Ventas del periodo por país</p></div></div>${hbars(byCountry, compact, cc.or, cc.warn)}</section>
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Temporada de viajes · próximos 12 meses</h3><p>Salidas por mes según fecha de inicio. Pasa el cursor para ver quién viaja.</p></div></div>${seasonHTML(live)}</section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Productos que más dejan</h3><p>Utilidad neta del periodo (después de comisión)</p></div></div>${hbars(topProd)}</section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Asesores del periodo</h3><p>Ventas generadas</p></div></div>${hbars(S.advisors.map(a => ({ name: a.name, value: sum(sold.filter(e => e.s.advisorId === a.id), e => e.c.total) })).filter(x => x.value).sort((a, b) => b.value - a.value), compact, cc.vio, cc.sky)}</section>
  </div>`;
};
function heroHTML(abroad, soon, porCobrar, utilidad, nx, countries, cobMes) {
  const d = new Date(); const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const nxc = nx ? (COUNTRIES[nx.p.country] || COUNTRIES.Otro) : null;
  return `<section class="panel hero c12 reveal"><div class="hero-l"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="live">En vivo</span><span class="small muted">${dias[d.getDay()]} ${d.getDate()} de ${MESL[d.getMonth()].toLowerCase()} de ${d.getFullYear()}</span></div>${sampleNote()}<h2>Hoy tienes <span>${abroad} estudiante${abroad === 1 ? '' : 's'}</span> viviendo su experiencia en el exterior.</h2><p>Todo Easy2Go en una sola cabina: ventas, abonos, giros a instituciones, comisiones y las temporadas de viaje de cada estudiante.</p>
  <div class="hero-stats"><div><b data-count="${soon}" data-fmt="int">0</b><small>Viajes en 90 días</small></div><div><b data-count="${porCobrar}" data-fmt="compact">0</b><small>Por cobrar</small></div><div><b data-count="${utilidad}" data-fmt="compact">0</b><small>Ganancia del periodo</small></div></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn pri" data-act="new-sale">${ic('plus')}Registrar venta</button><button class="btn" data-act="new-pay-pick">${ic('coin')}Registrar abono</button></div></div>
  <div class="hero-r"><div class="stars"></div><div id="globe3d" aria-label="Globo terrestre con los destinos de los estudiantes"></div>
  <div class="float-chip fc1"><div class="dot">${ic('globe')}</div><div><b data-count="${abroad}" data-fmt="int">0</b><small>en ${countries} país${countries === 1 ? '' : 'es'} ahora</small></div></div>
  ${nx ? `<div class="float-chip fc2"><div class="dot">${PLANE}</div><div><small>Próximo despegue</small><b>${esc(nx.s.student.split(' ')[0])} · ${diffDays(TODAY(), nx.s.startDate)} días</b><small>BOG → ${nxc[0]} · ${esc(nx.p.city || nxc[1])}</small></div></div>` : ''}
  <div class="float-chip fc3"><div class="dot" style="background:rgba(43,212,154,.15);color:var(--ok)">${ic('coin')}</div><div><b data-count="${cobMes}" data-fmt="compact">0</b><small>cobrado este mes</small></div></div>
  <div class="globe-legend" id="globeLegend"></div></div></section>`;
}
function tickerHTML(E) {
  const t = TODAY(); const items = [];
  allMoves(E).filter(m => m.kind === 'in').slice(0, 8).forEach(m => items.push([C().ok, `<b>${esc(m.sale.student)}</b> abonó <b>${money(m.amount)}</b> · ${fdateS(m.date)}`]));
  E.filter(e => e.s.startDate && e.s.startDate >= t && e.c.status !== 'Cancelado').sort((a, b) => a.s.startDate.localeCompare(b.s.startDate)).slice(0, 6).forEach(e => items.push([C().or, `<b>${esc(e.s.student)}</b> despega a ${esc(e.p.country || '')} en <b>${diffDays(t, e.s.startDate)} días</b>`]));
  E.filter(e => e.c.status === 'En el exterior' && e.c.end).sort((a, b) => a.c.end.localeCompare(b.c.end)).slice(0, 4).forEach(e => items.push([C().vio, `<b>${esc(e.s.student)}</b> regresa el ${fdateS(e.c.end)}: oportunidad de extensión`]));
  if (!items.length) return '';
  const h = items.map(([c, x]) => `<span class="ticker-item"><i style="--c:${c}"></i>${x}</span>`).join('');
  return `<div class="ticker reveal"><div class="ticker-track" style="--dur:${Math.max(30, items.length * 5)}s">${h}${h}</div></div>`;
}
function gauge(v, max, title, sub, col) {
  const r = 70, L = Math.PI * r, p = Math.max(0, Math.min(1, v / max));
  return `<div class="gauge" style="--gc:${col}"><svg viewBox="0 0 180 110"><path d="M20 95 A70 70 0 0 1 160 95" fill="none" stroke="rgba(${C().t},.12)" stroke-width="14" stroke-linecap="round"/><path class="arc" d="M20 95 A70 70 0 0 1 160 95" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-off="${L * (1 - p)}"/>${[0, .25, .5, .75, 1].map(k => { const a = Math.PI * (1 - k); return `<line x1="${90 + Math.cos(a) * 52}" y1="${95 - Math.sin(a) * 52}" x2="${90 + Math.cos(a) * 58}" y2="${95 - Math.sin(a) * 58}" stroke="${C().ink3}" stroke-width="1.5"/>`; }).join('')}<text x="90" y="88" text-anchor="middle" font-size="26" font-weight="700" fill="${C().ink}" font-family="Sora, Inter, sans-serif" data-count="${v}" data-fmt="pct">0</text></svg><h5>${title}</h5><p>${sub}</p></div>`;
}
function boardHTML(list) {
  if (!list.length) return '<div class="muted small">No hay salidas programadas.</div>';
  const st = e => { const d = diffDays(TODAY(), e.s.startDate); const s = e.c.status; if (s === 'Visa aprobada') return d <= 15 ? ['ABORDANDO', 'st-board'] : ['LISTO P/ VOLAR', 'st-ok']; if (s === 'Visa en trámite') return ['VISA EN TRÁMITE', 'st-wait']; if (s === 'Admisión') return ['EN ADMISIÓN', 'st-wait']; if (s === 'Inscrito') return ['INSCRITO', 'st-board']; return ['EN ASESORÍA', 'st-wait']; };
  const up = x => String(x || '').toUpperCase();
  return `<div class="board"><div class="board-h"><span>Fecha</span><span>Estudiante</span><span>Vuelo</span><span>Programa</span><span>Estado</span></div>${list.map(e => { const c = COUNTRIES[e.p.country] || COUNTRIES.Otro; const d = D(e.s.startDate); const [stx, scl] = st(e);
    return `<div class="board-r" data-open="${e.s.id}"><div class="flap" data-text="${esc(d.getDate() + ' ' + up(MES[d.getMonth()]))}"></div><div class="flap w" data-text="${esc(up(e.s.student).split(' ').slice(0, 2).join(' ').slice(0, 16))}"></div><div class="flap" data-text="${esc('BOG ' + c[0])}"></div><div class="flap w" data-text="${esc(up(e.p.name).slice(0, 18))}"></div><div class="flap ${scl}" data-text="${esc(stx)}"></div></div>`; }).join('')}</div>`;
}
function flaps(root, only) {
  const CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (only || $$('.flap', root)).forEach((f, fi) => { const txt = [...(f.dataset.text || '')]; f.innerHTML = txt.map(() => '<span></span>').join(''); const sp = [...f.children];
    sp.forEach((s, i) => { if (reduce) { s.textContent = txt[i]; return; } let n = 4 + Math.floor(Math.random() * 5) + Math.floor(i / 2); const tick = () => { if (!s.isConnected) return; if (document.hidden) n = 0; if (n-- <= 0) { s.textContent = txt[i]; s.classList.remove('go'); return; } s.textContent = CH[Math.floor(Math.random() * CH.length)]; s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); setTimeout(tick, 60); }; setTimeout(tick, (only ? 0 : fi * 22) + i * 8); }); });
}
function kpi(label, val, icon, rgb, foot, sp, i, sub) { return `<section class="panel kpi c3 reveal tilt" style="--tint:rgba(${rgb},.14);--tc:rgb(${rgb})"><span class="ring-b"></span><div class="lab"><i>${ic(icon)}</i>${label}</div><div class="val" data-count="${val}">0</div>${sub ? `<div class="foot" style="margin-bottom:4px">${sub}</div>` : ''}<div class="foot">${foot}</div>${sp}</section>`; }
function seasonHTML(live) {
  const t = new Date(); const months = []; for (let i = 0; i < 12; i++) { const d = new Date(t.getFullYear(), t.getMonth() + i, 1); months.push(iso(d).slice(0, 7)); }
  const cnt = months.map(k => live.filter(e => mkey(e.s.startDate) === k)); const mx = Math.max(1, ...cnt.map(c => c.length));
  return `<div class="season">${months.map((k, i) => `<div class="m" style="--a:${(cnt[i].length / mx * .75).toFixed(2)}" data-tip="<b>${MESL[+k.slice(5) - 1]} ${k.slice(0, 4)}</b><br>${cnt[i].length} salida(s)${cnt[i].length ? '<br>' + cnt[i].slice(0, 6).map(e => esc(e.s.student)).join('<br>') : ''}"><b>${cnt[i].length}</b><small>${mlabel(k)}</small></div>`).join('')}</div>`;
}
AFTER.panel = el => {
  const E = enrich(), r = range(); const live = E.filter(e => e.c.status !== 'Cancelado'); const keys = monthKeys(r, E); const mv = allMoves(E).filter(m => inR(m.date, r)); const cc = C();
  const f = $('#flow', el); if (f) lineChart(f, { labels: keys.map(mlabel), series: [
    { name: 'Vendido', color: cc.sky, values: keys.map(k => sum(live.filter(e => mkey(e.s.saleDate) === k), e => e.c.total)) },
    { name: 'Cobrado', color: cc.ok, values: keys.map(k => sum(mv.filter(m => m.kind === 'in' && mkey(m.date) === k), m => numRaw(m.amount))) },
    { name: 'Gastos', color: cc.bad, noArea: true, dash: true, values: keys.map(k => sum(mv.filter(m => m.kind === 'exp' && mkey(m.date) === k), m => numRaw(m.amount))) }] });
  const t = TODAY(); const act = live.filter(e => e.s.startDate && (e.c.status === 'En el exterior' || e.s.startDate >= t));
  const dests = Object.values(groupBy(act, e => e.p.country || 'Otro')).map(g => { const c = COUNTRIES[g[0].p.country] || COUNTRIES.Otro; return { code: c[0], city: c[1], lat: c[2], lon: c[3], n: g.length, country: g[0].p.country || 'Otro' }; });
  const host = $('#globe3d', el); if (host) globe3d(host, dests);
  const lg = $('#globeLegend', el); if (lg) lg.innerHTML = dests.slice().sort((a, b) => b.n - a.n).slice(0, 4).map(d => `<span><b>${d.n}</b> ${esc(d.country)}</span>`).join('') + (dests.length ? '<span class="small muted">Arrastra para girar el planeta</span>' : '');
  requestAnimationFrame(() => setTimeout(() => $$('.gauge .arc', el).forEach(a => a.style.strokeDashoffset = a.dataset.off), 150));
  flaps(el);
  const rows = $$('.board-r', el); if (rows.length) timers.push(setInterval(() => { if (document.hidden) return; const rr = rows[Math.floor(Math.random() * rows.length)]; if (rr && rr.isConnected) flaps(rr, $$('.flap', rr)); }, 7000));
};

/* ================= globo 3D realista ================= */
let G3 = null, globeLibP = null;
const GLIB = ['https://cdn.jsdelivr.net/npm/globe.gl@2.46.2/dist/globe.gl.min.js', 'https://unpkg.com/globe.gl@2.46.2/dist/globe.gl.min.js'];
const GIMG = 'https://cdn.jsdelivr.net/npm/three-globe@2/example/img/';
function loadGlobeLib() {
  if (window.Globe) return Promise.resolve(true); if (globeLibP) return globeLibP;
  globeLibP = new Promise(res => { let i = 0; const tryNext = () => { if (i >= GLIB.length) return res(false); const s = document.createElement('script'); s.src = GLIB[i++]; s.async = true; s.onload = () => res(!!window.Globe); s.onerror = () => { s.remove(); tryNext(); }; document.head.append(s); }; tryNext(); setTimeout(() => res(!!window.Globe), 15000); });
  return globeLibP;
}
function destroyGlobe() { if (G3) { try { G3.pauseAnimation(); G3._destructor && G3._destructor(); } catch (e) {} G3 = null; } }
const hexA = (h, a) => { const n = parseInt(String(h).replace('#', '').slice(0, 6), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
function globe3d(host, dests) {
  const cv = document.createElement('canvas'); cv.className = 'g-fallback'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;transition:opacity .8s'; host.append(cv); if (!window.Globe) globe(cv, dests);
  loadGlobeLib().then(ok => {
    if (!host.isConnected) return;
    if (!ok) { if (window.Globe === undefined && !cv.isConnected) host.append(cv); return; }
    cancelAnimationFrame(globeRAF); cv.style.opacity = 0; setTimeout(() => cv.remove(), 800);
    destroyGlobe(); const cc = C(); const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let g; try { g = new window.Globe(host, { animateIn: true }); } catch (e) { g = window.Globe({ animateIn: true }); }
    if (typeof g === 'function' && !host.querySelector('canvas')) g(host);
    G3 = g;
    const bog = { lat: BOG[0], lng: BOG[1], label: 'BOG', n: 0, home: true };
    const pts = dests.map(d => ({ lat: d.lat, lng: d.lon, label: `${d.code} · ${d.n}`, n: d.n }));
    const arcs = dests.flatMap((d, k) => Array.from({ length: Math.min(3, d.n) }, (_, j) => ({ sLat: BOG[0], sLng: BOG[1], eLat: d.lat, eLng: d.lon, gap: Math.random(), n: d.n, t: 2200 + k * 260 + j * 400 })));
    g.width(host.clientWidth).height(host.clientHeight).backgroundColor('rgba(0,0,0,0)')
      .globeImageUrl(GIMG + 'earth-blue-marble.jpg').bumpImageUrl(GIMG + 'earth-topology.png')
      .showAtmosphere(true).atmosphereColor(cc.atmo).atmosphereAltitude(0.2)
      .arcsData(arcs).arcStartLat('sLat').arcStartLng('sLng').arcEndLat('eLat').arcEndLng('eLng')
      .arcColor(() => [hexA(cc.sky, .9), hexA(cc.or, .95)]).arcStroke(d => 0.35 + Math.min(1, d.n * 0.08)).arcAltitudeAutoScale(0.42)
      .arcDashLength(0.5).arcDashGap(0.18).arcDashInitialGap(d => d.gap).arcDashAnimateTime(d => d.t)
      .pointsData(pts).pointColor(() => cc.or).pointAltitude(0.006).pointRadius(d => 0.35 + Math.min(0.5, d.n * 0.05)).pointsMerge(false)
      .ringsData([bog, ...pts]).ringColor(d => tt => hexA(d.home ? cc.sky : cc.or, Math.max(0, 1 - tt))).ringMaxRadius(d => d.home ? 6 : 3 + d.n * 0.5).ringPropagationSpeed(2.4).ringRepeatPeriod(d => d.home ? 900 : 1500)
      .labelsData([bog, ...pts]).labelText('label').labelSize(d => d.home ? 1.15 : 0.95).labelDotRadius(d => d.home ? 0.45 : 0.3).labelColor(d => d.home ? cc.sky : 'rgba(255,255,255,0.92)').labelResolution(3).labelAltitude(0.012);
    const ctl = g.controls(); ctl.autoRotate = !reduce; ctl.autoRotateSpeed = 0.55; ctl.enableZoom = false; ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.rotateSpeed = 0.6; ctl.minPolarAngle = Math.PI * 0.18; ctl.maxPolarAngle = Math.PI * 0.82;
    const coarse = matchMedia('(pointer:coarse)').matches; const fixTouch = () => host.querySelectorAll('canvas').forEach(c => c.style.touchAction = 'pan-y'); if (coarse) { fixTouch(); setTimeout(fixTouch, 500); }
    let idleT; ctl.addEventListener('start', () => { ctl.autoRotate = false; clearTimeout(idleT); }); ctl.addEventListener('end', () => { clearTimeout(idleT); idleT = setTimeout(() => { if (!reduce) ctl.autoRotate = true; }, 4000); });
    g.pointOfView({ lat: 30, lng: -110, altitude: 3.4 }, 0);
    setTimeout(() => { if (G3 === g) g.pointOfView({ lat: 16, lng: -50, altitude: host.clientWidth < 500 ? 2.6 : 2.25 }, reduce ? 0 : 2600); }, 300);
    const ro = new ResizeObserver(() => { if (G3 === g && host.clientWidth) g.width(host.clientWidth).height(host.clientHeight); }); ro.observe(host); observers.push(ro);
  });
}

/* ================= temas ================= */
const THEMES = [
  { id: 'medianoche', name: 'Medianoche', d: 'Azul profundo + naranja Easy2Go', c: ['#070F22', '#13234A', '#FF7A1A', '#4FC3F7', '#2BD49A'] },
  { id: 'oceano', name: 'Océano', d: 'Azul marino + cian', c: ['#021526', '#0A2F50', '#00C2FF', '#3B82F6', '#22D3A6'] },
  { id: 'aurora', name: 'Aurora boreal', d: 'Verde azulado + menta', c: ['#03141A', '#0C3840', '#14E3B4', '#5AC8FA', '#A3E635'] },
  { id: 'esmeralda', name: 'Esmeralda y oro', d: 'Verde profundo + dorado', c: ['#04130E', '#0D3022', '#E8B84A', '#34D399', '#A3B8FF'] },
  { id: 'violeta', name: 'Violeta eléctrico', d: 'Índigo + violeta + cian', c: ['#0B0820', '#1C1645', '#8B5CF6', '#22D3EE', '#F472B6'] },
  { id: 'atardecer', name: 'Atardecer', d: 'Ciruela + coral + dorado', c: ['#150A13', '#311828', '#FF6B4A', '#FFC857', '#C792FF'] },
  { id: 'vino', name: 'Vino y oro', d: 'Borgoña + rosa + dorado', c: ['#14060A', '#2E111A', '#F43F5E', '#F5C26B', '#C4B5FD'] },
  { id: 'grafito', name: 'Grafito', d: 'Negro mate + lima', c: ['#0A0B0D', '#1C1F24', '#C6F432', '#38BDF8', '#A78BFA'] },
  { id: 'claro', name: 'Claro ejecutivo', d: 'Blanco + naranja + azul', c: ['#EEF2F8', '#FFFFFF', '#FF6A00', '#0EA5E9', '#2563EB'], light: true },
  { id: 'arena', name: 'Arena', d: 'Crema cálido + terracota', c: ['#F5F0E8', '#FFFFFF', '#D9480F', '#0F766E', '#1D4ED8'], light: true }
];
const curTheme = () => document.documentElement.dataset.theme || 'medianoche';
function themePop() {
  let p = $('#themePop'); if (p) { p.classList.toggle('on'); return; }
  p = document.createElement('div'); p.id = 'themePop'; p.className = 'theme-pop';
  const swb = t => `<button class="sw ${curTheme() === t.id ? 'on' : ''}" data-theme-id="${t.id}"><div class="pv" style="background:linear-gradient(135deg,${t.c[0]},${t.c[1]})">${t.c.slice(2).map((c, i) => `<i style="background:${c};height:${[60, 85, 45][i]}%"></i>`).join('')}</div><span class="nm">${t.name}<small style="display:block;font-weight:500;color:var(--ink3);font-size:11px">${t.d}</small></span></button>`;
  p.innerHTML = `<h4>Colores de la plataforma</h4><p>Toca una combinación para verla al instante. Se guarda en este navegador.</p><h6>Oscuros</h6><div class="swatches">${THEMES.filter(t => !t.light).map(swb).join('')}</div><h6>Claros</h6><div class="swatches">${THEMES.filter(t => t.light).map(swb).join('')}</div>`;
  document.body.append(p); requestAnimationFrame(() => p.classList.add('on'));
}
function setTheme(id, x, y) {
  const apply = () => { if (id === 'medianoche') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = id; try { localStorage.setItem('e2g:theme', id); } catch (e) {} CC = null; $$('#themePop .sw').forEach(b => b.classList.toggle('on', b.dataset.themeId === id)); const m = $('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); render(); };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
  const vt = document.startViewTransition(apply);
  vt.ready.then(() => { const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' }); }).catch(() => {});
}

/* ---- ESTUDIANTES ---- */
R.clientes = () => {
  const E = enrich(); const all = E; const counts = groupBy(all, e => e.c.status);
  const filters = ['Todos', ...STAGES, 'En el exterior', 'Finalizado', 'Cancelado'];
  const q = ui.cQ.toLowerCase();
  let list = all.filter(e => (ui.cFilter === 'Todos' || e.c.status === ui.cFilter) && (!ui.cCat || e.cat.id === ui.cCat) && (!ui.cAdv || e.s.advisorId === ui.cAdv) && (!q || [e.s.student, e.s.doc, e.s.phone, e.s.email, e.p.name, e.p.country, e.inst.name].join(' ').toLowerCase().includes(q)));
  list.sort((a, b) => (b.s.saleDate || '').localeCompare(a.s.saleDate || ''));
  const head = `<div class="toolbar"><input class="input" id="cQ" placeholder="Buscar por nombre, documento, programa, país…" value="${esc(ui.cQ)}">
    <select class="select" id="cCat"><option value="">Todos los programas</option>${CATS.map(c => `<option value="${c.id}" ${ui.cCat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select>
    <select class="select" id="cAdv"><option value="">Todos los asesores</option>${S.advisors.map(a => `<option value="${a.id}" ${ui.cAdv === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select>
    <div style="margin-left:auto" class="seg"><button data-cv="cards" class="${ui.cView === 'cards' ? 'on' : ''}">Pasabordos</button><button data-cv="table" class="${ui.cView === 'table' ? 'on' : ''}">Tabla</button></div>
    <button class="btn pri" data-act="new-sale">${ic('plus')}Nueva venta</button></div>
    <div class="chips" style="margin-bottom:18px">${filters.map(f => `<button class="chip ${ui.cFilter === f ? 'on' : ''}" data-cf="${f}">${f}<span class="n">${f === 'Todos' ? all.length : (counts[f] || []).length}</span></button>`).join('')}</div>`;
  if (!S.sales.length) return head + emptyBlock('Aún no hay estudiantes', 'Registra cada persona que ya te compró: programa, cuánto pagó, cuándo viaja y quién la asesoró.', 'new-sale', 'Registrar primera venta');
  if (!list.length) return head + `<div class="panel empty">${ic('search', 1.4)}<h4>Sin resultados</h4><p>Prueba otro filtro o búsqueda.</p></div>`;
  if (ui.cView === 'table') return head + `<div class="tbl-wrap reveal"><table><thead><tr><th>Estudiante</th><th>Programa</th><th>Estado</th><th>Viaje</th><th class="n">Total</th><th>Pagado</th><th class="n">Saldo</th><th class="n">Utilidad neta</th></tr></thead><tbody>${list.map(e => `<tr class="click" data-open="${e.s.id}"><td><div class="who">${av(e.s.student)}<div><b>${esc(e.s.student)}</b><small>${esc(e.adv?.name || 'Sin asesor')} · ${fdateS(e.s.saleDate)}</small></div></div></td><td>${esc(e.p.name || '—')}<div class="small muted">${esc(e.p.country || '')}</div></td><td>${pill(e.c.status)}</td><td style="white-space:nowrap">${e.s.startDate ? fdate(e.s.startDate) : '—'}<div class="small muted">${e.c.end ? 'regresa ' + fdateS(e.c.end) : ''}</div></td><td class="n">${money(e.c.total)}</td><td><div class="prog"><i style="width:${e.c.paidPct}%"></i></div><div class="small muted">${pct(e.c.paidPct)}</div></td><td class="n ${e.c.balance > 0 ? '' : 'up'}">${money(e.c.balance)}</td><td class="n">${money(e.c.net)}</td></tr>`).join('')}</tbody></table></div>`;
  return head + `<div class="passes">${list.map(passHTML).join('')}</div>`;
};
function passHTML(e) {
  const cc = COUNTRIES[e.p.country] || COUNTRIES.Otro;
  return `<article class="pass reveal" data-open="${e.s.id}"><div class="pass-main"><div class="who">${av(e.s.student)}<div><b>${esc(e.s.student)}</b><small>${esc(e.p.name || 'Sin producto')}</small></div></div>
  <div class="route"><div><b>BOG</b><small>Bogotá</small></div><div class="ln">${PLANE}</div><div style="text-align:right"><b>${cc[0]}</b><small>${esc(e.p.city || cc[1])}</small></div></div>
  <div class="pass-meta"><div>Sale<b>${e.s.startDate ? fdateS(e.s.startDate) : 'Por definir'}</b></div><div>Regresa<b>${e.c.end ? fdateS(e.c.end) : '—'}</b></div><div>Saldo<b>${compact(e.c.balance)}</b></div></div></div>
  <div class="pass-stub"><span class="pill" style="font-size:10.5px;padding:3px 7px;--pc:${STATUS_C[e.c.status]}">${esc(e.c.status)}</span>${ring(e.c.paidPct)}<small class="muted" style="font-size:10.5px">pagado</small></div></article>`;
}

/* ---- DETALLE DE ESTUDIANTE ---- */
function openSale(id) {
  const e = enrich().find(x => x.s.id === id); if (!e) return; const { s, c, p, inst, adv } = e; const cc = COUNTRIES[p.country] || COUNTRIES.Otro;
  const stepNames = ['Asesoría', 'Inscrito', 'Admisión', 'Visa', 'En el exterior', 'Finalizado'];
  const stIdx = c.status === 'Finalizado' ? 5 : c.status === 'En el exterior' ? 4 : c.status === 'Visa aprobada' || c.status === 'Visa en trámite' ? 3 : STAGES.indexOf(c.status);
  const rows = plan(s, c); const daysLeft = s.startDate ? diffDays(TODAY(), s.startDate) : null;
  const mvList = (arr, kind) => (arr || []).slice().sort((a, b) => b.date.localeCompare(a.date)).map(x => `<div class="mv"><div class="ic" style="${kind !== 'payments' ? 'background:rgba(79,195,247,.14);color:var(--sky)' : ''}">${ic(kind === 'payments' ? 'down' : 'up')}</div><div><b style="font-weight:600">${fdate(x.date)}</b><div class="small muted">${esc(x.method || '')}${x.note ? ' · ' + esc(x.note) : ''}</div></div><b>${money(x.amount)}</b><button class="icon-btn x" data-act="del-mv" data-kind="${kind}" data-sid="${s.id}" data-mid="${x.id}" aria-label="Eliminar">${ic('trash')}</button></div>`).join('') || '<div class="muted small">Sin movimientos aún.</div>';
  drawer(`<div class="drawer-h">${av(s.student, 42)}<div><h3>${esc(s.student)}</h3><div class="small muted">${esc([s.doc, s.phone, s.email].filter(Boolean).join(' · ') || 'Sin datos de contacto')}</div></div><div style="margin-left:auto;display:flex;gap:6px"><button class="icon-btn" data-act="edit-sale" data-id="${s.id}" aria-label="Editar">${ic('edit')}</button><button class="icon-btn" data-close aria-label="Cerrar">${ic('x')}</button></div></div>
  <div class="drawer-b">
    <div class="d-pass"><div class="d-top">${pill(c.status)}<span class="small muted">${esc(CAT(p.category).name)} · vendido el ${fdate(s.saleDate)}</span><span style="margin-left:auto" class="small">${daysLeft != null && daysLeft > 0 ? `<b style="color:var(--or2)">Despega en ${daysLeft} días</b>` : ''}</span></div>
      <div class="d-route"><div><b>BOG</b><small>Bogotá, Colombia</small></div><div class="flight"><svg class="arc" viewBox="0 0 200 40" preserveAspectRatio="none"><path d="M5 35 Q100 -15 195 35" fill="none" stroke="rgba(255,162,90,.6)" stroke-width="1.5" stroke-dasharray="4 4"/><circle r="4" fill="#FF7A1A"><animateMotion dur="3s" repeatCount="indefinite" path="M5 35 Q100 -15 195 35"/></circle></svg></div><div style="text-align:right"><b>${cc[0]}</b><small>${esc(p.city || cc[1])}, ${esc(p.country || '')}</small></div></div>
      <div style="position:relative;z-index:1;font-weight:600;margin-top:6px">${esc(p.name || 'Sin producto')}<span class="muted" style="font-weight:400"> · ${esc(inst.name || 'Sin institución')}</span></div>
      <div class="d-grid"><div><small>Inicio / viaje</small><b>${s.startDate ? fdate(s.startDate) : 'Por definir'}</b></div><div><small>Duración</small><b>${c.weeks ? (c.weeks / 4.345).toFixed(1).replace('.', ',').replace(',0', '') + ' meses' : '—'}</b></div><div><small>Regreso estimado</small><b>${c.end ? fdate(c.end) : '—'}</b></div><div><small>Asesor</small><b>${esc(adv?.name || 'Sin asesor')}</b></div></div>
      <div class="steps">${stepNames.map((n, i) => `<div class="st ${i <= stIdx && c.status !== 'Cancelado' ? 'done' : ''}"><i>${i < stIdx ? '✓' : i + 1}</i>${n}</div>`).join('')}</div>
    </div>
    <div class="sec"><div class="sec-h"><h4>Números de la venta</h4></div><div class="preview" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div><small>Valor total</small><b>${money(c.total)}</b>${s.currency !== 'COP' ? `<div class="small muted">${s.currency} ${NF.format(numRaw(s.price))} × ${NF.format(c.trm)}</div>` : ''}</div>
      <div><small>Ganancia Easy2Go (${pct(numRaw(s.margin), 1)})</small><b>${money(c.profit)}</b></div><div><small>Para la institución</small><b>${money(c.cost)}</b></div>
      <div><small>Comisión asesor (${pct(numRaw(s.advPct), 1)} s/ ${s.advBasis === 'venta' ? 'venta' : 'utilidad'})</small><b>${money(c.commission)}</b></div><div><small>Utilidad neta</small><b style="color:var(--ok)">${money(c.net)}</b></div><div><small>Días en pagar</small><b>${c.daysToPay != null ? c.daysToPay + ' días' : 'En curso'}</b></div></div></div>
    <div class="sec"><div class="sec-h"><h4>Pagos del estudiante</h4><span class="small muted">${money(c.paid)} de ${money(c.total)}</span><div class="r"><button class="btn sm pri" data-act="add-mv" data-kind="payments" data-sid="${s.id}">${ic('plus')}Registrar abono</button></div></div>
      <div class="prog" style="height:10px;margin-bottom:14px"><i style="width:${c.paidPct}%"></i></div>
      <div class="tbl-wrap" style="margin-bottom:12px"><table><thead><tr><th>Cuota</th><th>Fecha</th><th class="n">Valor</th><th class="n">Pendiente</th><th>Estado</th></tr></thead><tbody>${rows.map(x => `<tr><td>${x.i}/${x.n}</td><td>${fdate(x.date)}</td><td class="n">${money(x.amount)}</td><td class="n">${money(x.due)}</td><td>${stPill(x.st)}</td></tr>`).join('')}</tbody></table></div>
      ${mvList(s.payments, 'payments')}</div>
    <div class="sec"><div class="sec-h"><h4>Giros a la institución</h4><span class="small muted">Pendiente ${money(c.instDue)}</span><div class="r"><button class="btn sm" data-act="add-mv" data-kind="instPayments" data-sid="${s.id}">${ic('plus')}Registrar giro</button></div></div>${mvList(s.instPayments, 'instPayments')}</div>
    <div class="sec"><div class="sec-h"><h4>Comisión del asesor</h4><span class="small muted">Causada ${money(c.comEarned)} · pagada ${money(c.comPaid)}</span><div class="r">${adv ? `<button class="btn sm" data-act="add-mv" data-kind="comPayments" data-sid="${s.id}">${ic('plus')}Pagar comisión</button>` : ''}</div></div>${adv ? mvList(s.comPayments, 'comPayments') : '<div class="muted small">Venta sin asesor asignado.</div>'}</div>
    ${s.notes ? `<div class="sec"><div class="sec-h"><h4>Notas</h4></div><div class="panel" style="padding:14px;white-space:pre-wrap">${esc(s.notes)}</div></div>` : ''}
    <div class="sec small muted">Fuente: ${esc(s.source || '—')}${s.city ? ' · Ciudad: ' + esc(s.city) : ''}</div>
  </div>
  <div class="drawer-f"><button class="btn danger" data-act="del-sale" data-id="${s.id}">${ic('trash')}Eliminar</button><div style="flex:1"></div><button class="btn" data-act="toggle-cancel" data-id="${s.id}">${s.cancelled ? 'Reactivar venta' : 'Marcar cancelada'}</button><button class="btn pri" data-act="edit-sale" data-id="${s.id}">${ic('edit')}Editar</button></div>`, id);
}

/* ---- FORMULARIO DE VENTA ---- */
function saleForm(id) {
  if (!S.products.length) { toast('Primero crea al menos un producto', 'bad'); productForm(); return; }
  const s = id ? byId(S.sales, id) : { saleDate: TODAY(), currency: 'COP', planN: 1, stage: 'Inscrito', source: 'Instagram' };
  const prodOpts = CATS.map(c => { const ps = S.products.filter(p => p.category === c.id); return ps.length ? `<optgroup label="${c.name}">${ps.map(p => `<option value="${p.id}" ${s.productId === p.id ? 'selected' : ''}>${esc(p.name)} — ${esc(p.country || '')}</option>`).join('')}</optgroup>` : ''; }).join('');
  drawer(`<div class="drawer-h"><div><h3>${id ? 'Editar venta' : 'Nueva venta'}</h3><div class="small muted">Los valores se calculan solos a partir del producto</div></div><button class="icon-btn" style="margin-left:auto" data-close aria-label="Cerrar">${ic('x')}</button></div>
  <form class="drawer-b" id="fSale" autocomplete="off"><div class="form">
    <h4>Estudiante</h4>
    <div class="fld full"><label>Nombre completo *</label><input class="input" name="student" required value="${esc(s.student)}"></div>
    <div class="fld"><label>Documento</label><input class="input" name="doc" value="${esc(s.doc)}"></div>
    <div class="fld"><label>Teléfono / WhatsApp</label><input class="input" name="phone" value="${esc(s.phone)}"></div>
    <div class="fld"><label>Correo</label><input class="input" name="email" type="email" value="${esc(s.email)}"></div>
    <div class="fld"><label>Ciudad</label><input class="input" name="city" value="${esc(s.city)}"></div>
    <div class="fld"><label>¿Cómo llegó?</label><select class="select" name="source">${SOURCES.map(o => `<option ${s.source === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div class="fld"><label>Asesor</label><select class="select" name="advisorId"><option value="">Sin asesor</option>${S.advisors.map(a => `<option value="${a.id}" ${s.advisorId === a.id ? 'selected' : ''}>${esc(a.name)} (${pct(numRaw(a.pct), 1)})</option>`).join('')}</select></div>
    <h4>Programa y fechas</h4>
    <div class="fld full"><label>Producto *</label><select class="select" name="productId" required><option value="">Elige un producto…</option>${prodOpts}</select></div>
    <div class="fld"><label>Fecha de venta *</label><input class="input" type="date" name="saleDate" required value="${esc(s.saleDate)}"></div>
    <div class="fld"><label>Etapa del proceso</label><select class="select" name="stage">${STAGES.map(o => `<option ${s.stage === o ? 'selected' : ''}>${o}</option>`).join('')}</select><div class="hint">"En el exterior" y "Finalizado" se calculan solos por fechas.</div></div>
    <div class="fld"><label>Fecha de inicio / viaje</label><input class="input" type="date" name="startDate" value="${esc(s.startDate)}"></div>
    <div class="fld"><label>Duración (semanas)</label><input class="input" type="number" min="0" step="1" name="weeks" value="${esc(s.weeks)}"><div class="hint">6 meses ≈ 24 semanas</div></div>
    <h4>Valores</h4>
    <div class="fld"><label>Moneda del precio</label><select class="select" name="currency">${CURR.map(o => `<option ${s.currency === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div class="fld"><label>Precio de venta</label><input class="input" type="number" min="0" step="any" name="price" value="${esc(s.price)}"></div>
    <div class="fld"><label>TRM aplicada</label><input class="input" type="number" min="0" step="any" name="trm" value="${esc(s.trm)}"><div class="hint">Vacío = TRM de Ajustes</div></div>
    <div class="fld"><label>% de ganancia Easy2Go</label><input class="input" type="number" min="0" max="100" step="any" name="margin" value="${esc(s.margin)}"></div>
    <div class="fld"><label>% comisión asesor</label><input class="input" type="number" min="0" max="100" step="any" name="advPct" value="${esc(s.advPct)}"></div>
    <div class="fld"><label>Comisión calculada sobre</label><select class="select" name="advBasis"><option value="utilidad" ${s.advBasis !== 'venta' ? 'selected' : ''}>La utilidad de Easy2Go</option><option value="venta" ${s.advBasis === 'venta' ? 'selected' : ''}>El valor total de la venta</option></select></div>
    <h4>Plan de pagos</h4>
    <div class="fld"><label>Número de cuotas</label><input class="input" type="number" min="1" max="48" name="planN" value="${esc(s.planN || 1)}"></div>
    <div class="fld"><label>Primera cuota</label><input class="input" type="date" name="planFirst" value="${esc(s.planFirst || s.saleDate)}"><div class="hint">Las siguientes son mensuales</div></div>
    ${id ? '' : `<div class="fld"><label>Abono inicial (COP)</label><input class="input" type="number" min="0" step="any" name="initPay" placeholder="0"></div><div class="fld"><label>Método</label><select class="select" name="initMethod">${METHODS.map(m => `<option>${m}</option>`).join('')}</select></div>`}
    <div class="fld full"><label>Notas</label><textarea class="input" name="notes" rows="3">${esc(s.notes)}</textarea></div>
    <div class="preview" id="pv"></div>
  </div></form>
  <div class="drawer-f"><button class="btn" data-close>Cancelar</button><button class="btn pri" data-act="save-sale" data-id="${id || ''}">${ic('check')}Guardar venta</button></div>`);
  const f = $('#fSale'); const set = (n, v) => { f.elements[n].value = v ?? ''; };
  const upd = () => { const v = Object.fromEntries(new FormData(f)); const c = calc({ ...v, payments: [] }); const end = c.end;
    $('#pv').innerHTML = `<div><small>Total en COP</small><b>${money(c.total)}</b></div><div><small>Ganancia Easy2Go</small><b>${money(c.profit)}</b></div><div><small>Comisión asesor</small><b>${money(c.commission)}</b></div><div><small>Utilidad neta</small><b style="color:var(--ok)">${money(c.net)}</b></div><div><small>A girar institución</small><b>${money(c.cost)}</b></div><div><small>Cuota mensual</small><b>${money(c.total / Math.max(1, parseInt(v.planN) || 1))}</b></div><div><small>Regreso estimado</small><b>${end ? fdate(end) : '—'}</b></div><div><small>Días hasta el viaje</small><b>${v.startDate ? diffDays(TODAY(), v.startDate) : '—'}</b></div>`; };
  f.elements.productId.onchange = () => { const p = byId(S.products, f.elements.productId.value); if (!p) return; set('currency', p.currency); set('price', p.price); set('margin', p.margin); set('weeks', p.weeks); set('trm', ''); upd(); };
  f.elements.advisorId.onchange = () => { const a = byId(S.advisors, f.elements.advisorId.value); set('advPct', a ? a.pct : 0); set('advBasis', a ? a.basis || 'utilidad' : 'utilidad'); upd(); };
  f.elements.saleDate.onchange = () => { if (!id) set('planFirst', f.elements.saleDate.value); upd(); };
  f.oninput = upd; upd(); f.onsubmit = ev => { ev.preventDefault(); saveSale(id); };
  setTimeout(() => f.elements.student.focus(), 350);
}
function saveSale(id) {
  const f = $('#fSale'); if (!f.reportValidity()) return; const v = Object.fromEntries(new FormData(f));
  const fields = ['student','doc','phone','email','city','source','advisorId','productId','saleDate','stage','startDate','weeks','currency','price','trm','margin','advPct','advBasis','planN','planFirst','notes'];
  let s = id ? byId(S.sales, id) : { id: uid(), payments: [], instPayments: [], comPayments: [] };
  fields.forEach(k => s[k] = (v[k] ?? '').toString().trim());
  if (!id) { S.sales.push(s); const ip = numRaw(v.initPay); if (ip > 0) s.payments.push({ id: uid(), date: s.saleDate, amount: ip, method: v.initMethod, note: 'Abono inicial' }); }
  save(); closeLayer(); toast(id ? 'Venta actualizada' : 'Venta registrada'); render(); setTimeout(() => openSale(s.id), 380);
}

/* ---- MOVIMIENTOS (abono / giro / comisión) ---- */
function mvForm(kind, sid) {
  const e = enrich().find(x => x.s.id === sid); if (!e) return;
  const title = { payments: 'Registrar abono del estudiante', instPayments: 'Registrar giro a la institución', comPayments: 'Pagar comisión al asesor' }[kind];
  const sug = kind === 'payments' ? (plan(e.s, e.c).find(r => r.due > 1)?.due || e.c.balance) : kind === 'instPayments' ? e.c.instDue : (e.c.comDue || e.c.comPending);
  modal(`<h3>${title}</h3><p class="small muted" style="margin:0 0 16px">${esc(e.s.student)} · ${esc(e.p.name || '')}</p><form id="fMv" class="form">
    <div class="fld"><label>Valor (COP) *</label><input class="input" type="number" min="1" step="any" name="amount" required value="${Math.round(sug) || ''}"></div>
    <div class="fld"><label>Fecha *</label><input class="input" type="date" name="date" required value="${TODAY()}"></div>
    <div class="fld full"><label>Método</label><select class="select" name="method">${METHODS.map(m => `<option>${m}</option>`).join('')}</select></div>
    <div class="fld full"><label>Nota</label><input class="input" name="note" placeholder="Opcional"></div></form>
    <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px"><button class="btn" data-close>Cancelar</button><button class="btn pri" data-act="save-mv" data-kind="${kind}" data-sid="${sid}">${ic('check')}Guardar</button></div>`);
  setTimeout(() => $('#fMv [name=amount]')?.select(), 300);
}
function pickSaleForPay() {
  const E = enrich().filter(e => e.c.balance > 1 && e.c.status !== 'Cancelado').sort((a, b) => a.s.student.localeCompare(b.s.student));
  if (!E.length) { toast('No hay saldos pendientes por cobrar'); return; }
  modal(`<h3>¿De quién es el abono?</h3><p class="small muted" style="margin:0 0 14px">Estudiantes con saldo pendiente</p><div style="max-height:50vh;overflow:auto">${E.map(e => `<div class="mv" style="cursor:pointer" data-act="add-mv" data-kind="payments" data-sid="${e.s.id}"><div class="ic">${ic('coin')}</div><div><b style="font-weight:600">${esc(e.s.student)}</b><div class="small muted">${esc(e.p.name || '')}</div></div><span></span><b>${money(e.c.balance)}</b></div>`).join('')}</div>`);
}

/* ---- PAGOS Y CARTERA ---- */
R.pagos = () => {
  const E = enrich().filter(e => e.c.status !== 'Cancelado'); const t = TODAY();
  const cuotas = E.flatMap(e => plan(e.s, e.c).filter(x => x.due > 1).map(x => ({ ...x, e }))).sort((a, b) => a.date.localeCompare(b.date));
  const venc = cuotas.filter(c => c.st === 'Vencida'); const prox = cuotas.filter(c => c.st === 'Próxima');
  const instDue = sum(E, e => e.c.instDue), comDue = sum(E, e => e.c.comDue);
  const tabs = [['cuotas', 'Cuotas por cobrar', cuotas.length], ['inst', 'Por girar a instituciones', E.filter(e => e.c.instDue > 1).length], ['com', 'Comisiones de asesores', E.filter(e => e.c.comDue > 1).length], ['mov', 'Todos los movimientos', '']];
  let body = '';
  if (ui.pTab === 'cuotas') body = cuotas.length ? `<div class="tbl-wrap reveal"><table><thead><tr><th>Estudiante</th><th>Cuota</th><th>Vence</th><th>Estado</th><th class="n">Pendiente</th><th></th></tr></thead><tbody>${cuotas.map(c => `<tr class="click" data-open="${c.e.s.id}"><td><div class="who">${av(c.e.s.student)}<div><b>${esc(c.e.s.student)}</b><small>${esc(c.e.p.name || '')}</small></div></div></td><td>${c.i}/${c.n}</td><td style="white-space:nowrap">${fdate(c.date)}<div class="small ${c.days < 0 ? 'down' : 'muted'}">${c.days < 0 ? 'hace ' + (-c.days) + ' días' : c.days === 0 ? 'hoy' : 'en ' + c.days + ' días'}</div></td><td>${stPill(c.st)}</td><td class="n"><b>${money(c.due)}</b></td><td class="n"><button class="btn sm" data-act="add-mv" data-kind="payments" data-sid="${c.e.s.id}">Abonar</button></td></tr>`).join('')}</tbody></table></div>` : emptyBlock('Sin cuotas pendientes', 'Todos los estudiantes están al día.');
  if (ui.pTab === 'inst') { const g = Object.values(groupBy(E.filter(e => e.c.instDue > 1), e => e.inst.id || '-'));
    body = g.length ? g.map(arr => `<section class="panel reveal" style="margin-bottom:16px"><div class="panel-h">${av(arr[0].inst.name || '?')}<div><h3>${esc(arr[0].inst.name || 'Sin institución')}</h3><p>${esc(arr[0].inst.country || '')} · ${arr.length} estudiante(s)</p></div><div class="r"><b style="font:700 20px var(--fd)">${money(sum(arr, e => e.c.instDue))}</b></div></div>${arr.map(e => `<div class="mv"><div class="ic" style="background:rgba(79,195,247,.14);color:var(--sky)">${ic('bank')}</div><div data-open="${e.s.id}" style="cursor:pointer"><b style="font-weight:600">${esc(e.s.student)}</b><div class="small muted">${esc(e.p.name || '')} · inicia ${e.s.startDate ? fdate(e.s.startDate) : 'por definir'} · cobrado al estudiante ${pct(e.c.paidPct)}</div></div><b>${money(e.c.instDue)}</b><button class="btn sm" data-act="add-mv" data-kind="instPayments" data-sid="${e.s.id}">Girar</button></div>`).join('')}</section>`).join('') : emptyBlock('Nada por girar', 'No hay saldos pendientes con instituciones.'); }
  if (ui.pTab === 'com') { const g = S.advisors.map(a => ({ a, arr: E.filter(e => e.s.advisorId === a.id && e.c.comPending > 1) })).filter(x => x.arr.length);
    body = g.length ? g.map(({ a, arr }) => `<section class="panel reveal" style="margin-bottom:16px"><div class="panel-h">${av(a.name)}<div><h3>${esc(a.name)}</h3><p>${pct(numRaw(a.pct), 1)} sobre ${a.basis === 'venta' ? 'venta' : 'utilidad'} · causada ${money(sum(arr, e => e.c.comEarned))} · pagada ${money(sum(arr, e => e.c.comPaid))}</p></div><div class="r" style="text-align:right"><b style="font:700 20px var(--fd)">${money(sum(arr, e => e.c.comDue))}</b><div class="small muted">exigible hoy</div></div></div>${arr.map(e => `<div class="mv"><div class="ic" style="background:rgba(156,140,255,.14);color:var(--vio)">${ic('star')}</div><div data-open="${e.s.id}" style="cursor:pointer"><b style="font-weight:600">${esc(e.s.student)}</b><div class="small muted">Total ${money(e.c.commission)} · causada ${money(e.c.comEarned)} (cliente pagó ${pct(e.c.paidPct)})</div></div><b>${money(e.c.comDue)}</b><button class="btn sm" data-act="add-mv" data-kind="comPayments" data-sid="${e.s.id}">Pagar</button></div>`).join('')}</section>`).join('') : emptyBlock('Sin comisiones pendientes', 'Las comisiones aparecen aquí a medida que los estudiantes pagan.'); }
  if (ui.pTab === 'mov') { const mv = allMoves(enrich()).slice(0, 300); const K = { in: ['Ingreso', '43,212,154'], inst: ['Giro institución', '79,195,247'], com: ['Comisión', '156,140,255'], exp: ['Gasto', '255,92,122'] };
    body = mv.length ? `<div class="tbl-wrap reveal"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Concepto</th><th>Detalle</th><th class="n">Valor</th></tr></thead><tbody>${mv.map(m => `<tr ${m.sale ? `class="click" data-open="${m.sale.id}"` : ''}><td style="white-space:nowrap">${fdate(m.date)}</td><td><span class="pill" style="--pc:${K[m.kind][1]}">${K[m.kind][0]}</span></td><td>${esc(m.label)}</td><td class="muted">${esc(m.who || '')}${m.method ? ' · ' + esc(m.method) : ''}</td><td class="n ${m.kind === 'in' ? 'up' : ''}"><b>${m.kind === 'in' ? '+' : '−'}${money(m.amount)}</b></td></tr>`).join('')}</tbody></table></div>` : emptyBlock('Sin movimientos', 'Registra abonos, giros o gastos para verlos aquí.'); }
  return `<div class="grid" style="margin-bottom:18px">
    ${kpi('Total por cobrar', sum(E, e => e.c.balance), 'wallet', '79,195,247', `${E.filter(e => e.c.balance > 1).length} estudiantes con saldo`, '', 0)}
    ${kpi('Cartera vencida', sum(venc, c => c.due), 'alert', '255,92,122', `${venc.length} cuotas · ${prox.length} vencen en 15 días`, '', 1)}
    ${kpi('Por girar a instituciones', instDue, 'bank', '255,194,75', 'Costo neto aún no pagado', '', 2)}
    ${kpi('Comisiones exigibles', comDue, 'star', '156,140,255', `Pendiente total ${compact(sum(E, e => e.c.comPending))}`, '', 3)}</div>
    <div class="toolbar"><div class="chips">${tabs.map(([k, n, c]) => `<button class="chip ${ui.pTab === k ? 'on' : ''}" data-pt="${k}">${n}${c !== '' ? `<span class="n">${c}</span>` : ''}</button>`).join('')}</div><div style="margin-left:auto"><button class="btn pri" data-act="new-pay-pick">${ic('plus')}Registrar abono</button></div></div>${body}`;
};

/* ---- VIAJES ---- */
R.viajes = () => {
  const E = enrich().filter(e => e.c.status !== 'Cancelado' && e.s.startDate); const t = TODAY();
  if (!E.length) return emptyBlock('Sin viajes programados', 'Cuando registres ventas con fecha de inicio, verás aquí la línea de tiempo de cada estudiante.', 'new-sale', 'Registrar venta');
  const abroad = E.filter(e => e.c.status === 'En el exterior'), up = E.filter(e => e.s.startDate > t).sort((a, b) => a.s.startDate.localeCompare(b.s.startDate)), back = abroad.filter(e => e.c.end).sort((a, b) => a.c.end.localeCompare(b.c.end));
  const now = new Date(); const from = new Date(now.getFullYear(), now.getMonth() - 3, 1), to = new Date(now.getFullYear(), now.getMonth() + 12, 1); const cols = 15; const span = to - from;
  const months = Array.from({ length: cols }, (_, i) => new Date(from.getFullYear(), from.getMonth() + i, 1));
  const rows = E.filter(e => D(e.s.startDate) < to && D(e.c.end || e.s.startDate) >= from).sort((a, b) => a.s.startDate.localeCompare(b.s.startDate));
  const pos = d => Math.max(0, Math.min(100, (D(d) - from) / span * 100));
  return `<div class="grid">
  ${kpi('En el exterior hoy', abroad.length, 'globe', '255,122,26', `${new Set(abroad.map(e => e.p.country)).size} países distintos`, '', 0).replace('data-count="' + abroad.length + '"', 'data-count="' + abroad.length + '" data-fmt="int"')}
  ${kpi('Viajan en 30 días', up.filter(e => diffDays(t, e.s.startDate) <= 30).length, 'plane', '79,195,247', `${up.length} viajes futuros en total`, '', 1).replace(/data-count="(\d+)"/, 'data-count="$1" data-fmt="int"')}
  ${kpi('Regresan en 60 días', back.filter(e => diffDays(t, e.c.end) <= 60).length, 'cal', '156,140,255', 'Oportunidad de recompra o extensión', '', 2).replace(/data-count="(\d+)"/, 'data-count="$1" data-fmt="int"')}
  ${kpi('Anticipación promedio', Math.round(sum(E, e => Math.max(0, e.c.lead || 0)) / E.length), 'clock', '43,212,154', 'Días entre la venta y el viaje', '', 3).replace(/data-count="(\d+)"/, 'data-count="$1" data-fmt="int"')}
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Temporada de salidas</h3><p>Próximos 12 meses</p></div></div>${seasonHTML(E)}</section>
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Línea de vuelo de cada estudiante</h3><p>Desde el inicio hasta el regreso estimado · clic para ver el detalle</p></div><div class="r legend">${CATS.slice(0, 6).map(c => `<span style="--c:${c.color}">${c.name.split(' /')[0]}</span>`).join('')}</div></div>
    <div class="gantt"><div class="g-inner" style="--cols:${cols}"><div class="g-head"><span></span>${months.map(m => `<span>${MES[m.getMonth()]}${m.getMonth() === 0 ? ' ' + String(m.getFullYear()).slice(2) : ''}</span>`).join('')}</div>
    <div style="position:relative">${rows.map((e, i) => { const a = pos(e.s.startDate), b = pos(e.c.end || addDays(e.s.startDate, 7)); return `<div class="g-row"><div class="nm" data-open="${e.s.id}">${esc(e.s.student)}<small>${esc((COUNTRIES[e.p.country] || COUNTRIES.Otro)[0])} · ${esc(e.p.name || '')}</small></div><div class="g-track"><div class="g-bar" data-open="${e.s.id}" style="left:${a}%;width:${Math.max(1.2, b - a)}%;--b1:${e.cat.color};--b2:${e.cat.color}cc;--d:${i * 40}ms" data-tip="<b>${esc(e.s.student)}</b><br>${fdate(e.s.startDate)} → ${e.c.end ? fdate(e.c.end) : '—'}<br>${esc(e.p.name || '')}">${esc(e.p.country || '')}</div></div></div>`; }).join('')}
    <div class="g-today" style="left:calc(200px + (100% - 200px) * ${pos(t) / 100})"></div></div></div></div></section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Próximas salidas</h3></div></div>${up.slice(0, 8).map(e => `<div class="mv" data-open="${e.s.id}" style="cursor:pointer"><div class="ic" style="background:rgba(255,122,26,.14);color:var(--or)">${PLANE}</div><div><b style="font-weight:600">${esc(e.s.student)}</b><div class="small muted">${esc(e.p.name || '')} · ${esc(e.p.country || '')}</div></div><span class="small muted">${fdate(e.s.startDate)}</span><b>${diffDays(t, e.s.startDate)} d</b></div>`).join('') || '<div class="muted small">Ninguna.</div>'}</section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Próximos regresos</h3><p>Ideal para ofrecer extensión o nuevo programa</p></div></div>${back.slice(0, 8).map(e => `<div class="mv" data-open="${e.s.id}" style="cursor:pointer"><div class="ic" style="background:rgba(156,140,255,.14);color:var(--vio)">${ic('cal')}</div><div><b style="font-weight:600">${esc(e.s.student)}</b><div class="small muted">${esc(e.p.name || '')}</div></div><span class="small muted">${fdate(e.c.end)}</span><b>${diffDays(t, e.c.end)} d</b></div>`).join('') || '<div class="muted small">Ninguno.</div>'}</section></div>`;
};

/* ---- PRODUCTOS / INSTITUCIONES ---- */
R.productos = () => {
  const E = enrich().filter(e => e.c.status !== 'Cancelado');
  const tabs = `<div class="toolbar"><div class="seg"><button data-prt="productos" class="${ui.prTab === 'productos' ? 'on' : ''}">Productos (${S.products.length})</button><button data-prt="inst" class="${ui.prTab === 'inst' ? 'on' : ''}">Instituciones (${S.institutions.length})</button></div><div style="margin-left:auto;display:flex;gap:8px"><button class="btn" data-act="new-inst">${ic('bank')}Nueva institución</button><button class="btn pri" data-act="new-product">${ic('plus')}Nuevo producto</button></div></div>`;
  if (ui.prTab === 'inst') return tabs + (S.institutions.length ? `<div class="tbl-wrap reveal"><table><thead><tr><th>Institución</th><th>Tipo</th><th>País</th><th class="n">% comisión habitual</th><th class="n">Productos</th><th class="n">Estudiantes</th><th class="n">Ventas</th><th class="n">Por girar</th></tr></thead><tbody>${S.institutions.map(i => { const ps = S.products.filter(p => p.institutionId === i.id); const es = E.filter(e => e.inst.id === i.id); return `<tr class="click" data-act="edit-inst" data-id="${i.id}"><td><div class="who">${av(i.name)}<div><b>${esc(i.name)}</b><small>${esc(i.contact || '')} ${esc(i.email || '')}</small></div></div></td><td>${esc(i.type || '')}</td><td>${esc(i.country || '')}${i.city ? ', ' + esc(i.city) : ''}</td><td class="n">${pct(numRaw(i.pct), 1)}</td><td class="n">${ps.length}</td><td class="n">${es.length}</td><td class="n">${money(sum(es, e => e.c.total))}</td><td class="n">${money(sum(es, e => e.c.instDue))}</td></tr>`; }).join('')}</tbody></table></div>` : emptyBlock('Sin instituciones', 'Agrega las escuelas y universidades con las que trabajas como intermediario.', 'new-inst', 'Nueva institución'));
  if (!S.products.length) return tabs + emptyBlock('Sin productos', 'Crea cada programa que vendes: curso de idiomas, licenciatura, maestría… con su precio y el porcentaje que te deja.', 'new-product', 'Crear producto');
  return tabs + CATS.filter(c => S.products.some(p => p.category === c.id)).map(c => `<h3 style="font:600 15px var(--fd);margin:22px 0 12px;display:flex;align-items:center;gap:10px"><span style="width:10px;height:10px;border-radius:3px;background:${c.color}"></span>${c.name}</h3><div class="cards3">${S.products.filter(p => p.category === c.id).map(p => { const es = E.filter(e => e.s.productId === p.id); const inst = byId(S.institutions, p.institutionId); const cop = numRaw(p.price) * rate(p.currency);
    return `<article class="panel pcard reveal tilt" data-act="edit-product" data-id="${p.id}"><div style="display:flex;align-items:center;gap:8px"><span class="pill" style="--pc:${hexRgb(c.color)}">${esc((COUNTRIES[p.country] || COUNTRIES.Otro)[0])} · ${esc(p.country || '')}</span><span class="small muted" style="margin-left:auto">${p.weeks ? p.weeks + ' sem' : ''}</span></div><h4>${esc(p.name)}</h4><div class="small muted">${esc(inst?.name || 'Sin institución')}${p.city ? ' · ' + esc(p.city) : ''}</div>
    <div class="margin-meter" data-tip="Te deja ${pct(numRaw(p.margin), 1)} de cada venta"><i style="width:${Math.min(100, numRaw(p.margin) * 2)}%"></i></div>
    <div class="meta"><div>Precio<b>${p.currency !== 'COP' ? esc(p.currency) + ' ' + NF.format(numRaw(p.price)) : compact(cop)}</b></div><div>Ganancia<b>${pct(numRaw(p.margin), 1)} · ${compact(cop * numRaw(p.margin) / 100)}</b></div><div>Vendidos<b>${es.length} · ${compact(sum(es, e => e.c.net))}</b></div></div></article>`; }).join('')}</div>`).join('');
};
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16},${(n >> 8) & 255},${n & 255}`; };
function productForm(id) {
  const p = id ? byId(S.products, id) : { category: 'idiomas', currency: 'USD', weeks: 24, country: 'Canadá' };
  drawer(`<div class="drawer-h"><div><h3>${id ? 'Editar producto' : 'Nuevo producto'}</h3><div class="small muted">Programa que Easy2Go vende como intermediario</div></div><button class="icon-btn" style="margin-left:auto" data-close aria-label="Cerrar">${ic('x')}</button></div>
  <form class="drawer-b" id="fProd"><div class="form">
    <div class="fld full"><label>Nombre del producto *</label><input class="input" name="name" required placeholder="Ej. Inglés general 24 semanas" value="${esc(p.name)}"></div>
    <div class="fld"><label>Tipo de programa</label><select class="select" name="category">${CATS.map(c => `<option value="${c.id}" ${p.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div>
    <div class="fld"><label>Institución</label><select class="select" name="institutionId"><option value="">Sin institución</option>${S.institutions.map(i => `<option value="${i.id}" ${p.institutionId === i.id ? 'selected' : ''}>${esc(i.name)}</option>`).join('')}</select><div class="hint"><a href="#" data-act="new-inst-inline">+ Crear institución</a></div></div>
    <div class="fld"><label>País</label><select class="select" name="country">${Object.keys(COUNTRIES).map(c => `<option ${p.country === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
    <div class="fld"><label>Ciudad</label><input class="input" name="city" value="${esc(p.city)}"></div>
    <div class="fld"><label>Duración (semanas)</label><input class="input" type="number" min="0" name="weeks" value="${esc(p.weeks)}"><div class="hint">Idiomas típico: 24 semanas (6 meses)</div></div>
    <div class="fld"><label>Moneda</label><select class="select" name="currency">${CURR.map(o => `<option ${p.currency === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div class="fld"><label>Precio de venta habitual</label><input class="input" type="number" min="0" step="any" name="price" value="${esc(p.price)}"></div>
    <div class="fld"><label>% de ganancia para Easy2Go</label><input class="input" type="number" min="0" max="100" step="any" name="margin" value="${esc(p.margin)}"><div class="hint">Comisión que paga la institución o margen sobre el precio</div></div>
    <div class="fld full"><label>Notas (requisitos, fechas de inicio, incluye…)</label><textarea class="input" name="notes" rows="3">${esc(p.notes)}</textarea></div>
    <div class="preview" id="pvP"></div></div></form>
  <div class="drawer-f">${id ? `<button class="btn danger" data-act="del-product" data-id="${id}">${ic('trash')}Eliminar</button><div style="flex:1"></div>` : ''}<button class="btn" data-close>Cancelar</button><button class="btn pri" data-act="save-product" data-id="${id || ''}">${ic('check')}Guardar</button></div>`);
  const f = $('#fProd'); const upd = () => { const v = Object.fromEntries(new FormData(f)); const cop = numRaw(v.price) * rate(v.currency); const g = cop * numRaw(v.margin) / 100;
    $('#pvP').innerHTML = `<div><small>Precio en COP</small><b>${money(cop)}</b></div><div><small>Ganancia por venta</small><b style="color:var(--ok)">${money(g)}</b></div><div><small>Para la institución</small><b>${money(cop - g)}</b></div><div><small>Duración</small><b>${numRaw(v.weeks) ? (numRaw(v.weeks) / 4.345).toFixed(1).replace('.', ',') + ' meses' : '—'}</b></div>`; };
  f.elements.category.onchange = () => { const c = CAT(f.elements.category.value); if (!numRaw(f.elements.weeks.value) || !id) f.elements.weeks.value = c.weeks; upd(); };
  f.elements.institutionId.onchange = () => { const i = byId(S.institutions, f.elements.institutionId.value); if (i) { if (i.pct && !f.elements.margin.value) f.elements.margin.value = i.pct; if (i.country) f.elements.country.value = i.country; if (i.city && !f.elements.city.value) f.elements.city.value = i.city; } upd(); };
  f.oninput = upd; upd(); f.onsubmit = ev => { ev.preventDefault(); saveProduct(id); };
}
function saveProduct(id) { const f = $('#fProd'); if (!f.reportValidity()) return; const v = Object.fromEntries(new FormData(f)); let p = id ? byId(S.products, id) : { id: uid() }; Object.assign(p, v); if (!id) S.products.push(p); save(); closeLayer(); toast('Producto guardado'); render(); }
function instForm(id, inline) {
  const i = id ? byId(S.institutions, id) : { type: 'Escuela de idiomas', country: 'Canadá' };
  modal(`<h3>${id ? 'Editar institución' : 'Nueva institución'}</h3><p class="small muted" style="margin:0 0 14px">Escuela, universidad o college aliado</p><form id="fInst" class="form">
    <div class="fld full"><label>Nombre *</label><input class="input" name="name" required value="${esc(i.name)}"></div>
    <div class="fld"><label>Tipo</label><select class="select" name="type">${['Escuela de idiomas', 'Universidad', 'College', 'Instituto técnico', 'Colegio / High school', 'Proveedor de servicios'].map(o => `<option ${i.type === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div class="fld"><label>% comisión habitual</label><input class="input" type="number" min="0" max="100" step="any" name="pct" value="${esc(i.pct)}"></div>
    <div class="fld"><label>País</label><select class="select" name="country">${Object.keys(COUNTRIES).map(c => `<option ${i.country === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
    <div class="fld"><label>Ciudad</label><input class="input" name="city" value="${esc(i.city)}"></div>
    <div class="fld"><label>Contacto</label><input class="input" name="contact" value="${esc(i.contact)}"></div>
    <div class="fld"><label>Correo</label><input class="input" name="email" value="${esc(i.email)}"></div></form>
    <div style="display:flex;gap:10px;margin-top:18px">${id ? `<button class="btn danger" data-act="del-inst" data-id="${id}">${ic('trash')}</button>` : ''}<div style="flex:1"></div><button class="btn" data-close>Cancelar</button><button class="btn pri" data-act="save-inst" data-id="${id || ''}" data-inline="${inline ? 1 : ''}">${ic('check')}Guardar</button></div>`);
}

/* ---- ASESORES ---- */
R.asesores = () => {
  const E = enrich().filter(e => e.c.status !== 'Cancelado'); const r = range();
  const head = `<div class="toolbar"><span class="muted small">Ventas y comisiones del periodo seleccionado arriba. Las comisiones se causan a medida que el estudiante paga.</span><div style="margin-left:auto"><button class="btn pri" data-act="new-adv">${ic('plus')}Nuevo asesor</button></div></div>`;
  if (!S.advisors.length) return head + emptyBlock('Sin asesores', 'Agrega a tu equipo comercial con su porcentaje de comisión.', 'new-adv', 'Nuevo asesor');
  const stats = S.advisors.map(a => { const all = E.filter(e => e.s.advisorId === a.id), per = all.filter(e => inR(e.s.saleDate, r)); return { a, n: per.length, ventas: sum(per, e => e.c.total), util: sum(per, e => e.c.profit), com: sum(per, e => e.c.commission), earned: sum(all, e => e.c.comEarned), paid: sum(all, e => e.c.comPaid), due: sum(all, e => e.c.comDue) }; }).sort((x, y) => y.ventas - x.ventas);
  return head + `<div class="cards3">${stats.map((x, i) => `<article class="panel pcard reveal tilt" data-act="edit-adv" data-id="${x.a.id}"><div class="who">${av(x.a.name, 48)}<div><b style="font:600 16px var(--fd)">${esc(x.a.name)}</b><small>${pct(numRaw(x.a.pct), 1)} sobre ${x.a.basis === 'venta' ? 'la venta' : 'la utilidad'}${x.a.active === 'no' ? ' · inactivo' : ''}</small></div>${i === 0 && x.ventas ? `<span class="pill" style="--pc:255,194,75;margin-left:auto">Top</span>` : ''}</div>
    <div class="meta"><div>Ventas<b>${x.n} · ${compact(x.ventas)}</b></div><div>Utilidad generada<b>${compact(x.util)}</b></div><div>Comisión periodo<b>${compact(x.com)}</b></div></div>
    <div class="meta" style="border-top:0;margin-top:0;padding-top:4px"><div>Causado total<b>${compact(x.earned)}</b></div><div>Pagado<b>${compact(x.paid)}</b></div><div>Por pagar<b style="color:${x.due > 1 ? 'var(--warn)' : 'var(--ok)'}">${compact(x.due)}</b></div></div></article>`).join('')}</div>
    <section class="panel reveal" style="margin-top:18px"><div class="panel-h"><div><h3>Ranking de ventas del periodo</h3></div></div>${hbars(stats.map(x => ({ name: x.a.name, value: x.ventas })), compact, C().vio, C().sky)}</section>`;
};
function advForm(id) {
  const a = id ? byId(S.advisors, id) : { basis: 'utilidad', active: 'si' };
  modal(`<h3>${id ? 'Editar asesor' : 'Nuevo asesor'}</h3><p class="small muted" style="margin:0 0 14px">Este porcentaje se sugiere al registrar cada venta</p><form id="fAdv" class="form">
    <div class="fld full"><label>Nombre *</label><input class="input" name="name" required value="${esc(a.name)}"></div>
    <div class="fld"><label>% de comisión</label><input class="input" type="number" min="0" max="100" step="any" name="pct" value="${esc(a.pct)}"></div>
    <div class="fld"><label>Se calcula sobre</label><select class="select" name="basis"><option value="utilidad" ${a.basis !== 'venta' ? 'selected' : ''}>Utilidad de Easy2Go</option><option value="venta" ${a.basis === 'venta' ? 'selected' : ''}>Valor de la venta</option></select></div>
    <div class="fld"><label>Teléfono</label><input class="input" name="phone" value="${esc(a.phone)}"></div>
    <div class="fld"><label>Estado</label><select class="select" name="active"><option value="si" ${a.active !== 'no' ? 'selected' : ''}>Activo</option><option value="no" ${a.active === 'no' ? 'selected' : ''}>Inactivo</option></select></div></form>
    <div style="display:flex;gap:10px;margin-top:18px">${id ? `<button class="btn danger" data-act="del-adv" data-id="${id}">${ic('trash')}</button>` : ''}<div style="flex:1"></div><button class="btn" data-close>Cancelar</button><button class="btn pri" data-act="save-adv" data-id="${id || ''}">${ic('check')}Guardar</button></div>`);
}

/* ---- GASTOS ---- */
R.gastos = () => {
  const r = range(); const list = S.expenses.filter(x => inR(x.date, r)).sort((a, b) => b.date.localeCompare(a.date)); const tot = sum(list, x => numRaw(x.amount));
  const head = `<div class="toolbar"><span class="muted small">Costos operativos de la agencia (no incluye giros a instituciones ni comisiones, que se manejan en cada venta).</span><div style="margin-left:auto"><button class="btn pri" data-act="new-exp">${ic('plus')}Nuevo gasto</button></div></div>`;
  if (!S.expenses.length) return head + emptyBlock('Sin gastos registrados', 'Registra pauta, nómina, arriendo, ferias… para saber cuánto cuesta operar y cuál es la utilidad real.', 'new-exp', 'Registrar gasto');
  const byCat = EXP_CATS.map((c, i) => ({ name: c, color: EXP_COL[i], value: sum(list.filter(x => x.category === c), x => numRaw(x.amount)) })).filter(x => x.value);
  return head + `<div class="grid">
    <section class="panel c4 reveal"><div class="panel-h"><div><h3>¿En qué se va el dinero?</h3><p>Total ${money(tot)} en el periodo</p></div></div><div class="donut-wrap" style="grid-template-columns:1fr;justify-items:center">${donut(byCat, { label: 'Gastos' })}<div class="dl" style="width:100%">${byCat.sort((a, b) => b.value - a.value).map(c => `<div><i style="--c:${c.color}"></i><span>${c.name}</span><b>${compact(c.value)}</b></div>`).join('')}</div></div></section>
    <section class="panel c8 reveal"><div class="panel-h"><div><h3>Gastos por mes</h3></div></div><div class="fig" id="expChart" style="min-height:300px"></div></section>
    <div class="c12 tbl-wrap reveal"><table><thead><tr><th>Fecha</th><th>Categoría</th><th>Descripción</th><th class="n">Valor</th><th></th></tr></thead><tbody>${list.map(x => `<tr class="click" data-act="edit-exp" data-id="${x.id}"><td style="white-space:nowrap">${fdate(x.date)}</td><td><span class="pill" style="--pc:${hexRgb(EXP_COL[Math.max(0, EXP_CATS.indexOf(x.category))])}">${esc(x.category)}</span></td><td>${esc(x.desc)}</td><td class="n"><b>${money(x.amount)}</b></td><td class="n muted">${ic('edit')}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Sin gastos en este periodo.</td></tr>'}</tbody></table></div></div>`;
};
AFTER.gastos = el => { const f = $('#expChart', el); if (!f) return; const keys = monthKeys(range(), enrich()); lineChart(f, { type: 'bar', labels: keys.map(mlabel), series: [{ name: 'Gastos', color: C().or, values: keys.map(k => sum(S.expenses.filter(x => mkey(x.date) === k), x => numRaw(x.amount))) }] }); };
function expForm(id) {
  const x = id ? byId(S.expenses, id) : { date: TODAY(), category: EXP_CATS[0] };
  modal(`<h3>${id ? 'Editar gasto' : 'Nuevo gasto'}</h3><form id="fExp" class="form" style="margin-top:14px">
    <div class="fld"><label>Fecha *</label><input class="input" type="date" name="date" required value="${esc(x.date)}"></div>
    <div class="fld"><label>Valor (COP) *</label><input class="input" type="number" min="0" step="any" name="amount" required value="${esc(x.amount)}"></div>
    <div class="fld full"><label>Categoría</label><select class="select" name="category">${EXP_CATS.map(c => `<option ${x.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
    <div class="fld full"><label>Descripción</label><input class="input" name="desc" value="${esc(x.desc)}" placeholder="Ej. Pauta Instagram noviembre"></div></form>
    <div style="display:flex;gap:10px;margin-top:18px">${id ? `<button class="btn danger" data-act="del-exp" data-id="${id}">${ic('trash')}</button>` : ''}<div style="flex:1"></div><button class="btn" data-close>Cancelar</button><button class="btn pri" data-act="save-exp" data-id="${id || ''}">${ic('check')}Guardar</button></div>`);
}

/* ---- INFORMES ---- */
R.informes = () => {
  const E = enrich().filter(e => e.c.status !== 'Cancelado'); const r = range(); const sold = E.filter(e => inR(e.s.saleDate, r));
  if (!sold.length && !S.expenses.length) return emptyBlock('Aún no hay datos en este periodo', 'Cambia el periodo arriba o registra ventas para ver la analítica.', 'new-sale', 'Registrar venta');
  const ventas = sum(sold, e => e.c.total), gan = sum(sold, e => e.c.profit), com = sum(sold, e => e.c.commission), gas = sum(S.expenses.filter(x => inR(x.date, r)), x => numRaw(x.amount)); const neta = gan - com - gas;
  const paidF = sold.filter(e => e.c.daysToPay != null); const avgPay = paidF.length ? sum(paidF, e => e.c.daysToPay) / paidF.length : null;
  const withLead = sold.filter(e => e.c.lead != null && e.c.lead >= 0); const avgLead = withLead.length ? sum(withLead, e => e.c.lead) / withLead.length : null;
  const cancelled = enrich().filter(e => e.s.cancelled && inR(e.s.saleDate, r)).length;
  const agg = (arr, key, name) => Object.values(groupBy(arr, key)).map(g => { const pf = g.filter(e => e.c.daysToPay != null); const ld = g.filter(e => e.c.lead != null && e.c.lead >= 0); return { name: name(g[0]), n: g.length, ventas: sum(g, e => e.c.total), gan: sum(g, e => e.c.profit), net: sum(g, e => e.c.net), cob: sum(g, e => e.c.paid), pay: pf.length ? Math.round(sum(pf, e => e.c.daysToPay) / pf.length) : null, lead: ld.length ? Math.round(sum(ld, e => e.c.lead) / ld.length) : null, color: g[0].cat.color }; }).sort((a, b) => b.net - a.net);
  const byCat = agg(sold, e => e.cat.id, g => g.cat.name), byProd = agg(sold, e => e.s.productId, g => g.p.name || 'Sin producto'), byCountry = agg(sold, e => e.p.country || 'Otro', g => g.p.country || 'Otro'), bySrc = agg(sold, e => e.s.source || 'Otro', g => g.s.source || 'Otro'), byAdv = agg(sold, e => e.s.advisorId || '-', g => g.adv?.name || 'Sin asesor'), byInst = agg(sold, e => e.inst.id || '-', g => g.inst.name || 'Sin institución');
  const expCat = EXP_CATS.map(c => ({ name: c, v: sum(S.expenses.filter(x => inR(x.date, r) && x.category === c), x => numRaw(x.amount)) })).sort((a, b) => b.v - a.v);
  const slow = byCat.filter(x => x.pay != null).sort((a, b) => b.pay - a.pay)[0]; const bestMargin = byProd.slice().sort((a, b) => (b.gan / b.ventas || 0) - (a.gan / a.ventas || 0))[0];
  const insights = [
    byCat[0] && ['trend', 'Lo que más genera', `<b>${esc(byCat[0].name)}</b> deja ${compact(byCat[0].net)} de utilidad neta (${pct(gan - com > 0 ? byCat[0].net / (gan - com) * 100 : 0)} de la utilidad tras comisiones).`],
    byProd[0] && ['star', 'Producto estrella', `<b>${esc(byProd[0].name)}</b>: ${byProd[0].n} ventas, ${compact(byProd[0].net)} netos.`],
    expCat[0]?.v && ['receipt', 'Donde más se gasta', `<b>${esc(expCat[0].name)}</b> con ${compact(expCat[0].v)} (${pct(gas ? expCat[0].v / gas * 100 : 0)} de los gastos).`],
    slow && ['clock', 'Cobro más lento', `<b>${esc(slow.name)}</b> tarda en promedio <b>${slow.pay} días</b> en pagarse completo.`],
    bestMargin && ['spark', 'Mejor margen', `<b>${esc(bestMargin.name)}</b> deja ${pct(bestMargin.gan / bestMargin.ventas * 100, 1)} de cada peso vendido.`],
    bySrc[0] && ['users', 'Mejor canal', `<b>${esc(bySrc[0].name)}</b> trae ${bySrc[0].n} matrículas y ${compact(bySrc[0].ventas)} en ventas.`]
  ].filter(Boolean);
  const tbl = (rows, first) => `<div class="tbl-wrap"><table><thead><tr><th>${first}</th><th class="n">Ventas #</th><th class="n">Vendido</th><th class="n">Ganancia</th><th class="n">Margen</th><th class="n">Utilidad neta</th><th class="n">Cobrado</th><th class="n">Días en pagar</th><th class="n">Anticipación</th></tr></thead><tbody>${rows.map(x => `<tr><td><b>${esc(x.name)}</b></td><td class="n">${x.n}</td><td class="n">${money(x.ventas)}</td><td class="n">${money(x.gan)}</td><td class="n">${pct(x.ventas ? x.gan / x.ventas * 100 : 0, 1)}</td><td class="n"><b>${money(x.net)}</b></td><td class="n">${pct(x.ventas ? x.cob / x.ventas * 100 : 0)}</td><td class="n">${x.pay != null ? x.pay + ' d' : '—'}</td><td class="n">${x.lead != null ? x.lead + ' d' : '—'}</td></tr>`).join('')}</tbody></table></div>`;
  return `<div class="toolbar"><span class="muted small">Periodo: ${$('#period').selectedOptions[0].text} · ${sold.length} ventas analizadas${cancelled ? ` · ${cancelled} canceladas excluidas` : ''}</span><div style="margin-left:auto;display:flex;gap:8px"><button class="btn" data-act="csv-sales">${ic('down')}Exportar ventas (CSV)</button></div></div>
  <div class="grid">
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Estado de resultados del periodo</h3><p>De lo vendido a lo que realmente queda</p></div></div><div class="fig" id="pnl" style="min-height:230px"></div></section>
  ${kpi('Días promedio en pagar', avgPay ?? 0, 'clock', '79,195,247', avgPay == null ? 'Aún no hay ventas pagadas al 100%' : `Sobre ${paidF.length} ventas pagadas completas`, '', 0).replace(/data-count="([\d.]+)"/, 'data-count="$1" data-fmt="int"')}
  ${kpi('Anticipación de compra', avgLead ?? 0, 'plane', '255,122,26', 'Días entre la venta y el viaje', '', 1).replace(/data-count="([\d.]+)"/, 'data-count="$1" data-fmt="int"')}
  ${kpi('Margen bruto', ventas ? gan / ventas * 100 : 0, 'spark', '43,212,154', `Ganancia ${compact(gan)} sobre ${compact(ventas)}`, '', 2).replace(/data-count="([\d.]+)"/, 'data-count="$1" data-fmt="pct"')}
  ${kpi('Margen neto', ventas ? neta / ventas * 100 : 0, 'trend', '156,140,255', `Tras comisiones y gastos: ${compact(neta)}`, '', 3).replace(/data-count="(-?[\d.]+)"/, 'data-count="$1" data-fmt="pct"')}
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Hallazgos automáticos</h3><p>Lo que dicen los números para la reunión</p></div></div><div class="cards3">${insights.map(([i, t, d]) => `<div class="mv" style="grid-template-columns:34px minmax(0,1fr);align-items:start;margin:0"><div class="ic" style="background:rgba(255,122,26,.14);color:var(--or)">${ic(i)}</div><div><div class="small muted">${t}</div><div>${d}</div></div></div>`).join('')}</div></section>
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Rentabilidad por tipo de programa</h3><p>Días en pagar = de la venta al último abono · Anticipación = de la venta al viaje</p></div></div>${tbl(byCat, 'Programa')}</section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Utilidad neta por producto</h3></div></div>${hbars(byProd.slice(0, 10).map(x => ({ name: x.name, value: Math.max(0, x.net), c1: x.color })))}</section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Ventas por país destino</h3></div></div>${hbars(byCountry.map(x => ({ name: x.name, value: x.ventas })).sort((a, b) => b.value - a.value), compact, C().or, C().warn)}</section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>¿De dónde llegan los clientes?</h3><p>Ventas por canal</p></div></div><div class="donut-wrap">${donut(bySrc.map((x, i) => ({ name: x.name, value: x.ventas, color: [C().or, C().sky, C().ok, C().vio, C().warn, C().bad, C().ink2, C().blue, C().ink3][i % 9] })), { label: 'Canales' })}<div class="dl">${bySrc.map((x, i) => `<div><i style="--c:${[C().or, C().sky, C().ok, C().vio, C().warn, C().bad, C().ink2, C().blue, C().ink3][i % 9]}"></i><span>${esc(x.name)} · ${x.n}</span><b>${compact(x.ventas)}</b></div>`).join('')}</div></div></section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Gastos por categoría</h3></div></div>${hbars(expCat.filter(x => x.v).map(x => ({ name: x.name, value: x.v })), compact, C().bad, C().or)}</section>
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Por asesor</h3></div></div>${tbl(byAdv, 'Asesor')}</section>
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Por institución aliada</h3></div></div>${tbl(byInst, 'Institución')}</section>
  </div>`;
};
AFTER.informes = el => {
  const f = $('#pnl', el); if (!f) return; const E = enrich().filter(e => e.c.status !== 'Cancelado'); const r = range(); const sold = E.filter(e => inR(e.s.saleDate, r));
  const ventas = sum(sold, e => e.c.total), inst = sum(sold, e => e.c.cost), gan = sum(sold, e => e.c.profit), com = sum(sold, e => e.c.commission), gas = sum(S.expenses.filter(x => inR(x.date, r)), x => numRaw(x.amount)), neta = gan - com - gas;
  const steps = [['Vendido', ventas, C().sky, 0], ['Para instituciones', -inst, C().ink3, ventas], ['Ganancia Easy2Go', gan, C().or, 0], ['Comisiones asesores', -com, C().vio, gan], ['Gastos operativos', -gas, C().bad, gan - com], ['Utilidad neta', neta, neta >= 0 ? C().ok : C().bad, 0]];
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); f.append(svg);
  const draw = () => { const W = f.clientWidth, H = f.clientHeight; if (!W) return; const T = 26, B = 40, ih = H - T - B; const mx = niceMax(Math.max(1, ventas)); const n = steps.length, bw = Math.min(110, W / n * .62); const y = v => T + ih - ih * Math.max(0, v) / mx;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = steps.map(([lab, v, col, base], i) => { const cx = W * (i + .5) / n; const top = v >= 0 ? base + v : base, bot = v >= 0 ? base : base + v; const y1 = y(top), y2 = y(bot);
      return `<rect x="${cx - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(2, y2 - y1)}" rx="8" fill="${col}" style="transform-box:fill-box;transform-origin:bottom;animation:grow2 .9s cubic-bezier(.2,.8,.2,1) ${i * 110}ms both" data-tip="<b>${esc(lab)}</b><br>${esc(money(v))}"/>${i < n - 1 ? `<line x1="${cx + bw / 2}" x2="${W * (i + 1.5) / n - bw / 2}" y1="${y(v >= 0 ? base + v : base + v)}" y2="${y(v >= 0 ? base + v : base + v)}" stroke="rgba(${C().t},.3)" stroke-dasharray="3 3"/>` : ''}<text x="${cx}" y="${y1 - 8}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${C().ink}" font-family="Sora, Inter, sans-serif">${esc(compact(v))}</text><text x="${cx}" y="${H - 14}" text-anchor="middle" font-size="${W < 600 ? 10 : 12}" fill="${C().ink2}">${esc(W < 600 ? lab.split(' ')[0] : lab)}</text>`; }).join(''); };
  const ro = new ResizeObserver(draw); ro.observe(f); observers.push(ro);
};

/* ---- AJUSTES ---- */
R.ajustes = () => `<div class="grid">
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Tasas de cambio (TRM)</h3><p>Pesos colombianos por 1 unidad de cada moneda. Actualizadas: ${fdate(S.settings.ratesDate)}</p></div></div>
    <form id="fRates" class="form">${CURR.filter(c => c !== 'COP').map(c => `<div class="fld"><label>${c}</label><input class="input" type="number" min="0" step="any" name="${c}" value="${esc(S.settings.rates[c])}"></div>`).join('')}
    <div class="fld full"><label>Nombre de la empresa</label><input class="input" name="company" value="${esc(S.settings.company)}"></div></form>
    <div style="margin-top:16px;display:flex;justify-content:flex-end"><button class="btn pri" data-act="save-rates">${ic('check')}Guardar</button></div>
    <p class="small muted" style="margin-bottom:0">La TRM de Ajustes se usa en ventas que no tienen una TRM propia. Si quieres congelar el valor de una venta, escribe la TRM en esa venta.</p></section>
  <section class="panel c6 reveal"><div class="panel-h"><div><h3>Copia de seguridad</h3><p>Los datos viven en este navegador. Descarga un respaldo con frecuencia.</p></div></div>
    <div style="display:flex;flex-direction:column;gap:10px">
      <button class="btn pri" data-act="export-json">${ic('down')}Descargar respaldo completo (.json)</button>
      <label class="btn" style="cursor:pointer">${ic('up')}Restaurar desde respaldo<input type="file" accept="application/json,.json" id="importFile" hidden></label>
      <button class="btn" data-act="csv-sales">${ic('down')}Exportar ventas a Excel (CSV)</button>
      <button class="btn" data-act="csv-moves">${ic('down')}Exportar movimientos (CSV)</button></div>
    <div class="mv" style="margin-top:16px;grid-template-columns:34px minmax(0,1fr)"><div class="ic" style="background:rgba(79,195,247,.14);color:var(--sky)">${ic('alert')}</div><div class="small">Para pasar los datos a otro computador: descarga el respaldo aquí y en el otro equipo usa <b>Restaurar desde respaldo</b>.</div></div></section>
  <section class="panel c12 reveal"><div class="panel-h"><div><h3>Datos</h3><p>${S.sales.length} ventas · ${S.products.length} productos · ${S.institutions.length} instituciones · ${S.advisors.length} asesores · ${S.expenses.length} gastos</p></div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">${S.demo ? `<button class="btn pri" data-act="clear-demo">${ic('trash')}Borrar datos de ejemplo y empezar con los reales</button>` : `<button class="btn" data-act="load-demo">${ic('spark')}Ver con datos de ejemplo</button>`}<button class="btn" data-act="show-intro">${ic('globe')}Ver presentación</button><button class="btn danger" data-act="wipe">${ic('trash')}Borrar todo</button></div></section></div>`;

/* ================= capas: drawer / modal / paleta ================= */
let layerOpenId = null;
function drawer(html, openId) {
  const L = $('#layer'); const ex = $('.drawer.on', L);
  if (ex) { const sc = ex.querySelector('.drawer-b')?.scrollTop || 0; $('#mstack')?.remove(); ex.innerHTML = html; layerOpenId = openId || null; if (openId) { const b = ex.querySelector('.drawer-b'); if (b) b.scrollTop = sc; } return; }
  L.innerHTML = `<div class="scrim" data-close></div><aside class="drawer" role="dialog" aria-modal="true">${html}</aside>`; layerOpenId = openId || null;
  requestAnimationFrame(() => { $('.scrim', L).classList.add('on'); $('.drawer', L).classList.add('on'); });
}
function modal(html) {
  const L = $('#layer'); const keep = $('.drawer', L); if (keep) { const m = document.createElement('div'); m.id = 'mstack'; m.innerHTML = `<div class="scrim on" data-close-modal style="z-index:62"></div><div class="modal" style="z-index:63" role="dialog" aria-modal="true">${html}</div>`; L.append(m); requestAnimationFrame(() => $('.modal', m).classList.add('on')); return; }
  L.innerHTML = `<div class="scrim" data-close></div><div class="modal" role="dialog" aria-modal="true">${html}</div>`; layerOpenId = null;
  requestAnimationFrame(() => { $('.scrim', L).classList.add('on'); $('.modal', L).classList.add('on'); });
}
function closeModalOnly() { const m = $('#mstack'); if (m) { m.remove(); return true; } return false; }
function closeLayer() { const L = $('#layer'); $$('.scrim,.drawer,.modal,.pal', L).forEach(e => e.classList.remove('on')); setTimeout(() => { if (!$('.on', L)) L.innerHTML = ''; }, 380); layerOpenId = null; }
function confirmBox(text, onOk, okLabel = 'Eliminar') {
  modal(`<h3>¿Seguro?</h3><p class="muted">${text}</p><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px"><button class="btn" data-close-modal data-close>Cancelar</button><button class="btn pri" id="okBtn" style="background:linear-gradient(135deg,#FF7A93,#FF5C7A)">${okLabel}</button></div>`);
  setTimeout(() => { const b = $('#okBtn'); if (b) b.onclick = onOk; }, 30);
}
function palette() {
  const L = $('#layer'); L.innerHTML = `<div class="scrim" data-close></div><div class="pal" role="dialog"><input id="palQ" placeholder="Busca un estudiante, producto o acción…" autocomplete="off"><div class="pal-list" id="palL"></div></div>`;
  requestAnimationFrame(() => { $('.scrim', L).classList.add('on'); $('.pal', L).classList.add('on'); $('#palQ').focus(); });
  const acts = [['Nueva venta', 'plus', () => saleForm()], ['Registrar abono', 'coin', () => pickSaleForPay()], ['Nuevo producto', 'box', () => productForm()], ['Nueva institución', 'bank', () => instForm()], ['Nuevo asesor', 'star', () => advForm()], ['Nuevo gasto', 'receipt', () => expForm()], ...VIEWS.filter(v => v.id).map(v => ['Ir a ' + v.name, v.icon, () => go(v.id)])];
  let sel = 0, items = [];
  const draw = () => { const q = $('#palQ').value.toLowerCase().trim(); const E = enrich();
    items = [...acts.filter(a => !q || a[0].toLowerCase().includes(q)).map(a => ({ t: a[0], i: a[1], f: a[2], k: 'Acción' })),
      ...(q ? E.filter(e => (e.s.student + ' ' + (e.p.name || '') + ' ' + (e.s.doc || '')).toLowerCase().includes(q)).slice(0, 8).map(e => ({ t: e.s.student, i: 'users', f: () => openSale(e.s.id), k: e.p.name || 'Estudiante' })) : []),
      ...(q ? S.products.filter(p => p.name.toLowerCase().includes(q)).slice(0, 5).map(p => ({ t: p.name, i: 'box', f: () => productForm(p.id), k: 'Producto' })) : [])];
    sel = Math.min(sel, Math.max(0, items.length - 1));
    $('#palL').innerHTML = items.map((x, i) => `<div class="pal-item ${i === sel ? 'on' : ''}" data-pi="${i}">${ic(x.i)}<span>${esc(x.t)}</span><small>${esc(x.k)}</small></div>`).join('') || '<div class="muted small" style="padding:14px">Sin resultados</div>'; };
  const run = i => { const x = items[i]; if (!x) return; L.innerHTML = ''; x.f(); };
  $('#palQ').oninput = () => { sel = 0; draw(); };
  $('#palQ').onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') run(sel); };
  $('#palL').onclick = e => { const it = e.target.closest('[data-pi]'); if (it) run(+it.dataset.pi); };
  draw();
}

/* ================= exportaciones ================= */
function download(name, text, type) { const b = new Blob([text], { type }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
const csvCell = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const toCSV = rows => '﻿' + rows.map(r => r.map(csvCell).join(';')).join('\n');
function csvSales() { const rows = [['Estudiante', 'Documento', 'Teléfono', 'Correo', 'Fuente', 'Asesor', 'Producto', 'Tipo', 'Institución', 'País', 'Fecha venta', 'Inicio', 'Regreso', 'Semanas', 'Estado', 'Moneda', 'Precio', 'TRM', 'Total COP', '% ganancia', 'Ganancia', 'Para institución', 'Comisión asesor', 'Utilidad neta', 'Pagado', 'Saldo', 'Girado institución', 'Comisión pagada', 'Días en pagar']];
  enrich().forEach(({ s, c, p, cat, inst, adv }) => rows.push([s.student, s.doc, s.phone, s.email, s.source, adv?.name, p.name, cat.name, inst.name, p.country, s.saleDate, s.startDate, c.end, c.weeks, c.status, s.currency, s.price, Math.round(c.trm), Math.round(c.total), s.margin, Math.round(c.profit), Math.round(c.cost), Math.round(c.commission), Math.round(c.net), Math.round(c.paid), Math.round(c.balance), Math.round(c.instPaid), Math.round(c.comPaid), c.daysToPay ?? '']));
  download('easy2go-ventas-' + TODAY() + '.csv', toCSV(rows), 'text/csv;charset=utf-8'); toast('Ventas exportadas'); }
function csvMoves() { const rows = [['Fecha', 'Tipo', 'Concepto', 'Detalle', 'Método', 'Valor']]; const K = { in: 'Ingreso', inst: 'Giro institución', com: 'Comisión', exp: 'Gasto' };
  allMoves(enrich()).forEach(m => rows.push([m.date, K[m.kind], m.label, m.who, m.method || '', Math.round(numRaw(m.amount)) * (m.kind === 'in' ? 1 : -1)])); download('easy2go-movimientos-' + TODAY() + '.csv', toCSV(rows), 'text/csv;charset=utf-8'); toast('Movimientos exportados'); }

/* ================= eventos ================= */
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-close-modal]') && closeModalOnly()) return;
  if (t.closest('[data-close]')) { if (closeModalOnly()) return; closeLayer(); return; }
  const g = t.closest('[data-go]'); if (g) { closeLayer(); go(g.dataset.go); return; }
  const cf = t.closest('[data-cf]'); if (cf) { ui.cFilter = cf.dataset.cf; render(); return; }
  const cv = t.closest('[data-cv]'); if (cv) { ui.cView = cv.dataset.cv; try { localStorage.setItem('e2g:cv', ui.cView); } catch (x) {} render(); return; }
  const pt = t.closest('[data-pt]'); if (pt) { ui.pTab = pt.dataset.pt; render(); return; }
  const prt = t.closest('[data-prt]'); if (prt) { ui.prTab = prt.dataset.prt; render(); return; }
  const a = t.closest('[data-act]');
  if (a) { const act = a.dataset.act, id = a.dataset.id || null; if (a.tagName === 'A') e.preventDefault(); e.stopPropagation(); handle(act, id, a); return; }
  const o = t.closest('[data-open]'); if (o) { openSale(o.dataset.open); return; }
});
function handle(act, id, a) {
  const reopen = () => { if (layerOpenId) openSale(layerOpenId); };
  switch (act) {
    case 'new-sale': return saleForm();
    case 'edit-sale': return saleForm(id);
    case 'save-sale': return saveSale(id);
    case 'del-sale': return confirmBox('Se eliminará la venta y todos sus pagos registrados. No se puede deshacer.', () => { S.sales = S.sales.filter(s => s.id !== id); save(); closeLayer(); toast('Venta eliminada'); render(); });
    case 'toggle-cancel': { const s = byId(S.sales, id); s.cancelled = !s.cancelled; save(); toast(s.cancelled ? 'Venta marcada como cancelada' : 'Venta reactivada'); render(); return openSale(id); }
    case 'new-pay-pick': return pickSaleForPay();
    case 'add-mv': { closeModalOnly(); return mvForm(a.dataset.kind, a.dataset.sid); }
    case 'save-mv': { const f = $('#fMv'); if (!f.reportValidity()) return; const v = Object.fromEntries(new FormData(f)); const s = byId(S.sales, a.dataset.sid); (s[a.dataset.kind] = s[a.dataset.kind] || []).push({ id: uid(), amount: numRaw(v.amount), date: v.date, method: v.method, note: v.note.trim() }); save();
      const wasDrawer = !!$('.drawer'); closeModalOnly() || closeLayer(); toast('Movimiento registrado'); render(); if (wasDrawer || layerOpenId) setTimeout(() => openSale(s.id), 10); return; }
    case 'del-mv': { const s = byId(S.sales, a.dataset.sid); s[a.dataset.kind] = (s[a.dataset.kind] || []).filter(x => x.id !== a.dataset.mid); save(); toast('Movimiento eliminado'); render(); return openSale(s.id); }
    case 'new-product': return productForm();
    case 'edit-product': return productForm(id);
    case 'save-product': return saveProduct(id);
    case 'del-product': { const used = S.sales.some(s => s.productId === id); if (used) return toast('Este producto tiene ventas: no se puede eliminar', 'bad'); return confirmBox('Se eliminará el producto.', () => { S.products = S.products.filter(p => p.id !== id); save(); closeLayer(); toast('Producto eliminado'); render(); }); }
    case 'new-inst': return instForm();
    case 'new-inst-inline': return instForm(null, true);
    case 'edit-inst': return instForm(id);
    case 'save-inst': { const f = $('#fInst'); if (!f.reportValidity()) return; const v = Object.fromEntries(new FormData(f)); let i = id ? byId(S.institutions, id) : { id: uid() }; Object.assign(i, v); if (!id) S.institutions.push(i); save(); toast('Institución guardada');
      if (a.dataset.inline) { closeModalOnly(); const sel = $('#fProd [name=institutionId]'); if (sel) { sel.insertAdjacentHTML('beforeend', `<option value="${i.id}">${esc(i.name)}</option>`); sel.value = i.id; sel.onchange(); } return; } closeLayer(); return render(); }
    case 'del-inst': { if (S.products.some(p => p.institutionId === id)) return toast('Tiene productos asociados: no se puede eliminar', 'bad'); return confirmBox('Se eliminará la institución.', () => { S.institutions = S.institutions.filter(x => x.id !== id); save(); closeLayer(); render(); }); }
    case 'new-adv': return advForm();
    case 'edit-adv': return advForm(id);
    case 'save-adv': { const f = $('#fAdv'); if (!f.reportValidity()) return; const v = Object.fromEntries(new FormData(f)); let x = id ? byId(S.advisors, id) : { id: uid() }; Object.assign(x, v); if (!id) S.advisors.push(x); save(); closeLayer(); toast('Asesor guardado'); return render(); }
    case 'del-adv': { if (S.sales.some(s => s.advisorId === id)) return toast('Tiene ventas asociadas: márcalo como inactivo', 'bad'); return confirmBox('Se eliminará el asesor.', () => { S.advisors = S.advisors.filter(x => x.id !== id); save(); closeLayer(); render(); }); }
    case 'new-exp': return expForm();
    case 'edit-exp': return expForm(id);
    case 'save-exp': { const f = $('#fExp'); if (!f.reportValidity()) return; const v = Object.fromEntries(new FormData(f)); let x = id ? byId(S.expenses, id) : { id: uid() }; Object.assign(x, v, { amount: numRaw(v.amount) }); if (!id) S.expenses.push(x); save(); closeLayer(); toast('Gasto guardado'); return render(); }
    case 'del-exp': return confirmBox('Se eliminará el gasto.', () => { S.expenses = S.expenses.filter(x => x.id !== id); save(); closeLayer(); render(); });
    case 'save-rates': { const v = Object.fromEntries(new FormData($('#fRates'))); CURR.forEach(c => { if (c !== 'COP') S.settings.rates[c] = numRaw(v[c]) || S.settings.rates[c]; }); S.settings.company = v.company || S.settings.company; S.settings.ratesDate = TODAY(); save(); toast('Ajustes guardados'); return render(); }
    case 'export-json': download('easy2go-respaldo-' + TODAY() + '.json', JSON.stringify(S, null, 1), 'application/json'); return toast('Respaldo descargado');
    case 'show-intro': return welcome(true);
    case 'csv-sales': return csvSales();
    case 'csv-moves': return csvMoves();
    case 'load-demo': return confirmBox('Se reemplazarán los datos actuales por datos de ejemplo. Descarga un respaldo antes si tienes información real.', () => { S = demo(); save(); closeLayer(); toast('Datos de ejemplo cargados'); go('panel'); }, 'Cargar ejemplo');
    case 'clear-demo': return confirmBox('Se borrarán todos los datos de ejemplo para empezar a llenar la información real de Easy2Go.', () => { const rates = S.settings; S = blank(); S.settings = rates; save(); closeLayer(); toast('Listo para tus datos reales'); go('productos'); }, 'Borrar ejemplo');
    case 'wipe': return confirmBox('Se borrará TODA la información de este navegador. Descarga un respaldo antes.', () => { S = blank(); save(); closeLayer(); toast('Datos borrados'); go('panel'); }, 'Borrar todo');
  }
}
document.addEventListener('change', e => {
  if (e.target.id === 'cCat') { ui.cCat = e.target.value; render(); }
  if (e.target.id === 'cAdv') { ui.cAdv = e.target.value; render(); }
  if (e.target.id === 'period') render();
  if (e.target.id === 'importFile') { const file = e.target.files[0]; if (!file) return; file.text().then(txt => { try { const d = JSON.parse(txt); if (!d || !Array.isArray(d.sales) || !Array.isArray(d.products)) throw 0; S = Object.assign(blank(), d); save(); toast('Respaldo restaurado'); go('panel'); } catch (x) { toast('El archivo no es un respaldo válido', 'bad'); } }); }
});
let qT; document.addEventListener('input', e => { if (e.target.id === 'cQ') { clearTimeout(qT); const pos = e.target.selectionStart; qT = setTimeout(() => { ui.cQ = e.target.value; render(); const i = $('#cQ'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }, 220); } });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette(); }
  if (e.key === 'Escape') { $('#themePop')?.classList.remove('on'); if (!closeModalOnly()) closeLayer(); }
  if (e.key === 'Enter' && e.target.closest?.('#fMv,#fInst,#fAdv,#fExp') && e.target.tagName === 'INPUT') { e.preventDefault(); $('.modal .btn.pri')?.click(); }
});
$('#searchBtn').onclick = palette; $('#newBtn').onclick = () => saleForm(); $('#menuBtn').onclick = () => toggleMenu(!$('#side').classList.contains('open'));
let tiltEl = null;
document.addEventListener('pointermove', e => {
  const p = e.target.closest?.('.panel'); if (p) { const r = p.getBoundingClientRect(); p.style.setProperty('--mx', (e.clientX - r.left) + 'px'); p.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
  const t = e.target.closest?.('.tilt'); if (tiltEl && tiltEl !== t) { tiltEl.style.transform = ''; tiltEl = null; }
  if (t && !t.classList.contains('reveal') && e.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const r = t.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = `perspective(800px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateY(-4px)`; tiltEl = t; }
});
document.addEventListener('pointerleave', () => { if (tiltEl) { tiltEl.style.transform = ''; tiltEl = null; } });
document.addEventListener('click', e => { const sw = e.target.closest('[data-theme-id]'); if (sw) { setTheme(sw.dataset.themeId, e.clientX, e.clientY); return; } if (e.target.closest('#themeBtn')) { try { localStorage.setItem('e2g:themeSeen', '1'); } catch (x) {} e.target.closest('#themeBtn').classList.remove('nudge'); themePop(); return; } const tp = $('#themePop'); if (tp && tp.classList.contains('on') && !e.target.closest('#themePop')) tp.classList.remove('on'); }, true);
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== current) go(h); });

/* ================= datos de ejemplo ================= */
function demo() {
  const d = blank(); d.demo = true; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const pick = a => a[Math.floor(rnd() * a.length)];
  const inst = [['Maple Language Institute', 'Escuela de idiomas', 'Canadá', 'Toronto', 30], ['Liffey English College', 'Escuela de idiomas', 'Irlanda', 'Dublín', 25], ['Harbour Coast College', 'College', 'Australia', 'Sídney', 30], ['Universidad Atlántica Europea', 'Universidad', 'España', 'Madrid', 15], ['Thames Business School', 'Universidad', 'Reino Unido', 'Londres', 18], ['Valletta Sun Languages', 'Escuela de idiomas', 'Malta', 'La Valeta', 28], ['Northern Lakes College', 'College', 'Canadá', 'Vancouver', 20]].map(([name, type, country, city, pct]) => ({ id: uid(), name, type, country, city, pct, contact: '', email: '' }));
  d.institutions = inst;
  const P = [['Inglés general 24 semanas', 'idiomas', 0, 'CAD', 9800, 30, 24], ['Inglés + trabajo 25 semanas', 'idiomas', 1, 'EUR', 6900, 25, 25], ['Inglés intensivo 12 semanas', 'idiomas', 5, 'EUR', 3900, 28, 12], ['Inglés general 24 semanas', 'idiomas', 2, 'AUD', 11200, 30, 24], ['Diploma en Business Management', 'college', 6, 'CAD', 17500, 20, 104], ['Pregrado en Administración Internacional', 'pregrado', 3, 'EUR', 9200, 15, 208], ['MBA internacional', 'posgrado', 4, 'GBP', 19500, 18, 52], ['Certificado en Marketing Digital', 'college', 2, 'AUD', 14800, 25, 52], ['Campamento de verano inglés', 'vacacional', 0, 'CAD', 4200, 22, 4]]
    .map(([name, category, ii, currency, price, margin, weeks]) => ({ id: uid(), name, category, institutionId: inst[ii].id, country: inst[ii].country, city: inst[ii].city, currency, price, margin, weeks, notes: '' }));
  d.products = P;
  d.advisors = [['Laura Gómez', 35, 'utilidad'], ['Andrés Rojas', 30, 'utilidad'], ['Camila Duarte', 4, 'venta']].map(([name, pct, basis]) => ({ id: uid(), name, pct, basis, active: 'si', phone: '' }));
  const names = ['Valentina Ríos', 'Santiago Herrera', 'Mariana López', 'Juan Pablo Castro', 'Daniela Moreno', 'Sebastián Ortiz', 'Isabella Vargas', 'Nicolás Pardo', 'Gabriela Suárez', 'Mateo Jiménez', 'Sofía Ramírez', 'Alejandro Torres', 'Laura Benítez', 'Felipe Cárdenas', 'Natalia Rueda', 'Tomás Acosta', 'Paula Andrea Mejía', 'David Salazar', 'Carolina Pineda', 'Samuel Quintero', 'Juliana Restrepo', 'Martín Guzmán', 'Antonia Zapata', 'Emilio Navarro', 'Manuela Osorio', 'Esteban Duque', 'Luciana Peña', 'Andrés Felipe Vélez', 'María José Arango', 'Simón Escobar', 'Valeria Cortés', 'Julián Bermúdez', 'Catalina Rincón', 'Jerónimo Franco', 'Sara Montoya', 'Diego Alzate', 'Ana Sofía Lozano', 'Kevin Murillo'];
  const t = new Date();
  names.forEach((name, k) => { const p = k < 4 ? P[k % 3] : pick(P); const adv = pick(d.advisors); const back = k === 26 ? 4 : Math.floor(rnd() * 420) + 5; const sale = new Date(t); sale.setDate(sale.getDate() - back);
    const saleDate = iso(sale); const lead = 40 + Math.floor(rnd() * 130); const startDate = addDays(saleDate, lead); const n = pick([1, 2, 3, 4, 6]);
    const s = { id: uid(), student: name, doc: String(1000000000 + Math.floor(rnd() * 99999999)), phone: '3' + String(Math.floor(100000000 + rnd() * 899999999)), email: name.split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + '@correo.com', city: pick(['Bogotá', 'Bogotá', 'Medellín', 'Cali', 'Chía', 'Bucaramanga']), source: pick(['Instagram', 'Instagram', 'Referido', 'WhatsApp', 'Feria / Evento', 'Meta Ads', 'TikTok']),
      advisorId: adv.id, advPct: adv.pct, advBasis: adv.basis, productId: p.id, saleDate, stage: pick(['Inscrito', 'Admisión', 'Visa en trámite', 'Visa aprobada']), startDate, weeks: p.weeks, currency: p.currency, price: p.price, trm: '', margin: p.margin, planN: n, planFirst: saleDate, notes: '', payments: [], instPayments: [], comPayments: [] };
    const c = calc(s); const rows = plan(s, c); rows.forEach(r => { if (r.date <= TODAY() && (diffDays(r.date, TODAY()) > 75 ? rnd() < .97 : rnd() < .8)) s.payments.push({ id: uid(), date: addDays(r.date, Math.floor(rnd() * 12)) > TODAY() ? TODAY() : addDays(r.date, Math.floor(rnd() * 12)), amount: Math.round(r.amount), method: pick(METHODS.slice(0, 3)), note: '' }); });
    const c2 = calc(s); if (c2.paidPct > 60 && s.startDate <= addDays(TODAY(), 45)) s.instPayments.push({ id: uid(), date: addDays(s.startDate, -30) > TODAY() ? TODAY() : addDays(s.startDate, -30), amount: Math.round(c2.cost * (c2.paidPct >= 99 ? 1 : .6)), method: 'Transferencia', note: 'Giro internacional' });
    if (c2.comEarned > 0 && rnd() < .7) s.comPayments.push({ id: uid(), date: addDays(saleDate, 30) > TODAY() ? TODAY() : addDays(saleDate, 30), amount: Math.round(c2.comEarned * .8), method: 'Transferencia', note: '' });
    if (k === 25) s.cancelled = true; if (k === 26) { s.stage = 'Asesoría'; s.payments = []; s.instPayments = []; s.comPayments = []; }
    d.sales.push(s); });
  for (let m = 13; m >= 0; m--) { const base = iso(new Date(t.getFullYear(), t.getMonth() - m, 3));
    [['Marketing y pauta', 'Pauta Instagram y Meta', 1200000, 700000], ['Nómina y honorarios', 'Honorarios equipo', 3800000, 300000], ['Arriendo y oficina', 'Arriendo oficina', 1900000, 0], ['Software y herramientas', 'CRM, Canva, WhatsApp Business', 320000, 100000]].forEach(([category, desc, v, var_]) => d.expenses.push({ id: uid(), date: base, category, desc, amount: Math.round(v + rnd() * var_) }));
    if (m % 4 === 1) d.expenses.push({ id: uid(), date: addDays(base, 12), category: 'Ferias y eventos', desc: 'Stand feria de educación internacional', amount: 2800000 }); }
  return d;
}

/* ================= bienvenida / presentación ================= */
function devicesHTML() {
  return `<div class="stage" id="stage"><div class="devs" id="devs">
    <div class="laptop"><div class="lid"><div class="scr"><div class="mu"><div class="ms"><i></i><i class="on"></i><i></i><i></i><i></i><i></i></div>
      <div class="mm"><div style="display:flex;justify-content:space-between;align-items:center;font:700 clamp(7px,1vw,13px) Sora,Inter,sans-serif">Panel<span style="width:22%;height:9px;border-radius:5px;background:#FF7A1A"></span></div>
      <div class="kp"><div>Ventas<b>$1.025 M</b></div><div>Cobrado<b>$947 M</b></div><div>Utilidad<b>$163 M</b></div><div>Por cobrar<b>$342 M</b></div></div>
      <div class="row2"><div class="card"><span class="lbl">Flujo mensual</span><div class="bars">${[55, 80, 45, 95, 65, 88, 72, 100].map((h, i) => `<i style="height:${h}%;animation-delay:${i * .18}s"></i>`).join('')}</div><svg class="ln" viewBox="0 0 200 80" preserveAspectRatio="none"><path d="M0 60 C25 20 45 70 70 40 S120 10 140 30 S180 5 200 15" fill="none" stroke="#2BD49A" stroke-width="2.5"/></svg></div>
      <div class="card"><span class="lbl">Destinos</span><div class="mglobe"><svg viewBox="0 0 100 100"><path d="M30 65 Q45 20 72 30" fill="none" stroke="#FFA25A" stroke-width="1.6"/><path d="M30 65 Q55 35 80 55" fill="none" stroke="#FFA25A" stroke-width="1.6"/><path d="M30 65 Q40 40 55 25" fill="none" stroke="#4FC3F7" stroke-width="1.6"/><circle cx="30" cy="65" r="3" fill="#4FC3F7"/><circle cx="72" cy="30" r="2.5" fill="#FF7A1A"/><circle cx="80" cy="55" r="2.5" fill="#FF7A1A"/><circle cx="55" cy="25" r="2.5" fill="#FF7A1A"/></svg></div></div></div></div></div></div></div><div class="base"></div></div>
    <div class="phone"><div class="pscr"><div class="isl"></div><div class="pu"><div class="ph">Estudiantes<i></i></div>
      <div class="ppass"><div class="rt"><span>BOG</span><span class="dash"><i></i></span><span>YYZ</span></div><div class="sm">Valentina · Inglés 24 semanas · sale 14 dic</div></div>
      <div class="ringw"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="17" fill="none" stroke="rgba(148,178,255,.15)" stroke-width="5"/><circle class="a" cx="22" cy="22" r="17" fill="none" stroke="#2BD49A" stroke-width="5" stroke-linecap="round" transform="rotate(-90 22 22)"/></svg><div class="sm" style="margin:0">Pagado<br><b style="font-size:clamp(8px,1.1vw,14px);color:#fff">$9,8 M</b></div></div>
      ${[['#2BD49A', 'Abono recibido', '+$2,0 M'], ['#FF7A1A', 'Despega en 11 días', 'MAD'], ['#9C8CFF', 'Comisión causada', '$480 mil']].map((x, i) => `<div class="li" style="--c:${x[0]};--k:${i}"><i></i><span>${x[1]}</span><b>${x[2]}</b></div>`).join('')}
    </div></div></div>
    <div class="w-badge wb1"><b>100%</b>en computador y celular</div><div class="w-badge wb2"><b>En vivo</b>pagos, viajes y comisiones</div>
    <div class="shadow3d"></div></div></div>`;
}
function welcome(showOnly) {
  const w = document.createElement('div'); w.className = 'welcome';
  const words = 'Toda la operación de Easy2Go en una sola cabina'.split(' ');
  w.innerHTML = `<canvas></canvas><div class="w-grid"><div class="w-card"><div class="brand-mark"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3 3-3 15 0 18M12 3c3 3 3 15 0 18"/></svg></div>
  <h1>${words.map((x, i) => `<span class="word" style="--d:${200 + i * 90}ms">${x === 'Easy2Go' ? '<em class="hl">Easy2Go</em>' : x}</span>`).join(' ')}</h1>
  <p class="word" style="--d:1100ms">Estudiantes, abonos, giros a instituciones, comisiones de asesores, temporadas de viaje y la analítica que necesitas para decidir. Desde el computador o el celular.</p>
  <div class="w-feats word" style="--d:1200ms">${['Globo 3D en vivo', 'Cartera y cuotas', 'Comisiones automáticas', 'Temporadas de viaje', 'Informes de rentabilidad'].map(x => `<span>${x}</span>`).join('')}</div>
  <div class="w-actions word" style="--d:1300ms">${showOnly ? `<button class="btn pri" id="wClose">${ic('check')}Entrar a la plataforma</button>` : `<button class="btn pri" id="wDemo">${ic('spark')}Explorar con datos de ejemplo</button><button class="btn" id="wReal">${ic('plus')}Empezar con mis datos</button>`}</div></div>
  ${devicesHTML()}</div>`;
  document.body.append(w); document.body.style.overflow = 'hidden';
  const cv = $('canvas', w), ctx = cv.getContext('2d'); const stars = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() })); let run = true;
  const arcs = Array.from({ length: 7 }, (_, i) => ({ a: Math.random() * Math.PI * 2, s: .4 + Math.random() * .5, o: i / 7 }));
  const frame = now => { if (!run) return; const W = cv.width = innerWidth, H = cv.height = innerHeight; ctx.clearRect(0, 0, W, H); const t = now / 1000;
    stars.forEach(s => { ctx.fillStyle = `rgba(180,210,255,${.2 + s.z * .6 * (0.6 + 0.4 * Math.sin(t * 2 + s.x * 20))})`; ctx.fillRect(s.x * W, s.y * H, 1.5 * s.z + .5, 1.5 * s.z + .5); });
    const cx = W / 2, cy = H * 1.25, R = Math.max(W, H) * .62; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); const g = ctx.createRadialGradient(cx, cy - R, R * .2, cx, cy, R); g.addColorStop(0, 'rgba(47,107,255,.3)'); g.addColorStop(1, 'rgba(10,30,80,.05)'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(79,195,247,.3)'; ctx.lineWidth = 1.5; ctx.stroke();
    arcs.forEach(a => { const p = (t * .18 * a.s + a.o) % 1; const x0 = cx + Math.cos(Math.PI * 1.5 - .5 + a.a * .15) * R, y0 = cy + Math.sin(Math.PI * 1.5 - .5 + a.a * .15) * R; const x1 = x0 + 260 + a.a * 40, y1 = y0 + 30; const mx = (x0 + x1) / 2, my = y0 - 180 - a.a * 20;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.strokeStyle = 'rgba(255,162,90,.22)'; ctx.setLineDash([4, 6]); ctx.stroke(); ctx.setLineDash([]);
      const q = p, bx = (1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * mx + q * q * x1, by = (1 - q) * (1 - q) * y0 + 2 * (1 - q) * q * my + q * q * y1; ctx.beginPath(); ctx.arc(bx, by, 3, 0, Math.PI * 2); ctx.fillStyle = '#FF7A1A'; ctx.shadowColor = '#FF7A1A'; ctx.shadowBlur = 16; ctx.fill(); ctx.shadowBlur = 0; });
    requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  // parallax 3D con mouse o inclinación del teléfono
  const devs = $('#devs', w); let ready = false; setTimeout(() => { ready = true; devs.style.animation = 'none'; }, 1950);
  const tilt = (x, y) => { if (ready) devs.style.transform = `rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`; };
  w.addEventListener('pointermove', e => tilt(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5));
  const ori = e => { if (e.gamma != null) tilt(Math.max(-1, Math.min(1, e.gamma / 30)) * .5, Math.max(-1, Math.min(1, (e.beta - 40) / 40)) * .5); };
  addEventListener('deviceorientation', ori);
  const leave = (data) => { if (data) { S = data; save(); } w.classList.add('w-out'); removeEventListener('deviceorientation', ori); setTimeout(() => { run = false; w.remove(); document.body.style.overflow = ''; }, 850);
    if (data) { go(data.demo ? 'panel' : 'productos'); if (!data.demo) setTimeout(() => toast('Empieza creando tus productos e instituciones'), 900); } };
  if (showOnly) $('#wClose', w).onclick = () => leave(null);
  else { $('#wDemo', w).onclick = () => leave(demo()); $('#wReal', w).onclick = () => leave(blank()); }
}

/* ================= navegación móvil ================= */
function mobileNav() {
  const n = document.createElement('nav'); n.className = 'bnav'; n.setAttribute('aria-label', 'Navegación');
  const items = [['panel', 'home', 'Panel'], ['clientes', 'users', 'Estudiantes'], ['__new', 'plus', 'Venta'], ['pagos', 'wallet', 'Pagos'], ['__menu', 'grid', 'Más']];
  n.innerHTML = items.map(([id, icn, lab]) => `<button data-bn="${id}" class="${id === '__new' ? 'bn-new' : ''}">${ic(icn)}<span>${lab}</span></button>`).join('');
  document.body.append(n);
  const sc = document.createElement('div'); sc.className = 'side-scrim'; $('.app').append(sc);
  sc.onclick = () => toggleMenu(false);
  n.onclick = e => { const b = e.target.closest('[data-bn]'); if (!b) return; const id = b.dataset.bn; if (id === '__new') return saleForm(); if (id === '__menu') return toggleMenu(true); go(id); };
}
function toggleMenu(open) { $('#side').classList.toggle('open', open); document.body.classList.toggle('menu-open', open); }
function syncBnav() { $$('.bnav [data-bn]').forEach(b => b.classList.toggle('on', b.dataset.bn === current)); }
// deslizar para cerrar menú y paneles
let sw0 = null;
document.addEventListener('touchstart', e => { const t = e.touches[0]; sw0 = { x: t.clientX, y: t.clientY, el: e.target }; }, { passive: true });
document.addEventListener('touchend', e => { if (!sw0) return; const t = e.changedTouches[0]; const dx = t.clientX - sw0.x, dy = t.clientY - sw0.y; const el = sw0.el; sw0 = null;
  if (Math.abs(dx) < 70 || Math.abs(dy) > 60 || el.closest?.('.tbl-wrap,.gantt,.chips,.ticker,input,textarea,select')) return;
  if (dx < 0 && document.body.classList.contains('menu-open')) return toggleMenu(false);
  if (dx > 0 && el.closest?.('.drawer') && !$('#mstack')) return closeLayer();
  if (dx > 0 && sw0 === null && (t.clientX - dx) < 24 && !$('.drawer.on')) return toggleMenu(true);
}, { passive: true });

/* ================= arranque ================= */
try { ui.cView = localStorage.getItem('e2g:cv') || 'cards'; } catch (x) {}
delete document.documentElement.dataset.theme; try { localStorage.removeItem('e2g:theme'); } catch (x) {}
mobileNav();
$('.brand').style.cursor = 'pointer'; $('.brand').title = 'Ver presentación'; $('.brand').onclick = () => welcome(true);
const hasData = load();
if (!hasData) { S = blank(); welcome(); }
const h = location.hash.slice(1); current = VIEWS.some(v => v.id === h) ? h : 'panel'; render();
})();
