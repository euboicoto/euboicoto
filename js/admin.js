// ============================================================
// BOICOTE — Admin Panel Logic
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  initData();
  checkLogin();
});

function checkLogin() {
  const loggedIn = sessionStorage.getItem('boicote_admin_logged');
  if (loggedIn === 'true') {
    showDashboard();
  } else {
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('dashboard').style.display = 'none';
  }
}

document.getElementById('btn-login')?.addEventListener('click', async () => {
  const pass = document.getElementById('admin-pass').value;
  if (await checkAdminPass(pass)) {
    sessionStorage.setItem('boicote_admin_logged', 'true');
    showDashboard();
  } else {
    document.getElementById('login-error').style.display = 'block';
    document.getElementById('admin-pass').style.borderColor = 'var(--red)';
    setTimeout(() => { document.getElementById('admin-pass').style.borderColor = ''; }, 2000);
  }
});

document.getElementById('admin-pass')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('btn-login').click();
});

document.getElementById('btn-logout')?.addEventListener('click', () => {
  sessionStorage.removeItem('boicote_admin_logged');
  checkLogin();
});

function showDashboard() {
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('dashboard').style.display = 'block';
  renderDashboard();
  setupTabs();
}

function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });
}

function renderDashboard() {
  const allBoycotts   = getAllBoycotts();
  const allAds        = getAllAdvertisers();
  const pending       = allBoycotts.filter(b => b.status === 'pending');
  const approved      = allBoycotts.filter(b => b.status === 'approved');
  const pendingAds    = allAds.filter(a => a.status === 'pending');
  const approvedAds   = allAds.filter(a => a.status === 'approved');
  renderReportedComments();

  // Stats
  document.getElementById('admin-stat-pending').textContent   = pending.length;
  document.getElementById('admin-stat-approved').textContent  = approved.length;
  document.getElementById('admin-stat-ads').textContent       = pendingAds.length;
  document.getElementById('admin-stat-total').textContent     = allBoycotts.length;

  // Alerts
  const alerts = approved.filter(b => {
    const total = b.votes.valid + b.votes.remove;
    return total > 5 && (b.votes.remove / total) > 0.7;
  });
  const now = Date.now();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  const expiringAds = approvedAds.filter(a => a.expiresAt && (new Date(a.expiresAt).getTime() - now) <= sevenDays);
  renderAlerts(alerts, expiringAds);

  // Tabs content
  renderPendingBoycotts(pending);
  renderApprovedBoycotts(approved);
  renderPendingAds(pendingAds);
  renderApprovedAds(approvedAds);
}

function renderAlerts(alerts, expiringAds = []) {
  const container = document.getElementById('admin-alerts');
  if (!alerts.length && !expiringAds.length) { container.style.display = 'none'; return; }
  container.style.display = 'block';
  let html = '';
  if (alerts.length) {
    html += `
      <div class="admin-alert-box" style="margin-bottom:10px">
        <strong>⚠️ Boicotes com alta taxa "Remover" (>70%):</strong>
        <ul>${alerts.map(b => `<li>${escapeHtml(b.name)} — ${escapeHtml(b.city)}/${escapeHtml(b.state)}
          <button class="btn-action btn-reject-sm" onclick="rejectBoycott('${b.id}')">Remover</button>
        </li>`).join('')}</ul>
      </div>`;
  }
  if (expiringAds.length) {
    html += `
      <div class="admin-alert-box" style="border-color:rgba(245,158,11,0.4);color:var(--gold);background:rgba(245,158,11,0.08)">
        <strong>⏰ Anúncios vencidos ou vencendo nos próximos 7 dias:</strong>
        <ul>${expiringAds.map(a => {
          const exp = new Date(a.expiresAt);
          const expired = exp.getTime() <= Date.now();
          return `<li>${escapeHtml(a.businessName)} (${escapeHtml(a.email)}) — ${expired ? '<strong>EXPIRADO</strong>' : 'Vence em ' + exp.toLocaleDateString('pt-BR')}</li>`;
        }).join('')}</ul>
      </div>`;
  }
  container.innerHTML = html;
}

