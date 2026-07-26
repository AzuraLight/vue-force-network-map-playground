<script setup lang="ts">
/**
 * <NcsRoadmapView>
 * ----------------------------------------------------------------------------
 * 역량 로드맵 — 같은 NCS 트리를 "숙련도" 관점으로 다시 그리는 화면.
 *
 * 이 화면이 검증하는 라이브러리 표면:
 *  - `layout="radial"`   : 중심 → 능력군 → 능력단위 3단 동심원
 *  - `:radial-radius`    : 각도는 트리가 정한 그대로 두고 **반지름만** 숙련도로 재배치
 *                          (숙련도가 높을수록 중심에 가까움 = 불스아이)
 *  - `:link-curve` / `:link-pulse` : 선택한 능력군 경로에 전류가 흐르는 연출
 *  - `useCamera`         : 진입 연출 + 능력군 포커스
 *
 * 도메인 값(숙련도)이 좌표로 바로 이어지는 게 요점이라, 범례도 "중심에 가까울수록 숙련"입니다.
 */
import { computed, onMounted, ref, shallowRef } from 'vue';
import {
  ForceNetworkMap,
  useCamera,
  defaultSettings,
  type ForceNode,
  type ForceSettings,
  type HasCamera,
  type RadialRadiusResolver,
} from 'vue-force-network-map';
import NcsDetailModal from './NcsDetailModal.vue';
import {
  buildNcsLearnerGraph,
  subtreeIds,
  GROUP_IDS,
  LEARNER_ID,
  UNIT_PROFICIENCY,
} from './ncs-sample';

const settings = ref<ForceSettings>({ ...defaultSettings });
const graph = shallowRef(buildNcsLearnerGraph());
const mapRef = ref<HasCamera | null>(null);
const camera = useCamera(mapRef);

const bullseye = ref(true);
const activeGroupId = ref<string | null>(null);
const selectedNode = ref<ForceNode | null>(null);
const isModalOpen = ref(false);

onMounted(() => camera.playIntro());

/**
 * 능력단위는 숙련도가 높을수록 중심 가까이 — 최대 한 링 안쪽까지 당깁니다.
 * 능력군·동료는 기본 링을 유지해 트리 골격이 흐트러지지 않게 둡니다.
 */
const proficiencyRadius: RadialRadiusResolver = (ctx) => {
  const proficiency = UNIT_PROFICIENCY[ctx.node.id];
  if (proficiency === undefined) return ctx.defaultRadius;
  return ctx.defaultRadius - proficiency * ctx.ringStep * 0.9;
};

/** 선택한 능력군과 그 하위 능력단위만 선명하게 — 펄스도 이 경로에만 흐릅니다. */
const highlightIds = computed<string[] | null>(() =>
  activeGroupId.value ? [LEARNER_ID, ...subtreeIds(activeGroupId.value)] : null,
);

const groupLabels = computed(() =>
  GROUP_IDS.map((id) => ({
    id,
    label: graph.value.nodes.find((n) => n.id === id)?.label ?? id,
  })),
);

function toggleGroup(id: string): void {
  activeGroupId.value = activeGroupId.value === id ? null : id;
  if (activeGroupId.value) camera.lookAtNode(id, { zoom: 1.5 });
  else camera.frameAll();
}

function handleNodeClick(node: ForceNode): void {
  selectedNode.value = node;
  if (node.ncs) isModalOpen.value = true;
}

function clearSelection(): void {
  activeGroupId.value = null;
  selectedNode.value = null;
  isModalOpen.value = false;
}
</script>

<template>
  <div class="view">
    <header class="view-header">
      <h1>역량 로드맵 (radial + 숙련도 반지름)</h1>
      <p>
        같은 NCS 트리를 숙련도 관점으로 재배치 — <strong>중심에 가까울수록 숙련도가 높은</strong>
        능력단위입니다. 능력군을 고르면 그 경로에만 전류가 흐릅니다.
      </p>
      <div class="toolbar">
        <div class="toolbar-group" role="group" aria-label="능력군 강조">
          <button
            v-for="g in groupLabels"
            :key="g.id"
            type="button"
            :class="{ active: activeGroupId === g.id }"
            @click="toggleGroup(g.id)"
          >
            {{ g.label }}
          </button>
        </div>
        <label class="toggle">
          <input v-model="bullseye" type="checkbox" />
          숙련도 반지름
        </label>
        <div class="toolbar-group" role="group" aria-label="카메라">
          <button type="button" @click="camera.playIntro()">진입 연출</button>
          <button type="button" @click="camera.frameAll()">전체 맞춤</button>
        </div>
      </div>
    </header>
    <main class="view-main">
      <div class="canvas">
        <ForceNetworkMap
          ref="mapRef"
          :graph="graph"
          :settings="settings"
          layout="radial"
          :radial-radius="bullseye ? proficiencyRadius : undefined"
          :highlight-ids="highlightIds"
          :selected-id="selectedNode?.id ?? null"
          :link-curve="0.12"
          link-pulse
          @node-click="handleNodeClick"
          @background-click="clearSelection"
        />
      </div>
    </main>
    <NcsDetailModal :open="isModalOpen" :node="selectedNode" @close="isModalOpen = false" />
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
.view-header h1 { margin: 0; font-size: 18px; }
.view-header p { margin: 4px 0 0; font-size: 12px; color: #6b7280; }
.view-header strong { color: #4338ca; }
.toolbar {
  display: flex;
  align-items: center;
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
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #374151;
}
.view-main { flex: 1; display: flex; gap: 16px; min-height: 0; }
.canvas { position: relative; flex: 1; min-width: 0; }

/* 펄스 외형은 소비자(이 뷰) 몫 — 라이브러리는 path.fnm-pulse 트윈만 만든다. */
.canvas :deep(path.fnm-pulse) {
  stroke: #4338ca;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-dasharray: 10 120;
  animation: ncs-flow 1.6s linear infinite;
}

@keyframes ncs-flow {
  to { stroke-dashoffset: -130; }
}

@media (prefers-reduced-motion: reduce) {
  .canvas :deep(path.fnm-pulse) { animation: none; }
}
</style>
