// ============================================================
// DATA & STATE
// ============================================================
const STORAGE_KEY = 'spendwise_expenses_v2';
const LOG_KEY     = 'spendwise_logs_v2';
const MAX_PER_PAGE = 12;

const CATEGORIES = [
  { id:'food',          label:'Food',          icon:'🍔', color:'#ff6584', bg:'rgba(255,101,132,0.15)' },
  { id:'transport',     label:'Transport',     icon:'🚗', color:'#43d9ad', bg:'rgba(67,217,173,0.15)' },
  { id:'entertainment', label:'Fun',           icon:'🎮', color:'#f5a623', bg:'rgba(245,166,35,0.15)' },
  { id:'education',     label:'Education',     icon:'📚', color:'#6c63ff', bg:'rgba(108,99,255,0.15)' },
  { id:'shopping',      label:'Shopping',      icon:'🛍️', color:'#a855f7', bg:'rgba(168,85,247,0.15)' },
  { id:'health',        label:'Health',        icon:'💊', color:'#2ed573', bg:'rgba(46,213,115,0.15)' },
  { id:'bills',         label:'Bills',         icon:'📄', color:'#ffa502', bg:'rgba(255,165,2,0.15)' },
  { id:'others',        label:'Others',        icon:'📦', color:'#8b92a5', bg:'rgba(139,146,165,0.15)' },
];

let state = {
  expenses: [],
  logs: [],
  homeFilter: 'all',
  logFilter: 'all',
  logPage: 1,
  editingId: null,
  selectedCategory: null,
  prevScreen: 'screen-home',
  chartInstances: {},
  analyticsTab: 'overview',
};

// ============================================================
// LOCALSTORAGE
// ============================================================
function loadData() {
  try {
    state.expenses = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    state.logs = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
  } catch(e) {
    state.expenses = [];
    state.logs = [];
  }
}
function saveExpenses() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.expenses)); }
function saveLogs()     { localStorage.setItem(LOG_KEY, JSON.stringify(state.logs)); }

