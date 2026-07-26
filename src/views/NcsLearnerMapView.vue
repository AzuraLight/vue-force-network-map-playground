<script setup lang="ts">
/**
 * <NcsLearnerMapView>
 * ----------------------------------------------------------------------------
 * NCS 학습자 네트워크 데모 화면.
 *
 * 책임:
 *  - 도메인 데이터(NCS 샘플 그래프) 소유
 *  - 선택/hover/모달 상태 관리
 *  - lib 컴포넌트(ForceNetworkMap / ForceControls / NcsDetailModal) 조립
 *
 * hover 툴팁은 라이브러리 표면 검증 차원에서 view 가 직접 구현하되, 위치는 커서가 아니라
 * `getNodePosition(id)` 가 준 **노드 좌표**에 앵커합니다 — 줌·드래그 중에도 노드에 붙어 있고,
 * 노드가 화면 오른쪽 끝에 있으면 툴팁이 왼쪽으로 뒤집힙니다.
 * lib 에 툴팁 컴포넌트를 두지 않은 이유: 위치 정책(커서/노드/외부 패널)이 도메인마다 다름.
 */
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue';
import {
  ForceNetworkMap,
  ForceControls,
  useCamera,
  defaultSettings,
  type ForceNode,
  type ForceSettings,
  type GraphLayout,
  type HasCamera,
  type NodeViewportPosition,
} from 'vue-force-network-map';
import NcsDetailModal from './NcsDetailModal.vue';
import { buildNcsLearnerGraph, GROUP_IDS, LEARNER_ID } from './ncs-sample';

/** 컴포넌트가 노출하는 표면 중 이 뷰가 쓰는 부분. */
type MapExposed = HasCamera & {
  getNodePosition: (id: string) => NodeViewportPosition | null;
};

const settings = ref<ForceSettings>({ ...defaultSettings });
const graph = shallowRef(buildNcsLearnerGraph());
const layout = ref<GraphLayout>('radial');

const mapRef = ref<MapExposed | null>(null);
const camera = useCamera(mapRef);

const selectedNode = ref<ForceNode | null>(null);
const isModalOpen = ref(false);
const selectedId = computed<string | null>(() => selectedNode.value?.id ?? null);

const hoveredNode = shallowRef<ForceNode | null>(null);
const tooltipAnchor = ref<NodeViewportPosition | null>(null);
let rafId = 0;

function handleNodeClick(node: ForceNode): void {
  selectedNode.value = node;
  if (node.ncs) isModalOpen.value = true;
}

/** hover 중인 노드 좌표를 매 프레임 다시 읽어 툴팁이 노드를 따라가게 합니다. */
function trackTooltipAnchor(): void {
  const node = hoveredNode.value;
  if (!node) return;
  tooltipAnchor.value = mapRef.value?.getNodePosition(node.id) ?? null;
  rafId = requestAnimationFrame(trackTooltipAnchor);
}

function handleNodeHover(node: ForceNode | null): void {
  cancelAnimationFrame(rafId);
  rafId = 0;
  hoveredNode.value = node?.ncs ? node : null;
  tooltipAnchor.value = null;
  if (hoveredNode.value) trackTooltipAnchor();
}

onBeforeUnmount(() => cancelAnimationFrame(rafId));

function closeModal(): void {
  isModalOpen.value = false;
}

function clearSelection(): void {
  selectedNode.value = null;
  isModalOpen.value = false;
}

const tooltipNode = computed<ForceNode | null>(() => hoveredNode.value);

const TOOLTIP_GAP = 14;
const TOOLTIP_WIDTH = 280;

/** 노드 오른쪽에 붙이되, 호스트 오른쪽 끝에 가까우면 왼쪽으로 뒤집습니다. */
const tooltipStyle = computed<Record<string, string>>(() => {
  const pos = tooltipAnchor.value;
  if (!pos) return { display: 'none' } as Record<string, string>;
  const flip = pos.x + pos.r + TOOLTIP_GAP + TOOLTIP_WIDTH > pos.hostWidth;
  return {
    left: `${flip ? pos.x - pos.r - TOOLTIP_GAP : pos.x + pos.r + TOOLTIP_GAP}px`,
    top: `${pos.y}px`,
    transform: flip ? 'translate(-100%, -50%)' : 'translateY(-50%)',
  };
});

let groupCursor = 0;

