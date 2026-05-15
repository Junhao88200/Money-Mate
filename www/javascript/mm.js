/* ============================================================
   MONEYMATE — MAIN SCRIPT
   Sections:
     1. Constants & Category Data
     2. Application State
     3. LocalStorage Helpers
     4. Utility Functions
     5. Logging
     6. Toast Notifications
     7. Screen Navigation
     8. Custom Dropdown System
     9. Month / Year Picker
    10. Home Screen
    11. Expense Drag (Interact.js)
    12. Expense Detail
    13. Add / Edit Form
    14. Delete
    15. Analytics
    16. Category Time Filter
    17. Calendar
    18. History / Logs
    19. Modal Helpers
    20. Initialisation
   ============================================================ */


/* ============================================================
   1. CONSTANTS & CATEGORY DATA
   ============================================================ */
const STORAGE_KEY = 'moneymate_expenses_v2';
const LOG_KEY     = 'moneymate_logs_v2';
const MAX_PER_PAGE = 12;

const CAT_ICONS = {
  food:          `<svg viewBox="0 0 24 24" style="stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>`,
  transport:     `<svg viewBox="0 0 24 24" style="stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
  entertainment: `<svg viewBox="0 0 24 24" style="stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  education:     `<svg viewBox="0 0 24 24" style="stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  shopping:      `<svg viewBox="0 0 24 24" style="stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  health:        `<svg viewBox="0 0 24 24" style="stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  bills:         `<svg viewBox="0 0 24 24" style="stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
  others:        `<svg viewBox="0 0 24 24" style="stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
};

const CATEGORIES = [
  { id: 'food',          label: 'Food',        color: '#ff6584', bg: 'rgba(255,101,132,0.15)' },
  { id: 'transport',     label: 'Transport',   color: '#43d9ad', bg: 'rgba(67,217,173,0.15)'  },
  { id: 'entertainment', label: 'Fun',         color: '#f5a623', bg: 'rgba(245,166,35,0.15)'  },
  { id: 'education',     label: 'Education',   color: '#6c63ff', bg: 'rgba(108,99,255,0.15)'  },
  { id: 'shopping',      label: 'Shopping',    color: '#a855f7', bg: 'rgba(168,85,247,0.15)'  },
  { id: 'health',        label: 'Health',      color: '#2ed573', bg: 'rgba(46,213,115,0.15)'  },
  { id: 'bills',         label: 'Bills',       color: '#ffa502', bg: 'rgba(255,165,2,0.15)'   },
  { id: 'others',        label: 'Others',      color: '#8b92a5', bg: 'rgba(139,146,165,0.15)' },
];

const SORT_OPTIONS = [
  { value: 'date-desc',   label: 'Latest'  },
  { value: 'date-asc',    label: 'Oldest'  },
  { value: 'amount-desc', label: 'Highest' },
  { value: 'amount-asc',  label: 'Lowest'  },
];

const CAT_TIME_OPTIONS = [
  { value: 'month', label: 'By Month' },
  { value: 'year',  label: 'By Year'  },
  { value: 'all',   label: 'All Time' },
];

const MONTH_NAMES_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTH_NAMES_LONG  = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const CHECK_SVG = `<svg class="dd-check" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`;
const CARET_SVG = `<svg class="dd-caret" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>`;


/* ============================================================
   2. APPLICATION STATE
   ============================================================ */
let state = {
  // Data
  expenses: [],
  logs: [],

  // UI filters
  homeFilter:    'all',
  homeSort:      'date-desc',
  logFilter:     'all',
  logPage:       1,

  // Form
  editingId:        null,
  selectedCategory: null,

  // Navigation
  prevScreen: 'screen-home',

  // Charts
  chartInstances: {},
  analyticsTab:   'overview',

  // Home month picker
  pickerYear:  dayjs().year(),
  pickerMonth: dayjs().month(),
  pickerOpen:  false,

  // Calendar
  calYear:         dayjs().year(),
  calMonth:        dayjs().month(),
  calSelectedDate: null,

  // Analytics category picker
  catPickerYear:  dayjs().year(),
  catPickerMonth: dayjs().month(),
  catPickerOpen:  false,
  catTimeMode:    'month',

  formPickerYear: dayjs().year(),
  formPickerMonth: dayjs().month(),
  formSelectedDate: dayjs().format('YYYY-MM-DD'),
};


/* ============================================================
   3. LOCALSTORAGE HELPERS
   ============================================================ */
function loadData() {
  try {
    state.expenses = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    state.logs     = JSON.parse(localStorage.getItem(LOG_KEY)     || '[]');
  } catch (e) {
    state.expenses = [];
    state.logs     = [];
  }
}

function saveExpenses() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.expenses)); }
function saveLogs()     { localStorage.setItem(LOG_KEY,     JSON.stringify(state.logs));     }


/* ============================================================
   4. UTILITY FUNCTIONS
   ============================================================ */
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function fmt(n)      { return 'RM ' + parseFloat(n).toFixed(2); }
function fmtShort(n) { return 'RM ' + parseFloat(n).toLocaleString('en-MY', { minimumFractionDigits: 0, maximumFractionDigits: 0 }); }

function getCat(id)     { return CATEGORIES.find(c => c.id === id) || CATEGORIES[7]; }
function getCatIcon(id) { return CAT_ICONS[id] || CAT_ICONS.others; }

function fmtDate(dateStr)     { return dateStr ? dayjs(dateStr).format('DD/MM/YYYY')          : '—'; }
function fmtDateLong(dateStr) { return dateStr ? dayjs(dateStr).format('dddd, DD/MM/YYYY')    : '—'; }

function escHtml(str) {
  return str
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function getGreeting() {
  const h = new Date().getHours();
  const iconStyle = 'width:22px;height:22px;vertical-align:middle;margin-left:6px;margin-bottom:3px;';

  const morningSvg   = `<svg xmlns="http://www.w3.org/2000/svg" style="${iconStyle}" viewBox="0 0 56 56"><path fill="currentColor" d="M28 10.234c1.055-.023 1.898-.89 1.898-2.109V2.359c0-1.218-.843-2.086-1.898-2.086s-1.898.868-1.898 2.086v5.766c0 1.219.843 2.133 1.898 2.11m12.094 4.993c.75.726 1.969.726 2.836-.118l4.078-4.078c.867-.867.844-2.086.117-2.836c-.726-.75-1.945-.75-2.812.117l-4.079 4.079c-.867.867-.89 2.109-.14 2.836M13.07 15.11c.868.844 2.133.868 2.836.118c.727-.75.727-1.97-.117-2.836l-4.078-4.078c-.89-.868-2.086-.844-2.812-.118c-.774.727-.774 1.969.093 2.836Zm-7.1 22.617h47.6c.82 0 1.477-.657 1.477-1.5c0-.844-.656-1.477-1.477-1.477H38.383a12.59 12.59 0 0 0 2.437-7.43c0-7.03-5.812-12.843-12.82-12.843c-6.984 0-12.82 5.812-12.82 12.843c0 2.766.914 5.344 2.437 7.43H5.97c-.82 0-1.477.633-1.477 1.477c0 .843.657 1.5 1.477 1.5M18.953 27.32c0-4.968 4.078-9.047 9.047-9.047s9.047 4.079 9.047 9.047a8.94 8.94 0 0 1-3.984 7.43H22.96a8.904 8.904 0 0 1-4.008-7.43M3.04 28.633h5.766c1.219 0 2.133-.867 2.11-1.922c-.024-1.031-.891-1.898-2.11-1.898H3.039c-1.195 0-2.086.867-2.086 1.898c0 1.055.89 1.922 2.086 1.922m44.156 0h5.766c1.219 0 2.086-.867 2.086-1.922c0-1.031-.867-1.875-2.086-1.898h-5.766c-1.218 0-2.132.867-2.109 1.898c.023 1.055.89 1.922 2.11 1.922M2.43 46.727h47.6c.844 0 1.477-.633 1.477-1.477c0-.844-.633-1.5-1.477-1.5H2.43c-.82 0-1.477.656-1.477 1.5s.657 1.477 1.477 1.477m3.539 9H53.57c.82 0 1.477-.633 1.477-1.477c0-.844-.656-1.477-1.477-1.477H5.97c-.82 0-1.477.633-1.477 1.477c0 .844.657 1.477 1.477 1.477"/></svg>`;
  const afternoonSvg = `<svg xmlns="http://www.w3.org/2000/svg" style="${iconStyle}" viewBox="0 0 56 56"><path fill="currentColor" d="M30.04 4.61c0-1.102-.938-2.04-2.04-2.04s-2.039.938-2.039 2.04v4.92c0 1.102.938 2.04 2.04 2.04c1.1 0 2.038-.938 2.038-2.04Zm9.538 8.929c-.773.797-.773 2.11 0 2.883c.797.797 2.086.82 2.906 0l3.493-3.492a2.065 2.065 0 0 0 0-2.907c-.774-.773-2.086-.773-2.883 0Zm-26.062 2.883c.773.797 2.086.797 2.882 0c.774-.75.774-2.11.024-2.883l-3.492-3.516c-.75-.75-2.086-.773-2.883 0c-.774.774-.774 2.11-.024 2.883ZM28 16.047c-6.539 0-11.953 5.414-11.953 11.953S21.46 39.977 28 39.977c6.516 0 11.93-5.438 11.93-11.977c0-6.54-5.414-11.953-11.93-11.953m0 3.586c4.57 0 8.367 3.797 8.367 8.367S32.57 36.39 28 36.39c-4.594 0-8.39-3.82-8.39-8.39s3.796-8.367 8.39-8.367m23.32 10.406c1.102 0 2.04-.937 2.04-2.039s-.938-2.04-2.04-2.04h-4.898c-1.102 0-2.04.938-2.04 2.04s.938 2.039 2.04 2.039ZM4.68 25.961c-1.102 0-2.04.937-2.04 2.039s.938 2.039 2.04 2.039h4.898c1.102 0 2.04-.937 2.04-2.039s-.938-2.04-2.04-2.04ZM42.46 39.6a2.08 2.08 0 0 0-2.883 0c-.773.774-.773 2.087 0 2.883L43.094 46c.797.773 2.11.75 2.883-.023c.797-.774.797-2.086 0-2.883Zm-32.437 3.47c-.797.773-.797 2.109-.024 2.882c.774.774 2.11.797 2.906.024l3.492-3.493c.774-.773.774-2.086.024-2.882c-.774-.774-2.11-.774-2.906 0Zm20.015 3.398c0-1.102-.937-2.04-2.039-2.04s-2.039.938-2.039 2.04v4.922c0 1.101.938 2.039 2.04 2.039c1.1 0 2.038-.938 2.038-2.04Z"/></svg>`;
  const eveningSvg   = `<svg xmlns="http://www.w3.org/2000/svg" style="${iconStyle}" viewBox="0 0 56 56"><path fill="currentColor" d="M38.524 11.125H33.18v-.117l5.46-7.195c.493-.634.68-1.032.68-1.454c0-.726-.562-1.171-1.336-1.171h-7.523c-.703 0-1.242.469-1.242 1.195c0 .773.539 1.219 1.242 1.219H35.5v.117l-5.531 7.172c-.492.656-.68.984-.68 1.476c0 .68.54 1.195 1.313 1.195h7.921c.704 0 1.22-.468 1.22-1.242c0-.703-.516-1.195-1.22-1.195m10.968 8.977H45.72v-.094l3.89-5.086c.445-.61.633-.961.633-1.383c0-.68-.539-1.125-1.265-1.125h-5.743c-.656 0-1.148.469-1.148 1.149c0 .726.492 1.171 1.148 1.171h3.399v.094l-3.867 5.063c-.446.562-.61.937-.61 1.406c0 .633.492 1.125 1.22 1.125h6.116c.68 0 1.149-.445 1.149-1.172c0-.68-.469-1.148-1.149-1.148m-23.648 34.71c8.578 0 15.515-4.312 18.68-11.648c.421-1.008.28-1.781-.165-2.25c-.422-.398-1.125-.492-1.968-.164c-1.758.703-3.914 1.102-6.61 1.102c-10.476 0-17.226-6.54-17.226-16.829c0-2.835.539-5.648 1.265-7.125c.47-.937.422-1.734.024-2.226c-.446-.516-1.242-.68-2.344-.235c-7.195 2.93-12.14 10.43-12.14 19.196c0 11.414 8.39 20.18 20.484 20.18m.047-3.562c-10.008 0-16.97-7.29-16.97-16.898c0-5.907 2.743-11.11 7.102-14.438c-.562 1.523-.89 3.867-.89 6.117c0 11.532 7.969 19.266 19.758 19.266c2.109 0 4.03-.258 5.015-.61c-2.93 4.055-8.156 6.563-14.015 6.563m13.265-23.133h-3.21v-.094l3.304-4.382c.422-.61.61-.914.61-1.313c0-.68-.516-1.078-1.196-1.078h-5.062c-.633 0-1.102.445-1.102 1.102c0 .68.469 1.101 1.102 1.101h2.812v.094l-3.258 4.36c-.422.562-.586.89-.586 1.335c0 .61.47 1.055 1.149 1.055h5.437c.633 0 1.078-.422 1.078-1.102c0-.656-.445-1.078-1.078-1.078"/></svg>`;

  if (h >= 0 && h < 12) return 'Good Morning '   + morningSvg;
  if (h >= 12 && h < 18) return 'Good Afternoon ' + afternoonSvg;
  return 'Good Evening ' + eveningSvg;
}


/* ============================================================
   5. LOGGING
   ============================================================ */
function addLog(type, expenseId, desc) {
  const entry = {
    id: genId(),
    timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    type, expenseId,
    desc: desc || '',
  };
  state.logs.unshift(entry);
  if (state.logs.length > 500) state.logs.pop();
  saveLogs();
}


/* ============================================================
   6. TOAST NOTIFICATIONS
   ============================================================ */
let toastTimer;

function showToast(msg, type = 'success') {
  const t      = document.getElementById('toast');
  const iconEl = document.getElementById('toast-icon');

  document.getElementById('toast-msg').textContent = msg;

  if (type === 'success') {
    iconEl.innerHTML = `<svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:var(--success);fill:none;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round"><polyline points="20 6 9 17 4 12"/></svg>`;
  } else {
    iconEl.innerHTML = `<svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:var(--danger);fill:none;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  }

  t.className = 'toast show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.className = 'toast', 2600);
}


/* ============================================================
   7. SCREEN NAVIGATION
   ============================================================ */
function openScreen(id, setPrev = true) {
  const prev = document.querySelector('.screen.active');
  if (prev) {
    if (setPrev) state.prevScreen = prev.id;
    prev.classList.remove('active');
  }
  document.getElementById(id).classList.add('active');

  // Update bottom-nav active state
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navMap = { 'screen-home': 'nav-home', 'screen-analytics': 'nav-analytics', 'screen-history': 'nav-history' };
  if (navMap[id]) document.getElementById(navMap[id]).classList.add('active');

  // Trigger screen-specific renders
  if (id === 'screen-home')      renderHome();
  if (id === 'screen-analytics') renderAnalytics();
  if (id === 'screen-history')   renderLogs();
  if (id === 'screen-calendar')  renderCalendar();
}

function goBack() { openScreen(state.prevScreen, false); }


/* ============================================================
   8. CUSTOM DROPDOWN SYSTEM
   Replaces all native <select> elements with themed panels.
   ============================================================ */

/**
 * Build and mount a custom dropdown into a wrapper element.
 *
 * @param {object} cfg
 *   .wrapperId   - id of the .dd-trigger parent wrapper element
 *   .options     - [{ value, label }]
 *   .selected    - currently selected value
 *   .onChange    - callback(value)
 *   .panelClass  - extra CSS class for the panel (optional)
 */
function buildDropdown(cfg) {
  const wrap = document.getElementById(cfg.wrapperId);
  if (!wrap) return;

  const current = cfg.options.find(o => o.value === cfg.selected) || cfg.options[0];

  wrap.innerHTML = `
    <button class="dd-trigger" id="${cfg.wrapperId}-trigger" aria-haspopup="listbox" aria-expanded="false">
      <span id="${cfg.wrapperId}-label">${current.label}</span>
      ${CARET_SVG}
    </button>
    <div class="dd-panel ${cfg.panelClass || ''}" id="${cfg.wrapperId}-panel" role="listbox">
      ${cfg.options.map(o => `
        <div class="dd-option ${o.value === cfg.selected ? 'selected' : ''}"
             role="option"
             data-value="${o.value}"
             aria-selected="${o.value === cfg.selected}">
          ${o.label}
          ${CHECK_SVG}
        </div>
      `).join('')}
    </div>`;

  const trigger = document.getElementById(`${cfg.wrapperId}-trigger`);
  const panel   = document.getElementById(`${cfg.wrapperId}-panel`);

  trigger.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = panel.classList.contains('open');
    closeAllDropdowns();
    if (!isOpen) {
      panel.classList.add('open');
      trigger.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
    }
  });

  panel.querySelectorAll('.dd-option').forEach(opt => {
    opt.addEventListener('click', e => {
      e.stopPropagation();
      const val = opt.dataset.value;
      // Update selected state
      panel.querySelectorAll('.dd-option').forEach(o => {
        o.classList.toggle('selected', o.dataset.value === val);
        o.setAttribute('aria-selected', o.dataset.value === val);
      });
      document.getElementById(`${cfg.wrapperId}-label`).textContent =
        cfg.options.find(o => o.value === val)?.label || val;
      closeAllDropdowns();
      cfg.onChange(val);
    });
  });
}

function closeAllDropdowns() {
  document.querySelectorAll('.dd-panel.open').forEach(p => p.classList.remove('open'));
  document.querySelectorAll('.dd-trigger.open').forEach(t => {
    t.classList.remove('open');
    t.setAttribute('aria-expanded', 'false');
  });
}

// Close any open dropdown when clicking elsewhere
document.addEventListener('click', () => closeAllDropdowns());


/* ============================================================
   9. MONTH / YEAR PICKER  (Home screen + Analytics category tab)
   ============================================================ */
function toggleMonthPicker() {
  state.pickerOpen = !state.pickerOpen;
  const btn      = document.getElementById('month-picker-btn');
  const dropdown = document.getElementById('month-picker-dropdown');
  dropdown.style.display = state.pickerOpen ? 'block' : 'none';
  btn.classList.toggle('open', state.pickerOpen);
  if (state.pickerOpen) renderMonthPickerDropdown();
}

function closeMonthPicker() {
  state.pickerOpen = false;
  const dropdown = document.getElementById('month-picker-dropdown');
  if (dropdown) dropdown.style.display = 'none';
  document.getElementById('month-picker-btn')?.classList.remove('open');
}

function renderMonthPickerDropdown() {
  document.getElementById('mp-year-label').textContent = state.pickerYear;
  document.getElementById('mp-months').innerHTML = MONTH_NAMES_SHORT.map((m, i) =>
    `<button class="mp-month-btn ${i === state.pickerMonth ? 'active' : ''}" onclick="selectPickerMonth(${i})">${m}</button>`
  ).join('');
}

function changePickerYear(delta) {
  state.pickerYear += delta;
  renderMonthPickerDropdown();
}

function selectPickerMonth(month) {
  state.pickerMonth = month;
  closeMonthPicker();
  renderHome();
}

function getPickerMonthStr()   { return `${state.pickerYear}-${String(state.pickerMonth + 1).padStart(2, '0')}`; }
function getPickerMonthLabel() { return `${MONTH_NAMES_LONG[state.pickerMonth]} ${state.pickerYear}`; }


/* ============================================================
   10. HOME SCREEN
   ============================================================ */
function renderHome() {
  document.getElementById('home-greeting').innerHTML = getGreeting();

  const monthStr   = getPickerMonthStr();
  const monthLabel = getPickerMonthLabel();

  document.getElementById('hero-month-label').textContent  = monthLabel;
  document.getElementById('month-picker-label').textContent = monthLabel;

  // Hero stats
  const monthExpenses = state.expenses.filter(e => e.date.startsWith(monthStr));
  const total   = monthExpenses.reduce((s, e) => s + parseFloat(e.amount), 0);
  const highest = monthExpenses.length ? Math.max(...monthExpenses.map(e => parseFloat(e.amount))) : 0;
  const avg     = monthExpenses.length ? total / monthExpenses.length : 0;

  document.getElementById('hero-month-total').textContent = fmt(total);
  document.getElementById('hero-txn-count').textContent   = monthExpenses.length;
  document.getElementById('hero-highest').textContent     = fmtShort(highest);
  document.getElementById('hero-avg').textContent         = fmtShort(avg);

  // Category filter chips
  const chipsEl = document.getElementById('home-chips');
  const allChip = `<button class="chip ${state.homeFilter === 'all' ? 'active' : ''}" onclick="setHomeFilter('all')">
    <svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round">
      <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
      <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
    </svg>
    All (${state.expenses.length})</button>`;

  const catChips = CATEGORIES.map(c => {
    const cnt = state.expenses.filter(e => e.category === c.id).length;
    if (!cnt) return '';
    return `<button class="chip ${state.homeFilter === c.id ? 'active' : ''}" style="color:${state.homeFilter === c.id ? '#fff' : c.color}" onclick="setHomeFilter('${c.id}')">
      <span style="display:inline-flex;width:14px;height:14px;align-items:center;justify-content:center;color:${state.homeFilter === c.id ? '#fff' : c.color}">
        ${getCatIcon(c.id).replace(/style="[^"]*"/, 'style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round"')}
      </span>
      ${c.label} (${cnt})</button>`;
  }).join('');

  chipsEl.innerHTML = allChip + catChips;

  // Build the sort dropdown (custom)
  buildDropdown({
    wrapperId: 'sort-dd-wrap',
    options:   SORT_OPTIONS,
    selected:  state.homeSort,
    onChange:  val => { state.homeSort = val; renderExpenseList(monthStr); },
  });

  renderExpenseList(monthStr);
}

function renderExpenseList(monthStr) {
  let list = [...state.expenses];
  if (state.homeFilter !== 'all') list = list.filter(e => e.category === state.homeFilter);
  list = list.filter(e => e.date.startsWith(monthStr));

  list.sort((a, b) => {
    switch (state.homeSort) {
      case 'date-desc':   return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
      case 'date-asc':    return a.date.localeCompare(b.date);
      case 'amount-desc': return parseFloat(b.amount) - parseFloat(a.amount);
      case 'amount-asc':  return parseFloat(a.amount) - parseFloat(b.amount);
      default:            return 0;
    }
  });

  const container = document.getElementById('home-expense-list');

  if (!list.length) {
    container.innerHTML = `<div class="empty-state fade-in-up">
      <div class="empty-icon"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div>
      <div class="empty-title">No expenses yet</div>
      <div class="empty-sub">Tap the <strong>+</strong> button to add your first expense record.</div>
    </div>`;
    return;
  }

  // Group by date
  const groups = {};
  list.forEach(e => {
    const key = fmtDateLong(e.date);
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  });

  container.innerHTML = '';
  Object.entries(groups).forEach(([dateLabel, items], gi) => {
    container.insertAdjacentHTML('beforeend',
      `<div class="date-group-header fade-in-up" style="animation-delay:${gi * 0.03}s">${dateLabel}</div>`
    );
    const listDiv = document.createElement('div');
    listDiv.className = 'expense-list';

    items.forEach((e, i) => {
      const cat  = getCat(e.category);
      const card = document.createElement('div');
      card.className  = 'expense-card fade-in-up';
      card.style.cssText = `--cat-color:${cat.color};--cat-bg:${cat.bg};animation-delay:${(gi * 0.03) + (i * 0.04)}s`;
      card.dataset.id = e.id;
      card.innerHTML = `
        <div class="expense-icon" style="color:${cat.color}">${getCatIcon(e.category)}</div>
        <div class="expense-info">
          <div class="expense-desc">${escHtml(e.description)}</div>
          <div class="expense-meta">${cat.label} · ${fmtDate(e.date)}</div>
          <div class="expense-actions">
            <button class="btn-edit" onclick="openEditForm('${e.id}');event.stopPropagation()">
              <svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit
            </button>
            <button class="btn-delete" onclick="confirmDelete('${e.id}');event.stopPropagation()">
              <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
              Delete
            </button>
          </div>
        </div>
        <div class="expense-amount">${fmt(e.amount)}</div>`;
      card.addEventListener('click', () => openDetail(e.id));
      listDiv.appendChild(card);
    });

    container.appendChild(listDiv);
  });

  setupDraggable();
}

function setHomeFilter(f) { state.homeFilter = f; renderHome(); }


/* ============================================================
   11. EXPENSE DRAG  (Interact.js)
   ============================================================ */
function setupDraggable() {
  if (typeof interact === 'undefined') return;
  interact('.expense-card').draggable({
    inertia: true,
    modifiers: [interact.modifiers.restrict({
      restriction:  'parent',
      elementRect:  { top: 0, left: 0, bottom: 1, right: 1 },
      endOnly:      false,
    })],
    autoScroll: true,
    listeners: {
      start(ev) {
        ev.target.style.opacity    = '0.7';
        ev.target.style.zIndex     = '10';
        ev.target.style.boxShadow  = '0 12px 32px rgba(0,0,0,0.5)';
      },
      move(ev) {
        const t = ev.target;
        const x = (parseFloat(t.dataset.x) || 0) + ev.dx;
        const y = (parseFloat(t.dataset.y) || 0) + ev.dy;
        t.style.transform = `translate(${x}px,${y}px)`;
        t.dataset.x = x; t.dataset.y = y;
      },
      end(ev) {
        ev.target.style.opacity   = '';
        ev.target.style.zIndex    = '';
        ev.target.style.boxShadow = '';
        ev.target.style.transform = '';
        ev.target.dataset.x = 0; ev.target.dataset.y = 0;
      },
    },
  });
}


/* ============================================================
   12. EXPENSE DETAIL
   ============================================================ */
function openDetail(id) {
  const e = state.expenses.find(x => x.id === id);
  if (!e) return;
  const cat = getCat(e.category);
  addLog('view', id, `Viewed: ${e.description}`);

  document.getElementById('modal-detail-inner').innerHTML = `
    <div style="text-align:center;margin-bottom:16px;">
      <div style="width:64px;height:64px;border-radius:20px;background:${cat.bg};display:flex;align-items:center;justify-content:center;margin:0 auto 12px;color:${cat.color}">
        ${getCatIcon(e.category).replace(/style="[^"]*"/, 'style="width:32px;height:32px;stroke:currentColor;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"')}
      </div>
      <div style="font-family:'Syne',sans-serif;font-size:28px;font-weight:800;color:var(--text);letter-spacing:-1px;">${fmt(e.amount)}</div>
      <div style="font-size:13px;color:var(--text2);margin-top:4px;">${escHtml(e.description)}</div>
    </div>
    <div class="detail-row"><span class="detail-key">Category</span><span class="detail-val">${cat.label}</span></div>
    <div class="detail-row"><span class="detail-key">Date</span><span class="detail-val">${fmtDateLong(e.date)}</span></div>
    <div class="detail-row"><span class="detail-key">ID</span><span class="detail-val" style="font-family:monospace;font-size:11px;color:var(--text3);">#${e.id}</span></div>
    <div class="detail-row"><span class="detail-key">Created</span><span class="detail-val" style="font-size:12px;">${fmtDate(e.createdAt)} ${dayjs(e.createdAt).format('HH:mm')}</span></div>
    <div class="detail-row"><span class="detail-key">Updated</span><span class="detail-val" style="font-size:12px;">${e.updatedAt ? fmtDate(e.updatedAt) + ' ' + dayjs(e.updatedAt).format('HH:mm') : '—'}</span></div>`;

  document.getElementById('modal-detail-edit').onclick = () => { closeModal('modal-detail'); openEditForm(id); };
  openModal('modal-detail');
}


/* ============================================================
   13. ADD / EDIT FORM
   ============================================================ */
function buildCatGrid() {
  document.getElementById('cat-grid').innerHTML = CATEGORIES.map(c => `
    <button class="cat-btn ${state.selectedCategory === c.id ? 'selected' : ''}"
            style="color:${state.selectedCategory === c.id ? 'var(--accent)' : c.color}"
            onclick="selectCategory('${c.id}')">
      ${getCatIcon(c.id)}
      <span style="color:${state.selectedCategory === c.id ? 'var(--accent)' : 'var(--text2)'}">${c.label}</span>
    </button>`).join('');
}

function selectCategory(id) {
  state.selectedCategory = id;
  buildCatGrid();
  document.getElementById('err-category').classList.remove('show');
}

function openAddForm() {
  state.editingId        = null;
  state.selectedCategory = null;
  document.getElementById('form-title').textContent      = 'Add Expense';
  document.getElementById('form-submit-btn').textContent = 'Save Expense';
  document.getElementById('edit-id').value   = '';
  document.getElementById('f-amount').value  = '';
  document.getElementById('f-desc').value    = '';
  document.getElementById('f-date').value    = dayjs().format('YYYY-MM-DD');
  document.getElementById('f-date-text').textContent = dayjs().format('DD/MM/YYYY'); 
  state.formSelectedDate = dayjs().format('YYYY-MM-DD'); 
  clearFormErrors();
  buildCatGrid();
  openScreen('screen-form');
}

function openEditForm(id) {
  const e = state.expenses.find(x => x.id === id);
  if (!e) return;
  state.editingId        = id;
  state.selectedCategory = e.category;
  document.getElementById('form-title').textContent      = 'Edit Expense';
  document.getElementById('form-submit-btn').textContent = 'Update Expense';
  document.getElementById('edit-id').value   = id;
  document.getElementById('f-amount').value  = e.amount;
  document.getElementById('f-desc').value    = e.description;
  document.getElementById('f-date').value    = e.date;
  document.getElementById('f-date-text').textContent = dayjs(e.date).format('DD/MM/YYYY'); 
  state.formSelectedDate = e.date; 
  clearFormErrors();
  buildCatGrid();
  openScreen('screen-form');
}

function openAddFormDate(dateStr) {
  state.editingId        = null;
  state.selectedCategory = null;
  document.getElementById('form-title').textContent      = 'Add Expense';
  document.getElementById('form-submit-btn').textContent = 'Save Expense';
  document.getElementById('edit-id').value   = '';
  document.getElementById('f-amount').value  = '';
  document.getElementById('f-desc').value    = '';
  document.getElementById('f-date').value    = dateStr;
  clearFormErrors();
  buildCatGrid();
  openScreen('screen-form');
}

function clearFormErrors() {
  document.querySelectorAll('.form-error').forEach(el => el.classList.remove('show'));
  document.querySelectorAll('.form-input').forEach(el => el.classList.remove('error'));
}

function validateForm() {
  let valid  = true;
  const amount = parseFloat(document.getElementById('f-amount').value);
  const desc   = document.getElementById('f-desc').value.trim();
  const date   = document.getElementById('f-date').value;

  if (!amount || amount <= 0 || isNaN(amount)) {
    document.getElementById('err-amount').classList.add('show');
    document.getElementById('f-amount').classList.add('error');
    valid = false;
  }
  if (!state.selectedCategory) {
    document.getElementById('err-category').classList.add('show');
    valid = false;
  }
  if (!desc) {
    document.getElementById('err-desc').classList.add('show');
    document.getElementById('f-desc').classList.add('error');
    valid = false;
  }
  if (!date || !dayjs(date).isValid()) {
    document.getElementById('err-date').classList.add('show');
    document.getElementById('f-date').classList.add('error');
    valid = false;
  }
  return valid;
}

function submitExpense() {
  clearFormErrors();
  if (!validateForm()) return;

  const amount = parseFloat(parseFloat(document.getElementById('f-amount').value).toFixed(2));
  const desc   = document.getElementById('f-desc').value.trim();
  const date   = document.getElementById('f-date').value;
  const now    = dayjs().format('YYYY-MM-DD HH:mm:ss');

  if (state.editingId) {
    const idx = state.expenses.findIndex(e => e.id === state.editingId);
    if (idx >= 0) {
      state.expenses[idx] = {
        ...state.expenses[idx],
        amount, description: desc, date,
        category: state.selectedCategory, updatedAt: now,
      };
      addLog('edit', state.editingId, `Edited: ${desc} — ${fmt(amount)}`);
      showToast('Expense updated!');
    }
  } else {
    const expense = {
      id: genId(), amount, description: desc, date,
      category: state.selectedCategory, createdAt: now, updatedAt: null,
    };
    state.expenses.unshift(expense);
    addLog('add', expense.id, `Added: ${desc} — ${fmt(amount)}`);
    showToast('Expense added!');
  }

  saveExpenses();
  goBack();
}


/* ============================================================
   14. DELETE
   ============================================================ */
let pendingDeleteId = null;

function confirmDelete(id) {
  pendingDeleteId = id;
  document.getElementById('modal-delete-confirm').onclick = () => {
    const e = state.expenses.find(x => x.id === id);
    state.expenses = state.expenses.filter(x => x.id !== id);
    saveExpenses();
    addLog('delete', id, `Deleted: ${e ? e.description : id}`);
    closeModal('modal-delete');
    renderHome();
    showToast('Expense deleted', 'error');
  };
  openModal('modal-delete');
}


/* ============================================================
   15. ANALYTICS
   ============================================================ */
function switchAnalyticsTab(tab, btn) {
  state.analyticsTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-overview').style.display  = tab === 'overview'  ? '' : 'none';
  document.getElementById('tab-monthly').style.display   = tab === 'monthly'   ? '' : 'none';
  document.getElementById('tab-category').style.display  = tab === 'category'  ? '' : 'none';
  if (tab === 'monthly')  renderMonthlyCharts();
  if (tab === 'category') renderCategoryTab();
}

function renderAnalytics() {
  const all       = state.expenses;
  const now       = dayjs();
  const thisMonth = all.filter(e => e.date.startsWith(now.format('YYYY-MM')));
  const total     = all.reduce((s, e) => s + parseFloat(e.amount), 0);
  const monthTotal = thisMonth.reduce((s, e) => s + parseFloat(e.amount), 0);
  const highest   = all.length ? Math.max(...all.map(e => parseFloat(e.amount))) : 0;

  document.getElementById('s-total').textContent   = fmtShort(total);
  document.getElementById('s-month').textContent   = fmtShort(monthTotal);
  document.getElementById('s-count').textContent   = all.length;
  document.getElementById('s-highest').textContent = fmtShort(highest);

  renderPieChart();
  if (state.analyticsTab === 'monthly')  renderMonthlyCharts();
  if (state.analyticsTab === 'category') renderCategoryTab();
}

// --- Chart helpers ---
function chartDefaults() {
  return {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#8b92a5', font: { family: 'DM Sans', size: 12 }, boxWidth: 12, padding: 16 } },
      tooltip: { backgroundColor: '#1e2229', titleColor: '#e8eaf0', bodyColor: '#8b92a5', borderColor: '#2a3040', borderWidth: 1, cornerRadius: 10, padding: 12 },
    },
  };
}

function destroyChart(key) {
  if (state.chartInstances[key]) {
    try { state.chartInstances[key].destroy(); } catch (e) { /* ignore */ }
    state.chartInstances[key] = null;
  }
}

function renderPieChart() {
  destroyChart('pie');
  const catTotals = {};
  state.expenses.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + parseFloat(e.amount); });
  const cats = Object.keys(catTotals);
  if (!cats.length) return;

  state.chartInstances['pie'] = new Chart(document.getElementById('chart-pie'), {
    type: 'doughnut',
    data: {
      labels:   cats.map(c => getCat(c).label),
      datasets: [{
        data: cats.map(c => catTotals[c].toFixed(2)),
        backgroundColor: cats.map(c => getCat(c).color),
        borderWidth: 2, borderColor: '#161920', hoverOffset: 8,
      }],
    },
    options: {
      ...chartDefaults(), cutout: '62%',
      plugins: { ...chartDefaults().plugins, tooltip: { ...chartDefaults().plugins.tooltip, callbacks: { label: ctx => ` ${ctx.label}: ${fmt(ctx.raw)}` } } },
    },
  });
}

function renderMonthlyCharts() {
  destroyChart('bar');
  destroyChart('line');

  // Bar — last 6 months
  const months    = Array.from({ length: 6 }, (_, i) => dayjs().subtract(5 - i, 'month').format('YYYY-MM'));
  const barData   = months.map(m => state.expenses.filter(e => e.date.startsWith(m)).reduce((s, e) => s + parseFloat(e.amount), 0));
  const barLabels = months.map(m => dayjs(m + '-01').format('MMM YY'));

  state.chartInstances['bar'] = new Chart(document.getElementById('chart-bar'), {
    type: 'bar',
    data: { labels: barLabels, datasets: [{ label: 'Total (RM)', data: barData, backgroundColor: 'rgba(108,99,255,0.7)', borderRadius: 8, borderSkipped: false }] },
    options: { ...chartDefaults(), scales: { x: { grid: { color: '#2a3040' }, ticks: { color: '#8b92a5' } }, y: { grid: { color: '#2a3040' }, ticks: { color: '#8b92a5', callback: v => 'RM' + v } } } },
  });

  // Line — daily spending this month
  const thisMonth   = dayjs().format('YYYY-MM');
  const daysInMonth = dayjs().daysInMonth();
  const lineLabels  = Array.from({ length: daysInMonth }, (_, i) => String(i + 1));
  const lineData    = lineLabels.map(d => {
    const dateStr = thisMonth + '-' + d.padStart(2, '0');
    return state.expenses.filter(e => e.date === dateStr).reduce((s, e) => s + parseFloat(e.amount), 0);
  });

  state.chartInstances['line'] = new Chart(document.getElementById('chart-line'), {
    type: 'line',
    data: { labels: lineLabels, datasets: [{ label: 'Daily (RM)', data: lineData, borderColor: '#43d9ad', backgroundColor: 'rgba(67,217,173,0.08)', tension: 0.4, pointRadius: 3, pointBackgroundColor: '#43d9ad', fill: true }] },
    options: { ...chartDefaults(), scales: { x: { grid: { color: '#2a3040' }, ticks: { color: '#8b92a5', maxTicksLimit: 8 } }, y: { grid: { color: '#2a3040' }, ticks: { color: '#8b92a5', callback: v => 'RM' + v } } } },
  });
}

function refreshCharts() { renderAnalytics(); showToast('Charts refreshed'); }


/* ============================================================
   16. CATEGORY TIME FILTER  (Analytics → Category tab)
   ============================================================ */

/** Called once when the Category tab becomes active */
function renderCategoryTab() {
  // Build the "By Month / By Year / All Time" dropdown
  buildDropdown({
    wrapperId: 'cat-type-dd-wrap',
    options:   CAT_TIME_OPTIONS,
    selected:  state.catTimeMode,
    onChange:  val => {
      state.catTimeMode = val;
      updateCatDatePickerVisibility();
      updateCatPickerLabel();
      renderCategoryBreakdown();
    },
  });

  updateCatDatePickerVisibility();
  updateCatPickerLabel();
  renderCategoryBreakdown();
}

function updateCatDatePickerVisibility() {
  const wrap = document.getElementById('cat-date-dd-wrap');
  if (!wrap) return;
  wrap.style.display = state.catTimeMode === 'all' ? 'none' : 'flex';
  // Hide month grid if "By Year"
  const monthsGrid = document.getElementById('cat-months');
  if (monthsGrid) monthsGrid.style.display = state.catTimeMode === 'year' ? 'none' : 'grid';
}

function updateCatPickerLabel() {
  const labelEl = document.getElementById('cat-picker-label');
  if (!labelEl) return;
  labelEl.textContent = state.catTimeMode === 'year'
    ? state.catPickerYear
    : `${MONTH_NAMES_SHORT[state.catPickerMonth]} ${state.catPickerYear}`;
}

// Category picker (month/year date selector within analytics)
function toggleCatPicker() {
  state.catPickerOpen = !state.catPickerOpen;
  const dropdown = document.getElementById('cat-picker-dropdown');
  if (!dropdown) return;
  dropdown.style.display = state.catPickerOpen ? 'block' : 'none';
  document.getElementById('cat-picker-btn')?.classList.toggle('open', state.catPickerOpen);
  if (state.catPickerOpen) renderCatPickerDropdown();
}

function closeCatPicker() {
  state.catPickerOpen = false;
  const dropdown = document.getElementById('cat-picker-dropdown');
  if (dropdown) dropdown.style.display = 'none';
  document.getElementById('cat-picker-btn')?.classList.remove('open');
}

function renderCatPickerDropdown() {
  document.getElementById('cat-year-label').textContent = state.catPickerYear;
  document.getElementById('cat-months').innerHTML = MONTH_NAMES_SHORT.map((m, i) =>
    `<button class="mp-month-btn ${i === state.catPickerMonth ? 'active' : ''}" onclick="selectCatPickerMonth(${i})">${m}</button>`
  ).join('');
}

function changeCatPickerYear(delta) {
  state.catPickerYear += delta;
  renderCatPickerDropdown();
  updateCatPickerLabel();
  if (state.catTimeMode === 'year') renderCategoryBreakdown();
}

function selectCatPickerMonth(month) {
  state.catPickerMonth = month;
  closeCatPicker();
  updateCatPickerLabel();
  renderCategoryBreakdown();
}

function renderCategoryBreakdown() {
  let filtered = state.expenses;

  if (state.catTimeMode === 'month') {
    const mStr = `${state.catPickerYear}-${String(state.catPickerMonth + 1).padStart(2, '0')}`;
    filtered = state.expenses.filter(e => e.date.startsWith(mStr));
  } else if (state.catTimeMode === 'year') {
    filtered = state.expenses.filter(e => e.date.startsWith(state.catPickerYear.toString()));
  }

  const catTotals = {};
  filtered.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + parseFloat(e.amount); });
  const maxVal  = Math.max(...Object.values(catTotals), 1);
  const sorted  = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const container = document.getElementById('cat-breakdown-list');

  if (!sorted.length) {
    container.innerHTML = '<div class="empty-state"><div class="empty-title">No expenses found</div><div class="empty-sub">Try changing the date range</div></div>';
    return;
  }

  container.innerHTML = sorted.map(([catId, val]) => {
    const cat = getCat(catId);
    const pct = (val / maxVal * 100).toFixed(1);
    return `<div class="cat-row">
      <div class="cat-row-icon" style="background:${cat.bg};color:${cat.color}">${getCatIcon(catId)}</div>
      <div class="cat-row-info">
        <div class="cat-row-name">${cat.label}</div>
        <div class="cat-row-bar-wrap"><div class="cat-row-bar" style="width:${pct}%;background:${cat.color}"></div></div>
      </div>
      <div class="cat-row-amount">${fmt(val)}</div>
    </div>`;
  }).join('');
}


/* ============================================================
   17. CALENDAR SCREEN
   ============================================================ */
function calChangeMonth(delta) {
  const d = dayjs().year(state.calYear).month(state.calMonth).add(delta, 'month');
  state.calYear         = d.year();
  state.calMonth        = d.month();
  state.calSelectedDate = null;
  renderCalendar();
}

function renderCalendar() {
  document.getElementById('cal-month-label').textContent = `${MONTH_NAMES_LONG[state.calMonth]} ${state.calYear}`;

  const firstDay   = dayjs(`${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}-01`);
  const daysInMonth = firstDay.daysInMonth();
  const startDow   = firstDay.day(); // 0 = Sunday
  const today      = dayjs().format('YYYY-MM-DD');
  const monthStr   = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}`;

  // Build expense-amount map for this month
  const expenseMap = {};
  state.expenses.filter(e => e.date.startsWith(monthStr)).forEach(e => {
    expenseMap[e.date] = (expenseMap[e.date] || 0) + parseFloat(e.amount);
  });

  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  // Empty leading cells
  for (let i = 0; i < startDow; i++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day empty';
    grid.appendChild(cell);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const cell    = document.createElement('div');
    cell.className = 'cal-day';
    if (dateStr === today)                  cell.classList.add('today');
    if (dateStr === state.calSelectedDate)  cell.classList.add('selected');
    if (expenseMap[dateStr])                cell.classList.add('has-expense');

    const amountStr = expenseMap[dateStr] ? fmtShort(expenseMap[dateStr]).replace('RM ', '') : '';
    cell.innerHTML = `<span class="cal-day-num">${d}</span><span class="cal-dot"></span><span class="cal-day-amount">${amountStr}</span>`;
    cell.addEventListener('click', () => selectCalDate(dateStr));
    grid.appendChild(cell);
  }

  renderCalDayDetail();
}

function selectCalDate(dateStr) {
  state.calSelectedDate = state.calSelectedDate === dateStr ? null : dateStr;
  renderCalendar();
}

function renderCalDayDetail() {
  const container = document.getElementById('cal-day-detail');
  const monthStr  = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}`;

  // No date selected → show monthly summary
  if (!state.calSelectedDate) {
    const monthExpenses = state.expenses.filter(e => e.date.startsWith(monthStr));
    const total         = monthExpenses.reduce((s, e) => s + parseFloat(e.amount), 0);

    if (!monthExpenses.length) {
      container.innerHTML = `<div class="cal-day-detail-header">${MONTH_NAMES_LONG[state.calMonth]} ${state.calYear}</div>
        <div style="text-align:center;padding:20px 0;font-size:13px;color:var(--text3);">No expenses this month</div>`;
      return;
    }

    container.innerHTML = `<div class="cal-day-detail-header">${MONTH_NAMES_LONG[state.calMonth]} ${state.calYear} — ${fmt(total)}</div>`
      + monthExpenses.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map(e => calSummaryCard(e)).join('')
      + (monthExpenses.length > 5 ? `<div style="text-align:center;padding:8px 0;font-size:12px;color:var(--text3);">+${monthExpenses.length - 5} more — go to home to see all</div>` : '');
    return;
  }

  // Date selected → show day expenses
  const dayExpenses = state.expenses.filter(e => e.date === state.calSelectedDate);
  const total       = dayExpenses.reduce((s, e) => s + parseFloat(e.amount), 0);
  const label       = fmtDateLong(state.calSelectedDate);
  const addBtn      = `<button class="btn-secondary" style="margin-top:8px;" onclick="openAddFormDate('${state.calSelectedDate}')">
    <span style="display:flex;align-items:center;justify-content:center;gap:6px;">
      <svg viewBox="0 0 24 24" style="width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Add expense for this day
    </span></button>`;

  if (!dayExpenses.length) {
    container.innerHTML = `<div class="cal-day-detail-header">${label}</div>
      <div style="text-align:center;padding:20px 0;font-size:13px;color:var(--text3);">No expenses on this day</div>${addBtn}`;
    return;
  }

  container.innerHTML = `<div class="cal-day-detail-header">${label} — ${fmt(total)}</div>`
    + dayExpenses.map(e => calSummaryCard(e)).join('') + addBtn;
}

function calSummaryCard(e) {
  const cat = getCat(e.category);
  return `<div class="cal-summary-card" onclick="openDetail('${e.id}')">
    <div style="width:36px;height:36px;border-radius:10px;background:${cat.bg};display:flex;align-items:center;justify-content:center;flex-shrink:0;color:${cat.color}">
      ${getCatIcon(e.category).replace(/style="[^"]*"/, 'style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"')}
    </div>
    <div style="flex:1;min-width:0;">
      <div style="font-size:13px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(e.description)}</div>
      <div style="font-size:11px;color:var(--text3);margin-top:2px;">${fmtDate(e.date)} · ${cat.label}</div>
    </div>
    <div style="font-family:'Syne',sans-serif;font-size:14px;font-weight:700;color:var(--text);">${fmt(e.amount)}</div>
  </div>`;
}


/* ============================================================
   18. HISTORY / LOGS SCREEN
   ============================================================ */
const LOG_ICONS = {
  add:    `<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  edit:   `<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  delete: `<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  view:   `<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
};

let logFilterActive = 'all';

function setLogFilter(f, btn) {
  logFilterActive = f;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  state.logPage = 1;
  renderLogs();
}

function renderLogs() {
  const search = (document.getElementById('log-search').value || '').toLowerCase();
  let logs = state.logs;
  if (logFilterActive !== 'all') logs = logs.filter(l => l.type === logFilterActive);
  if (search) logs = logs.filter(l => l.desc.toLowerCase().includes(search) || l.type.includes(search));

  const total = logs.length;
  const pages = Math.ceil(total / MAX_PER_PAGE) || 1;
  if (state.logPage > pages) state.logPage = 1;
  const paged = logs.slice((state.logPage - 1) * MAX_PER_PAGE, state.logPage * MAX_PER_PAGE);

  const container = document.getElementById('log-list');

  if (!paged.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div><div class="empty-title">No logs yet</div><div class="empty-sub">Activity will be recorded here as you use the app.</div></div>`;
  } else {
    container.innerHTML = `<div class="log-list">${paged.map(l => `
      <div class="log-item fade-in-up">
        <div class="log-badge ${l.type}">${LOG_ICONS[l.type] || LOG_ICONS.view}</div>
        <div class="log-info">
          <div class="log-action">${escHtml(l.desc || l.type)}</div>
          <div class="log-time">${dayjs(l.timestamp).format('DD/MM/YYYY, HH:mm:ss')}</div>
        </div>
        <div class="log-type-badge">${l.type.toUpperCase()}</div>
      </div>`).join('')}</div>`;
  }

  document.getElementById('log-pagination').innerHTML = total > MAX_PER_PAGE ? `
    <button class="page-btn" onclick="setLogPage(${state.logPage - 1})" ${state.logPage <= 1 ? 'disabled' : ''}>
      <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
    </button>
    <span class="page-info">Page ${state.logPage} / ${pages}</span>
    <button class="page-btn" onclick="setLogPage(${state.logPage + 1})" ${state.logPage >= pages ? 'disabled' : ''}>
      <svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
    </button>` : '';
}

function setLogPage(p) { state.logPage = p; renderLogs(); }

function confirmClearLogs() { openModal('modal-clear-logs'); }

function clearAllLogs() {
  state.logs = [];
  saveLogs();
  renderLogs();
  closeModal('modal-clear-logs');
  showToast('Logs cleared');
}


/* ============================================================
   19. MODAL HELPERS
   ============================================================ */
function openModal(id)  { document.getElementById(id).classList.add('show'); }
function closeModal(id) { document.getElementById(id).classList.remove('show'); }

// Close modal when tapping the backdrop
document.querySelectorAll('.modal-overlay').forEach(el => {
  el.addEventListener('click', e => { if (e.target === el) closeModal(el.id); });
});

// Close home month picker when clicking outside
document.addEventListener('click', e => {
  if (!state.pickerOpen) return;
  const btn      = document.getElementById('month-picker-btn');
  const dropdown = document.getElementById('month-picker-dropdown');
  if (btn && dropdown && !btn.contains(e.target) && !dropdown.contains(e.target)) {
    closeMonthPicker();
  }
});


/* ============================================================
   20. INITIALISATION
   ============================================================ */
function seedDemoData() {
  const now  = dayjs();
  const demo = [
    { id: genId(), amount: 12.50, description: "McDonald's lunch",    category: 'food',          date: now.format('YYYY-MM-DD'),              createdAt: now.format('YYYY-MM-DD HH:mm:ss'),              updatedAt: null },
    { id: genId(), amount: 35.00, description: 'Grab to KLCC',        category: 'transport',     date: now.subtract(1,'day').format('YYYY-MM-DD'), createdAt: now.subtract(1,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt: null },
    { id: genId(), amount: 8.90,  description: 'Netflix subscription', category: 'entertainment', date: now.subtract(2,'day').format('YYYY-MM-DD'), createdAt: now.subtract(2,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt: null },
    { id: genId(), amount: 150.00,description: 'Programming textbook', category: 'education',     date: now.subtract(3,'day').format('YYYY-MM-DD'), createdAt: now.subtract(3,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt: null },
    { id: genId(), amount: 79.90, description: 'H&M t-shirts',         category: 'shopping',      date: now.subtract(4,'day').format('YYYY-MM-DD'), createdAt: now.subtract(4,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt: null },
    { id: genId(), amount: 22.00, description: 'Pharmacy vitamins',    category: 'health',        date: now.subtract(5,'day').format('YYYY-MM-DD'), createdAt: now.subtract(5,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt: null },
    { id: genId(), amount: 200.00,description: 'Electricity bill',     category: 'bills',         date: now.subtract(6,'day').format('YYYY-MM-DD'), createdAt: now.subtract(6,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt: null },
  ];
  state.expenses = demo;
  saveExpenses();
  addLog('add', 'system', 'Demo data seeded');
}

// ============================================================
// 21. CUSTOM FORM DATE PICKER
// ============================================================
function openDatePickerModal() {
    // Sync picker calendar to currently selected form date
    const d = dayjs(state.formSelectedDate);
    state.formPickerYear = d.year();
    state.formPickerMonth = d.month();
    renderDatePickerGrid();
    openModal('modal-custom-datepicker');
}

function changePickerFormMonth(delta) {
    let d = dayjs().year(state.formPickerYear).month(state.formPickerMonth).add(delta, 'month');
    state.formPickerYear = d.year();
    state.formPickerMonth = d.month();
    renderDatePickerGrid();
}

function renderDatePickerGrid() {
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    document.getElementById('dp-month-label').textContent = `${months[state.formPickerMonth]} ${state.formPickerYear}`;

    const firstDay = dayjs(`${state.formPickerYear}-${String(state.formPickerMonth+1).padStart(2,'0')}-01`);
    const daysInMonth = firstDay.daysInMonth();
    const startDow = firstDay.day(); // 0=Sun
    const today = dayjs().format('YYYY-MM-DD');

    const grid = document.getElementById('dp-grid');
    grid.innerHTML = '';

    // Empty cells
    for(let i = 0; i < startDow; i++) {
        const cell = document.createElement('div');
        cell.className = 'dp-day empty';
        grid.appendChild(cell);
    }

    // Days
    for(let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${state.formPickerYear}-${String(state.formPickerMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
        const cell = document.createElement('div');
        cell.className = 'dp-day';
        if(dateStr === today) cell.classList.add('today');
        if(dateStr === state.formSelectedDate) cell.classList.add('selected');
        
        cell.textContent = d;
        cell.onclick = () => {
            state.formSelectedDate = dateStr;
            renderDatePickerGrid(); // Re-render to highlight selected
        };
        grid.appendChild(cell);
    }
}

function confirmDatePicker() {
    // Pass selected date to the hidden input and update display text
    document.getElementById('f-date').value = state.formSelectedDate;
    document.getElementById('f-date-text').textContent = dayjs(state.formSelectedDate).format('DD/MM/YYYY');
    
    // Clear validation error if exists
    document.getElementById('err-date').classList.remove('show');
    
    closeModal('modal-custom-datepicker');
}

function init() {
  loadData();

  // Sync picker state to current month
  state.pickerYear  = dayjs().year();
  state.pickerMonth = dayjs().month();
  state.calYear     = dayjs().year();
  state.calMonth    = dayjs().month();

  renderHome();

  if (state.expenses.length === 0) {
    seedDemoData();
    renderHome();
  }
}

init();