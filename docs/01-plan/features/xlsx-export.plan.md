# Plan: XLSX Export 기능 추가

## 1. 개요

| 항목 | 내용 |
|------|------|
| Feature | xlsx-export |
| 프로젝트 | cf-backup-worker (Cloudflare Config Backup Tool) |
| 목적 | 백업 데이터를 JSON 외에 XLSX(Excel) 형식으로도 다운로드할 수 있도록 기능 추가 |
| 우선순위 | High |
| 작성일 | 2026-03-19 |

## 2. 배경 및 동기

### 현재 상태
- 백업 데이터는 **JSON** 또는 **BIND(텍스트)** 형식으로만 다운로드 가능
- JSON은 개발자에게 유용하지만, 비개발자(운영팀, 관리자)가 읽기 어려움

### 기대 효과
- Excel에서 바로 열어서 필터링/정렬/검토 가능
- 다수 Zone의 설정을 비교·감사하기 용이
- 비개발 직군도 백업 데이터를 쉽게 활용

## 3. 요구사항

### 3.1 기능 요구사항 (FR)

| ID | 요구사항 | 우선순위 |
|----|----------|----------|
| FR-01 | DNS 레코드를 XLSX 시트로 내보내기 (Type, Name, Content, TTL, Proxied, Priority, Comment 컬럼) | Must |
| FR-02 | Settings를 XLSX 시트로 내보내기 (Setting ID, Value, Editable, Modified On 컬럼) | Must |
| FR-03 | Security Rules를 XLSX로 내보내기 (WAF, Firewall, IP Access, Rate Limits, Page Rules 각각 별도 시트) | Should |
| FR-04 | Spectrum Apps를 XLSX 시트로 내보내기 | Could |
| FR-05 | Full Backup 시 모든 카테고리를 멀티 시트 1개 파일로 내보내기 | Must |
| FR-06 | 다중 Zone 선택 시 Zone별 개별 XLSX 다운로드 + 전체 ZIP 다운로드 | Should |
| FR-07 | UI에 XLSX 다운로드 버튼 추가 (기존 JSON 다운로드 옆) | Must |

### 3.2 비기능 요구사항 (NFR)

| ID | 요구사항 | 기준 |
|----|----------|------|
| NFR-01 | Cloudflare Worker 런타임 호환 (Node.js API 없이 동작) | Worker 환경에서 정상 실행 |
| NFR-02 | XLSX 생성이 Worker 메모리 제한(128MB) 내에서 동작 | DNS 10,000건 이하 기준 |
| NFR-03 | 추가 번들 사이즈 최소화 | 가능한 경량 라이브러리 사용 |

## 4. 기술 분석

### 4.1 XLSX 생성 라이브러리 선택

| 라이브러리 | 번들 크기 | Worker 호환 | 비고 |
|------------|-----------|-------------|------|
| **SheetJS (xlsx)** | ~300KB | ✅ 가능 (순수 JS) | 가장 널리 사용, 무료 CE 버전 |
| ExcelJS | ~500KB | ⚠️ 일부 Node API 의존 | 스타일링 풍부 |
| xlsx-populate | ~200KB | ⚠️ Buffer 의존 | 가볍지만 유지보수 불확실 |

**권장: SheetJS (xlsx) CE 버전** — Worker 런타임 호환성이 가장 좋고, 순수 JS 구현

### 4.2 구현 위치

| 구분 | 위치 | 설명 |
|------|------|------|
| XLSX 변환 로직 | `src/xlsx.js` (신규) | JSON → XLSX 변환 유틸리티 |
| API 엔드포인트 | `src/worker.js` | 기존 핸들러에 format 파라미터 추가 또는 별도 엔드포인트 |
| UI 버튼 | `src/html.js` | 다운로드 영역에 XLSX 버튼 추가 |

### 4.3 구현 방식 2가지 비교

| 방식 | 설명 | 장점 | 단점 |
|------|------|------|------|
| **A: 서버 생성** | Worker에서 XLSX 바이너리 생성 후 응답 | 클라이언트 부담 없음 | Worker 메모리/CPU 제한 |
| **B: 클라이언트 생성** | JSON 데이터를 브라우저에서 XLSX 변환 | Worker 부담 없음, 기존 API 변경 없음 | 브라우저에 SheetJS 로드 필요 |

**권장: 방식 B (클라이언트 생성)** — Worker 제약 없고, 기존 API 수정 불필요

### 4.4 방식 B 상세 흐름

