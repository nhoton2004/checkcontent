/**
 * Content Policy Risk Scanner - SPA Frontend Application
 */

// Application State
const state = {
  activeTab: 'analyze-tab',
  adminToken: localStorage.getItem('rules_admin_token') || '',
  currentScanId: null,
  systemStatus: {
    gemini: { configured: false, reachable: false, model: '', lastCheckedAt: '' },
    engineDefault: 'rule_only',
    rulePack: { version: '', activeRuleCount: 0 },
    rulesAdminEnabled: false
  }
};

// DOM Elements
const elements = {
  // Navigation
  navItems: document.querySelectorAll('.nav-menu .nav-item'),
  tabPanels: document.querySelectorAll('.main-content .tab-panel'),
  systemStatusBadge: document.getElementById('system-status-badge'),

  // Editor Tab
  editorInput: document.getElementById('editor-input'),
  charCount: document.getElementById('char-count'),
  btnScan: document.getElementById('btn-scan'),
  scanSpinner: document.getElementById('scan-spinner'),
  
  // Options
  platforms: document.getElementsByName('platform'),
  contentType: document.getElementById('content-type'),
  optSponsored: document.getElementById('opt-sponsored'),
  optAiGenerated: document.getElementById('opt-ai-generated'),

  // Results
  resultsPanel: document.getElementById('results-panel'),
  resultsContent: document.querySelector('.results-content'),
  emptyState: document.querySelector('.empty-state'),
  loadingState: document.querySelector('.loading-state'),
  
  riskScore: document.getElementById('risk-score'),
  riskLevel: document.getElementById('risk-level'),
  gaugeCircle: document.getElementById('gauge-fill-circle'),
  resultSummaryDesc: document.getElementById('result-summary-desc'),
  engineBadgeMode: document.getElementById('engine-badge-mode'),
  
  sectionRewrite: document.getElementById('section-rewrite'),
  rewriteText: document.getElementById('rewrite-text'),
  btnCopyRewrite: document.getElementById('btn-copy-rewrite'),
  rewriteNotesList: document.getElementById('rewrite-notes-list'),
  
  findingsCount: document.getElementById('findings-count'),
  findingsListContainer: document.getElementById('findings-list-container'),
  
  checklistItemsContainer: document.getElementById('checklist-items-container'),
  policyRefsContainer: document.getElementById('policy-refs-container'),
  
  // Feedback
  feedbackPublishStatus: document.getElementById('feedback-publish-status'),
  feedbackNote: document.getElementById('feedback-note'),
  btnSubmitFeedback: document.getElementById('btn-submit-feedback'),

  // History Tab
  btnRefreshHistory: document.getElementById('btn-refresh-history'),
  historyTableBody: document.getElementById('history-table-body'),

  // Rules Tab
  rulesTableBody: document.getElementById('rules-table-body'),
  adminRulesActionContainer: document.getElementById('admin-rules-action-container'),
  rulesAdminDisabledBadge: document.getElementById('rules-admin-disabled-badge'),
  btnShowAddRuleModal: document.getElementById('btn-show-add-rule-modal'),

  // Settings Tab
  settingsGeminiConfig: document.getElementById('settings-gemini-config'),
  settingsGeminiModel: document.getElementById('settings-gemini-model'),
  settingsGeminiReachable: document.getElementById('settings-gemini-reachable'),
  btnTestConnection: document.getElementById('btn-test-connection'),
  
  settingsRuleVersion: document.getElementById('settings-rule-version'),
  settingsRuleCount: document.getElementById('settings-rule-count'),
  settingsRuleReviewed: document.getElementById('settings-rule-reviewed'),
  
  adminTokenInput: document.getElementById('admin-token-input'),
  btnSaveAdminToken: document.getElementById('btn-save-admin-token'),
  settingsAdminStatus: document.getElementById('settings-admin-status'),

  // Modals
  addRuleModal: document.getElementById('add-rule-modal'),
  btnCloseRuleModal: document.getElementById('btn-close-rule-modal'),
  btnCancelRuleModal: document.getElementById('btn-cancel-rule-modal'),
  btnSaveRule: document.getElementById('btn-save-rule'),
  addRuleForm: document.getElementById('add-rule-form'),

  // Toast container
  toastContainer: document.getElementById('toast-container')
};

