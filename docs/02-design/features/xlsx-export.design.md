# Design: XLSX Export 기능 추가

## 1. 개요

| 항목 | 내용 |
|------|------|
| Feature | xlsx-export |
| Plan 참조 | `docs/01-plan/features/xlsx-export.plan.md` |
| 구현 방식 | 클라이언트(브라우저) 생성 — Worker API 변경 없음 |
| 라이브러리 | SheetJS (xlsx) CE — CDN 로드 |
| 변경 파일 | `src/html.js` (단일 파일 수정) |
| 작성일 | 2026-03-19 |

## 2. 아키텍처

### 2.1 현재 구조 (변경 없음)

```
Browser                          Worker                    Cloudflare API
  │                                │                            │
  │── POST /api/backup/{type} ────→│── GET /zones/{id}/... ────→│
  │                                │←── JSON response ──────────│
  │←── JSON response ──────────────│                            │
  │                                                             │
  │── downloadFile(json) ─→ .json 다운로드                       │
```

### 2.2 변경 후 구조

```
Browser                          Worker                    Cloudflare API
  │                                │                            │
  │── POST /api/backup/{type} ────→│── GET /zones/{id}/... ────→│
  │                                │←── JSON response ──────────│
  │←── JSON response ──────────────│                            │
  │                                                             │
  │── downloadFile(json) ─→ .json 다운로드                       │
  │── convertToXlsx(data) ─→ SheetJS 변환 ─→ .xlsx 다운로드  ← NEW
```

**핵심: Worker 측 변경 0건. 모든 XLSX 로직은 브라우저 JavaScript에서 처리**

## 3. 상세 설계

### 3.1 SheetJS CDN 로드

`html.js`의 `<head>` 영역에 스크립트 태그 추가:

```html
<script src="https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js"></script>
```

**위치**: `html.js` line 5 부근, `<style>` 태그 이전

### 3.2 핵심 함수 설계

#### 3.2.1 `convertToXlsx(backupData, type, zoneName)`

JSON 백업 데이터를 XLSX Workbook으로 변환하여 다운로드한다.

```javascript
/**
 * @param {Object} backupData - 백업 API 응답 데이터
 * @param {string} type - 백업 타입 ('full'|'dns'|'settings'|'security'|'spectrum')
 * @param {string} zoneName - Zone 이름 (파일명에 사용)
 */
function convertToXlsx(backupData, type, zoneName) {
  var wb = XLSX.utils.book_new();

  if (type === 'full') {
    addDnsSheet(wb, backupData.dns);
    addSettingsSheet(wb, backupData.settings);
    addSecuritySheets(wb, backupData.security);
    addSpectrumSheet(wb, backupData.spectrum);
  } else if (type === 'dns') {
    addDnsSheet(wb, backupData);
  } else if (type === 'settings') {
    addSettingsSheet(wb, backupData);
  } else if (type === 'security') {
    addSecuritySheets(wb, backupData);
  } else if (type === 'spectrum') {
    addSpectrumSheet(wb, backupData);
  }

  var ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  var filename = zoneName + '_' + type + '_' + ts + '.xlsx';
  XLSX.writeFile(wb, filename);
}
```

#### 3.2.2 `addDnsSheet(wb, dnsData)`

DNS 레코드를 시트로 추가한다.

```javascript
/**
 * @param {Object} wb - XLSX Workbook
 * @param {Object} dnsData - { records: [...], record_count: N } 또는 { dns: { records: [...] } }
 */
function addDnsSheet(wb, dnsData) {
  var records = dnsData.records || (dnsData.dns && dnsData.dns.records) || [];
  if (records.length === 0) return;

  var rows = records.map(function(r) {
    return {
      Type: r.type,
      Name: r.name,
      Content: r.content,
      TTL: r.ttl,
      Proxied: r.proxied ? 'Yes' : 'No',
      Priority: r.priority || '',
      Comment: r.comment || ''
    };
  });

  var ws = XLSX.utils.json_to_sheet(rows);
  // 컬럼 너비 설정
  ws['!cols'] = [
    { wch: 8 },   // Type
    { wch: 30 },  // Name
    { wch: 40 },  // Content
    { wch: 8 },   // TTL
    { wch: 8 },   // Proxied
    { wch: 10 },  // Priority
    { wch: 30 }   // Comment
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'DNS Records');
}
```

#### 3.2.3 `addSettingsSheet(wb, settingsData)`

Zone 설정을 시트로 추가한다.