/** 능력군을 하나씩 순회하며 카메라를 옮깁니다. */
function focusNextGroup(): void {
  const id = GROUP_IDS[groupCursor % GROUP_IDS.length];
  groupCursor += 1;
  if (id) camera.lookAtNode(id, { zoom: 1.7 });
}
</script>

<template>
  <div class="view">
    <header class="view-header">
      <h1>NCS 학습자 네트워크 맵</h1>
      <p>
        중심 → 능력군(중분류) → 능력단위(세분류) 3단 트리. hover 로 NCS 요약 · 클릭으로 상세 모달
        · 컨트롤로 force 튜닝
      </p>
      <div class="toolbar">
        <div class="toolbar-group" role="group" aria-label="레이아웃">
          <button type="button" :class="{ active: layout === 'radial' }" @click="layout = 'radial'">
            radial
          </button>
          <button type="button" :class="{ active: layout === 'cluster' }" @click="layout = 'cluster'">
            cluster
          </button>
        </div>
        <div class="toolbar-group" role="group" aria-label="카메라">
          <button type="button" @click="focusNextGroup">다음 능력군</button>
          <button type="button" @click="camera.lookAtNode(LEARNER_ID, { zoom: 2 })">학습자</button>
          <button type="button" @click="camera.frameAll()">전체 맞춤</button>
          <button type="button" @click="camera.reset()">기본 뷰</button>
        </div>
      </div>
    </header>
    <main class="view-main">
      <div class="canvas">
        <ForceNetworkMap
          ref="mapRef"
          :graph="graph"
          :settings="settings"
          :layout="layout"
          :selected-id="selectedId"
          @node-click="handleNodeClick"
          @node-hover="handleNodeHover"
          @background-click="clearSelection"
        >
          <ForceControls v-model="settings" />
        </ForceNetworkMap>
        <aside
          v-if="tooltipNode && tooltipNode.ncs && tooltipAnchor"
          class="ncs-tooltip"
          role="tooltip"
          :style="tooltipStyle"
        >
          <div class="ncs-tooltip-title">{{ tooltipNode.title ?? tooltipNode.label }}</div>
          <dl class="ncs-tooltip-meta">
            <div><dt>코드</dt><dd>{{ tooltipNode.ncs.code }}</dd></div>
            <div><dt>수준</dt><dd>Lv {{ tooltipNode.ncs.level }}</dd></div>
            <div><dt>분류</dt><dd>{{ tooltipNode.ncs.category }}</dd></div>
          </dl>
          <p class="ncs-tooltip-hint">클릭해 상세 보기</p>
        </aside>
      </div>
    </main>
    <NcsDetailModal :open="isModalOpen" :node="selectedNode" @close="closeModal" />
  </div>
</template>

<style scoped>
.view {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
  gap: 16px;
  box-sizing: border-box;
}
.view-header h1 {
  margin: 0;
  font-size: 18px;
}
.view-header p {
  margin: 4px 0 0;
  font-size: 12px;
  color: #6b7280;
}
.view-main {
  flex: 1;
  display: flex;
  gap: 16px;
  min-height: 0;
}
.canvas {
  position: relative;
  flex: 1;
  min-width: 0;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 10px;
}
.toolbar-group { display: flex; gap: 6px; }
.toolbar-group button {
  padding: 5px 11px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 6px;
  font-size: 12px;
  color: #374151;
  cursor: pointer;
}
.toolbar-group button:hover { background: #eef2ff; color: #4338ca; }
.toolbar-group button.active {
  background: #eef2ff;
  color: #4338ca;
  border-color: #c7d2fe;
  font-weight: 600;
}

/* 커서가 아니라 getNodePosition 이 준 노드 좌표에 앵커됩니다. */
.ncs-tooltip {
  position: absolute;
  pointer-events: none;
  background: rgba(17, 24, 39, 0.94);
  color: #f3f4f6;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.5;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.25);
  max-width: 280px;
  z-index: 10;
}
.ncs-tooltip-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
}
.ncs-tooltip-meta {
  display: grid;
  grid-template-columns: max-content 1fr;
  column-gap: 10px;
  row-gap: 2px;
  margin: 0;
}
.ncs-tooltip-meta > div {
  display: contents;
}
.ncs-tooltip-meta dt {
  color: #9ca3af;
  font-weight: 500;
}
.ncs-tooltip-meta dd {
  margin: 0;
  color: #f3f4f6;
}
.ncs-tooltip-hint {
  margin: 8px 0 0;
  font-size: 11px;
  color: #c7d2fe;
}
</style>
