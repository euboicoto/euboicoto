// ============================================================
// BOICOTE — Main Application Logic
// ============================================================

let proofLinkCount = 1;
let commentVoteChoice = {}; // { boycottId: 'valid'|'remove' }
let searchState = { name: '', type: '', country: 'BR', state: '', city: '', neighborhood: '' };

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  initData();
  setupThemeToggle();
  renderStats();
  setupTypeAndCountryToggles();
  setupSearch();
  setupFilters();
  setupNearbyButton();
  setupModals();
  setupAdSidebar();
  renderResults();
  if (location.hash === '#admin') openAdminPanel();
  window.addEventListener('hashchange', function () {
    if (location.hash === '#admin') openAdminPanel();
  });
});

// ---- Theme Toggle (Dark / Light) ----
function setupThemeToggle() {
  const btn = document.getElementById('btn-theme-toggle');
  if (!btn) return;
  const saved = localStorage.getItem('boicote_theme');
  if (saved === 'light') {
    document.body.classList.add('light-mode');
    btn.textContent = '🌙';
  }
  btn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-mode');
    btn.textContent = isLight ? '🌙' : '☀️';
    localStorage.setItem('boicote_theme', isLight ? 'light' : 'dark');
  });
}

// ---- Stats ----
function renderStats() {
  const stats = getStats();
  const elTotal = document.getElementById('stat-total');
  const elPending = document.getElementById('stat-pending');
  const elStates = document.getElementById('stat-states');
  if (elTotal) elTotal.textContent = stats.total;
  if (elPending) elPending.textContent = stats.todayDenuncias;
  if (elStates) elStates.textContent = stats.states;
}

// ---- Type (Físico/Virtual) & Country Toggles ----
function setupTypeAndCountryToggles() {
  document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      searchState.type = btn.dataset.type;
      renderResults();
    });
  });

  document.querySelectorAll('.country-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.country-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      searchState.country = btn.dataset.country;
      searchState.state = '';
      searchState.city = '';
      searchState.neighborhood = '';
      updateFilterBarForCountry(searchState.country);
      renderResults();
    });
  });
}

function updateFilterBarForCountry(country) {
  const stateEl = document.getElementById('filter-state');
  const cityEl = document.getElementById('filter-city');
  const cityTextEl = document.getElementById('filter-city-text');
  const neighborEl = document.getElementById('filter-neighborhood');

  if (!stateEl || !cityEl || !cityTextEl || !neighborEl) return;

  stateEl.value = '';
  cityEl.innerHTML = '<option value="">Cidade</option>';
  cityEl.disabled = true;
  cityTextEl.value = '';
  neighborEl.value = '';

  if (country === 'BR') {
    stateEl.style.display = '';
    cityEl.style.display = '';
    cityTextEl.style.display = 'none';
  } else {
    stateEl.style.display = 'none';
    cityEl.style.display = 'none';
    cityTextEl.style.display = '';
  }
}

// ---- Search ----
function setupSearch() {
  const input = document.getElementById('search-input');
  const dropdown = document.getElementById('autocomplete-dropdown');

  input.addEventListener('input', () => {
    searchState.name = input.value.trim();
    renderAutocomplete(searchState.name);
  
  });

  input.addEventListener('keydown', e => {
 if (e.key === 'Enter') { searchState.name = input.value.trim(); dropdown.classList.remove('show'); renderResults(); }
    if (e.key === 'Escape') { dropdown.classList.remove('show'); }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.search-wrapper')) dropdown.classList.remove('show');
  });

  document.getElementById('btn-search').addEventListener('click', () => {
    searchState.name = input.value.trim();
    dropdown.classList.remove('show');
    renderResults();
  });
}

function renderAutocomplete(query) {
  const dropdown = document.getElementById('autocomplete-dropdown');
  if (!query || query.length < 2) { dropdown.classList.remove('show'); return; }

  const businesses = getBoycotts('approved');
  const matches = businesses.filter(b => fuzzyMatch(b.name, query)).slice(0, 8);

  if (!matches.length) { dropdown.classList.remove('show'); return; }

  dropdown.innerHTML = matches.map(b => {
    const cat = CATEGORIES.find(c => c.id === b.category);
    return `<div class="autocomplete-item" onclick="selectAutocomplete('${b.id}', '${escapeHtml(b.name)}')">
      <span class="item-cat">${cat ? cat.icon : '🏢'}</span>
      <span class="item-name">${highlightMatch(b.name, query)}</span>
      <span class="item-loc">${escapeHtml(b.city)}/${escapeHtml(b.state)}</span>
    </div>`;
  }).join('');
  dropdown.classList.add('show');
}