function renderPendingBoycotts(pending) {
  const container = document.getElementById('tab-pending');
  if (!pending.length) {
    container.innerHTML = '<div class="admin-empty">✅ Nenhuma denúncia pendente.</div>'; return;
  }
  container.innerHTML = pending.map(b => renderAdminBoycottCard(b, true)).join('');
}

function renderApprovedBoycotts(approved) {
  const container = document.getElementById('tab-approved');
  if (!approved.length) {
    container.innerHTML = '<div class="admin-empty">Nenhum boicote aprovado ainda.</div>'; return;
  }
  container.innerHTML = approved.map(b => renderAdminBoycottCard(b, false)).join('');
}

function renderAdminBoycottCard(b, isPending) {
  const cat = CATEGORIES.find(c => c.id === b.category);
  const total = b.votes.valid + b.votes.remove;
  const removePct = total > 0 ? Math.round((b.votes.remove / total) * 100) : 0;
  const alertFlag = !isPending && removePct > 70 ? '⚠️ ' : '';

  return `
  <div class="admin-card" id="admin-b-${b.id}">
    <div class="admin-card-header">
      <div>
        <div class="admin-card-name">${alertFlag}${escapeHtml(b.name)}</div>
        <div class="admin-card-meta">
          ${cat ? cat.icon + ' ' + cat.label : b.category} &nbsp;·&nbsp;
          📍 ${escapeHtml(b.neighborhood)} · ${escapeHtml(b.city)} · ${b.state} &nbsp;·&nbsp;
          📅 ${b.dateAdded}
        </div>
        ${!isPending ? `<div class="admin-card-votes">
          👍 ${b.votes.valid} válido &nbsp; 👎 ${b.votes.remove} remover
          ${removePct > 70 ? `<span class="badge-warning"> ⚠️ ${removePct}% querem remover</span>` : ''}
        </div>` : ''}
      </div>
      <div class="admin-actions">
        ${isPending ? `
          <button class="btn-action btn-approve" onclick="approveBoycott('${b.id}')">✅ Aprovar</button>
          <button class="btn-action btn-reject" onclick="rejectBoycott('${b.id}')">❌ Rejeitar</button>
        ` : `
          <button class="btn-action btn-reject" onclick="rejectBoycott('${b.id}')">🗑️ Remover</button>
        `}
      </div>
    </div>
    <div class="admin-card-body">
      <p class="admin-desc">${escapeHtml(b.description)}</p>
      ${(b.proofLinks||[]).length ? `<div class="admin-links">
        <strong>Links de prova:</strong>
        ${b.proofLinks.map(l => `<a href="${escapeHtml(l)}" target="_blank" class="admin-link">${escapeHtml(l)}</a>`).join('')}
      </div>` : ''}
    </div>
  </div>`;
}

function approveBoycott(id) {
  const data = getAllBoycotts();
  const b = data.find(b => b.id === id);
  if (!b) return;
  b.status = 'approved';
  localStorage.setItem(KEYS.boycotts, JSON.stringify(data));
  sbSave('boycotts', b);
  showAdminToast('✅ Boicote aprovado e publicado!', 'success');
  renderDashboard();
}

function rejectBoycott(id) {
  if (!confirm('Tem certeza que deseja remover este boicote?')) return;
  const data = getAllBoycotts();
  const idx = data.findIndex(b => b.id === id);
  if (idx < 0) return;
  const rowId = data[idx]._rowId;
  data.splice(idx, 1);
  localStorage.setItem(KEYS.boycotts, JSON.stringify(data));
  if (rowId) {
    sbRequest('boycotts?id=eq.' + rowId, { method: 'DELETE' })
      .catch(e => { alert('Erro ao remover do banco: ' + e.message); sbLoad(); });
  }
  showAdminToast('🗑️ Boicote removido.', 'success');
  renderDashboard();
}

// ---- Advertisers ----
function renderPendingAds(pending) {
  const container = document.getElementById('tab-ads-pending');
  if (!pending.length) {
    container.innerHTML = '<div class="admin-empty">✅ Nenhum pedido de anúncio pendente.</div>'; return;
  }
  container.innerHTML = pending.map(a => renderAdminAdCard(a, true)).join('');
}