```javascript
/**
 * @param {Object} wb - XLSX Workbook
 * @param {Object} settingsData - { settings: { [id]: { value, editable, modified_on } } }
 *                               또는 { setting_count, settings: {...} }
 */
function addSettingsSheet(wb, settingsData) {
  var settings = settingsData.settings || {};
  var keys = Object.keys(settings);
  if (keys.length === 0) return;

  var rows = keys.map(function(key) {
    var s = settings[key];
    return {
      'Setting ID': key,
      'Value': typeof s.value === 'object' ? JSON.stringify(s.value) : String(s.value),
      'Editable': s.editable ? 'Yes' : 'No',
      'Modified On': s.modified_on || ''
    };
  });

  var ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 25 },  // Setting ID
    { wch: 40 },  // Value
    { wch: 10 },  // Editable
    { wch: 25 }   // Modified On
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Settings');
}
```

#### 3.2.4 `addSecuritySheets(wb, securityData)`

Security 관련 데이터를 각각 별도 시트로 추가한다.

```javascript
/**
 * @param {Object} wb - XLSX Workbook
 * @param {Object} securityData - { security: { waf_rulesets, firewall_rules, ... } }
 *                               또는 직접 { waf_rulesets, firewall_rules, ... }
 */
function addSecuritySheets(wb, securityData) {
  var sec = securityData.security || securityData;

  // WAF Rulesets
  if (sec.waf_rulesets && sec.waf_rulesets.rulesets.length > 0) {
    var wafRows = sec.waf_rulesets.rulesets.map(function(rs) {
      return {
        ID: rs.id,
        Name: rs.name,
        Kind: rs.kind,
        Phase: rs.phase,
        'Rules Count': rs.rules ? rs.rules.length : 0,
        'Rules Detail': rs.rules ? JSON.stringify(rs.rules) : ''
      };
    });
    var wsWaf = XLSX.utils.json_to_sheet(wafRows);
    wsWaf['!cols'] = [
      { wch: 36 }, { wch: 30 }, { wch: 15 }, { wch: 25 }, { wch: 12 }, { wch: 50 }
    ];
    XLSX.utils.book_append_sheet(wb, wsWaf, 'WAF Rulesets');
  }

  // Firewall Rules
  addFlatSheet(wb, sec.firewall_rules, 'Firewall Rules');

  // IP Access Rules
  addFlatSheet(wb, sec.ip_access_rules, 'IP Access Rules');

  // Rate Limits
  addFlatSheet(wb, sec.rate_limits, 'Rate Limits');

  // Page Rules
  addFlatSheet(wb, sec.page_rules, 'Page Rules');
}
```

#### 3.2.5 `addFlatSheet(wb, ruleGroup, sheetName)`

범용 flat 시트 추가 헬퍼.

```javascript
/**
 * @param {Object} wb - XLSX Workbook
 * @param {Object} ruleGroup - { count: N, rules: [...] }
 * @param {string} sheetName - 시트 이름
 */
function addFlatSheet(wb, ruleGroup, sheetName) {
  if (!ruleGroup || !ruleGroup.rules || ruleGroup.rules.length === 0) return;

  var rows = ruleGroup.rules.map(function(rule) {
    var flat = {};
    var keys = Object.keys(rule);
    for (var i = 0; i < keys.length; i++) {
      var val = rule[keys[i]];
      flat[keys[i]] = typeof val === 'object' ? JSON.stringify(val) : val;
    }
    return flat;
  });

  var ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
}
```

#### 3.2.6 `addSpectrumSheet(wb, spectrumData)`

Spectrum 앱 데이터를 시트로 추가한다.

```javascript
/**
 * @param {Object} wb - XLSX Workbook
 * @param {Object} spectrumData - { spectrum_apps: [...] } 또는 { spectrum: { apps: [...] } }
 */
function addSpectrumSheet(wb, spectrumData) {
  var apps = spectrumData.spectrum_apps || (spectrumData.spectrum && spectrumData.spectrum.apps) || [];
  if (apps.length === 0) return;

  var rows = apps.map(function(app) {
    var flat = {};
    var keys = Object.keys(app);
    for (var i = 0; i < keys.length; i++) {
      var val = app[keys[i]];
      flat[keys[i]] = typeof val === 'object' ? JSON.stringify(val) : val;
    }
    return flat;
  });

  var ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Spectrum Apps');
}
```

#### 3.2.7 `convertAllToXlsx(backupResults, type, accountName)`

전체 Zone 데이터를 하나의 멀티시트 XLSX로 변환한다.

