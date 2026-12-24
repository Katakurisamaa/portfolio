'use strict';

const SUPABASE_URL = 'https://yvrtpioalszmefypdfsy.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl2cnRwaW9hbHN6bWVmeXBkZnN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE4ODk3NTksImV4cCI6MjEwNzQ2NTc1OX0.WECsQoXXtIrymJanEZqhCw1mZvVnOKkNRrU-9P0SrAs';

// Menu mobile
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const mobile = window.matchMedia('(max-width: 760px)');
menuButton.hidden = false;

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  const menuIcon = menuButton.querySelector('.menu-toggle-icon');
  if (menuIcon) menuButton.classList.toggle('is-open', open);
  else menuButton.querySelector('span').textContent = open ? '−' : '＋';
  navigation.hidden = mobile.matches && !open;
}
setMenu(false);
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
mobile.addEventListener('change', () => setMenu(false));
navigation.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });

function markCurrentSection() {
  navigation.querySelectorAll('a').forEach(link => {
    const current = document.body.dataset.rubrique ? link.hash === '#rubriques' : link.hash === location.hash;
    if (current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
markCurrentSection();
window.addEventListener('hashchange', markCurrentSection);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

// Filtres de catégories (Sliding Pill Emil Kowalski)
let projects = [];
let updateFilterClip = null;

function initFilters() {
  const filters = document.querySelector('.filters');
  projects = [...document.querySelectorAll('.project')];
  if (!filters) return;

  filters.replaceChildren();
  filters.removeAttribute('data-ready');

  const categories = [...new Set(projects.map(project => project.dataset.category).filter(Boolean))];
  const items = [{ label: `Tout · ${projects.length}`, value: '' }, ...categories.map(c => ({ label: c, value: c }))];

  const list = document.createElement('div');
  list.className = 'filters-list';

  const pill = document.createElement('span');
  pill.className = 'filters-pill';
  pill.setAttribute('aria-hidden', 'true');
  list.append(pill);

  items.forEach((item, idx) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter' + (idx === 0 ? ' active' : '');
    button.dataset.filter = item.value;
    button.textContent = item.label;
    button.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
    list.append(button);
  });

  filters.append(list);
  filters.hidden = projects.length === 0 || !!document.body.dataset.rubrique;

  updateFilterClip = (activeBtn) => {
    if (!activeBtn || filters.hidden) return;
    pill.style.width = `${activeBtn.offsetWidth}px`;
    pill.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  };

  requestAnimationFrame(() => {
    updateFilterClip(list.querySelector('.filter.active'));
    requestAnimationFrame(() => {
      filters.setAttribute('data-ready', '');
    });
  });
}

window.addEventListener('resize', () => {
  if (updateFilterClip) {
    const active = document.querySelector('.filters .filter.active');
    if (active) updateFilterClip(active);
  }
});

const filtersContainer = document.querySelector('.filters');
if (filtersContainer) {
  filtersContainer.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    filtersContainer.querySelectorAll('button.filter').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    if (updateFilterClip) updateFilterClip(button);
    projects.forEach(project => {
      project.hidden = !!button.dataset.filter && project.dataset.category !== button.dataset.filter;
      project.classList.remove('is-pending');
    });
    const count = projects.filter(project => !project.hidden).length;
    const status = document.querySelector('#filter-status');
    if (status) status.textContent = `${count} projet${count > 1 ? 's' : ''} affiché${count > 1 ? 's' : ''}.`;
  });
}
initFilters();

// Pointer-Tracking Specular Spotlight (strictly hover-capable fine pointers)
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.addEventListener('pointermove', event => {
    const target = event.target.closest('.spotlight, .project, .section-card');
    if (!target) return;
    if (!target.classList.contains('spotlight')) target.classList.add('spotlight');
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    target.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }, { passive: true });
}

// Hero PipStudio Live Sparkline Canvas
function drawHeroSparkline() {
  const cv = document.getElementById('hero-sparkline');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const rect = cv.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(rect.width * dpr);
  cv.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const w = rect.width;
  const h = rect.height;
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const strokeColor = isLight ? '#0d9488' : '#2dd4bf';
  const gridColor = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.06)';
  const pts = [0.64, 0.58, 0.63, 0.49, 0.55, 0.42, 0.46, 0.34, 0.38, 0.25, 0.30, 0.18];

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const y = Math.round((h / 4) * i) + 0.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, isLight ? 'rgba(13, 148, 136, 0.24)' : 'rgba(45, 212, 191, 0.28)');
  grad.addColorStop(1, isLight ? 'rgba(13, 148, 136, 0.0)' : 'rgba(45, 212, 191, 0.0)');

  const padX = 12;
  const usableW = w - padX * 2;
  const step = usableW / (pts.length - 1);

  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = padX + i * step;
    const y = p * (h - 24) + 12;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.lineTo(padX + (pts.length - 1) * step, h);
  ctx.lineTo(padX, h);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  const lastX = padX + (pts.length - 1) * step;
  const lastY = pts[pts.length - 1] * (h - 24) + 12;
  ctx.beginPath();
  ctx.arc(lastX, lastY, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = strokeColor;
  ctx.fill();
}
requestAnimationFrame(drawHeroSparkline);
window.addEventListener('resize', drawHeroSparkline);

