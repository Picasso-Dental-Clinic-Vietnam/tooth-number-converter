import {
  parse, parseList, format, formatAll, describe, allTeeth, archIndex, SYSTEMS, SYSTEM_LABELS,
} from './teeth.js';
import { createChart } from './odontogram.js';

/* ---------------- i18n ---------------- */
const STR = {
  en: {
    skip: 'Skip to converter', title: 'Tooth Number Converter', inputLabel: 'Type a tooth in any notation',
    numbersMean: 'Bare numbers are', auto: 'Auto', share: 'Share', addToList: '+ Add to list',
    chart: 'Tap a tooth', adult: 'Adult', baby: 'Baby', viewNote: "Dentist's view: the patient's right is on your left.",
    bulk: 'Convert a list', convertTo: 'Convert to', copy: 'Copy', copyCsv: 'Copy table as CSV',
    reference: 'Full reference chart', aboutH: 'About the notation systems', madeBy: 'Free and open source, by', clinics: ', dental clinics in Hanoi, Da Nang, Ho Chi Minh City and Da Lat',
    source: 'Source code on GitHub', rightShort: 'R', leftShort: 'L', upper: 'Upper', lower: 'Lower',
    tapHint: 'Tap any tooth', tapCopy: 'Tap to copy', copied: 'Copied', linkCopied: 'Link copied',
    readAs: (sys) => `Read as ${sys}.`, meant: (sys, v) => `Meant ${sys} ${v}?`, switchTo: 'Switch',
    detected: (sys) => `Detected: ${sys}`, eruption: 'Typical eruption', added: 'Added to list',
    errors: {
      unrecognized: 'Not a tooth number we recognise. Try 36, #19, UL6, 6┘, 6+ or K.',
      invalid: 'That is not a valid tooth.', 'invalid-fdi': 'Not a valid FDI number. FDI uses two digits: quadrant (1–8) then tooth (1–8).',
      'invalid-universal': 'Not a valid Universal number. Use 1–32 for adult teeth or A–T for baby teeth.',
      'range-crosses-arch': 'Ranges must stay in one arch.',
    },
    input: 'Input', name: 'Tooth',
  },
  vi: {
    skip: 'Đến công cụ chuyển đổi', title: 'Chuyển đổi số răng', inputLabel: 'Nhập số răng theo bất kỳ hệ thống nào',
    numbersMean: 'Số thuần là', auto: 'Tự động', share: 'Chia sẻ', addToList: '+ Thêm vào danh sách',
    chart: 'Chạm vào một răng', adult: 'Vĩnh viễn', baby: 'Răng sữa', viewNote: 'Góc nhìn nha sĩ: bên phải bệnh nhân nằm bên trái màn hình.',
    bulk: 'Chuyển đổi danh sách', convertTo: 'Chuyển sang', copy: 'Sao chép', copyCsv: 'Sao chép bảng (CSV)',
    reference: 'Bảng tra cứu đầy đủ', aboutH: 'Về các hệ thống ký hiệu', madeBy: 'Miễn phí và mã nguồn mở, bởi', clinics: ', hệ thống nha khoa tại Hà Nội, Đà Nẵng, TP. Hồ Chí Minh và Đà Lạt',
    source: 'Mã nguồn trên GitHub', rightShort: 'P', leftShort: 'T', upper: 'Hàm trên', lower: 'Hàm dưới',
    tapHint: 'Chạm vào một răng', tapCopy: 'Chạm để sao chép', copied: 'Đã sao chép', linkCopied: 'Đã sao chép liên kết',
    readAs: (sys) => `Hiểu theo ${sys}.`, meant: (sys, v) => `Ý bạn là ${sys} ${v}?`, switchTo: 'Đổi',
    detected: (sys) => `Nhận diện: ${sys}`, eruption: 'Thời điểm mọc thường gặp', added: 'Đã thêm vào danh sách',
    errors: {
      unrecognized: 'Không nhận ra số răng này. Thử 36, #19, UL6, 6┘, 6+ hoặc K.',
      invalid: 'Răng không hợp lệ.', 'invalid-fdi': 'Số FDI không hợp lệ. FDI gồm hai chữ số: cung hàm (1–8) rồi đến răng (1–8).',
      'invalid-universal': 'Số Universal không hợp lệ. Dùng 1–32 cho răng vĩnh viễn hoặc A–T cho răng sữa.',
      'range-crosses-arch': 'Khoảng răng phải nằm trong cùng một hàm.',
    },
    input: 'Nhập', name: 'Răng',
  },
};

