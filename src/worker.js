import { getHTMLContent } from './html.js';

const CF_API_BASE = 'https://api.cloudflare.com/client/v4';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return handleCORS();
    }

    try {
      switch (url.pathname) {
        case '/':
          return new Response(getHTMLContent(), {
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });

        case '/api/accounts':
          return await handleAccounts(request);

        case '/api/zones':
          return await handleZones(request);

        case '/api/backup/dns':
          return await handleDNSBackup(request);

        case '/api/backup/dns-bind':
          return await handleDNSExport(request);

        case '/api/backup/settings':
          return await handleSettingsBackup(request);

        case '/api/backup/security':
          return await handleSecurityBackup(request);

        case '/api/backup/spectrum':
          return await handleSpectrumBackup(request);

        case '/api/backup/full':
          return await handleFullBackup(request);

        // Rollback endpoints
        case '/api/rollback/dns':
          return await handleDNSRollback(request);
        case '/api/rollback/dns-bind':
          return await handleDNSBindRollback(request);
        case '/api/rollback/settings':
          return await handleSettingsRollback(request);
        case '/api/rollback/waf':
          return await handleWAFRollback(request);
        case '/api/rollback/ip-access':
          return await handleIPAccessRollback(request);
        case '/api/rollback/page-rules':
          return await handlePageRulesRollback(request);
        case '/api/rollback/spectrum':
          return await handleSpectrumRollback(request);

        default:
          return new Response('Not Found', { status: 404 });
      }
    } catch (err) {
      return jsonResponse({ error: err.message }, 500);
    }
  },
};

// ─── Handlers ─────────────────────────────────────────

async function handleAccounts(request) {
  const token = getToken(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);

  const accounts = [];
  let page = 1;

  while (true) {
    const data = await cfFetch(`/accounts?page=${page}&per_page=50`, token);

    if (!data.success) {
      return jsonResponse({ error: data.errors?.[0]?.message || 'Account 조회 실패' }, 400);
    }

    for (const acc of data.result) {
      accounts.push({
        id: acc.id,
        name: acc.name,
        type: acc.type,
      });
    }

    if (page >= data.result_info.total_pages) break;
    page++;
  }

  return jsonResponse({ accounts });
}

async function handleZones(request) {
  const token = getToken(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);

  const url = new URL(request.url);
  const accountId = url.searchParams.get('accountId');

  const zones = [];
  let page = 1;

  while (true) {
    let path = `/zones?page=${page}&per_page=50`;
    if (accountId) path += `&account.id=${accountId}`;

    const data = await cfFetch(path, token);

    if (!data.success) {
      return jsonResponse({ error: data.errors?.[0]?.message || 'API 오류' }, 400);
    }

    for (const zone of data.result) {
      zones.push({
        id: zone.id,
        name: zone.name,
        status: zone.status,
        plan: zone.plan?.name || 'N/A',
      });
    }

    if (page >= data.result_info.total_pages) break;
    page++;
  }

  return jsonResponse({ zones });
}

async function handleDNSBackup(request) {
  const { token, zoneId } = await getParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  const records = await fetchAllDNSRecords(zoneId, token);
  if (records.error) return jsonResponse({ error: records.error }, 400);

  return jsonResponse({
    zone_id: zoneId,
    backup_date: new Date().toISOString(),
    record_count: records.length,
    records,
  });
}

async function handleDNSExport(request) {
  const { token, zoneId } = await getParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  const res = await cfAPI(`/zones/${zoneId}/dns_records/export`, token);

  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    return jsonResponse({ error: errData?.errors?.[0]?.message || 'DNS Export 실패' }, 400);
  }

  const bindData = await res.text();
  return new Response(bindData, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      ...corsHeaders(),
    },
  });
}

async function handleSettingsBackup(request) {
  const { token, zoneId } = await getParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  const data = await cfFetch(`/zones/${zoneId}/settings`, token);

  if (!data.success) {
    return jsonResponse({ error: data.errors?.[0]?.message || 'Settings 조회 실패' }, 400);
  }

  const settings = {};
  for (const s of data.result) {
    settings[s.id] = {
      value: s.value,
      editable: s.editable,
      modified_on: s.modified_on,
    };
  }

  return jsonResponse({
    zone_id: zoneId,
    backup_date: new Date().toISOString(),
    setting_count: Object.keys(settings).length,
    settings,
  });
}

async function handleSecurityBackup(request) {
  const { token, zoneId } = await getParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  const security = await fetchAllSecurityRules(zoneId, token);

  return jsonResponse({
    zone_id: zoneId,
    backup_date: new Date().toISOString(),
    security,
  });
}

