# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

Cloudflare Zone 설정을 **백업** 및 **롤백**하고 JSON/BIND/XLSX 포맷으로 내보내는 Cloudflare Worker 기반 웹 도구.
Worker(서버)는 Cloudflare API v4를 호출해 데이터를 수집/복원하고, 브라우저(클라이언트)에서 SheetJS로 XLSX를 생성하는 구조.

## 개발 명령어

```bash
npm install              # 의존성 설치 (wrangler)
npx wrangler dev         # 로컬 개발 서버 (http://localhost:8787)
npx wrangler deploy      # Cloudflare Workers 배포 (account_id 필요)
npx wrangler tail         # 배포된 Worker 실시간 로그
```

> `wrangler.toml`에 `account_id`가 없으면 배포 시 계정 선택 에러 발생. 멀티 계정 환경에서는 반드시 명시해야 함.

## 아키텍처

**2-파일 구조**: `src/worker.js` (REST API 백엔드) + `src/html.js` (SPA 프론트엔드, XLSX 변환 로직 포함)

### worker.js — 서버 사이드

- Cloudflare API v4 프록시 역할. 인증 토큰은 요청 헤더에서 추출하며 저장하지 않음
- 모든 데이터 조회에 페이지네이션 루프 적용 (`fetchAllPages`, `fetchAllDNSRecords`)
- `handleFullBackup`은 `Promise.all`로 DNS/Settings/Security/Spectrum을 병렬 호출
- **Rollback API**: 백업 데이터를 받아 Cloudflare API에 Write 요청으로 복원
  - `cfAPIWrite(path, token, method, body)` — POST/PUT/PATCH 지원

### html.js — 클라이언트 사이드

- `getHTMLContent()` 하나의 함수가 전체 HTML/CSS/JS를 문자열로 반환
- **사이드바 레이아웃**: 좌측 사이드바(260px) + 우측 메인 컨텐츠
  - Connection: Token → Account → Zone (순차 활성화)
  - Actions: Backup / Rollback (Zone 선택 후 활성화)
- 사이드바 네비게이션: `navigateTo(view)`, `updateNavState()` 함수로 제어
- **XLSX 생성은 브라우저에서 수행** (Worker 메모리/CPU 제한 회피)

## UI 구조 (사이드바 기반)

```
┌──────────────┬──────────────────────────────────┐
│  SIDEBAR     │  MAIN CONTENT                    │
│              │                                  │
│  Connection  │  view-token (API Token 입력)      │
│  · Token  ✓  │  view-account (계정 선택)         │
│  · Account ✓ │  view-zone (Zone 멀티 선택)       │
│  · Zone   ✓  │  view-backup (백업 실행/다운로드)  │
│  ─────────── │  view-rollback (파일업로드/복원)   │
│  Actions     │                                  │
│  · Backup    │                                  │
│  · Rollback  │                                  │
└──────────────┴──────────────────────────────────┘
```

- `navigateTo(view)`: view-section 전환 + 사이드바 active 상태 업데이트
- `updateNavState()`: Token/Account/Zone 완료 여부에 따라 nav-item disabled/enabled 제어
- `setNavCheck(nav, checked)`: 완료 항목에 ✓ 표시

## 핵심 설계 패턴

### SheetJS 멀티 CDN 로더
페이지 로드 시 3개 CDN을 순차 시도. 모두 실패해도 XLSX 버튼은 항상 표시되며, 클릭 시 `ensureXlsx()`가 다시 로드를 시도한 후 실패하면 사용자에게 에러 메시지 표시.
```
cdnjs.cloudflare.com → cdn.sheetjs.com → cdn.jsdelivr.net
```

### XLSX 시트 이름 안전 처리 (`safeSheetName`)
- Excel 시트 이름 31자 제한 준수
- 특수문자(`\ / * ? [ ]`) 제거
- 중복 이름 시 `_2`, `_3` 접미사 자동 추가
- 멀티 Zone 시 zone 이름 prefix를 15자로 축약 (`shortenZoneName`)

### XLSX Rollback Guide 시트
모든 XLSX 파일의 **첫 번째 시트**로 `Rollback Guide` 생성:
- `addRollbackGuideSheet(wb, type)` 함수
- 시트별 Cloudflare 대시보드 위치, 복원 방법, API 엔드포인트, 비고 포함
- backup type에 따라 관련 시트만 가이드에 표시