// Toast Notifications Helper
function showToast(message, type = 'info', duration = 4000) {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close">&times;</button>
  `;

  elements.toastContainer.appendChild(toast);

  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => {
    toast.remove();
  });

  setTimeout(() => {
    if (toast.parentNode) {
      toast.remove();
    }
  }, duration);
}

// Translate policy enums for UI display
const translations = {
  platform: { all: 'Tất cả', tiktok: 'TikTok', facebook: 'Facebook', instagram: 'Instagram' },
  category: {
    scam: 'Lừa đảo/Scam',
    health: 'Sức khỏe',
    finance: 'Tài chính',
    regulated_goods: 'Kiểm soát',
    adult: 'Nhạy cảm 18+',
    toxic: 'Độc hại/Công kích',
    misinformation: 'Tin sai lệch',
    spam: 'Spam/Chèo kéo',
    other: 'Khác',
    banned_term: 'Từ bị chặn',
    violence: 'Bạo lực',
    hate_speech: 'Thù địch',
    self_harm: 'Tự hại',
    dangerous_weight_loss: 'Giảm cân nguy hiểm',
    animal_cruelty: 'Ngược đãi động vật',
    human_trafficking: 'Buôn người',
    harassment: 'Quấy rối/Bắt nạt'
  },
  decision: {
    warning: 'Cảnh báo',
    needs_disclosure: 'Cần khai báo',
    restricted: 'Hạn chế phân phối',
    prohibited: 'Cấm đăng'
  },
  publishStatus: {
    not_published: 'Không đăng',
    published_ok: 'Thành công',
    limited: 'Nghi bị Flop',
    removed: 'Bị xóa/Cảnh báo',
    unknown: 'Chưa cập nhật'
  }
};

// Application Initialization
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initEditor();
  initSystemStatus();
  initRulesModal();

  // Populate admin token input if saved
  if (state.adminToken) {
    elements.adminTokenInput.value = state.adminToken;
    updateAdminUIState(true);
  }
});

// Navigation logic between tabs
function initNavigation() {
  elements.navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tabId = item.getAttribute('data-tab');
      switchTab(tabId);
    });
  });

  // History Refresh
  elements.btnRefreshHistory.addEventListener('click', fetchHistory);

  // Settings Connection Test
  elements.btnTestConnection.addEventListener('click', testGeminiConnection);

  // Save admin token
  elements.btnSaveAdminToken.addEventListener('click', () => {
    const token = elements.adminTokenInput.value.trim();
    state.adminToken = token;
    localStorage.setItem('rules_admin_token', token);
    
    if (token) {
      showToast('Đã lưu Admin Token cấu hình.', 'success');
      updateAdminUIState(true);
      fetchRules(); // reload rules to show delete buttons if authorized
    } else {
      showToast('Đã xóa Admin Token.', 'info');
      updateAdminUIState(false);
      fetchRules();
    }
  });
}

function switchTab(tabId) {
  state.activeTab = tabId;

  // Toggle nav buttons
  elements.navItems.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
  });

  // Toggle panels
  elements.tabPanels.forEach(panel => {
    panel.classList.toggle('active', panel.id === tabId);
  });

  // Load tab-specific data
  if (tabId === 'history-tab') {
    fetchHistory();
  } else if (tabId === 'rules-tab') {
    fetchRules();
  } else if (tabId === 'settings-tab') {
    updateSettingsTab();
  }
}

// Editor and analysis scanning
function initEditor() {
  elements.editorInput.addEventListener('input', () => {
    const len = elements.editorInput.value.length;
    elements.charCount.textContent = `${len}/5000`;
    clearEditorHighlights();
  });

  elements.editorInput.addEventListener('scroll', () => {
    const backdrop = document.getElementById('editor-highlight');
    if (backdrop) backdrop.scrollTop = elements.editorInput.scrollTop;
  });

  elements.btnScan.addEventListener('click', runContentScan);
  elements.btnCopyRewrite.addEventListener('click', copySafeRewrite);
  elements.btnSubmitFeedback.addEventListener('click', submitScanFeedback);
}

function clearEditorHighlights() {
  const backdrop = document.getElementById('editor-highlight');
  if (backdrop) backdrop.innerHTML = '';
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Render <mark> spans behind the editor for every finding with coordinates
function renderEditorHighlights(text, findings) {
  const backdrop = document.getElementById('editor-highlight');
  if (!backdrop) return;

  const ranges = findings
    .filter(f => typeof f.startIndex === 'number' && typeof f.endIndex === 'number' && f.endIndex > f.startIndex)
    .map(f => ({ start: f.startIndex, end: f.endIndex, sev: f.severity || 3 }))
    .sort((a, b) => a.start - b.start);

  if (ranges.length === 0) {
    backdrop.innerHTML = '';
    return;
  }

  let html = '';
  let cursor = 0;
  for (const r of ranges) {
    if (r.start < cursor) continue; // skip overlapping ranges
    html += escapeHtml(text.slice(cursor, r.start));
    const slice = text.slice(r.start, r.end);
    html += `<mark class="sev-${r.sev}">${escapeHtml(slice)}</mark>`;
    cursor = r.end;
  }
  html += escapeHtml(text.slice(cursor));

  backdrop.innerHTML = html;
  backdrop.scrollTop = elements.editorInput.scrollTop;
}

async function runContentScan() {
  const text = elements.editorInput.value.trim();
  if (!text) {
    showToast('Vui lòng nhập nội dung cần quét.', 'warning');
    return;
  }

  // Gather platforms
  const selectedPlatforms = [];
  elements.platforms.forEach(cb => {
    if (cb.checked) selectedPlatforms.push(cb.value);
  });

  if (selectedPlatforms.length === 0) {
    showToast('Vui lòng chọn ít nhất một nền tảng mục tiêu.', 'warning');
    return;
  }

  // Update UI to Loading state
  elements.resultsPanel.classList.remove('empty');
  elements.emptyState.classList.add('hidden');
  elements.loadingState.classList.remove('hidden');
  elements.resultsContent.classList.add('hidden');
  clearEditorHighlights();
  
  elements.btnScan.disabled = true;
  elements.scanSpinner.classList.remove('hidden');

  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text,
        platforms: selectedPlatforms,
        contentType: elements.contentType.value,
        options: {
          isBrandedContent: elements.optSponsored.checked,
          isAiGenerated: elements.optAiGenerated.checked
        }
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Có lỗi xảy ra khi phân tích.');
    }

    renderScanResults(result);
  } catch (err) {
    showToast(err.message, 'danger');
    // Revert to empty state
    elements.resultsPanel.classList.add('empty');
    elements.emptyState.classList.remove('hidden');
    elements.loadingState.classList.add('hidden');
  } finally {
    elements.btnScan.disabled = false;
    elements.scanSpinner.classList.add('hidden');
  }
}

// Render Results Page
function renderScanResults(data) {
  state.currentScanId = data.scanId;

  // Toggle UI visibility
  elements.loadingState.classList.add('hidden');
  elements.resultsContent.classList.remove('hidden');

  // Reset feedback inputs
  elements.feedbackPublishStatus.value = 'unknown';
  elements.feedbackNote.value = '';

  // Render Risk score and level
  const score = data.risk.score;
  elements.riskScore.textContent = score;
  
  const level = data.risk.level;
  elements.riskLevel.textContent = level;

  // Update SVG Gauge path mapping
  // Circle radius r=45, circumference is ~283.
  const offset = 283 - (283 * score) / 100;
  elements.gaugeCircle.style.strokeDashoffset = offset;

  // Gauge colors based on severity HSL values
  let strokeColor = 'var(--color-success)';
  if (data.risk.hardBlock) {
    strokeColor = 'var(--color-danger)';
    elements.riskLevel.textContent = 'CRITICAL';
  } else if (score >= 75) {
    strokeColor = 'var(--color-danger)';
  } else if (score >= 40) {
    strokeColor = 'var(--color-warning)';
  } else if (score > 0) {
    strokeColor = 'var(--color-info)';
  }
  elements.gaugeCircle.style.stroke = strokeColor;

  // Summary descriptions
  elements.resultSummaryDesc.textContent = data.risk.summary;
  elements.engineBadgeMode.textContent = data.engineMode === 'hybrid' ? 'Hybrid (AI + Rule)' : 'Offline (Rule Only)';

  // Safe Rewrite rendering
  if (data.safeRewrite && data.safeRewrite.text) {
    elements.sectionRewrite.classList.remove('hidden');
    elements.rewriteText.textContent = data.safeRewrite.text;
    
    elements.rewriteNotesList.innerHTML = '';
    if (data.safeRewrite.notes && data.safeRewrite.notes.length > 0) {
      data.safeRewrite.notes.forEach(note => {
        const li = document.createElement('div');
        li.className = 'rewrite-note-item';
        li.textContent = note;
        elements.rewriteNotesList.appendChild(li);
      });
    }
  } else {
    elements.sectionRewrite.classList.add('hidden');
  }

  // Findings cards rendering
  elements.findingsCount.textContent = data.findings.length;
  elements.findingsListContainer.innerHTML = '';
  
  if (data.findings.length === 0) {
    elements.findingsListContainer.innerHTML = `
      <div class="empty-state" style="padding: 16px;">
        <p>Không phát hiện vi phạm quy tắc chính sách nào.</p>
      </div>
    `;
  } else {
    data.findings.forEach(finding => {
      const card = document.createElement('div');
      card.className = `finding-card severity-${finding.severity}`;
      
      const platformsBadges = finding.platformAssessments.map(a => 
        `<span class="badge badge-secondary" style="font-size: 9px; padding: 1px 4px;">${translations.platform[a.platform]}</span>`
      ).join(' ');

      card.innerHTML = `
        <div class="finding-header">
          <div class="finding-title-row">
            <span class="finding-category">${translations.category[finding.category]}</span>
            ${finding.matchedText ? `<span class="finding-text">"${finding.matchedText}"</span>` : ''}
          </div>
          <span class="finding-severity-badge" style="color: var(--color-${finding.severity >= 4 ? 'danger' : 'warning'})">
            Cấp độ ${finding.severity}
          </span>
        </div>
        <div class="finding-desc">${finding.reason}</div>
        ${finding.suggestion ? `<div class="finding-suggestion">💡 ${finding.suggestion}</div>` : ''}
        <div style="margin-top: 8px; display: flex; gap: 4px; align-items: center;">
          <span style="font-size: 10px; color: var(--text-muted);">Áp dụng:</span>
          ${platformsBadges}
        </div>
      `;

      // Click to select/highlight matching word in editor
      if (typeof finding.startIndex === 'number' && typeof finding.endIndex === 'number') {
        card.addEventListener('click', () => {
          elements.editorInput.focus();
          elements.editorInput.setSelectionRange(finding.startIndex, finding.endIndex);
          showToast(`Đã chọn đoạn văn bản: "${finding.matchedText}"`, 'info', 2000);
        });
      }

      elements.findingsListContainer.appendChild(card);
    });
  }

  // Checklist rendering
  elements.checklistItemsContainer.innerHTML = '';

  // Highlight matched phrases directly inside the editor
  renderEditorHighlights(elements.editorInput.value, data.findings);
  if (data.requiredChecks && data.requiredChecks.length > 0) {
    elements.checklistItemsContainer.parentNode.classList.remove('hidden');
    data.requiredChecks.forEach(check => {
      const li = document.createElement('li');
      li.className = 'checklist-item';
      li.innerHTML = `
        <span class="checklist-icon">✓</span>
        <span>${check}</span>
      `;
      elements.checklistItemsContainer.appendChild(li);
    });
  } else {
    // If no checklists, we hide the section or add a default item
    const li = document.createElement('li');
    li.className = 'checklist-item';
    li.innerHTML = `
      <span class="checklist-icon" style="color: var(--color-info)">ℹ️</span>
      <span>Chưa phát hiện rủi ro rõ rệt từ bộ quy tắc, nhưng nội dung <strong>vẫn có thể bị nền tảng lọc</strong>. Hãy kiểm tra kỹ trước khi đăng.</span>
    `;
    elements.checklistItemsContainer.appendChild(li);
  }

  // Policy references (trích dẫn chính sách chính thức liên quan)
  renderPolicyReferences(data.policyReferences);
}

function renderPolicyReferences(refs) {
  const container = elements.policyRefsContainer;
  const section = document.getElementById('section-policy');
  container.innerHTML = '';

  if (!refs || refs.length === 0) {
    section.classList.add('hidden');
    return;
  }
  section.classList.remove('hidden');

  refs.forEach(ref => {
    const div = document.createElement('div');
    div.className = 'policy-ref-item';
    const source = ref.sourceUrl
      ? `<a href="${ref.sourceUrl}" target="_blank" rel="noopener">${escapeHtml(ref.sourceUrl)}</a>`
      : 'Nguồn nội bộ';
    div.innerHTML = `
      <div class="policy-ref-head">
        <span class="badge badge-secondary">${translations.platform[ref.platform] || ref.platform}</span>
        <span class="policy-ref-title">${escapeHtml(ref.title || '')}</span>
      </div>
      <p class="policy-ref-excerpt">${escapeHtml(ref.excerpt || '')}</p>
      <div class="policy-ref-source">${source}</div>
    `;
    container.appendChild(div);
  });
}

function copySafeRewrite() {
  const text = elements.rewriteText.textContent;
  navigator.clipboard.writeText(text).then(() => {
    showToast('Đã sao chép bản viết lại vào bộ nhớ tạm.', 'success');
  }).catch(() => {
    showToast('Không thể sao chép văn bản.', 'danger');
  });
}

// Log post-publish feedback
async function submitScanFeedback() {
  if (!state.currentScanId) {
    showToast('Không có ID quét hiện tại.', 'warning');
    return;
  }

  const status = elements.feedbackPublishStatus.value;
  if (status === 'unknown') {
    showToast('Vui lòng chọn kết quả xuất bản thực tế.', 'warning');
    return;
  }

  elements.btnSubmitFeedback.disabled = true;
  
  try {
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        scanId: state.currentScanId,
        publishStatus: status,
        note: elements.feedbackNote.value.trim()
      })
    });

    if (!response.ok) {
      throw new Error('Lỗi gửi phản hồi.');
    }

    showToast('Đã lưu phản hồi kết quả thực tế. Cảm ơn bạn!', 'success');
  } catch (err) {
    showToast(err.message, 'danger');
  } finally {
    elements.btnSubmitFeedback.disabled = false;
  }
}

// System status loading
async function initSystemStatus() {
  try {
    const response = await fetch('/api/system/status');
    if (!response.ok) throw new Error();
    const data = await response.json();
    
    state.systemStatus = data;
    
    // Update sidebar status dot
    elements.systemStatusBadge.className = 'status-indicator online';
    elements.systemStatusBadge.querySelector('.indicator-text').textContent = 
      data.gemini.configured ? 'Gemini Connected' : 'Rule Only Mode';

    // Show/hide rule modifying buttons conditional on config rulesAdminEnabled
    if (data.rulesAdminEnabled) {
      updateAdminUIState(true);
    } else {
      updateAdminUIState(false);
      // Remove admin token input section entirely if disabled in backend env
      const sectionToken = document.getElementById('section-admin-token-input');
      if (sectionToken) sectionToken.remove();
    }
  } catch (e) {
    elements.systemStatusBadge.className = 'status-indicator offline';
    elements.systemStatusBadge.querySelector('.indicator-text').textContent = 'Server Unreachable';
  }
}

function updateAdminUIState(isConfigured) {
  if (state.systemStatus.rulesAdminEnabled) {
    if (isConfigured && state.adminToken) {
      elements.btnShowAddRuleModal.classList.remove('hidden');
      elements.rulesAdminDisabledBadge.classList.add('hidden');
      elements.settingsAdminStatus.className = 'badge badge-success';
      elements.settingsAdminStatus.textContent = 'Quyền Quản Trị Đang Bật';
    } else {
      elements.btnShowAddRuleModal.classList.add('hidden');
      elements.rulesAdminDisabledBadge.classList.remove('hidden');
      elements.settingsAdminStatus.className = 'badge badge-secondary';
      elements.settingsAdminStatus.textContent = 'Chưa được cấp quyền';
    }
  } else {
    elements.btnShowAddRuleModal.classList.add('hidden');
    elements.rulesAdminDisabledBadge.classList.remove('hidden');
    elements.rulesAdminDisabledBadge.textContent = 'Tắt sửa quy định';
    elements.rulesAdminDisabledBadge.className = 'badge badge-secondary';
  }
}

// Fetch scan logs history list
async function fetchHistory() {
  elements.historyTableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Đang tải lịch sử...</td></tr>';
  
  try {
    const response = await fetch('/api/history');
    if (!response.ok) throw new Error('Không thể tải lịch sử');
    const list = await response.json();

    elements.historyTableBody.innerHTML = '';
    if (list.length === 0) {
      elements.historyTableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);">Chưa có lượt quét nào.</td></tr>';
      return;
    }

    list.forEach(row => {
      const tr = document.createElement('tr');
      const date = new Date(row.created_at).toLocaleString('vi-VN');
      const platformsStr = row.platforms.map(p => translations.platform[p]).join(', ');
      
      // Color coded risk badge
      let badgeClass = 'badge-success';
      if (row.risk_level === 'CRITICAL' || row.overall_score >= 75) badgeClass = 'badge-danger';
      else if (row.overall_score >= 40) badgeClass = 'badge-warning';
      else if (row.overall_score > 0) badgeClass = 'badge-info';

      // Feedback publish status
      const publishStatus = row.publish_status || 'unknown';
      let publishClass = 'badge-secondary';
      if (publishStatus === 'published_ok') publishClass = 'badge-success';
      else if (publishStatus === 'limited') publishClass = 'badge-warning';
      else if (publishStatus === 'removed') publishClass = 'badge-danger';

      tr.innerHTML = `
        <td style="white-space:nowrap;">${date}</td>
        <td style="max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${row.input_text}">
          ${row.input_text}
        </td>
        <td>${platformsStr}</td>
        <td><span class="badge ${badgeClass}">${row.overall_score} (${row.risk_level})</span></td>
        <td>${row.engine_mode === 'hybrid' ? 'Hybrid (AI)' : 'Offline (Rule)'}</td>
        <td><span class="badge ${publishClass}">${translations.publishStatus[publishStatus]}</span></td>
        <td class="cell-actions">
          <button class="btn btn-secondary btn-small btn-view-details" data-id="${row.id}">Xem Chi Tiết</button>
        </td>
      `;

      tr.querySelector('.btn-view-details').addEventListener('click', () => {
        loadScanDetailsToAnalyzeTab(row.id);
      });

      elements.historyTableBody.appendChild(tr);
    });
  } catch (err) {
    elements.historyTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--color-danger);">${err.message}</td></tr>`;
  }
}