function highlightMatch(str, query) {
  const idx = str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .indexOf(query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  if (idx < 0) return escapeHtml(str);
  return escapeHtml(str.slice(0, idx)) + `<strong style="color:var(--red)">${escapeHtml(str.slice(idx, idx + query.length))}</strong>` + escapeHtml(str.slice(idx + query.length));
}

function selectAutocomplete(id, name) {
  document.getElementById('search-input').value = name;
  searchState.name = name;
  document.getElementById('autocomplete-dropdown').classList.remove('show');
  renderResults();
}

// ---- Filters ----
function setupFilters() {
  const stateEl = document.getElementById('filter-state');
  const cityEl = document.getElementById('filter-city');
  const cityTextEl = document.getElementById('filter-city-text');
  const neighborEl = document.getElementById('filter-neighborhood');
  const clearBtn = document.getElementById('btn-clear-filters');

  if (!stateEl || !cityEl || !cityTextEl || !neighborEl || !clearBtn) {
    return;
  }

  stateEl.innerHTML = '<option value="">Todos os Estados</option>' +
    STATES.map(s => `<option value="${s.code}">${s.code} — ${s.name}</option>`).join('');

  stateEl.addEventListener('change', () => {
    searchState.state = stateEl.value;
    searchState.city = '';
    if (stateEl.value && CITIES[stateEl.value]) {
      cityEl.disabled = false;
      cityEl.innerHTML = '<option value="">Todas as Cidades</option>' +
        CITIES[stateEl.value].map(c => `<option value="${c}">${c}</option>`).join('');
    } else {
      cityEl.disabled = true;
      cityEl.innerHTML = '<option value="">Cidade</option>';
    }
    renderResults();
  });

  cityEl.addEventListener('change', () => {
    searchState.city = cityEl.value;
    renderResults();
  });

  cityTextEl.addEventListener('input', () => {
    searchState.city = cityTextEl.value.trim();
    renderResults();
  });

  neighborEl.addEventListener('input', () => {
    searchState.neighborhood = neighborEl.value.trim();
    renderResults();
  });

  clearBtn.addEventListener('click', () => {
    searchState = { name: '', type: '', country: 'BR', state: '', city: '', neighborhood: '' };
    document.getElementById('search-input').value = '';
    document.querySelectorAll('.type-btn').forEach(b => b.classList.toggle('active', b.dataset.type === ''));
    document.querySelectorAll('.country-btn').forEach(b => b.classList.toggle('active', b.dataset.country === 'BR'));
    updateFilterBarForCountry('BR');
    renderResults();
  });
}

// ---- Nearby Geolocation ----
const BR_STATE_UF = {
  'acre':'AC','alagoas':'AL','amapa':'AP','amazonas':'AM','bahia':'BA','ceara':'CE',
  'distrito federal':'DF','espirito santo':'ES','goias':'GO','maranhao':'MA',
  'mato grosso':'MT','mato grosso do sul':'MS','minas gerais':'MG','para':'PA',
  'paraiba':'PB','parana':'PR','pernambuco':'PE','piaui':'PI','rio de janeiro':'RJ',
  'rio grande do norte':'RN','rio grande do sul':'RS','rondonia':'RO','roraima':'RR',
  'santa catarina':'SC','sao paulo':'SP','sergipe':'SE','tocantins':'TO'
};

function setupNearbyButton() {
  const btn = document.getElementById('btn-nearby');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Seu navegador não suporta geolocalização.', 'error');
      return;
    }
    btn.disabled = true;
    btn.textContent = '⏳ Localizando...';
    const done = () => { btn.disabled = false; btn.textContent = '📍 Perto de mim'; };

    navigator.geolocation.getCurrentPosition(async pos => {
      try {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1&accept-language=pt-BR`
        );
        if (!res.ok) throw new Error('geocode');
        const data = await res.json();
        const addr = data.address || {};
        const city = addr.city || addr.town || addr.village || addr.municipality || addr.county || '';
        const countryCode = (addr.country_code || 'br').toUpperCase();
        const supported = ['BR', 'US', 'PT', 'JP'].includes(countryCode) ? countryCode : 'BR';
        let state = '';
        const iso = addr['ISO3166-2-lvl4'] || '';
        if (iso.includes('-')) state = iso.split('-').pop();
        if (supported === 'BR') state = BR_STATE_UF[normalizeStr(addr.state || '')] || state;

        const approved = getBoycotts('approved');
        const inCountry = approved.filter(b => (b.country || 'BR') === supported);
        const inCity = city ? inCountry.filter(b => fuzzyMatch(b.city, city)) : [];
        const inState = state ? inCountry.filter(b => normalizeStr(b.state) === normalizeStr(state)) : [];

        searchState = { name: '', type: '', country: supported, state: '', city: '', neighborhood: '' };
        document.getElementById('search-input').value = '';
        document.querySelectorAll('.country-btn').forEach(b => b.classList.toggle('active', b.dataset.country === supported));
        updateFilterBarForCountry(supported);

        if (inCity.length) {
          searchState.city = city;
          showToast(`📍 ${inCity.length} boicotado(s) em ${city}`, 'success');
        } else if (inState.length) {
          searchState.state = state;
          showToast(`📍 Nada em ${city || 'sua cidade'} ainda — mostrando ${state}`, 'info');
        } else if (city) {
          searchState.city = city;
          showToast(`📍 Nada boicotado em ${city} ainda`, 'info');
        } else {
          showToast('📍 Localização obtida!', 'success');
        }

        if (supported !== 'BR') {
          document.getElementById('filter-city-text').value = searchState.city;
        } else if (searchState.state) {
          const stateEl = document.getElementById('filter-state');
          if (stateEl) { stateEl.value = searchState.state; stateEl.dispatchEvent(new Event('change')); }
        }
        renderResults();
        document.getElementById('results-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) {
        showToast('Não foi possível identificar sua cidade. Tente de novo.', 'error');
      } finally {
        done();
      }
    }, err => {
      done();
      showToast(
        err && err.code === 1
          ? 'Permissão de localização negada. Libere a localização do site no navegador e tente de novo.'
          : 'Não consegui obter sua localização. Tente de novo.',
        'error'
      );
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });
}

// ---- Render Results (Grid Squares, max 10 on home) ----
function renderResults() {
  const allApproved = getBoycotts('approved');
  const hasFilter = searchState.name || searchState.type || searchState.state || searchState.city || searchState.neighborhood;

  const statsBar = document.querySelector('.stats-bar');
if (statsBar) statsBar.style.display = hasFilter ? 'none' : '';
  
  let filtered = allApproved.filter(b => {
    const bCountry = b.country || 'BR';
    if (hasFilter && searchState.country && bCountry !== searchState.country) return false; // Ultimos 10 mostra todos os paises
    if (searchState.type === 'fisico' && (b.category === 'estabelecimento-virtual' || b.category === 'comercio-virtual')) return false;
    if (searchState.type === 'virtual' && b.category !== 'estabelecimento-virtual' && b.category !== 'comercio-virtual') return false;
    if (searchState.name && !fuzzyMatch(b.name, searchState.name)) return false;
    if (searchState.state && normalizeStr(b.state) !== normalizeStr(searchState.state)) return false;
    if (searchState.city && !fuzzyMatch(b.city, searchState.city)) return false;
    if (searchState.neighborhood && !fuzzyMatch(b.neighborhood, searchState.neighborhood)) return false;
    return true;
  });

  // Mais novo sempre no topo: a ordem do banco (created_at desc) manda;
  // denuncia recem-feita neste aparelho entra na frente de todas.
  filtered.sort((a, b) => (a._ordem ?? 1e9) - (b._ordem ?? 1e9)
    || (b.dateAdded || '').localeCompare(a.dateAdded || ''));

  const titleEl = document.getElementById('results-title');
  if (!hasFilter) {
    filtered = filtered.slice(0, 10);
    titleEl.textContent = 'Últimos 10 Boicotados';
  } else {
    titleEl.textContent = 'Resultados da Busca';
  }

 document.getElementById('results-count').textContent = `${filtered.length} encontrado${filtered.length !== 1 ? 's' : ''}`;
titleEl.parentElement.style.display = (hasFilter && !filtered.length) ? 'none' : '';

  const container = document.getElementById('boycott-results');
  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-icon">🔍</div>
      <h3>Nenhum estabelecimento boicotado encontrado</h3>
      
    </div>`;
  } else {
    container.innerHTML = filtered.map(b => renderBoycottSquare(b)).join('');
  }

  renderAdvertisers();
}

function renderBoycottSquare(b) {
  const countryCode = b.country || 'BR';
  const loc = [countryCode, b.state, b.city, b.neighborhood].filter(Boolean).join(' - ');

  return `
  <div class="boycott-row-item" onclick="openBoycottDetail('${b.id}')" role="button" tabindex="0">
    <span class="boycott-row-name">${escapeHtml(b.name)}</span>
    <span class="boycott-row-loc">${escapeHtml(loc)}</span>
  </div>`;
}

// ---- Detail Modal (Full Info, Thermometer, 50-char Depoimentos + 24h Cooldown) ----
function openBoycottDetail(id, preserveScroll = false) {
  const b = getAllBoycotts().find(x => x.id === id);
  if (!b) return;

  const cat = CATEGORIES.find(c => c.id === b.category);
  const voteDiff = Math.max(-100, Math.min(100, b.votes.valid - b.votes.remove));
  const validPct = 50 + voteDiff / 2;
  const removePct = 100 - validPct;
  const userVote = getUserVote(b.id);
  const savedName = getUserName();
  const cooldown = { allowed: true, remainingMs: 0 };

  let cooldownHtml = '';
  if (!cooldown.allowed) {
    const hrs = Math.ceil(cooldown.remainingMs / (1000 * 60 * 60));
    cooldownHtml = `<div class="cooldown-notice">⏳ Você já deixou um depoimento neste boicotado. Aguarde cerca de ${hrs}h para comentar novamente aqui.</div>`;
  } else {
    cooldownHtml = `
      <div class="comment-form" id="comment-form-${b.id}">
        <div class="comment-form-row">
 <input class="comment-input-name" id="cname-${b.id}" type="text" placeholder="Seu nome ou apelido *" maxlength="40" autocomplete="off">
          <div class="comment-vote-choice">
            <button type="button" class="choice-btn ${commentVoteChoice[b.id] === 'valid' ? 'selected-valid' : ''}" onclick="setCommentVote('${b.id}','valid',this)">👍 Válido</button>
            <button type="button" class="choice-btn ${commentVoteChoice[b.id] === 'remove' ? 'selected-remove' : ''}" onclick="setCommentVote('${b.id}','remove',this)">👎 Remover</button>
          </div>
        </div>
        <textarea class="comment-textarea" id="ctext-${b.id}" placeholder="Seu depoimento (máx. 50 caracteres)..." maxlength="50" oninput="updateCharCount('${b.id}')"></textarea>
        <div class="comment-form-footer">
          <span class="char-counter" id="ccount-${b.id}">0 / 50</span>
          <button type="button" class="btn-comment-submit" onclick="submitComment('${b.id}')">Enviar Depoimento</button>
        </div>
      </div>`;
  }

  const shareUrl = window.location.origin + window.location.pathname + '#boicotado-' + encodeURIComponent(b.id);
  const shareText = encodeURIComponent(`Conheça este boicote no Eu Boicoto: ${b.name} (${b.city} - ${b.state})`);
  const shareUrlEnc = encodeURIComponent(shareUrl);

  document.getElementById('detail-body').innerHTML = `
    <div style="margin-bottom:16px">
      <div class="boycott-name" style="font-size:20px;margin-bottom:6px"><span class="red-star">★</span>${escapeHtml(b.name)}</div>
      <div class="boycott-meta">
        <span>${cat ? cat.icon + ' ' + cat.label : b.category}</span>
        <span>📍 ${b.address ? escapeHtml(b.address) + ' · ' : ''}${escapeHtml(b.neighborhood)} · ${escapeHtml(b.city)} · ${escapeHtml(b.state)}</span>
        <span>📅 ${b.dateAdded}</span>
      </div>
    </div>

    <p class="boycott-description">${escapeHtml(b.description)}</p>

    ${(b.proofLinks || []).length ? `
    <div class="proof-links">
      ${b.proofLinks.map(l => `<a class="proof-link" href="${escapeHtml(l)}" target="_blank" rel="noopener">🔗 ${escapeHtml(l.length > 50 ? l.slice(0, 50) + '...' : l)}</a>`).join('')}
    </div>` : ''}

    <!-- Compartilhar Link -->
    <div class="detail-share-bar">
      <button type="button" class="btn-share" onclick="copyBoycottLink('${b.id}')">🔗 Copiar Link</button>
    </div>

    <!-- Thermometer -->
    <div class="thermometer-section">
      <div class="thermometer-labels">
      <span class="label-valid">${validPct.toFixed(1).replace('.0','')}% Boicote Válido</span>
      <span class="label-remove">${removePct.toFixed(1).replace('.0','')}% Remover</span>
      </div>
      <div class="thermometer-bar">
        <div class="thermometer-fill-valid" style="width:${validPct}%"></div>
      </div>
      <div class="thermometer-votes">
        <button class="vote-btn ${userVote === 'valid' ? 'voted-valid' : ''}" onclick="handleDetailVote('${b.id}', 'valid')">👍 Boicote Válido (${b.votes.valid})</button>
        <button class="vote-btn ${userVote === 'remove' ? 'voted-remove' : ''}" onclick="handleDetailVote('${b.id}', 'remove')">👎 Remover Boicote (${b.votes.remove})</button>
      </div>
    </div>

    <!-- Depoimentos -->
    <div class="comments-section" style="padding:16px 0 0;border-top:1px solid var(--border);margin-top:16px">
      ${cooldownHtml}
      <div class="comments-title" style="margin-top:16px">💬 Depoimentos (${(b.comments || []).length})</div>
      <div class="comments-table-wrap">
        ${(b.comments || []).length === 0
          ? '<p style="font-size:13px;color:var(--text-muted);text-align:center;padding:12px">Nenhum depoimento ainda. Seja o primeiro!</p>'
          : `<table class="comments-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Depoimento</th>
                  <th>Joinhas</th>
                </tr>
              </thead>
              <tbody>
                ${(b.comments || []).map((c, idx) => `
                  <tr>
                    <td>
                      <strong>${escapeHtml(c.name)}</strong>
                    </td>
                    <td>${escapeHtml(c.text)}</td>
                    <td>
                      <div class="comment-actions">
                        <button type="button" class="btn-comment-vote" onclick="voteComment('${b.id}', ${idx}, 'like')">👍 ${c.likes || 0}</button>
                        <button type="button" class="btn-comment-vote" onclick="voteComment('${b.id}', ${idx}, 'dislike')">👎 ${c.dislikes || 0}</button>
                        <button type="button" class="btn-comment-vote" onclick="reportComment('${b.id}', ${idx})" title="Denunciar depoimento">🚩 ${c.reports || 0}</button>
                      </div>
                    </td>
                  </tr>`).join('')}
              </tbody>
            </table>`}
      </div>
    </div>`;

  document.getElementById('home-view').style.display = 'none';
  document.getElementById('detail-view').style.display = 'block';
  renderAdSidebar(b.category, b);
  if (!preserveScroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function closeBoycottDetail() {
  document.getElementById('detail-view').style.display = 'none';
  document.getElementById('home-view').style.display = 'block';
  renderAdSidebar();
}

async function handleDetailVote(id, voteType) {
  const updated = await performPublicAction({
    actionType: 'vote',
    boycottId: id,
    voteType
  });
  if (updated) openBoycottDetail(id, true);
}

async function voteComment(boycottId, idx, type) {
  const b = getAllBoycotts().find(x => x.id === boycottId);
  const comment = b?.comments?.[idx];
  if (!comment) return;

  const updated = await performPublicAction({
    actionType: type === 'like' ? 'comment_like' : 'comment_dislike',
    boycottId,
    commentId: comment.id || idx
  });
  if (updated) openBoycottDetail(boycottId, true);
}

async function reportComment(boycottId, idx) {
  const b = getAllBoycotts().find(x => x.id === boycottId);
  const comment = b?.comments?.[idx];
  if (!comment) return;

  const updated = await performPublicAction({
    actionType: 'comment_report',
    boycottId,
    commentId: comment.id || idx
  });
  if (updated) {
    showToast('🚩 Depoimento denunciado.', 'info');
    openBoycottDetail(boycottId, true);
  }
}

function setCommentVote(id, vote, btn) {
  commentVoteChoice[id] = vote;
  const parent = btn.closest('.comment-vote-choice');
  parent.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected-valid', 'selected-remove'));
  btn.classList.add(vote === 'valid' ? 'selected-valid' : 'selected-remove');
}

function updateCharCount(id) {
  const ta = document.getElementById('ctext-' + id);
  const counter = document.getElementById('ccount-' + id);
  if (!ta || !counter) return;
  const len = ta.value.length;
  counter.textContent = `${len} / 50`;
  counter.className = 'char-counter' + (len >= 48 ? ' danger' : len >= 40 ? ' warn' : '');
}

async function submitComment(id) {
  const name = document.getElementById('cname-' + id).value.trim();
  const text = document.getElementById('ctext-' + id).value.trim();

  if (!name) { showToast('Digite seu nome para comentar.', 'error'); return; }
  if (!text) { showToast('Escreva seu depoimento.', 'error'); return; }
  if (text.length > 50) { showToast('Máximo de 50 caracteres.', 'error'); return; }

  const filteredName = filterBadWords(name);
  const filteredText = filterBadWords(text);
  saveUserName(filteredName);

  const updated = await performPublicAction({
    actionType: 'comment',
    boycottId: id,
    voteType: commentVoteChoice[id] || 'valid',
    commentName: filteredName,
    commentText: filteredText
  });

  if (updated) {
    showToast('✅ Depoimento publicado para todos!', 'success');
    openBoycottDetail(id, true);
  }
}

function setupAdSidebar() {
  const curtain = document.getElementById('vitrine');
  const toggleBtn = document.getElementById('vitrine-toggle');
  if (!curtain || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    curtain.classList.toggle('open');
  });

  renderAdSidebar();
    curtain.classList.remove('open');
}

function adPlanScope(ad) {
  const plan = String(ad.planValue || '');
  if (plan.startsWith('bairro')) return 'bairro';
  if (plan.startsWith('cidade')) return 'cidade';
  if (plan.startsWith('estado')) return 'estado';
  if (plan.startsWith('pais')) return 'pais';
  return (!ad.state && !ad.city) ? 'pais' : 'cidade';
}

function renderAdSidebar(preferredCategory = '', contextBoycott = null) {
  const curtain = document.getElementById('vitrine');
  const content = document.getElementById('vitrine-lateral-content');
  if (!curtain || !content) return;

  const allActive = getAdvertisers('approved').filter(isAdActive);
  const hasSearch = !!(searchState.name || searchState.type || searchState.state ||
    searchState.city || searchState.neighborhood || searchState.country !== 'BR');
  const ctx = contextBoycott ? {
    country: contextBoycott.country || 'BR',
    state: contextBoycott.state || '',
    city: contextBoycott.city || '',
    neighborhood: contextBoycott.neighborhood || ''
  } : (hasSearch ? { ...searchState } : null);

  let activeAds;
  if (!ctx) {
    // Primeira página: só anúncios aprovados marcados como destaque no admin.
    activeAds = allActive.filter(a => a.featured)
      .map(ad => ({ ad, score: 0 }));
  } else {
    // Busca/detalhe: anúncio acompanha a localidade, do mais específico ao país.
    activeAds = allActive.map(ad => {
      if ((ad.country || 'BR') !== (ctx.country || 'BR')) return null;
      const scope = adPlanScope(ad);
      const sameNeighborhood = ctx.neighborhood && ad.neighborhood &&
        fuzzyMatch(ad.neighborhood, ctx.neighborhood) && fuzzyMatch(ad.city, ctx.city);
      const sameCity = ctx.city && ad.city && fuzzyMatch(ad.city, ctx.city);
      const sameState = ctx.state && ad.state &&
        normalizeStr(ad.state) === normalizeStr(ctx.state);
      let score = -1;
      if (scope === 'bairro' && sameNeighborhood) score = 4;
      else if (scope === 'cidade' && sameCity) score = 3;
      else if (scope === 'estado' && sameState) score = 2;
      else if (scope === 'cidade' && sameState && !ctx.city) score = 2;
      else if (scope === 'pais') score = 1;
      return score >= 0 ? { ad, score } : null;
    }).filter(Boolean);
  }

  if (!activeAds.length) {
    content.innerHTML = `<p style="font-size:13px;color:var(--text-muted);text-align:center">Nenhum anúncio ativo nesta região.</p>`;
    window._vitrineAds = [];
    return;
  }

  // Prioridade: localidade mais específica > destaque > categoria parecida > revezamento.
  activeAds = activeAds
    .map(x => ({ ...x, rand: Math.random() }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if ((b.ad.featured ? 1 : 0) !== (a.ad.featured ? 1 : 0)) return (b.ad.featured ? 1 : 0) - (a.ad.featured ? 1 : 0);
      const catA = preferredCategory && a.ad.category === preferredCategory ? 1 : 0;
      const catB = preferredCategory && b.ad.category === preferredCategory ? 1 : 0;
      if (catB !== catA) return catB - catA;
      return a.rand - b.rand;
    })
    .map(x => x.ad)
    .slice(0, 4);

  window._vitrineAds = activeAds;
  content.innerHTML = '<div class="vitrine-grid">' + activeAds.map(ad => `
      <button type="button" class="vitrine-square" onclick="openAdDetail('${escapeHtml(ad.id)}')" aria-label="Ver anúncio de ${escapeHtml(ad.businessName || '')}">
        ${ad.image ? `<img src="${escapeHtml(ad.image)}" alt="">` : `<span class="vitrine-square-fallback">${escapeHtml((ad.businessName || '?').trim().charAt(0).toUpperCase())}</span>`}
      </button>`).join('') + '</div>';
}


function safeHttpUrl(url) {
  try {
    const u = new URL(/^https?:\/\//i.test(url || '') ? url : 'https://' + url);
    return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : '';
  } catch (e) { return ''; }
}

function openAdDetail(id) {
  const ad = (window._vitrineAds || []).find(a => String(a.id) === String(id));
  if (!ad) return;
  let whatsapp = safeHttpUrl(ad.whatsapp || '');
  let website = safeHttpUrl(ad.website || '');
  if (!whatsapp && website && /(^|\.)wa\.me$/i.test(new URL(website).hostname)) {
    whatsapp = website; website = '';
  }
  const loc = [ad.neighborhood, ad.city, ad.state].filter(Boolean).join(' · ');
  document.getElementById('ad-detail-body').innerHTML = `
    ${ad.image ? `<img class="ad-detail-img" src="${escapeHtml(ad.image)}" alt="${escapeHtml(ad.businessName || '')}">` : ''}
    <h2 class="ad-detail-title">${escapeHtml(ad.businessName || '')}</h2>
    ${loc ? `<p class="ad-detail-loc">📍 ${escapeHtml(loc)}</p>` : ''}
    ${ad.description ? `<p class="ad-detail-desc">${escapeHtml(ad.description)}</p>` : ''}
    <div class="ad-detail-actions">
      ${whatsapp ? `<a class="ad-detail-btn whatsapp" href="${escapeHtml(whatsapp)}" target="_blank" rel="noopener">💬 WhatsApp</a>` : ''}
      ${website ? `<a class="ad-detail-btn site" href="${escapeHtml(website)}" target="_blank" rel="noopener">🌐 Website</a>` : ''}
    </div>`;
  openModal('modal-ad-detail');
}

// ---- Advertisers (apenas na cortina lateral) ----
function renderAdvertisers() {
  renderAdSidebar();
}

// ---- Modals & Forms ----
function openModal(id) {
  if (id === 'modal-denuncia') voltarEscolhaDenuncia();
  document.getElementById(id).classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
  document.body.style.overflow = '';
}


// ---- Denúncia em 3 fichinhas: loja física, loja virtual e influencer ----
const DENUNCIA_TIPOS = {
  'estabelecimento-real': {
    titulo: 'Denunciar <span>Loja Física</span>',
    nomeLabel: 'Nome da Loja',
    nomePlaceholder: 'Ex: Supermercado XYZ',
    fisica: true
  },
  'estabelecimento-virtual': {
    titulo: 'Denunciar <span>Loja Virtual</span>',
    nomeLabel: 'Nome da Loja Virtual',
    nomePlaceholder: 'Ex: Loja XYZ Online',
    linkLabel: 'Link da loja',
    linkPlaceholder: 'Ex: https://loja.com.br',
    linkHint: 'Cole o endereço do site ou do perfil da loja.',
    fisica: false
  },
  'influencer': {
    titulo: 'Denunciar <span>Influencer</span>',
    nomeLabel: 'Nome ou @ do Influencer',
    nomePlaceholder: 'Ex: @nome.do.influencer',
    linkLabel: 'Link ou @ do perfil',
    linkPlaceholder: 'Ex: instagram.com/nome ou @nome',
    linkHint: 'Cole o link do perfil ou escreva o @ e a rede social.',
    fisica: false
  }
};

function openDenuncia() {
  openModal('modal-denuncia');
}

function voltarEscolhaDenuncia() {
  var escolha = document.getElementById('denuncia-escolha');
  var form = document.getElementById('form-denuncia');
  var titulo = document.getElementById('modal-denuncia-title');
  if (escolha) escolha.style.display = '';
  if (form) form.style.display = 'none';
  if (titulo) titulo.innerHTML = '➕ Fazer <span>Denúncia</span>';
}

function escolherTipoDenuncia(categoria) {
  var tipo = DENUNCIA_TIPOS[categoria];
  if (!tipo) return;
  var catEl = document.getElementById('d-category');
  if (catEl) catEl.value = categoria;

  document.getElementById('modal-denuncia-title').innerHTML = '➕ ' + tipo.titulo;
  document.getElementById('denuncia-escolha').style.display = 'none';
  document.getElementById('form-denuncia').style.display = '';

  var nomeLabel = document.getElementById('d-name-label');
  var nomeInput = document.getElementById('d-name');
  if (nomeLabel) nomeLabel.innerHTML = tipo.nomeLabel + ' <span class="form-required">*</span>';
  if (nomeInput) nomeInput.placeholder = tipo.nomePlaceholder;

  document.querySelectorAll('.denuncia-fisica').forEach(function (el) {
    // A linha internacional continua escondida: os estados/cidades dos
    // outros países já vêm nas listas, como no formulário anterior.
    if (el.id === 'd-intl-location') { el.style.display = 'none'; return; }
    el.style.display = tipo.fisica ? '' : 'none';
  });

  var linkGroup = document.getElementById('d-link-group');
  if (linkGroup) linkGroup.style.display = tipo.fisica ? 'none' : '';
  if (!tipo.fisica) {
    document.getElementById('d-link-label').innerHTML = tipo.linkLabel + ' <span class="form-required">*</span>';
    document.getElementById('d-link').placeholder = tipo.linkPlaceholder;
    document.getElementById('d-link-hint').textContent = tipo.linkHint;
  }

  var countryRow = document.getElementById('d-country-row');
  if (countryRow) countryRow.style.gridTemplateColumns = '1fr';
  if (nomeInput) nomeInput.focus();
}

function setupModals() {
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });

  // Populate categories (compartilhadas entre denunciados e anunciantes)
  const catOpts = '<option value="">Selecione a Categoria</option>' +
    CATEGORIES.map(c => '<option value="' + c.id + '">' + c.icon + ' ' + c.label + '</option>').join('');
  const dCat = document.getElementById('d-category');
  const aCat = document.getElementById('a-category');
  if (dCat) dCat.innerHTML = catOpts;
  if (aCat) aCat.innerHTML = catOpts;

  populateStatesForCountry('BR', 'd-state', 'd-city');
  populateStatesForCountry('BR', 'a-state', 'a-city');

  const dCountry = document.getElementById('d-country');
  if (dCountry) {
    dCountry.addEventListener('change', function (e) {
      var country = e.target.value;
      var brLoc = document.getElementById('d-br-location');
      var intlLoc = document.getElementById('d-intl-location');
      if (brLoc) brLoc.style.display = '';
      if (intlLoc) intlLoc.style.display = 'none';
      populateStatesForCountry(country, 'd-state', 'd-city');
      runDuplicateCheck();
    });
  }

  const aCountry = document.getElementById('a-country');
  if (aCountry) {
    aCountry.addEventListener('change', function (e) {
      var country = e.target.value;
      var brLoc = document.getElementById('a-br-location');
      var intlLoc = document.getElementById('a-intl-location');
      if (brLoc) brLoc.style.display = '';
      if (intlLoc) intlLoc.style.display = 'none';
      populateStatesForCountry(country, 'a-state', 'a-city');
    });
  }

  setupCascade('d-state', 'd-city', 'd-country');
  setupCascade('a-state', 'a-city', 'a-country');

  ['d-name', 'd-state', 'd-city', 'd-state-text', 'd-city-text'].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', runDuplicateCheck);
    el.addEventListener('change', runDuplicateCheck);
  });

  var btnDen = document.getElementById('btn-submit-denuncia');
  var btnAnu = document.getElementById('btn-submit-anuncio');
  if (btnDen) btnDen.addEventListener('click', submitDenuncia);
  if (btnAnu) btnAnu.addEventListener('click', submitAnuncio);
}