```
[기존 JSON 백업 API 호출]
       ↓
[브라우저에서 JSON 데이터 수신]
       ↓
[SheetJS로 JSON → Workbook 변환]
       ↓
  ┌────┴────┐
  │ 시트 구성 │
  ├─────────┤
  │ DNS      │ ← records 배열 → 테이블
  │ Settings │ ← settings 객체 → 테이블
  │ WAF      │ ← waf_rulesets → 테이블
  │ Firewall │ ← firewall_rules → 테이블
  │ IP Rules │ ← ip_access_rules → 테이블
  │ Rate Lmt │ ← rate_limits → 테이블
  │ Page Rls │ ← page_rules → 테이블
  │ Spectrum │ ← spectrum_apps → 테이블
  └─────────┘
       ↓
[XLSX Blob 생성 → 다운로드]
```

## 5. 변경 범위

### 5.1 수정 파일

| 파일 | 변경 내용 |
|------|-----------|
| `src/html.js` | SheetJS CDN 로드, XLSX 변환 함수, XLSX 다운로드 버튼 추가 |
| `package.json` | (선택) SheetJS 의존성 추가 — CDN 사용 시 불필요 |

### 5.2 신규 파일

없음 (클라이언트 방식 선택 시 html.js 내에서 처리)

### 5.3 영향 없는 파일

| 파일 | 이유 |
|------|------|
| `src/worker.js` | 기존 API 변경 없음 — JSON 응답 그대로 활용 |
| `wrangler.toml` | 설정 변경 없음 |

## 6. 시트 구성 상세

### DNS 시트
| 컬럼 | 소스 필드 |
|-------|-----------|
| Type | `type` |
| Name | `name` |
| Content | `content` |
| TTL | `ttl` |
| Proxied | `proxied` |
| Priority | `priority` |
| Comment | `comment` |

### Settings 시트
| 컬럼 | 소스 필드 |
|-------|-----------|
| Setting ID | key from `settings` object |
| Value | `value` |
| Editable | `editable` |
| Modified On | `modified_on` |

### Security 시트 (각각 별도 시트)
- **WAF Rulesets**: ID, Name, Kind, Phase, Rules Count
- **Firewall Rules**: 전체 필드 flat
- **IP Access Rules**: 전체 필드 flat
- **Rate Limits**: 전체 필드 flat
- **Page Rules**: 전체 필드 flat

### Spectrum 시트
- App ID, Protocol, DNS Name, Origin Direct/DNS, Edge IPs

## 7. UI 변경 사항

### 결과 화면 (Step 5) 다운로드 버튼 영역

```
현재:
[Download All (JSON)] [Download zone1.json] [Download zone2.json]

변경 후:
[Download All (JSON)] [Download All (XLSX)] [Download zone1.json] [Download zone1.xlsx] ...
```

### 확인 모달에 포맷 선택은 불필요
- 백업 실행은 기존과 동일 (JSON 데이터 수신)
- 다운로드 시점에서 JSON/XLSX 선택

## 8. 위험 요소 및 대응

| 위험 | 영향 | 대응 |
|------|------|------|
| SheetJS CDN 장애 | XLSX 다운로드 불가 | JSON 다운로드는 항상 동작, XLSX는 부가 기능으로 위치 |
| 대용량 DNS 레코드 (10,000+건) | 브라우저 메모리 부족 가능 | 이미 JSON으로 메모리에 로드된 데이터이므로 추가 부담 미미 |
| 중첩 JSON 객체의 시트 변환 | Security Rules 등 복잡한 구조 | 최상위 필드만 컬럼으로, 중첩 객체는 JSON.stringify로 셀 값 처리 |

## 9. 구현 계획

| 단계 | 작업 | 예상 |
|------|------|------|
| 1 | SheetJS CDN 스크립트 태그 추가 (`html.js`) | 소규모 |
| 2 | JSON→Workbook 변환 함수 구현 (`convertToXlsx`) | 중규모 |
| 3 | 시트별 데이터 매핑 로직 (DNS, Settings, Security, Spectrum) | 중규모 |
| 4 | UI에 XLSX 다운로드 버튼 추가 | 소규모 |
| 5 | 멀티 Zone XLSX 다운로드 처리 | 소규모 |
| 6 | 테스트 (로컬 dev 서버에서 수동 검증) | 소규모 |

## 10. 성공 기준

- [ ] 각 백업 타입(DNS, Settings, Security, Spectrum, Full)에 대해 XLSX 다운로드 가능
- [ ] Full Backup 시 멀티 시트 1개 파일로 다운로드 가능
- [ ] 생성된 XLSX가 Excel/Google Sheets에서 정상적으로 열림
- [ ] 기존 JSON/BIND 다운로드 기능에 영향 없음
- [ ] Worker 배포 후 정상 동작