async function handleSpectrumBackup(request) {
  const { token, zoneId } = await getParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  const apps = await fetchAllPages(`/zones/${zoneId}/spectrum/apps`, token);

  return jsonResponse({
    zone_id: zoneId,
    backup_date: new Date().toISOString(),
    spectrum_app_count: apps.length,
    spectrum_apps: apps,
  });
}

async function handleFullBackup(request) {
  const { token, zoneId } = await getParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  const [dnsRecords, bindRes, settingsData, security, spectrumApps] = await Promise.all([
    fetchAllDNSRecords(zoneId, token),
    cfAPI(`/zones/${zoneId}/dns_records/export`, token).then((r) => r.text()),
    cfFetch(`/zones/${zoneId}/settings`, token),
    fetchAllSecurityRules(zoneId, token),
    fetchAllPages(`/zones/${zoneId}/spectrum/apps`, token),
  ]);

  const settings = {};
  if (settingsData.success) {
    for (const s of settingsData.result) {
      settings[s.id] = {
        value: s.value,
        editable: s.editable,
        modified_on: s.modified_on,
      };
    }
  }

  return jsonResponse({
    zone_id: zoneId,
    backup_date: new Date().toISOString(),
    dns: {
      record_count: Array.isArray(dnsRecords) ? dnsRecords.length : 0,
      records: Array.isArray(dnsRecords) ? dnsRecords : [],
      bind_format: bindRes,
    },
    settings: {
      setting_count: Object.keys(settings).length,
      settings,
    },
    security,
    spectrum: {
      app_count: spectrumApps.length,
      apps: spectrumApps,
    },
  });
}

// ─── Data Fetchers ───────────────────────────────────

async function fetchAllDNSRecords(zoneId, token) {
  const records = [];
  let page = 1;

  while (true) {
    const data = await cfFetch(`/zones/${zoneId}/dns_records?page=${page}&per_page=100`, token);

    if (!data.success) {
      return { error: data.errors?.[0]?.message || 'DNS 조회 실패' };
    }

    for (const r of data.result) {
      records.push({
        type: r.type,
        name: r.name,
        content: r.content,
        ttl: r.ttl,
        proxied: r.proxied,
        priority: r.priority || null,
        comment: r.comment || null,
      });
    }

    if (page >= data.result_info.total_pages) break;
    page++;
  }

  return records;
}

async function fetchAllSecurityRules(zoneId, token) {
  const [rulesetsData, firewallRules, ipAccessRules, rateLimits, pageRules] = await Promise.all([
    cfFetch(`/zones/${zoneId}/rulesets`, token),
    fetchAllPages(`/zones/${zoneId}/firewall/rules`, token),
    fetchAllPages(`/zones/${zoneId}/firewall/access_rules/rules`, token),
    fetchAllPages(`/zones/${zoneId}/rate_limits`, token),
    fetchAllPages(`/zones/${zoneId}/pagerules`, token),
  ]);

  const rulesets = [];
  if (rulesetsData.success && rulesetsData.result) {
    for (const rs of rulesetsData.result) {
      const detail = await cfFetch(`/zones/${zoneId}/rulesets/${rs.id}`, token);
      rulesets.push({
        id: rs.id,
        name: rs.name,
        kind: rs.kind,
        phase: rs.phase,
        rules: detail.success ? (detail.result.rules || []) : [],
      });
    }
  }

  return {
    waf_rulesets: { count: rulesets.length, rulesets },
    firewall_rules: { count: firewallRules.length, rules: firewallRules },
    ip_access_rules: { count: ipAccessRules.length, rules: ipAccessRules },
    rate_limits: { count: rateLimits.length, rules: rateLimits },
    page_rules: { count: pageRules.length, rules: pageRules },
  };
}

async function fetchAllPages(path, token) {
  const items = [];
  let page = 1;

  while (true) {
    const separator = path.includes('?') ? '&' : '?';
    const data = await cfFetch(`${path}${separator}page=${page}&per_page=100`, token);

    if (!data.success || !data.result || data.result.length === 0) break;

    items.push(...data.result);

    const totalPages = data.result_info?.total_pages || 1;
    if (page >= totalPages) break;
    page++;
  }

  return items;
}

// ─── Rollback Handlers ───────────────────────────────