### XLSX Dashboard Location 컬럼
모든 데이터 시트에 `Dashboard Location` 컬럼 추가:
- DNS: `"DNS > Records"` 고정
- Settings: `CATEGORY_DASHBOARD_MAP`으로 카테고리별 매핑 (SSL/TLS > Overview, Security > Settings 등)
- Security 시트: `SECURITY_DASHBOARD_MAP`으로 시트별 매핑
- Spectrum: `"Spectrum"` 고정
- Settings에는 추가로 `Rollback Method` 컬럼 (Editable 여부에 따라 안내)

### Settings 카테고리 매핑
`SETTINGS_CATEGORIES` 객체가 각 Setting ID를 Cloudflare 대시보드 메뉴 섹션에 매핑:
- SSL/TLS, Security(보안), Speed(속도), Caching(캐싱), Network(네트워크), Traffic(트래픽), Other(기타)
- XLSX 출력 시 `CATEGORY_ORDER` 순서로 정렬, 카테고리 내에서 알파벳순
- 한/영 병기 라벨 사용 (`CATEGORY_LABELS_KO`)
- 새로운 Cloudflare 설정이 추가되면 `SETTINGS_CATEGORIES`에 매핑 추가 필요

### XLSX 시트별 백업 항목 — Cloudflare 대시보드 매핑

Full Backup XLSX의 각 시트가 Cloudflare 대시보드 어디에 해당하는지 안내.
Rollback 시 이 표를 참고하여 해당 메뉴에서 설정을 복원.

#### DNS Records 시트
| XLSX 컬럼 | 대시보드 위치 | 비고 |
|-----------|-------------|------|
| Dashboard Location | **DNS > Records** | 모든 행 고정값 |
| Type (A, AAAA, CNAME, MX, TXT 등) | **DNS > Records** | 레코드 타입별 필터 가능 |
| Name | **DNS > Records** | 호스트명 (@ = 루트 도메인) |
| Content | **DNS > Records** | IP 주소, CNAME 대상, TXT 값 등 |
| TTL | **DNS > Records** | Auto = 프록시 시 자동, 숫자 = 초 단위 |
| Proxied | **DNS > Records** | 주황색 구름 아이콘 On/Off |
| Priority | **DNS > Records** | MX, SRV 레코드 전용 |
| Comment | **DNS > Records** | 레코드 메모 |

> **Rollback**: DNS > Records에서 수동 추가/수정. BIND 포맷 백업은 DNS > Records > Import로 일괄 복원 가능. 또는 Rollback 기능으로 자동 복원.

#### Settings 시트 (카테고리별)
| Category | 대시보드 위치 | 주요 설정 항목 |
|----------|-------------|--------------|
| SSL/TLS | **SSL/TLS > Overview, Edge Certificates** | ssl, min_tls_version, always_use_https, automatic_https_rewrites, tls_1_3, tls_client_auth |
| 보안 (Security) | **Security > Settings** | security_level, challenge_ttl, browser_check, email_obfuscation, hotlink_protection |
| 속도 (Speed) | **Speed > Optimization** | minify, brotli, early_hints, rocket_loader, polish, mirage, h2_prioritization |
| 캐싱 (Caching) | **Caching > Configuration** | cache_level, browser_cache_ttl, always_online, development_mode |
| 네트워크 (Network) | **Network** | ipv6, websockets, http2, http3, grpc, ip_geolocation, pseudo_ipv4, 0rtt |
| 트래픽 (Traffic) | **Traffic** | zero_downtime_failover, response_buffering, origin_error_page_pass_thru |
| 기타 (Other) | 신규 추가된 설정 | `SETTINGS_CATEGORIES`에 미매핑된 항목. 확인 후 매핑 추가 필요 |

> **Rollback**: `Rollback Method` 컬럼으로 각 항목별 복원 가능 여부 표시. Editable=Yes 항목만 API 또는 대시보드에서 복원.

#### Security 시트 (5개)
| XLSX 시트 | 대시보드 위치 | Rollback 방법 |
|-----------|-------------|--------------|
| WAF | **Security > WAF > Custom rules** | phase별 규칙. `http_request_firewall_custom`, `http_ratelimit` 등 Ruleset API로 복원 |
| FW Rules | **Security > WAF** (레거시) | 레거시 방화벽 규칙. 신규 WAF Custom Rules로 마이그레이션 권장 |
| IP Access | **Security > WAF > Tools > IP Access Rules** | IP/CIDR 단위 allow/block/challenge 규칙 |
| Rate Limit | **Security > WAF** (레거시) | 레거시 Rate Limiting. 신규는 WAF Custom Rules의 Rate limiting 규칙 사용 |
| Page Rules | **Rules > Page Rules** | URL 패턴별 동작 규칙 (캐시, 리다이렉트 등). 최대 3개(Free)/125개(Enterprise) |

