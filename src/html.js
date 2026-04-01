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

    .container {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem;
    }

    header {
      text-align: center;
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid #2d3748;
    }

    header h1 {
      font-size: 1.8rem;
      color: #f6ad55;
      margin-bottom: 0.5rem;
    }

    header p { color: #a0aec0; font-size: 0.9rem; }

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
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Cloudflare Config Backup</h1>
      <p>DNS, Settings, Security Rules &amp; Spectrum backup from your browser</p>
    </header>

    <!-- Step 1: API Token -->
    <div class="card" id="step-token">
      <h2>1. API Token</h2>
      <label for="apiToken">Cloudflare API Token (Zone Read + DNS Read + Firewall Read + Spectrum Read)</label>
      <div class="input-wrapper">
        <input type="password" id="apiToken" placeholder="Enter your API Token">
        <button class="token-toggle" onclick="toggleToken()">Show</button>
      </div>
      <button class="btn btn-primary" onclick="loadAccounts()">Load Accounts</button>
      <div id="tokenStatus" class="status"></div>
    </div>

    <!-- Step 2: Account Selection -->
    <div class="card" id="step-accounts" style="display:none">
      <h2>2. Select Account</h2>
      <p style="color:#a0aec0;font-size:0.9rem;margin-bottom:0.5rem;">
        Choose an account to load its zones.
      </p>
      <div id="accountList" class="account-list"></div>
      <div id="accountStatus" class="status"></div>
    </div>

    <!-- Step 3: Zone Selection -->
    <div class="card" id="step-zones" style="display:none">
      <h2>3. Select Zones</h2>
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

    <!-- Confirmed zones summary -->
    <div class="card" id="step-confirmed" style="display:none">
      <h2 style="color:#68d391;">Selected Zones</h2>
      <div id="confirmedZoneList" style="display:flex;flex-wrap:wrap;gap:0.5rem;"></div>
      <div style="margin-top:1rem;">
        <button class="btn btn-secondary" onclick="editZoneSelection()">Edit Selection</button>
      </div>
    </div>

    <!-- Step 4: Run Backup -->
    <div class="card" id="step-backup" style="display:none">
      <h2>4. Run Backup</h2>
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

    <!-- Step 5: Results -->
    <div class="card" id="step-result" style="display:none">
      <h2>5. Backup Results</h2>
      <div class="btn-group" id="downloadButtons"></div>
      <div id="resultArea" class="result-area"></div>
    </div>

    <!-- Backup Confirm Modal -->
    <div class="modal-overlay" id="backupModal">
      <div class="modal">
        <h3 id="modalTitle"></h3>
        <div class="modal-desc" id="modalDesc"></div>
        <div class="modal-items" id="modalItems"></div>
        <div class="modal-zone-info" id="modalZoneInfo"></div>
        <div class="modal-buttons">
          <button class="btn btn-secondary" onclick="closeModal()">No</button>
          <button class="btn btn-primary" id="modalConfirmBtn" onclick="executeBackup()">Yes</button>
        </div>
      </div>
    </div>

    <footer>
      Cloudflare Config Backup Tool &mdash; Powered by Cloudflare Workers<br>
      Your API Token is never stored on the server.
    </footer>
  </div>

  <script>
    var currentToken = '';
    var accounts = [];
    var selectedAccountId = '';
    var selectedAccountName = '';
    var zones = [];
    var backupResults = {};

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

      // Reset subsequent steps
      document.getElementById('step-accounts').style.display = 'none';
      document.getElementById('step-zones').style.display = 'none';
      document.getElementById('step-backup').style.display = 'none';
      document.getElementById('step-result').style.display = 'none';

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

        setStatus('tokenStatus', 'success', 'Found ' + accounts.length + ' account(s).');
        renderAccounts();
        document.getElementById('step-accounts').style.display = 'block';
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

      // Reset subsequent steps
      document.getElementById('step-zones').style.display = 'none';
      document.getElementById('step-confirmed').style.display = 'none';
      document.getElementById('step-backup').style.display = 'none';
      document.getElementById('step-result').style.display = 'none';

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

        setStatus('accountStatus', 'success', 'Found ' + zones.length + ' zone(s) in "' + selectedAccountName + '".');

        document.getElementById('selectedAccountBadge').textContent = selectedAccountName;
        renderZones();
        document.getElementById('step-zones').style.display = 'block';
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

      // Show confirmed summary
      var container = document.getElementById('confirmedZoneList');
      var html = '';
      for (var i = 0; i < confirmedZones.length; i++) {
        html += '<span class="confirmed-zone-badge">' + confirmedZones[i].name + '</span>';
      }
      container.innerHTML = html;

      document.getElementById('step-zones').style.display = 'none';
      document.getElementById('step-confirmed').style.display = 'block';
      document.getElementById('step-backup').style.display = 'block';
      document.getElementById('step-result').style.display = 'none';
      document.getElementById('backupStats').style.display = 'none';
      hideStatus('backupStatus');
    }

    function editZoneSelection() {
      confirmedZones = [];
      document.getElementById('step-confirmed').style.display = 'none';
      document.getElementById('step-backup').style.display = 'none';
      document.getElementById('step-result').style.display = 'none';
      document.getElementById('step-zones').style.display = 'block';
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

    // ─── XLSX Export Functions ───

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
        { wch: 8 }, { wch: 30 }, { wch: 40 }, { wch: 8 },
        { wch: 8 }, { wch: 10 }, { wch: 30 }
      ];
      XLSX.utils.book_append_sheet(wb, ws, safeSheetName(wb, sheetName || 'DNS Records'));
    }

    function addSettingsSheet(wb, settingsData, sheetName) {
      var settings = settingsData.settings || {};
      if (typeof settings !== 'object') return;
      // Full backup wraps settings in { setting_count, settings: {...} } — unwrap
      if (settings.settings && typeof settings.settings === 'object' && !Array.isArray(settings.settings)) {
        settings = settings.settings;
      }
      var keys = Object.keys(settings);
      if (keys.length === 0) return;

      var rows = keys.map(function(key) {
        var s = settings[key];
        return {
          'Setting ID': key,
          'Value': cellSafe(s.value),
          'Editable': s.editable ? 'Yes' : 'No',
          'Modified On': s.modified_on || ''
        };
      });

      var ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [
        { wch: 25 }, { wch: 40 }, { wch: 10 }, { wch: 25 }
      ];
      XLSX.utils.book_append_sheet(wb, ws, safeSheetName(wb, sheetName || 'Settings'));
    }

    function addFlatSheet(wb, ruleGroup, sheetName) {
      if (!ruleGroup || !ruleGroup.rules || ruleGroup.rules.length === 0) return;

      var rows = ruleGroup.rules.map(function(rule) {
        var flat = {};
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
          { wch: 36 }, { wch: 30 }, { wch: 15 }, { wch: 25 }, { wch: 12 }, { wch: 50 }
        ];
        XLSX.utils.book_append_sheet(wb, wsWaf, safeSheetName(wb, prefix + 'WAF'));
      }

      addFlatSheet(wb, sec.firewall_rules, prefix + 'FW Rules');
      addFlatSheet(wb, sec.ip_access_rules, prefix + 'IP Access');
      addFlatSheet(wb, sec.rate_limits, prefix + 'Rate Limit');
      addFlatSheet(wb, sec.page_rules, prefix + 'Page Rules');
    }

    function addSpectrumSheet(wb, spectrumData, sheetName) {
      var apps = spectrumData.spectrum_apps || (spectrumData.spectrum && spectrumData.spectrum.apps) || [];
      if (apps.length === 0) return;

      var rows = apps.map(function(app) {
        var flat = {};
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

        if (wb.SheetNames.length === 0) {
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

        if (wb.SheetNames.length === 0) {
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
