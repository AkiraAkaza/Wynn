(() => {
  const DISCORD_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>`;
  const PAW_SVG = `<svg width="20" height="20" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true"><circle cx="22" cy="24" r="5.5"/><circle cx="42" cy="24" r="5.5"/><circle cx="16" cy="35" r="4.5"/><circle cx="48" cy="35" r="4.5"/><path d="M32 30c-7.5 0-12 5.2-12 10.6 0 4.6 3.5 7.4 8 7.4 2.3 0 3.2-.8 4-.8s1.7.8 4 .8c4.5 0 8-2.8 8-7.4C44 35.2 39.5 30 32 30z"/></svg>`;

  const ICON_PATHS = {
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
    scroll: '<path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    switch: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    hash: '<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    door: '<path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  };

  function icon(name, size = 16) {
    const body = ICON_PATHS[name] || ICON_PATHS.info;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  const VALID_DASH_TABS = new Set(['overview', 'general', 'welcome', 'automod', 'antinuke', 'logging', 'levels', 'community']);
  const VALID_WELCOME_SUBS = new Set(['welcome', 'farewell', 'joindm']);
  const ALL_SECTIONS = ['general', 'welcome', 'farewell', 'joindm', 'automod', 'antinuke', 'logging', 'levels', 'autorole', 'community'];

  const state = {
    lang: localStorage.getItem('wynn_lang') === 'en' ? 'en' : 'vi',
    info: null,
    auth: { authenticated: false, oauthConfigured: false, callbackUrl: '', user: null },
    commands: { vi: null, en: null },
    cmdFilter: { category: 'all', query: '' },
    heroMockTab: 'security',
    guildsData: null,
    guildSearch: '',
    currentGuildId: null,
    dashTab: 'overview',
    welcomeSubtab: 'welcome',
    guildOverview: null,
    guildSettings: null,
    draftSettings: null,
    saving: false,
    testingWelcome: false,
    welcomeTestResult: null,
    userMenuOpen: false,
    mobileMenuOpen: false,
    pendingNavAction: null,
    error: null,
  };

  const T = () => window.WYNN_I18N[state.lang] || window.WYNN_I18N.vi;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatNum(n) {
    return new Intl.NumberFormat(state.lang === 'vi' ? 'vi-VN' : 'en-US').format(Number(n || 0));
  }

  function formatUptime(ms) {
    const s = Math.floor((ms || 0) / 1000);
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${m}m`;
    return `${Math.max(1, m)}m`;
  }

  function initials(name) {
    return String(name || 'S')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'S';
  }

  function safeColor(hex, fallback = '#F4C2C2') {
    return /^#[0-9a-fA-F]{6}$/.test(String(hex || '').trim()) ? String(hex).trim() : fallback;
  }

  function computeDirtySections() {
    if (!state.guildSettings || !state.draftSettings || getRoute().page !== 'guild') return [];
    const dirty = [];
    for (const sec of ALL_SECTIONS) {
      if (JSON.stringify(state.draftSettings[sec]) !== JSON.stringify(state.guildSettings[sec])) {
        dirty.push(sec);
      }
    }
    return dirty;
  }

  function hasUnsavedChanges() {
    return computeDirtySections().length > 0;
  }

  function showToast(message, type = 'info') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const iconName = type === 'success' ? 'check' : type === 'error' ? 'alert' : 'info';
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `${icon(iconName, 16)}<span>${esc(message)}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 240);
    }, 3400);
  }

  async function api(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function getRoute() {
    const p = window.location.pathname.replace(/\/+$/, '') || '/';
    if (p === '/' || p === '') return { page: 'home' };
    if (p === '/commands' || p === '/help') return { page: 'commands' };
    if (p === '/dashboard') return { page: 'servers' };
    const m = p.match(/^\/dashboard\/(\d{15,22})$/);
    if (m) return { page: 'guild', guildId: m[1] };
    return { page: 'home' };
  }

  function syncUrlParams(paramsObj) {
    const url = new URL(window.location.href);
    for (const [k, v] of Object.entries(paramsObj)) {
      if (v === null || v === undefined || v === '' || v === 'all') {
        url.searchParams.delete(k);
      } else {
        url.searchParams.set(k, String(v));
      }
    }
    const next = `${url.pathname}${url.search}`;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState({}, '', next);
    }
  }

  function readRouteParams() {
    const params = new URLSearchParams(window.location.search);
    const route = getRoute();
    if (route.page === 'commands') {
      state.cmdFilter.category = params.get('cat') || 'all';
      state.cmdFilter.query = params.get('q') || '';
    } else if (route.page === 'guild') {
      const tab = params.get('tab');
      const sub = params.get('sub');
      state.dashTab = VALID_DASH_TABS.has(tab) ? tab : 'overview';
      state.welcomeSubtab = VALID_WELCOME_SUBS.has(sub) ? sub : 'welcome';
    }
  }

  function updateDocumentTitle() {
    const botName = state.info?.botName || 'Wynn';
    const t = T();
    const route = getRoute();
    if (route.page === 'commands') {
      document.title = `${t.commands.title} · ${botName}`;
    } else if (route.page === 'servers') {
      document.title = `${t.nav.dashboard} · ${botName}`;
    } else if (route.page === 'guild') {
      const gName = state.guildOverview?.guild?.name;
      document.title = gName ? `${gName} · ${botName}` : `${t.nav.dashboard} · ${botName}`;
    } else {
      document.title = `${botName} · Bot Discord & Dashboard`;
    }
  }

  function performNavigate(rawPath) {
    const url = new URL(rawPath, window.location.origin);
    const nextFull = `${url.pathname}${url.search}`;
    if (nextFull !== `${window.location.pathname}${window.location.search}`) {
      window.history.pushState({}, '', nextFull);
    }
    state.userMenuOpen = false;
    state.mobileMenuOpen = false;
    state.welcomeTestResult = null;
    window.scrollTo({ top: 0, behavior: 'auto' });
    handleRoute();
  }

  function confirmNavigation(actionFn) {
    if (!hasUnsavedChanges()) {
      actionFn();
      return;
    }
    state.pendingNavAction = actionFn;
    renderDialog();
  }

  function navigate(path) {
    confirmNavigation(() => performNavigate(path));
  }

  function setLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'vi';
    localStorage.setItem('wynn_lang', state.lang);
    document.documentElement.lang = state.lang;
    const skip = document.getElementById('skip-link');
    if (skip) skip.textContent = T().common.skipToContent;
    renderAll();
    const r = getRoute();
    if (r.page === 'commands' && !state.commands[state.lang]) {
      loadCommands(state.lang);
    }
  }

  async function bootstrap() {
    document.documentElement.lang = state.lang;
    const skip = document.getElementById('skip-link');
    if (skip) skip.textContent = T().common.skipToContent;

    const [info, auth] = await Promise.all([
      api('/api/info').catch(() => null),
      api('/api/auth/me').catch(() => ({ authenticated: false, oauthConfigured: false, user: null })),
    ]);
    state.info = info;
    state.auth = auth;
    await handleRoute();
  }

  async function handleRoute() {
    readRouteParams();
    const route = getRoute();
    state.error = null;
    updateDocumentTitle();
    renderNavbar();
    renderFooter();
    renderSaveBar();
    renderDialog();

    if (route.page === 'home') {
      state.currentGuildId = null;
      renderHome();
      return;
    }

    if (route.page === 'commands') {
      state.currentGuildId = null;
      if (!state.commands[state.lang]) {
        renderLoader();
        await loadCommands(state.lang);
      } else {
        renderCommands();
      }
      return;
    }

    if (route.page === 'servers') {
      state.currentGuildId = null;
      if (!state.auth.authenticated) {
        renderAuthGate();
        return;
      }
      if (!state.guildsData) {
        renderLoader();
        try {
          state.guildsData = await api('/api/guilds');
        } catch (err) {
          if (err.status === 401) {
            state.auth.authenticated = false;
            renderAuthGate();
            return;
          }
          state.error = err.message;
        }
      }
      renderServerSelector();
      return;
    }

    if (route.page === 'guild') {
      if (!state.auth.authenticated) {
        renderAuthGate(`/dashboard/${route.guildId}`);
        return;
      }
      state.currentGuildId = route.guildId;
      await loadGuildWorkspace(route.guildId);
    }
  }

  async function loadCommands(lang) {
    try {
      state.commands[lang] = await api(`/api/commands?lang=${lang}`);
    } catch (err) {
      state.error = err.message;
    }
    if (getRoute().page === 'commands') renderCommands();
  }

  async function loadGuildWorkspace(guildId) {
    renderLoader();
    try {
      const [overview, settingsPayload] = await Promise.all([
        api(`/api/guilds/${guildId}/overview`),
        api(`/api/guilds/${guildId}/settings`).catch((err) => ({ _error: err.message, settings: null })),
      ]);
      state.guildOverview = overview;
      state.guildSettings = settingsPayload.settings || null;
      state.draftSettings = state.guildSettings ? deepClone(state.guildSettings) : null;
      state.error = settingsPayload._error || null;
    } catch (err) {
      if (err.status === 401) {
        state.auth.authenticated = false;
        renderAuthGate(`/dashboard/${guildId}`);
        return;
      }
      state.guildOverview = null;
      state.guildSettings = null;
      state.draftSettings = null;
      state.error = err.message;
    }
    updateDocumentTitle();
    renderGuildDashboard();
  }

  function renderAll() {
    updateDocumentTitle();
    renderNavbar();
    renderFooter();
    renderSaveBar();
    renderDialog();
    const r = getRoute();
    if (r.page === 'home') renderHome();
    else if (r.page === 'commands') renderCommands();
    else if (r.page === 'servers') state.auth.authenticated ? renderServerSelector() : renderAuthGate();
    else if (r.page === 'guild') state.auth.authenticated ? renderGuildDashboard() : renderAuthGate(`/dashboard/${r.guildId}`);
  }

  function renderLoader() {
    const app = document.getElementById('app');
    app.innerHTML = `<div class="container"><div class="loader-wrap" role="status"><div class="spinner" aria-hidden="true"></div><span>${esc(T().common.loading)}</span></div></div>`;
  }

  /* ================= NAVBAR & MOBILE DRAWER ================= */
  function renderNavbar() {
    const t = T();
    const route = getRoute();
    const botName = state.info?.botName || 'Wynn';
    const avatar = state.info?.botAvatarUrl;
    const nav = document.getElementById('navbar');

    const userArea = state.auth.authenticated && state.auth.user
      ? `
        <div class="user-menu">
          <button
            class="user-chip"
            id="user-menu-btn"
            type="button"
            aria-expanded="${state.userMenuOpen ? 'true' : 'false'}"
            aria-haspopup="menu"
            aria-controls="user-dropdown"
          >
            <img src="${esc(state.auth.user.avatarUrl)}" alt="${esc(state.auth.user.globalName)}" width="28" height="28" />
            <span translate="no">${esc(state.auth.user.globalName)}</span>
          </button>
          <div class="user-dropdown ${state.userMenuOpen ? 'open' : ''}" id="user-dropdown" role="menu">
            <div class="dropdown-header">
              <div class="dropdown-name" translate="no">${esc(state.auth.user.globalName)}</div>
              <div class="dropdown-handle" translate="no">@${esc(state.auth.user.username)}</div>
            </div>
            <a class="dropdown-item" href="/dashboard" data-nav="/dashboard" role="menuitem">${icon('settings', 15)}<span>${esc(t.nav.manageServers)}</span></a>
            <a class="dropdown-item" href="/auth/login?switch=1" role="menuitem">${icon('switch', 15)}<span>${esc(t.nav.switchAccount)}</span></a>
            <button class="dropdown-item danger" id="logout-btn" type="button" role="menuitem">${icon('logout', 15)}<span>${esc(t.nav.logout)}</span></button>
          </div>
        </div>
      `
      : `
        <a class="btn btn-discord btn-sm" href="/auth/login">
          ${DISCORD_SVG}
          <span>${esc(t.nav.login)}</span>
        </a>
      `;

    nav.innerHTML = `
      <div class="container nav-inner">
        <a class="brand" href="/" data-nav="/">
          <span class="brand-avatar">${avatar ? `<img src="${esc(avatar)}" alt="${esc(botName)}" width="34" height="34" />` : PAW_SVG}</span>
          <span translate="no">${esc(botName)}</span>
          <span class="brand-pill" translate="no">v2</span>
        </a>
        <nav class="nav-links" aria-label="Main">
          <a class="nav-link ${route.page === 'home' ? 'active' : ''}" href="/" data-nav="/">${esc(t.nav.home)}</a>
          <a class="nav-link ${route.page === 'commands' ? 'active' : ''}" href="/commands" data-nav="/commands">${esc(t.nav.commands)}</a>
          <a class="nav-link ${route.page === 'servers' || route.page === 'guild' ? 'active' : ''}" href="/dashboard" data-nav="/dashboard">${esc(t.nav.dashboard)}</a>
          <a class="nav-link" href="/support" target="_blank" rel="noopener">${esc(t.nav.support)}</a>
        </nav>
        <div class="nav-actions">
          <div class="lang-toggle" role="group" aria-label="Language">
            <button type="button" class="lang-btn ${state.lang === 'vi' ? 'active' : ''}" data-lang="vi" aria-pressed="${state.lang === 'vi' ? 'true' : 'false'}">VI</button>
            <button type="button" class="lang-btn ${state.lang === 'en' ? 'active' : ''}" data-lang="en" aria-pressed="${state.lang === 'en' ? 'true' : 'false'}">EN</button>
          </div>
          ${userArea}
          <button
            type="button"
            class="nav-menu-btn"
            id="mobile-menu-btn"
            aria-label="${esc(t.common.menu)}"
            aria-expanded="${state.mobileMenuOpen ? 'true' : 'false'}"
            aria-controls="mobile-nav"
          >
            ${icon(state.mobileMenuOpen ? 'x' : 'menu', 18)}
          </button>
        </div>
      </div>
      <nav class="mobile-nav-drawer" id="mobile-nav" aria-label="Mobile navigation" ${state.mobileMenuOpen ? '' : 'hidden'}>
        <a class="mobile-nav-link ${route.page === 'home' ? 'active' : ''}" href="/" data-nav="/">${esc(t.nav.home)}</a>
        <a class="mobile-nav-link ${route.page === 'commands' ? 'active' : ''}" href="/commands" data-nav="/commands">${esc(t.nav.commands)}</a>
        <a class="mobile-nav-link ${route.page === 'servers' || route.page === 'guild' ? 'active' : ''}" href="/dashboard" data-nav="/dashboard">${esc(t.nav.dashboard)}</a>
        <a class="mobile-nav-link" href="/support" target="_blank" rel="noopener"><span>${esc(t.nav.support)}</span>${icon('external', 14)}</a>
      </nav>
    `;
  }

  /* ================= FOOTER ================= */
  function renderFooter() {
    const t = T();
    const botName = state.info?.botName || 'Wynn';
    document.getElementById('footer').innerHTML = `
      <div class="container footer-inner">
        <div><strong translate="no">${esc(botName)}</strong> — ${esc(t.footer.tagline)}</div>
        <div class="footer-links">
          <a href="/commands" data-nav="/commands">${esc(t.footer.commands)}</a>
          <a href="/dashboard" data-nav="/dashboard">${esc(t.footer.dashboard)}</a>
          <a href="/invite" target="_blank" rel="noopener">${esc(t.footer.invite)}</a>
          <a href="/support" target="_blank" rel="noopener">${esc(t.footer.support)}</a>
        </div>
      </div>
    `;
  }

  /* ================= HOME / SHOWCASE PAGE ================= */
  function getHeroMockData() {
    const vi = state.lang === 'vi';
    const prefix = state.info?.prefix || ',';
    const presets = {
      security: {
        channel: 'security-logs',
        icon: 'shield',
        command: `${prefix}antinuke status`,
        title: vi ? 'AntiNuke & AutoMod đang bảo vệ' : 'AntiNuke & AutoMod Active',
        desc: vi
          ? `Đã chặn hành vi xóa kênh trái phép và kích hoạt lọc spam tự động qua lệnh <code translate="no">${esc(prefix)}antinuke</code>.`
          : `Blocked unauthorized channel deletion and enforced smart chat filters via <code translate="no">${esc(prefix)}antinuke</code>.`,
        stats: [
          { label: 'AntiNuke', value: vi ? 'Bật · Tước quyền' : 'Active · Strip All' },
          { label: 'AutoMod', value: vi ? '7 bộ lọc hoạt động' : '7 Filters Online' },
        ],
      },
      levels: {
        channel: 'general-chat',
        icon: 'sparkles',
        command: '/rank',
        title: vi ? 'Thẻ Rank & Cấp Độ Cộng Đồng' : 'Community Rank & Leveling',
        desc: vi
          ? 'Thành viên nhận XP khi trò chuyện hoặc voice, tự động trao role phần thưởng qua <code translate="no">/rank</code>.'
          : 'Members earn XP in chat & voice channels and unlock stacked role rewards via <code translate="no">/rank</code>.',
        stats: [
          { label: vi ? 'Hạng hiện tại' : 'Current Rank', value: '#1 · Level 42' },
          { label: 'XP Voice + Chat', value: '18,450 XP' },
        ],
      },
      music: {
        channel: 'music-lounge',
        icon: 'music',
        command: `${prefix}play Midnight City`,
        title: vi ? 'Đang phát qua Lavalink / Poru' : 'Now Playing via Lavalink / Poru',
        desc: vi
          ? 'Chất lượng âm thanh ổn định, hỗ trợ hàng chờ, bộ lọc âm thanh, lời bài hát và chế độ 24/7.'
          : 'High-fidelity playback with queue management, audio filters, synced lyrics and 24/7 mode.',
        stats: [
          { label: vi ? 'Bài hát' : 'Track', value: 'Midnight City · 4:03' },
          { label: vi ? 'Hàng chờ' : 'Queue', value: vi ? '12 bài · Autoplay Bật' : '12 tracks · Autoplay On' },
        ],
      },
      economy: {
        channel: 'economy-hub',
        icon: 'coins',
        command: `${prefix}stocks`,
        title: vi ? 'Kinh Tế Xuyên Server & Cổ Phiếu' : 'Cross-Server Economy & Stocks',
        desc: vi
          ? 'Kiếm xu, giao dịch cổ phiếu theo thời gian thực, mua vật phẩm và leo bảng xếp hạng.'
          : 'Earn coins, trade live stocks, unlock profile themes and compete on global leaderboards.',
        stats: [
          { label: vi ? 'Số dư ví' : 'Wallet Balance', value: '124,800 Coins' },
          { label: vi ? 'Danh mục cổ phiếu' : 'Stock Portfolio', value: '+14.8%' },
        ],
      },
    };
    return presets[state.heroMockTab] || presets.security;
  }

  function renderHeroMockInner() {
    const t = T();
    const info = state.info || {};
    const botName = info.botName || 'Wynn';
    const mock = getHeroMockData();

    return `
      <div class="mock-topbar">
        <div class="mock-channel">
          ${icon('hash', 15)}
          <span translate="no">${esc(mock.channel)}</span>
        </div>
        <span class="mock-preview-tag">${esc(t.hero.previewLabel)}</span>
      </div>
      <div class="mock-body">
        <div class="mock-msg">
          <div class="mock-ava">
            ${info.botAvatarUrl ? `<img src="${esc(info.botAvatarUrl)}" alt="${esc(botName)}" width="36" height="36" />` : PAW_SVG}
          </div>
          <div class="mock-content">
            <div class="mock-author">
              <span translate="no">${esc(botName)}</span>
              <span class="app-tag" translate="no">APP</span>
              <span class="mock-time">${esc(t.hero.previewSampleTime)}</span>
            </div>
            <div class="mock-v2-card">
              <div class="mock-v2-head">
                <span class="mock-v2-icon">${icon(mock.icon, 16)}</span>
                <span>${esc(mock.title)}</span>
              </div>
              <div class="mock-v2-text">${mock.desc}</div>
              <div class="mock-v2-pills">
                ${mock.stats.map((s) => `
                  <div class="mock-stat-pill">
                    <small>${esc(s.label)}</small>
                    <strong class="tabular">${esc(s.value)}</strong>
                  </div>
                `).join('')}
              </div>
              <div class="mock-tabs" role="tablist" aria-label="${esc(t.hero.previewLabel)}">
                <button type="button" role="tab" aria-selected="${state.heroMockTab === 'security' ? 'true' : 'false'}" class="mock-tab ${state.heroMockTab === 'security' ? 'active' : ''}" data-mock-tab="security">
                  ${icon('shield', 13)}<span>${esc(t.hero.tabs.security)}</span>
                </button>
                <button type="button" role="tab" aria-selected="${state.heroMockTab === 'levels' ? 'true' : 'false'}" class="mock-tab ${state.heroMockTab === 'levels' ? 'active' : ''}" data-mock-tab="levels">
                  ${icon('sparkles', 13)}<span>${esc(t.hero.tabs.levels)}</span>
                </button>
                <button type="button" role="tab" aria-selected="${state.heroMockTab === 'music' ? 'true' : 'false'}" class="mock-tab ${state.heroMockTab === 'music' ? 'active' : ''}" data-mock-tab="music">
                  ${icon('music', 13)}<span>${esc(t.hero.tabs.music)}</span>
                </button>
                <button type="button" role="tab" aria-selected="${state.heroMockTab === 'economy' ? 'true' : 'false'}" class="mock-tab ${state.heroMockTab === 'economy' ? 'active' : ''}" data-mock-tab="economy">
                  ${icon('coins', 13)}<span>${esc(t.hero.tabs.economy)}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="mock-cmd-bar">
        <div class="mock-cmd-code" translate="no">
          ${icon('terminal', 14)}
          <span>${esc(mock.command)}</span>
        </div>
        <button type="button" class="cmd-copy" data-copy="${esc(mock.command)}" aria-label="${esc(t.hero.copyCmd)}">
          ${icon('copy', 13)}<span>${esc(t.commands.copy)}</span>
        </button>
      </div>
    `;
  }

  function renderTelemetryBand() {
    const t = T();
    const info = state.info || {};
    const isOnline = Boolean(info.online);
    const cmdCount = info.commandCount || 200;
    const catCount = info.categoryCount || 10;
    const langCount = Array.isArray(info.languages) && info.languages.length ? info.languages.length : 14;

    if (isOnline) {
      return `
        <div class="telemetry-wrap">
          <div class="telemetry-band">
            <div class="telemetry-cell">
              <div class="stat-label">${esc(t.stats.servers)}</div>
              <div class="stat-value tabular">${formatNum(info.guildCount)}</div>
              <div class="stat-sub">${esc(t.stats.serversSub)}</div>
            </div>
            <div class="telemetry-cell">
              <div class="stat-label">${esc(t.stats.users)}</div>
              <div class="stat-value tabular">${formatNum(info.userCount)}</div>
              <div class="stat-sub">${esc(t.stats.usersSub)}</div>
            </div>
            <div class="telemetry-cell">
              <div class="stat-label">${esc(t.stats.commands)}</div>
              <div class="stat-value tabular">${formatNum(cmdCount)}+</div>
              <div class="stat-sub">${esc(t.stats.commandsSub)}</div>
            </div>
            <div class="telemetry-cell">
              <div class="stat-label">${esc(t.stats.latency)}</div>
              <div class="stat-value tabular">${formatNum(info.ping)} ms</div>
              <div class="stat-sub tabular">${esc(t.stats.uptimePrefix)} ${esc(formatUptime(info.uptimeMs))}</div>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="telemetry-wrap">
        <div class="telemetry-band">
          <div class="telemetry-cell">
            <div class="stat-label">${esc(t.stats.commands)}</div>
            <div class="stat-value tabular">${formatNum(cmdCount)}+</div>
            <div class="stat-sub">${esc(t.stats.commandsSub)}</div>
          </div>
          <div class="telemetry-cell">
            <div class="stat-label">${esc(t.hero.categoriesLabel)}</div>
            <div class="stat-value tabular">${formatNum(catCount)}</div>
            <div class="stat-sub">${esc(t.stats.serversSub)}</div>
          </div>
          <div class="telemetry-cell">
            <div class="stat-label">${esc(t.hero.languagesLabel)}</div>
            <div class="stat-value tabular">${formatNum(langCount)}</div>
            <div class="stat-sub">${esc(t.hero.metaLang)}</div>
          </div>
          <div class="telemetry-cell">
            <div class="stat-label">${esc(t.stats.latency)}</div>
            <div class="stat-value">${esc(t.hero.offline)}</div>
            <div class="stat-sub">${esc(t.stats.previewMode)}</div>
          </div>
        </div>
        <div class="telemetry-note">
          ${icon('info', 14)}
          <span>${esc(t.hero.telemetryOffline)}</span>
        </div>
      </div>
    `;
  }

  function renderFeatureExtra(item, t) {
    if (item.icon === 'shield') {
      return `
        <div class="spotlight-matrix">
          ${(t.features.spotlightSecurityBadges || []).map((label) => `
            <span class="matrix-pill"><span class="matrix-dot" aria-hidden="true"></span>${esc(label)}</span>
          `).join('')}
        </div>
      `;
    }
    if (item.icon === 'chart') {
      const bars = [26, 42, 34, 58, 49, 72, 64, 86, 78, 94];
      return `
        <div class="spotlight-bars">
          <svg width="100%" height="58" viewBox="0 0 260 58" aria-hidden="true">
            ${bars.map((val, i) => {
              const bh = Math.round((val / 100) * 48);
              const x = i * 26 + 3;
              const y = 54 - bh;
              const fill = i === bars.length - 1 ? '#F4C2C2' : 'rgba(244, 194, 194, 0.34)';
              return `<rect x="${x}" y="${y}" width="18" height="${bh}" rx="4" fill="${fill}"/>`;
            }).join('')}
          </svg>
          <div class="spotlight-bars-caption">${esc(t.features.spotlightAnalyticsCaption)}</div>
        </div>
      `;
    }
    return '';
  }

  function renderHome() {
    const t = T();
    const info = state.info || {};
    const prefix = info.prefix || ',';
    const isOnline = Boolean(info.online);

    const app = document.getElementById('app');
    app.innerHTML = `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <div class="status-badge">
              <span class="status-dot ${isOnline ? '' : 'offline'}" aria-hidden="true"></span>
              <span class="tabular">${isOnline ? `${esc(t.hero.online)} · ${formatNum(info.ping)} ms` : esc(t.hero.offline)}</span>
            </div>
            <h1>${esc(t.hero.titleStart)} ${esc(t.hero.titleHighlight)}</h1>
            <p class="hero-sub">${esc(t.hero.subtitle)}</p>
            <div class="hero-cta">
              <a class="btn btn-primary btn-lg" href="/invite" target="_blank" rel="noopener">
                ${DISCORD_SVG}
                <span>${esc(t.hero.inviteCta)}</span>
              </a>
              <a class="btn btn-discord btn-lg" href="/dashboard" data-nav="/dashboard">
                ${icon('layers', 17)}
                <span>${esc(t.hero.dashboardCta)}</span>
              </a>
              <a class="btn btn-ghost btn-lg" href="/commands" data-nav="/commands">
                ${icon('terminal', 17)}
                <span>${esc(t.hero.commandsCta)}</span>
              </a>
            </div>
            <div class="hero-meta">
              <span class="hero-meta-item">${icon('terminal', 14)}<span>${esc(t.hero.metaPrefix)}</span> <code translate="no">${esc(prefix)}</code></span>
              <span class="hero-meta-item">${icon('globe', 14)}<span>${esc(t.hero.metaLang)}</span></span>
              <span class="hero-meta-item">${icon('layers', 14)}<span>${esc(t.hero.metaUi)}</span></span>
            </div>
          </div>

          <div class="discord-mock" id="hero-mock-root">
            ${renderHeroMockInner()}
          </div>
        </div>
      </section>

      <section class="container">
        ${renderTelemetryBand()}
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <h2>${esc(t.features.title)}</h2>
            <p>${esc(t.features.subtitle)}</p>
          </div>
          <div class="bento-grid">
            ${t.features.items.map((item, idx) => {
              const spanClass = idx === 0
                ? 'feature-spotlight-wide'
                : idx === 1
                  ? 'feature-spotlight-side'
                  : 'feature-tile';
              return `
                <article class="feature-card ${spanClass}">
                  <div class="feature-head-row">
                    <div class="feature-icon">${icon(item.icon, 20)}</div>
                    <h3>${esc(item.title)}</h3>
                  </div>
                  <p>${esc(item.desc)}</p>
                  ${renderFeatureExtra(item, t)}
                  <div class="tag-row">
                    ${item.tags.map((tg) => `
                      <a class="mini-tag" href="/commands?q=${encodeURIComponent(tg)}" data-nav="/commands?q=${encodeURIComponent(tg)}" translate="no">${esc(prefix)}${esc(tg)}</a>
                    `).join('')}
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <section class="container">
        <div class="cta-banner">
          <div class="cta-copy">
            <h2>${esc(t.cta.title)}</h2>
            <p>${esc(t.cta.subtitle)}</p>
          </div>
          <div class="cta-actions">
            <a class="btn btn-primary btn-lg" href="/invite" target="_blank" rel="noopener">${esc(t.cta.invite)}</a>
            <a class="btn btn-discord btn-lg" href="/dashboard" data-nav="/dashboard">
              ${DISCORD_SVG}
              <span>${esc(t.cta.dashboard)}</span>
            </a>
          </div>
        </div>
      </section>
    `;
  }

  /* ================= COMMANDS PAGE ================= */
  function getFilteredCommands() {
    const catalog = state.commands[state.lang];
    if (!catalog) return [];
    const q = state.cmdFilter.query.trim().toLowerCase();
    const selectedCat = state.cmdFilter.category;
    const allItems = [];

    for (const cat of catalog.categories) {
      if (selectedCat !== 'all' && cat.key !== selectedCat) continue;
      for (const cmd of cat.commands) {
        if (q) {
          const hay = `${cmd.name} ${cmd.args} ${cmd.description} ${cmd.descriptionEn} ${cmd.moduleLabel}`.toLowerCase();
          if (!hay.includes(q)) continue;
        }
        allItems.push({ ...cmd, catLabel: cat.label });
      }
    }
    return allItems;
  }

  function renderCommandsResultsHtml(allItems) {
    const t = T();
    const prefix = state.info?.prefix || ',';
    if (!allItems.length) {
      return `
        <div class="center-card">
          <p>${esc(t.commands.empty)}</p>
          <button type="button" class="btn btn-secondary btn-sm" id="reset-cmd-filters-btn">${esc(t.commands.resetFilters)}</button>
        </div>
      `;
    }
    return `
      <div class="commands-grid">
        ${allItems.map((cmd) => {
          const fullCmd = `${prefix}${cmd.name}${cmd.args ? ' ' + cmd.args : ''}`;
          return `
            <div class="cmd-card">
              <div class="cmd-top">
                <div class="cmd-syntax" translate="no">${esc(prefix)}${esc(cmd.name)}${cmd.args ? ` <span class="cmd-args">${esc(cmd.args)}</span>` : ''}</div>
                <button type="button" class="cmd-copy" data-copy="${esc(fullCmd)}">${icon('copy', 13)}<span>${esc(t.commands.copy)}</span></button>
              </div>
              <div class="cmd-desc">${esc(cmd.description)}</div>
              <div class="cmd-cat-tag">${esc(cmd.catLabel)} · ${esc(cmd.moduleLabel)}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function updateCommandsView() {
    const catalog = state.commands[state.lang];
    if (!catalog) return;
    const t = T();
    const allItems = getFilteredCommands();
    const shownText = t.commands.showing
      .replace('{shown}', formatNum(allItems.length))
      .replace('{total}', formatNum(catalog.totalCommands));

    const countEl = document.getElementById('commands-count');
    if (countEl) countEl.textContent = shownText;

    const resultsEl = document.getElementById('commands-results');
    if (resultsEl) resultsEl.innerHTML = renderCommandsResultsHtml(allItems);

    const clearBtn = document.getElementById('cmd-search-clear');
    const kbdHint = document.getElementById('cmd-search-kbd');
    const hasQ = Boolean(state.cmdFilter.query.trim());
    if (clearBtn) clearBtn.hidden = !hasQ;
    if (kbdHint) kbdHint.hidden = hasQ;

    document.querySelectorAll('[data-cmd-cat]').forEach((btn) => {
      const active = btn.getAttribute('data-cmd-cat') === state.cmdFilter.category;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    syncUrlParams({ cat: state.cmdFilter.category, q: state.cmdFilter.query.trim() });
  }

  function renderCommands() {
    const t = T();
    const catalog = state.commands[state.lang];
    const app = document.getElementById('app');

    if (!catalog) {
      renderLoader();
      return;
    }

    const allItems = getFilteredCommands();
    const selectedCat = state.cmdFilter.category;
    const shownText = t.commands.showing
      .replace('{shown}', formatNum(allItems.length))
      .replace('{total}', formatNum(catalog.totalCommands));
    const hasQ = Boolean(state.cmdFilter.query.trim());

    app.innerHTML = `
      <div class="container">
        <div class="page-header">
          <h1>${esc(t.commands.title)}</h1>
          <p>${esc(t.commands.subtitle)}</p>
        </div>

        <div class="commands-toolbar">
          <div class="search-box">
            <label for="cmd-search" class="sr-only">${esc(t.commands.searchLabel)}</label>
            <span class="search-icon">${icon('search', 16)}</span>
            <input
              id="cmd-search"
              name="commandSearch"
              type="search"
              autocomplete="off"
              spellcheck="false"
              value="${esc(state.cmdFilter.query)}"
              placeholder="${esc(t.commands.searchPlaceholder)}"
            />
            <span class="search-kbd" id="cmd-search-kbd" title="${esc(t.commands.searchHint)}" ${hasQ ? 'hidden' : ''}>/</span>
            <button type="button" class="search-clear" id="cmd-search-clear" aria-label="${esc(t.common.clearSearch)}" ${hasQ ? '' : 'hidden'}>${icon('x', 15)}</button>
          </div>
          <div class="toolbar-count tabular" id="commands-count">${esc(shownText)}</div>
        </div>

        <div class="cat-pills" role="group" aria-label="${esc(t.hero.categoriesLabel)}">
          <button type="button" class="cat-pill ${selectedCat === 'all' ? 'active' : ''}" aria-pressed="${selectedCat === 'all' ? 'true' : 'false'}" data-cmd-cat="all">
            <span>${esc(t.commands.allCategories)}</span>
            <span class="count tabular">${formatNum(catalog.totalCommands)}</span>
          </button>
          ${catalog.categories.map((c) => `
            <button type="button" class="cat-pill ${selectedCat === c.key ? 'active' : ''}" aria-pressed="${selectedCat === c.key ? 'true' : 'false'}" data-cmd-cat="${esc(c.key)}">
              <span>${esc(c.label)}</span>
              <span class="count tabular">${formatNum(c.count)}</span>
            </button>
          `).join('')}
        </div>

        <div id="commands-results">${renderCommandsResultsHtml(allItems)}</div>
      </div>
    `;
  }

  /* ================= AUTH GATE ================= */
  function renderAuthGate(returnTo = '/dashboard') {
    const t = T();
    const params = new URLSearchParams(window.location.search);
    const errCode = params.get('error');
    const oauthConfigured = Boolean(state.auth.oauthConfigured || state.info?.oauthConfigured);
    const callbackUrl = state.auth.callbackUrl || state.info?.callbackUrl || `${window.location.origin}/auth/callback`;

    let errMsg = '';
    if (errCode === 'invalid_state') errMsg = t.auth.errInvalidState;
    else if (errCode === 'auth_failed') errMsg = t.auth.errAuthFailed;
    else if (errCode === 'access_denied') errMsg = t.auth.errAccessDenied;

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="container">
        <div class="center-card">
          <div class="center-card-icon">${DISCORD_SVG}</div>
          <h1>${esc(t.auth.title)}</h1>
          <p>${esc(t.auth.desc)}</p>

          ${errMsg ? `<div class="alert-banner error">${icon('alert', 17)}<span>${esc(errMsg)}</span></div>` : ''}

          ${oauthConfigured ? `
            <a class="btn btn-discord btn-lg" style="width:100%" href="/auth/login?returnTo=${encodeURIComponent(returnTo)}">
              ${DISCORD_SVG}
              <span>${esc(t.auth.loginBtn)}</span>
            </a>
            <p style="margin:16px 0 0;font-size:12.5px;color:var(--text-dim)">${esc(t.auth.permissionsNote)}</p>
          ` : `
            <div class="alert-banner warn">${icon('settings', 17)}<span>${esc(t.auth.notConfiguredTitle)}</span></div>
            <div class="setup-box">
              <p style="margin:0 0 10px">${esc(t.auth.notConfiguredDesc)}</p>
              <div style="display:flex;flex-direction:column;gap:8px">
                <div>1. <code translate="no">CLIENT_ID</code> &amp; <code translate="no">CLIENT_SECRET</code> in <code translate="no">.env</code></div>
                <div>2. Redirect URI: <code translate="no">${esc(callbackUrl)}</code></div>
              </div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  /* ================= SERVER SELECTOR ================= */
  function renderGuildsResultsHtml() {
    const t = T();
    const data = state.guildsData || { botOnline: false, installed: [], invitable: [] };
    const q = state.guildSearch.trim().toLowerCase();

    const filterFn = (g) => !q || g.name.toLowerCase().includes(q) || g.id.includes(q);
    const installed = (data.installed || []).filter(filterFn);
    const invitable = (data.invitable || []).filter(filterFn);

    const renderGuildCard = (g, isInstalled) => `
      <div class="guild-card">
        <div class="guild-card-head">
          <div class="guild-icon">
            ${g.iconUrl ? `<img src="${esc(g.iconUrl)}" alt="${esc(g.name)}" width="50" height="50" loading="lazy" />` : esc(initials(g.name))}
          </div>
          <div class="guild-info">
            <div class="guild-name" title="${esc(g.name)}" translate="no">${esc(g.name)}</div>
            <div class="guild-sub">
              ${g.owner ? `<span class="badge-pill active">${esc(t.servers.owner)}</span>` : ''}
              ${g.memberCount ? `<span class="tabular">${esc(t.servers.members.replace('{count}', formatNum(g.memberCount)))}</span>` : ''}
            </div>
          </div>
        </div>
        <div>
          ${isInstalled
            ? `<a class="btn btn-primary" style="width:100%" href="/dashboard/${esc(g.id)}" data-nav="/dashboard/${esc(g.id)}">${icon('settings', 15)}<span>${esc(t.servers.manage)}</span></a>`
            : `<a class="btn btn-secondary" style="width:100%" href="${esc(g.inviteUrl)}" target="_blank" rel="noopener">${icon('plus', 15)}<span>${esc(t.servers.invite)}</span></a>`
          }
        </div>
      </div>
    `;

    return `
      ${installed.length ? `
        <div class="guild-section-title">
          <span class="status-dot" aria-hidden="true"></span>
          <span>${esc(t.servers.installedTitle)} (${formatNum(installed.length)})</span>
        </div>
        <div class="guilds-grid">${installed.map((g) => renderGuildCard(g, true)).join('')}</div>
      ` : ''}

      ${invitable.length ? `
        <div class="guild-section-title">
          ${icon('plus', 15)}
          <span>${esc(t.servers.invitableTitle)} (${formatNum(invitable.length)})</span>
        </div>
        <div class="guilds-grid">${invitable.map((g) => renderGuildCard(g, false)).join('')}</div>
      ` : ''}

      ${!installed.length && !invitable.length ? `
        <div class="center-card"><p style="margin:0">${esc(t.servers.empty)}</p></div>
      ` : ''}
    `;
  }

  function updateServerResults() {
    const el = document.getElementById('guilds-results');
    if (el) el.innerHTML = renderGuildsResultsHtml();
    const clearBtn = document.getElementById('guild-search-clear');
    if (clearBtn) clearBtn.hidden = !state.guildSearch.trim();
  }

  function renderServerSelector() {
    const t = T();
    const app = document.getElementById('app');
    const data = state.guildsData || { botOnline: false, installed: [], invitable: [] };
    const hasQ = Boolean(state.guildSearch.trim());

    app.innerHTML = `
      <div class="container" style="padding-bottom:64px">
        <div class="page-header">
          <h1>${esc(t.servers.title)}</h1>
          <p>${esc(t.servers.subtitle)}</p>
        </div>

        ${!data.botOnline ? `<div class="alert-banner warn">${icon('info', 17)}<span>${esc(t.servers.botOfflineWarn)}</span></div>` : ''}
        ${state.error ? `<div class="alert-banner error">${icon('alert', 17)}<span>${esc(state.error)}</span></div>` : ''}

        <div class="commands-toolbar">
          <div class="search-box">
            <label for="guild-search" class="sr-only">${esc(t.servers.searchLabel)}</label>
            <span class="search-icon">${icon('search', 16)}</span>
            <input
              id="guild-search"
              name="guildSearch"
              type="search"
              autocomplete="off"
              spellcheck="false"
              value="${esc(state.guildSearch)}"
              placeholder="${esc(t.servers.searchPlaceholder)}"
            />
            <button type="button" class="search-clear" id="guild-search-clear" aria-label="${esc(t.common.clearSearch)}" ${hasQ ? '' : 'hidden'}>${icon('x', 15)}</button>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="refresh-guilds-btn">${icon('refresh', 14)}<span>${esc(t.servers.refresh)}</span></button>
        </div>

        <div id="guilds-results">${renderGuildsResultsHtml()}</div>
      </div>
    `;
  }

  /* ================= GUILD DASHBOARD WORKSPACE ================= */
  function renderChannelOptions(channels, selectedId) {
    const t = T();
    return `<option value="">${esc(t.dash.noneSelected)}</option>` +
      (channels || []).map((c) => {
        const prefix = c.parentName ? ` (${c.parentName})` : '';
        return `<option value="${esc(c.id)}" ${String(c.id) === String(selectedId || '') ? 'selected' : ''}>#${esc(c.name)}${esc(prefix)}</option>`;
      }).join('');
  }

  function renderRoleOptions(roles, selectedId) {
    const t = T();
    return `<option value="">${esc(t.dash.noneRole)}</option>` +
      (roles || []).map((r) => `<option value="${esc(r.id)}" ${String(r.id) === String(selectedId || '') ? 'selected' : ''}>@${esc(r.name)}</option>`).join('');
  }

  function renderPunishmentOptions(selected, list) {
    const labels = state.lang === 'vi'
      ? { delete: 'Xóa tin nhắn', warn: 'Cảnh cáo (Warn)', mute: 'Mute (Timeout)', kick: 'Kick', ban: 'Ban', stripall: 'Tước toàn bộ quyền (Strip All)' }
      : { delete: 'Delete message', warn: 'Warn member', mute: 'Timeout / Mute', kick: 'Kick member', ban: 'Ban member', stripall: 'Strip all roles' };
    return list.map((v) => `<option value="${v}" ${selected === v ? 'selected' : ''}>${esc(labels[v] || v)}</option>`).join('');
  }

  function buildActivitySvg(series) {
    const t = T().dash.overview;
    if (!Array.isArray(series) || !series.length) {
      return `<div style="padding:28px;text-align:center;color:var(--text-dim);font-size:13.5px">${esc(t.noData)}</div>`;
    }
    const vals = series.map((d) => Number(d.messages || 0));
    const maxVal = Math.max(1, ...vals);
    const peakIdx = vals.indexOf(Math.max(...vals));
    const w = 720;
    const h = 210;
    const padLeft = 42;
    const padRight = 16;
    const padTop = 18;
    const padBot = 30;
    const plotW = w - padLeft - padRight;
    const chartH = h - padTop - padBot;
    const slotW = plotW / series.length;
    const barW = Math.max(12, Math.floor(slotW) - 8);

    const gridSteps = [0, 0.5, 1];
    const gridLines = gridSteps.map((ratio) => {
      const y = padTop + chartH * (1 - ratio);
      const tickVal = Math.round(maxVal * ratio);
      return `
        <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${w - padRight}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>
        <text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#8792A8" font-size="11" font-family="Plus Jakarta Sans">${formatNum(tickVal)}</text>
      `;
    }).join('');

    const bars = series.map((d, idx) => {
      const val = Number(d.messages || 0);
      const bh = Math.max(4, Math.round((val / maxVal) * chartH));
      const x = padLeft + idx * slotW + (slotW - barW) / 2;
      const y = padTop + (chartH - bh);
      const label = String(d.date || '').slice(5);
      const isPeak = idx === peakIdx && val > 0;
      const fill = isPeak ? '#F4C2C2' : '#5F719B';
      return `
        <g>
          <rect
            class="chart-bar"
            tabindex="0"
            role="img"
            aria-label="${esc(d.date)}: ${formatNum(val)} ${esc(t.messagesUnit)}"
            data-chart-date="${esc(d.date)}"
            data-chart-val="${val}"
            x="${x.toFixed(1)}"
            y="${y.toFixed(1)}"
            width="${barW}"
            height="${bh}"
            rx="5"
            fill="${fill}"
            opacity="${isPeak ? '0.96' : '0.82'}"
          >
            <title>${esc(d.date)}: ${formatNum(val)} ${esc(t.messagesUnit)}</title>
          </rect>
          ${idx % 2 === 0 || idx === series.length - 1 ? `<text x="${(x + barW / 2).toFixed(1)}" y="${h - 9}" text-anchor="middle" fill="#8792A8" font-size="11" font-family="Plus Jakarta Sans">${esc(label)}</text>` : ''}
        </g>
      `;
    }).join('');

    return `
      <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t.activityChart)}">
        ${gridLines}
        ${bars}
      </svg>
    `;
  }

  function renderGuildDashboard() {
    const t = T();
    const app = document.getElementById('app');

    if (!state.guildOverview) {
      app.innerHTML = `
        <div class="container">
          <div class="center-card">
            <div class="center-card-icon">${icon('alert', 24)}</div>
            <h1>${esc(state.error || 'Server not available')}</h1>
            <a class="btn btn-secondary" href="/dashboard" data-nav="/dashboard">${icon('arrowLeft', 15)}<span>${esc(t.dash.backToServers)}</span></a>
          </div>
        </div>
      `;
      return;
    }

    const guild = state.guildOverview.guild;
    const statusMap = state.guildOverview.modulesStatus || {};
    const s = state.draftSettings;

    const tabs = [
      { id: 'overview', icon: 'chart', label: t.dash.tabs.overview },
      { id: 'general', icon: 'settings', label: t.dash.tabs.general },
      { id: 'welcome', icon: 'hand', label: t.dash.tabs.welcome, dot: s ? ((s.welcome.managedInDiscord ? s.welcome.discordEnabled : s.welcome.enabled) || s.farewell.enabled || s.joindm.enabled) : statusMap.welcome },
      { id: 'automod', icon: 'bot', label: t.dash.tabs.automod, dot: s ? s.automod.enabled : statusMap.automod },
      { id: 'antinuke', icon: 'shield', label: t.dash.tabs.antinuke, dot: s ? s.antinuke.enabled : statusMap.antinuke },
      { id: 'logging', icon: 'scroll', label: t.dash.tabs.logging, dot: s ? s.logging.enabled : statusMap.logging },
      { id: 'levels', icon: 'sparkles', label: t.dash.tabs.levels, dot: s ? s.levels.enabled : statusMap.levels },
      { id: 'community', icon: 'users', label: t.dash.tabs.community, dot: s ? (s.autorole.humans.length > 0 || s.community.confession.enabled || s.community.bump.enabled) : statusMap.autorole },
    ];

    let panelHtml = '';
    if (state.dashTab === 'overview') {
      panelHtml = renderTabOverview();
    } else if (!s) {
      panelHtml = `<div class="panel-card"><div class="alert-banner warn">${icon('alert', 17)}<span>${esc(state.error || 'Database unavailable')}</span></div></div>`;
    } else if (state.dashTab === 'general') {
      panelHtml = renderTabGeneral(s);
    } else if (state.dashTab === 'welcome') {
      panelHtml = renderTabWelcome(s, guild.channels);
    } else if (state.dashTab === 'automod') {
      panelHtml = renderTabAutomod(s, guild.channels);
    } else if (state.dashTab === 'antinuke') {
      panelHtml = renderTabAntinuke(s, guild.channels);
    } else if (state.dashTab === 'logging') {
      panelHtml = renderTabLogging(s, guild.channels);
    } else if (state.dashTab === 'levels') {
      panelHtml = renderTabLevels(s, guild.channels);
    } else if (state.dashTab === 'community') {
      panelHtml = renderTabCommunity(s, guild.channels, guild.roles);
    }

    app.innerHTML = `
      <div class="container">
        <div class="dash-layout">
          <aside class="dash-sidebar">
            <div class="dash-guild-box">
              <div class="guild-icon">
                ${guild.iconUrl ? `<img src="${esc(guild.iconUrl)}" alt="${esc(guild.name)}" width="42" height="42" />` : esc(initials(guild.name))}
              </div>
              <div class="guild-info">
                <div class="guild-name" title="${esc(guild.name)}" translate="no">${esc(guild.name)}</div>
                <div class="guild-sub tabular">${formatNum(guild.memberCount)} ${state.lang === 'vi' ? 'thành viên' : 'members'}</div>
              </div>
            </div>

            <nav class="dash-nav" aria-label="Dashboard sections">
              ${tabs.map((tab) => `
                <button
                  type="button"
                  class="dash-nav-btn ${state.dashTab === tab.id ? 'active' : ''}"
                  aria-current="${state.dashTab === tab.id ? 'page' : 'false'}"
                  data-dash-tab="${tab.id}"
                >
                  <span class="dash-nav-label">${icon(tab.icon, 15)}<span>${esc(tab.label)}</span></span>
                  ${tab.dot !== undefined ? `<span class="nav-dot ${tab.dot ? '' : 'off'}" aria-hidden="true"></span>` : ''}
                </button>
              `).join('')}
            </nav>

            <a class="btn btn-secondary btn-sm" href="/dashboard" data-nav="/dashboard">${icon('arrowLeft', 14)}<span>${esc(t.dash.backToServers)}</span></a>
          </aside>

          <section class="dash-main">
            ${panelHtml}
          </section>
        </div>
      </div>
    `;
    renderSaveBar();
    if (state.dashTab === 'welcome') {
      updateWelcomePreview();
    }
  }

  function renderSetupGuide() {
    const { guild } = state.guildOverview;
    const s = state.guildSettings;
    if (!s || !guild.botInGuild) return '';
    const { setup, tabs } = T().dash;
    const channelStatus = (ids, required = true) => {
      const selected = ids.filter(Boolean);
      if (!selected.length) return required ? setup.chooseChannel : setup.channelOptional;
      const channelsById = new Map(guild.channels.map(channel => [channel.id, channel]));
      const channels = selected.map(id => channelsById.get(id));
      if (channels.some(channel => !channel)) return setup.chooseChannel;
      if (channels.some(channel => channel.missingSendPermissions == null)) return setup.unavailable;
      const missing = new Set(channels.flatMap(channel => channel.missingSendPermissions));
      return missing.size ? `${setup.missing} ${[...missing].join(', ')}` : setup.channelReady;
    };
    const permissionStatus = (needed, readyLabel) => {
      if (!guild.missingBotPermissions) return setup.unavailable;
      const missing = guild.missingBotPermissions.filter(permission => needed.includes(permission));
      return missing.length ? `${setup.missing} ${missing.join(', ')}` : readyLabel;
    };
    const automodPermissions = ['ManageMessages'];
    const punishmentPermissions = { mute: 'ModerateMembers', kick: 'KickMembers', ban: 'BanMembers' };
    for (const [key, value] of Object.entries(s.automod)) {
      if (key.endsWith('Punishment') && s.automod[key.slice(0, -'Punishment'.length)] && punishmentPermissions[value]) {
        automodPermissions.push(punishmentPermissions[value]);
      }
    }
    const logChannels = Object.entries(s.logging)
      .filter(([key]) => key.endsWith('ChannelId')).map(([, value]) => value);
    const selectedRoles = [...s.autorole.humans, ...s.autorole.bots];
    const rolesReady = selectedRoles.every(id => guild.roles.some(role => role.id === id && role.assignable));
    const steps = [
      ['welcome', tabs.welcome, s.welcome.managedInDiscord ? setup.discordWelcome : channelStatus([s.welcome.channelId])],
      ['automod', tabs.automod, permissionStatus(automodPermissions, setup.permissionsReady)],
      ['logging', tabs.logging, channelStatus(logChannels)],
      ['levels', tabs.levels, channelStatus(s.levels.mode === 'channel' ? [s.levels.channelId] : [], s.levels.mode === 'channel')],
      ['community', setup.autorole, permissionStatus(['ManageRoles'], !selectedRoles.length ? setup.chooseRole : rolesReady ? setup.rolesReady : setup.roleHierarchy)],
    ];

    return `
      <div class="panel-card setup-guide">
        <div class="panel-head"><div><h2>${esc(setup.title)}</h2><p>${esc(setup.subtitle)}</p></div></div>
        <ul class="setup-list form-grid">
          ${steps.map(([tab, label, status]) => `
            <li class="field">
              <button type="button" class="btn btn-secondary btn-sm" data-dash-tab="${tab}" data-setup-tab aria-describedby="setup-${tab}" ${tab === 'welcome' ? 'data-setup-welcome' : ''}>${esc(label)}</button>
              <span id="setup-${tab}" class="field-hint">${esc(status)}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    `;
  }

  function renderTabOverview() {
    const t = T().dash.overview;
    const stats = state.guildOverview.stats || {};
    const voiceHours = ((stats.voiceSeconds || 0) / 3600).toFixed(1);
    const modEntries = Object.entries(state.guildOverview.modulesStatus || {});
    const moduleTabMap = {
      welcome: 'welcome',
      farewell: 'welcome',
      automod: 'automod',
      antinuke: 'antinuke',
      logging: 'logging',
      levels: 'levels',
      autorole: 'community',
      confession: 'community',
      bump: 'community',
    };

    const series = Array.isArray(stats.series) ? stats.series : [];
    const peakPoint = series.reduce((best, cur) => (Number(cur.messages || 0) > Number(best?.messages || -1) ? cur : best), null);
    const defaultChartReadout = peakPoint && Number(peakPoint.messages || 0) > 0
      ? `${t.peakDay}: ${peakPoint.date} · ${formatNum(peakPoint.messages)} ${t.messagesUnit}`
      : '';

    return `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h1>${esc(t.title)}</h1>
            <p>${esc(t.subtitle)}</p>
          </div>
        </div>
        <div class="kpi-grid">
          <div class="kpi-box"><small>${esc(t.messages)}</small><strong class="tabular">${formatNum(stats.messages)}</strong></div>
          <div class="kpi-box"><small>${esc(t.voiceHours)}</small><strong class="tabular">${voiceHours}h</strong></div>
          <div class="kpi-box"><small>${esc(t.joinsLeaves)}</small><strong class="tabular">+${formatNum(stats.joins)} / -${formatNum(stats.leaves)}</strong></div>
          <div class="kpi-box"><small>${esc(t.warns)}</small><strong class="tabular">${formatNum(stats.warnsCount)}</strong></div>
        </div>
      </div>

      ${renderSetupGuide()}

      <div class="panel-card">
        <div class="panel-head" style="margin-bottom:10px;padding-bottom:12px">
          <div class="chart-head-row" style="width:100%">
            <h2 style="font-size:17px">${esc(t.activityChart)}</h2>
            <div class="chart-readout tabular" id="chart-readout">${esc(defaultChartReadout)}</div>
          </div>
        </div>
        <div class="chart-wrap">${buildActivitySvg(stats.series)}</div>
      </div>

      <div class="overview-split">
        <div class="panel-card">
          <h2 style="margin:0 0 14px;font-size:16.5px">${esc(t.topChannels)}</h2>
          ${(stats.topChannels || []).length ? `
            <div class="rank-list">
              ${stats.topChannels.map((c, i) => `
                <div class="rank-row">
                  <div class="rank-left"><span class="rank-num tabular">${i + 1}</span><span class="rank-name" translate="no">#${esc(c.name)}</span></div>
                  <strong class="tabular">${formatNum(c.total)}</strong>
                </div>
              `).join('')}
            </div>
          ` : `<div style="color:var(--text-dim);font-size:13.5px">${esc(t.noData)}</div>`}
        </div>

        <div class="panel-card">
          <h2 style="margin:0 0 14px;font-size:16.5px">${esc(t.leaderboard)}</h2>
          ${(stats.leaderboard || []).length ? `
            <div class="rank-list">
              ${stats.leaderboard.map((u) => `
                <div class="rank-row">
                  <div class="rank-left">
                    <span class="rank-num tabular">${u.rank}</span>
                    ${u.avatarUrl ? `<img class="rank-ava" src="${esc(u.avatarUrl)}" alt="${esc(u.name)}" width="24" height="24" loading="lazy" />` : ''}
                    <span class="rank-name" translate="no">${esc(u.name)}</span>
                  </div>
                  <strong class="tabular">Lv.${u.level} · ${formatNum(u.xp)} XP</strong>
                </div>
              `).join('')}
            </div>
          ` : `<div style="color:var(--text-dim);font-size:13.5px">${esc(t.noData)}</div>`}
        </div>
      </div>

      ${(stats.topMembers || []).length ? `
        <div class="panel-card">
          <h2 style="margin:0 0 14px;font-size:16.5px">${esc(t.topMembers)}</h2>
          <div class="rank-list">
            ${stats.topMembers.map((m, i) => `
              <div class="rank-row">
                <div class="rank-left">
                  <span class="rank-num tabular">${i + 1}</span>
                  ${m.avatarUrl ? `<img class="rank-ava" src="${esc(m.avatarUrl)}" alt="${esc(m.name)}" width="24" height="24" loading="lazy" />` : ''}
                  <span class="rank-name" translate="no">${esc(m.name)}</span>
                </div>
                <strong class="tabular">${formatNum(m.total)} ${esc(t.messagesUnit)}</strong>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${modEntries.length ? `
        <div class="panel-card">
          <h2 style="margin:0 0 14px;font-size:16.5px">${esc(t.modules)}</h2>
          <div class="module-status-grid">
            ${modEntries.map(([k, on]) => {
              const targetTab = moduleTabMap[k] || 'general';
              return `
                <button type="button" class="module-status-btn" data-dash-tab="${targetTab}" title="${esc(t.clickToConfigure)}">
                  <span class="module-status-left">
                    <span class="nav-dot ${on ? '' : 'off'}" aria-hidden="true"></span>
                    <span translate="no">${esc(k.toUpperCase())}</span>
                  </span>
                  <span class="badge-pill ${on ? 'active' : 'muted'}">${esc(on ? t.on : t.off)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  function renderTabGeneral(s) {
    const t = T().dash.general;
    const langs = state.info?.languages || [
      { code: 'vi', native: 'Tiếng Việt' },
      { code: 'en', native: 'English' },
    ];
    const g = s.general;

    return `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h1>${esc(t.title)}</h1>
            <p>${esc(t.subtitle)}</p>
          </div>
        </div>

        <div class="form-grid">
          <div class="field">
            <label for="gen-prefix">${esc(t.prefix)}</label>
            <input id="gen-prefix" name="prefix" type="text" class="input" maxlength="5" autocomplete="off" spellcheck="false" value="${esc(g.prefix)}" data-bind="general.prefix" />
            <span class="field-hint">${esc(t.prefixHint)}</span>
          </div>

          <div class="field">
            <label for="gen-lang">${esc(t.language)}</label>
            <select id="gen-lang" name="language" class="select" data-bind="general.language">
              ${langs.map((l) => `<option value="${esc(l.code)}" ${g.language === l.code ? 'selected' : ''}>${esc(l.native)} (${esc(l.code)})</option>`).join('')}
            </select>
          </div>

          <div class="field">
            <label for="gen-accent-hex">${esc(t.accentColor)}</label>
            <div class="color-row">
              <input id="gen-accent-swatch" name="accentSwatch" type="color" class="color-swatch" aria-label="${esc(t.accentColor)}" value="${esc(safeColor(g.accentColor, '#F4C2C2'))}" data-bind="general.accentColor" />
              <input id="gen-accent-hex" name="accentColor" type="text" class="input" autocomplete="off" spellcheck="false" placeholder="#F4C2C2…" value="${esc(g.accentColor || '')}" data-bind="general.accentColor" />
              <button type="button" class="btn btn-secondary btn-sm" id="clear-accent-btn">${esc(t.clearColor)}</button>
            </div>
            <span class="field-hint">${esc(t.accentHint)}</span>
          </div>

          <div class="field">
            <label for="gen-bio">${esc(t.bio)}</label>
            <input id="gen-bio" name="userBio" type="text" class="input" maxlength="300" autocomplete="off" placeholder="${esc(t.bioPlaceholder)}" value="${esc(g.userBio || '')}" data-bind="general.userBio" />
          </div>

          <div class="field full">
            <label class="toggle-row" for="gen-mention-reply">
              <span class="toggle-meta">
                <strong>${esc(t.mentionReply)}</strong>
                <span>${esc(t.mentionReplyDesc)}</span>
              </span>
              <span class="switch">
                <input id="gen-mention-reply" name="mentionReply" type="checkbox" ${g.mentionReply ? 'checked' : ''} data-bind="general.mentionReply" />
                <span class="slider"></span>
              </span>
            </label>
          </div>

          <div class="field full">
            <label class="toggle-row" for="gen-autoreact">
              <span class="toggle-meta">
                <strong>${esc(t.autoreact)}</strong>
                <span>${esc(t.autoreactDesc)}</span>
              </span>
              <span class="switch">
                <input id="gen-autoreact" name="autoreactEnabled" type="checkbox" ${g.autoreactEnabled ? 'checked' : ''} data-bind="general.autoreactEnabled" />
                <span class="slider"></span>
              </span>
            </label>
          </div>
        </div>
      </div>
    `;
  }

  function applySampleVars(text) {
    const guild = state.guildOverview?.guild;
    const user = state.auth?.user;
    const userName = user?.globalName || user?.username || 'WynnMember';
    const userTag = user?.username ? `@${user.username}` : '@WynnMember';
    const serverName = guild?.name || 'Wynn Community';
    const memberCount = formatNum(guild?.memberCount || 128);
    return String(text || '')
      .replace(/\{user\.mention\}/g, `@${userName}`)
      .replace(/\{user\.tag\}/g, userTag)
      .replace(/\{user(?:\.name)?\}/g, userName)
      .replace(/\{server\}/g, serverName)
      .replace(/\{(?:memberCount|server\.members)\}/g, memberCount);
  }

  function buildWelcomePreviewHtml() {
    const s = state.draftSettings;
    if (!s) return '';
    const t = T().dash.welcome;
    const sub = state.welcomeSubtab;
    const user = state.auth?.user;
    const info = state.info || {};
    const botName = info.botName || 'Wynn';

    if (sub === 'joindm') {
      const dm = s.joindm;
      const bodyText = applySampleVars(dm.message || 'Welcome to {server}!');
      return `
        <div class="discord-preview-box">
          <div class="mock-msg">
            <div class="mock-ava">
              ${info.botAvatarUrl ? `<img src="${esc(info.botAvatarUrl)}" alt="${esc(botName)}" width="36" height="36" />` : PAW_SVG}
            </div>
            <div class="mock-content">
              <div class="mock-author">
                <span translate="no">${esc(botName)}</span>
                <span class="app-tag" translate="no">APP</span>
              </div>
              <div class="preview-simple-msg">${esc(bodyText)}</div>
              ${dm.link ? `<div style="margin-top:10px"><span class="btn btn-secondary btn-sm">${icon('external', 13)}<span>${esc(dm.link)}</span></span></div>` : ''}
            </div>
          </div>
        </div>
      `;
    }

    const cfg = s[sub] || s.welcome;
    const isContainer = cfg.type === 'container';
    const accent = safeColor(cfg.color, '#F4C2C2');
    const thumbRaw = String(cfg.thumbnailUrl || '').trim();
    const resolvedThumb = thumbRaw === '{user.avatar}' ? (user?.avatarUrl || '') : (/^https?:\/\//i.test(thumbRaw) ? thumbRaw : '');
    const imgRaw = String(cfg.imageUrl || '').trim();
    const isBannerToken = imgRaw === '{banner}';
    const resolvedImg = /^https?:\/\//i.test(imgRaw) ? imgRaw : '';

    return `
      <div class="discord-preview-box">
        <div class="mock-msg">
          <div class="mock-ava">
            ${info.botAvatarUrl ? `<img src="${esc(info.botAvatarUrl)}" alt="${esc(botName)}" width="36" height="36" />` : PAW_SVG}
          </div>
          <div class="mock-content">
            <div class="mock-author">
              <span translate="no">${esc(botName)}</span>
              <span class="app-tag" translate="no">APP</span>
            </div>
            ${!isContainer ? `
              <div class="preview-simple-msg">${esc(applySampleVars(cfg.message || 'Welcome {user.mention} to {server}!'))}</div>
            ` : `
              <div class="preview-embed-card" style="border-color:${esc(accent)}55">
                <div class="preview-embed-top">
                  <div style="min-width:0;flex:1">
                    ${cfg.title ? `<div class="preview-embed-title">${esc(applySampleVars(cfg.title))}</div>` : ''}
                    <div class="preview-embed-desc">${esc(applySampleVars(cfg.description || ''))}</div>
                  </div>
                  ${resolvedThumb ? `<img class="preview-embed-thumb" src="${esc(resolvedThumb)}" alt="" width="48" height="48" />` : ''}
                </div>
                ${resolvedImg ? `<img class="preview-embed-banner" src="${esc(resolvedImg)}" alt="" width="320" height="120" />` : ''}
                ${isBannerToken ? `<div class="preview-banner-placeholder">${esc(t.sampleBanner)} ({banner})</div>` : ''}
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function updateWelcomePreview() {
    const root = document.getElementById('welcome-live-preview-body');
    if (root) root.innerHTML = buildWelcomePreviewHtml();
  }

  function renderTabWelcome(s, channels) {
    const t = T().dash.welcome;
    const sub = state.welcomeSubtab;
    const vars = sub === 'welcome'
      ? ['{user.mention}', '{user.name}', '{server}', '{server.members}', '{banner}']
      : ['{user}', '{user.mention}', '{user.tag}', '{server}', '{memberCount}', '{banner}'];
    const setup = T().dash.setup;
    const selectedChannel = channels.find(channel => channel.id === s.welcome.channelId);
    const missing = selectedChannel?.missingSendPermissions;
    const botOnline = state.guildOverview.guild.botInGuild;
    const sendHint = !botOnline ? setup.unavailable : !selectedChannel ? t.testNeedChannel
      : missing?.length ? `${setup.missing} ${missing.join(', ')}` : missing == null ? setup.unavailable : setup.testHint;

    const renderGreeterForm = (sectionKey, enableLabel) => {
      const cfg = s[sectionKey];
      const isContainer = cfg.type === 'container';
      return `
        <div class="form-grid">
          <div class="field full">
            <label class="toggle-row" for="wel-${sectionKey}-enabled">
              <span class="toggle-meta"><strong>${esc(enableLabel)}</strong></span>
              <span class="switch">
                <input id="wel-${sectionKey}-enabled" name="${sectionKey}Enabled" type="checkbox" ${cfg.enabled ? 'checked' : ''} data-bind="${sectionKey}.enabled" />
                <span class="slider"></span>
              </span>
            </label>
          </div>

          <div class="field">
            <label for="wel-${sectionKey}-channel">${esc(t.channel)}</label>
            <select id="wel-${sectionKey}-channel" name="${sectionKey}Channel" class="select" data-bind="${sectionKey}.channelId" ${sectionKey === 'welcome' ? 'data-rerender="1" aria-describedby="welcome-test-hint"' : ''}>${renderChannelOptions(channels, cfg.channelId)}</select>
          </div>

          <div class="field">
            <label for="wel-${sectionKey}-style">${esc(t.style)}</label>
            <select id="wel-${sectionKey}-style" name="${sectionKey}Style" class="select" data-bind="${sectionKey}.type" data-rerender="1">
              <option value="simple" ${!isContainer ? 'selected' : ''}>${esc(t.styleSimple)}</option>
              <option value="container" ${isContainer ? 'selected' : ''}>${esc(t.styleContainer)}</option>
            </select>
          </div>

          ${!isContainer ? `
            <div class="field full">
              <label for="greeter-text">${esc(t.message)}</label>
              <textarea id="greeter-text" name="${sectionKey}Message" class="textarea" data-bind="${sectionKey}.message">${esc(cfg.message || '')}</textarea>
            </div>
          ` : `
            <div class="field">
              <label for="wel-${sectionKey}-title">${esc(t.cardTitle)}</label>
              <input id="wel-${sectionKey}-title" name="${sectionKey}Title" type="text" class="input" autocomplete="off" value="${esc(cfg.title || '')}" data-bind="${sectionKey}.title" />
            </div>
            <div class="field">
              <label for="wel-${sectionKey}-color">${esc(t.color)}</label>
              <div class="color-row">
                <input id="wel-${sectionKey}-swatch" name="${sectionKey}Swatch" type="color" class="color-swatch" aria-label="${esc(t.color)}" value="${esc(safeColor(cfg.color, '#F4C2C2'))}" data-bind="${sectionKey}.color" />
                <input id="wel-${sectionKey}-color" name="${sectionKey}Color" type="text" class="input" autocomplete="off" spellcheck="false" value="${esc(cfg.color || '#F4C2C2')}" data-bind="${sectionKey}.color" />
              </div>
            </div>
            <div class="field full">
              <label for="greeter-text">${esc(t.cardDesc)}</label>
              <textarea id="greeter-text" name="${sectionKey}Desc" class="textarea" data-bind="${sectionKey}.description">${esc(cfg.description || '')}</textarea>
            </div>
            <div class="field">
              <label for="wel-${sectionKey}-thumb">${esc(t.thumbUrl)}</label>
              <input id="wel-${sectionKey}-thumb" name="${sectionKey}Thumb" type="text" inputmode="url" spellcheck="false" autocomplete="off" class="input" placeholder="https://… or {user.avatar}" value="${esc(cfg.thumbnailUrl || '')}" data-bind="${sectionKey}.thumbnailUrl" />
            </div>
            <div class="field">
              <label for="wel-${sectionKey}-image">${esc(t.imageUrl)}</label>
              <input id="wel-${sectionKey}-image" name="${sectionKey}Image" type="text" inputmode="url" spellcheck="false" autocomplete="off" class="input" placeholder="https://… or {banner}" value="${esc(cfg.imageUrl || '')}" data-bind="${sectionKey}.imageUrl" />
            </div>
          `}

          <div class="field full">
            <span class="field-hint">${esc(t.varsHint)}</span>
            <div class="chip-list">
              ${vars.map((v) => `<button type="button" class="var-chip" translate="no" data-insert-var="${esc(v)}" data-insert-target="greeter-text">${esc(v)}</button>`).join('')}
            </div>
          </div>
        </div>
      `;
    };

    const renderJoinDmForm = () => {
      const dm = s.joindm;
      const dmStatsText = t.dmStats
        .replace('{sent}', formatNum(dm.sent))
        .replace('{failed}', formatNum(dm.failed));
      return `
        <div class="form-grid">
          <div class="field full">
            <label class="toggle-row" for="wel-joindm-enabled">
              <span class="toggle-meta">
                <strong>${esc(t.enableJoinDm)}</strong>
                <span class="tabular">${esc(dmStatsText)}</span>
              </span>
              <span class="switch">
                <input id="wel-joindm-enabled" name="joindmEnabled" type="checkbox" ${dm.enabled ? 'checked' : ''} data-bind="joindm.enabled" />
                <span class="slider"></span>
              </span>
            </label>
          </div>
          <div class="field full">
            <label for="joindm-text">${esc(t.message)}</label>
            <textarea id="joindm-text" name="joindmMessage" class="textarea" data-bind="joindm.message">${esc(dm.message || '')}</textarea>
          </div>
          <div class="field full">
            <label for="wel-joindm-link">${esc(t.dmLink)}</label>
            <input id="wel-joindm-link" name="joindmLink" type="url" inputmode="url" spellcheck="false" autocomplete="off" class="input" placeholder="https://discord.gg/…" value="${esc(dm.link || '')}" data-bind="joindm.link" />
          </div>
        </div>
      `;
    };

    const testFeedback = state.welcomeTestResult;

    return `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h1>${esc(t.title)}</h1>
            <p>${esc(t.subtitle)}</p>
          </div>
        </div>

        <div class="subtabs" role="tablist" aria-label="${esc(t.title)}">
          <button type="button" role="tab" aria-selected="${sub === 'welcome' ? 'true' : 'false'}" class="subtab ${sub === 'welcome' ? 'active' : ''}" data-welcome-sub="welcome">
            ${icon('hand', 14)}<span>${esc(t.tabWelcome)}</span>
          </button>
          <button type="button" role="tab" aria-selected="${sub === 'farewell' ? 'true' : 'false'}" class="subtab ${sub === 'farewell' ? 'active' : ''}" data-welcome-sub="farewell">
            ${icon('door', 14)}<span>${esc(t.tabFarewell)}</span>
          </button>
          <button type="button" role="tab" aria-selected="${sub === 'joindm' ? 'true' : 'false'}" class="subtab ${sub === 'joindm' ? 'active' : ''}" data-welcome-sub="joindm">
            ${icon('mail', 14)}<span>${esc(t.tabJoinDm)}</span>
          </button>
        </div>

        ${sub === 'welcome' && s.welcome.managedInDiscord ? `<p class="alert-banner warn">${esc(setup.discordWelcome)}</p>` : ''}
        <div class="welcome-split">
          <div>
            ${sub === 'welcome' ? renderGreeterForm('welcome', t.enableWelcome) : ''}
            ${sub === 'farewell' ? renderGreeterForm('farewell', t.enableFarewell) : ''}
            ${sub === 'joindm' ? renderJoinDmForm() : ''}
          </div>

          <aside class="preview-panel" aria-label="${esc(t.livePreview)}">
            <div class="preview-panel-head">
              <h3>${esc(t.livePreview)}</h3>
            </div>
            <p class="preview-panel-hint">${esc(t.previewHint)}</p>
            <div id="welcome-live-preview-body">${buildWelcomePreviewHtml()}</div>

            ${sub === 'welcome' ? `
              <div class="preview-test-actions">
                <button
                  type="button"
                  class="btn btn-secondary btn-sm"
                  id="send-welcome-test-btn"
                  aria-describedby="welcome-test-hint"
                  ${state.testingWelcome || !botOnline || !selectedChannel || missing == null || missing.length ? 'disabled' : ''}
                >
                  ${state.testingWelcome ? `<span class="btn-spinner" aria-hidden="true"></span><span>${esc(t.sendingTest)}</span>` : `${icon('send', 14)}<span>${esc(t.sendTest)}</span>`}
                </button>
                <p id="welcome-test-hint" class="field-hint">${esc(sendHint)}</p>
                ${testFeedback ? `
                  <div class="preview-inline-feedback ${testFeedback.ok ? 'ok' : 'err'}" role="status">
                    <div>${esc(testFeedback.message)}</div>
                    ${testFeedback.url ? `<a href="${esc(testFeedback.url)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:4px;margin-top:4px;text-decoration:underline">${esc(t.openInDiscord)} ${icon('external', 12)}</a>` : ''}
                  </div>
                ` : ''}
              </div>
            ` : ''}
          </aside>
        </div>
      </div>
    `;
  }

  function renderTabAutomod(s, channels) {
    const t = T().dash.automod;
    const am = s.automod;
    const punishments = ['delete', 'warn', 'mute', 'kick', 'ban'];
    const filters = [
      { key: 'antiSpam', pKey: 'antiSpamPunishment', label: state.lang === 'vi' ? 'Chống Spam tin nhắn' : 'Anti-Spam' },
      { key: 'antiInvite', pKey: 'antiInvitePunishment', label: state.lang === 'vi' ? 'Chặn link mời Discord' : 'Anti-Discord Invites' },
      { key: 'antiLink', pKey: 'antiLinkPunishment', label: state.lang === 'vi' ? 'Chặn liên kết ngoài' : 'Anti-Links' },
      { key: 'antiBadWords', pKey: 'antiBadWordsPunishment', label: state.lang === 'vi' ? 'Lọc từ ngữ cấm' : 'Bad Words Filter' },
      { key: 'antiMassMention', pKey: 'antiMassMentionPunishment', label: state.lang === 'vi' ? 'Chống tag hàng loạt' : 'Anti-Mass Mention' },
      { key: 'antiCaps', pKey: 'antiCapsPunishment', label: state.lang === 'vi' ? 'Chặn viết HOA quá mức' : 'Anti-Excessive Caps' },
      { key: 'antiPing', pKey: 'antiPingPunishment', label: state.lang === 'vi' ? 'Chặn @everyone / @here' : 'Anti-@everyone/@here' },
    ];

    return `
      <div class="panel-card">
        <div class="panel-head">
          <div><h1>${esc(t.title)}</h1><p>${esc(t.subtitle)}</p></div>
        </div>

        <div class="form-grid">
          <div class="field full">
            <label class="toggle-row" for="am-enabled">
              <span class="toggle-meta">
                <strong>${esc(t.enable)}</strong>
                <span>${esc(t.enableDesc)}</span>
              </span>
              <span class="switch">
                <input id="am-enabled" name="automodEnabled" type="checkbox" ${am.enabled ? 'checked' : ''} data-bind="automod.enabled" />
                <span class="slider"></span>
              </span>
            </label>
          </div>

          <div class="field">
            <label for="am-log-channel">${esc(t.logChannel)}</label>
            <select id="am-log-channel" name="automodLogChannel" class="select" data-bind="automod.logChannelId">${renderChannelOptions(channels, am.logChannelId)}</select>
          </div>
          <div class="field">
            <label for="am-default-punishment">${esc(t.defaultPunishment)}</label>
            <select id="am-default-punishment" name="automodDefaultPunishment" class="select" data-bind="automod.punishment">${renderPunishmentOptions(am.punishment, punishments)}</select>
          </div>
          <div class="field">
            <label for="am-mute-duration">${esc(t.muteDuration)}</label>
            <input id="am-mute-duration" name="automodMuteDuration" type="number" inputmode="numeric" class="input tabular" min="30" max="2419200" value="${am.muteDuration}" data-bind="automod.muteDuration" data-type="number" />
          </div>
        </div>

        <h2 class="section-subhead">${esc(t.filtersTitle)}</h2>
        <div class="guard-grid">
          ${filters.map((f) => `
            <div class="guard-item">
              <label class="guard-item-top" for="am-filter-${f.key}">
                <strong>${esc(f.label)}</strong>
                <span class="switch">
                  <input id="am-filter-${f.key}" name="automod_${f.key}" type="checkbox" ${am[f.key] ? 'checked' : ''} data-bind="automod.${f.key}" />
                  <span class="slider"></span>
                </span>
              </label>
              <select id="am-punish-${f.pKey}" name="automod_${f.pKey}" aria-label="${esc(f.label)}" class="select" style="padding:7px 10px;font-size:13px" data-bind="automod.${f.pKey}">
                ${renderPunishmentOptions(am[f.pKey], punishments)}
              </select>
            </div>
          `).join('')}
        </div>

        <h2 class="section-subhead">${esc(t.thresholdsTitle)}</h2>
        <div class="form-grid cols-3">
          <div class="field">
            <label for="am-spam-threshold">${esc(t.spamThreshold)}</label>
            <input id="am-spam-threshold" name="spamThreshold" type="number" inputmode="numeric" class="input tabular" min="2" max="30" value="${am.spamThreshold}" data-bind="automod.spamThreshold" data-type="number" />
          </div>
          <div class="field">
            <label for="am-spam-interval">${esc(t.spamInterval)}</label>
            <input id="am-spam-interval" name="spamInterval" type="number" inputmode="numeric" class="input tabular" min="2" max="60" value="${am.spamInterval}" data-bind="automod.spamInterval" data-type="number" />
          </div>
          <div class="field">
            <label for="am-mention-limit">${esc(t.mentionLimit)}</label>
            <input id="am-mention-limit" name="mentionLimit" type="number" inputmode="numeric" class="input tabular" min="2" max="30" value="${am.mentionLimit}" data-bind="automod.mentionLimit" data-type="number" />
          </div>
          <div class="field">
            <label for="am-caps-pct">${esc(t.capsPercentage)}</label>
            <input id="am-caps-pct" name="capsPercentage" type="number" inputmode="numeric" class="input tabular" min="30" max="100" value="${am.capsPercentage}" data-bind="automod.capsPercentage" data-type="number" />
          </div>
          <div class="field">
            <label for="am-caps-min">${esc(t.capsMinLength)}</label>
            <input id="am-caps-min" name="capsMinLength" type="number" inputmode="numeric" class="input tabular" min="5" max="200" value="${am.capsMinLength}" data-bind="automod.capsMinLength" data-type="number" />
          </div>
        </div>

        <h2 class="section-subhead">${esc(t.badWordsTitle)} (<span class="tabular">${(am.badWords || []).length}</span>)</h2>
        <div style="display:flex;gap:8px;margin-bottom:12px">
          <label for="bad-word-input" class="sr-only">${esc(t.badWordLabel)}</label>
          <input id="bad-word-input" name="badWordInput" type="text" class="input" autocomplete="off" spellcheck="false" placeholder="${esc(t.badWordsPlaceholder)}" />
          <button type="button" class="btn btn-secondary" id="add-bad-word-btn">${icon('plus', 15)}<span>${esc(t.addWord)}</span></button>
        </div>
        <div class="chip-list">
          ${(am.badWords || []).map((w) => `
            <span class="word-chip">${esc(w)} <button type="button" data-remove-word="${esc(w)}" aria-label="${esc(t.removeWord.replace('{word}', w))}">${icon('x', 13)}</button></span>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderTabAntinuke(s, channels) {
    const t = T().dash.antinuke;
    const an = s.antinuke;
    const vi = state.lang === 'vi';
    const guards = [
      { key: 'antiBan', label: vi ? 'Chống Ban hàng loạt' : 'Anti Mass Ban' },
      { key: 'antiKick', label: vi ? 'Chống Kick hàng loạt' : 'Anti Mass Kick' },
      { key: 'antiChannelCreate', label: vi ? 'Chống tạo kênh hàng loạt' : 'Anti Channel Create' },
      { key: 'antiChannelDelete', label: vi ? 'Chống xóa kênh' : 'Anti Channel Delete' },
      { key: 'antiChannelEdit', label: vi ? 'Chống chỉnh sửa kênh' : 'Anti Channel Edit' },
      { key: 'antiRoleCreate', label: vi ? 'Chống tạo Role hàng loạt' : 'Anti Role Create' },
      { key: 'antiRoleDelete', label: vi ? 'Chống xóa Role' : 'Anti Role Delete' },
      { key: 'antiRoleUpdate', label: vi ? 'Chống cấp quyền nguy hiểm' : 'Anti Dangerous Role Update' },
      { key: 'antiWebhook', label: vi ? 'Chống tạo Webhook' : 'Anti Webhook Spam' },
      { key: 'antiBot', label: vi ? 'Chống thêm Bot trái phép' : 'Anti Unauthorized Bot' },
      { key: 'antiGuildUpdate', label: vi ? 'Chống đổi cài đặt Server' : 'Anti Server Update' },
      { key: 'antiEmoji', label: vi ? 'Chống xóa / sửa Emoji' : 'Anti Emoji Tampering' },
    ];

    return `
      <div class="panel-card">
        <div class="panel-head">
          <div><h1>${esc(t.title)}</h1><p>${esc(t.subtitle)}</p></div>
        </div>

        <div class="form-grid">
          <div class="field full">
            <label class="toggle-row" for="an-enabled">
              <span class="toggle-meta">
                <strong>${esc(t.enable)}</strong>
                <span>${esc(t.enableDesc)}</span>
              </span>
              <span class="switch">
                <input id="an-enabled" name="antinukeEnabled" type="checkbox" ${an.enabled ? 'checked' : ''} data-bind="antinuke.enabled" />
                <span class="slider"></span>
              </span>
            </label>
          </div>

          <div class="field">
            <label for="an-log-channel">${esc(t.logChannel)}</label>
            <select id="an-log-channel" name="antinukeLogChannel" class="select" data-bind="antinuke.logChannelId">${renderChannelOptions(channels, an.logChannelId)}</select>
          </div>
          <div class="field">
            <label for="an-punishment">${esc(t.punishment)}</label>
            <select id="an-punishment" name="antinukePunishment" class="select" data-bind="antinuke.punishment">${renderPunishmentOptions(an.punishment, ['stripall', 'kick', 'ban'])}</select>
          </div>
          <div class="field">
            <label for="an-threshold">${esc(t.threshold)}</label>
            <input id="an-threshold" name="antinukeThreshold" type="number" inputmode="numeric" class="input tabular" min="1" max="20" value="${an.threshold}" data-bind="antinuke.threshold" data-type="number" />
          </div>
          <div class="field">
            <label for="an-timeframe">${esc(t.timeframe)}</label>
            <input id="an-timeframe" name="antinukeTimeframe" type="number" inputmode="numeric" class="input tabular" min="10" max="600" value="${an.timeframe}" data-bind="antinuke.timeframe" data-type="number" />
          </div>
        </div>

        <h2 class="section-subhead">${esc(t.protectionsTitle)}</h2>
        <div class="guard-grid">
          ${guards.map((g) => `
            <label class="toggle-row" for="an-guard-${g.key}">
              <span class="toggle-meta"><strong>${esc(g.label)}</strong></span>
              <span class="switch">
                <input id="an-guard-${g.key}" name="antinuke_${g.key}" type="checkbox" ${an[g.key] ? 'checked' : ''} data-bind="antinuke.${g.key}" />
                <span class="slider"></span>
              </span>
            </label>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderTabLogging(s, channels) {
    const t = T().dash.logging;
    const lg = s.logging;
    return `
      <div class="panel-card">
        <div class="panel-head">
          <div><h1>${esc(t.title)}</h1><p>${esc(t.subtitle)}</p></div>
        </div>

        <div class="form-grid">
          <div class="field full">
            <label class="toggle-row" for="lg-enabled">
              <span class="toggle-meta">
                <strong>${esc(t.enable)}</strong>
                <span>${esc(t.enableDesc)}</span>
              </span>
              <span class="switch">
                <input id="lg-enabled" name="loggingEnabled" type="checkbox" ${lg.enabled ? 'checked' : ''} data-bind="logging.enabled" />
                <span class="slider"></span>
              </span>
            </label>
          </div>

          <div class="field">
            <label for="lg-messages">${esc(t.messageLogs)}</label>
            <select id="lg-messages" name="messageLogsChannelId" class="select" data-bind="logging.messageLogsChannelId">${renderChannelOptions(channels, lg.messageLogsChannelId)}</select>
          </div>
          <div class="field">
            <label for="lg-members">${esc(t.memberLogs)}</label>
            <select id="lg-members" name="memberLogsChannelId" class="select" data-bind="logging.memberLogsChannelId">${renderChannelOptions(channels, lg.memberLogsChannelId)}</select>
          </div>
          <div class="field">
            <label for="lg-moderation">${esc(t.moderationLogs)}</label>
            <select id="lg-moderation" name="moderationLogsChannelId" class="select" data-bind="logging.moderationLogsChannelId">${renderChannelOptions(channels, lg.moderationLogsChannelId)}</select>
          </div>
          <div class="field">
            <label for="lg-server">${esc(t.serverLogs)}</label>
            <select id="lg-server" name="serverLogsChannelId" class="select" data-bind="logging.serverLogsChannelId">${renderChannelOptions(channels, lg.serverLogsChannelId)}</select>
          </div>
          <div class="field full">
            <label for="lg-voice">${esc(t.voiceLogs)}</label>
            <select id="lg-voice" name="voiceLogsChannelId" class="select" data-bind="logging.voiceLogsChannelId">${renderChannelOptions(channels, lg.voiceLogsChannelId)}</select>
          </div>
        </div>
      </div>
    `;
  }

  function renderTabLevels(s, channels) {
    const t = T().dash.levels;
    const lv = s.levels;
    return `
      <div class="panel-card">
        <div class="panel-head">
          <div><h1>${esc(t.title)}</h1><p>${esc(t.subtitle)}</p></div>
        </div>

        <div class="form-grid">
          <div class="field full">
            <label class="toggle-row" for="lv-enabled">
              <span class="toggle-meta">
                <strong>${esc(t.enable)}</strong>
                <span>${esc(t.enableDesc)}</span>
              </span>
              <span class="switch">
                <input id="lv-enabled" name="levelsEnabled" type="checkbox" ${lv.enabled ? 'checked' : ''} data-bind="levels.enabled" />
                <span class="slider"></span>
              </span>
            </label>
          </div>

          <div class="field">
            <label for="lv-mode">${esc(t.mode)}</label>
            <select id="lv-mode" name="levelsMode" class="select" data-bind="levels.mode">
              <option value="same" ${lv.mode === 'same' ? 'selected' : ''}>${esc(t.modeSame)}</option>
              <option value="channel" ${lv.mode === 'channel' ? 'selected' : ''}>${esc(t.modeChannel)}</option>
              <option value="dm" ${lv.mode === 'dm' ? 'selected' : ''}>${esc(t.modeDm)}</option>
              <option value="none" ${lv.mode === 'none' ? 'selected' : ''}>${esc(t.modeNone)}</option>
            </select>
          </div>
          <div class="field">
            <label for="lv-channel">${esc(t.channel)}</label>
            <select id="lv-channel" name="levelsChannel" class="select" data-bind="levels.channelId">${renderChannelOptions(channels, lv.channelId)}</select>
          </div>

          <div class="field">
            <label for="lv-xp-min">${esc(t.xpMin)}</label>
            <input id="lv-xp-min" name="xpMin" type="number" inputmode="numeric" class="input tabular" min="1" max="500" value="${lv.xpMin}" data-bind="levels.xpMin" data-type="number" />
          </div>
          <div class="field">
            <label for="lv-xp-max">${esc(t.xpMax)}</label>
            <input id="lv-xp-max" name="xpMax" type="number" inputmode="numeric" class="input tabular" min="1" max="1000" value="${lv.xpMax}" data-bind="levels.xpMax" data-type="number" />
          </div>
          <div class="field">
            <label for="lv-cooldown">${esc(t.cooldown)}</label>
            <input id="lv-cooldown" name="levelsCooldown" type="number" inputmode="numeric" class="input tabular" min="5" max="3600" value="${lv.cooldown}" data-bind="levels.cooldown" data-type="number" />
          </div>
          <div class="field">
            <label for="lv-auto-delete">${esc(t.autoDelete)}</label>
            <input id="lv-auto-delete" name="levelsAutoDelete" type="number" inputmode="numeric" class="input tabular" min="0" max="300" value="${lv.autoDelete}" data-bind="levels.autoDelete" data-type="number" />
          </div>

          <div class="field full">
            <label class="toggle-row" for="lv-voice">
              <span class="toggle-meta"><strong>${esc(t.voiceXp)}</strong></span>
              <span class="switch">
                <input id="lv-voice" name="levelsVoice" type="checkbox" ${lv.voice ? 'checked' : ''} data-bind="levels.voice" />
                <span class="slider"></span>
              </span>
            </label>
          </div>

          <div class="field full">
            <label class="toggle-row" for="lv-stack">
              <span class="toggle-meta"><strong>${esc(t.stackRoles)}</strong></span>
              <span class="switch">
                <input id="lv-stack" name="levelsStack" type="checkbox" ${lv.stack ? 'checked' : ''} data-bind="levels.stack" />
                <span class="slider"></span>
              </span>
            </label>
          </div>

          <div class="field full">
            <label for="lv-custom-msg">${esc(t.customMsg)}</label>
            <textarea id="lv-custom-msg" name="levelsMessage" class="textarea" placeholder="Chúc mừng {user.mention} đã đạt cấp **{level}**!" data-bind="levels.message">${esc(lv.message || '')}</textarea>
          </div>
        </div>
      </div>
    `;
  }

  function renderTabCommunity(s, channels, roles) {
    const t = T().dash.community;
    const ar = s.autorole;
    const cf = s.community.confession;
    const bp = s.community.bump;
    const renderRoleChips = (bucket, selectedIds) => {
      const set = new Set(selectedIds || []);
      const assignableRoles = (roles || []).filter(role => role.assignable || set.has(role.id));
      if (!assignableRoles.length) return `<span class="field-hint">${esc(T().dash.setup.chooseRole)}</span>`;
      return assignableRoles.map((r) => {
        const selected = set.has(r.id);
        return `
          <button type="button" class="role-chip ${selected ? 'selected' : ''}" aria-pressed="${selected ? 'true' : 'false'}" data-toggle-role="${bucket}:${esc(r.id)}">
            <span class="role-dot" style="background:${esc(r.color)}" aria-hidden="true"></span>
            <span translate="no">@${esc(r.name)}</span>
          </button>
        `;
      }).join('');
    };

    return `
      <div class="panel-card">
        <div class="panel-head">
          <div><h1>${esc(t.autoroleTitle)}</h1><p>${esc(t.subtitle)}</p></div>
        </div>
        <div class="form-grid">
          <div class="field full">
            <div class="field-label">${esc(t.humanRoles)} (<span class="tabular">${ar.humans.length}</span>)</div>
            <div class="chip-list">${renderRoleChips('humans', ar.humans)}</div>
          </div>
          <div class="field full">
            <div class="field-label">${esc(t.botRoles)} (<span class="tabular">${ar.bots.length}</span>)</div>
            <div class="chip-list">${renderRoleChips('bots', ar.bots)}</div>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <div><h2>${esc(t.confessionTitle)}</h2></div>
        </div>
        <div class="form-grid">
          <div class="field full">
            <label class="toggle-row" for="cf-enabled">
              <span class="toggle-meta"><strong>${esc(t.enableConfession)}</strong></span>
              <span class="switch">
                <input id="cf-enabled" name="confessionEnabled" type="checkbox" ${cf.enabled ? 'checked' : ''} data-bind="community.confession.enabled" />
                <span class="slider"></span>
              </span>
            </label>
          </div>
          <div class="field">
            <label for="cf-channel">${esc(t.confessionChannel)}</label>
            <select id="cf-channel" name="confessionChannelId" class="select" data-bind="community.confession.channelId">${renderChannelOptions(channels, cf.channelId)}</select>
          </div>
          <div class="field">
            <label for="cf-review">${esc(t.reviewChannel)}</label>
            <select id="cf-review" name="confessionReviewChannelId" class="select" data-bind="community.confession.reviewChannelId">${renderChannelOptions(channels, cf.reviewChannelId)}</select>
          </div>
          <div class="field">
            <label for="cf-cooldown">${esc(t.confessionCooldown)}</label>
            <input id="cf-cooldown" name="confessionCooldown" type="number" inputmode="numeric" class="input tabular" min="0" max="3600" value="${cf.cooldown}" data-bind="community.confession.cooldown" data-type="number" />
          </div>
          <div class="field" style="justify-content:center">
            <label class="toggle-row" for="cf-votes">
              <span class="toggle-meta"><strong>${esc(t.confessionVotes)}</strong></span>
              <span class="switch">
                <input id="cf-votes" name="confessionVotes" type="checkbox" ${cf.votes ? 'checked' : ''} data-bind="community.confession.votes" />
                <span class="slider"></span>
              </span>
            </label>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <div><h2>${esc(t.bumpTitle)}</h2></div>
        </div>
        <div class="form-grid">
          <div class="field full">
            <label class="toggle-row" for="bp-enabled">
              <span class="toggle-meta">
                <strong>${esc(t.enableBump)}</strong>
                <span class="tabular">${esc(t.totalBumps.replace('{count}', formatNum(bp.bumps)))}</span>
              </span>
              <span class="switch">
                <input id="bp-enabled" name="bumpEnabled" type="checkbox" ${bp.enabled ? 'checked' : ''} data-bind="community.bump.enabled" />
                <span class="slider"></span>
              </span>
            </label>
          </div>
          <div class="field">
            <label for="bp-channel">${esc(t.bumpChannel)}</label>
            <select id="bp-channel" name="bumpChannelId" class="select" data-bind="community.bump.channelId">${renderChannelOptions(channels, bp.channelId)}</select>
          </div>
          <div class="field">
            <label for="bp-role">${esc(t.bumpRole)}</label>
            <select id="bp-role" name="bumpRoleId" class="select" data-bind="community.bump.roleId">${renderRoleOptions(roles, bp.roleId)}</select>
          </div>
          <div class="field full">
            <label class="toggle-row" for="bp-thanks">
              <span class="toggle-meta"><strong>${esc(t.bumpThanks)}</strong></span>
              <span class="switch">
                <input id="bp-thanks" name="bumpThanks" type="checkbox" ${bp.thanks ? 'checked' : ''} data-bind="community.bump.thanks" />
                <span class="slider"></span>
              </span>
            </label>
          </div>
        </div>
      </div>
    `;
  }

  function renderSaveBar() {
    const root = document.getElementById('save-bar-root');
    if (!root) return;
    const dirty = computeDirtySections();
    if (!dirty.length || getRoute().page !== 'guild') {
      root.innerHTML = '';
      return;
    }
    const t = T().dash;
    root.innerHTML = `
      <div class="save-bar" role="region" aria-label="${esc(t.unsaved)}">
        <div class="save-bar-info">
          <span style="color:var(--amber);display:inline-flex">${icon('alert', 17)}</span>
          <span class="save-bar-text">${esc(t.unsaved)}</span>
          <span class="save-bar-hint" translate="no">${esc(t.shortcutHint)}</span>
        </div>
        <div class="save-bar-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="reset-draft-btn" ${state.saving ? 'disabled' : ''}>${esc(t.reset)}</button>
          <button type="button" class="btn btn-primary btn-sm" id="save-draft-btn" ${state.saving ? 'disabled' : ''}>
            ${state.saving ? `<span class="btn-spinner" aria-hidden="true"></span><span>${esc(t.saving)}</span>` : esc(t.save)}
          </button>
        </div>
      </div>
    `;
  }

  function renderDialog() {
    const root = document.getElementById('dialog-root');
    if (!root) return;
    if (!state.pendingNavAction) {
      root.innerHTML = '';
      return;
    }
    const t = T().dash;
    root.innerHTML = `
      <div class="modal-backdrop" id="unsaved-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="unsaved-dialog-title">
          <h2 id="unsaved-dialog-title">${esc(t.unsavedDialogTitle)}</h2>
          <p>${esc(t.unsavedDialogDesc)}</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-ghost btn-sm" id="dialog-stay-btn">${esc(t.unsavedStay)}</button>
            <button type="button" class="btn btn-danger btn-sm" id="dialog-discard-btn">${esc(t.unsavedDiscard)}</button>
            <button type="button" class="btn btn-primary btn-sm" id="dialog-save-btn" ${state.saving ? 'disabled' : ''}>${esc(state.saving ? t.saving : t.unsavedSaveAndLeave)}</button>
          </div>
        </div>
      </div>
    `;
    const stayBtn = document.getElementById('dialog-stay-btn');
    if (stayBtn) stayBtn.focus();
  }

  function setDraftValue(bindPath, value) {
    if (!state.draftSettings) return;
    const parts = bindPath.split('.');
    let target = state.draftSettings;
    for (let i = 0; i < parts.length - 1; i++) {
      target = target[parts[i]];
      if (!target) return;
    }
    target[parts[parts.length - 1]] = value;
    renderSaveBar();
    if (state.dashTab === 'welcome') {
      updateWelcomePreview();
    }
  }

  async function saveCurrentSection() {
    const sectionsToSave = computeDirtySections();
    if (!sectionsToSave.length || !state.currentGuildId || !state.draftSettings) return false;
    const t = T().dash;
    state.saving = true;
    renderSaveBar();
    if (state.pendingNavAction) renderDialog();

    try {
      let latestSettings = state.guildSettings;
      for (const sec of sectionsToSave) {
        const res = await api(`/api/guilds/${state.currentGuildId}/settings/${sec}`, {
          method: 'PUT',
          body: JSON.stringify(state.draftSettings[sec]),
        });
        latestSettings = res.settings;
      }

      state.guildSettings = latestSettings;
      state.draftSettings = deepClone(latestSettings);
      showToast(t.saved, 'success');
      renderGuildDashboard();
      return true;
    } catch (err) {
      showToast(`${t.saveError}: ${err.message}`, 'error');
      return false;
    } finally {
      state.saving = false;
      renderSaveBar();
      if (state.pendingNavAction) renderDialog();
    }
  }

  async function sendWelcomeTest() {
    if (!state.currentGuildId || !state.draftSettings || state.testingWelcome) return;
    const t = T().dash.welcome;
    const guildId = state.currentGuildId;
    const draft = state.draftSettings.welcome;

    if (!draft.channelId) {
      state.welcomeTestResult = { ok: false, message: t.testNeedChannel };
      renderGuildDashboard();
      return;
    }

    state.testingWelcome = true;
    state.welcomeTestResult = null;
    renderGuildDashboard();

    try {
      const res = await api(`/api/guilds/${guildId}/preview/welcome`, {
        method: 'POST',
        body: JSON.stringify(draft),
      });
      if (state.currentGuildId !== guildId) return;
      state.welcomeTestResult = { ok: true, message: t.testSent, url: res.messageUrl || '' };
      showToast(t.testSent, 'success');
    } catch (err) {
      if (state.currentGuildId !== guildId) return;
      state.welcomeTestResult = { ok: false, message: err.message };
      showToast(err.message, 'error');
    } finally {
      state.testingWelcome = false;
      if (getRoute().guildId === guildId && state.dashTab === 'welcome' && state.welcomeSubtab === 'welcome') {
        renderGuildDashboard();
        document.getElementById('send-welcome-test-btn')?.focus({ preventScroll: true });
      }
    }
  }

  function addBadWord() {
    const inp = document.getElementById('bad-word-input');
    const word = (inp?.value || '').trim().toLowerCase();
    if (!word || !state.draftSettings) return;
    const list = state.draftSettings.automod.badWords || [];
    if (!list.includes(word)) {
      state.draftSettings.automod.badWords = [...list, word];
      renderGuildDashboard();
      const nextInp = document.getElementById('bad-word-input');
      if (nextInp) nextInp.focus();
    } else if (inp) {
      inp.value = '';
      inp.focus();
    }
  }

  /* ================= GLOBAL EVENT DELEGATION ================= */
  document.addEventListener('click', async (e) => {
    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      navigate(navEl.getAttribute('data-nav'));
      return;
    }

    const langBtn = e.target.closest('[data-lang]');
    if (langBtn) {
      setLang(langBtn.getAttribute('data-lang'));
      return;
    }

    if (e.target.closest('#mobile-menu-btn')) {
      state.mobileMenuOpen = !state.mobileMenuOpen;
      state.userMenuOpen = false;
      renderNavbar();
      return;
    }

    if (e.target.closest('#user-menu-btn')) {
      state.userMenuOpen = !state.userMenuOpen;
      state.mobileMenuOpen = false;
      renderNavbar();
      return;
    }

    if ((state.userMenuOpen && !e.target.closest('.user-menu')) || (state.mobileMenuOpen && !e.target.closest('#navbar'))) {
      state.userMenuOpen = false;
      state.mobileMenuOpen = false;
      renderNavbar();
    }

    if (e.target.closest('#logout-btn')) {
      await api('/auth/logout', { method: 'POST' }).catch(() => {});
      state.auth = { ...state.auth, authenticated: false, user: null };
      state.guildsData = null;
      state.userMenuOpen = false;
      performNavigate('/');
      return;
    }

    const mockTab = e.target.closest('[data-mock-tab]');
    if (mockTab) {
      state.heroMockTab = mockTab.getAttribute('data-mock-tab');
      const root = document.getElementById('hero-mock-root');
      if (root) root.innerHTML = renderHeroMockInner();
      return;
    }

    const cmdCat = e.target.closest('[data-cmd-cat]');
    if (cmdCat) {
      state.cmdFilter.category = cmdCat.getAttribute('data-cmd-cat');
      updateCommandsView();
      return;
    }

    if (e.target.closest('#cmd-search-clear')) {
      state.cmdFilter.query = '';
      const inp = document.getElementById('cmd-search');
      if (inp) {
        inp.value = '';
        inp.focus();
      }
      updateCommandsView();
      return;
    }

    if (e.target.closest('#reset-cmd-filters-btn')) {
      state.cmdFilter.category = 'all';
      state.cmdFilter.query = '';
      const inp = document.getElementById('cmd-search');
      if (inp) inp.value = '';
      updateCommandsView();
      return;
    }

    if (e.target.closest('#guild-search-clear')) {
      state.guildSearch = '';
      const inp = document.getElementById('guild-search');
      if (inp) {
        inp.value = '';
        inp.focus();
      }
      updateServerResults();
      return;
    }

    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const text = copyBtn.getAttribute('data-copy');
      navigator.clipboard?.writeText(text).then(() => {
        const t = T().commands;
        copyBtn.classList.add('copied');
        copyBtn.innerHTML = `${icon('check', 13)}<span>${esc(t.copied)}</span>`;
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyBtn.innerHTML = `${icon('copy', 13)}<span>${esc(t.copy)}</span>`;
        }, 1200);
      }).catch(() => {});
      return;
    }

    if (e.target.closest('#refresh-guilds-btn')) {
      const btn = e.target.closest('#refresh-guilds-btn');
      btn.disabled = true;
      try {
        await api('/api/guilds/refresh', { method: 'POST' });
        state.guildsData = await api('/api/guilds');
        showToast(T().servers.refreshed, 'success');
        renderServerSelector();
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
      }
      return;
    }

    const dashTabBtn = e.target.closest('[data-dash-tab]');
    if (dashTabBtn) {
      const next = dashTabBtn.getAttribute('data-dash-tab');
      if (next === state.dashTab) return;
      confirmNavigation(() => {
        state.dashTab = next;
        if (dashTabBtn.hasAttribute('data-setup-welcome')) state.welcomeSubtab = 'welcome';
        state.welcomeTestResult = null;
        syncUrlParams({ tab: next, sub: next === 'welcome' ? state.welcomeSubtab : null });
        renderGuildDashboard();
        if (dashTabBtn.hasAttribute('data-setup-tab')) {
          const heading = document.querySelector('.dash-main h1');
          if (heading) {
            heading.tabIndex = -1;
            heading.focus();
          }
        }
      });
      return;
    }

    const welSub = e.target.closest('[data-welcome-sub]');
    if (welSub) {
      const nextSub = welSub.getAttribute('data-welcome-sub');
      if (nextSub === state.welcomeSubtab) return;
      confirmNavigation(() => {
        state.welcomeSubtab = nextSub;
        state.welcomeTestResult = null;
        syncUrlParams({ tab: 'welcome', sub: nextSub });
        renderGuildDashboard();
      });
      return;
    }

    if (e.target.closest('#send-welcome-test-btn')) {
      await sendWelcomeTest();
      return;
    }

    if (e.target.closest('#clear-accent-btn')) {
      setDraftValue('general.accentColor', '');
      renderGuildDashboard();
      return;
    }

    const insertVar = e.target.closest('[data-insert-var]');
    if (insertVar) {
      const token = insertVar.getAttribute('data-insert-var');
      const targetId = insertVar.getAttribute('data-insert-target');
      const ta = document.getElementById(targetId);
      if (ta) {
        const start = ta.selectionStart ?? ta.value.length;
        const end = ta.selectionEnd ?? ta.value.length;
        ta.value = ta.value.slice(0, start) + token + ta.value.slice(end);
        ta.focus();
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return;
    }

    if (e.target.closest('#add-bad-word-btn')) {
      addBadWord();
      return;
    }

    const rmWord = e.target.closest('[data-remove-word]');
    if (rmWord && state.draftSettings) {
      const word = rmWord.getAttribute('data-remove-word');
      state.draftSettings.automod.badWords = (state.draftSettings.automod.badWords || []).filter((w) => w !== word);
      renderGuildDashboard();
      return;
    }

    const toggleRole = e.target.closest('[data-toggle-role]');
    if (toggleRole && state.draftSettings) {
      const [bucket, roleId] = toggleRole.getAttribute('data-toggle-role').split(':');
      const arr = [...(state.draftSettings.autorole[bucket] || [])];
      const idx = arr.indexOf(roleId);
      if (idx === -1) arr.push(roleId);
      else arr.splice(idx, 1);
      state.draftSettings.autorole[bucket] = arr;
      renderGuildDashboard();
      return;
    }

    if (e.target.closest('#reset-draft-btn')) {
      if (state.guildSettings) {
        state.draftSettings = deepClone(state.guildSettings);
        renderGuildDashboard();
      }
      return;
    }

    if (e.target.closest('#save-draft-btn')) {
      await saveCurrentSection();
      return;
    }

    if (e.target.closest('#dialog-stay-btn') || (e.target.id === 'unsaved-backdrop')) {
      state.pendingNavAction = null;
      renderDialog();
      return;
    }

    if (e.target.closest('#dialog-discard-btn')) {
      const fn = state.pendingNavAction;
      state.pendingNavAction = null;
      if (state.guildSettings) state.draftSettings = deepClone(state.guildSettings);
      renderDialog();
      renderSaveBar();
      if (fn) fn();
      return;
    }

    if (e.target.closest('#dialog-save-btn')) {
      const fn = state.pendingNavAction;
      const saved = await saveCurrentSection();
      if (saved) {
        state.pendingNavAction = null;
        renderDialog();
        if (fn) fn();
      }
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'cmd-search') {
      state.cmdFilter.query = el.value;
      updateCommandsView();
      return;
    }
    if (el.id === 'guild-search') {
      state.guildSearch = el.value;
      updateServerResults();
      return;
    }

    const bind = el.getAttribute('data-bind');
    if (bind && el.type !== 'checkbox' && el.tagName !== 'SELECT') {
      const val = el.getAttribute('data-type') === 'number' ? Number(el.value) : el.value;
      setDraftValue(bind, val);
      if (el.type === 'color') {
        const sibling = el.parentElement?.querySelector('input[type="text"]');
        if (sibling) sibling.value = el.value.toUpperCase();
      } else if (el.type === 'text' && /^#[0-9a-fA-F]{6}$/.test(el.value.trim())) {
        const swatch = el.parentElement?.querySelector('input[type="color"]');
        if (swatch) swatch.value = el.value.trim();
      }
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    const bind = el.getAttribute('data-bind');
    if (!bind) return;
    let val;
    if (el.type === 'checkbox') val = el.checked;
    else if (el.getAttribute('data-type') === 'number') val = Number(el.value);
    else val = el.value;

    setDraftValue(bind, val);
    if (el.getAttribute('data-rerender') === '1') {
      renderGuildDashboard();
      if (el.id) document.getElementById(el.id)?.focus({ preventScroll: true });
    }
  });

  document.addEventListener('mouseover', (e) => {
    const bar = e.target.closest('.chart-bar');
    if (!bar) return;
    const readout = document.getElementById('chart-readout');
    if (readout) {
      const d = bar.getAttribute('data-chart-date');
      const v = bar.getAttribute('data-chart-val');
      readout.textContent = `${d} · ${formatNum(v)} ${T().dash.overview.messagesUnit}`;
    }
  });

  document.addEventListener('focusin', (e) => {
    const bar = e.target.closest('.chart-bar');
    if (!bar) return;
    const readout = document.getElementById('chart-readout');
    if (readout) {
      const d = bar.getAttribute('data-chart-date');
      const v = bar.getAttribute('data-chart-val');
      readout.textContent = `${d} · ${formatNum(v)} ${T().dash.overview.messagesUnit}`;
    }
  });

  document.addEventListener('keydown', async (e) => {
    if (e.key === 'Escape') {
      if (state.pendingNavAction) {
        state.pendingNavAction = null;
        renderDialog();
        return;
      }
      if (state.userMenuOpen || state.mobileMenuOpen) {
        state.userMenuOpen = false;
        state.mobileMenuOpen = false;
        renderNavbar();
        return;
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      if (getRoute().page === 'guild' && hasUnsavedChanges()) {
        e.preventDefault();
        await saveCurrentSection();
      }
      return;
    }

    if (e.key === 'Enter' && e.target?.id === 'bad-word-input') {
      e.preventDefault();
      addBadWord();
      return;
    }

    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const cmdSearch = document.getElementById('cmd-search');
      if (cmdSearch) {
        e.preventDefault();
        cmdSearch.focus();
      }
    }
  });

  window.addEventListener('beforeunload', (e) => {
    if (hasUnsavedChanges()) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  window.addEventListener('popstate', () => {
    state.userMenuOpen = false;
    state.mobileMenuOpen = false;
    state.pendingNavAction = null;
    handleRoute();
  });

  bootstrap();
})();