const ABOUT = {
  en: `
<p>Dentists around the world number teeth in different ways. The same tooth, the lower left first molar, is <code>36</code> in FDI, <code>19</code> in Universal, <code>┌6</code> in Palmer and <code>-6</code> in Haderup. This tool converts between all of them.</p>
<h3>FDI / ISO 3950 (two-digit)</h3>
<p>Used in most of the world, including Vietnam, Europe, Australia and New Zealand. The first digit is the quadrant (1 upper right, 2 upper left, 3 lower left, 4 lower right; 5–8 for baby teeth). The second digit counts from the midline (1 central incisor to 8 wisdom tooth). Say "three-six", not "thirty-six".</p>
<h3>Universal (ADA)</h3>
<p>Standard in the United States. Adult teeth run 1–32, starting at the upper right wisdom tooth, across to the upper left, down, and back along the lower arch. Baby teeth use letters A–T in the same order. In the US a "#" often marks a Universal number, for example <code>#19</code>.</p>
<h3>Palmer (Zsigmondy–Palmer)</h3>
<p>Common in the UK. A number from the midline (1–8, or A–E for baby teeth) sits inside a corner symbol that shows the quadrant: <code>8┘</code> upper right, <code>└8</code> upper left, <code>8┐</code> lower right, <code>┌8</code> lower left. In plain text it is often written as <code>UR8</code>.</p>
<h3>Haderup</h3>
<p>Used in Denmark and parts of Scandinavia. Plus means upper and minus means lower. The sign sits on the midline side: <code>8+</code> upper right, <code>+8</code> upper left, <code>8-</code> lower right, <code>-8</code> lower left. Baby teeth have a leading zero, for example <code>05+</code>.</p>
<h3>Ambiguous numbers</h3>
<p><code>11</code> to <code>32</code> mean different teeth in FDI and Universal. In Auto mode, numbers that only exist in one system are read that way. Numbers valid in both are read as FDI, and the tool offers a one-tap switch. Type <code>#11</code> or <code>U11</code> to force Universal, or <code>FDI:11</code> to force FDI.</p>
<p>Eruption ages are typical ranges from American Dental Association charts. Individual children vary. This tool is a reference aid and does not replace clinical judgement.</p>
<p>This converter is built and maintained by <a href="https://picassodental.vn">Picasso Dental Clinic</a>, a dental clinic group in Vietnam. Every chart in our clinics is written in FDI, and we made this tool for colleagues and patients who meet other systems.</p>`,
  vi: `
<p>Nha sĩ trên thế giới đánh số răng theo nhiều cách khác nhau. Cùng một răng, răng hàm lớn thứ nhất hàm dưới bên trái, là <code>36</code> theo FDI, <code>19</code> theo Universal, <code>┌6</code> theo Palmer và <code>-6</code> theo Haderup. Công cụ này chuyển đổi giữa tất cả các hệ thống.</p>
<h3>FDI / ISO 3950 (hai chữ số)</h3>
<p>Được dùng ở hầu hết các nước, trong đó có Việt Nam. Chữ số đầu là cung hàm (1 trên phải, 2 trên trái, 3 dưới trái, 4 dưới phải; 5–8 cho răng sữa). Chữ số thứ hai đếm từ đường giữa (1 răng cửa giữa đến 8 răng khôn). Đọc là "ba-sáu", không phải "ba mươi sáu".</p>
<h3>Universal (ADA)</h3>
<p>Chuẩn tại Hoa Kỳ. Răng vĩnh viễn đánh số 1–32, bắt đầu từ răng khôn hàm trên bên phải, sang hàm trên bên trái, rồi vòng lại theo hàm dưới. Răng sữa dùng chữ A–T theo cùng thứ tự. Ở Mỹ, dấu "#" thường đứng trước số Universal, ví dụ <code>#19</code>.</p>
<h3>Palmer (Zsigmondy–Palmer)</h3>
<p>Phổ biến ở Anh. Số đếm từ đường giữa (1–8, hoặc A–E cho răng sữa) nằm trong một ký hiệu góc chỉ cung hàm: <code>8┘</code> trên phải, <code>└8</code> trên trái, <code>8┐</code> dưới phải, <code>┌8</code> dưới trái. Dạng văn bản thường viết là <code>UR8</code>.</p>
<h3>Haderup</h3>
<p>Dùng ở Đan Mạch và một phần Bắc Âu. Dấu cộng là hàm trên, dấu trừ là hàm dưới, đặt ở phía đường giữa: <code>8+</code> trên phải, <code>+8</code> trên trái, <code>8-</code> dưới phải, <code>-8</code> dưới trái. Răng sữa có thêm số 0, ví dụ <code>05+</code>.</p>
<h3>Số dễ nhầm lẫn</h3>
<p>Các số từ <code>11</code> đến <code>32</code> chỉ những răng khác nhau trong FDI và Universal. Ở chế độ Tự động, số chỉ tồn tại trong một hệ thống sẽ được hiểu theo hệ thống đó; số hợp lệ ở cả hai được hiểu theo FDI và bạn có thể đổi bằng một chạm. Gõ <code>#11</code> hoặc <code>U11</code> để ép Universal, <code>FDI:11</code> để ép FDI.</p>
<p>Thời điểm mọc răng là khoảng thường gặp theo bảng của Hiệp hội Nha khoa Hoa Kỳ (ADA); mỗi trẻ có thể khác. Công cụ chỉ mang tính tham khảo, không thay thế chẩn đoán lâm sàng.</p>
<p>Công cụ được phát triển và duy trì bởi <a href="https://picassodental.vn">Nha khoa Picasso</a>, hệ thống phòng khám nha khoa tại Việt Nam. Mọi hồ sơ tại phòng khám của chúng tôi đều ghi theo FDI; chúng tôi làm công cụ này cho đồng nghiệp và bệnh nhân khi gặp các hệ thống khác.</p>`,
};