// ============================================================
// UTILS
// ============================================================
function genId()  { return Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function fmt(n)   { return 'RM ' + parseFloat(n).toFixed(2); }
function fmtShort(n) { return 'RM ' + parseFloat(n).toLocaleString('en-MY', {minimumFractionDigits:0,maximumFractionDigits:0}); }
function getCat(id) { return CATEGORIES.find(c => c.id === id) || CATEGORIES[7]; }
function getGreeting() {
  const h = new Date().getHours();
  if(h < 12) return 'Good Morning 👋';
  if(h < 17) return 'Good Afternoon ☀️';
  return 'Good Evening 🌙';
}

// ============================================================
// LOGGING
// ============================================================
function addLog(type, expenseId, desc) {
  const entry = {
    id: genId(),
    timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    type,
    expenseId,
    desc: desc || '',
  };
  state.logs.unshift(entry);
  if(state.logs.length > 500) state.logs.pop();
  saveLogs();
}

// ============================================================
// TOAST
// ============================================================
let toastTimer;
function showToast(msg, type='success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.className = 'toast', 2600);
}

// ============================================================
// SCREEN NAVIGATION
// ============================================================
function openScreen(id, setPrev=true) {
  const prev = document.querySelector('.screen.active');
  if(prev) {
    if(setPrev) state.prevScreen = prev.id;
    prev.classList.remove('active');
  }
  document.getElementById(id).classList.add('active');

  // Update nav
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navMap = { 'screen-home':'nav-home','screen-analytics':'nav-analytics','screen-history':'nav-history' };
  if(navMap[id]) document.getElementById(navMap[id]).classList.add('active');

  // Trigger renders
  if(id === 'screen-home')      renderHome();
  if(id === 'screen-analytics') renderAnalytics();
  if(id === 'screen-history')   renderLogs();
}
function goBack() { openScreen(state.prevScreen, false); }

// ============================================================
// HOME SCREEN
// ============================================================
function renderHome() {
  document.getElementById('home-greeting').textContent = getGreeting();
  const now = dayjs();
  const monthStr = now.format('MMMM YYYY');
  document.getElementById('hero-month-label').textContent = monthStr;

  const monthFilter = document.getElementById('home-month-filter').value;
  const thisMonth = monthFilter || now.format('YYYY-MM');
  const monthExpenses = state.expenses.filter(e => e.date.startsWith(thisMonth));

  const total = monthExpenses.reduce((s,e)=>s+parseFloat(e.amount),0);
  document.getElementById('hero-month-total').textContent = fmt(total);
  document.getElementById('hero-txn-count').textContent = monthExpenses.length;

  const highest = monthExpenses.length ? Math.max(...monthExpenses.map(e=>parseFloat(e.amount))) : 0;
  document.getElementById('hero-highest').textContent = fmtShort(highest);

  const avg = monthExpenses.length ? (total / monthExpenses.length) : 0;
  document.getElementById('hero-avg').textContent = fmtShort(avg);

  // Category chips
  const chipsEl = document.getElementById('home-chips');
  chipsEl.innerHTML = '<button class="chip '+(state.homeFilter==='all'?'active':'')+'" onclick="setHomeFilter(\'all\')">All ('+state.expenses.length+')</button>' +
    CATEGORIES.map(c => {
      const cnt = state.expenses.filter(e=>e.category===c.id).length;
      return cnt ? `<button class="chip ${state.homeFilter===c.id?'active':''}" onclick="setHomeFilter('${c.id}')">${c.icon} ${c.label} (${cnt})</button>` : '';
    }).join('');

  // Filter + sort
  let list = [...state.expenses];
  if(state.homeFilter !== 'all') list = list.filter(e => e.category === state.homeFilter);
  if(monthFilter) list = list.filter(e => e.date.startsWith(monthFilter));

  const sort = document.getElementById('home-sort').value;
  list.sort((a,b) => {
    if(sort==='date-desc') return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
    if(sort==='date-asc')  return a.date.localeCompare(b.date);
    if(sort==='amount-desc') return parseFloat(b.amount)-parseFloat(a.amount);
    if(sort==='amount-asc')  return parseFloat(a.amount)-parseFloat(b.amount);
    return 0;
  });

  const container = document.getElementById('home-expense-list');
  if(!list.length) {
    container.innerHTML = `<div class="empty-state fade-in-up">
      <div class="empty-icon">💸</div>
      <div class="empty-title">No expenses yet</div>
      <div class="empty-sub">Tap the <strong>＋</strong> button to add your first expense record.</div>
    </div>`;
    return;
  }

  // Group by date
  const groups = {};
  list.forEach(e => {
    const key = dayjs(e.date).format('dddd, D MMM YYYY');
    if(!groups[key]) groups[key] = [];
    groups[key].push(e);
  });

  container.innerHTML = '';
  Object.entries(groups).forEach(([dateLabel, items], gi) => {
    container.insertAdjacentHTML('beforeend', `<div class="date-group-header fade-in-up" style="animation-delay:${gi*0.03}s">${dateLabel}</div>`);
    const listDiv = document.createElement('div');
    listDiv.className = 'expense-list';
    items.forEach((e, i) => {
      const cat = getCat(e.category);
      const card = document.createElement('div');
      card.className = 'expense-card draggable-card fade-in-up';
      card.style.cssText = `--cat-color:${cat.color};--cat-bg:${cat.bg};animation-delay:${(gi*0.03)+(i*0.04)}s`;
      card.dataset.id = e.id;
      card.innerHTML = `
        <div class="expense-icon">${cat.icon}</div>
        <div class="expense-info">
          <div class="expense-desc">${escHtml(e.description)}</div>
          <div class="expense-meta">${cat.label} · ${dayjs(e.date).format('D MMM')}</div>
          <div class="expense-actions">
            <button class="btn-edit" onclick="openEditForm('${e.id}');event.stopPropagation()">✏️ Edit</button>
            <button class="btn-delete" onclick="confirmDelete('${e.id}');event.stopPropagation()">🗑 Delete</button>
          </div>
        </div>
        <div class="expense-amount">${fmt(e.amount)}</div>`;
      card.addEventListener('click', () => openDetail(e.id));
      listDiv.appendChild(card);
    });
    container.appendChild(listDiv);
  });

  // Setup interact.js drag on cards
  setupDraggable();
}

function setHomeFilter(f) {
  state.homeFilter = f;
  renderHome();
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ============================================================
// INTERACT.JS — Drag to reorder visual feedback
// ============================================================
function setupDraggable() {
  if(typeof interact === 'undefined') return;
  interact('.draggable-card').draggable({
    inertia: true,
    modifiers: [
      interact.modifiers.restrict({ restriction: 'parent', elementRect: {top:0,left:0,bottom:1,right:1}, endOnly: false }),
    ],
    autoScroll: true,
    listeners: {
      start(ev) { ev.target.style.opacity = '0.7'; ev.target.style.zIndex = '10'; ev.target.style.boxShadow = '0 12px 32px rgba(0,0,0,0.5)'; },
      move(ev) {
        const t = ev.target;
        const x = (parseFloat(t.dataset.x)||0) + ev.dx;
        const y = (parseFloat(t.dataset.y)||0) + ev.dy;
        t.style.transform = `translate(${x}px,${y}px)`;
        t.dataset.x = x; t.dataset.y = y;
      },
      end(ev) {
        ev.target.style.opacity = '';
        ev.target.style.zIndex = '';
        ev.target.style.boxShadow = '';
        ev.target.style.transform = '';
        ev.target.dataset.x = 0; ev.target.dataset.y = 0;
      }
    }
  });
}

// ============================================================
// DETAIL VIEW
// ============================================================
function openDetail(id) {
  const e = state.expenses.find(x=>x.id===id);
  if(!e) return;
  const cat = getCat(e.category);
  addLog('view', id, `Viewed: ${e.description}`);

  const inner = document.getElementById('modal-detail-inner');
  inner.innerHTML = `
    <div style="text-align:center;margin-bottom:16px;">
      <div style="font-size:48px;margin-bottom:8px;">${cat.icon}</div>
      <div style="font-family:'Syne',sans-serif;font-size:28px;font-weight:800;color:var(--text);letter-spacing:-1px;">${fmt(e.amount)}</div>
      <div style="font-size:13px;color:var(--text2);margin-top:4px;">${escHtml(e.description)}</div>
    </div>
    <div class="detail-row"><span class="detail-key">Category</span><span class="detail-val">${cat.icon} ${cat.label}</span></div>
    <div class="detail-row"><span class="detail-key">Date</span><span class="detail-val">${dayjs(e.date).format('dddd, D MMMM YYYY')}</span></div>
    <div class="detail-row"><span class="detail-key">ID</span><span class="detail-val" style="font-family:monospace;font-size:11px;color:var(--text3);">#${e.id}</span></div>
    <div class="detail-row"><span class="detail-key">Created</span><span class="detail-val" style="font-size:12px;">${dayjs(e.createdAt).format('D MMM YYYY, HH:mm')}</span></div>
    <div class="detail-row"><span class="detail-key">Updated</span><span class="detail-val" style="font-size:12px;">${e.updatedAt ? dayjs(e.updatedAt).format('D MMM YYYY, HH:mm') : '—'}</span></div>`;

  document.getElementById('modal-detail-edit').onclick = () => { closeModal('modal-detail'); openEditForm(id); };
  openModal('modal-detail');
}

// ============================================================
// FORM
// ============================================================
function buildCatGrid() {
  const grid = document.getElementById('cat-grid');
  grid.innerHTML = CATEGORIES.map(c => `
    <button class="cat-btn ${state.selectedCategory===c.id?'selected':''}" onclick="selectCategory('${c.id}')">
      <span class="cat-icon">${c.icon}</span>${c.label}
    </button>`).join('');
}
function selectCategory(id) {
  state.selectedCategory = id;
  buildCatGrid();
  document.getElementById('err-category').classList.remove('show');
}

function openAddForm() {
  state.editingId = null;
  state.selectedCategory = null;
  document.getElementById('form-title').textContent = 'Add Expense';
  document.getElementById('form-submit-btn').textContent = 'Save Expense';
  document.getElementById('edit-id').value = '';
  document.getElementById('f-amount').value = '';
  document.getElementById('f-desc').value = '';
  document.getElementById('f-date').value = dayjs().format('YYYY-MM-DD');
  clearFormErrors();
  buildCatGrid();
  openScreen('screen-form');
}

function openEditForm(id) {
  const e = state.expenses.find(x=>x.id===id);
  if(!e) return;
  state.editingId = id;
  state.selectedCategory = e.category;
  document.getElementById('form-title').textContent = 'Edit Expense';
  document.getElementById('form-submit-btn').textContent = 'Update Expense';
  document.getElementById('edit-id').value = id;
  document.getElementById('f-amount').value = e.amount;
  document.getElementById('f-desc').value = e.description;
  document.getElementById('f-date').value = e.date;
  clearFormErrors();
  buildCatGrid();
  openScreen('screen-form');
}

function clearFormErrors() {
  document.querySelectorAll('.form-error').forEach(el => el.classList.remove('show'));
  document.querySelectorAll('.form-input').forEach(el => el.classList.remove('error'));
}

function validateForm() {
  let valid = true;
  const amount = parseFloat(document.getElementById('f-amount').value);
  const desc   = document.getElementById('f-desc').value.trim();
  const date   = document.getElementById('f-date').value;

  if(!amount || amount <= 0 || isNaN(amount)) {
    document.getElementById('err-amount').classList.add('show');
    document.getElementById('f-amount').classList.add('error');
    valid = false;
  }
  if(!state.selectedCategory) {
    document.getElementById('err-category').classList.add('show');
    valid = false;
  }
  if(!desc) {
    document.getElementById('err-desc').classList.add('show');
    document.getElementById('f-desc').classList.add('error');
    valid = false;
  }
  if(!date || !dayjs(date).isValid()) {
    document.getElementById('err-date').classList.add('show');
    document.getElementById('f-date').classList.add('error');
    valid = false;
  }
  return valid;
}

function submitExpense() {
  clearFormErrors();
  if(!validateForm()) return;

  const amount = parseFloat(parseFloat(document.getElementById('f-amount').value).toFixed(2));
  const desc   = document.getElementById('f-desc').value.trim();
  const date   = document.getElementById('f-date').value;
  const now    = dayjs().format('YYYY-MM-DD HH:mm:ss');

  if(state.editingId) {
    const idx = state.expenses.findIndex(e=>e.id===state.editingId);
    if(idx >= 0) {
      state.expenses[idx] = { ...state.expenses[idx], amount, description:desc, date, category:state.selectedCategory, updatedAt:now };
      addLog('edit', state.editingId, `Edited: ${desc} — ${fmt(amount)}`);
      showToast('Expense updated!');
    }
  } else {
    const expense = { id:genId(), amount, description:desc, date, category:state.selectedCategory, createdAt:now, updatedAt:null };
    state.expenses.unshift(expense);
    addLog('add', expense.id, `Added: ${desc} — ${fmt(amount)}`);
    showToast('Expense added! 🎉');
  }

  saveExpenses();
  goBack();
}

// ============================================================
// DELETE
// ============================================================
let pendingDeleteId = null;
function confirmDelete(id) {
  pendingDeleteId = id;
  document.getElementById('modal-delete-confirm').onclick = () => {
    const e = state.expenses.find(x=>x.id===id);
    state.expenses = state.expenses.filter(x=>x.id!==id);
    saveExpenses();
    addLog('delete', id, `Deleted: ${e ? e.description : id}`);
    closeModal('modal-delete');
    renderHome();
    showToast('Expense deleted', 'error');
  };
  openModal('modal-delete');
}

// ============================================================
// ANALYTICS
// ============================================================
function switchAnalyticsTab(tab, btn) {
  state.analyticsTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-overview').style.display = tab==='overview'?'':'none';
  document.getElementById('tab-monthly').style.display  = tab==='monthly'?'':'none';
  document.getElementById('tab-category').style.display = tab==='category'?'':'none';
  if(tab==='monthly')  renderMonthlyCharts();
  if(tab==='category') renderCategoryBreakdown();
}

function renderAnalytics() {
  const all = state.expenses;
  const now = dayjs();
  const thisMonth = state.expenses.filter(e=>e.date.startsWith(now.format('YYYY-MM')));
  const total = all.reduce((s,e)=>s+parseFloat(e.amount),0);
  const monthTotal = thisMonth.reduce((s,e)=>s+parseFloat(e.amount),0);
  const highest = all.length ? Math.max(...all.map(e=>parseFloat(e.amount))) : 0;

  document.getElementById('s-total').textContent   = fmtShort(total);
  document.getElementById('s-month').textContent   = fmtShort(monthTotal);
  document.getElementById('s-count').textContent   = all.length;
  document.getElementById('s-highest').textContent = fmtShort(highest);

  renderPieChart();
  if(state.analyticsTab==='monthly')  renderMonthlyCharts();
  if(state.analyticsTab==='category') renderCategoryBreakdown();
}

function chartDefaults() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#8b92a5', font: { family: 'DM Sans', size: 12 }, boxWidth: 12, padding: 16 } },
      tooltip: { backgroundColor: '#1e2229', titleColor: '#e8eaf0', bodyColor: '#8b92a5', borderColor: '#2a3040', borderWidth: 1, cornerRadius: 10, padding: 12 }
    }
  };
}

