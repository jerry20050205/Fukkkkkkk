const DEFAULT_STATE = {
  theme: "theme-paper",
  siteName: "反意义博物馆",
  eyebrow: "PUBLIC PERSONAL HALLUCINATION / 2026",
  heroTitle: "一个允许陌生人涂改的个人网站。",
  heroSubtitle: "它不负责解释我是谁，只负责暴露我的思维如何折叠、跳跃、误读、发光。",
  manifestoTitle: "我拒绝把个人网站做成一份顺从的简历。",
  manifestoBody: "这里更像一个正在发生的展厅：项目是标本，想法是噪音，访问者是共同作者。每一次点击、拖动、修改，都会把“我”的边界变得更不稳定。",
  roomA: { title: "系统思维的废墟", text: "把复杂任务拆成结构，再故意让结构露出裂缝。" },
  roomB: { title: "数据焦虑剧场", text: "数字不是答案，它只是把混乱换了一种字体。" },
  roomC: { title: "工程化浪漫", text: "如果灵感不能复现，它就只是一次事故。" },
  roomD: { title: "作品集反叙事", text: "不按时间线排列，而按情绪、风险、错误和野心排列。" },
  footerText: "Built as a public editable anti-portfolio. Hosted on Netlify."
};

const DEFAULT_FRAGMENTS = [
  { author: "策展人", text: "请不要理解这个网站，请绕着它走三圈。", createdAt: new Date().toISOString() },
  { author: "匿名观众", text: "我在这里留下一个没有功能的功能。", createdAt: new Date(Date.now() - 8600000).toISOString() },
  { author: "系统", text: "所有稳定的叙述都会在下一次刷新里变形。", createdAt: new Date(Date.now() - 18000000).toISOString() }
];

let state = { ...DEFAULT_STATE };
let fragments = [...DEFAULT_FRAGMENTS];
let isLive = false;
let editing = false;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function getPath(obj, path) {
  return path.split('.').reduce((acc, key) => acc && acc[key], obj);
}

function setPath(obj, path, value) {
  const parts = path.split('.');
  let current = obj;
  parts.slice(0, -1).forEach((key) => {
    if (!current[key] || typeof current[key] !== 'object') current[key] = {};
    current = current[key];
  });
  current[parts[parts.length - 1]] = value;
}

function sanitizeText(value, max = 800) {
  return String(value || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function setSync(status, label) {
  const pill = $('#syncPill');
  pill.className = `sync-pill ${status}`;
  pill.textContent = label;
}

function applyTheme(theme) {
  document.body.classList.remove('theme-noir', 'theme-candy', 'theme-paper');
  if (theme) document.body.classList.add(theme);
}

function renderState() {
  applyTheme(state.theme);
  $$('[data-edit-key]').forEach((el) => {
    const key = el.dataset.editKey;
    const value = getPath(state, key);
    if (typeof value === 'string' && el.textContent !== value) el.textContent = value;
  });
}

function renderFragments() {
  const grid = $('#fragmentGrid');
  grid.innerHTML = '';
  fragments.slice(0, 36).forEach((fragment, index) => {
    const card = document.createElement('article');
    card.className = 'fragment';
    card.style.setProperty('--tilt', `${((index % 7) - 3) * 0.9}deg`);

    const quote = document.createElement('blockquote');
    quote.textContent = fragment.text || '……';

    const footer = document.createElement('footer');
    const author = document.createElement('span');
    author.textContent = `@${fragment.author || '匿名'}`;
    const time = document.createElement('span');
    const date = fragment.createdAt ? new Date(fragment.createdAt) : new Date();
    time.textContent = Number.isNaN(date.valueOf()) ? 'unknown' : date.toLocaleDateString('zh-CN');
    footer.append(author, time);

    card.append(quote, footer);
    grid.appendChild(card);
  });
}

function saveLocal() {
  localStorage.setItem('postmodern-state', JSON.stringify(state));
  localStorage.setItem('postmodern-fragments', JSON.stringify(fragments));
}

function loadLocal() {
  try {
    const localState = JSON.parse(localStorage.getItem('postmodern-state') || 'null');
    const localFragments = JSON.parse(localStorage.getItem('postmodern-fragments') || 'null');
    if (localState) state = { ...DEFAULT_STATE, ...localState };
    if (Array.isArray(localFragments)) fragments = localFragments;
  } catch (_) {}
}

async function loadCmsContent() {
  try {
    const cms = await fetchJson(`/content/site.json?v=${Date.now()}`);
    if (cms.state && typeof cms.state === 'object') {
      state = { ...state, ...cms.state };
    }
    if (Array.isArray(cms.fragments)) {
      fragments = cms.fragments.map((item) => ({
        author: sanitizeText(item.author || '匿名观众', 24),
        text: sanitizeText(item.text || '', 220),
        createdAt: item.createdAt || new Date().toISOString()
      })).filter((item) => item.text);
    }
  } catch (_) {}
}

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function loadRemote() {
  try {
    await loadCmsContent();
    const remoteState = await fetchJson('/api/state');
    const remoteFragments = await fetchJson('/api/fragments');
    if (remoteState.state && typeof remoteState.state === 'object') {
      state = { ...state, ...remoteState.state };
    }
    if (Array.isArray(remoteFragments.fragments)) {
      fragments = remoteFragments.fragments;
    }
    isLive = true;
    setSync('live', 'admin + public edit: live');
  } catch (error) {
    isLive = false;
    await loadCmsContent();
    loadLocal();
    setSync('local', 'admin/static + local edit');
  }
  renderState();
  renderFragments();
}

async function saveRemoteState() {
  const editCode = $('#editCode')?.value || '';
  if (!isLive) {
    saveLocal();
    showToast('已保存到本机。接入 Netlify Functions 后可公共同步。');
    return;
  }
  try {
    await fetchJson('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state, editCode })
    });
    saveLocal();
    showToast('公共版本已保存。');
  } catch (error) {
    saveLocal();
    showToast('线上保存失败，已保存到本机。');
  }
}

async function addFragment(author, text, editCode = '') {
  const fragment = {
    author: sanitizeText(author || '匿名观众', 24),
    text: sanitizeText(text, 220),
    createdAt: new Date().toISOString()
  };
  if (!fragment.text) {
    showToast('先写点什么。');
    return;
  }

  if (isLive) {
    try {
      const payload = await fetchJson('/api/fragments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fragment, editCode, seedFragments: fragments.slice(0, 60) })
      });
      fragments = payload.fragments || [fragment, ...fragments];
      renderFragments();
      saveLocal();
      showToast('碎片已进入公共墙。');
      return;
    } catch (error) {
      showToast('公共发布失败，已落入本机缓存。');
    }
  }

  fragments = [fragment, ...fragments].slice(0, 60);
  renderFragments();
  saveLocal();
}

