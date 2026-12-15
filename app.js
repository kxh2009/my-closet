/* 我的衣橱 My Closet —— 纯前端 MVP，数据存 localStorage */

const STORAGE_KEY = 'my-closet-items-v1';
const HISTORY_KEY = 'my-closet-history-v1';

const CATEGORIES = {
  dress:     { label: '裙子',   emoji: '👗', color: '#fbd3df', zone: 'rail' },
  shoe:      { label: '鞋包',   emoji: '👠', color: '#e6d3f2', zone: 'drawer' },
  accessory: { label: '配饰',   emoji: '🎀', color: '#d8ecf0', zone: 'arch' },
  jk:        { label: 'JK/制服', emoji: '🎒', color: '#dde8f7', zone: 'rail' },
  other:     { label: '其他',   emoji: '🧺', color: '#ece3d4', zone: 'rail' },
};

let items = load();
let history = loadHistory();
let currentTab = 'closet';
let filterCategory = 'all';
let keyword = '';
let pendingImage = '';

/* ---------- 数据 ---------- */

function seedItems() {
  const now = Date.now();
  return [
    { id: uid(), name: '粉雾甜心 OP', category: 'dress', brand: '莓果工坊', boughtPrice: 489, currentPrice: 459, image: '', note: 'M 码', wishlist: false, createdAt: now - 500000 },
    { id: uid(), name: '海盐气泡 JSK', category: 'dress', brand: '海风社', boughtPrice: 368, currentPrice: 399, image: '', note: '', wishlist: false, createdAt: now - 400000 },
    { id: uid(), name: '胡桃匣子 SK', category: 'dress', brand: '森林制品', boughtPrice: 520, currentPrice: 480, image: '', note: '尾款待补', wishlist: false, createdAt: now - 300000 },
    { id: uid(), name: '茶色玛丽珍', category: 'shoe', brand: '', boughtPrice: 259, currentPrice: 239, image: '', note: '37 码', wishlist: false, createdAt: now - 200000 },
    { id: uid(), name: '蕾丝发箍', category: 'accessory', brand: '', boughtPrice: 79, currentPrice: 89, image: '', note: '', wishlist: false, createdAt: now - 100000 },
    { id: uid(), name: '奶白衬衫 JK', category: 'jk', brand: '', boughtPrice: 159, currentPrice: 159, image: '', note: '心愿款', wishlist: true, createdAt: now - 50000 },
    { id: uid(), name: '红白缎带蝴蝶结 OP', category: 'dress', brand: '', boughtPrice: 0, currentPrice: 0, image: '', note: '红白蕾丝多层裙 + 红色蝴蝶结 bnt 头饰 + 红玛丽珍鞋；双麻花辫。价格待补', wishlist: false, createdAt: now - 20000 },
  ];
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  const seeded = seedItems();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [];
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function pushHistory() {
  const total = totalValue();
  const last = history[history.length - 1];
  if (!last || last.value !== total || Date.now() - last.at > 3600 * 1000) {
    history.push({ at: Date.now(), value: total });
    if (history.length > 30) history.shift();
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }
}

function uid() {
  return 'id-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

/* ---------- 统计 ---------- */

function ownedItems() { return items.filter(i => !i.wishlist); }
function wishItems() { return items.filter(i => i.wishlist); }

function totalValue() {
  return ownedItems().reduce((s, i) => s + num(i.currentPrice), 0);
}
function totalCost() {
  return ownedItems().reduce((s, i) => s + num(i.boughtPrice), 0);
}
function profit() { return totalValue() - totalCost(); }
function profitRate() {
  const cost = totalCost();
  return cost > 0 ? (profit() / cost) * 100 : 0;
}
function num(v) { return parseFloat(v) || 0; }
function fmt(n) { return '¥' + num(n).toFixed(2); }

/* ---------- 渲染 ---------- */

function render() {
  renderTopbar();
  renderStats();
  renderTab();
}

function renderTopbar() {
  document.getElementById('wardrobeCount').textContent =
    `衣柜 ${ownedItems().length} · 心愿单 ${wishItems().length}`;
}

function renderStats() {
  const total = totalValue();
  const p = profit();
  const rate = profitRate();
  document.getElementById('statTotal').textContent = fmt(total);
  const profitEl = document.getElementById('statProfit');
  const rateEl = document.getElementById('statRate');
  profitEl.textContent = (p >= 0 ? '+' : '') + fmt(p);
  profitEl.className = 'stat-value ' + (p >= 0 ? 'profit-up' : 'profit-down');
  rateEl.textContent = (rate >= 0 ? '+' : '') + rate.toFixed(1) + '%';
  rateEl.className = 'stat-value ' + (rate >= 0 ? 'profit-up' : 'profit-down');
  drawTrend();
}

function drawTrend() {
  const svg = document.getElementById('trendChart');
  const data = history.map(h => h.value);
  if (data.length === 0) data.push(totalValue());
  const w = 300, h = 60, pad = 4;
  const min = Math.min(...data, 0);
  const max = Math.max(...data, 1);
  const range = max - min || 1;
  const x = i => pad + (i * (w - pad * 2)) / Math.max(data.length - 1, 1);
  const y = v => h - pad - ((v - min) / range) * (h - pad * 2);
  const points = data.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const lastColor = data[data.length - 1] >= data[0] ? '#5a9e77' : '#d06060';
  svg.innerHTML = `
    <polyline points="${points}" fill="none" stroke="${lastColor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    ${data.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="2.5" fill="${lastColor}"/>`).join('')}
  `;
}

function renderTab() {
  document.querySelectorAll('.tab[data-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab);
  });
  document.getElementById('viewCloset').classList.toggle('hidden', currentTab !== 'closet');
  document.getElementById('viewList').classList.toggle('hidden', currentTab !== 'list');
  document.getElementById('viewStats').classList.toggle('hidden', currentTab !== 'stats');
  document.getElementById('viewWish').classList.toggle('hidden', currentTab !== 'wish');
  document.getElementById('viewMe').classList.toggle('hidden', currentTab !== 'me');

  const titles = { closet: '我的衣柜', list: '全部宝贝', stats: '行情概览', wish: '心愿单', me: '我的' };
  document.getElementById('pageTitle').textContent = titles[currentTab] || '我的衣柜';

  if (currentTab === 'closet') renderCloset();
  if (currentTab === 'list') renderList();
  if (currentTab === 'stats') renderStatsPage();
  if (currentTab === 'wish') renderWish();
  if (currentTab === 'me') renderMe();
}

/* 衣柜可视化 */
function itemCard(item) {
  const cat = CATEGORIES[item.category] || CATEGORIES.other;
  const diff = num(item.currentPrice) - num(item.boughtPrice);
  const diffCls = diff >= 0 ? 'price-up' : 'price-down';
  return `
    <div class="hanger-item" data-id="${item.id}">
      <div class="thumb" style="background:${cat.color}">${item.image ? `<img src="${esc(item.image)}" alt="">` : cat.emoji}</div>
      <div class="name">${esc(item.name)}</div>
      <div class="price">${fmt(item.currentPrice)} <span class="${diffCls}">${diff >= 0 ? '+' : ''}${diff.toFixed(0)}</span></div>
    </div>`;
}

function renderCloset() {
  const view = document.getElementById('viewCloset');
  const owned = ownedItems();
  const rail = owned.filter(i => (CATEGORIES[i.category] || CATEGORIES.other).zone === 'rail');
  const drawers = owned.filter(i => (CATEGORIES[i.category] || CATEGORIES.other).zone === 'drawer');
  const arches = owned.filter(i => (CATEGORIES[i.category] || CATEGORIES.other).zone === 'arch');

  const railHtml = rail.length
    ? rail.map(itemCard).join('')
    : `<div class="closet-empty">挂衣杆还空着，点右下角 ＋ 添加第一条裙子</div>`;

  const drawerHtml = [0, 1, 2].map(idx => {
    const group = drawers.filter((_, i) => i % 3 === idx);
    const inner = group.map(itemCard).join('');
    return `
      <button class="drawer" data-drawer="${idx}">
        <span class="box-ico">📦</span>鞋盒 ${idx + 1}
        <div>${group.length ? group.length + ' 件' : '空盒'}</div>
      </button>
      <div class="drawer-items hidden" id="drawer-${idx}">${inner}</div>`;
  }).join('');

  const archHtml = [0, 1, 2].map(idx => {
    const group = arches.filter((_, i) => i % 3 === idx);
    return `
      <div class="arch">
        <span class="box-ico">${group.length ? '🎀' : '🕳️'}</span>
        ${group.length ? group.map(a => `<div>${esc(a.name)}</div>`).join('') : '空格子'}
      </div>`;
  }).join('');

  view.innerHTML = `
    <div class="closet">
      <div class="rod"></div>
      <div class="rail">${railHtml}</div>
      <div class="zone-title">鞋盒抽屉</div>
      <div class="drawers">${drawerHtml}</div>
      <div class="zone-title">配饰格子</div>
      <div class="arches">${archHtml}</div>
    </div>`;

  view.querySelectorAll('[data-id]').forEach(el =>
    el.addEventListener('click', () => openDetail(el.dataset.id)));
  view.querySelectorAll('.drawer').forEach(btn =>
    btn.addEventListener('click', () => {
      const box = document.getElementById('drawer-' + btn.dataset.drawer);
      box.classList.toggle('hidden');
      btn.classList.toggle('open');
    }));
}

/* 列表视图 */
function renderList() {
  const chips = document.getElementById('filterChips');
  const cats = ['all', ...Object.keys(CATEGORIES)];
  chips.innerHTML = cats.map(c => {
    const label = c === 'all' ? '全部' : CATEGORIES[c].label;
    return `<button class="chip ${filterCategory === c ? 'active' : ''}" data-cat="${c}">${label}</button>`;
  }).join('');
  chips.querySelectorAll('.chip').forEach(ch =>
    ch.addEventListener('click', () => { filterCategory = ch.dataset.cat; renderList(); }));

  const list = ownedItems().filter(i => {
    const matchCat = filterCategory === 'all' || i.category === filterCategory;
    const text = (i.name + i.brand + i.note).toLowerCase();
    const matchKw = !keyword || text.includes(keyword.toLowerCase());
    return matchCat && matchKw;
  });

  const grid = document.getElementById('listGrid');
  if (!list.length) {
    grid.innerHTML = `<div class="closet-empty" style="color:var(--ink-soft)">没有匹配的宝贝</div>`;
    return;
  }
  grid.innerHTML = list.map(item => {
    const cat = CATEGORIES[item.category] || CATEGORIES.other;
    const diff = num(item.currentPrice) - num(item.boughtPrice);
    const diffCls = diff >= 0 ? 'price-up' : 'price-down';
    return `
      <div class="card" data-id="${item.id}">
        <div class="thumb" style="background:${cat.color}">${item.image ? `<img src="${esc(item.image)}" alt="">` : cat.emoji}</div>
        <div class="card-body">
          <div class="name">${esc(item.name)}</div>
          <div class="meta">${cat.label}${item.brand ? ' · ' + esc(item.brand) : ''}</div>
          <div class="price-row">
            <span>${fmt(item.currentPrice)}</span>
            <span class="${diffCls}">${diff >= 0 ? '+' : ''}${diff.toFixed(0)}</span>
          </div>
        </div>
      </div>`;
  }).join('');
  grid.querySelectorAll('[data-id]').forEach(el =>
    el.addEventListener('click', () => openDetail(el.dataset.id)));
}

/* 行情页 */
function renderStatsPage() {
  const view = document.getElementById('viewStats');
  const owned = ownedItems();
  const byCat = Object.keys(CATEGORIES).map(c => ({
    cat: c,
    items: owned.filter(i => i.category === c),
  })).filter(g => g.items.length);

  const bars = byCat.map(g => {
    const val = g.items.reduce((s, i) => s + num(i.currentPrice), 0);
    const pct = totalValue() > 0 ? (val / totalValue()) * 100 : 0;
    return `
      <div class="bar-row">
        <span class="bar-label">${CATEGORIES[g.cat].label}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
        <span class="bar-val">${fmt(val)}</span>
      </div>`;
  }).join('') || `<div class="me-desc">衣柜还没有宝贝</div>`;

  view.innerHTML = `
    <div class="stat-block">
      <h3>持仓总览</h3>
      <div class="big-num">${fmt(totalValue())}</div>
      <div class="detail-line">购入成本 ${fmt(totalCost())} · 浮动盈亏
        <span class="${profit() >= 0 ? 'price-up' : 'price-down'}">${profit() >= 0 ? '+' : ''}${fmt(profit())}</span>
        （${profitRate() >= 0 ? '+' : ''}${profitRate().toFixed(1)}%）
      </div>
    </div>
    <div class="stat-block">
      <h3>分类占比</h3>
      ${bars}
    </div>
    <div class="stat-block">
      <h3>市值走势（本地快照）</h3>
      <div class="chart-wrap"><svg id="trendChartBig" viewBox="0 0 300 80" preserveAspectRatio="none"></svg></div>
    </div>`;

  const data = history.map(h => h.value);
  if (data.length) {
    const svg = document.getElementById('trendChartBig');
    const w = 300, h = 80, pad = 6;
    const min = Math.min(...data, 0), max = Math.max(...data, 1);
    const range = max - min || 1;
    const x = i => pad + (i * (w - pad * 2)) / Math.max(data.length - 1, 1);
    const y = v => h - pad - ((v - min) / range) * (h - pad * 2);
    const points = data.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    svg.innerHTML = `<polyline points="${points}" fill="none" stroke="#e88ba8" stroke-width="2.5"/>`;
  }
}

/* 心愿单 */
function renderWish() {
  const view = document.getElementById('viewWish');
  const list = wishItems();
  if (!list.length) {
    view.innerHTML = `<div class="closet-empty" style="color:var(--ink-soft)">心愿单是空的，看到喜欢的先记在这里</div>`;
    return;
  }
  view.innerHTML = `<div class="grid">` + list.map(item => {
    const cat = CATEGORIES[item.category] || CATEGORIES.other;
    return `
      <div class="card" data-id="${item.id}">
        <div class="thumb" style="background:${cat.color}">${item.image ? `<img src="${esc(item.image)}" alt="">` : cat.emoji}</div>
        <div class="card-body">
          <div class="name">${esc(item.name)}</div>
          <div class="meta">${cat.label}${item.brand ? ' · ' + esc(item.brand) : ''}</div>
          <div class="price-row"><span>${item.currentPrice ? fmt(item.currentPrice) : '价格待定'}</span></div>
        </div>
      </div>`;
  }).join('') + `</div>`;
  view.querySelectorAll('[data-id]').forEach(el =>
    el.addEventListener('click', () => openDetail(el.dataset.id)));
}

/* 我的 */
function renderMe() {
  const view = document.getElementById('viewMe');
  view.innerHTML = `
    <div class="me-list">
      <button class="me-item" id="btnExport">导出数据（JSON）</button>
      <button class="me-item" id="btnSeed">恢复示例数据</button>
      <button class="me-item danger" id="btnClear">清空全部数据</button>
    </div>
    <div class="me-desc">
      我的衣橱 My Closet · 纯前端 MVP<br/>
      所有数据只保存在当前浏览器 localStorage，不会上传服务器。
      行情估值仅为个人记账参考，不代表实际可售价格。
    </div>`;
  document.getElementById('btnExport').addEventListener('click', exportJson);
  document.getElementById('btnSeed').addEventListener('click', () => {
    if (confirm('确定用示例数据覆盖当前衣柜？')) {
      items = seedItems(); save(); pushHistory(); render();
    }
  });
  document.getElementById('btnClear').addEventListener('click', () => {
    if (confirm('确定清空全部宝贝和历史快照？此操作不可恢复。')) {
      items = []; history = [];
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(HISTORY_KEY);
      render();
    }
  });
}

function exportJson() {
  const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'my-closet.json';
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------- 弹窗 ---------- */

function openModal(item) {
  document.getElementById('modalTitle').textContent = item ? '编辑宝贝' : '添加宝贝';
  document.getElementById('fId').value = item ? item.id : '';
  document.getElementById('fName').value = item ? item.name : '';
  document.getElementById('fCategory').value = item ? item.category : 'dress';
  document.getElementById('fBought').value = item ? item.boughtPrice : '';
  document.getElementById('fCurrent').value = item ? item.currentPrice : '';
  document.getElementById('fBrand').value = item ? item.brand : '';
  document.getElementById('fImage').value = item ? item.image : '';
  document.getElementById('fNote').value = item ? item.note : '';
  document.getElementById('fWish').checked = item ? !!item.wishlist : false;
  pendingImage = item ? (item.image || '') : '';
  const preview = document.getElementById('fImagePreview');
  if (pendingImage) {
    preview.src = pendingImage;
    preview.classList.remove('hidden');
  } else {
    preview.removeAttribute('src');
    preview.classList.add('hidden');
  }
  document.getElementById('itemModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('itemModal').classList.add('hidden');
}

function openDetail(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  const cat = CATEGORIES[item.category] || CATEGORIES.other;
  const diff = num(item.currentPrice) - num(item.boughtPrice);
  const diffCls = diff >= 0 ? 'price-up' : 'price-down';
  const panel = document.getElementById('detailPanel');
  panel.innerHTML = `
    <div class="detail-head">
      <div class="thumb" style="background:${cat.color}">${item.image ? `<img src="${esc(item.image)}" alt="">` : cat.emoji}</div>
      <div class="info">
        <div class="name">${esc(item.name)}</div>
        <div class="detail-line">分类：${cat.label}</div>
        <div class="detail-line">品牌/系列：${item.brand ? esc(item.brand) : '未填'}</div>
        <div class="detail-line">购入价：${fmt(item.boughtPrice)}</div>
        <div class="detail-line">当前估值：${fmt(item.currentPrice)}
          <span class="${diffCls}">（${diff >= 0 ? '+' : ''}${diff.toFixed(2)}）</span>
        </div>
        ${item.note ? `<div class="detail-line">备注：${esc(item.note)}</div>` : ''}
        <div class="detail-line">${item.wishlist ? '🎀 在心愿单中' : '🗄️ 已入手'}</div>
      </div>
    </div>
    <div class="detail-actions">
      <button class="btn-ghost" id="btnEditDetail">编辑</button>
      ${item.wishlist ? '<button class="btn-primary" id="btnMoveOwned">移入衣柜</button>' : '<button class="btn-primary" id="btnMoveWish">加入心愿单</button>'}
      <button class="btn-danger" id="btnDelete">删除</button>
    </div>`;
  document.getElementById('detailModal').classList.remove('hidden');

  document.getElementById('btnEditDetail').addEventListener('click', () => {
    closeDetail(); openModal(item);
  });
  document.getElementById('btnDelete').addEventListener('click', () => {
    if (confirm('确定删除「' + item.name + '」？')) {
      items = items.filter(i => i.id !== id);
      save(); pushHistory(); closeDetail(); render();
    }
  });
  const moveBtn = document.getElementById('btnMoveOwned') || document.getElementById('btnMoveWish');
  moveBtn.addEventListener('click', () => {
    item.wishlist = !item.wishlist;
    save(); pushHistory(); closeDetail(); render();
  });
}

function closeDetail() {
  document.getElementById('detailModal').classList.add('hidden');
}

/* ---------- 事件绑定 ---------- */

document.getElementById('btnAddTop').addEventListener('click', () => openModal(null));
document.getElementById('btnFab').addEventListener('click', () => openModal(null));

document.querySelectorAll('.tab[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => { currentTab = btn.dataset.tab; renderTab(); });
});

document.getElementById('searchInput').addEventListener('input', e => {
  keyword = e.target.value;
  renderList();
});

document.getElementById('btnPickImage').addEventListener('click', () => {
  document.getElementById('fImageFile').click();
});
document.getElementById('fImageFile').addEventListener('change', e => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxW = 400;
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      pendingImage = canvas.toDataURL('image/jpeg', 0.85);
      const preview = document.getElementById('fImagePreview');
      preview.src = pendingImage;
      preview.classList.remove('hidden');
      document.getElementById('fImage').value = '';
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

document.getElementById('itemForm').addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('fId').value;
  const data = {
    name: document.getElementById('fName').value.trim(),
    category: document.getElementById('fCategory').value,
    boughtPrice: num(document.getElementById('fBought').value),
    currentPrice: num(document.getElementById('fCurrent').value),
    brand: document.getElementById('fBrand').value.trim(),
    image: pendingImage || document.getElementById('fImage').value.trim(),
    note: document.getElementById('fNote').value.trim(),
    wishlist: document.getElementById('fWish').checked,
  };
  if (!data.name) return;
  if (id) {
    const idx = items.findIndex(i => i.id === id);
    if (idx >= 0) items[idx] = { ...items[idx], ...data };
  } else {
    items.push({ id: uid(), ...data, createdAt: Date.now() });
  }
  save(); pushHistory(); closeModal(); render();
});

document.querySelector('[data-close]').addEventListener('click', closeModal);
document.querySelector('[data-close-detail]').addEventListener('click', closeDetail);

/* ---------- 工具 ---------- */

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

pushHistory();
render();