// Copie d'email
const copyButton = document.querySelector('#copy-email');
if (copyButton) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText('minkojunior400@gmail.com');
      status.textContent = 'Adresse copiée. À bientôt !';
    } catch {
      status.textContent = 'La copie est indisponible. Sélectionne l’adresse ci-dessus ou clique dessus pour écrire.';
    }
  });
}

const yearSpan = document.querySelector('#year');
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

// Visibilité immédiate par défaut (aucun contenu masqué au défilement)
function initObserver() {
  document.querySelectorAll('.is-pending').forEach(element => element.classList.remove('is-pending'));
}
initObserver();

// --- Rendu HTML polymorphe dynamique pour Supabase ---
function escapeHTML(str) {
  return String(str || '').replace(/[&<>'"]/g, tag => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[tag] || tag));
}

// --- Applications mises en pause ("En chantier") ---
const PAUSED_APP_IDS = new Set();
const PAUSED_APP_URLS = new Set();

function isPausedProject(p) {
  if (!p) return false;
  if (p.paused === true) return true;
  if (p.id && PAUSED_APP_IDS.has(p.id)) return true;
  for (const k of ['site', 'demo']) {
    const u = (p[k] || '').trim();
    if (!u) continue;
    const norm = '/' + u.replace(/^\.?\//, '');
    if (PAUSED_APP_URLS.has(u) || PAUSED_APP_URLS.has(norm)) return true;
  }
  return false;
}

function renderCard(p, n, total) {
  const e = k => escapeHTML(p[k] || '');
  const ptype = p.type || (p.category === 'Lectures' ? 'lecture' : p.category === 'Foi' ? 'foi' : 'projet');
  const paused = isPausedProject(p);
  let imageHTML = '';

  if (p.image) {
    const alt = escapeHTML(p.imageAlt || p.imagealt || p.title || '');
    const bundled = p.image.match(/^https:\/\/yvrtpioalszmefypdfsy\.supabase\.co\/storage\/v1\/object\/public\/portfolio-media\/(rythme-planner|lectio-hero|verbum-hero)\.jpg$/);
    const localImage = bundled ? `uploads/${bundled[1]}.jpg` : p.image;
    const imageUrl = document.body.dataset.rubrique && localImage.startsWith('uploads/') ? '../' + localImage : localImage;
    imageHTML = `<img class="project-image" src="${escapeHTML(imageUrl)}" alt="${alt}" loading="lazy" width="800" height="500">`;
  } else if (ptype === 'lecture') {
    const book = e('bookTitle') || e('booktitle') || e('title');
    const author = e('author') || 'Lecture';
    imageHTML = `<div class="project-art reading-art" aria-hidden="true"><span class="art-label">LECTURE & IDÉE</span><div class="reading-card-inner"><strong>${book}</strong><span>${author}</span></div></div>`;
  } else if (ptype === 'foi') {
    const ref = e('bibleRef') || e('bibleref') || 'Méditation';
    imageHTML = `<div class="project-art faith-art" aria-hidden="true"><span class="art-label">FOI & PAROLE</span><div class="faith-card-inner"><i>✦</i><strong>${ref}</strong></div></div>`;
  } else {
    const initial = escapeHTML((p.title || 'PR').slice(0, 2).toUpperCase());
    imageHTML = `<div class="project-art project-placeholder" aria-hidden="true"><strong>${initial}</strong><span>${e('category')}</span></div>`;
  }

  let bodyExtra = '';
  let metaLabel = '';
  let metaSub = '';
  let detailsLabel = 'Dans les coulisses';

  if (ptype === 'lecture') {
    metaLabel = 'Lecture';
    metaSub = e('author') || 'Partage';
    if (p.quote) bodyExtra += `<blockquote class="reading-quote">« ${e('quote')} »</blockquote>`;
    if (p.document) bodyExtra += `<div class="project-links"><button type="button" class="project-doc-btn" data-doc="${e('document')}" data-doc-title="${e('title')}">Lire la note de lecture ↗</button></div>`;
    detailsLabel = 'Note de lecture & réflexions';
  } else if (ptype === 'foi') {
    metaLabel = 'Foi & Bible';
    const refVal = p.bibleRef || p.bibleref || '';
    metaSub = escapeHTML(refVal) || 'Partage';
    const verseVal = p.verseText || p.versetext || '';
    if (verseVal) {
      const refSpan = refVal ? `<span class="verse-ref">${escapeHTML(refVal)}</span>` : '';
      bodyExtra += `<blockquote class="faith-quote">${refSpan}« ${escapeHTML(verseVal)} »</blockquote>`;
    }
    if (p.document) bodyExtra += `<div class="project-links"><button type="button" class="project-doc-btn" data-doc="${e('document')}" data-doc-title="${e('title')}">Lire le partage ↗</button></div>`;
    detailsLabel = 'Méditation & partage';
  } else {
    metaLabel = e('category');
    metaSub = e('technologies');
    const links = [];
    if (paused) {
      links.push('<span class="project-paused-notice" role="status" aria-disabled="true"><span class="paused-dot" aria-hidden="true"></span>En chantier · Application temporairement inaccessible</span>');
    } else {
      const siteUrl = (p.site || '').trim();
      const demoUrl = (p.demo || '').trim();
      const githubUrl = (p.github || '').trim();

      const isInternal = (url) => url.startsWith('/') || url.startsWith('./') || (url.endsWith('.html') && !url.startsWith('http://') && !url.startsWith('https://')) || url.includes('benjaminminko.com');

      const actionLinks = [];
      if (siteUrl && demoUrl && siteUrl === demoUrl) {
        actionLinks.push({ url: siteUrl, label: 'Essayer l’application' });
      } else if (siteUrl === './budget.html#methode' && demoUrl) {
        actionLinks.push({ url: demoUrl, label: 'Essayer la démo' });
        actionLinks.push({ url: siteUrl, label: 'Voir la méthode' });
      } else {
        if (siteUrl) actionLinks.push({ url: siteUrl, label: siteUrl === './budget.html#methode' ? 'Voir la méthode' : 'Voir le site' });
        if (demoUrl) actionLinks.push({ url: demoUrl, label: 'Essayer la démo' });
      }
      if (githubUrl) actionLinks.push({ url: githubUrl, label: 'Code source' });

      for (const item of actionLinks) {
        const prefix = document.body.dataset.rubrique ? '..' : '.';
        const url = item.url.startsWith('./budget.html') ? prefix + item.url.slice(1) : item.url.startsWith('/') && !item.url.startsWith('//') && item.url.endsWith('.html') ? prefix + item.url : item.url;
        const eUrl = escapeHTML(url);
        const eLabel = escapeHTML(item.label);
        if (isInternal(item.url)) {
          links.push(`<a href="${eUrl}">${eLabel} <span aria-hidden="true">→</span></a>`);
        } else {
          links.push(`<a href="${eUrl}" target="_blank" rel="noopener noreferrer">${eLabel} ↗<span class="sr-only"> (nouvel onglet)</span></a>`);
        }
      }
    }

    if (p.document) links.push(`<button type="button" class="project-doc-btn" data-doc="${e('document')}" data-doc-title="${e('title')}">Lire le document d’étude ↗</button>`);
    if (links.length) bodyExtra += `<div class="project-links">${links.join('')}</div>`;
  }

  const details = p.details ? `<details><summary>${detailsLabel} <span aria-hidden="true">+</span></summary><div class="detail-body">${e('details')}</div></details>` : '';
  let description = p.description || '';
  let overview = '';
  const split = description.indexOf('\n\n');
  if (split !== -1 && description.length > 380) {
    const rest = escapeHTML(description.slice(split + 2));
    description = description.slice(0, split);
    overview = `<details class="project-overview"><summary>Lire la présentation complète <span aria-hidden="true">+</span></summary><div class="detail-body">${rest}</div></details>`;
  }
  const pausedBadge = paused ? '<span class="project-paused-pill">En chantier</span>' : '';
  const body = `<div class="project-meta"><span>${metaLabel}</span>${pausedBadge}<span>${metaSub}</span></div><h3>${e('title')}</h3><p class="project-description">${escapeHTML(description)}</p>${bodyExtra}${overview}${details}`;

  const wide = (n === total && total % 2 === 1 && total > 1);
  return `<article class="project${wide ? ' project-wide' : ''}${paused ? ' project-paused' : ''} reveal" data-category="${e('category')}"${paused ? ' data-status="paused"' : ''}>${imageHTML}${wide ? '<div class="wide-copy">' : ''}${body}${wide ? '</div>' : ''}</article>`;
}

// --- Synchronisation dynamique en direct avec Supabase ---
async function syncLiveFromSupabase() {
  try {
    let items = null;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/projects?select=*&order=created_at.asc`, {
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
      });
      if (res.ok) items = await res.json();
    } catch {}

    if (!items) {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const d = await res.json();
        items = d.projects || [];
      }
    }

    if (!Array.isArray(items)) return;

    items = items.map(r => {
      let doc = r.document || '';
      let det = r.details || '';
      const match = det.match(/\[DOC:([^\]]+)\]/);
      if (match) {
        if (!doc) doc = match[1].trim();
        det = det.replace(/\[DOC:[^\]]+\]/g, '').trim();
      }
      return {
        ...r,
        details: det,
        document: doc,
        imageAlt: r.imagealt || r.imageAlt || '',
        bookTitle: r.booktitle || r.bookTitle || '',
        bibleRef: r.bibleref || r.bibleRef || '',
        verseText: r.versetext || r.verseText || ''
      };
    });

    const currentRubrique = document.body.dataset.rubrique;
    const projectsContainer = document.querySelector('.projects');
    if (!projectsContainer) return;

    let displayItems = items;
    if (currentRubrique) {
      if (currentRubrique === '__all__') {
        displayItems = items.filter(p => !['Lectures', 'Foi'].includes(p.category));
      } else {
        displayItems = items.filter(p => p.category === currentRubrique);
      }
    }

    const existingCards = [...projectsContainer.querySelectorAll('.project')];
    const existingTitles = existingCards.map(c => c.querySelector('h3')?.textContent?.trim()).filter(Boolean);
    const newTitles = displayItems.map(p => (p.title || '').trim());
    const newTitleSet = new Set(newTitles);
    // Préserve les cartes d'applications internes compilées statiquement pas encore présentes dans Supabase
    const extraStaticCards = existingCards.filter(c => {
      const t = c.querySelector('h3')?.textContent?.trim();
      const hasInternalApp = Boolean([...c.querySelectorAll('a[href$=".html"]')].some(a => /^(?:\/|\.\.?\/)/.test(a.getAttribute('href'))));
      return t && hasInternalApp && !newTitleSet.has(t);
    });
    const isSame = extraStaticCards.length === 0 && existingTitles.length === newTitles.length && existingTitles.every((t, i) => t === newTitles[i]);
    if (isSame) return;

    if (displayItems.length === 0 && extraStaticCards.length === 0) {
      projectsContainer.innerHTML = '<p class="empty-projects">De nouvelles explorations arrivent bientôt.</p>';
    } else {
      const totalCount = displayItems.length + extraStaticCards.length;
      projectsContainer.innerHTML = displayItems.map((p, idx) => renderCard(p, idx + 1, totalCount)).join('\n');
      extraStaticCards.forEach(card => projectsContainer.appendChild(card));
    }

    initFilters();
    if (currentRubrique) {
      const finalCount = displayItems.length + extraStaticCards.length;
      const isPartage = ['Lectures', 'Foi'].includes(currentRubrique);
      const countLabel = `${finalCount} ${isPartage ? 'partage' : 'projet'}${finalCount > 1 ? 's' : ''}`;
      const rubricBadge = document.querySelector('.rubric-count-badge');
      if (rubricBadge) rubricBadge.textContent = countLabel;
      const h2Count = document.querySelector('.rubric-content h2 span');
      if (h2Count) h2Count.textContent = String(finalCount);
    }
    initObserver();
  } catch (err) {
    console.warn('Sync direct Supabase info:', err);
  }
}
syncLiveFromSupabase();

// --- Liseuse intégrée de documents d'étude & recherche (Lecture seule sécurisée) ---
const docModal = document.querySelector('#doc-viewer-modal');
if (docModal) {
  const docFrame = document.querySelector('#doc-viewer-frame');
  const docTitle = document.querySelector('#doc-viewer-title');
  const docLoading = document.querySelector('#doc-viewer-loading');
  const closeBtn = document.querySelector('#close-doc-viewer');
  const modeToggle = document.querySelector('#doc-viewer-mode-toggle');
  let currentDocUrl = '';
  let viewerMode = 'optimized';

  function computeViewerUrl(rawUrl, mode) {
    if (!rawUrl) return 'about:blank';
    if (rawUrl.includes('drive.google.com')) {
      return rawUrl.replace(/\/view(\?.*)?$/, '/preview');
    }
    if (mode === 'optimized') {
      return `https://docs.google.com/viewer?url=${encodeURIComponent(rawUrl)}&embedded=true`;
    }
    const sep = rawUrl.includes('#') ? '&' : '#';
    return `${rawUrl}${sep}toolbar=0&navpanes=0&scrollbar=1`;
  }

  function loadDoc(url, title) {
    currentDocUrl = url;
    if (docTitle) docTitle.textContent = title || 'Document d’étude';
    if (docLoading) docLoading.hidden = false;
    if (docFrame) {
      docFrame.src = computeViewerUrl(currentDocUrl, viewerMode);
      docFrame.onload = () => {
        if (docLoading) docLoading.hidden = true;
      };
    }
    if (modeToggle) {
      modeToggle.textContent = viewerMode === 'optimized' ? 'Vue directe' : 'Vue optimisée';
    }
    if (typeof docModal.showModal === 'function') {
      try { docModal.showModal(); } catch { docModal.setAttribute('open', ''); }
    } else {
      docModal.setAttribute('open', '');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeDoc() {
    if (typeof docModal.close === 'function') {
      try { docModal.close(); } catch { docModal.removeAttribute('open'); }
    } else {
      docModal.removeAttribute('open');
    }
    if (docFrame) docFrame.src = 'about:blank';
    document.body.style.overflow = '';
  }

  document.addEventListener('click', event => {
    const btn = event.target.closest('.project-doc-btn');
    if (btn) {
      event.preventDefault();
      const doc = btn.dataset.doc;
      const title = btn.dataset.docTitle || btn.closest('.project')?.querySelector('h3')?.textContent || 'Document d’étude';
      if (doc) loadDoc(doc, title);
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeDoc);

  if (modeToggle) {
    modeToggle.addEventListener('click', () => {
      viewerMode = viewerMode === 'optimized' ? 'direct' : 'optimized';
      if (currentDocUrl) {
        if (docLoading) docLoading.hidden = false;
        if (docFrame) docFrame.src = computeViewerUrl(currentDocUrl, viewerMode);
        modeToggle.textContent = viewerMode === 'optimized' ? 'Vue directe' : 'Vue optimisée';
      }
    });
  }

  docModal.addEventListener('click', event => {
    if (event.target === docModal) closeDoc();
  });

  docModal.addEventListener('cancel', () => {
    closeDoc();
  });

  docModal.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 's') && (docModal.open || docModal.hasAttribute('open'))) {
      e.preventDefault();
    }
  });
}

// ==========================================================================
// Thème Nocturne (Sombre par défaut) & Compagnon Minéral Clair
// ==========================================================================
const themeToggleBtn = document.querySelector('#theme-toggle');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('bm_theme', theme); } catch { /* The theme still applies for this page. */ }
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = theme === 'light' ? '#f8f9fb' : '#080c12';
  if (themeToggleBtn) {
    const themeIcon = themeToggleBtn.querySelector('.theme-icon');
    if (themeIcon) themeIcon.innerHTML = theme === 'dark'
      ? '<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>'
      : '<svg viewBox="0 0 24 24" focusable="false"><path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.6 8.6 0 1 0 20.2 15.2Z"></path></svg>';
    else themeToggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
    themeToggleBtn.setAttribute('title', theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre');
    themeToggleBtn.setAttribute('aria-label', theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre');
  }
  drawHeroSparkline();
}

let savedTheme;
try { savedTheme = localStorage.getItem('bm_theme'); } catch { /* Use default Nocturne theme. */ }
applyTheme(savedTheme || 'dark');

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

// ==========================================================================
// Rendu Mathématique Actuariel (KaTeX)
// ==========================================================================
function renderActuarialMath() {
  if (window.renderMathInElement) {
    try {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch (e) {
      console.warn('KaTeX render info:', e);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderActuarialMath);
} else {
  setTimeout(renderActuarialMath, 50);
}

// ==========================================================================
// Liseuse Biblique Complète (LSG 1910 & Parole de Vie 2017)
// ==========================================================================
const bibleModal = document.querySelector('#bible-reader-modal');
if (bibleModal) {
  const bibleModalTitle = document.querySelector('#bible-modal-title');
  const bibleModalSub = document.querySelector('#bible-modal-sub');
  const bibleContent = document.querySelector('#bible-chapter-content');
  const bibleLoading = document.querySelector('#bible-modal-loading');
  const closeBibleBtn = document.querySelector('#close-bible-modal');
  let currentBibleRef = null;
  let readerVersion = 'FRLSG';

  const BIBLE_MAP = {
    'genese': 1, 'exode': 2, 'levitique': 3, 'nombres': 4, 'deuteronome': 5,
    'josue': 6, 'juges': 7, 'ruth': 8, '1 samuel': 9, '2 samuel': 10,
    '1 rois': 11, '2 rois': 12, '1 chroniques': 13, '2 chroniques': 14,
    'esdras': 15, 'nehemie': 16, 'esther': 17, 'job': 18, 'psaumes': 19, 'psaume': 19, 'ps': 19,
    'proverbes': 20, 'ecclesiaste': 21, 'cantique': 22, 'esaie': 23, 'jeremie': 24,
    'lamentations': 25, 'ezekiel': 26, 'daniel': 27, 'osee': 28, 'joel': 29,
    'amos': 30, 'abdias': 31, 'jonas': 32, 'michee': 33, 'nahum': 34,
    'habacuc': 35, 'sophonie': 36, 'aggee': 37, 'zacharie': 38, 'malachie': 39,
    'matthieu': 40, 'marc': 41, 'luc': 42, 'jean': 43, 'actes': 44,
    'romains': 45, '1 corinthiens': 46, '2 corinthiens': 47, 'galates': 48,
    'ephesiens': 49, 'philippiens': 50, 'colossiens': 51,
    '1 thessaloniciens': 52, '2 thessaloniciens': 53,
    '1 timothee': 54, '2 timothee': 55, 'tite': 56, 'philemon': 57,
    'hebreux': 58, 'jacques': 59, '1 pierre': 60, '2 pierre': 61,
    '1 jean': 62, '2 jean': 63, '3 jean': 64, 'jude': 65, 'apocalypse': 66
  };

  function parseRefClient(raw) {
    if (!raw) return null;
    const clean = raw.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const regex = /^([1-3]?\s*[a-z]+)\s*(\d+)[\s:;,.]+(\d+)(?:\s*[-–]\s*(\d+))?$/;
    const m = clean.match(regex);
    if (m) {
      const bStr = m[1].trim();
      const bId = BIBLE_MAP[bStr];
      if (!bId) return null;
      return { bookId: bId, chapter: parseInt(m[2], 10), startV: parseInt(m[3], 10), endV: m[4] ? parseInt(m[4], 10) : parseInt(m[3], 10), originalRef: raw };
    }
    const regexCh = /^([1-3]?\s*[a-z]+)\s*(\d+)$/;
    const mCh = clean.match(regexCh);
    if (mCh) {
      const bId = BIBLE_MAP[mCh[1].trim()];
      if (!bId) return null;
      return { bookId: bId, chapter: parseInt(mCh[2], 10), startV: 0, endV: 0, originalRef: raw };
    }
    return null;
  }

  async function loadChapter(info) {
    currentBibleRef = info;
    if (bibleModalTitle) bibleModalTitle.textContent = info.originalRef;
    const verLabel = readerVersion === 'FRLSG' ? 'Bible Segond 1910' : 'Parole de Vie 2017';
    if (bibleModalSub) bibleModalSub.textContent = `Lecture complète du chapitre · Version : ${verLabel}`;
    if (bibleLoading) bibleLoading.hidden = false;
    if (bibleContent) bibleContent.replaceChildren();

    if (typeof bibleModal.showModal === 'function') {
      try { bibleModal.showModal(); } catch { bibleModal.setAttribute('open', ''); }
    } else {
      bibleModal.setAttribute('open', '');
    }
    document.body.style.overflow = 'hidden';

    try {
      const res = await fetch(`https://bolls.life/get-chapter/${readerVersion}/${info.bookId}/${info.chapter}/`);
      if (!res.ok) throw new Error('Impossible de contacter le serveur biblique.');
      const verses = await res.json();
      if (!Array.isArray(verses)) throw new Error('Format de chapitre invalide.');

      const container = document.createElement('div');
      verses.forEach(v => {
        const span = document.createElement('span');
        span.className = 'verse-item';
        if (info.startV && v.verse >= info.startV && v.verse <= info.endV) {
          span.classList.add('highlighted');
        }
        const num = document.createElement('span');
        num.className = 'verse-num';
        num.textContent = `${v.verse} `;
        span.append(num);

        const cleanText = (v.text || '').replace(/<[^>]+>/g, '').trim() + ' ';
        span.append(document.createTextNode(cleanText));
        container.append(span);
      });

      if (bibleContent) bibleContent.replaceChildren(container);
    } catch (err) {
      if (bibleContent) {
        bibleContent.innerHTML = `<p style="color:var(--accent);">Erreur lors du chargement : ${err.message}</p>`;
      }
    } finally {
      if (bibleLoading) bibleLoading.hidden = true;
    }
  }

  function closeBible() {
    if (typeof bibleModal.close === 'function') {
      try { bibleModal.close(); } catch { bibleModal.removeAttribute('open'); }
    } else {
      bibleModal.removeAttribute('open');
    }
    document.body.style.overflow = '';
  }

  document.addEventListener('click', event => {
    const btn = event.target.closest('.bible-chapter-btn');
    if (btn) {
      event.preventDefault();
      const ref = btn.dataset.bibleRef;
      const parsed = parseRefClient(ref);
      if (parsed) {
        loadChapter(parsed);
      }
    }
  });

  if (closeBibleBtn) closeBibleBtn.addEventListener('click', closeBible);
  bibleModal.addEventListener('click', event => { if (event.target === bibleModal) closeBible(); });
  bibleModal.addEventListener('cancel', closeBible);

  // Basculeur de version dans la liseuse biblique
  document.querySelectorAll('.bible-modal-ver').forEach(btn => {
    btn.addEventListener('click', () => {
      readerVersion = btn.dataset.ver;
      document.querySelectorAll('.bible-modal-ver').forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
      });
      if (currentBibleRef) loadChapter(currentBibleRef);
    });
  });
}

// ==========================================================================
// Palette de Recherche Instantanée (Ctrl+K / Cmd+K)
// ==========================================================================
const searchModal = document.querySelector('#search-palette-modal');
const searchTrigger = document.querySelector('#search-trigger');
if (searchModal) {
  const searchInput = document.querySelector('#search-palette-input');
  const searchResults = document.querySelector('#search-palette-results');
  const closeSearchBtn = document.querySelector('#close-search-palette');
  let activeSearchCategory = '';

  function openSearch() {
    if (typeof searchModal.showModal === 'function') {
      try { searchModal.showModal(); } catch { searchModal.setAttribute('open', ''); }
    } else {
      searchModal.setAttribute('open', '');
    }
    document.body.style.overflow = 'hidden';
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    performSearch('');
  }

  function closeSearch() {
    if (typeof searchModal.close === 'function') {
      try { searchModal.close(); } catch { searchModal.removeAttribute('open'); }
    } else {
      searchModal.removeAttribute('open');
    }
    document.body.style.overflow = '';
  }

  function performSearch(q) {
    if (!searchResults) return;
    const cards = [...document.querySelectorAll('.project')];
    const query = q.trim().toLowerCase();

    let matches = cards.map(c => {
      const title = c.querySelector('h3')?.textContent || '';
      const cat = c.dataset.category || '';
      const desc = c.querySelector('p')?.textContent || '';
      const meta = c.querySelector('.project-meta')?.textContent || '';
      const details = [...c.querySelectorAll('.detail-body')].map(detail => detail.textContent).join(' ');
      const quote = c.querySelector('blockquote')?.textContent || '';
      const allText = `${title} ${cat} ${desc} ${meta} ${details} ${quote}`.toLowerCase();
      return { element: c, title, cat, desc, allText };
    });

    if (activeSearchCategory) {
      matches = matches.filter(m => m.cat.toLowerCase() === activeSearchCategory.toLowerCase());
    }

    if (query) {
      matches = matches.filter(m => m.allText.includes(query));
    }

    searchResults.replaceChildren();

    if (!matches.length) {
      const p = document.createElement('p');
      p.className = 'search-empty-hint';
      p.textContent = query ? `Aucun résultat pour « ${query} ».` : 'Aucune publication trouvée.';
      searchResults.append(p);
      return;
    }

    matches.slice(0, 10).forEach(item => {
      const btn = document.createElement('div');
      btn.className = 'search-result-item';

      const top = document.createElement('div');
      top.className = 'search-result-top';
      const badge = document.createElement('span');
      badge.className = 'search-result-badge';
      badge.textContent = item.cat || 'Publication';
      top.append(badge);
      if (item.element.classList.contains('project-paused')) {
        const pausedTag = document.createElement('span');
        pausedTag.className = 'search-result-paused';
        pausedTag.textContent = 'En chantier';
        top.append(pausedTag);
      }

      const title = document.createElement('h4');
      title.className = 'search-result-title';
      title.textContent = item.title;

      const desc = document.createElement('p');
      desc.className = 'search-result-desc';
      desc.textContent = item.desc.slice(0, 110) + (item.desc.length > 110 ? '...' : '');

      btn.append(top, title, desc);
      btn.addEventListener('click', () => {
        closeSearch();
        item.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        item.element.style.outline = '2px solid var(--accent)';
        item.element.style.outlineOffset = '4px';
        setTimeout(() => {
          item.element.style.outline = '';
          item.element.style.outlineOffset = '';
        }, 2500);
      });
      searchResults.append(btn);
    });
  }

  if (searchTrigger) searchTrigger.addEventListener('click', openSearch);
  if (closeSearchBtn) closeSearchBtn.addEventListener('click', closeSearch);
  searchModal.addEventListener('click', event => { if (event.target === searchModal) closeSearch(); });
  searchModal.addEventListener('cancel', closeSearch);

  if (searchInput) {
    searchInput.addEventListener('input', () => performSearch(searchInput.value));
  }

  // Filtres de la palette
  document.querySelectorAll('.search-filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      activeSearchCategory = pill.dataset.cat;
      document.querySelectorAll('.search-filter-pill').forEach(p => {
        const active = p === pill;
        p.classList.toggle('active', active);
      });
      if (searchInput) performSearch(searchInput.value);
    });
  });

  // Raccourci clavier global (Ctrl+K / Cmd+K / Slash)
  window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (searchModal.open || searchModal.hasAttribute('open')) {
        closeSearch();
      } else {
        openSearch();
      }
    }
  });
}

