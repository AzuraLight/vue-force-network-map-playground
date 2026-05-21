<script setup lang="ts">
/**
 * <NcsCompetencyBullseyeView>
 * ----------------------------------------------------------------------------
 * NCS 역량 적합도를 bullseye 로 시각화하는 데모 화면.
 *
 * 동일한 NCS 도메인 데이터를 다른 표현으로 — `<NcsLearnerMapView>` 가 *네트워크* 라면
 * 이 화면은 *적합도(거리)* 관점이다.
 *
 * 라이브러리 조합:
 *  - vue-bullseye-chart  : ring=level, sector=category 의 2축 시각화
 *  - vue-safe-iframe     : `<ModalShell>` (NcsDetailModal 내부에서 사용)
 *  - vue-force-network-map : ForceNode 타입 + 모달 재사용 — 두 시각화가 모달은 공유
 *
 * sectorize 토글로 pure bullseye / sector bullseye 비교 가능.
 */
import { computed, ref } from 'vue';
import {
  BullseyeChart,
  type NodeStyleResolver,
  type PlacedNode,
  type SectorStyleResolver,
} from 'vue-bullseye-chart';
import type { ForceNode } from 'vue-force-network-map';
import NcsDetailModal from './NcsDetailModal.vue';
import {
  buildNcsBullseyeNodes,
  buildNcsNodeLookup,
  colorForCategory,
} from './ncs-bullseye-sample';

const nodes = buildNcsBullseyeNodes();
const nodeLookup = buildNcsNodeLookup();

const sectorize = ref(true);

const selectedNode = ref<ForceNode | null>(null);
const isModalOpen = ref(false);
const selectedId = computed<string | null>(() => selectedNode.value?.id ?? null);

function onBullseyeClick(node: PlacedNode): void {
  const original = nodeLookup.get(node.id);
  if (!original) return;
  selectedNode.value = original;
  if (original.ncs) isModalOpen.value = true;
}

function closeModal(): void {
  isModalOpen.value = false;
}

function clearSelection(): void {
  selectedNode.value = null;
  isModalOpen.value = false;
}

const nodeStyle: NodeStyleResolver = (node, ctx) => ({
  fill: colorForCategory(node.group),
  radius: ctx.selected ? 13 : 7 + node.value * 7,
});

const sectorStyle: SectorStyleResolver = ({ group }) => ({
  fill: colorForCategory(group),
  fillOpacity: 0.15,
});

// 중심부터 바깥으로: 숙련/고급/중급/기초 — NCS level 매핑
const ringLabels = ['숙련', '고급', '중급', '기초'];
</script>

<template>
  <div class="view">
    <header class="view-header">
      <h1>NCS 역량 적합도 (bullseye)</h1>
      <p class="view-sub">
        능력단위를 NCS level 기준으로 중심(고급)→바깥(기초) 배치. 카테고리별 sector 분할.
        같은 NCS 데이터를 네트워크 → 적합도 관점으로 전환한 시각화.
      </p>
    </header>

    <div class="controls">
      <label class="toggle">
        <input type="checkbox" v-model="sectorize" />
        <span>sectorize (category 별 sector)</span>
      </label>
      <button v-if="selectedNode" type="button" class="clear" @click="clearSelection">
        선택 해제
      </button>
    </div>

    <div class="canvas">
      <BullseyeChart
        :nodes="nodes"
        :rings="4"
        :ring-labels="ringLabels"
        ring-label-position="top-right"
        :sectorize="sectorize"
        :node-style="nodeStyle"
        :sector-style="sectorStyle"
        :selected-id="selectedId"
        :focus-on-click="true"
        @node-click="onBullseyeClick"
        @background-click="clearSelection"
      />
    </div>

    <NcsDetailModal :open="isModalOpen" :node="selectedNode" @close="closeModal" />
  </div>
</template>

<style scoped>
.view {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  padding: 24px 28px;
  gap: 16px;
}
.view-header h1 {
  font-size: 18px;
  margin: 0 0 4px;
  color: #111827;
}
.view-sub {
  font-size: 13px;
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
}
.controls {
  display: flex;
  gap: 12px;
  align-items: center;
}
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
}
.clear {
  background: #ffffff;
  color: #374151;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 5px 12px;
  font-size: 12px;
  cursor: pointer;
}
.clear:hover { background: #f3f4f6; }
.canvas {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
  max-width: 720px;
  width: 100%;
}
</style>
