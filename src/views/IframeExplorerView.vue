<script setup lang="ts">
import NodeIframeModal from './NodeIframeModal.vue';
/**
 * <IframeExplorerView>
 * ----------------------------------------------------------------------------
 * iframe 모달 활성 예제 화면.
 *
 * 책임:
 *  - 학습 리소스 샘플 그래프(외부 URL 포함) 소유
 *  - 선택/모달 상태 관리
 *  - lib 컴포넌트(ForceNetworkMap / ForceControls / NodeIframeModal) 조립
 *
 * NcsLearnerMapView 와 동일한 패턴 — 도메인 데이터·상태는 view 가, lib 은 컴포넌트만.
 */
import { computed, ref, shallowRef } from 'vue';
import {
  ForceNetworkMap,
  ForceControls,
  defaultSettings,
  type ForceNode,
  type ForceSettings,
} from 'vue-force-network-map';
import { buildIframeExplorerGraph } from './iframe-sample';

const settings = ref<ForceSettings>({ ...defaultSettings });
const graph = shallowRef(buildIframeExplorerGraph());

const selectedNode = ref<ForceNode | null>(null);
const isModalOpen = ref(false);
const selectedId = computed<string | null>(() => selectedNode.value?.id ?? null);

function handleNodeClick(node: ForceNode): void {
  selectedNode.value = node;
  if (node.href) isModalOpen.value = true;
}

function closeModal(): void {
  isModalOpen.value = false;
}

function clearSelection(): void {
  selectedNode.value = null;
  isModalOpen.value = false;
}
</script>

<template>
  <div class="view">
    <header class="view-header">
      <h1>학습 리소스 익스플로러 (iframe 예제)</h1>
      <p>노드를 클릭하면 외부 학습 리소스가 iframe 모달에서 열립니다.</p>
    </header>
    <main class="view-main">
      <ForceNetworkMap
        :graph="graph"
        :settings="settings"
        :selected-id="selectedId"
        @node-click="handleNodeClick"
        @background-click="clearSelection"
      >
        <ForceControls v-model="settings" />
      </ForceNetworkMap>
    </main>
    <NodeIframeModal :open="isModalOpen" :node="selectedNode" @close="closeModal" />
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
  flex: 1;
  min-width: 0;
}
</style>
