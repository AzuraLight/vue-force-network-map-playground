import type { ForceNode } from 'vue-force-network-map';
import type { BullseyeNode } from 'vue-bullseye-chart';
import { buildNcsLearnerGraph } from './ncs-sample';

/**
 * 분류 경로("정보통신 > 정보기술 > 인공지능")에서 leaf 만 추출 — sector group 키로 사용.
 */
function leafCategory(category: string): string {
  const parts = category.split('>').map((s) => s.trim());
  return parts[parts.length - 1] ?? category;
}

/**
 * NCS 능력단위 → BullseyeNode 변환.
 * - value = level / 8  (NCS 1~8 → 0.125~1.0. 높은 level 일수록 중심에 배치)
 * - group = 분류 경로 leaf (응용SW엔지니어링 / 데이터분석 / 인공지능)
 * - id 는 NCS 코드 사용 (모달에서 원본 ForceNode 조회용)
 *
 * force 그래프와 동일 데이터(`buildNcsLearnerGraph`) 를 *공유* — 중복 정의 없음.
 */
export function buildNcsBullseyeNodes(): BullseyeNode[] {
  return buildNcsLearnerGraph()
    .nodes.filter((n) => Boolean(n.ncs))
    .map((n) => ({
      id: n.id,
      label: n.label,
      value: (n.ncs?.level ?? 0) / 8,
      group: leafCategory(n.ncs!.category),
    }));
}

/**
 * 클릭된 bullseye 노드 id 로 원본 ForceNode 조회. NcsDetailModal 이 ForceNode 를 받음.
 */
export function buildNcsNodeLookup(): Map<string, ForceNode> {
  const map = new Map<string, ForceNode>();
  for (const n of buildNcsLearnerGraph().nodes) {
    if (n.ncs) map.set(n.id, n);
  }
  return map;
}

/** 카테고리 → 색상. sector tint + 노드 색에 공통 사용. */
export const NCS_CATEGORY_COLOR: Record<string, string> = {
  응용SW엔지니어링: '#3b82f6', // blue
  데이터분석: '#a855f7',       // purple
  인공지능: '#f43f5e',          // rose
};

export function colorForCategory(category: string | undefined): string {
  return NCS_CATEGORY_COLOR[category ?? ''] ?? '#9ca3af';
}
