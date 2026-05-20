<script setup lang="ts">
/**
 * <NcsDetailModal> — NCS 능력단위 정보를 카드 형태로 보여주는 모달.
 *
 * 구조: ModalShell(셸) → NCS 정보 카드(컨텐츠).
 * `node.ncs` 가 있으면 NCS 카드, 아니면 모달이 열리지 않습니다.
 */
import { computed } from 'vue';
import { type ForceNode, type NcsInfo } from 'vue-force-network-map';
import { ModalShell } from 'vue-safe-iframe';

const props = defineProps<{ open: boolean; node: ForceNode | null }>();
const emit = defineEmits<{ (e: 'close'): void }>();

const ncs = computed<NcsInfo | null>(() => props.node?.ncs ?? null);
const title = computed<string>(() => props.node?.label ?? '');
const canShow = computed<boolean>(() => props.open && ncs.value !== null);

function emitClose(): void {
  emit('close');
}

function formatLevel(level: number): string {
  return `Level ${level}`;
}
</script>

<template>
  <ModalShell :open="canShow" :title="title" @close="emitClose">
    <article v-if="ncs" class="ncs-card">
      <header class="ncs-meta">
        <span class="ncs-code">{{ ncs.code }}</span>
        <span class="ncs-level">{{ formatLevel(ncs.level) }}</span>
        <span class="ncs-category">{{ ncs.category }}</span>
      </header>

      <section class="ncs-section">
        <h3>능력단위 정의</h3>
        <p>{{ ncs.definition }}</p>
      </section>

      <section v-if="ncs.elements?.length" class="ncs-section">
        <h3>능력단위요소</h3>
        <ul>
          <li v-for="el in ncs.elements" :key="el">{{ el }}</li>
        </ul>
      </section>

      <section v-if="ncs.criteria?.length" class="ncs-section">
        <h3>수행준거</h3>
        <ol>
          <li v-for="c in ncs.criteria" :key="c">{{ c }}</li>
        </ol>
      </section>

      <footer v-if="ncs.refUrl" class="ncs-footer">
        <a :href="ncs.refUrl" target="_blank" rel="noreferrer">ncs.go.kr 에서 원본 보기 ↗</a>
      </footer>
    </article>
  </ModalShell>
</template>

<style scoped>
.ncs-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 24px;
  overflow-y: auto;
  color: #1f2937;
}
.ncs-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}
.ncs-code {
  background: #eef2ff;
  color: #4338ca;
  padding: 4px 10px;
  border-radius: 999px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.ncs-level {
  background: #ecfdf5;
  color: #047857;
  padding: 4px 10px;
  border-radius: 999px;
  font-weight: 600;
}
.ncs-category {
  color: #6b7280;
}
.ncs-section h3 {
  font-size: 13px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 6px;
}
.ncs-section p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #374151;
}
.ncs-section ul,
.ncs-section ol {
  margin: 0;
  padding-left: 18px;
  font-size: 13.5px;
  line-height: 1.7;
  color: #374151;
}
.ncs-footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid #f3f4f6;
}
.ncs-footer a {
  font-size: 13px;
  color: #6366f1;
  text-decoration: none;
}
.ncs-footer a:hover {
  text-decoration: underline;
}
</style>