function populateStatesForCountry(country, stateId, cityId) {
  var sEl = document.getElementById(stateId);
  var cEl = document.getElementById(cityId);
  if (!sEl || !cEl) return;
  var states = [];
  if (typeof STATES_BY_COUNTRY !== 'undefined' && STATES_BY_COUNTRY[country]) {
    states = STATES_BY_COUNTRY[country];
  } else if (country === 'BR' && typeof STATES !== 'undefined') {
    states = STATES;
  }
  sEl.innerHTML = '<option value="">Selecione o Estado</option>' +
    states.map(function (s) {
      return '<option value="' + s.code + '">' + s.code + ' — ' + s.name + '</option>';
    }).join('');
  cEl.disabled = true;
  cEl.innerHTML = '<option value="">Selecione a Cidade</option>';
}

function getCitiesForCountryState(country, stateCode) {
  if (typeof CITIES_BY_COUNTRY !== 'undefined' && CITIES_BY_COUNTRY[country] && CITIES_BY_COUNTRY[country][stateCode]) {
    return CITIES_BY_COUNTRY[country][stateCode];
  }
  if (country === 'BR' && typeof CITIES !== 'undefined' && CITIES[stateCode]) {
    return CITIES[stateCode];
  }
  return null;
}

function setupCascade(stateId, cityId, countryId) {
  var sEl = document.getElementById(stateId);
  var cEl = document.getElementById(cityId);
  if (!sEl || !cEl) return;
  sEl.addEventListener('change', function () {
    var countryEl = countryId ? document.getElementById(countryId) : null;
    var country = (countryEl && countryEl.value) ? countryEl.value : 'BR';
    var cities = getCitiesForCountryState(country, sEl.value);
    if (sEl.value && cities && cities.length) {
      cEl.disabled = false;
      cEl.innerHTML = '<option value="">Selecione a Cidade</option>' +
        cities.map(function (c) {
          return '<option value="' + c + '">' + c + '</option>';
        }).join('');
    } else {
      cEl.disabled = true;
      cEl.innerHTML = '<option value="">Selecione a Cidade</option>';
      if (sEl.value) {
        cEl.disabled = false;
        var stateName = sEl.value;
        if (sEl.selectedIndex >= 0 && sEl.options[sEl.selectedIndex]) {
          var t = sEl.options[sEl.selectedIndex].text || '';
          var parts = t.split(' — ');
          if (parts.length > 1) stateName = parts[1];
        }
        cEl.innerHTML = '<option value="">Selecione a Cidade</option><option value="' + stateName + '">' + stateName + '</option>';
      }
    }
  });
}