/* ---------------- state ---------------- */
const $ = (s) => document.querySelector(s);
const store = {
  get(k, d) { try { return localStorage.getItem(`tnc:${k}`) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`tnc:${k}`, v); } catch { /* private mode */ } },
};
const params = new URLSearchParams(location.search);
const state = {
  lang: params.get('lang') || store.get('lang', (navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en'),
  numbers: params.get('n') || store.get('numbers', 'auto'),
  labels: store.get('labels', 'fdi'),
  dentition: 'permanent',
  current: null,
};
const t = (k, ...a) => {
  const v = STR[state.lang][k] ?? STR.en[k];
  return typeof v === 'function' ? v(...a) : v;
};
const sysName = (s) => (s === 'fdi' ? 'FDI' : s === 'universal' ? 'Universal' : SYSTEM_LABELS[s]);

const q = $('#q');
const hint = $('#hint');

/* ---------------- toast & clipboard ---------------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1400);
}
async function copy(text, msg = t('copied')) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  navigator.vibrate?.(10);
  toast(`${msg}: ${text.length > 40 ? `${text.slice(0, 40)}…` : text}`);
}

/* ---------------- segmented controls ---------------- */
function bindSeg(name, get, set) {
  const seg = document.querySelector(`.seg[data-name="${name}"]`);
  const sync = () => seg.querySelectorAll('button').forEach((b) => {
    const on = b.dataset.v === get();
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { set(b.dataset.v); sync(); }
  });
  seg.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const bs = [...seg.querySelectorAll('button')];
    const i = bs.findIndex((b) => b.dataset.v === get());
    const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length];
    set(n.dataset.v); sync(); n.focus();
  });
  sync();
  return sync;
}

/* ---------------- chart ---------------- */
const chart = createChart($('#chart'), {
  t,
  lang: () => state.lang,
  onSelect(tooth) {
    const sys = state.numbers === 'universal' ? 'universal' : 'fdi';
    q.value = format(tooth, sys);
    show({ ok: true, tooth, system: sys }, { fromChart: true });
    updateUrl();
  },
});

