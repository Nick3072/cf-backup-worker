export function getHTMLContent() {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cloudflare Config Backup</title>
  <script>
    // SheetJS multi-CDN loader with fallback
    (function() {
      var sources = [
        'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
        'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js',
        'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'
      ];
      var idx = 0;
      function tryLoad() {
        if (idx >= sources.length) {
          console.error('SheetJS: All CDN sources failed');
          window._xlsxLoadFailed = true;
          return;
        }
        var s = document.createElement('script');
        s.src = sources[idx];
        s.onload = function() { console.log('SheetJS loaded from: ' + sources[idx]); };
        s.onerror = function() {
          console.warn('SheetJS CDN failed: ' + sources[idx]);
          idx++;
          tryLoad();
        };
        document.head.appendChild(s);
      }
      tryLoad();
    })();
  </script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0f1117;
      color: #e2e8f0;
      min-height: 100vh;
    }

    .app-layout {
      display: flex;
      min-height: 100vh;
    }

    .sidebar {
      width: 260px;
      min-width: 260px;
      background: #141621;
      border-right: 1px solid #2d3748;
      padding: 1rem 0;
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
      overflow-y: auto;
      z-index: 100;
    }

    .sidebar-header {
      padding: 1rem 1.2rem 1.2rem;
      border-bottom: 1px solid #2d3748;
      margin-bottom: 0.5rem;
    }

    .sidebar-header h1 {
      font-size: 1.1rem;
      color: #f6ad55;
      margin-bottom: 0.3rem;
    }

    .sidebar-header p {
      color: #4a5568;
      font-size: 0.75rem;
    }

    .nav-section {
      font-size: 0.7rem;
      text-transform: uppercase;
      color: #4a5568;
      padding: 1rem 1.2rem 0.4rem;
      letter-spacing: 0.08em;
      font-weight: 600;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.55rem 1.2rem;
      cursor: pointer;
      color: #a0aec0;
      font-size: 0.85rem;
      transition: all 0.2s;
      border-left: 3px solid transparent;
    }

    .nav-item:hover { background: #1a1d2e; color: #e2e8f0; }
    .nav-item.active { background: #2d2a1e; color: #f6ad55; border-left-color: #f6ad55; font-weight: 600; }
    .nav-item.disabled { opacity: 0.35; pointer-events: none; }

    .nav-item .nav-icon { font-size: 1rem; width: 20px; text-align: center; }
    .nav-item .nav-badge {
      margin-left: auto;
      font-size: 0.7rem;
      background: #2d3748;
      color: #a0aec0;
      padding: 0.1rem 0.5rem;
      border-radius: 10px;
    }
    .nav-item.active .nav-badge { background: #f6ad55; color: #1a1d2e; }
    .nav-item .nav-check { margin-left: auto; color: #38a169; font-size: 0.85rem; }

    .nav-divider { height: 1px; background: #2d3748; margin: 0.5rem 1.2rem; }

    .main-content {
      margin-left: 260px;
      flex: 1;
      padding: 2rem;
      max-width: 960px;
    }

    .main-content header {
      text-align: left;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #2d3748;
    }

    .main-content header h1 {
      font-size: 1.4rem;
      color: #f6ad55;
      margin-bottom: 0.3rem;
    }

    .main-content header p { color: #a0aec0; font-size: 0.85rem; }

    .view-section { display: none; }
    .view-section.active { display: block; }

    .card {
      background: #1a1d2e;
      border: 1px solid #2d3748;
      border-radius: 12px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .card h2 {
      font-size: 1.1rem;
      color: #f6ad55;
      margin-bottom: 1rem;
    }

    label {
      display: block;
      font-size: 0.85rem;
      color: #a0aec0;
      margin-bottom: 0.4rem;
      font-weight: 500;
    }

    input[type="text"], input[type="password"] {
      width: 100%;
      padding: 0.7rem 1rem;
      background: #0f1117;
      border: 1px solid #2d3748;
      border-radius: 8px;
      color: #e2e8f0;
      font-size: 0.95rem;
      margin-bottom: 1rem;
      transition: border-color 0.2s;
    }

    input:focus { outline: none; border-color: #f6ad55; }

    .btn {
      padding: 0.7rem 1.5rem;
      border: none;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-primary { background: #f6ad55; color: #1a1d2e; }
    .btn-primary:hover { background: #ed8936; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-secondary { background: #2d3748; color: #e2e8f0; }
    .btn-secondary:hover { background: #4a5568; }

    .btn-group { display: flex; gap: 0.8rem; flex-wrap: wrap; }

    .status {
      padding: 0.8rem 1rem;
      border-radius: 8px;
      margin-top: 1rem;
      font-size: 0.9rem;
      display: none;
    }

    .status.info { display: block; background: #2a4365; border: 1px solid #3182ce; }
    .status.success { display: block; background: #22543d; border: 1px solid #38a169; }
    .status.error { display: block; background: #742a2a; border: 1px solid #e53e3e; }

    .account-list, .zone-list { display: grid; gap: 0.5rem; margin-top: 1rem; }

    .account-item, .zone-item {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      padding: 0.8rem 1rem;
      background: #0f1117;
      border: 1px solid #2d3748;
      border-radius: 8px;
      cursor: pointer;
      transition: border-color 0.2s;
    }

    .account-item:hover, .zone-item:hover { border-color: #f6ad55; }
    .account-item.selected { border-color: #f6ad55; background: #2d2a1e; }
    .zone-item.selected { border-color: #f6ad55; background: #2d2a1e; }

    .account-item input[type="radio"] { accent-color: #f6ad55; width: 18px; height: 18px; }
    .zone-item input[type="checkbox"] { accent-color: #f6ad55; width: 18px; height: 18px; }

    .account-name, .zone-name { font-weight: 600; flex: 1; }
    .account-type { font-size: 0.8rem; color: #a0aec0; }
    .zone-status { font-size: 0.8rem; color: #68d391; }
    .zone-plan { font-size: 0.8rem; color: #a0aec0; }

    .result-area {
      background: #0f1117;
      border: 1px solid #2d3748;
      border-radius: 8px;
      padding: 1rem;
      margin-top: 1rem;
      max-height: 400px;
      overflow: auto;
      font-family: 'Fira Code', 'Cascadia Code', monospace;
      font-size: 0.85rem;
      white-space: pre-wrap;
      word-break: break-all;
      display: none;
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 1rem;
      margin-top: 1rem;
    }

    .stat-item {
      background: #0f1117;
      border: 1px solid #2d3748;
      border-radius: 8px;
      padding: 1rem;
      text-align: center;
    }

    .stat-value { font-size: 1.5rem; font-weight: 700; color: #f6ad55; }
    .stat-label { font-size: 0.8rem; color: #a0aec0; margin-top: 0.3rem; }

    .spinner {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid #2d3748;
      border-top-color: #f6ad55;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .input-wrapper { position: relative; }

    .token-toggle {
      position: absolute;
      right: 12px;
      top: 38%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: #a0aec0;
      cursor: pointer;
      font-size: 0.85rem;
    }

    .progress-bar {
      width: 100%;
      height: 6px;
      background: #2d3748;
      border-radius: 3px;
      margin-top: 0.5rem;
      overflow: hidden;
      display: none;
    }

    .progress-bar-fill {
      height: 100%;
      background: #f6ad55;
      border-radius: 3px;
      transition: width 0.3s ease;
      width: 0%;
    }

    .selected-account-badge {
      display: inline-block;
      background: #2d2a1e;
      border: 1px solid #f6ad55;
      border-radius: 6px;
      padding: 0.3rem 0.8rem;
      font-size: 0.85rem;
      color: #f6ad55;
      margin-bottom: 0.8rem;
    }

    .confirmed-zone-badge {
      display: inline-block;
      background: #22543d;
      border: 1px solid #38a169;
      border-radius: 6px;
      padding: 0.35rem 0.8rem;
      font-size: 0.85rem;
      color: #68d391;
    }

    .modal-overlay {
      display: none;
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      z-index: 1000;
      align-items: center;
      justify-content: center;
    }

    .modal-overlay.active {
      display: flex;
    }

    .modal {
      background: #1a1d2e;
      border: 1px solid #2d3748;
      border-radius: 12px;
      padding: 1.5rem;
      max-width: 480px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    }

    .modal h3 {
      color: #f6ad55;
      font-size: 1.1rem;
      margin-bottom: 1rem;
    }

    .modal-desc {
      color: #a0aec0;
      font-size: 0.9rem;
      margin-bottom: 0.8rem;
      line-height: 1.5;
    }

    .modal-items {
      background: #0f1117;
      border: 1px solid #2d3748;
      border-radius: 8px;
      padding: 0.8rem 1rem;
      margin-bottom: 1.2rem;
    }

    .modal-items ul {
      list-style: none;
      padding: 0;
    }

    .modal-items li {
      color: #e2e8f0;
      font-size: 0.85rem;
      padding: 0.3rem 0;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .modal-items li::before {
      content: '';
      display: inline-block;
      width: 6px;
      height: 6px;
      background: #f6ad55;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .modal-zone-info {
      color: #a0aec0;
      font-size: 0.8rem;
      margin-bottom: 1rem;
      padding: 0.5rem 0;
      border-top: 1px solid #2d3748;
    }

    .modal-buttons {
      display: flex;
      gap: 0.8rem;
      justify-content: flex-end;
    }

    .modal-buttons .btn { min-width: 100px; justify-content: center; }

    footer {
      text-align: center;
      padding: 2rem 0;
      color: #4a5568;
      font-size: 0.8rem;
    }

    /* Rollback-specific styles */
    .file-drop-zone {
      border: 2px dashed #2d3748;
      border-radius: 12px;
      padding: 2.5rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s;
      background: #0f1117;
    }
    .file-drop-zone:hover, .file-drop-zone.dragover {
      border-color: #f6ad55;
      background: #1a1d2e;
    }
    .file-drop-zone .drop-icon { font-size: 2.5rem; margin-bottom: 0.8rem; }
    .file-drop-zone .drop-text { color: #a0aec0; font-size: 0.9rem; }
    .file-drop-zone .drop-hint { color: #4a5568; font-size: 0.8rem; margin-top: 0.5rem; }

    .rollback-items {
      display: grid;
      gap: 0.6rem;
      margin-top: 1rem;
    }

    .rollback-item {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      padding: 0.8rem 1rem;
      background: #0f1117;
      border: 1px solid #2d3748;
      border-radius: 8px;
    }
    .rollback-item input[type="checkbox"] { accent-color: #f6ad55; width: 18px; height: 18px; }
    .rollback-item .item-name { font-weight: 600; flex: 1; }
    .rollback-item .item-count { font-size: 0.8rem; color: #a0aec0; }
    .rollback-item .item-warn { font-size: 0.75rem; color: #fc8181; }

    .rollback-log {
      background: #0f1117;
      border: 1px solid #2d3748;
      border-radius: 8px;
      padding: 1rem;
      margin-top: 1rem;
      max-height: 350px;
      overflow-y: auto;
      font-family: 'Fira Code', 'Cascadia Code', monospace;
      font-size: 0.82rem;
    }
    .rollback-log .log-entry { padding: 0.25rem 0; display: flex; gap: 0.5rem; }
    .rollback-log .log-ok { color: #68d391; }
    .rollback-log .log-fail { color: #fc8181; }
    .rollback-log .log-skip { color: #f6ad55; }
    .rollback-log .log-info { color: #a0aec0; }

    .btn-danger { background: #e53e3e; color: #fff; }
    .btn-danger:hover { background: #c53030; }
    .btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }

    .warning-box {
      background: #742a2a;
      border: 1px solid #e53e3e;
      border-radius: 8px;
      padding: 1rem;
      margin: 1rem 0;
      color: #feb2b2;
      font-size: 0.85rem;
      line-height: 1.5;
    }
    .warning-box strong { color: #fc8181; }

    @media (max-width: 768px) {
      .sidebar { width: 200px; min-width: 200px; }
      .main-content { margin-left: 200px; padding: 1rem; }
    }
  </style>
</head>
<body>
  <div class="app-layout">
    <!-- Sidebar Navigation -->
    <nav class="sidebar">
      <div class="sidebar-header">
        <h1>CF Config Tool</h1>
        <p>Backup &amp; Rollback</p>
      </div>

      <div class="nav-section">Connection</div>
      <div class="nav-item active" data-nav="token" onclick="navigateTo('token')">
        <span class="nav-icon">&#128273;</span> API Token
      </div>
      <div class="nav-item disabled" data-nav="account" onclick="navigateTo('account')">
        <span class="nav-icon">&#128100;</span> Account
      </div>
      <div class="nav-item disabled" data-nav="zone" onclick="navigateTo('zone')">
        <span class="nav-icon">&#127760;</span> Zone
      </div>

      <div class="nav-divider"></div>

      <div class="nav-section">Actions</div>
      <div class="nav-item disabled" data-nav="backup" onclick="navigateTo('backup')">
        <span class="nav-icon">&#128230;</span> Backup
      </div>
      <div class="nav-item disabled" data-nav="rollback" onclick="navigateTo('rollback')">
        <span class="nav-icon">&#128260;</span> Rollback
      </div>

      <div class="nav-divider"></div>
      <div style="padding:1rem 1.2rem;color:#4a5568;font-size:0.7rem;line-height:1.4;">
        Token is never stored on the server. All data stays in your browser.
      </div>
    </nav>

    <!-- Main Content Area -->
    <div class="main-content">

      <!-- View: Token -->
      <div class="view-section active" id="view-token">
        <header>
          <h1>API Token</h1>
          <p>Enter your Cloudflare API Token to start</p>
        </header>
        <div class="card">
          <label for="apiToken">Cloudflare API Token</label>
          <p style="color:#4a5568;font-size:0.78rem;margin-bottom:0.8rem;">
            Required permissions: Zone Read, DNS Read, Firewall Read, Spectrum Read<br>
            For Rollback: Zone Write, DNS Write, Firewall Write, Spectrum Write (additional)
          </p>
          <div class="input-wrapper">
            <input type="password" id="apiToken" placeholder="Enter your API Token">
            <button class="token-toggle" onclick="toggleToken()">Show</button>
          </div>
          <button class="btn btn-primary" onclick="loadAccounts()">Load Accounts</button>
          <div id="tokenStatus" class="status"></div>
        </div>
      </div>

      <!-- View: Account -->
      <div class="view-section" id="view-account">
        <header>
          <h1>Select Account</h1>
          <p>Choose an account to load its zones</p>
        </header>
        <div class="card">
          <div id="accountList" class="account-list"></div>
          <div id="accountStatus" class="status"></div>
        </div>
      </div>

      <!-- View: Zone -->
      <div class="view-section" id="view-zone">
        <header>
          <h1>Select Zones</h1>
          <p>Choose one or more zones to backup or rollback</p>
        </header>
        <div class="card">
          <div id="selectedAccountBadge" class="selected-account-badge"></div>
          <div style="display:flex;gap:0.5rem;margin-bottom:0.8rem;">
            <button class="btn btn-secondary" onclick="selectAllZones(true)">Select All</button>
            <button class="btn btn-secondary" onclick="selectAllZones(false)">Deselect All</button>
          </div>
          <div id="zoneList" class="zone-list"></div>
          <div style="margin-top:1rem;">
            <button class="btn btn-primary" onclick="confirmZoneSelection()">Confirm Selection</button>
          </div>
          <div id="zoneSelectionStatus" class="status"></div>
        </div>
      </div>

      <!-- View: Backup -->
      <div class="view-section" id="view-backup">
        <header>
          <h1>Backup</h1>
          <p>Export Cloudflare configuration as JSON, BIND, or XLSX</p>
        </header>

        <!-- Confirmed zones summary -->
        <div class="card" id="step-confirmed">
          <h2 style="color:#68d391;">Selected Zones</h2>
          <div id="confirmedZoneList" style="display:flex;flex-wrap:wrap;gap:0.5rem;"></div>
          <div style="margin-top:0.8rem;">
            <button class="btn btn-secondary" onclick="navigateTo('zone')">Edit Selection</button>
          </div>
        </div>

        <!-- Backup type buttons -->
        <div class="card">
          <h2>Run Backup</h2>
          <p style="color:#a0aec0;font-size:0.9rem;margin-bottom:1rem;">
            Choose backup type and download the result as a file.
          </p>
          <div class="btn-group">
            <button class="btn btn-primary" onclick="confirmBackup('full')">Full Backup</button>
            <button class="btn btn-secondary" onclick="confirmBackup('dns')">DNS (JSON)</button>
            <button class="btn btn-secondary" onclick="confirmBackup('dns-bind')">DNS (BIND)</button>
            <button class="btn btn-secondary" onclick="confirmBackup('settings')">Settings</button>
            <button class="btn btn-secondary" onclick="confirmBackup('security')">Security Rules</button>
            <button class="btn btn-secondary" onclick="confirmBackup('spectrum')">Spectrum</button>
          </div>
          <div id="backupStatus" class="status"></div>
          <div class="progress-bar" id="progressBar">
            <div class="progress-bar-fill" id="progressFill"></div>
          </div>
          <div id="backupStats" class="stats" style="display:none"></div>
        </div>

        <!-- Results -->
        <div class="card" id="step-result" style="display:none">
          <h2>Backup Results</h2>
          <div class="btn-group" id="downloadButtons"></div>
          <div id="resultArea" class="result-area"></div>
        </div>
      </div>

      <!-- View: Rollback -->
      <div class="view-section" id="view-rollback">
        <header>
          <h1>Rollback</h1>
          <p>Restore Cloudflare configuration from a backup file</p>
        </header>

        <!-- Confirmed zones for rollback -->
        <div class="card" id="rollback-zone-info">
          <h2 style="color:#68d391;">Target Zone</h2>
          <div id="rollbackZoneList" style="display:flex;flex-wrap:wrap;gap:0.5rem;"></div>
          <div style="margin-top:0.8rem;">
            <button class="btn btn-secondary" onclick="navigateTo('zone')">Change Zone</button>
          </div>
        </div>

        <!-- File Upload -->
        <div class="card" id="rollback-upload">
          <h2>Upload Backup File</h2>
          <div class="warning-box">
            <strong>Warning:</strong> Rollback will overwrite current Cloudflare settings with the backup data.
            Ensure your API Token has <strong>Write</strong> permissions for the target resources.
            This action cannot be undone automatically.
          </div>
          <div class="file-drop-zone" id="fileDropZone" onclick="document.getElementById('rollbackFileInput').click()">
            <div class="drop-icon">&#128193;</div>
            <div class="drop-text">Drag &amp; drop a backup JSON file here, or click to browse</div>
            <div class="drop-hint">Supports: Full Backup, DNS, Settings, Security, Spectrum JSON files</div>
          </div>
          <input type="file" id="rollbackFileInput" accept=".json" style="display:none" onchange="handleRollbackFile(this)">
          <div id="rollbackFileStatus" class="status"></div>
        </div>

        <!-- Parsed backup items -->
        <div class="card" id="rollback-items" style="display:none">
          <h2>Rollback Items</h2>
          <p style="color:#a0aec0;font-size:0.85rem;margin-bottom:0.8rem;">
            Select which items to restore from the backup file.
          </p>
          <div id="rollbackItemList" class="rollback-items"></div>
          <div style="margin-top:1.2rem;display:flex;gap:0.8rem;align-items:center;">
            <button class="btn btn-danger" id="rollbackExecuteBtn" onclick="confirmRollback()">Execute Rollback</button>
            <button class="btn btn-secondary" onclick="resetRollback()">Cancel</button>
          </div>
          <div id="rollbackStatus" class="status"></div>
          <div class="progress-bar" id="rollbackProgressBar">
            <div class="progress-bar-fill" id="rollbackProgressFill"></div>
          </div>
        </div>

        <!-- Rollback Results -->
        <div class="card" id="rollback-result" style="display:none">
          <h2>Rollback Results</h2>
          <div id="rollbackStats" class="stats"></div>
          <div id="rollbackLog" class="rollback-log"></div>
        </div>
      </div>

      <footer>
        Cloudflare Config Backup &amp; Rollback Tool &mdash; Powered by Cloudflare Workers
      </footer>
    </div>
  </div>

  <!-- Backup Confirm Modal -->
  <div class="modal-overlay" id="backupModal">
    <div class="modal">
      <h3 id="modalTitle"></h3>
      <div class="modal-desc" id="modalDesc"></div>
      <div class="modal-items" id="modalItems"></div>
      <div class="modal-zone-info" id="modalZoneInfo"></div>
      <div class="modal-buttons">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" id="modalConfirmBtn" onclick="executeBackup()">Run Backup</button>
      </div>
    </div>
  </div>

  <!-- Rollback Confirm Modal -->
  <div class="modal-overlay" id="rollbackModal">
    <div class="modal">
      <h3 style="color:#fc8181;" id="rollbackModalTitle">Confirm Rollback</h3>
      <div class="modal-desc" id="rollbackModalDesc"></div>
      <div class="modal-items" id="rollbackModalItems" style="border-color:#e53e3e;"></div>
      <div class="warning-box" style="margin-bottom:1rem;">
        <strong>This will overwrite current settings.</strong><br>
        It is recommended to run a backup before proceeding.
      </div>
      <div class="modal-buttons">
        <button class="btn btn-secondary" onclick="closeRollbackModal()">Cancel</button>
        <button class="btn btn-danger" onclick="executeRollback()">Confirm Rollback</button>
      </div>
    </div>
  </div>

  <script>
    var currentToken = '';
    var accounts = [];
    var selectedAccountId = '';
    var selectedAccountName = '';
    var zones = [];
    var backupResults = {};
    var currentView = 'token';
    var rollbackData = null;

    // ─── Sidebar Navigation ───

    function navigateTo(view) {
      // Don't navigate to disabled items
      var navItem = document.querySelector('.nav-item[data-nav="' + view + '"]');
      if (navItem && navItem.classList.contains('disabled')) return;

      currentView = view;

      // Update nav active state
      var items = document.querySelectorAll('.nav-item');
      for (var i = 0; i < items.length; i++) items[i].classList.remove('active');
      if (navItem) navItem.classList.add('active');

      // Show corresponding view
      var views = document.querySelectorAll('.view-section');
      for (var j = 0; j < views.length; j++) views[j].classList.remove('active');
      var targetView = document.getElementById('view-' + view);
      if (targetView) targetView.classList.add('active');

      // Refresh zone badges in backup/rollback views
      if (view === 'backup' || view === 'rollback') {
        refreshZoneBadges();
      }
    }

    function updateNavState() {
      var hasToken = !!currentToken;
      var hasAccount = !!selectedAccountId;
      var hasZones = confirmedZones.length > 0;

      setNavEnabled('account', hasToken);
      setNavEnabled('zone', hasAccount);
      setNavEnabled('backup', hasZones);
      setNavEnabled('rollback', hasZones);

      // Update check marks
      setNavCheck('token', hasToken);
      setNavCheck('account', hasAccount);
      setNavCheck('zone', hasZones);
    }

    function setNavEnabled(nav, enabled) {
      var item = document.querySelector('.nav-item[data-nav="' + nav + '"]');
      if (!item) return;
      if (enabled) { item.classList.remove('disabled'); }
      else { item.classList.add('disabled'); }
    }

    function setNavCheck(nav, checked) {
      var item = document.querySelector('.nav-item[data-nav="' + nav + '"]');
      if (!item) return;
      var existing = item.querySelector('.nav-check');
      if (checked && !existing) {
        var span = document.createElement('span');
        span.className = 'nav-check';
        span.textContent = '\\u2713';
        item.appendChild(span);
      } else if (!checked && existing) {
        existing.remove();
      }
    }

    function refreshZoneBadges() {
      var containers = ['confirmedZoneList', 'rollbackZoneList'];
      for (var c = 0; c < containers.length; c++) {
        var el = document.getElementById(containers[c]);
        if (!el) continue;
        var html = '';
        for (var i = 0; i < confirmedZones.length; i++) {
          html += '<span class="confirmed-zone-badge">' + confirmedZones[i].name + '</span>';
        }
        el.innerHTML = html;
      }
    }

    function toggleToken() {
      var input = document.getElementById('apiToken');
      var btn = input.parentElement.querySelector('.token-toggle');
      if (input.type === 'password') {
        input.type = 'text';
        btn.textContent = 'Hide';
      } else {
        input.type = 'password';
        btn.textContent = 'Show';
      }
    }

    function setStatus(id, type, message) {
      var el = document.getElementById(id);
      el.className = 'status ' + type;
      el.innerHTML = message;
    }

    function hideStatus(id) {
      var el = document.getElementById(id);
      el.className = 'status';
      el.innerHTML = '';
    }

    function setProgress(current, total) {
      var bar = document.getElementById('progressBar');
      var fill = document.getElementById('progressFill');
      bar.style.display = 'block';
      fill.style.width = Math.round((current / total) * 100) + '%';
    }

    function hideProgress() {
      document.getElementById('progressBar').style.display = 'none';
    }

    async function apiCall(path, method, body) {
      var opts = {
        method: method || 'GET',
        headers: {
          'Authorization': 'Bearer ' + currentToken,
          'Content-Type': 'application/json',
        },
      };
      if (body) opts.body = JSON.stringify(body);

      var res = await fetch(path, opts);
      var ct = res.headers.get('Content-Type') || '';
      if (ct.includes('text/plain')) return res.text();
      return res.json();
    }

    // ─── Step 1: Load Accounts ───

    async function loadAccounts() {
      currentToken = document.getElementById('apiToken').value.trim();
      if (!currentToken) {
        setStatus('tokenStatus', 'error', 'Please enter your API Token.');
        return;
      }

      setStatus('tokenStatus', 'info', '<span class="spinner"></span> Loading accounts...');

      // Reset state
      selectedAccountId = '';
      selectedAccountName = '';
      confirmedZones = [];
      updateNavState();

      try {
        var data = await apiCall('/api/accounts');
        if (data.error) {
          setStatus('tokenStatus', 'error', 'Error: ' + data.error);
          return;
        }

        accounts = data.accounts;

        if (accounts.length === 0) {
          setStatus('tokenStatus', 'error', 'No accounts found for this token.');
          return;
        }

        setStatus('tokenStatus', 'success', 'Found ' + accounts.length + ' account(s). Select an account from the sidebar.');
        renderAccounts();
        updateNavState();
        navigateTo('account');
      } catch (err) {
        setStatus('tokenStatus', 'error', 'Connection failed: ' + err.message);
      }
    }

    function renderAccounts() {
      var container = document.getElementById('accountList');
      container.innerHTML = '';
      for (var i = 0; i < accounts.length; i++) {
        var acc = accounts[i];
        var item = document.createElement('label');
        item.className = 'account-item';
        item.innerHTML =
          '<input type="radio" name="account" data-account-id="' + acc.id + '" data-account-name="' + acc.name + '" onchange="selectAccount(this)">' +
          '<span class="account-name">' + acc.name + '</span>' +
          '<span class="account-type">' + (acc.type || '') + '</span>';
        container.appendChild(item);
      }
    }

    // ─── Step 2: Select Account → Load Zones ───

    async function selectAccount(radio) {
      selectedAccountId = radio.dataset.accountId;
      selectedAccountName = radio.dataset.accountName;

      // Highlight selected
      var items = document.querySelectorAll('.account-item');
      for (var i = 0; i < items.length; i++) items[i].classList.remove('selected');
      radio.closest('.account-item').classList.add('selected');

      // Reset zones
      confirmedZones = [];
      updateNavState();

      setStatus('accountStatus', 'info', '<span class="spinner"></span> Loading zones for "' + selectedAccountName + '"...');

      try {
        var data = await apiCall('/api/zones?accountId=' + encodeURIComponent(selectedAccountId));
        if (data.error) {
          setStatus('accountStatus', 'error', 'Error: ' + data.error);
          return;
        }

        zones = data.zones;

        if (zones.length === 0) {
          setStatus('accountStatus', 'error', 'No zones found in "' + selectedAccountName + '".');
          return;
        }

        setStatus('accountStatus', 'success', 'Found ' + zones.length + ' zone(s). Select zones to proceed.');

        document.getElementById('selectedAccountBadge').textContent = selectedAccountName;
        renderZones();
        updateNavState();
        navigateTo('zone');
      } catch (err) {
        setStatus('accountStatus', 'error', 'Failed to load zones: ' + err.message);
      }
    }

    function renderZones() {
      var container = document.getElementById('zoneList');
      container.innerHTML = '';
      for (var i = 0; i < zones.length; i++) {
        var z = zones[i];
        var statusColor = z.status === 'active' ? '#68d391' : '#fc8181';
        var label = document.createElement('label');
        label.className = 'zone-item';
        label.innerHTML =
          '<input type="checkbox" data-zone-id="' + z.id + '" data-zone-name="' + z.name + '">' +
          '<span class="zone-name">' + z.name + '</span>' +
          '<span class="zone-status" style="color:' + statusColor + '">' + z.status + '</span>' +
          '<span class="zone-plan">' + z.plan + '</span>';
        container.appendChild(label);
      }
    }

    var confirmedZones = [];

    function selectAllZones(checked) {
      var boxes = document.querySelectorAll('#zoneList input[type="checkbox"]');
      for (var i = 0; i < boxes.length; i++) boxes[i].checked = checked;
    }

    function confirmZoneSelection() {
      var selected = getSelectedZones();
      if (selected.length === 0) {
        setStatus('zoneSelectionStatus', 'error', 'Please select at least one zone.');
        return;
      }

      confirmedZones = selected;
      hideStatus('zoneSelectionStatus');
      updateNavState();
      navigateTo('backup');
    }

    function getSelectedZones() {
      var boxes = document.querySelectorAll('#zoneList input[type="checkbox"]:checked');
      var result = [];
      for (var i = 0; i < boxes.length; i++) {
        result.push({ id: boxes[i].dataset.zoneId, name: boxes[i].dataset.zoneName });
      }
      return result;
    }

    // ─── Step 4: Backup Confirm Modal ───

    var pendingBackupType = '';
    var lastBackupType = '';

    var backupInfo = {
      full: {
        title: 'Full Backup',
        desc: 'All configuration data will be backed up at once.',
        items: [
          'DNS Records (JSON format)',
          'DNS Records (BIND format)',
          'Zone Settings (SSL, Caching, Security Level, etc.)',
          'Security Rules (WAF Rulesets, Firewall Rules, IP Access Rules, Rate Limits, Page Rules)',
          'Spectrum Apps',
        ],
      },
      dns: {
        title: 'DNS Backup (JSON)',
        desc: 'All DNS records for the selected zones will be exported in JSON format.',
        items: [
          'A, AAAA, CNAME, MX, TXT, NS, SRV, etc.',
          'Record name, content, TTL, proxy status',
          'Priority (MX/SRV) and comments',
        ],
      },
      'dns-bind': {
        title: 'DNS Backup (BIND)',
        desc: 'DNS records will be exported in standard BIND zone file format.',
        items: [
          'BIND zone file format (RFC 1035)',
          'Compatible with BIND, PowerDNS, etc.',
          'Plain text file download per zone',
        ],
      },
      settings: {
        title: 'Settings Backup',
        desc: 'Zone-level configuration settings will be backed up.',
        items: [
          'SSL/TLS mode and settings',
          'Caching level and TTL',
          'Security level and challenge passage',
          'Minification, Polish, Rocket Loader',
          'HTTP/2, HTTP/3, WebSocket settings',
          'All other zone settings',
        ],
      },
      security: {
        title: 'Security Rules Backup',
        desc: 'All security-related rules and configurations will be backed up.',
        items: [
          'WAF Rulesets (custom rules per phase)',
          'Firewall Rules (legacy)',
          'IP Access Rules (allow/block/challenge)',
          'Rate Limiting Rules',
          'Page Rules',
        ],
      },
      spectrum: {
        title: 'Spectrum Backup',
        desc: 'Spectrum application configurations will be backed up.',
        items: [
          'TCP/UDP proxy applications',
          'Origin server configurations',
          'Protocol and port settings',
          'IP Firewall, Proxy Protocol, TLS settings',
        ],
      },
    };

    function confirmBackup(type) {
      if (confirmedZones.length === 0) {
        setStatus('backupStatus', 'error', 'No zones confirmed. Please go back and confirm zone selection.');
        return;
      }

      pendingBackupType = type;
      var info = backupInfo[type];

      document.getElementById('modalTitle').textContent = info.title;
      document.getElementById('modalDesc').textContent = info.desc;

      var itemsHtml = '<ul>';
      for (var i = 0; i < info.items.length; i++) {
        itemsHtml += '<li>' + info.items[i] + '</li>';
      }
      itemsHtml += '</ul>';
      document.getElementById('modalItems').innerHTML = itemsHtml;

      var zoneNames = [];
      for (var j = 0; j < confirmedZones.length; j++) zoneNames.push(confirmedZones[j].name);
      document.getElementById('modalZoneInfo').textContent =
        'Target: ' + confirmedZones.length + ' zone(s) — ' + zoneNames.join(', ');

      document.getElementById('backupModal').classList.add('active');
    }

    function closeModal() {
      document.getElementById('backupModal').classList.remove('active');
      pendingBackupType = '';
    }

    function executeBackup() {
      var type = pendingBackupType;
      closeModal();
      if (type) {
        runBackup(type);
      }
    }

    // ─── Run Backup ───

    async function runBackup(type) {
      lastBackupType = type;
      var selected = confirmedZones;
      if (selected.length === 0) {
        setStatus('backupStatus', 'error', 'No zones confirmed.');
        return;
      }

      var typeLabels = {
        full: 'Full Backup',
        dns: 'DNS (JSON)',
        'dns-bind': 'DNS (BIND)',
        settings: 'Settings',
        security: 'Security Rules',
        spectrum: 'Spectrum',
      };

      setStatus('backupStatus', 'info',
        '<span class="spinner"></span> Running ' + typeLabels[type] + ' for ' + selected.length + ' zone(s)...');

      document.getElementById('step-result').style.display = 'none';
      document.getElementById('backupStats').style.display = 'none';

      backupResults = {};
      var totalDns = 0, totalSettings = 0, totalSecurity = 0, totalSpectrum = 0;

      try {
        for (var i = 0; i < selected.length; i++) {
          var zone = selected[i];
          setProgress(i + 1, selected.length);

          var endpoint = '/api/backup/' + type;

          if (type === 'dns-bind') {
            var text = await apiCall(endpoint, 'POST', { zoneId: zone.id });
            if (typeof text === 'string') {
              backupResults[zone.name] = { bind: text };
            } else {
              backupResults[zone.name] = { error: text.error || 'Unknown error' };
            }
          } else {
            var data = await apiCall(endpoint, 'POST', { zoneId: zone.id });
            if (data.error) {
              backupResults[zone.name] = { error: data.error };
              continue;
            }
            backupResults[zone.name] = data;

            if (data.dns) totalDns += data.dns.record_count || 0;
            if (data.record_count) totalDns += data.record_count;

            if (data.settings) totalSettings += data.settings.setting_count || 0;
            if (data.setting_count) totalSettings += data.setting_count;

            if (data.security) {
              var sec = data.security;
              totalSecurity += (sec.waf_rulesets ? sec.waf_rulesets.count : 0)
                + (sec.firewall_rules ? sec.firewall_rules.count : 0)
                + (sec.ip_access_rules ? sec.ip_access_rules.count : 0)
                + (sec.rate_limits ? sec.rate_limits.count : 0)
                + (sec.page_rules ? sec.page_rules.count : 0);
            }

            if (data.spectrum) totalSpectrum += data.spectrum.app_count || 0;
            if (data.spectrum_app_count) totalSpectrum += data.spectrum_app_count;
          }
        }

        hideProgress();
        setStatus('backupStatus', 'success', 'Backup completed for ' + selected.length + ' zone(s) in "' + selectedAccountName + '"!');
        showStats(selected.length, totalDns, totalSettings, totalSecurity, totalSpectrum, type);
        showResults(type);
      } catch (err) {
        hideProgress();
        setStatus('backupStatus', 'error', 'Backup failed: ' + err.message);
      }
    }

    function showStats(zoneCount, dnsCount, settingsCount, securityCount, spectrumCount, type) {
      var container = document.getElementById('backupStats');
      var html = '<div class="stat-item"><div class="stat-value">' + zoneCount + '</div><div class="stat-label">Zones</div></div>';

      if (type === 'dns' || type === 'dns-bind' || type === 'full') {
        html += '<div class="stat-item"><div class="stat-value">' + dnsCount + '</div><div class="stat-label">DNS Records</div></div>';
      }
      if (type === 'settings' || type === 'full') {
        html += '<div class="stat-item"><div class="stat-value">' + settingsCount + '</div><div class="stat-label">Settings</div></div>';
      }
      if (type === 'security' || type === 'full') {
        html += '<div class="stat-item"><div class="stat-value">' + securityCount + '</div><div class="stat-label">Security Rules</div></div>';
      }
      if (type === 'spectrum' || type === 'full') {
        html += '<div class="stat-item"><div class="stat-value">' + spectrumCount + '</div><div class="stat-label">Spectrum Apps</div></div>';
      }

      container.innerHTML = html;
      container.style.display = 'grid';
    }

    function showResults(type) {
      var resultCard = document.getElementById('step-result');
      var resultArea = document.getElementById('resultArea');
      var downloadBtns = document.getElementById('downloadButtons');
      resultCard.style.display = 'block';

      var preview;
      if (type === 'dns-bind') {
        var parts = [];
        var keys = Object.keys(backupResults);
        for (var i = 0; i < keys.length; i++) {
          var name = keys[i];
          var d = backupResults[name];
          parts.push('--- ' + name + ' ---\\n' + (d.bind || d.error || ''));
        }
        preview = parts.join('\\n\\n');
      } else {
        preview = JSON.stringify(backupResults, null, 2);
      }

      resultArea.textContent = preview;
      resultArea.style.display = 'block';

      var ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      var btnsHtml = '';

      if (type === 'dns-bind') {
        var bKeys = Object.keys(backupResults);
        for (var j = 0; j < bKeys.length; j++) {
          if (backupResults[bKeys[j]].bind) {
            btnsHtml += '<button class="btn btn-secondary" data-zone="' + bKeys[j] + '" data-ts="' + ts + '" data-type="bind" onclick="handleDownload(this)">Download ' + bKeys[j] + '.txt</button>';
          }
        }
      } else {
        btnsHtml += '<button class="btn btn-primary" data-ts="' + ts + '" data-type="all-json" onclick="handleDownload(this)">Download All (JSON)</button>';
        btnsHtml += '<button class="btn btn-primary" style="background:#38a169;" data-ts="' + ts + '" data-type="all-xlsx" onclick="handleDownload(this)">Download All (XLSX)</button>';
        var aKeys = Object.keys(backupResults);
        for (var k = 0; k < aKeys.length; k++) {
          btnsHtml += '<button class="btn btn-secondary" data-zone="' + aKeys[k] + '" data-ts="' + ts + '" data-type="zone-json" onclick="handleDownload(this)">Download ' + aKeys[k] + '</button>';
          btnsHtml += '<button class="btn btn-secondary" style="border:1px solid #38a169;color:#68d391;" data-zone="' + aKeys[k] + '" data-ts="' + ts + '" data-type="zone-xlsx" onclick="handleDownload(this)">' + aKeys[k] + ' (XLSX)</button>';
        }
      }

      downloadBtns.innerHTML = btnsHtml;
    }

    function handleDownload(btn) {
      var ts = btn.dataset.ts;
      var dlType = btn.dataset.type;
      var zoneName = btn.dataset.zone;

      if (dlType === 'bind') {
        downloadFile(zoneName + '_dns_' + ts + '.txt', backupResults[zoneName].bind, 'text/plain');
      } else if (dlType === 'all-json') {
        downloadFile('cf_backup_' + selectedAccountName + '_' + ts + '.json', JSON.stringify(backupResults, null, 2), 'application/json');
      } else if (dlType === 'zone-json') {
        downloadFile(zoneName + '_' + ts + '.json', JSON.stringify(backupResults[zoneName], null, 2), 'application/json');
      } else if (dlType === 'all-xlsx') {
        ensureXlsx(function() { convertAllToXlsx(backupResults, lastBackupType, selectedAccountName); });
      } else if (dlType === 'zone-xlsx') {
        ensureXlsx(function() { convertToXlsx(backupResults[zoneName], lastBackupType, zoneName); });
      }
    }

    function ensureXlsx(callback) {
      if (typeof XLSX !== 'undefined') { callback(); return; }

      // Try loading dynamically one more time
      var cdns = [
        'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
        'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js',
        'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'
      ];
      var i = 0;
      setStatus('backupStatus', 'info', '<span class="spinner"></span> Loading XLSX library...');

      function tryNext() {
        if (i >= cdns.length) {
          setStatus('backupStatus', 'error',
            'XLSX library load failed. All CDN sources are blocked or unreachable.<br>' +
            '<b>Possible causes:</b> Corporate firewall, proxy, or network restriction.<br>' +
            'Try: (1) Open browser DevTools (F12) → Console for details. ' +
            '(2) Download JSON and convert to Excel manually.');
          return;
        }
        var s = document.createElement('script');
        s.src = cdns[i];
        s.onload = function() {
          hideStatus('backupStatus');
          callback();
        };
        s.onerror = function() { i++; tryNext(); };
        document.head.appendChild(s);
      }
      tryNext();
    }

    function downloadFile(filename, content, mimeType) {
      var blob = new Blob([content], { type: mimeType });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }

    // ─── Rollback Functions ───

    function handleRollbackFile(input) {
      var file = input.files[0];
      if (!file) return;

      var reader = new FileReader();
      reader.onload = function(e) {
        try {
          rollbackData = JSON.parse(e.target.result);
          setStatus('rollbackFileStatus', 'success', 'Loaded: ' + file.name + ' (' + (file.size / 1024).toFixed(1) + ' KB)');
          parseRollbackItems();
        } catch (err) {
          setStatus('rollbackFileStatus', 'error', 'Invalid JSON file: ' + err.message);
          rollbackData = null;
        }
      };
      reader.readAsText(file);
    }

    // Drag & drop support
    document.addEventListener('DOMContentLoaded', function() {
      var dropZone = document.getElementById('fileDropZone');
      if (!dropZone) return;
      dropZone.addEventListener('dragover', function(e) { e.preventDefault(); dropZone.classList.add('dragover'); });
      dropZone.addEventListener('dragleave', function() { dropZone.classList.remove('dragover'); });
      dropZone.addEventListener('drop', function(e) {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        var file = e.dataTransfer.files[0];
        if (file && file.name.endsWith('.json')) {
          var input = document.getElementById('rollbackFileInput');
          var dt = new DataTransfer();
          dt.items.add(file);
          input.files = dt.files;
          handleRollbackFile(input);
        } else {
          setStatus('rollbackFileStatus', 'error', 'Please upload a .json file.');
        }
      });
    });

    function parseRollbackItems() {
      if (!rollbackData) return;
      var container = document.getElementById('rollbackItemList');
      var html = '';
      var items = [];

      // Detect what's in the backup
      if (rollbackData.dns && rollbackData.dns.records) {
        items.push({ key: 'dns', label: 'DNS Records', count: rollbackData.dns.record_count || rollbackData.dns.records.length, warn: '' });
      } else if (rollbackData.records && rollbackData.record_count !== undefined) {
        items.push({ key: 'dns', label: 'DNS Records', count: rollbackData.record_count, warn: '' });
      }

      if (rollbackData.dns && rollbackData.dns.bind_format) {
        items.push({ key: 'dns-bind', label: 'DNS (BIND Import)', count: 1, warn: 'Overwrites all DNS records' });
      }

      if (rollbackData.settings) {
        var settingsObj = rollbackData.settings.settings || rollbackData.settings;
        var settingCount = rollbackData.settings.setting_count || Object.keys(settingsObj).length;
        items.push({ key: 'settings', label: 'Zone Settings', count: settingCount, warn: 'Editable settings only' });
      }

      if (rollbackData.security) {
        var sec = rollbackData.security;
        if (sec.waf_rulesets && sec.waf_rulesets.count > 0) {
          items.push({ key: 'waf', label: 'WAF Rulesets', count: sec.waf_rulesets.count, warn: 'Replaces entire ruleset' });
        }
        if (sec.ip_access_rules && sec.ip_access_rules.count > 0) {
          items.push({ key: 'ip-access', label: 'IP Access Rules', count: sec.ip_access_rules.count, warn: '' });
        }
        if (sec.page_rules && sec.page_rules.count > 0) {
          items.push({ key: 'page-rules', label: 'Page Rules', count: sec.page_rules.count, warn: '' });
        }
      }

      if (rollbackData.spectrum && rollbackData.spectrum.apps && rollbackData.spectrum.apps.length > 0) {
        items.push({ key: 'spectrum', label: 'Spectrum Apps', count: rollbackData.spectrum.app_count || rollbackData.spectrum.apps.length, warn: '' });
      } else if (rollbackData.spectrum_apps && rollbackData.spectrum_apps.length > 0) {
        items.push({ key: 'spectrum', label: 'Spectrum Apps', count: rollbackData.spectrum_app_count || rollbackData.spectrum_apps.length, warn: '' });
      }

      if (items.length === 0) {
        setStatus('rollbackFileStatus', 'error', 'No restorable items found in the backup file.');
        return;
      }

      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        html += '<label class="rollback-item">' +
          '<input type="checkbox" checked data-rollback-key="' + it.key + '">' +
          '<span class="item-name">' + it.label + '</span>' +
          '<span class="item-count">' + it.count + ' items</span>' +
          (it.warn ? '<span class="item-warn">' + it.warn + '</span>' : '') +
          '</label>';
      }

      container.innerHTML = html;
      document.getElementById('rollback-items').style.display = 'block';
    }

    function getSelectedRollbackItems() {
      var checks = document.querySelectorAll('#rollbackItemList input[type="checkbox"]:checked');
      var keys = [];
      for (var i = 0; i < checks.length; i++) keys.push(checks[i].dataset.rollbackKey);
      return keys;
    }

    function confirmRollback() {
      var selectedItems = getSelectedRollbackItems();
      if (selectedItems.length === 0) {
        setStatus('rollbackStatus', 'error', 'Please select at least one item to rollback.');
        return;
      }

      var labels = [];
      var checks = document.querySelectorAll('#rollbackItemList input[type="checkbox"]:checked');
      for (var i = 0; i < checks.length; i++) {
        labels.push(checks[i].closest('.rollback-item').querySelector('.item-name').textContent);
      }

      document.getElementById('rollbackModalDesc').textContent =
        'The following items will be restored to ' + confirmedZones.map(function(z) { return z.name; }).join(', ') + ':';

      var itemsHtml = '<ul>';
      for (var j = 0; j < labels.length; j++) {
        itemsHtml += '<li>' + labels[j] + '</li>';
      }
      itemsHtml += '</ul>';
      document.getElementById('rollbackModalItems').innerHTML = itemsHtml;

      document.getElementById('rollbackModal').classList.add('active');
    }

    function closeRollbackModal() {
      document.getElementById('rollbackModal').classList.remove('active');
    }

    function resetRollback() {
      rollbackData = null;
      document.getElementById('rollback-items').style.display = 'none';
      document.getElementById('rollback-result').style.display = 'none';
      document.getElementById('rollbackFileInput').value = '';
      hideStatus('rollbackFileStatus');
      hideStatus('rollbackStatus');
    }

    var rollbackLog = [];

    function addRollbackLog(type, message) {
      rollbackLog.push({ type: type, message: message });
      var logEl = document.getElementById('rollbackLog');
      logEl.innerHTML += '<div class="log-entry"><span class="log-' + type + '">[' + type.toUpperCase() + ']</span> ' + message + '</div>';
      logEl.scrollTop = logEl.scrollHeight;
    }

    async function executeRollback() {
      closeRollbackModal();

      var selectedItems = getSelectedRollbackItems();
      if (selectedItems.length === 0) return;

      rollbackLog = [];
      document.getElementById('rollbackLog').innerHTML = '';
      document.getElementById('rollback-result').style.display = 'block';
      document.getElementById('rollbackExecuteBtn').disabled = true;

      var bar = document.getElementById('rollbackProgressBar');
      var fill = document.getElementById('rollbackProgressFill');
      bar.style.display = 'block';

      setStatus('rollbackStatus', 'info', '<span class="spinner"></span> Running rollback...');

      var totalSteps = confirmedZones.length * selectedItems.length;
      var currentStep = 0;
      var successCount = 0;
      var failCount = 0;
      var skipCount = 0;

      for (var z = 0; z < confirmedZones.length; z++) {
        var zone = confirmedZones[z];
        addRollbackLog('info', '--- Zone: ' + zone.name + ' (' + zone.id + ') ---');

        for (var i = 0; i < selectedItems.length; i++) {
          var itemKey = selectedItems[i];
          currentStep++;
          fill.style.width = Math.round((currentStep / totalSteps) * 100) + '%';

          try {
            var result = await apiCall('/api/rollback/' + itemKey, 'POST', {
              zoneId: zone.id,
              backupData: rollbackData
            });

            if (result.error) {
              addRollbackLog('fail', itemKey + ': ' + result.error);
              failCount++;
            } else {
              var msg = itemKey + ': ';
              if (result.success_count !== undefined) {
                msg += result.success_count + ' succeeded';
                if (result.fail_count > 0) msg += ', ' + result.fail_count + ' failed';
                if (result.skip_count > 0) msg += ', ' + result.skip_count + ' skipped';
              } else {
                msg += 'OK';
              }
              addRollbackLog('ok', msg);
              successCount++;

              // Log individual failures if present
              if (result.errors && result.errors.length > 0) {
                for (var e = 0; e < result.errors.length; e++) {
                  addRollbackLog('fail', '  ' + result.errors[e]);
                }
              }
              if (result.skipped && result.skipped.length > 0) {
                for (var s = 0; s < result.skipped.length; s++) {
                  addRollbackLog('skip', '  Skipped: ' + result.skipped[s]);
                }
              }
            }
          } catch (err) {
            addRollbackLog('fail', itemKey + ': ' + err.message);
            failCount++;
          }
        }
      }

      bar.style.display = 'none';
      document.getElementById('rollbackExecuteBtn').disabled = false;

      var statsHtml = '<div class="stat-item"><div class="stat-value">' + confirmedZones.length + '</div><div class="stat-label">Zones</div></div>' +
        '<div class="stat-item"><div class="stat-value" style="color:#68d391;">' + successCount + '</div><div class="stat-label">Succeeded</div></div>' +
        '<div class="stat-item"><div class="stat-value" style="color:#fc8181;">' + failCount + '</div><div class="stat-label">Failed</div></div>';
      document.getElementById('rollbackStats').innerHTML = statsHtml;
      document.getElementById('rollbackStats').style.display = 'grid';

      if (failCount === 0) {
        setStatus('rollbackStatus', 'success', 'Rollback completed successfully!');
      } else {
        setStatus('rollbackStatus', 'error', 'Rollback completed with ' + failCount + ' failure(s). Check the log below.');
      }
    }

    // ─── XLSX Export Functions ───

    // Dashboard location mapping for Settings categories
    var CATEGORY_DASHBOARD_MAP = {
      'SSL/TLS': 'SSL/TLS > Overview, Edge Certificates',
      'Security': 'Security > Settings',
      'Speed': 'Speed > Optimization',
      'Caching': 'Caching > Configuration',
      'Network': 'Network',
      'Traffic': 'Traffic',
      'Other': '(확인 필요 - 신규 설정)'
    };

    // Dashboard location mapping for security sheet types
    var SECURITY_DASHBOARD_MAP = {
      'WAF': 'Security > WAF > Custom rules',
      'FW Rules': 'Security > WAF (레거시)',
      'IP Access': 'Security > WAF > Tools > IP Access Rules',
      'Rate Limit': 'Security > WAF (레거시)',
      'Page Rules': 'Rules > Page Rules'
    };

    // Rollback Guide data for each backup type
    var ROLLBACK_GUIDE_DATA = {
      'DNS Records': {
        dashboard: 'DNS > Records',
        method: '수동 추가/수정 또는 DNS > Records > Import (BIND 포맷)',
        api: 'POST /zones/{zoneId}/dns_records 또는 Import API',
        notes: 'BIND 포맷 백업 파일로 일괄 복원 가능'
      },
      'Settings': {
        dashboard: 'SSL/TLS, Security, Speed, Caching, Network, Traffic 각 메뉴',
        method: '각 카테고리 대시보드 메뉴에서 개별 설정값 수동 변경',
        api: 'PATCH /zones/{zoneId}/settings/{setting_id}',
        notes: 'Editable=No 항목은 변경 불가 (Read-only)'
      },
      'WAF': {
        dashboard: 'Security > WAF > Custom rules',
        method: 'Rulesets API로 phase별 규칙 일괄 복원',
        api: 'PUT /zones/{zoneId}/rulesets/{rulesetId}',
        notes: 'phase: http_request_firewall_custom, http_ratelimit 등'
      },
      'FW Rules': {
        dashboard: 'Security > WAF (레거시)',
        method: '신규 WAF Custom Rules로 마이그레이션 권장',
        api: '레거시 - 마이그레이션 필요',
        notes: 'Cloudflare에서 레거시 방화벽 규칙 지원 종료 예정'
      },
      'IP Access': {
        dashboard: 'Security > WAF > Tools > IP Access Rules',
        method: 'IP/CIDR 단위 allow/block/challenge 규칙 개별 추가',
        api: 'POST /zones/{zoneId}/firewall/access_rules/rules',
        notes: '각 규칙을 개별적으로 추가해야 함'
      },
      'Rate Limit': {
        dashboard: 'Security > WAF (레거시)',
        method: '신규 WAF Custom Rules의 Rate limiting 규칙 사용 권장',
        api: '레거시 - 마이그레이션 필요',
        notes: 'Cloudflare에서 레거시 Rate Limiting 지원 종료 예정'
      },
      'Page Rules': {
        dashboard: 'Rules > Page Rules',
        method: 'URL 패턴별 규칙 개별 추가',
        api: 'POST /zones/{zoneId}/pagerules',
        notes: 'Free 플랜 최대 3개, Enterprise 최대 125개'
      },
      'Spectrum Apps': {
        dashboard: 'Spectrum',
        method: 'Spectrum > Create Application에서 수동 재생성',
        api: 'POST /zones/{zoneId}/spectrum/apps',
        notes: 'TCP/UDP 프록시 앱 설정'
      }
    };

    function addRollbackGuideSheet(wb, type) {
      var guideRows = [];
      var sheetMap = {
        full: ['DNS Records', 'Settings', 'WAF', 'FW Rules', 'IP Access', 'Rate Limit', 'Page Rules', 'Spectrum Apps'],
        dns: ['DNS Records'],
        settings: ['Settings'],
        security: ['WAF', 'FW Rules', 'IP Access', 'Rate Limit', 'Page Rules'],
        spectrum: ['Spectrum Apps']
      };

      var sheets = sheetMap[type] || sheetMap.full;
      for (var i = 0; i < sheets.length; i++) {
        var info = ROLLBACK_GUIDE_DATA[sheets[i]];
        if (!info) continue;
        guideRows.push({
          'Sheet Name': sheets[i],
          'Cloudflare Dashboard Location': info.dashboard,
          'Rollback Method': info.method,
          'API Endpoint': info.api,
          'Notes': info.notes
        });
      }

      if (guideRows.length === 0) return;

      var ws = XLSX.utils.json_to_sheet(guideRows);
      ws['!cols'] = [
        { wch: 16 }, { wch: 42 }, { wch: 48 }, { wch: 45 }, { wch: 45 }
      ];
      XLSX.utils.book_append_sheet(wb, ws, safeSheetName(wb, 'Rollback Guide'));
    }

    function shortenZoneName(name, maxLen) {
      maxLen = maxLen || 20;
      if (name.length <= maxLen) return name;
      return name.substring(0, maxLen - 3) + '...';
    }

    function safeSheetName(wb, name) {
      // Excel sheet name limit: 31 chars, no special chars: \\ / * ? [ ]
      var safe = name.replace(/[\\\\\\/*?\\[\\]]/g, '_').substring(0, 31);
      // Avoid duplicate sheet names by appending a number
      var base = safe;
      var counter = 2;
      while (wb.SheetNames.indexOf(safe) !== -1) {
        var suffix = '_' + counter;
        safe = base.substring(0, 31 - suffix.length) + suffix;
        counter++;
      }
      return safe;
    }

    var XLSX_MAX_CELL = 32767;
    function cellSafe(val) {
      if (val === null || val === undefined) return '';
      var str = typeof val === 'object' ? JSON.stringify(val) : String(val);
      if (str.length > XLSX_MAX_CELL) return str.substring(0, XLSX_MAX_CELL - 20) + '...[TRUNCATED]';
      return str;
    }

    function addDnsSheet(wb, dnsData, sheetName) {
      var records = dnsData.records || (dnsData.dns && dnsData.dns.records) || [];
      if (records.length === 0) return;

      var rows = records.map(function(r) {
        return {
          'Dashboard Location': 'DNS > Records',
          Type: r.type,
          Name: r.name,
          Content: cellSafe(r.content),
          TTL: r.ttl,
          Proxied: r.proxied ? 'Yes' : 'No',
          Priority: r.priority || '',
          Comment: cellSafe(r.comment)
        };
      });

      var ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [
        { wch: 18 }, { wch: 8 }, { wch: 30 }, { wch: 40 }, { wch: 8 },
        { wch: 8 }, { wch: 10 }, { wch: 30 }
      ];
      XLSX.utils.book_append_sheet(wb, ws, safeSheetName(wb, sheetName || 'DNS Records'));
    }

    // ─── Settings Category Mapping (Last updated: 2026-04) ───
    var SETTINGS_CATEGORIES = {
      // SSL/TLS
      ssl: 'SSL/TLS', tls_1_2_only: 'SSL/TLS', tls_1_3: 'SSL/TLS',
      min_tls_version: 'SSL/TLS', automatic_https_rewrites: 'SSL/TLS',
      always_use_https: 'SSL/TLS', opportunistic_encryption: 'SSL/TLS',
      ssl_recommender: 'SSL/TLS', tls_client_auth: 'SSL/TLS',
      cipher: 'SSL/TLS', ciphers: 'SSL/TLS',
      // Security
      security_level: 'Security', challenge_ttl: 'Security',
      browser_check: 'Security', email_obfuscation: 'Security',
      server_side_exclude: 'Security', hotlink_protection: 'Security',
      security_header: 'Security', waf: 'Security',
      // Speed
      minify: 'Speed', polish: 'Speed', image_resizing: 'Speed',
      rocket_loader: 'Speed', prefetch_preload: 'Speed',
      brotli: 'Speed', early_hints: 'Speed',
      h2_prioritization: 'Speed', mirage: 'Speed',
      // Caching
      browser_cache_ttl: 'Caching', development_mode: 'Caching',
      always_online: 'Caching', sort_query_string_for_cache: 'Caching',
      cache_level: 'Caching',
      // Network
      ipv6: 'Network', ip_geolocation: 'Network', websockets: 'Network',
      pseudo_ipv4: 'Network', opportunistic_onion: 'Network',
      grpc: 'Network', http2: 'Network', http3: 'Network',
      '0rtt': 'Network', orange_to_orange: 'Network',
      // Traffic
      zero_downtime_failover: 'Traffic', response_buffering: 'Traffic',
      origin_error_page_pass_thru: 'Traffic', nel: 'Traffic'
    };

    var CATEGORY_ORDER = [
      'SSL/TLS', 'Security', 'Speed', 'Caching', 'Network', 'Traffic', 'Other'
    ];

    var CATEGORY_LABELS_KO = {
      'SSL/TLS': 'SSL/TLS',
      'Security': '보안 (Security)',
      'Speed': '속도 (Speed)',
      'Caching': '캐싱 (Caching)',
      'Network': '네트워크 (Network)',
      'Traffic': '트래픽 (Traffic)',
      'Other': '기타 (Other)'
    };

    function addSettingsSheet(wb, settingsData, sheetName) {
      var settings = settingsData.settings || {};
      if (typeof settings !== 'object') return;
      // Full backup wraps settings in { setting_count, settings: {...} } — unwrap
      if (settings.settings && typeof settings.settings === 'object' && !Array.isArray(settings.settings)) {
        settings = settings.settings;
      }
      var keys = Object.keys(settings);
      if (keys.length === 0) return;

      // Build rows with category info
      var rows = keys.map(function(key) {
        var s = settings[key];
        var catKey = SETTINGS_CATEGORIES[key] || 'Other';
        var catIdx = CATEGORY_ORDER.indexOf(catKey);
        return {
          _order: catIdx !== -1 ? catIdx : CATEGORY_ORDER.length,
          _id: key,
          _catKey: catKey,
          'Dashboard Location': CATEGORY_DASHBOARD_MAP[catKey] || '(확인 필요)',
          'Category': CATEGORY_LABELS_KO[catKey] || catKey,
          'Setting ID': key,
          'Value': cellSafe(s.value),
          'Editable': s.editable ? 'Yes' : 'No',
          'Rollback Method': s.editable ? '대시보드에서 수동 변경 또는 PATCH API' : '변경 불가 (Read-only)',
          'Modified On': s.modified_on || ''
        };
      });

      // Sort: category order first, then alphabetical within category
      rows.sort(function(a, b) {
        if (a._order !== b._order) return a._order - b._order;
        return a._id.localeCompare(b._id);
      });

      // Remove internal sort keys
      var cleanRows = rows.map(function(r) {
        return {
          'Dashboard Location': r['Dashboard Location'],
          'Category': r['Category'],
          'Setting ID': r['Setting ID'],
          'Value': r['Value'],
          'Editable': r['Editable'],
          'Rollback Method': r['Rollback Method'],
          'Modified On': r['Modified On']
        };
      });

      var ws = XLSX.utils.json_to_sheet(cleanRows);
      ws['!cols'] = [
        { wch: 35 }, { wch: 22 }, { wch: 30 }, { wch: 40 }, { wch: 10 }, { wch: 38 }, { wch: 25 }
      ];

      // Add autofilter for easy filtering by category
      try { ws['!autofilter'] = { ref: ws['!ref'] }; } catch(e) {}

      XLSX.utils.book_append_sheet(wb, ws, safeSheetName(wb, sheetName || 'Settings'));
    }

    function addFlatSheet(wb, ruleGroup, sheetName, dashboardLocation) {
      if (!ruleGroup || !ruleGroup.rules || ruleGroup.rules.length === 0) return;

      var rows = ruleGroup.rules.map(function(rule) {
        var flat = {};
        if (dashboardLocation) {
          flat['Dashboard Location'] = dashboardLocation;
        }
        var keys = Object.keys(rule);
        for (var i = 0; i < keys.length; i++) {
          flat[keys[i]] = cellSafe(rule[keys[i]]);
        }
        return flat;
      });

      var ws = XLSX.utils.json_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, safeSheetName(wb, sheetName));
    }

    function addSecuritySheets(wb, securityData, prefix) {
      var sec = securityData.security || securityData;
      prefix = prefix || '';

      if (sec.waf_rulesets && sec.waf_rulesets.rulesets && sec.waf_rulesets.rulesets.length > 0) {
        var wafRows = sec.waf_rulesets.rulesets.map(function(rs) {
          return {
            'Dashboard Location': 'Security > WAF > Custom rules',
            ID: rs.id,
            Name: rs.name,
            Kind: rs.kind,
            Phase: rs.phase,
            'Rules Count': rs.rules ? rs.rules.length : 0,
            'Rules Detail': rs.rules ? cellSafe(rs.rules) : ''
          };
        });
        var wsWaf = XLSX.utils.json_to_sheet(wafRows);
        wsWaf['!cols'] = [
          { wch: 30 }, { wch: 36 }, { wch: 30 }, { wch: 15 }, { wch: 25 }, { wch: 12 }, { wch: 50 }
        ];
        XLSX.utils.book_append_sheet(wb, wsWaf, safeSheetName(wb, prefix + 'WAF'));
      }

      addFlatSheet(wb, sec.firewall_rules, prefix + 'FW Rules', SECURITY_DASHBOARD_MAP['FW Rules']);
      addFlatSheet(wb, sec.ip_access_rules, prefix + 'IP Access', SECURITY_DASHBOARD_MAP['IP Access']);
      addFlatSheet(wb, sec.rate_limits, prefix + 'Rate Limit', SECURITY_DASHBOARD_MAP['Rate Limit']);
      addFlatSheet(wb, sec.page_rules, prefix + 'Page Rules', SECURITY_DASHBOARD_MAP['Page Rules']);
    }

    function addSpectrumSheet(wb, spectrumData, sheetName) {
      var apps = spectrumData.spectrum_apps || (spectrumData.spectrum && spectrumData.spectrum.apps) || [];
      if (apps.length === 0) return;

      var rows = apps.map(function(app) {
        var flat = { 'Dashboard Location': 'Spectrum' };
        var keys = Object.keys(app);
        for (var i = 0; i < keys.length; i++) {
          flat[keys[i]] = cellSafe(app[keys[i]]);
        }
        return flat;
      });

      var ws = XLSX.utils.json_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, safeSheetName(wb, sheetName || 'Spectrum Apps'));
    }

    function convertToXlsx(backupData, type, zoneName) {
      if (typeof XLSX === 'undefined') {
        alert('XLSX library not loaded. SheetJS CDN may be blocked or unavailable.\\nPlease check your network or try downloading JSON instead.');
        return;
      }

      try {
        var wb = XLSX.utils.book_new();

        addRollbackGuideSheet(wb, type);

        if (type === 'full') {
          addDnsSheet(wb, backupData);
          addSettingsSheet(wb, backupData);
          addSecuritySheets(wb, backupData);
          addSpectrumSheet(wb, backupData);
        } else if (type === 'dns') {
          addDnsSheet(wb, backupData);
        } else if (type === 'settings') {
          addSettingsSheet(wb, backupData);
        } else if (type === 'security') {
          addSecuritySheets(wb, backupData);
        } else if (type === 'spectrum') {
          addSpectrumSheet(wb, backupData);
        }

        if (wb.SheetNames.length <= 1) {
          alert('No data available to export as XLSX.');
          return;
        }

        var ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        XLSX.writeFile(wb, zoneName + '_' + type + '_' + ts + '.xlsx');
      } catch (err) {
        console.error('XLSX export error:', err);
        alert('XLSX export failed: ' + err.message + '\\nTry downloading as JSON instead.');
      }
    }

    function convertAllToXlsx(results, type, accountName) {
      if (typeof XLSX === 'undefined') {
        alert('XLSX library not loaded. SheetJS CDN may be blocked or unavailable.\\nPlease check your network or try downloading JSON instead.');
        return;
      }

      try {
        var wb = XLSX.utils.book_new();

        addRollbackGuideSheet(wb, type);

        var zoneNames = Object.keys(results);

        for (var i = 0; i < zoneNames.length; i++) {
          var zoneName = zoneNames[i];
          var data = results[zoneName];
          if (data.error) continue;

          var prefix = zoneNames.length > 1 ? shortenZoneName(zoneName, 15) + '_' : '';

          if (type === 'full') {
            addDnsSheet(wb, data, prefix + 'DNS');
            addSettingsSheet(wb, data, prefix + 'Settings');
            addSecuritySheets(wb, data, prefix);
            addSpectrumSheet(wb, data, prefix + 'Spectrum');
          } else if (type === 'dns') {
            addDnsSheet(wb, data, prefix + 'DNS');
          } else if (type === 'settings') {
            addSettingsSheet(wb, data, prefix + 'Settings');
          } else if (type === 'security') {
            addSecuritySheets(wb, data, prefix);
          } else if (type === 'spectrum') {
            addSpectrumSheet(wb, data, prefix + 'Spectrum');
          }
        }

        if (wb.SheetNames.length <= 1) {
          alert('No data available to export as XLSX.');
          return;
        }

        var ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        XLSX.writeFile(wb, 'cf_backup_' + accountName + '_' + ts + '.xlsx');
      } catch (err) {
        console.error('XLSX export error:', err);
        alert('XLSX export failed: ' + err.message + '\\nTry downloading as JSON instead.');
      }
    }
  </script>
</body>
</html>`;
}