```javascript
/**
 * @param {Object} backupResults - { [zoneName]: backupData, ... }
 * @param {string} type - 백업 타입
 * @param {string} accountName - 계정 이름 (파일명에 사용)
 */
function convertAllToXlsx(backupResults, type, accountName) {
  var wb = XLSX.utils.book_new();
  var zoneNames = Object.keys(backupResults);

  for (var i = 0; i < zoneNames.length; i++) {
    var zoneName = zoneNames[i];
    var data = backupResults[zoneName];
    if (data.error) continue;

    // Zone별 prefix로 시트 구분 (시트명 31자 제한 대응)
    var prefix = zoneNames.length > 1 ? shortenZoneName(zoneName) + '_' : '';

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

  var ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  XLSX.writeFile(wb, 'cf_backup_' + accountName + '_' + ts + '.xlsx');
}
```

#### 3.2.8 `shortenZoneName(name)`

시트명 31자 제한 대응을 위한 Zone 이름 단축.

```javascript
/**
 * @param {string} name - 전체 Zone 이름 (e.g., "example.com")
 * @returns {string} - 축약된 이름 (최대 20자)
 */
function shortenZoneName(name) {
  if (name.length <= 20) return name;
  return name.substring(0, 17) + '...';
}
```

### 3.3 함수 시그니처 변경

#### 3.3.1 `addDnsSheet` / `addSettingsSheet` / `addSpectrumSheet` 시트명 파라미터 추가

멀티 Zone 지원을 위해 시트 이름을 외부에서 지정할 수 있도록 한다.

```javascript
// 기존: addDnsSheet(wb, dnsData)
// 변경: addDnsSheet(wb, dnsData, sheetName)
function addDnsSheet(wb, dnsData, sheetName) {
  // ...
  XLSX.utils.book_append_sheet(wb, ws, sheetName || 'DNS Records');
}
```

동일 패턴을 `addSettingsSheet`, `addSpectrumSheet`에도 적용.

#### 3.3.2 `addSecuritySheets` prefix 파라미터 추가

```javascript
// 기존: addSecuritySheets(wb, securityData)
// 변경: addSecuritySheets(wb, securityData, prefix)
function addSecuritySheets(wb, securityData, prefix) {
  prefix = prefix || '';
  // WAF → prefix + 'WAF Rulesets'
  // Firewall → prefix + 'Firewall Rules'
  // ...
}
```

## 4. UI 변경 상세

### 4.1 다운로드 버튼 영역 (showResults 함수)

`showResults(type)` 함수 내 다운로드 버튼 생성 로직을 수정한다.

#### 현재 (JSON only):
```
[Download All (JSON)]  [Download zone1.json]  [Download zone2.json]
```

#### 변경 후 (JSON + XLSX):
```
[Download All (JSON)]  [Download All (XLSX)]  [Download zone1.json]  [Download zone1.xlsx]  ...
```

#### 코드 변경 위치

`html.js` line ~882-899 `showResults` 함수:

**JSON 백업 (dns-bind 제외) 부분에 XLSX 버튼 추가:**

```javascript
// 기존 "Download All (JSON)" 버튼 다음에 추가
btnsHtml += '<button class="btn btn-primary" data-ts="' + ts + '" data-type="all-xlsx" onclick="handleDownload(this)">Download All (XLSX)</button>';

// 기존 개별 Zone JSON 다운로드 버튼 다음에 추가
btnsHtml += '<button class="btn btn-secondary" data-zone="' + aKeys[k] + '" data-ts="' + ts + '" data-type="zone-xlsx" onclick="handleDownload(this)">Download ' + aKeys[k] + ' (XLSX)</button>';
```

### 4.2 handleDownload 함수 확장

`html.js` line ~902-913 `handleDownload` 함수에 XLSX 케이스 추가:

```javascript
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
    convertAllToXlsx(backupResults, pendingBackupType || lastBackupType, selectedAccountName);
  } else if (dlType === 'zone-xlsx') {
    convertToXlsx(backupResults[zoneName], pendingBackupType || lastBackupType, zoneName);
  }
}
```

### 4.3 lastBackupType 변수 추가

`handleDownload` 시점에 백업 타입을 알아야 하므로 변수 추가:

```javascript
var lastBackupType = '';  // 선언 위치: line ~651 pendingBackupType 근처

// runBackup 함수 시작부에 저장:
async function runBackup(type) {
  lastBackupType = type;  // 추가
  // ...
}
```

## 5. 데이터 매핑 상세

### 5.1 Full Backup 응답 구조 → 시트 매핑

