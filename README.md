# vue-force-network-map-playground

> [`vue-force-network-map`](https://github.com/AzuraLight/vue-force-network-map) +
> [`vue-safe-iframe`](https://github.com/AzuraLight/vue-safe-iframe) 통합 시나리오 데모.

두 독립 라이브러리를 *실제* 결합해 쓰는 패턴을 보여주는 playground.
각 라이브러리는 단일 책임이므로, 통합 글루(`NodeIframeModal` 같은)는 여기 view 가 직접 조립합니다.

## 데모

| 시나리오 | 설명 |
|---|---|
| **NCS 학습자 맵** | NCS 능력단위 그래프 + hover 툴팁 + 클릭 시 상세 모달 |
| **iframe 익스플로러** | 학습 리소스 그래프 + 노드 클릭 시 iframe 모달 |
| **B 서비스 임베드** | 다른 출처의 페이지를 iframe 으로 띄우고 postMessage 로 부모와 통신 |

## 개발

```bash
pnpm install
pnpm dev
```

`vite.config.ts` 는 두 sibling 라이브러리(`../vue-force-network-map`, `../vue-safe-iframe`)의 *소스* 를
alias 로 직접 import 합니다. 빌드 단계 없이 같은 리포지토리 그룹에서 변경을 즉시 반영.

실제 npm 게시본으로 전환하려면:

1. `vite.config.ts` 의 `resolve.alias` 제거
2. `package.json` 의 `file:` 의존을 일반 버전 의존으로 변경
3. `npm i`

## 디렉토리

```
src/
├─ App.vue
├─ main.ts
└─ views/
   ├─ NodeIframeModal.vue          ← 두 라이브러리 결합 글루
   ├─ NcsLearnerMapView.vue
   ├─ NcsDetailModal.vue
   ├─ IframeExplorerView.vue
   ├─ AdminCourseEmbedView.vue
   ├─ ncs-sample.ts
   ├─ iframe-sample.ts
   └─ admin-sample.ts
```