async function handleDNSRollback(request) {
  const { token, zoneId, backupData } = await getRollbackParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  // Extract DNS records from backup
  let records = [];
  if (backupData.dns && backupData.dns.records) {
    records = backupData.dns.records;
  } else if (backupData.records) {
    records = backupData.records;
  }

  if (records.length === 0) {
    return jsonResponse({ error: 'No DNS records found in backup data.' }, 400);
  }

  let successCount = 0;
  let failCount = 0;
  const errors = [];

  for (const record of records) {
    try {
      const body = {
        type: record.type,
        name: record.name,
        content: record.content,
        ttl: record.ttl || 1,
        proxied: record.proxied || false,
      };
      if (record.priority) body.priority = record.priority;
      if (record.comment) body.comment = record.comment;

      const res = await cfAPIWrite(`/zones/${zoneId}/dns_records`, token, 'POST', body);
      const data = await res.json();

      if (data.success) {
        successCount++;
      } else {
        failCount++;
        errors.push(record.name + ' (' + record.type + '): ' + (data.errors?.[0]?.message || 'Unknown error'));
      }
    } catch (err) {
      failCount++;
      errors.push(record.name + ': ' + err.message);
    }
  }

  return jsonResponse({ success_count: successCount, fail_count: failCount, errors });
}

async function handleDNSBindRollback(request) {
  const { token, zoneId, backupData } = await getRollbackParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  let bindData = '';
  if (backupData.dns && backupData.dns.bind_format) {
    bindData = backupData.dns.bind_format;
  }

  if (!bindData) {
    return jsonResponse({ error: 'No BIND format data found in backup.' }, 400);
  }

  try {
    const res = await fetch(`${CF_API_BASE}/zones/${zoneId}/dns_records/import`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: bindData,
    });
    const data = await res.json();

    if (data.success) {
      const timing = data.result?.timing || {};
      return jsonResponse({
        success_count: data.result?.recs_added || 0,
        fail_count: 0,
        message: 'DNS import completed. ' + (timing.process_time || '') + 'ms',
      });
    } else {
      return jsonResponse({
        error: data.errors?.[0]?.message || 'DNS BIND import failed',
      }, 400);
    }
  } catch (err) {
    return jsonResponse({ error: err.message }, 500);
  }
}

async function handleSettingsRollback(request) {
  const { token, zoneId, backupData } = await getRollbackParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  let settings = {};
  if (backupData.settings && backupData.settings.settings) {
    settings = backupData.settings.settings;
  } else if (backupData.settings && typeof backupData.settings === 'object') {
    // Check if it's the settings map directly (standalone backup)
    if (backupData.setting_count !== undefined) {
      settings = backupData.settings;
    } else {
      settings = backupData.settings;
    }
  }

  const keys = Object.keys(settings);
  if (keys.length === 0) {
    return jsonResponse({ error: 'No settings found in backup data.' }, 400);
  }

  let successCount = 0;
  let failCount = 0;
  let skipCount = 0;
  const errors = [];
  const skipped = [];

  for (const key of keys) {
    const setting = settings[key];

    // Skip non-editable settings
    if (setting.editable === false) {
      skipCount++;
      skipped.push(key + ' (read-only)');
      continue;
    }

    try {
      const res = await cfAPIWrite(
        `/zones/${zoneId}/settings/${key}`,
        token,
        'PATCH',
        { value: setting.value }
      );
      const data = await res.json();

      if (data.success) {
        successCount++;
      } else {
        failCount++;
        errors.push(key + ': ' + (data.errors?.[0]?.message || 'Unknown error'));
      }
    } catch (err) {
      failCount++;
      errors.push(key + ': ' + err.message);
    }
  }

  return jsonResponse({ success_count: successCount, fail_count: failCount, skip_count: skipCount, errors, skipped });
}

async function handleWAFRollback(request) {
  const { token, zoneId, backupData } = await getRollbackParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  const rulesets = backupData.security?.waf_rulesets?.rulesets || [];
  if (rulesets.length === 0) {
    return jsonResponse({ error: 'No WAF rulesets found in backup data.' }, 400);
  }

  let successCount = 0;
  let failCount = 0;
  const errors = [];

  for (const rs of rulesets) {
    // Only restore custom rulesets (skip managed)
    if (rs.kind === 'managed') continue;

    try {
      const res = await cfAPIWrite(
        `/zones/${zoneId}/rulesets/${rs.id}`,
        token,
        'PUT',
        { rules: rs.rules || [] }
      );
      const data = await res.json();

      if (data.success) {
        successCount++;
      } else {
        failCount++;
        errors.push('Ruleset ' + rs.name + ': ' + (data.errors?.[0]?.message || 'Unknown error'));
      }
    } catch (err) {
      failCount++;
      errors.push('Ruleset ' + rs.name + ': ' + err.message);
    }
  }

  return jsonResponse({ success_count: successCount, fail_count: failCount, errors });
}

