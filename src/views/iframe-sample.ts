import { buildGraph, type ForceGraph } from 'vue-force-network-map';

/**
 * iframe 모달 예제용 학습 리소스 그래프.
 *
 * 각 토픽 노드는 `href` 를 가지며 클릭 시 NodeIframeModal 안의 iframe 에서 열립니다.
 * X-Frame-Options 제약을 피할 수 있는 임베드 친화적 URL 위주로 골랐습니다.
 */
export function buildIframeExplorerGraph(): ForceGraph {
  return buildGraph({
    center: { id: 'me', label: '학습자' },
    clusters: [
      { group: 'skill', items: ['파이썬', '데이터분석', '머신러닝', '시각화'] },
      {
        group: 'topic',
        items: [
          { label: 'Wikipedia · Python', href: 'https://ko.wikipedia.org/wiki/%ED%8C%8C%EC%9D%B4%EC%8D%AC' },
          { label: 'Wikipedia · 머신러닝', href: 'https://ko.wikipedia.org/wiki/%EA%B8%B0%EA%B3%84_%ED%95%99%EC%8A%B5' },
          { label: 'Wikipedia · 데이터 분석', href: 'https://ko.wikipedia.org/wiki/%EB%8D%B0%EC%9D%B4%ED%84%B0_%EB%B6%84%EC%84%9D' },
          { label: 'Wikipedia · D3.js', href: 'https://ko.wikipedia.org/wiki/D3.js' },
          { label: 'Wikipedia · SQL', href: 'https://ko.wikipedia.org/wiki/SQL' },
          { label: 'Wikipedia · 딥러닝', href: 'https://ko.wikipedia.org/wiki/%EB%94%A5_%EB%9F%AC%EB%8B%9D' },
        ],
      },
      { group: 'peer', items: ['이도윤', '박서연', '최민준'] },
    ],
  });
}