function runDuplicateCheck() {
  var countryEl = document.getElementById('d-country');
  var nameEl = document.getElementById('d-name');
  if (!countryEl || !nameEl) return;
  var country = countryEl.value;
  var name = nameEl.value.trim();
  var stateTextEl = document.getElementById('d-state-text');
  var cityTextEl = document.getElementById('d-city-text');
  var stateSel = document.getElementById('d-state');
  var citySel = document.getElementById('d-city');
  var state = (stateSel && stateSel.value) || (stateTextEl && stateTextEl.value.trim()) || '';
  var city = (citySel && citySel.value) || (cityTextEl && cityTextEl.value.trim()) || '';

  const warnEl = document.getElementById('duplicate-warning');
  const dups = checkDuplicateBoycott({ name, country, state, city });

  if (!dups.length) {
    warnEl.style.display = 'none';
    warnEl.innerHTML = '';
    return;
  }

  warnEl.style.display = 'block';
  warnEl.innerHTML = `
    <strong>⚠️ Este estabelecimento já foi denunciado!</strong>
    <ul>
      ${dups.slice(0, 3).map(d => `
        <li>
          <strong>${escapeHtml(d.name)}</strong> (${escapeHtml(d.city)}/${escapeHtml(d.state)})
          ${d.status === 'approved' ? `<button type="button" class="btn-dup-view" onclick="closeModal('modal-denuncia');openBoycottDetail('${d.id}')">Ver página</button>` : '<em>(aguardando aprovação)</em>'}
        </li>`).join('')}
    </ul>
    <button type="button" class="btn-dup-view" style="margin-left:0;margin-top:4px" onclick="document.getElementById('duplicate-warning').style.display='none'">✓ Continuar mesmo assim (outro endereço/filial)</button>`;
}