async function handleIPAccessRollback(request) {
  const { token, zoneId, backupData } = await getRollbackParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  const rules = backupData.security?.ip_access_rules?.rules || [];
  if (rules.length === 0) {
    return jsonResponse({ error: 'No IP access rules found in backup data.' }, 400);
  }

  let successCount = 0;
  let failCount = 0;
  const errors = [];

  for (const rule of rules) {
    try {
      const body = {
        mode: rule.mode || rule.action,
        configuration: rule.configuration,
        notes: rule.notes || '',
      };

      const res = await cfAPIWrite(
        `/zones/${zoneId}/firewall/access_rules/rules`,
        token,
        'POST',
        body
      );
      const data = await res.json();

      if (data.success) {
        successCount++;
      } else {
        failCount++;
        errors.push((rule.configuration?.value || 'unknown') + ': ' + (data.errors?.[0]?.message || 'Unknown error'));
      }
    } catch (err) {
      failCount++;
      errors.push((rule.configuration?.value || 'unknown') + ': ' + err.message);
    }
  }

  return jsonResponse({ success_count: successCount, fail_count: failCount, errors });
}

async function handlePageRulesRollback(request) {
  const { token, zoneId, backupData } = await getRollbackParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  const rules = backupData.security?.page_rules?.rules || [];
  if (rules.length === 0) {
    return jsonResponse({ error: 'No page rules found in backup data.' }, 400);
  }

  let successCount = 0;
  let failCount = 0;
  const errors = [];

  for (const rule of rules) {
    try {
      const body = {
        targets: rule.targets,
        actions: rule.actions,
        priority: rule.priority,
        status: rule.status || 'active',
      };

      const res = await cfAPIWrite(`/zones/${zoneId}/pagerules`, token, 'POST', body);
      const data = await res.json();

      if (data.success) {
        successCount++;
      } else {
        failCount++;
        errors.push('Page Rule: ' + (data.errors?.[0]?.message || 'Unknown error'));
      }
    } catch (err) {
      failCount++;
      errors.push('Page Rule: ' + err.message);
    }
  }

  return jsonResponse({ success_count: successCount, fail_count: failCount, errors });
}

async function handleSpectrumRollback(request) {
  const { token, zoneId, backupData } = await getRollbackParams(request);
  if (!token) return jsonResponse({ error: 'API Token이 필요합니다.' }, 401);
  if (!zoneId) return jsonResponse({ error: 'Zone ID가 필요합니다.' }, 400);

  let apps = [];
  if (backupData.spectrum && backupData.spectrum.apps) {
    apps = backupData.spectrum.apps;
  } else if (backupData.spectrum_apps) {
    apps = backupData.spectrum_apps;
  }

  if (apps.length === 0) {
    return jsonResponse({ error: 'No Spectrum apps found in backup data.' }, 400);
  }

  let successCount = 0;
  let failCount = 0;
  const errors = [];

  for (const app of apps) {
    try {
      // Remove read-only fields
      const { id, created_on, modified_on, ...appData } = app;

      const res = await cfAPIWrite(`/zones/${zoneId}/spectrum/apps`, token, 'POST', appData);
      const data = await res.json();

      if (data.success) {
        successCount++;
      } else {
        failCount++;
        errors.push((app.dns?.name || app.protocol || 'unknown') + ': ' + (data.errors?.[0]?.message || 'Unknown error'));
      }
    } catch (err) {
      failCount++;
      errors.push((app.dns?.name || 'unknown') + ': ' + err.message);
    }
  }

  return jsonResponse({ success_count: successCount, fail_count: failCount, errors });
}

async function getRollbackParams(request) {
  const token = getToken(request);
  if (request.method === 'POST') {
    const body = await request.json();
    return { token, zoneId: body.zoneId, backupData: body.backupData || {} };
  }
  return { token, zoneId: null, backupData: {} };
}

// ─── Utilities ────────────────────────────────────────

function cfAPI(path, token) {
  return fetch(`${CF_API_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
}

async function cfFetch(path, token) {
  const res = await cfAPI(path, token);
  return res.json();
}

function cfAPIWrite(path, token, method, body) {
  return fetch(`${CF_API_BASE}${path}`, {
    method: method || 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

function getToken(request) {
  const auth = request.headers.get('Authorization');
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7);
  }
  return null;
}

async function getParams(request) {
  const token = getToken(request);

  if (request.method === 'POST') {
    const body = await request.json();
    return { token, zoneId: body.zoneId };
  }

  const url = new URL(request.url);
  return { token, zoneId: url.searchParams.get('zoneId') };
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(),
    },
  });
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function handleCORS() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(),
  });
}