function destroyChart(key) {
  if(state.chartInstances[key]) { try { state.chartInstances[key].destroy(); } catch(e){} state.chartInstances[key]=null; }
}

function renderPieChart() {
  destroyChart('pie');
  const catTotals = {};
  state.expenses.forEach(e => { catTotals[e.category] = (catTotals[e.category]||0) + parseFloat(e.amount); });
  const cats = Object.keys(catTotals);
  if(!cats.length) return;

  const canvas = document.getElementById('chart-pie');
  state.chartInstances['pie'] = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: cats.map(c=>getCat(c).label),
      datasets: [{ data: cats.map(c=>catTotals[c].toFixed(2)), backgroundColor: cats.map(c=>getCat(c).color), borderWidth: 2, borderColor: '#161920', hoverOffset: 8 }]
    },
    options: { ...chartDefaults(), cutout: '62%', plugins: { ...chartDefaults().plugins, tooltip: { ...chartDefaults().plugins.tooltip, callbacks: { label: ctx => ` ${ctx.label}: ${fmt(ctx.raw)}` } } } }
  });
}

function renderMonthlyCharts() {
  destroyChart('bar'); destroyChart('line');

  // Bar: last 6 months
  const months = [];
  for(let i=5;i>=0;i--) months.push(dayjs().subtract(i,'month').format('YYYY-MM'));
  const barData = months.map(m => state.expenses.filter(e=>e.date.startsWith(m)).reduce((s,e)=>s+parseFloat(e.amount),0));
  const barLabels = months.map(m=>dayjs(m+'-01').format('MMM YY'));

  const barCanvas = document.getElementById('chart-bar');
  state.chartInstances['bar'] = new Chart(barCanvas, {
    type: 'bar',
    data: { labels: barLabels, datasets: [{ label: 'Total (RM)', data: barData, backgroundColor: 'rgba(108,99,255,0.7)', borderRadius: 8, borderSkipped: false }] },
    options: { ...chartDefaults(), scales: { x: { grid: { color:'#2a3040' }, ticks: { color:'#8b92a5' } }, y: { grid: { color:'#2a3040' }, ticks: { color:'#8b92a5', callback: v=>'RM'+v } } } }
  });

  // Line: daily this month
  const thisMonth = dayjs().format('YYYY-MM');
  const daysInMonth = dayjs().daysInMonth();
  const lineLabels = Array.from({length:daysInMonth},(_,i)=>(i+1)+'');
  const lineData   = lineLabels.map(d => {
    const dateStr = thisMonth + '-' + d.padStart(2,'0');
    return state.expenses.filter(e=>e.date===dateStr).reduce((s,e)=>s+parseFloat(e.amount),0);
  });

  const lineCanvas = document.getElementById('chart-line');
  state.chartInstances['line'] = new Chart(lineCanvas, {
    type: 'line',
    data: { labels: lineLabels, datasets: [{ label: 'Daily (RM)', data: lineData, borderColor:'#43d9ad', backgroundColor:'rgba(67,217,173,0.08)', tension:0.4, pointRadius:3, pointBackgroundColor:'#43d9ad', fill:true }] },
    options: { ...chartDefaults(), scales: { x: { grid:{color:'#2a3040'}, ticks:{color:'#8b92a5',maxTicksLimit:8} }, y: { grid:{color:'#2a3040'}, ticks:{color:'#8b92a5',callback:v=>'RM'+v} } } }
  });
}

