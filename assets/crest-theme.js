/**
 * Crest theme interactions — extracted from bundled HTML.
 * Requires crest-svg-renders.liquid (defines global SVG).
 */
(function () {
  'use strict';

  /* ---- theme toggle (global) ---- */
  (function () {
    const root = document.documentElement;
    const btn = document.querySelector('[data-theme-toggle]');
    btn && btn.addEventListener('click', () => {
      const light = root.getAttribute('data-theme') === 'light';
      if (light) {
        root.removeAttribute('data-theme');
        localStorage.setItem('crest-theme', 'dark');
      } else {
        root.setAttribute('data-theme', 'light');
        localStorage.setItem('crest-theme', 'light');
      }
    });
  })();

  /* ---- hydrate SVG placeholders (related cards, etc.) ---- */
  if (typeof SVG !== 'undefined') {
    document.querySelectorAll('[data-svg-render]').forEach((el) => {
      const key = el.dataset.svgRender;
      if (SVG[key]) el.innerHTML = SVG[key];
    });
  }

  /* ---- build gallery (SVG fallback when no product media) ---- */
  (function () {
    const thumbRail = document.getElementById('thumbRail');
    if (!thumbRail || thumbRail.dataset.useMedia || typeof SVG === 'undefined') return;

    const galleryViews = ['triproof', 'triproof', 'highbay', 'panel'];
    const stages = document.querySelectorAll('.gallery-stage');
    galleryViews.forEach((view, i) => {
      if (!stages[i]) return;
      stages[i].innerHTML = SVG[view];
      const thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'thumb' + (i === 0 ? ' active' : '');
      thumb.innerHTML = SVG[view];
      thumb.addEventListener('click', () => {
        document.querySelectorAll('.thumb').forEach((x) => x.classList.remove('active'));
        thumb.classList.add('active');
        stages.forEach((s) => s.classList.remove('active'));
        stages[i].classList.add('active');
      });
      thumbRail.appendChild(thumb);
    });
  })();

  /* ---- product media gallery (Shopify) ---- */
  document.querySelectorAll('[data-product-media]').forEach((gallery) => {
    const thumbs = gallery.querySelectorAll('.thumb[data-media-index]');
    const stages = gallery.querySelectorAll('.gallery-stage[data-stage]');
    if (!thumbs.length) return;

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', function () {
        const index = this.dataset.mediaIndex;
        thumbs.forEach((t) => t.classList.remove('active'));
        stages.forEach((s) => s.classList.toggle('active', s.dataset.stage === index));
        this.classList.add('active');
      });
    });
  });

  /* ---- accordion ---- */
  document.querySelectorAll('.acc-item').forEach((item) => {
    const head = item.querySelector('.acc-head');
    const body = item.querySelector('.acc-body');
    if (!head || !body) return;

    const sync = () => {
      body.style.maxHeight = item.classList.contains('open') ? body.scrollHeight + 'px' : '0';
    };
    if (item.classList.contains('open')) sync();

    head.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.acc-item').forEach((other) => {
        other.classList.remove('open');
        const otherBody = other.querySelector('.acc-body');
        if (otherBody) otherBody.style.maxHeight = '0';
      });
      if (!wasOpen) {
        item.classList.add('open');
        sync();
      }
    });
  });

  /* ====== Product comparison ====== */
  const FALLBACK_PRODUCTS = [
    { id: 'tp60', svg: 'triproof', name: 'Tri-Proof CR-T8 60W, IP65, 4000K, High-efficacy', sku: 'CR-T8-T60W-TPS', code: '4099854560601',
      desc: 'Sealed IP65 industrial batten for production halls, warehouses and bottling lines. Flicker-free, 1-for-1 fluorescent replacement.',
      specs: { efficacy: 187, flux: 9600, cct: 4000, watt: 60, ip: 'IP65', life: 50000 } },
    { id: 'tp40', svg: 'triproof', name: 'Tri-Proof CR-T8 40W, IP65, 4000K, Standard', sku: 'CR-T8-T40W-TPS', code: '4099854560602',
      desc: 'Compact 40W Tri-Proof for lower-bay industrial spaces and corridors. Same sealed body, lower output.',
      specs: { efficacy: 165, flux: 6600, cct: 4000, watt: 40, ip: 'IP65', life: 50000 } },
    { id: 'hb150', svg: 'highbay', name: 'UFO High-Bay CR-HB 150W, IP65, 5000K', sku: 'CR-HB-150W-UFO', code: '4099854560710',
      desc: 'Circular high-bay for tall warehouses and production halls. Wide flux with optional reflector angles.',
      specs: { efficacy: 160, flux: 24000, cct: 5000, watt: 150, ip: 'IP65', life: 60000 } },
    { id: 'pnl40', svg: 'panel', name: 'Back-lit Panel CR-PNL 40W, IP40, 4000K, UGR19', sku: 'CR-PNL-40W-600', code: '4099854560330',
      desc: '600×600 recessed panel for offices, healthcare and retail. Low-glare UGR19, even diffusion.',
      specs: { efficacy: 110, flux: 4400, cct: 4000, watt: 40, ip: 'IP40', life: 50000 } },
    { id: 'fl100', svg: 'flood', name: 'Floodlight CR-FL 100W, IP66, 5700K', sku: 'CR-FL-100W', code: '4099854560901',
      desc: 'Rugged outdoor floodlight for yards, façades and sports. IP66 die-cast body with toughened lens.',
      specs: { efficacy: 150, flux: 15000, cct: 5700, watt: 100, ip: 'IP66', life: 50000 } },
    { id: 'st120', svg: 'street', name: 'Street Light CR-ST 120W, IP66, 5000K', sku: 'CR-ST-120W', code: '4099854560950',
      desc: 'Roadway and pathway luminaire with type-II/III optics. Surge-protected driver, tool-free entry.',
      specs: { efficacy: 150, flux: 18000, cct: 5000, watt: 120, ip: 'IP66', life: 60000 } },
    { id: 'dl18', svg: 'downlight', name: 'Downlight CR-DL 18W, IP44, 3000K, Universal', sku: 'CR-DL-18W-UNIV', code: '4099854560120',
      desc: 'Surface/recess universal downlight for hospitality, homes and retail. Warm 3000K, slim profile.',
      specs: { efficacy: 100, flux: 1800, cct: 3000, watt: 18, ip: 'IP44', life: 40000 } }
  ];

  const PRODUCTS = (window.CREST_COMPARE_PRODUCTS && window.CREST_COMPARE_PRODUCTS.length)
    ? window.CREST_COMPARE_PRODUCTS
    : FALLBACK_PRODUCTS;

  const SPEC_ROWS = [
    { key: 'efficacy', label: 'Efficacy (lm/W)', better: 'high' },
    { key: 'flux', label: 'Luminous flux (lm)', better: 'high', fmt: (v) => v.toLocaleString() },
    { key: 'cct', label: 'CCT (K)', better: null },
    { key: 'watt', label: 'Wattage (W)', better: null },
    { key: 'ip', label: 'IP rating', better: null },
    { key: 'life', label: 'Lifespan (h)', better: 'high', fmt: (v) => v.toLocaleString() }
  ];

  const SVG_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const SVG_HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"></path></svg>';
  const SVG_DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"></path></svg>';

  let selected = [];
  let MAX = window.CREST_COMPARE_MAX || 4;
  let flashing = false;

  const cmpList = document.getElementById('cmpList');

  function toggleSelect(id) {
    const i = selected.indexOf(id);
    if (i >= 0) selected.splice(i, 1);
    else {
      if (selected.length >= MAX) {
        flashTray();
        return;
      }
      selected.push(id);
    }
    syncSelection();
  }

  function syncSelection() {
    document.querySelectorAll('.cmp-row').forEach((row) => {
      row.classList.toggle('checked', selected.includes(row.dataset.id));
    });

    const tray = document.getElementById('cmpTray');
    const trayCount = document.getElementById('trayCount');
    const slots = document.getElementById('traySlots');
    if (!tray || !trayCount || !slots) return;

    trayCount.textContent = selected.length;
    slots.innerHTML = '';
    selected.forEach((id) => {
      const product = PRODUCTS.find((x) => x.id === id);
      if (!product || typeof SVG === 'undefined') return;
      const slot = document.createElement('div');
      slot.className = 'tray-slot';
      slot.innerHTML = SVG[product.svg] + `<span class="x" data-x="${id}">✕</span>`;
      slot.querySelector('[data-x]').addEventListener('click', () => toggleSelect(id));
      slots.appendChild(slot);
    });
    tray.classList.toggle('show', selected.length > 0);
  }

  function flashTray() {
    const tray = document.getElementById('cmpTray');
    if (!tray || flashing) return;
    flashing = true;
    tray.animate(
      [
        { transform: 'translateX(-50%) translateY(0)' },
        { transform: 'translateX(-50%) translateY(-8px)' },
        { transform: 'translateX(-50%) translateY(0)' }
      ],
      { duration: 300 }
    );
    setTimeout(() => { flashing = false; }, 320);
  }

  function openCompare() {
    const modal = document.getElementById('cmpModal');
    const body = document.getElementById('cmpModalBody');
    if (!modal || !body) return;

    const items = selected.map((id) => PRODUCTS.find((p) => p.id === id));
    if (items.length < 2) {
      body.innerHTML = '<div class="cmp-empty">Add at least 2 products to compare them side-by-side.</div>';
      modal.classList.add('show');
      return;
    }

    const winners = {};
    SPEC_ROWS.forEach((row) => {
      if (row.better === 'high') {
        let max = -Infinity;
        let win = null;
        items.forEach((item) => {
          if (typeof item.specs[row.key] === 'number' && item.specs[row.key] > max) {
            max = item.specs[row.key];
            win = item.id;
          }
        });
        winners[row.key] = win;
      }
    });

    let html = '<table class="cmp-compare-table"><thead><tr><th class="row-label">Product</th>';
    items.forEach((item) => {
      html += `<th><div class="cmp-ph"><div class="img">${SVG[item.svg]}</div><div class="nm">${item.name}</div><div class="sk">${item.sku}</div></div></th>`;
    });
    html += '</tr></thead><tbody>';

    SPEC_ROWS.forEach((row) => {
      html += `<tr><td class="row-label">${row.label}</td>`;
      items.forEach((item) => {
        const raw = item.specs[row.key];
        const val = row.fmt ? row.fmt(raw) : raw;
        const isWin = winners[row.key] === item.id;
        html += `<td><span class="val ${isWin ? 'hl win' : ''}">${val}${isWin ? '<span class="cmp-win-tag">Best</span>' : ''}</span></td>`;
      });
      html += '</tr>';
    });

    html += '<tr><td class="row-label">Action</td>';
    items.forEach((item) => {
      const quoteHref = item.url ? item.url + '#contact' : '#contact';
      html += `<td><a href="${quoteHref}" class="solid-btn" style="padding:10px 18px;font-size:12px;" onclick="document.getElementById('cmpModal').classList.remove('show')">Quote <span class="arrow">→</span></a></td>`;
    });
    html += '</tr></tbody></table>';

    body.innerHTML = html;
    modal.classList.add('show');
  }

  function renderList(filter = '') {
    if (!cmpList) return;

    const q = filter.trim().toLowerCase();
    cmpList.innerHTML = '';
    const rows = PRODUCTS.filter((p) => {
      return !q || (p.name + ' ' + p.sku + ' ' + Object.values(p.specs).join(' ')).toLowerCase().includes(q);
    });

    if (!rows.length) {
      cmpList.innerHTML = '<div class="cmp-empty">No products match your search.</div>';
      return;
    }

    rows.forEach((product) => {
      const isChecked = selected.includes(product.id);
      const row = document.createElement('div');
      row.className = 'cmp-row' + (isChecked ? ' checked' : '');
      row.dataset.id = product.id;
      row.innerHTML = `
        <div class="cmp-row-main">
          <div class="cmp-check" data-check>${SVG_CHECK}</div>
          <div class="cmp-thumb">${typeof SVG !== 'undefined' ? SVG[product.svg] : ''}</div>
          <div class="cmp-row-info">
            <div class="name">${product.name}</div>
            <div class="sku"><span class="code">${product.sku}</span> · ${product.code}</div>
          </div>
          <div class="cmp-row-actions">
            <button type="button" class="cmp-icon-btn" title="Favourite">${SVG_HEART}</button>
            <button type="button" class="cmp-icon-btn" title="Datasheet">${SVG_DL}</button>
            <button type="button" class="cmp-expand-btn" data-expand>More <span class="chev">▾</span></button>
          </div>
        </div>
        <div class="cmp-detail">
          <div class="cmp-detail-inner">
            <div class="cmp-detail-desc">${product.desc}</div>
            <div class="cmp-spec-grid">
              <div class="s"><div class="k">Efficacy (lm/W)</div><div class="v hl">${product.specs.efficacy}</div></div>
              <div class="s"><div class="k">Luminous flux (lm)</div><div class="v">${product.specs.flux.toLocaleString()}</div></div>
              <div class="s"><div class="k">CCT (K)</div><div class="v">${product.specs.cct}</div></div>
              <div class="s"><div class="k">Wattage (W)</div><div class="v">${product.specs.watt}</div></div>
              <div class="s"><div class="k">IP rating</div><div class="v">${product.specs.ip}</div></div>
            </div>
          </div>
        </div>`;

      row.querySelector('[data-check]').addEventListener('click', () => toggleSelect(product.id));
      row.querySelector('[data-expand]').addEventListener('click', () => {
        row.classList.toggle('expanded');
        const detail = row.querySelector('.cmp-detail');
        detail.style.maxHeight = row.classList.contains('expanded') ? detail.scrollHeight + 'px' : '0';
      });
      cmpList.appendChild(row);
    });
  }

  if (cmpList) {
    const cmpSearch = document.getElementById('cmpSearch');
    const cmpToggle = document.getElementById('cmpToggle');
    const trayClear = document.getElementById('trayClear');
    const trayCompare = document.getElementById('trayCompare');
    const modal = document.getElementById('cmpModal');

    cmpSearch && cmpSearch.addEventListener('input', (e) => renderList(e.target.value));
    cmpToggle && cmpToggle.addEventListener('click', function () { this.classList.toggle('on'); });
    trayClear && trayClear.addEventListener('click', () => { selected = []; syncSelection(); });
    trayCompare && trayCompare.addEventListener('click', openCompare);
    modal && modal.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => modal.classList.remove('show'));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal) modal.classList.remove('show');
    });

    renderList();
    syncSelection();
  }

  /* ---- applications tabs ---- */
  document.querySelectorAll('.app-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const index = tab.dataset.app;
      document.querySelectorAll('.app-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.app-stage').forEach((stage) => {
        stage.classList.toggle('active', stage.dataset.app === index);
      });
    });
  });

  /* ---- related products carousel ---- */
  const relRail = document.getElementById('relRail');
  if (relRail) {
    if (!relRail.dataset.hasCards && typeof SVG !== 'undefined') {
      [
        { svg: 'highbay', cat: 'Industrial Indoor', name: 'UFO High-Bay CR-HB', desc: 'Circular high-bay for tall warehouses and production halls.' },
        { svg: 'flood', cat: 'Outdoor', name: 'Floodlight CR-FL', desc: 'Rugged IP66 floodlight for yards, façades and sports fields.' },
        { svg: 'street', cat: 'Outdoor', name: 'Street Light CR-ST', desc: 'Roadway luminaire with type II/III optics and surge protection.' },
        { svg: 'panel', cat: 'Indoor', name: 'Back-lit Panel CR-PNL', desc: 'Low-glare UGR19 recessed panel for offices and healthcare.' },
        { svg: 'downlight', cat: 'Indoor', name: 'Downlight CR-DL', desc: 'Universal surface/recess downlight for hospitality and homes.' }
      ].forEach((product) => {
        const card = document.createElement('a');
        card.href = '#';
        card.className = 'rel-card';
        card.innerHTML = `<div class="vis">${SVG[product.svg]}</div><div class="body"><div class="cat">${product.cat}</div><h3>${product.name}</h3><div class="desc">${product.desc}</div><div class="view">View product <span class="arrow">→</span></div></div>`;
        relRail.appendChild(card);
      });
    }

    document.querySelectorAll('[data-rel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = relRail.querySelector('.rel-card');
        const step = card ? card.getBoundingClientRect().width + 20 : 360;
        relRail.scrollBy({ left: (btn.dataset.rel === 'next' ? 1 : -1) * step, behavior: 'smooth' });
      });
    });
  }

  /* ---- contact form tabs ---- */
  document.querySelectorAll('.cf-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.cf-tab').forEach((x) => x.classList.remove('active'));
      tab.classList.add('active');
    });
  });
})();