async function loadScanDetailsToAnalyzeTab(scanId) {
  showToast('Đang tải chi tiết kết quả quét...', 'info', 1500);
  
  try {
    const response = await fetch(`/api/history/${scanId}`);
    if (!response.ok) throw new Error('Không thể tải chi tiết');
    const details = await response.json();

    // Populate main editor inputs
    elements.editorInput.value = details.inputText;
    elements.charCount.textContent = `${details.inputText.length}/5000`;
    
    // Select platforms checkboxes
    elements.platforms.forEach(cb => {
      cb.checked = details.platforms.includes(cb.value);
    });

    elements.contentType.value = details.contentType;

    // Switch tab to editor
    switchTab('analyze-tab');

    // Render results panel directly from historical payload
    elements.resultsPanel.classList.remove('empty');
    elements.emptyState.classList.add('hidden');
    elements.loadingState.classList.add('hidden');
    elements.resultsContent.classList.remove('hidden');

    renderScanResults(details);

    // Populate feedback dropdown/notes if exists
    if (details.feedback) {
      elements.feedbackPublishStatus.value = details.feedback.publishStatus;
      elements.feedbackNote.value = details.feedback.note || '';
    }
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Fetch policy rules list
async function fetchRules() {
  elements.rulesTableBody.innerHTML = '<tr><td colspan="8" style="text-align:center;">Đang tải quy tắc...</td></tr>';
  
  try {
    const response = await fetch('/api/rules');
    if (!response.ok) throw new Error('Không thể tải quy tắc');
    const list = await response.json();

    const isAuthorized = state.systemStatus.rulesAdminEnabled && !!state.adminToken;
    const adminColumns = document.querySelectorAll('.admin-only-column');
    
    // Show / hide headers actions
    adminColumns.forEach(el => {
      if (isAuthorized) el.classList.remove('hidden');
      else el.classList.add('hidden');
    });

    elements.rulesTableBody.innerHTML = '';
    if (list.length === 0) {
      elements.rulesTableBody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);">Chưa có quy tắc nào được cấu hình.</td></tr>';
      return;
    }

    list.forEach(rule => {
      const tr = document.createElement('tr');
      
      let actionClass = 'badge-info';
      if (rule.risk_action === 'prohibited') actionClass = 'badge-danger';
      else if (rule.risk_action === 'restricted') actionClass = 'badge-warning';

      tr.innerHTML = `
        <td>${translations.platform[rule.platform]}</td>
        <td><span class="badge badge-secondary">${translations.category[rule.category]}</span></td>
        <td style="font-weight:600;">${rule.title}</td>
        <td style="font-family:monospace;background:rgba(0,0,0,0.1);padding:4px 8px;border-radius:4px;">${rule.pattern}</td>
        <td style="text-align:center;">Cấp độ ${rule.severity}</td>
        <td><span class="badge ${actionClass}">${translations.decision[rule.risk_action]}</span></td>
        <td><span style="font-size:11px;color:var(--text-muted);">${rule.source === 'seed' ? 'Mặc định' : 'Tùy chỉnh'}</span></td>
        ${isAuthorized ? `
          <td class="cell-actions admin-only-column">
            <button class="btn btn-danger btn-small btn-delete-rule" data-id="${rule.id}">&times;</button>
          </td>
        ` : ''}
      `;

      if (isAuthorized) {
        tr.querySelector('.btn-delete-rule').addEventListener('click', () => {
          deleteRule(rule.id);
        });
      }

      elements.rulesTableBody.appendChild(tr);
    });
  } catch (err) {
    elements.rulesTableBody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--color-danger);">${err.message}</td></tr>`;
  }
}