function renderCategoryBreakdown() {
  const catTotals = {};
  state.expenses.forEach(e => { catTotals[e.category] = (catTotals[e.category]||0) + parseFloat(e.amount); });
  const maxVal = Math.max(...Object.values(catTotals), 1);
  const container = document.getElementById('cat-breakdown-list');
  const sorted = Object.entries(catTotals).sort((a,b)=>b[1]-a[1]);

  if(!sorted.length) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📊</div><div class="empty-title">No data</div></div>';
    return;
  }

  container.innerHTML = sorted.map(([catId, val]) => {
    const cat = getCat(catId);
    const pct = (val/maxVal*100).toFixed(1);
    return `<div class="cat-row" style="margin-bottom:14px;">
      <div class="cat-row-icon" style="background:${cat.bg}">${cat.icon}</div>
      <div class="cat-row-info">
        <div class="cat-row-name">${cat.label}</div>
        <div class="cat-row-bar-wrap">
          <div class="cat-row-bar" style="width:${pct}%;background:${cat.color}"></div>
        </div>
      </div>
      <div class="cat-row-amount">${fmt(val)}</div>
    </div>`;
  }).join('');
}

function refreshCharts() {
  renderAnalytics();
  showToast('Charts refreshed');
}

// ============================================================
// HISTORY / LOGS
// ============================================================
let logFilterActive = 'all';
function setLogFilter(f, btn) {
  logFilterActive = f;
  document.querySelectorAll('.filter-chip').forEach(c=>c.classList.remove('active'));
  btn.classList.add('active');
  state.logPage = 1;
  renderLogs();
}

