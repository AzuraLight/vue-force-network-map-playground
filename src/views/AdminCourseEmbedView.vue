<script setup lang="ts">
import NodeIframeModal from './NodeIframeModal.vue';
/**
 * <AdminCourseEmbedView>
 * ----------------------------------------------------------------------------
 * B 서비스(다른 출처) 임베드 시나리오 예제.
 *
 * 흐름:
 *   1. 사용자가 과정 노드 클릭
 *   2. NodeIframeModal 이 B 의 페이지(admin-mock.html)를 iframe 으로 표시
 *   3. iframe 안에서 [이 과정 선택] / [닫기] 버튼 → postMessage 로 parent 에 알림
 *   4. parent(이 view)는 메시지 타입에 따라 토스트 표시 / 모달 닫기
 *
 * 실제 운영에선 `targetOrigin` 을 B 서비스 origin 으로 명시해야 합니다.
 */
import { computed, ref, shallowRef } from 'vue';
import {
  ForceNetworkMap,
  ForceControls,
  defaultSettings,
  type ForceNode,
  type ForceSettings,
} from 'vue-force-network-map';
import type { IframeMessagePayload } from 'vue-safe-iframe';
import { buildAdminCourseGraph } from './admin-sample';

const settings = ref<ForceSettings>({ ...defaultSettings });
const graph = shallowRef(buildAdminCourseGraph());

const selectedNode = ref<ForceNode | null>(null);
const isModalOpen = ref(false);
const selectedId = computed<string | null>(() => selectedNode.value?.id ?? null);

/** 마지막 수신 메시지(시연용 토스트). */
const lastMessage = ref<string | null>(null);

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

function handleIframeMessage(payload: IframeMessagePayload): void {
  const message = parseMessage(payload.data);
  if (!message) return;
  if (message.type === 'admin:course-selected') {
    showToast(`✓ "${message.payload?.name}" 과정이 선택되었습니다`);
    closeModal();
  }
  if (message.type === 'admin:close') {
    closeModal();
  }
}

interface IncomingMessage {
  type: string;
  payload?: { code?: string; name?: string };
}

function parseMessage(data: unknown): IncomingMessage | null {
  if (!data || typeof data !== 'object') return null;
  const candidate = data as IncomingMessage;
  if (typeof candidate.type !== 'string') return null;
  return candidate;
}

function showToast(text: string): void {
  lastMessage.value = text;
  window.setTimeout(() => (lastMessage.value = null), 2400);
}
</script>

<template>
  <div class="view">
    <header class="view-header">
      <h1>B 서비스 임베드 예제</h1>
      <p>
        과정 노드를 클릭하면 B(admin) 페이지가 iframe 모달에 열립니다.
        모달 안에서 버튼을 누르면 postMessage 로 이 view 에 결과가 전달됩니다.
      </p>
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

    <NodeIframeModal
      :open="isModalOpen"
      :node="selectedNode"
      sandbox="allow-scripts allow-forms allow-popups"
      @close="closeModal"
      @message="handleIframeMessage"
    />

    <transition name="toast">
      <div v-if="lastMessage" class="toast">{{ lastMessage }}</div>
    </transition>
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
  position: relative;
}
.view-header h1 { margin: 0; font-size: 18px; }
.view-header p { margin: 4px 0 0; font-size: 12px; color: #6b7280; }
.view-main {
  flex: 1;
  display: flex;
  gap: 16px;
  min-height: 0;
}
.canvas { flex: 1; min-width: 0; }

.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: #111827;
  color: #f9fafb;
  padding: 10px 16px;
  border-radius: 999px;
  font-size: 13px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.25);
  z-index: 10000;
}
.toast-enter-from, .toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(12px);
}
.toast-enter-active, .toast-leave-active {
  transition: opacity 200ms, transform 200ms;
}
</style>