async function deleteRule(id) {
  if (!confirm('Bạn có chắc chắn muốn xóa quy tắc này?')) return;
  
  try {
    const response = await fetch(`/api/rules/${id}`, {
      method: 'DELETE',
      headers: {
        'x-admin-token': state.adminToken
      }
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Xóa thất bại.');

    showToast('Xóa quy tắc thành công.', 'success');
    fetchRules();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Rules Add Modals logic
function initRulesModal() {
  elements.btnShowAddRuleModal.addEventListener('click', () => {
    elements.addRuleModal.classList.remove('hidden');
    elements.addRuleForm.reset();
  });

  const closeModal = () => elements.addRuleModal.classList.add('hidden');

  elements.btnCloseRuleModal.addEventListener('click', closeModal);
  elements.btnCancelRuleModal.addEventListener('click', closeModal);
  elements.btnSaveRule.addEventListener('click', submitCreateRule);
}

async function submitCreateRule(e) {
  e.preventDefault();
  
  const title = document.getElementById('rule-title').value.trim();
  const pattern = document.getElementById('rule-pattern').value.trim();
  const explanation = document.getElementById('rule-explanation').value.trim();
  
  if (!title || !pattern || !explanation) {
    showToast('Vui lòng điền đầy đủ các thông tin bắt buộc.', 'warning');
    return;
  }

  elements.btnSaveRule.disabled = true;

  try {
    const payload = {
      title,
      pattern,
      explanation,
      platform: document.getElementById('rule-platform').value,
      category: document.getElementById('rule-category').value,
      pattern_type: document.getElementById('rule-pattern-type').value,
      severity: parseInt(document.getElementById('rule-severity').value, 10),
      risk_action: document.getElementById('rule-action').value,
      safe_guidance: document.getElementById('rule-guidance').value.trim(),
      policy_url: document.getElementById('rule-url').value.trim()
    };

    const response = await fetch('/api/rules', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': state.adminToken
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Tạo quy tắc mới thất bại.');

    showToast('Tạo quy tắc mới thành công!', 'success');
    elements.addRuleModal.classList.add('hidden');
    fetchRules();
  } catch (err) {
    showToast(err.message, 'danger');
  } finally {
    elements.btnSaveRule.disabled = false;
  }
}

// Settings Panel views updates
function updateSettingsTab() {
  const status = state.systemStatus;

  elements.settingsGeminiConfig.textContent = status.gemini.configured ? 'ĐÃ CẤU HÌNH (.env)' : 'CHƯA CẤU HÌNH (Chỉ quét Offline)';
  elements.settingsGeminiConfig.className = `badge ${status.gemini.configured ? 'badge-success' : 'badge-warning'}`;
  
  elements.settingsGeminiModel.textContent = status.gemini.model;
  
  elements.settingsRuleVersion.textContent = status.rulePack.version;
  elements.settingsRuleCount.textContent = status.rulePack.activeRuleCount;
  
  const date = new Date(status.rulePack.lastReviewedAt).toLocaleString('vi-VN');
  elements.settingsRuleReviewed.textContent = date;
}

// Run connection tests
async function testGeminiConnection() {
  elements.btnTestConnection.disabled = true;
  elements.settingsGeminiReachable.textContent = 'Đang kiểm tra kết nối...';
  elements.settingsGeminiReachable.className = 'badge badge-secondary';

  try {
    const response = await fetch('/api/system/test-gemini', {
      method: 'POST',
      headers: {
        'x-admin-token': state.adminToken
      }
    });
    
    const result = await response.json();
    
    if (result.reachable) {
      elements.settingsGeminiReachable.textContent = 'Kết nối thành công!';
      elements.settingsGeminiReachable.className = 'badge badge-success';
      showToast(result.message, 'success');
    } else {
      elements.settingsGeminiReachable.textContent = 'Không có kết nối';
      elements.settingsGeminiReachable.className = 'badge badge-danger';
      showToast(result.message, 'danger');
    }
  } catch (e) {
    elements.settingsGeminiReachable.textContent = 'Lỗi kết nối server';
    elements.settingsGeminiReachable.className = 'badge badge-danger';
    showToast('Có lỗi xảy ra khi gọi API kiểm thử kết nối.', 'danger');
  } finally {
    elements.btnTestConnection.disabled = false;
  }
}