> **Rollback**: WAF 규칙은 Rulesets API(`PUT /zones/{zoneId}/rulesets/{rulesetId}`)로 일괄 복원. IP Access Rules는 개별 `POST /zones/{zoneId}/firewall/access_rules/rules`. Page Rules는 `POST /zones/{zoneId}/pagerules`.

#### Spectrum Apps 시트
| XLSX 컬럼 | 대시보드 위치 | 비고 |
|-----------|-------------|------|
| Dashboard Location | **Spectrum** | 모든 행 고정값 |
| protocol | **Spectrum** | TCP 또는 UDP |
| dns.name | **Spectrum > 앱 선택** | Spectrum 앱에 연결된 DNS 이름 |
| origin_direct / origin_dns | **Spectrum > 앱 선택 > Origin** | 오리진 서버 IP 또는 DNS |
| ip_firewall | **Spectrum > 앱 선택** | IP 방화벽 On/Off |
| proxy_protocol | **Spectrum > 앱 선택** | Proxy Protocol 버전 |
| tls | **Spectrum > 앱 선택** | TLS 종료 설정 |

> **Rollback**: Spectrum > Create Application에서 수동 재생성 또는 `POST /zones/{zoneId}/spectrum/apps` API 사용.

## Rollback API 엔드포인트

백업 JSON 데이터를 POST body에 담아 Cloudflare API로 복원 요청. 모든 엔드포인트는 `{ zoneId, backupData }` 형식.

| 엔드포인트 | 기능 | Cloudflare API |
|-----------|------|---------------|
| `POST /api/rollback/dns` | DNS 레코드 개별 생성 | `POST /dns_records` (레코드별) |
| `POST /api/rollback/dns-bind` | DNS BIND Import | `POST /dns_records/import` |
| `POST /api/rollback/settings` | Settings 개별 복원 | `PATCH /settings/{id}` (editable만) |
| `POST /api/rollback/waf` | WAF 룰셋 복원 | `PUT /rulesets/{id}` (custom만) |
| `POST /api/rollback/ip-access` | IP Access Rules 복원 | `POST /firewall/access_rules/rules` |
| `POST /api/rollback/page-rules` | Page Rules 복원 | `POST /pagerules` |
| `POST /api/rollback/spectrum` | Spectrum 앱 복원 | `POST /spectrum/apps` |

### Rollback 응답 형식
```json
{
  "success_count": 10,
  "fail_count": 1,
  "skip_count": 3,
  "errors": ["setting_id: error message"],
  "skipped": ["setting_id (read-only)"]
}
```

### Rollback 주의사항
- Settings: `editable: false` 항목은 자동 건너뜀 (skip_count로 보고)
- WAF: `kind: "managed"` 룰셋은 건너뜀 (custom만 복원)
- Spectrum: `id`, `created_on`, `modified_on` 필드는 제거 후 생성
- API Token에 **Write 권한** 필요 (Zone Write, DNS Write, Firewall Write, Spectrum Write)
- DNS 개별 생성은 기존 레코드와 충돌할 수 있음 — 사전 확인 권장

## Rollback UI 워크플로우

1. 사이드바에서 **Rollback** 클릭
2. Target Zone 확인 (Zone 선택 단계에서 선택한 Zone)
3. 백업 JSON 파일 업로드 (드래그&드롭 또는 파일 선택)
4. 파일 파싱 → 복원 가능한 항목 표시 (DNS, Settings, WAF, IP Access, Page Rules, Spectrum)
5. 항목 체크박스 선택 → **Execute Rollback** 클릭
6. 확인 모달 (빨간색 경고 테마) → **Confirm Rollback**
7. 항목별 순차 복원 → 진행률 바 + 실시간 로그
8. 결과: 성공/실패/건너뜀 카운트 + 상세 로그

## API 응답 구조 주의사항

Settings와 Spectrum은 standalone/full backup에서 래핑 구조가 다름:
- **Standalone**: `{ zone_id, settings: { [id]: {...} } }`
- **Full backup**: `{ settings: { setting_count, settings: { [id]: {...} } } }`

`addSettingsSheet`, `addSpectrumSheet` 등은 이 차이를 자동 감지해 unwrap 처리.
Rollback 시에도 `getRollbackParams`가 `backupData` 전체를 전달하여 handler에서 구조 감지.

## 문서 구조

```
docs/01-plan/     — 기능 기획 (요구사항, 기술 분석, 리스크)
docs/02-design/   — 설계 (함수 시그니처, 데이터 매핑, 구현 순서)
docs/03-analysis/ — 갭 분석 (설계 vs 구현 비교)
```