function renderLogs() {
  const search = (document.getElementById('log-search').value||'').toLowerCase();
  let logs = state.logs;
  if(logFilterActive !== 'all') logs = logs.filter(l=>l.type===logFilterActive);
  if(search) logs = logs.filter(l=> l.desc.toLowerCase().includes(search) || l.type.includes(search));

  const total = logs.length;
  const pages = Math.ceil(total/MAX_PER_PAGE)||1;
  if(state.logPage > pages) state.logPage = 1;
  const paged = logs.slice((state.logPage-1)*MAX_PER_PAGE, state.logPage*MAX_PER_PAGE);

  const icons = { add:'➕', edit:'✏️', delete:'🗑', view:'👁' };
  const container = document.getElementById('log-list');

  if(!paged.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-title">No logs yet</div><div class="empty-sub">Activity will be recorded here as you use the app.</div></div>`;
  } else {
    container.innerHTML = `<div class="log-list">` + paged.map(l=>`
      <div class="log-item fade-in-up">
        <div class="log-badge ${l.type}">${icons[l.type]||'•'}</div>
        <div class="log-info">
          <div class="log-action">${escHtml(l.desc||l.type)}</div>
          <div class="log-time">${dayjs(l.timestamp).format('D MMM YYYY, HH:mm:ss')}</div>
        </div>
        <div class="log-id" style="font-family:monospace;font-size:10px;color:var(--text3);">${l.type.toUpperCase()}</div>
      </div>`).join('') + `</div>`;
  }

  // Pagination
  const pg = document.getElementById('log-pagination');
  pg.innerHTML = total > MAX_PER_PAGE ? `
    <button class="page-btn" onclick="setLogPage(${state.logPage-1})" ${state.logPage<=1?'disabled':''}>◀</button>
    <span class="page-info">Page ${state.logPage} / ${pages}</span>
    <button class="page-btn" onclick="setLogPage(${state.logPage+1})" ${state.logPage>=pages?'disabled':''}>▶</button>` : '';
}
function setLogPage(p) { state.logPage=p; renderLogs(); }

