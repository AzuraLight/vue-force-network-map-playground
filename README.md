# vue-force-network-map-playground

> [`vue-force-network-map`](https://github.com/AzuraLight/vue-force-network-map) +
> [`vue-bullseye-chart`](https://github.com/AzuraLight/vue-bullseye-chart) +
> [`vue-safe-iframe`](https://github.com/AzuraLight/vue-safe-iframe) 통합 시나리오 데모.

세 독립 라이브러리를 *실제* 결합해 쓰는 패턴을 보여주는 playground.
각 라이브러리는 단일 책임이므로, 통합 글루(`NodeIframeModal` 같은)는 여기 view 가 직접 조립합니다.

## 데모

| 시나리오 | 설명 |
|---|---|
| **NCS 학습자 맵** | 중심 → 능력군 → 능력단위 3단 트리 + 노드 앵커 hover 툴팁 + 클릭 시 상세 모달 |
| **역량 로드맵 (radial)** | 같은 트리를 숙련도 관점으로 재배치 — 중심에 가까울수록 숙련. 능력군 경로 펄스 |
| **NCS 역량 적합도** | 능력단위별 적합도를 bullseye 차트로 |
| **iframe 익스플로러** | 학습 리소스 그래프 + 노드 클릭 시 iframe 모달 |
| **B 서비스 임베드** | 다른 출처의 페이지를 iframe 으로 띄우고 postMessage 로 부모와 통신 |

## 네트워크맵 연동 포인트

`vue-force-network-map` 의 어떤 표면을 어디서 쓰는지 — 라이브러리 변경 시 회귀 확인 지점입니다.

| 라이브러리 표면 | 쓰는 곳 | 비고 |
|---|---|---|
| `layout="radial" \| "cluster"` | 학습자 맵(토글), 로드맵(고정) | 샘플 그래프가 깊이 3 트리라 링이 3단으로 잡힘 |
| `:radial-radius` | 로드맵 | 각도는 트리 그대로, 반지름만 숙련도로 — 불스아이 배치 |
| `useCamera` | 학습자 맵, 로드맵 | `lookAtNode` / `frameAll` / `reset` / `playIntro` |
| `getNodePosition(id)` | 학습자 맵 | hover 툴팁을 커서가 아니라 **노드 좌표**에 앵커 (rAF 로 추적) |
| `:highlight-ids` + `:link-pulse` | 로드맵 | 선택한 능력군 서브트리에만 전류 연출 |
| `:link-curve` | 로드맵 | 0.12 곡률 |
| `:selected-id` / `@node-click` / `@background-click` | 전 뷰 | 선택·모달 상태는 view 가 소유 |
| `ForceControls` | 학습자 맵, iframe 익스플로러 | `v-model="settings"` |

> 펄스 외형(`path.fnm-pulse`)은 라이브러리가 아니라 **소비자 CSS** 가 정의합니다.
> 라이브러리는 트윈 path 만 만들고, 표시 대상은 `highlightIds` 로 제한합니다.

## 샘플 데이터

`ncs-sample.ts` 는 NCS 분류 체계를 그대로 따르는 깊이 3 트리를 만듭니다.

```
김춘식(self)
├─ 응용SW엔지니어링(skill)  ├─ Python 프로그래밍(unit, ncs)
│                            └─ API 설계·구현(unit, ncs)
├─ 데이터분석(skill)         ├─ 데이터 수집·전처리(unit, ncs)
│                            └─ 탐색적 데이터 분석(unit, ncs)
├─ 인공지능(skill)           ├─ 머신러닝 모델링(unit, ncs)
│                            └─ 딥러닝 응용(unit, ncs)
└─ 이도윤 · 박서연 · 최민준(peer)
```

능력단위를 중앙이 아니라 **소속 능력군에 매다는** 것이 핵심입니다 — 그래야 radial 레이아웃이
의미를 가지고, 실제 NCS 중분류/세분류 관계와도 일치합니다. 각 능력단위의 `proficiency`(0~1)는
`UNIT_PROFICIENCY` 로 노출되어 로드맵의 `radialRadius` 입력이 됩니다.

## 개발

```bash
pnpm install
pnpm dev
```

`vite.config.ts` 는 세 sibling 라이브러리(`../vue-force-network-map`, `../vue-bullseye-chart`,
`../vue-safe-iframe`)의 *소스* 를 alias 로 직접 import 합니다. 빌드 단계 없이 같은 리포지토리
그룹에서 변경을 즉시 반영.

실제 npm 게시본으로 전환하려면:

1. `vite.config.ts` 의 `resolve.alias` 제거
2. `package.json` 의 `file:` 의존을 일반 버전 의존으로 변경
3. `npm i`

> `vue-tsc -b` 는 소스 옆에 `.js` / `.vue.js` 를 떨굽니다. 남아 있으면 번들러가 `.ts` 대신
> 그 산출물을 집어 빌드가 깨지므로 `.gitignore` 로 막아뒀습니다. 타입 확인은 `pnpm typecheck`
> (`vue-tsc --noEmit`) 를 쓰세요.

## 디렉토리

```
src/
├─ App.vue
├─ main.ts
└─ views/
   ├─ NodeIframeModal.vue          ← 두 라이브러리 결합 글루
   ├─ NcsLearnerMapView.vue
   ├─ NcsRoadmapView.vue           ← radial + 숙련도 반지름 + 펄스
   ├─ NcsCompetencyBullseyeView.vue
   ├─ NcsDetailModal.vue
   ├─ IframeExplorerView.vue
   ├─ AdminCourseEmbedView.vue
   ├─ ncs-sample.ts                ← 깊이 3 NCS 트리 + 숙련도
   ├─ ncs-bullseye-sample.ts
   ├─ iframe-sample.ts
   └─ admin-sample.ts
```