function enableEditing() {
  editing = !editing;
  document.body.classList.toggle('editing', editing);
  $$('[data-edit-key]').forEach((el) => {
    el.contentEditable = editing ? 'true' : 'false';
    el.spellcheck = false;
  });
  showToast(editing ? '编辑模式开启：点击文字就能改。' : '编辑模式关闭。');
}

function bindContentEditable() {
  $$('[data-edit-key]').forEach((el) => {
    el.addEventListener('input', () => {
      if (!editing) return;
      setPath(state, el.dataset.editKey, sanitizeText(el.textContent, 1000));
      saveLocal();
    });
  });
}

function randomizeTheme() {
  const themes = ['theme-paper', 'theme-noir', 'theme-candy'];
  const next = themes[Math.floor(Math.random() * themes.length)];
  state.theme = next;
  applyTheme(next);
  saveLocal();
  showToast(`风格已偏移：${next.replace('theme-', '')}`);
}

function panicReset() {
  if (!confirm('清空本机缓存并恢复默认？线上公共内容不会被清空。')) return;
  localStorage.removeItem('postmodern-state');
  localStorage.removeItem('postmodern-fragments');
  state = { ...DEFAULT_STATE };
  fragments = [...DEFAULT_FRAGMENTS];
  renderState();
  renderFragments();
  showToast('本机已恢复默认。');
}

function exportJson() {
  const blob = new Blob([JSON.stringify({ state, fragments }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'postmodern-site-content.json';
  a.click();
  URL.revokeObjectURL(url);
}

function makeDraggable() {
  $$('.draggable').forEach((el) => {
    let active = false;
    let offsetX = 0;
    let offsetY = 0;
    el.addEventListener('pointerdown', (event) => {
      active = true;
      el.setPointerCapture(event.pointerId);
      const rect = el.getBoundingClientRect();
      offsetX = event.clientX - rect.left;
      offsetY = event.clientY - rect.top;
    });
    el.addEventListener('pointermove', (event) => {
      if (!active) return;
      const stage = $('#artifactStage').getBoundingClientRect();
      el.style.left = `${event.clientX - stage.left - offsetX}px`;
      el.style.top = `${event.clientY - stage.top - offsetY}px`;
    });
    el.addEventListener('pointerup', () => { active = false; });
  });
}

function drawChaos() {
  const canvas = $('#chaosCanvas');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function frame() {
    t += 0.006;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.38;
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      const y = (i / 26) * innerHeight;
      for (let x = 0; x < innerWidth; x += 24) {
        const noise = Math.sin(x * 0.011 + t * 8 + i) * 18 + Math.cos(x * 0.021 + t * 4) * 9;
        if (x === 0) ctx.moveTo(x, y + noise);
        else ctx.lineTo(x, y + noise);
      }
      ctx.strokeStyle = i % 3 === 0 ? '#ff355e' : i % 3 === 1 ? '#20d7ff' : '#111111';
      ctx.stroke();
    }
    requestAnimationFrame(frame);
  }
  frame();
}

function bindCursor() {
  const orbit = $('#cursorOrbit');
  window.addEventListener('pointermove', (event) => {
    orbit.style.left = `${event.clientX}px`;
    orbit.style.top = `${event.clientY}px`;
  });
}

function bindButtons() {
  $('#editToggle').addEventListener('click', enableEditing);
  $('#randomizeBtn').addEventListener('click', randomizeTheme);
  $('#saveStateBtn').addEventListener('click', saveRemoteState);
  $('#panicBtn').addEventListener('click', panicReset);
  $('#exportBtn').addEventListener('click', exportJson);
  $('#collapseMeaningBtn').addEventListener('click', () => document.body.classList.toggle('meaning-collapse'));
  $('#fragmentForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    await addFragment($('#fragmentAuthor').value, $('#fragmentText').value, $('#editCode').value);
    $('#fragmentText').value = '';
  });
}

async function boot() {
  renderState();
  renderFragments();
  bindButtons();
  bindContentEditable();
  makeDraggable();
  drawChaos();
  bindCursor();
  await loadRemote();
}

boot();