function submitDenuncia() {
  const country = document.getElementById('d-country').value;
  const name = document.getElementById('d-name').value.trim();
  const category = document.getElementById('d-category').value;
  var dStateText = document.getElementById('d-state-text');
  var dCityText = document.getElementById('d-city-text');
  var state = document.getElementById('d-state').value || (dStateText && dStateText.value.trim()) || '';
  var city = document.getElementById('d-city').value || (dCityText && dCityText.value.trim()) || '';
  var neighborhood = document.getElementById('d-neighborhood').value.trim();
  const streetType = document.getElementById('d-street-type').value;
  const street = document.getElementById('d-street').value.trim();
  const number = document.getElementById('d-number').value.trim();
  const complement = document.getElementById('d-complement').value.trim();
  const description = document.getElementById('d-description').value.trim();
  const linkEl = document.getElementById('d-link');
  const link = linkEl ? linkEl.value.trim() : '';
  const ehFisica = category === 'estabelecimento-real';

  if (!category || !DENUNCIA_TIPOS[category]) {
    showToast('Escolha o tipo de denúncia: loja física, loja virtual ou influencer.', 'error');
    voltarEscolhaDenuncia();
    return;
  }
  if (!name) {
    showToast(category === 'influencer' ? 'Preencha o nome ou @ do influencer.' : 'Preencha pelo menos o nome da loja.', 'error');
    return;
  }
  if (!ehFisica && !link) {
    showToast(category === 'influencer' ? 'Coloque o link ou @ do perfil.' : 'Coloque o link da loja virtual.', 'error');
    return;
  }
  if (!description) {
    showToast('Conte o motivo do boicote.', 'error');
    return;
  }

  // Loja virtual/influencer não têm endereço de rua: o link/@ ocupa o
  // campo de endereço para aparecer na página do boicotado.
  const address = ehFisica
    ? `${streetType} ${street}, ${number}${complement ? ' - ' + complement : ''}`
    : link;
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const isAdvertiser = (typeof getAllAdvertisers === 'function' ? getAllAdvertisers() : []).find(a =>
    norm(a.name) === norm(name) && (!norm(a.address) || norm(a.address) === norm(address))
  );
  if (isAdvertiser) {
    showToast('❌ Este estabelecimento é um anunciante ativo na plataforma e não pode ser denunciado.', 'error');
    return;
  }

  const duplicate = (typeof getBoycotts === 'function' ? getBoycotts() : []).find(b =>
    norm(b.name) === norm(name) && norm(b.address) === norm(address) && norm(b.city) === norm(city)
  );
  if (duplicate) {
    showToast('⚠️ Este estabelecimento neste endereço já está cadastrado!', 'error');
    return;
  }

  const proofLinks = [...document.querySelectorAll('.proof-link-input')]
    .map(i => i.value.trim()).filter(Boolean);

  saveBoycott({
    id: generateId('b'),
    country,
    name: filterBadWords(name),
    category,
    state: ehFisica ? state : '',
    city: ehFisica ? city : '',
    neighborhood: ehFisica ? filterBadWords(neighborhood) : '',
    address: filterBadWords(address),
    description: filterBadWords(description),
    proofLinks,
    dateAdded: new Date().toISOString().split('T')[0],
    _ordem: -Date.now(),
    status: 'approved',
    votes: { valid: 0, remove: 0 },
    comments: []
  });

  document.getElementById('form-denuncia').reset();
  document.getElementById('duplicate-warning').style.display = 'none';
  voltarEscolhaDenuncia();
  closeModal('modal-denuncia');
  renderStats();
  renderResults();
  showToast('✅ Denúncia publicada e já disponível na lista!', 'success');
}

