# cf-backup-worker

Cloudflare Zone 설정을 백업하고 다양한 포맷(JSON, BIND, XLSX)으로 내보낼 수 있는 Cloudflare Worker 기반 웹 도구입니다.

## 주요 기능

- **DNS 레코드 백업** - JSON 및 BIND 포맷 지원
- **Zone 설정 백업** - 캐시, SSL, 보안 등 전체 설정 내보내기
- **보안 규칙 백업** - WAF, 방화벽 규칙, IP 접근 규칙, Rate Limit, Page Rules
- **Spectrum 앱 백업** - Spectrum 애플리케이션 설정 내보내기
- **전체 백업** - 위 모든 항목을 한 번에 백업
- **XLSX 내보내기** - SheetJS 기반 Excel 파일 생성 (클라이언트 사이드)
- **멀티 Zone 지원** - 여러 Zone을 동시에 선택하여 백업

## 기술 스택

| 구분 | 기술 |
|------|------|
| 런타임 | Cloudflare Workers (V8) |
| CLI | Wrangler v3 |
| 프론트엔드 | Vanilla JavaScript (SPA) |
| XLSX 생성 | SheetJS CE v0.20.3 (CDN) |
| API | Cloudflare API v4 |
| 인증 | Bearer Token (사용자 입력) |

## 프로젝트 구조

```
cf-backup-worker/
├── src/
│   ├── worker.js          # Worker 엔트리포인트 (REST API)
│   └── html.js            # 웹 UI (SPA)
├── docs/
│   ├── 01-plan/           # 기능 기획 문서
│   ├── 02-design/         # 설계 문서
│   └── 03-analysis/       # 갭 분석 문서
├── wrangler.toml          # Worker 설정
└── package.json
```

## 시작하기

### 사전 요구사항

- Node.js
- Cloudflare 계정 및 API Token

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 로컬 개발 서버 실행 (http://localhost:8787)
npm run dev

# Cloudflare Workers 배포
npm run deploy

# 실시간 로그 확인
npm run tail
```

### 사용 방법

1. 웹 UI에 접속하여 Cloudflare API Token 입력
2. 계정 선택
3. 백업할 Zone 선택 (복수 선택 가능)
4. 백업 유형 선택 (DNS, 설정, 보안, Spectrum, 전체, BIND)
5. JSON, XLSX, 또는 BIND 포맷으로 다운로드

### 필요한 API Token 권한

| 권한 | 용도 |
|------|------|
| Zone Read | Zone 목록 조회 |
| DNS Read | DNS 레코드 조회 |
| Zone Settings Read | Zone 설정 조회 |
| Firewall Services Read | WAF, 방화벽 규칙, IP 접근 규칙 조회 |
| Page Rules Read | Page Rules 조회 |

## API 엔드포인트

| 엔드포인트 | 메서드 | 설명 |
|------------|--------|------|
| `/` | GET | 웹 UI |
| `/api/accounts` | POST | 계정 목록 조회 |
| `/api/zones` | POST | Zone 목록 조회 |
| `/api/backup/dns` | POST | DNS 레코드 백업 (JSON) |
| `/api/backup/dns-bind` | POST | DNS 레코드 백업 (BIND) |
| `/api/backup/settings` | POST | Zone 설정 백업 |
| `/api/backup/security` | POST | 보안 규칙 백업 |
| `/api/backup/spectrum` | POST | Spectrum 앱 백업 |
| `/api/backup/full` | POST | 전체 백업 |

### 요청 예시

```bash
curl -X POST https://<worker-url>/api/backup/dns \
  -H "Authorization: Bearer <YOUR_API_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"zoneId": "<ZONE_ID>"}'
```

## 설계 특징

- **Stateless** - Worker에 영구 스토리지 없음, 매 요청 독립 처리
- **클라이언트 사이드 XLSX 생성** - Worker 메모리/CPU 제한 회피
- **페이지네이션 지원** - 대량 레코드 자동 처리
- **CORS 지원** - 외부 대시보드 연동 가능
- **다크 테마 UI** - GitHub 스타일 다크 모드