function renderApprovedAds(approved) {
  const container = document.getElementById('tab-ads-approved');
  if (!approved.length) {
    container.innerHTML = '<div class="admin-empty">Nenhum anunciante aprovado ainda.</div>'; return;
  }
  container.innerHTML = approved.map(a => renderAdminAdCard(a, false)).join('');
}

function renderAdminAdCard(a, isPending) {
  const cat = CATEGORIES.find(c => c.id === a.category);
  return `
  <div class="admin-card" id="admin-a-${a.id}">
    <div class="admin-card-header">
      <div>
        <div class="admin-card-name">
          ${a.featured ? '⭐ ' : ''}${escapeHtml(a.businessName)}
          <span class="admin-card-owner"> — ${escapeHtml(a.ownerName)}</span>
        </div>
        <div class="admin-card-meta">
          ${cat ? cat.icon + ' ' + cat.label : a.category} &nbsp;·&nbsp;
          ${a.type === 'fisico' ? '🏪 Físico' : '🌐 Virtual'} &nbsp;·&nbsp;
          📍 ${a.neighborhood ? escapeHtml(a.neighborhood) + ' · ' : ''}${escapeHtml(a.city)} · ${a.state}
        </div>
        <div class="admin-card-meta">
          📧 <a href="mailto:${escapeHtml(a.email)}" style="color:var(--gold)">${escapeHtml(a.email)}</a>
          ${a.phone ? ' &nbsp;·&nbsp; 📞 ' + escapeHtml(a.phone) : ''}
          ${a.website ? ` &nbsp;·&nbsp; <a href="${escapeHtml(a.website)}" target="_blank" style="color:var(--gold)">${escapeHtml(a.website)}</a>` : ''}
        </div>
        <div class="admin-desc">${escapeHtml(a.description)}</div>
        ${a.planLabel ? `<div class="admin-card-meta" style="margin-top:4px;color:var(--gold)">💳 Plano escolhido: <strong>${escapeHtml(a.planLabel)}</strong></div>` : ''}
        ${a.image ? `<img src="${escapeHtml(a.image)}" alt="Logo/Banner" style="max-width:160px;border-radius:8px;margin-top:8px;border:1px solid var(--border)">` : ''}
        ${!isPending && a.expiresAt ? `<div class="admin-card-meta" style="margin-top:6px;color:var(--gold)">
          ⏰ Válido até: ${new Date(a.expiresAt).toLocaleDateString('pt-BR')}
          ${new Date(a.expiresAt).getTime() <= Date.now() ? ' <strong style="color:var(--red)">(EXPIRADO)</strong>' : ''}
        </div>` : ''}
      </div>
      <div class="admin-actions" style="flex-direction:column; gap:8px">
        ${isPending ? `
          <select class="filter-select" id="ad-duration-${a.id}" style="padding:6px 10px;font-size:12px">
            <option value="7" ${a.planDays === 7 ? 'selected' : ''}>1 semana (7 dias) — R$ 100</option>
            <option value="14" ${a.planDays === 14 ? 'selected' : ''}>2 semanas (14 dias)</option>
            <option value="30" ${!a.planDays || a.planDays === 30 ? 'selected' : ''}>1 mês (30 dias) — R$ 300</option>
            <option value="90" ${a.planDays === 90 ? 'selected' : ''}>3 meses (90 dias)</option>
          </select>
          <button class="btn-action btn-approve" onclick="approveAd('${a.id}')">✅ Aprovar</button>
          <button class="btn-action btn-reject" onclick="rejectAd('${a.id}')">❌ Rejeitar</button>
        ` : `
          <button class="btn-action btn-${a.featured ? 'reject' : 'approve'}" onclick="toggleFeatured('${a.id}')">
            ${a.featured ? '⭐ Remover Destaque' : '⭐ Destacar'}
          </button>
          <button class="btn-action btn-reject" onclick="rejectAd('${a.id}')">🗑️ Remover</button>
        `}
      </div>
    </div>
  </div>`;
}
function approveAd(id) {
  const data = getAllAdvertisers();
  const a = data.find(a => a.id === id);
  if (!a) return;
  const durEl = document.getElementById('ad-duration-' + id);
  const days = durEl ? parseInt(durEl.value, 10) : 30;
  a.status = 'approved';
  a.durationDays = days;
  a.approvedAt = new Date().toISOString();
  a.expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  localStorage.setItem(KEYS.advertisers, JSON.stringify(data));
  sbSave('advertisers', a);
  showAdminToast(`✅ Anúncio aprovado por ${days} dias!`, 'success');
  renderDashboard();
}

