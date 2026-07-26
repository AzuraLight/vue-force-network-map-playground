<script setup lang="ts">
import { computed, ref, type Component } from 'vue';

import NcsLearnerMapView from './views/NcsLearnerMapView.vue';
import NcsRoadmapView from './views/NcsRoadmapView.vue';
import NcsCompetencyBullseyeView from './views/NcsCompetencyBullseyeView.vue';
import IframeExplorerView from './views/IframeExplorerView.vue';
import AdminCourseEmbedView from './views/AdminCourseEmbedView.vue';

interface DemoEntry {
  key: string;
  label: string;
  component: Component;
}

const demos: DemoEntry[] = [
  { key: 'ncs', label: 'NCS 학습자 맵', component: NcsLearnerMapView },
  { key: 'ncs-roadmap', label: '역량 로드맵 (radial)', component: NcsRoadmapView },
  { key: 'ncs-bullseye', label: 'NCS 역량 적합도', component: NcsCompetencyBullseyeView },
  { key: 'iframe', label: 'iframe 익스플로러', component: IframeExplorerView },
  { key: 'admin', label: 'B 서비스 임베드', component: AdminCourseEmbedView },
];

const activeKey = ref<string>(demos[0]!.key);
const activeComponent = computed(
  () => demos.find((d) => d.key === activeKey.value)?.component ?? demos[0]!.component,
);
</script>

<template>
  <div class="app-shell">
    <aside class="app-sidebar">
      <div class="app-brand">playground</div>
      <div class="app-sub">force-map × bullseye × safe-iframe</div>
      <nav>
        <button
          v-for="d in demos"
          :key="d.key"
          type="button"
          class="nav-item"
          :class="{ active: activeKey === d.key }"
          @click="activeKey = d.key"
        >
          {{ d.label }}
        </button>
      </nav>
    </aside>
    <main class="app-main">
      <component :is="activeComponent" />
    </main>
  </div>
</template>

<style scoped>
.app-shell { display: flex; height: 100%; background: #f6f7fb; }
.app-sidebar {
  width: 240px;
  border-right: 1px solid #e5e7eb;
  background: #ffffff;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.app-brand { font-size: 14px; font-weight: 700; color: #111827; padding: 0 8px; }
.app-sub { font-size: 11px; color: #9ca3af; padding: 0 8px; margin-bottom: 8px; }
.nav-item {
  text-align: left;
  padding: 7px 10px;
  border: 0;
  background: transparent;
  border-radius: 6px;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
}
.nav-item:hover { background: #f3f4f6; color: #111827; }
.nav-item.active { background: #eef2ff; color: #4338ca; font-weight: 600; }
.app-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
</style>
