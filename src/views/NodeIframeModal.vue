<script setup lang="ts">
/**
 * <NodeIframeModal> — 노드 클릭 시 열리는 iframe 모달.
 *
 * 구조: NodeIframeModal → ModalShell(셸) → IframeFrame(컨텐츠).
 *
 * Props
 *   - open          : 모달 노출 여부
 *   - node          : 표시할 노드 (`node.href` 가 있어야 모달이 열림)
 *   - targetOrigin  : postMessage 출처 검증 (cross-origin embed 권장)
 *   - sandbox       : iframe sandbox 속성 (선택)
 *
 * Emits
 *   - close   : 사용자가 모달을 닫았을 때
 *   - message : iframe 에서 postMessage 가 들어왔을 때 (출처 검증 통과 후)
 */
import { computed } from 'vue';
import type { ForceNode } from 'vue-force-network-map';
import type { IframeMessagePayload } from 'vue-safe-iframe';
import { ModalShell, IframeFrame } from 'vue-safe-iframe';

const props = defineProps<{
  open: boolean;
  node: ForceNode | null;
  targetOrigin?: string;
  sandbox?: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'message', payload: IframeMessagePayload): void;
}>();

const resolvedTitle = computed<string>(() => {
  if (!props.node) return '';
  return props.node.title ?? props.node.label;
});

const resolvedUrl = computed<string>(() => props.node?.href ?? '');

const canShow = computed<boolean>(() => props.open && Boolean(resolvedUrl.value));

function emitClose(): void {
  emit('close');
}

function relayMessage(payload: IframeMessagePayload): void {
  emit('message', payload);
}
</script>

<template>
  <ModalShell :open="canShow" :title="resolvedTitle" @close="emitClose">
    <IframeFrame
      v-if="resolvedUrl"
      :url="resolvedUrl"
      :target-origin="targetOrigin"
      :sandbox="sandbox"
      @message="relayMessage"
    />
  </ModalShell>
</template>