```
handleFullBackup 응답:
{
  zone_id,
  backup_date,
  dns: {                          → "DNS Records" 시트
    record_count,
    records: [{ type, name, content, ttl, proxied, priority, comment }],
    bind_format
  },
  settings: {                     → "Settings" 시트
    setting_count,
    settings: { [id]: { value, editable, modified_on } }
  },
  security: {                     → 5개 별도 시트
    waf_rulesets: { count, rulesets }    → "WAF Rulesets"
    firewall_rules: { count, rules }    → "Firewall Rules"
    ip_access_rules: { count, rules }   → "IP Access Rules"
    rate_limits: { count, rules }       → "Rate Limits"
    page_rules: { count, rules }        → "Page Rules"
  },
  spectrum: {                     → "Spectrum Apps" 시트
    app_count,
    apps: [...]
  }
}
```

### 5.2 개별 백업 응답 구조 → 시트 매핑

| 백업 타입 | API 응답 | 시트 |
|-----------|----------|------|
| dns | `{ zone_id, records: [...] }` | "DNS Records" |
| settings | `{ zone_id, settings: {...} }` | "Settings" |
| security | `{ zone_id, security: {...} }` | 5개 시트 |
| spectrum | `{ zone_id, spectrum_apps: [...] }` | "Spectrum Apps" |

### 5.3 중첩 객체 처리 규칙

| 데이터 타입 | 처리 방법 | 예시 |
|-------------|-----------|------|
| string, number, boolean | 그대로 셀 값 | `"active"`, `300`, `true` |
| null, undefined | 빈 문자열 `""` | |
| object, array | `JSON.stringify(val)` | `{"key":"val"}` |

## 6. 엣지 케이스 처리

| 케이스 | 대응 |
|--------|------|
| SheetJS CDN 로드 실패 | `typeof XLSX === 'undefined'` 체크 → 에러 메시지 표시, JSON 다운로드는 정상 작동 |
| 빈 데이터 (records 0건) | 해당 시트 생성 스킵 (빈 workbook 방지) |
| 시트명 31자 초과 | `shortenZoneName()`으로 Zone 이름 축약 |
| 시트명 중복 | Zone prefix 사용으로 방지 (단일 Zone이면 prefix 없음) |
| dns-bind 타입 | XLSX 변환 대상 아님 — 텍스트 형식이므로 XLSX 버튼 표시 안 함 |
| Zone 데이터에 error 필드 | 해당 Zone 스킵 (`if (data.error) continue`) |

## 7. 구현 순서

| 순서 | 작업 | 파일 | 예상 변경량 |
|------|------|------|------------|
| 1 | SheetJS CDN `<script>` 태그 추가 | `html.js` L5 | 1줄 |
| 2 | `lastBackupType` 변수 선언 + `runBackup`에서 저장 | `html.js` L651, L761 | 2줄 |
| 3 | `shortenZoneName()` 함수 추가 | `html.js` (script 끝부분) | 5줄 |
| 4 | `addDnsSheet()` 함수 추가 | `html.js` (script 끝부분) | 20줄 |
| 5 | `addSettingsSheet()` 함수 추가 | `html.js` (script 끝부분) | 20줄 |
| 6 | `addFlatSheet()` 함수 추가 | `html.js` (script 끝부분) | 15줄 |
| 7 | `addSecuritySheets()` 함수 추가 | `html.js` (script 끝부분) | 25줄 |
| 8 | `addSpectrumSheet()` 함수 추가 | `html.js` (script 끝부분) | 15줄 |
| 9 | `convertToXlsx()` 함수 추가 | `html.js` (script 끝부분) | 25줄 |
| 10 | `convertAllToXlsx()` 함수 추가 | `html.js` (script 끝부분) | 30줄 |
| 11 | `showResults()` 수정 — XLSX 버튼 추가 | `html.js` L882-899 | 10줄 |
| 12 | `handleDownload()` 수정 — XLSX 케이스 추가 | `html.js` L902-913 | 6줄 |

**총 변경량**: 약 175줄 추가, `src/html.js` 단일 파일

## 8. 검증 체크리스트

- [ ] SheetJS CDN이 정상 로드되는지 확인
- [ ] DNS 백업 → XLSX 다운로드 → Excel에서 열기 확인
- [ ] Settings 백업 → XLSX 다운로드 → 컬럼 정상 확인
- [ ] Security 백업 → XLSX 다운로드 → 5개 시트 확인
- [ ] Spectrum 백업 → XLSX 다운로드 확인
- [ ] Full 백업 → XLSX 다운로드 → 전체 시트 구성 확인
- [ ] 다중 Zone 선택 → "Download All (XLSX)" → 멀티 Zone 시트 확인
- [ ] dns-bind 타입에서 XLSX 버튼이 표시되지 않는지 확인
- [ ] CDN 장애 시 JSON 다운로드가 정상 동작하는지 확인
- [ ] 기존 JSON/BIND 다운로드 기능 영향 없는지 확인
