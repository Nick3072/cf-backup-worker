# Gap Analysis: xlsx-export

## 분석 개요

| 항목 | 내용 |
|------|------|
| Feature | xlsx-export |
| Design 문서 | `docs/02-design/features/xlsx-export.design.md` |
| 구현 파일 | `src/html.js` |
| 분석일 | 2026-03-19 |
| Match Rate | **97%** |

## 점수 요약

| 카테고리 | 점수 | 상태 |
|----------|:----:|:----:|
| Design Match | 97% | PASS |
| Architecture Compliance | 100% | PASS |
| Convention Compliance | 100% | PASS |
| **Overall** | **97%** | **PASS** |

## 상세 항목별 비교 (16개 항목)

| # | 항목 | 상태 | 비고 |
|---|------|:----:|------|
| 1 | SheetJS CDN script tag | MATCH | L8, 정확한 URL 및 위치 |
| 2 | `lastBackupType` 변수 | MATCH | L653 선언, L763 저장 |
| 3 | `shortenZoneName()` | MATCH | L941, 20자 기준 |
| 4 | `addDnsSheet()` | MATCH | L946, 7컬럼 + col widths |
| 5 | `addSettingsSheet()` | MATCH | L970, 4컬럼 + 추가 type guard |
| 6 | `addFlatSheet()` | MATCH+ | L993, null/undefined 개선 |
| 7 | `addSecuritySheets()` | MATCH+ | L1011, WAF null guard 개선 |
| 8 | `addSpectrumSheet()` | MATCH+ | L1039, null/undefined 개선 |
| 9 | `convertToXlsx()` | MATCH+ | L1058, empty workbook guard 추가 |
| 10 | `convertAllToXlsx()` | MATCH+ | L1090, empty workbook guard 추가 |
| 11 | `showResults()` XLSX 버튼 | MATCH | L897, XLSX 가용성 체크 포함 |
| 12 | `handleDownload()` 확장 | CHANGED | `lastBackupType`만 사용 (기능 동일) |
| 13 | dns-bind XLSX 제외 | MATCH | dns-bind branch에 XLSX 없음 |
| 14 | 빈 데이터 시트 스킵 | MATCH+ | workbook 레벨 guard 추가 |
| 15 | XLSX undefined 체크 | MATCH | 3곳 모두 체크 |
| 16 | 중첩 객체 JSON.stringify | MATCH | 4개 함수에서 처리 |

## 차이점 분석

### 개선 사항 (Design 대비 추가)

| 항목 | 위치 | 설명 | 영향 |
|------|------|------|------|
| Settings type guard | L972 | `typeof settings !== 'object'` 방어 코드 | Low |
| Empty workbook guard | L1081, L1122 | 빈 workbook 다운로드 방지 | Low |
| XLSX 버튼 스타일 | L897, L903 | 초록색으로 JSON과 시각 구분 | Low |
| WAF null guard | L1015 | `rulesets` 추가 null 체크 | Low |
| null/undefined 처리 | L1001, L1048 | 명시적 빈 문자열 변환 | Low |

### 변경 사항

| 항목 | Design | 구현 | 영향 |
|------|--------|------|------|
| handleDownload fallback | `pendingBackupType \|\| lastBackupType` | `lastBackupType`만 | None (기능 동일) |

> `pendingBackupType`은 `closeModal()`에서 `''`로 초기화되므로 다운로드 시점에 항상 falsy.
> 따라서 `lastBackupType`만 사용해도 동일한 결과.

## 결론

| 지표 | 값 |
|------|-----|
| 전체 항목 | 16 |
| 완전 일치 | 14 |
| 개선 포함 일치 | 5 (14 중) |
| 사소한 변경 | 1 (기능 동일) |
| 누락 기능 | 0 |
| Critical Gap | **0** |
| **Match Rate** | **97%** |

구현이 Design 문서를 충실히 반영하며, 추가된 방어 코드로 오히려 견고성이 향상됨.