/* ---------------- main result ---------------- */
function show(r, { fromChart = false } = {}) {
  $('#clear').hidden = !q.value;
  hint.className = 'hint';
  hint.replaceChildren();
  if (!q.value.trim()) {
    state.current = null;
    $('#result').hidden = true;
    chart.set({ selected: null });
    return;
  }
  if (!r.ok) {
    hint.classList.add('warn');
    hint.textContent = t('errors')[r.error] || t('errors').unrecognized;
    return; // keep previous result visible while typing
  }
  const tooth = r.tooth;
  state.current = tooth;

  if (r.ambiguous && !fromChart) {
    const alt = r.alternative;
    hint.classList.add('warn');
    hint.append(`${t('readAs', sysName(r.system))} ${t('meant', sysName(alt.system), q.value.trim())} `);
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t('switchTo') });
    b.addEventListener('click', () => { setNumbers(alt.system); syncNumbers(); });
    hint.append(b);
  } else if (!fromChart) {
    hint.textContent = t('detected', sysName(r.system));
  }

  const d = describe(tooth, state.lang);
  $('#r-name').textContent = d.name + (d.nickname ? ` (${d.nickname})` : '');
  $('#r-meta').textContent = `${d.dentition} · ${d.type} · ${t('eruption')}: ${d.eruption}`;
  const all = formatAll(tooth);
  const ul = $('#r-codes');
  ul.replaceChildren(...SYSTEMS.map((s) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `code${s === r.system ? ' from' : ''}`;
    b.setAttribute('aria-label', `${SYSTEM_LABELS[s]} ${all[s]}. ${t('tapCopy')}`);
    b.innerHTML = '<span class="sys"></span><span class="val"></span><span class="cp"></span>';
    b.querySelector('.sys').textContent = s === 'alphanumeric' ? 'Alpha' : sysName(s).replace(' (ISO 3950)', '');
    b.querySelector('.val').textContent = all[s];
    b.querySelector('.cp').textContent = t('tapCopy');
    b.addEventListener('click', () => copy(all[s]));
    li.append(b);
    return li;
  }));
  $('#result').hidden = false;

  const dentition = tooth.primary ? 'primary' : 'permanent';
  if (dentition !== state.dentition) { state.dentition = dentition; syncDentition(); }
  chart.set({ selected: tooth, dentition });
}

function run() {
  const r = parse(q.value, { numbers: state.numbers });
  show(r);
  updateUrl();
}

let urlTimer;
function updateUrl() {
  clearTimeout(urlTimer);
  urlTimer = setTimeout(() => {
    const p = new URLSearchParams();
    if (q.value.trim()) p.set('t', q.value.trim());
    if (state.numbers !== 'auto') p.set('n', state.numbers);
    if (params.has('lang')) p.set('lang', state.lang);
    const s = p.toString();
    history.replaceState(null, '', s ? `?${s}` : location.pathname);
  }, 250);
}

/* ---------------- inputs ---------------- */
q.addEventListener('input', run);
q.addEventListener('keydown', (e) => { if (e.key === 'Enter') q.blur(); });
$('#clear').addEventListener('click', () => { q.value = ''; run(); q.focus(); });
$('#keys').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); }); // keep keyboard open
$('#keys').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.k;
  const s = q.selectionStart ?? q.value.length;
  const en = q.selectionEnd ?? q.value.length;
  q.value = q.value.slice(0, s) + k + q.value.slice(en);
  q.focus();
  q.setSelectionRange(s + k.length, s + k.length);
  run();
});

function setNumbers(v) { state.numbers = v; store.set('numbers', v); run(); }
const syncNumbers = bindSeg('numbers', () => state.numbers, setNumbers);
const syncDentition = bindSeg('dentition', () => state.dentition, (v) => {
  state.dentition = v;
  chart.set({ dentition: v });
});
bindSeg('labels', () => state.labels, (v) => {
  state.labels = v; store.set('labels', v);
  chart.set({ labels: v });
  buildRef();
});

$('#share').addEventListener('click', async () => {
  const url = location.href;
  const title = $('#r-name').textContent;
  if (navigator.share) {
    try { await navigator.share({ title, text: `${title}: ${$('#r-codes').innerText.replace(/\n+/g, ' ')}`, url }); return; } catch { /* cancelled */ }
  }
  copy(url, t('linkCopied'));
});

