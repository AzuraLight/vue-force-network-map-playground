import { buildGraph, type ForceGraph } from 'vue-force-network-map';

/**
 * B 서비스(Admin) 임베드 예제용 그래프.
 *
 * 각 과정 노드는 `admin-mock.html` 을 쿼리 파라미터(code, name)와 함께 가리킵니다.
 * 실제 환경에서는 https://admin.hrd.co.kr/courses/123 같은 cross-origin URL 이 됩니다.
 */
export function buildAdminCourseGraph(): ForceGraph {
  return buildGraph({
    center: { id: 'me', label: '학습자' },
    clusters: [
      { group: 'skill', items: ['데이터 분석', '머신러닝', '딥러닝'] },
      {
        group: 'topic',
        items: [
          { label: 'Python 입문', href: courseUrl('C-1001', 'Python 입문') },
          { label: '데이터 시각화', href: courseUrl('C-1002', '데이터 시각화') },
          { label: '머신러닝 기초', href: courseUrl('C-1003', '머신러닝 기초') },
          { label: '딥러닝 응용', href: courseUrl('C-1004', '딥러닝 응용') },
          { label: 'SQL 실습', href: courseUrl('C-1005', 'SQL 실습') },
        ],
      },
    ],
  });
}

function courseUrl(code: string, name: string): string {
  const params = new URLSearchParams({ code, name });
  return `/admin-mock.html?${params.toString()}`;
}
