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
 * hover 툴팁은 라이브러리 표면(@node-hover) 검증 차원에서 view 가 직접 구현.
 * lib 에 툴팁 컴포넌트를 두지 않은 이유: 위치 정책(커서/노드/외부 패널)이 도메인마다 다름.
 */
import { computed, ref, shallowRef } from 'vue';
import {
  ForceNetworkMap,
  ForceControls,
  defaultSettings,
  type ForceNode,
  type ForceSettings,
} from 'vue-force-network-map';
import NcsDetailModal from './NcsDetailModal.vue';
import { buildNcsLearnerGraph } from './ncs-sample';

const settings = ref<ForceSettings>({ ...defaultSettings });
const graph = shallowRef(buildNcsLearnerGraph());

const selectedNode = ref<ForceNode | null>(null);
const isModalOpen = ref(false);
const selectedId = computed<string | null>(() => selectedNode.value?.id ?? null);

const hoveredNode = ref<ForceNode | null>(null);
const mouseX = ref(0);
const mouseY = ref(0);

const canvasRef = ref<HTMLElement | null>(null);

function handleNodeClick(node: ForceNode): void {
  selectedNode.value = node;
  if (node.ncs) isModalOpen.value = true;
}

function handleNodeHover(node: ForceNode | null): void {
  hoveredNode.value = node;
}

function trackMouse(event: MouseEvent): void {
  if (!canvasRef.value) return;
  const rect = canvasRef.value.getBoundingClientRect();
  mouseX.value = event.clientX - rect.left;
  mouseY.value = event.clientY - rect.top;
}

function closeModal(): void {
  isModalOpen.value = false;
}

function clearSelection(): void {
  selectedNode.value = null;
  isModalOpen.value = false;
}

const tooltipNode = computed<ForceNode | null>(() => {
  const node = hoveredNode.value;
  if (!node || !node.ncs) return null;
  return node;
});

const TOOLTIP_OFFSET = 14;

const tooltipStyle = computed<Record<string, string>>(() => ({
  transform: `translate(${mouseX.value + TOOLTIP_OFFSET}px, ${mouseY.value + TOOLTIP_OFFSET}px)`,
}));
</script>

<template>
  <div class="view">
    <header class="view-header">
      <h1>NCS 학습자 네트워크 맵</h1>
      <p>
        드래그 · 줌 · 노드 hover 로 NCS 요약 · 클릭으로 상세 모달 · 컨트롤로 force 튜닝
      </p>
    </header>
    <main class="view-main">
      <div ref="canvasRef" class="canvas" @mousemove="trackMouse">
        <ForceNetworkMap
          :graph="graph"
          :settings="settings"
          :selected-id="selectedId"
          @node-click="handleNodeClick"
          @node-hover="handleNodeHover"
          @background-click="clearSelection"
        >
          <ForceControls v-model="settings" />
        </ForceNetworkMap>
        <aside
          v-if="tooltipNode && tooltipNode.ncs"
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

.ncs-tooltip {
  position: absolute;
  top: 0;
  left: 0;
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