function copyBoycottLink(id, isInstagram) {
  const url = window.location.origin + window.location.pathname + '#boicotado-' + encodeURIComponent(id);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => {
      showToast(isInstagram ? '🔗 Link copiado! Cole no seu Story ou Bio do Instagram.' : '🔗 Link copiado para a área de transferência!', 'success');
    }).catch(() => {
      showToast('🔗 Link: ' + url, 'info');
    });
  } else {
    showToast('🔗 Link: ' + url, 'info');
  }
}

function compressAdImage(file) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 600;
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round(h * maxDim / w); w = maxDim; }
          else { w = Math.round(w * maxDim / h); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(null);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

async function submitAnuncio() {
  const country = document.getElementById('a-country').value;
  const ownerName = document.getElementById('a-owner').value.trim();
  const businessName = document.getElementById('a-business').value.trim();
  const type = document.getElementById('a-type').value;
  const category = document.getElementById('a-category').value;
  var aStateText = document.getElementById('a-state-text');
  var aCityText = document.getElementById('a-city-text');
  var state = document.getElementById('a-state').value || (aStateText && aStateText.value.trim()) || '';
  var city = document.getElementById('a-city').value || (aCityText && aCityText.value.trim()) || '';
  var neighborhood = document.getElementById('a-neighborhood').value.trim();
  const address = document.getElementById('a-address').value.trim();
  const phone = document.getElementById('a-phone').value.trim();
  const website = document.getElementById('a-website').value.trim();
  const description = document.getElementById('a-description').value.trim();
  const email = document.getElementById('a-email').value.trim();
  const planEl = document.getElementById('a-plan');
  const planValue = planEl ? planEl.value : 'pais-30';
  // plan value é tipo "pais-30" / "bairro-7" — extrair só os dias
  const planDays = (typeof parsePlanDays === 'function')
    ? parsePlanDays(planValue)
    : (parseInt(String(planValue).replace(/\D/g, ''), 10) || 30);
  const planLabel = planEl ? planEl.options[planEl.selectedIndex].text : '1 mês — R$ 300,00';
  const imageInput = document.getElementById('a-image');

  const ddi = (document.getElementById('a-ddi')?.value || '+55').replace(/\D/g, '');
  const digits = phone.replace(/\D/g, '');
  const whatsapp = digits
    ? 'https://wa.me/' + (digits.startsWith(ddi) ? digits : ddi + digits) + '?text=' + encodeURIComponent('Vi seu anuncio no site EuBoicoto.com e gostaria de maiores informacoes')
    : '';
  const websiteLink = website ? (/^https?:\/\//i.test(website) ? website : 'https://' + website) : '';
  if (!whatsapp && !websiteLink) {
    showToast('⚠️ Preencha o WhatsApp de contato, o website, ou os dois.', 'error'); return;
  }
  if (!businessName) {
    showToast('Preencha pelo menos o nome do estabelecimento.', 'error');
    return;
  }

  const planScope = planValue.split('-')[0];
  if ((planScope === 'estado' || planScope === 'cidade' || planScope === 'bairro') && !state) {
    showToast('⚠️ Para este plano, selecione o estado/região.', 'error'); return;
  }
  if ((planScope === 'cidade' || planScope === 'bairro') && !city) {
    showToast('⚠️ Para este plano, selecione a cidade.', 'error'); return;
  }
  if (planScope === 'bairro' && !neighborhood) {
    showToast('⚠️ Para o Plano Bairro, preencha o bairro.', 'error'); return;
  }

  let image = null;
  if (imageInput && imageInput.files && imageInput.files[0]) {
    try {
      image = await compressAdImage(imageInput.files[0]);
    } catch (e) {
      showToast('Não foi possível processar a imagem. Tente outra (JPG/PNG menor).', 'error');
      return;
    }
  }

  try {
    const payload = {
      id: generateId('a'),
      country,
      ownerName,
      businessName,
      name: businessName,
      type,
      category,
      state,
      city,
      neighborhood,
      address,
      phone,
      whatsapp,
      website: websiteLink,
      description,
      email,
      planValue,
      planDays,
      planLabel,
      image,
      status: 'pending',
      featured: false,
      dateAdded: new Date().toISOString().split('T')[0]
    };
    saveAdvertiser(payload);
    document.getElementById('form-anuncio').reset();
    closeModal('modal-anuncio');
    if (payload._imageDropped) {
      showToast('📢 Interesse enviado! (imagem omitida por limite de armazenamento)', 'info');
    } else {
      showToast('📢 Interesse enviado! Entraremos em contato pelo email informado.', 'success');
    }
  } catch (err) {
    showToast('Erro ao salvar anúncio. Tente sem imagem ou com imagem menor.', 'error');
  }
}

// ---- Toast & Helpers ----
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  setTimeout(() => { t.className = 'toast'; }, 3500);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}


// ---- Admin: aprovar anúncios ----
function openAdminPanel() {
  var overlay = document.getElementById('modal-admin');
  if (!overlay) return;
  overlay.classList.add('show');
  document.body.style.overflow = 'hidden';
  document.getElementById('admin-login-view').style.display = '';
  document.getElementById('admin-panel-view').style.display = 'none';
  document.getElementById('admin-pass').value = '';
  document.getElementById('admin-list').innerHTML = '';
}

async function adminLogin() {
  var email = (document.getElementById('admin-email').value || '').trim();
  var pass = (document.getElementById('admin-pass').value || '').trim();
  if (!email || !pass) { showToast('Digite e-mail e senha de admin.', 'error'); return; }
  var ok = await adminSignIn(email, pass);
  if (!ok) { showToast('E-mail ou senha incorretos.', 'error'); return; }
  await sbLoad();
  document.getElementById('admin-login-view').style.display = 'none';
  document.getElementById('admin-panel-view').style.display = '';
  renderAdminAds();
}

function renderAdminAds() {
  var list = document.getElementById('admin-list');
  if (!list) return;
  var all = getAdvertisers('all');
  var pending = all.filter(function (a) { return a.status === 'pending'; });
  var approved = all.filter(function (a) { return a.status === 'approved'; });
  var html = '';

  html += '<h3 style="margin:0 0 10px;font-size:15px">⏳ Pendentes (' + pending.length + ')</h3>';
  if (!pending.length) {
    html += '<p style="color:var(--text-muted);font-size:13px;margin-bottom:18px">Nenhum anúncio aguardando aprovação.</p>';
  } else {
    pending.forEach(function (ad) {
      html += adminAdCard(ad, true);
    });
  }

  html += '<h3 style="margin:18px 0 10px;font-size:15px">✅ Aprovados ativos (' + approved.filter(isAdActive).length + ')</h3>';
  approved.forEach(function (ad) {
    html += adminAdCard(ad, false);
  });
  var reported = [];
  getAllBoycotts().forEach(function (b) {
    (b.comments || []).forEach(function (c, idx) {
      if ((c.reports || 0) > 0) reported.push({ boycott: b, comment: c, idx: idx });
    });
  });
  reported.sort(function (a, b) { return (b.comment.reports || 0) - (a.comment.reports || 0); });

  html += '<h3 style="margin:18px 0 10px;font-size:15px">🚩 Depoimentos denunciados (' + reported.length + ')</h3>';
  if (!reported.length) {
    html += '<p style="color:var(--text-muted);font-size:13px;margin-bottom:18px">Nenhum depoimento denunciado.</p>';
  } else {
    reported.forEach(function (r) {
      html += '<div style="border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:8px">'
        + '<div style="font-size:12px;color:var(--text-muted)">' + escapeHtml(r.boycott.name) + ' · 🚩 ' + (r.comment.reports || 0) + '/10 denúncias</div>'
        + '<div style="font-size:13px;margin:4px 0"><strong>' + escapeHtml(r.comment.name) + ':</strong> ' + escapeHtml(r.comment.text) + '</div>'
        + '<button onclick="adminDeleteComment(\'' + r.boycott.id + '\', \'' + (r.comment.id || r.idx) + '\')" style="background:#e53e3e;color:#fff;border:none;border-radius:6px;padding:6px 12px;cursor:pointer;font-size:12px">🗑️ Deletar depoimento</button>'
        + '</div>';
    });
  }

  list.innerHTML = html;
}
function adminDeleteComment(boycottId, commentId) {
  if (!confirm('Deletar este depoimento?')) return;
  var data = getAllBoycotts();
  var b = data.find(function (x) { return x.id === boycottId; });
  if (!b) return;
  b.comments = (b.comments || []).filter(function (c, idx) {
    return String(c.id || idx) !== String(commentId);
  });
  localStorage.setItem(KEYS.boycotts, JSON.stringify(data));
  if (typeof sbSave === 'function') sbSave('boycotts', b);
  renderAdminAds();
  showToast('🗑️ Depoimento deletado.', 'success');
}

function adminAdCard(ad, isPending) {
  var loc = [ad.city, ad.state, ad.country || 'BR'].filter(Boolean).join(' / ');
  var exp = ad.expiresAt ? new Date(ad.expiresAt).toLocaleDateString('pt-BR') : '—';
  var img = ad.image
    ? ('<img src="' + escapeHtml(ad.image) + '" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:8px">')
    : '<div style="width:72px;height:72px;background:rgba(255,255,255,0.06);border-radius:8px;display:flex;align-items:center;justify-content:center">📷</div>';
  var actions = '';
  if (isPending) {
    actions =
      '<button type="button" class="btn-submit-gold" style="padding:8px 12px;font-size:12px" onclick="adminApprove(\'' + ad.id + '\', false)">Aprovar</button> ' +
      '<button type="button" class="btn-submit-gold" style="padding:8px 12px;font-size:12px;background:var(--gold)" onclick="adminApprove(\'' + ad.id + '\', true)">Aprovar + Destaque</button> ' +
      '<button type="button" class="btn-cancel" style="padding:8px 12px;font-size:12px" onclick="adminReject(\'' + ad.id + '\')">Rejeitar</button>';
  } else {
    actions =
      '<span style="font-size:12px;color:var(--text-muted)">Expira: ' + exp + (ad.featured ? ' · ⭐ Destaque' : '') + '</span> ' +
      '<button type="button" class="btn-cancel" style="padding:8px 12px;font-size:12px" onclick="adminReject(\'' + ad.id + '\')">Desativar</button>';
  }
  return (
    '<div style="display:flex;gap:12px;padding:12px;margin-bottom:10px;border:1px solid var(--border);border-radius:12px;background:var(--bg-card)">' +
      img +
      '<div style="flex:1;min-width:0">' +
        '<div style="font-weight:700">' + escapeHtml(ad.businessName || ad.name || '') + '</div>' +
        '<div style="font-size:12px;color:var(--text-muted)">' + escapeHtml(loc) + '</div>' +
        '<div style="font-size:12px;color:var(--text-secondary);margin:4px 0">' + escapeHtml((ad.description || '').slice(0, 120)) + '</div>' +
        '<div style="font-size:11px;color:var(--text-muted)">' + escapeHtml(ad.planLabel || '') + ' · ' + escapeHtml(ad.email || '') + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">' + actions + '</div>' +
      '</div>' +
    '</div>'
  );
}

function adminApprove(id, featured) {
  var ad = approveAdvertiser(id, { featured: !!featured });
  if (!ad) { showToast('Anúncio não encontrado.', 'error'); return; }
  showToast('✅ Anúncio aprovado' + (featured ? ' (destaque)' : '') + '!', 'success');
  renderAdminAds();
  if (typeof renderAdSidebar === 'function') renderAdSidebar();
}

function adminReject(id) {
  rejectAdvertiser(id);
  showToast('Anúncio desativado/rejeitado.', 'info');
  renderAdminAds();
  if (typeof renderAdSidebar === 'function') renderAdSidebar();
}
// ===== BUSCA LIMPA =====
function ajustarTelaBusca() {
  const visivel = el => el.getClientRects().length > 0;
  const telaBusca = [...document.querySelectorAll('button, a, h1, h2, h3')]
    .some(el => visivel(el) && (el.textContent.includes('Voltar para Home') || el.textContent.trim() === 'Resultados da Busca'));
  const esconder = telaBusca ? 'none' : '';

  // Titulo "Denuncie e Boicote" e texto embaixo
  document.querySelectorAll('h1, h2').forEach(h => {
    if (h.textContent.includes('Denuncie e')) {
      const bloco = h.closest('section') || h.parentElement;
      if (bloco) bloco.style.display = esconder;
    }
  });

  // Numeros de boicotados e estados
  document.querySelectorAll('*').forEach(el => {
    if (el.children.length === 0 && el.textContent.trim() === 'BOICOTADOS') {
      const bloco = el.parentElement.parentElement;
      if (bloco) bloco.style.display = esconder;
    }
  });

  // Banner
  document.querySelectorAll('img').forEach(img => {
    if ((img.alt || '').toLowerCase().includes('boicote') || (img.src || '').toLowerCase().includes('banner')) {
      const bloco = img.closest('section') || img.parentElement;
      if (bloco) bloco.style.display = esconder;
    }
  });

  // Buscador
  document.querySelectorAll('input').forEach(inp => {
    if ((inp.placeholder || '').toLowerCase().includes('buscar')) {
      const bloco = inp.closest('form') || inp.parentElement.parentElement;
      if (bloco) bloco.style.display = esconder;
    }
  });
}
new MutationObserver(() => ajustarTelaBusca())
  .observe(document.body, { childList: true, subtree: true });
document.addEventListener('click', () => setTimeout(ajustarTelaBusca, 300));
ajustarTelaBusca();