function rejectAd(id) {
  if (!confirm('Tem certeza que deseja remover este anúncio?')) return;
  const data = getAllAdvertisers();
  const idx = data.findIndex(a => a.id === id);
  if (idx < 0) return;
  const removed = data[idx];
  removed.status = 'rejected';
  sbSave('advertisers', removed);
  data.splice(idx, 1);
  localStorage.setItem(KEYS.advertisers, JSON.stringify(data));
  showAdminToast('🗑️ Anúncio removido.', 'success');
  renderDashboard();
}

function toggleFeatured(id) {
  const data = getAllAdvertisers();
  const a = data.find(a => a.id === id);
  if (!a) return;
  const wasFeatured = a.featured;
  data.forEach(x => x.featured = false);
  a.featured = !wasFeatured;
  localStorage.setItem(KEYS.advertisers, JSON.stringify(data));
  data.forEach(x => { if (x._rowId) sbSave('advertisers', x); });
  showAdminToast(a.featured ? '⭐ Destaque do mês definido!' : 'Destaque removido.', 'success');
  renderDashboard();
}

// ---- Admin Toast ----
function showAdminToast(msg, type) {
  const t = document.getElementById('admin-toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  setTimeout(() => t.className = 'toast', 3200);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}
function escapeHtmlAdmin(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderReportedComments() {
  const pane = document.getElementById('tab-reported');
  if (!pane) return;
  const reported = [];
  getAllBoycotts().forEach(b => {
    (b.comments || []).forEach((c, idx) => {
      if ((c.reports || 0) > 0) reported.push({ boycott: b, comment: c, idx });
    });
  });
  reported.sort((a, b) => (b.comment.reports || 0) - (a.comment.reports || 0));

  if (!reported.length) {
    pane.innerHTML = '<p style="color:var(--text-muted);font-size:13px;padding:12px">Nenhum depoimento denunciado.</p>';
    return;
  }

  pane.innerHTML = reported.map(r =>
    '<div style="border:1px solid var(--border);border-radius:8px;padding:12px;margin-bottom:10px">'
    + '<div style="font-size:12px;color:var(--text-muted)">' + escapeHtmlAdmin(r.boycott.name) + ' · 🚩 ' + (r.comment.reports || 0) + '/10 denúncias</div>'
    + '<div style="font-size:14px;margin:6px 0"><strong>' + escapeHtmlAdmin(r.comment.name) + ':</strong> ' + escapeHtmlAdmin(r.comment.text) + '</div>'
    + '<button onclick="adminDeleteReportedComment(\'' + r.boycott.id + '\', \'' + (r.comment.id || r.idx) + '\')" style="background:#e53e3e;color:#fff;border:none;border-radius:6px;padding:7px 14px;cursor:pointer;font-size:13px">🗑️ Deletar depoimento</button>'
    + '</div>'
  ).join('');
}

function adminDeleteReportedComment(boycottId, commentId) {
  if (!confirm('Deletar este depoimento?')) return;
  const data = getAllBoycotts();
  const b = data.find(x => x.id === boycottId);
  if (!b) return;
  b.comments = (b.comments || []).filter((c, idx) => String(c.id || idx) !== String(commentId));
  localStorage.setItem(KEYS.boycotts, JSON.stringify(data));
  if (typeof sbSave === 'function') sbSave('boycotts', b);
  renderReportedComments();
}