/* ---------------- bulk ---------------- */
const bulk = $('#bulk');
const to = $('#to');
let bulkRows = [];
function runBulk() {
  store.set('bulk', bulk.value);
  store.set('to', to.value);
  bulkRows = parseList(bulk.value, { numbers: state.numbers });
  const good = bulkRows.filter((r) => r.ok);
  $('#bulk-out').textContent = good.map((r) => format(r.tooth, to.value)).join(', ');
  const tbl = $('#bulk-table');
  if (!bulkRows.length) { tbl.replaceChildren(); chart.set({ listed: new Set() }); return; }
  const head = `<thead><tr><th>${t('input')}</th><th>FDI</th><th>Univ.</th><th>Palmer</th><th>Haderup</th><th>${t('name')}</th></tr></thead>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const body = bulkRows.map((r) => {
    if (!r.ok) return `<tr><td class="c">${esc(r.token)}</td><td colspan="5" class="err">${esc(t('errors')[r.error] || t('errors').unrecognized)}</td></tr>`;
    const a = formatAll(r.tooth);
    return `<tr><td class="c">${esc(r.token)}</td><td class="c">${a.fdi}</td><td class="c">${a.universal}</td><td class="c">${a.palmer}</td><td class="c">${a.haderup}</td><td>${esc(describe(r.tooth, state.lang).name)}</td></tr>`;
  }).join('');
  tbl.innerHTML = `${head}<tbody>${body}</tbody>`;
  chart.set({ listed: new Set(good.map((r) => `${r.tooth.primary ? 'p' : 'a'}${archIndex(r.tooth)}`)) });
}
bulk.value = store.get('bulk', '');
to.value = store.get('to', 'universal');
bulk.addEventListener('input', runBulk);
to.addEventListener('change', runBulk);
$('#bulk-copy').addEventListener('click', () => { const v = $('#bulk-out').textContent; if (v) copy(v); });
$('#csv').addEventListener('click', () => {
  const rows = [['input', ...SYSTEMS, 'name']];
  for (const r of bulkRows) {
    if (!r.ok) continue;
    const a = formatAll(r.tooth);
    rows.push([r.token, ...SYSTEMS.map((s) => a[s]), describe(r.tooth, state.lang).name]);
  }
  if (rows.length > 1) copy(rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'), 'CSV');
});
$('#add').addEventListener('click', () => {
  if (!state.current) return;
  const v = format(state.current, 'fdi');
  bulk.value = bulk.value.trim() ? `${bulk.value.trim()}, ${v}` : v;
  // Store as FDI; make sure the list reads it as FDI.
  if (state.numbers === 'universal') bulk.value = bulk.value.replace(new RegExp(`${v}$`), `FDI:${v}`);
  $('#bulk-details').open = true;
  runBulk();
  toast(t('added'));
});

/* ---------------- reference table ---------------- */
function buildRef() {
  const d = describe;
  const rows = [];
  for (const primary of [false, true]) {
    rows.push(`<tr class="group"><td colspan="5">${d(allTeeth(primary)[0], state.lang).dentition}</td></tr>`);
    for (const tooth of allTeeth(primary)) {
      const a = formatAll(tooth);
      rows.push(`<tr data-fdi="${a.fdi}" tabindex="0"><td class="c">${a.fdi}</td><td class="c">${a.universal}</td><td class="c">${a.palmer}</td><td class="c">${a.haderup}</td><td class="name">${d(tooth, state.lang).name}</td></tr>`);
    }
  }
  $('#ref').innerHTML = `<thead><tr><th>FDI</th><th>Univ.</th><th>Palmer</th><th>Haderup</th><th>${t('name')}</th></tr></thead><tbody>${rows.join('')}</tbody>`;
}
function refPick(e) {
  const tr = e.target.closest('tr[data-fdi]');
  if (!tr || (e.type === 'keydown' && e.key !== 'Enter')) return;
  const r = parse(tr.dataset.fdi, { numbers: 'fdi' });
  chart.set({});
  q.value = state.numbers === 'universal' ? format(r.tooth, 'universal') : tr.dataset.fdi;
  show(r, { fromChart: true });
  updateUrl();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
$('#ref').addEventListener('click', refPick);
$('#ref').addEventListener('keydown', refPick);

/* ---------------- language ---------------- */
function applyLang() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  const other = state.lang === 'vi' ? 'en' : 'vi';
  $('#lang').textContent = other.toUpperCase();
  $('#lang').setAttribute('aria-label', other === 'vi' ? 'Tiếng Việt' : 'English');
  $('#about').innerHTML = ABOUT[state.lang];
  chart.rerender();
  buildRef();
  runBulk();
  if (q.value) run();
}
$('#lang').addEventListener('click', () => {
  state.lang = state.lang === 'vi' ? 'en' : 'vi';
  store.set('lang', state.lang);
  applyLang();
});

/* ---------------- boot ---------------- */
chart.set({ dentition: state.dentition, labels: state.labels });
if (params.get('t')) q.value = params.get('t');
applyLang();
if (!q.value && matchMedia('(min-width: 720px)').matches) q.focus();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