// Progressive enhancement also covers cards refreshed by the live data source.
(() => {
  let viewer, viewerImage, viewerTitle, viewerCaption, returnFocus;
  function openImage(image, trigger, title) {
    if (!viewer) {
      viewer=document.createElement('dialog');viewer.className='image-viewer';viewer.setAttribute('aria-labelledby','project-image-title');
      const head=document.createElement('div');head.className='image-viewer-head';
      viewerTitle=document.createElement('h2');viewerTitle.id='project-image-title';
      const close=document.createElement('button');close.type='button';close.className='image-viewer-close';close.textContent='Fermer ×';close.autofocus=true;
      close.addEventListener('click',()=>viewer.close());head.append(viewerTitle,close);
      const content=document.createElement('div');content.className='image-viewer-content';viewerImage=document.createElement('img');content.append(viewerImage);
      viewerCaption=document.createElement('p');viewerCaption.className='image-viewer-caption';
      viewer.append(head,content,viewerCaption);document.body.append(viewer);
      viewer.addEventListener('close',()=>{document.body.classList.remove('image-viewer-open');returnFocus?.focus({preventScroll:true});});
      viewer.addEventListener('click',event=>{if(event.target!==viewer)return;const r=viewer.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)viewer.close();});
    }
    returnFocus=trigger;viewerTitle.textContent=title || 'Aperçu du projet';viewerImage.src=image.currentSrc || image.src;viewerImage.alt=image.alt;
    viewerCaption.textContent=image.alt || title;viewer.showModal();document.body.classList.add('image-viewer-open');
  }
  function enhance() {
    document.querySelectorAll('.project > img.project-image').forEach(image=>{
      const card=image.closest('.project');const title=card.querySelector('h3')?.textContent || 'Projet';
      const button=document.createElement('button');button.type='button';button.className='project-media';button.setAttribute('aria-label','Agrandir le visuel : '+title);button.setAttribute('aria-haspopup','dialog');
      const stage=document.createElement('span');stage.className='media-stage';
      const fallback=document.createElement('span');fallback.className='media-fallback';
      const category=document.createElement('small');category.textContent=card.dataset.category || 'Publication';
      const fallbackTitle=document.createElement('strong');fallbackTitle.textContent=title;
      fallback.append(category,fallbackTitle);
      image.before(button);stage.append(image,fallback);button.append(stage);
      const copy=document.createElement('div');copy.className='media-copy';
      while(button.nextSibling)copy.append(button.nextSibling);
      button.after(copy);card.classList.add('media-ready');
      const setFormat=()=>{
        if(!image.naturalWidth)return;
        const portrait=image.naturalHeight>image.naturalWidth*1.12;
        button.classList.toggle('is-portrait',portrait);button.classList.toggle('is-landscape',!portrait);
        button.disabled=false;button.classList.remove('image-unavailable');
      };
      const unavailable=()=>{button.classList.add('image-unavailable');button.disabled=true;};
      image.addEventListener('load',setFormat);image.addEventListener('error',unavailable);
      if(image.complete){if(image.naturalWidth)setFormat();else unavailable();}
      button.addEventListener('click',()=>openImage(image,button,title));
    });
  }
  enhance();
  document.querySelectorAll('.projects').forEach(container=>new MutationObserver(enhance).observe(container,{childList:true,subtree:true}));
})();