function clearAllLogs() {
  state.logs = [];
  saveLogs();
  renderLogs();
  showToast('Logs cleared');
}

// ============================================================
// MODAL HELPERS
// ============================================================
function openModal(id) {
  document.getElementById(id).classList.add('show');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('show');
}
// Close modal on overlay tap
document.querySelectorAll('.modal-overlay').forEach(el => {
  el.addEventListener('click', e => { if(e.target===el) closeModal(el.id); });
});

// ============================================================
// INIT
// ============================================================
function initDefaultMonthFilter() {
  const el = document.getElementById('home-month-filter');
  el.value = dayjs().format('YYYY-MM');
}

function init() {
  loadData();
  initDefaultMonthFilter();
  renderHome();

  // Seed demo data if empty
  if(state.expenses.length === 0) {
    const now = dayjs();
    const demo = [
      { id:genId(), amount:12.50, description:'McDonald\'s lunch', category:'food',         date: now.format('YYYY-MM-DD'), createdAt: now.format('YYYY-MM-DD HH:mm:ss'), updatedAt:null },
      { id:genId(), amount:35.00, description:'Grab to KLCC',      category:'transport',     date: now.subtract(1,'day').format('YYYY-MM-DD'), createdAt: now.subtract(1,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt:null },
      { id:genId(), amount:8.90,  description:'Netflix subscription',category:'entertainment',date: now.subtract(2,'day').format('YYYY-MM-DD'), createdAt: now.subtract(2,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt:null },
      { id:genId(), amount:150.00,description:'Programming textbook',category:'education',    date: now.subtract(3,'day').format('YYYY-MM-DD'), createdAt: now.subtract(3,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt:null },
      { id:genId(), amount:79.90, description:'H&M t-shirts',       category:'shopping',     date: now.subtract(4,'day').format('YYYY-MM-DD'), createdAt: now.subtract(4,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt:null },
      { id:genId(), amount:22.00, description:'Pharmacy vitamins',  category:'health',        date: now.subtract(5,'day').format('YYYY-MM-DD'), createdAt: now.subtract(5,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt:null },
      { id:genId(), amount:200.00,description:'Electricity bill',   category:'bills',         date: now.subtract(6,'day').format('YYYY-MM-DD'), createdAt: now.subtract(6,'day').format('YYYY-MM-DD HH:mm:ss'), updatedAt:null },
    ];
    state.expenses = demo;
    saveExpenses();
    addLog('add','system','Demo data seeded');
    renderHome();
  }
}

init();