import type { ForceGraph, ForceLink, ForceNode, NcsInfo } from 'vue-force-network-map';

/**
 * NCS(국가직무능력표준) 학습자 네트워크 샘플 그래프.
 *
 * 구조 — NCS 분류 체계를 그대로 따르는 **깊이 3 트리**:
 *   - 중앙(self)      : 학습자 본인
 *   - 능력군(skill)   : NCS 중분류 (응용SW엔지니어링 / 데이터분석 / 인공지능)
 *   - 능력단위(unit)  : 각 중분류에 속한 세분류 능력단위 (NcsInfo 메타데이터 포함)
 *   - 동료(peer)      : 중앙에 직접 연결 (같은 과정을 학습 중인 사람)
 *
 * 능력단위를 중앙이 아니라 **소속 능력군에 매다는** 것이 핵심입니다. 그래야
 * `layout="radial"` 이 중심 → 능력군 → 능력단위 3단 동심원으로 펼칠 수 있고,
 * 실제 NCS 분류 체계와도 일치합니다.
 *
 * 각 능력단위 노드는 `ncs` 필드를 가지므로 클릭 시 NcsDetailModal 이 열립니다.
 */

/** 능력군(중분류) 하나 — 그 아래 능력단위(세분류)들을 가집니다. */
interface CompetencyGroup {
  id: string;
  label: string;
  units: CompetencyUnit[];
}

/** 능력단위(세분류) 하나. `proficiency` 는 학습자의 현재 숙련도(0~1). */
interface CompetencyUnit {
  id: string;
  label: string;
  proficiency: number;
  ncs: NcsInfo;
}

const GROUPS: CompetencyGroup[] = [
  {
    id: 'g-appsw',
    label: '응용SW엔지니어링',
    units: [
      {
        id: 'u-python',
        label: 'Python 프로그래밍',
        proficiency: 0.82,
        ncs: {
          code: '2001020107_20v3',
          level: 3,
          category: '정보통신 > 정보기술 > 응용SW엔지니어링',
          definition:
            'Python 언어로 응용 소프트웨어의 알고리즘을 구현하고 라이브러리를 활용해 기능을 개발하는 능력.',
          elements: ['개발환경 구성', '데이터 처리 코드 작성', '라이브러리 활용'],
          criteria: [
            '요구사항에 따라 Python 환경을 구성할 수 있다',
            '문법에 맞게 알고리즘을 코드로 옮길 수 있다',
            '표준·외부 라이브러리를 적절히 활용할 수 있다',
          ],
          refUrl: 'https://www.ncs.go.kr/',
        },
      },
      {
        id: 'u-api',
        label: 'API 설계·구현',
        proficiency: 0.58,
        ncs: {
          code: '2001020109_20v3',
          level: 4,
          category: '정보통신 > 정보기술 > 응용SW엔지니어링',
          definition:
            '서비스 요구사항에 맞춰 인터페이스 규격을 정의하고 서버 API 를 구현·검증하는 능력.',
          elements: ['인터페이스 정의', 'API 구현', '테스트·문서화'],
          criteria: [
            '요구사항으로부터 자원과 엔드포인트를 도출할 수 있다',
            '규격에 맞는 요청·응답을 구현할 수 있다',
            '테스트와 문서로 계약을 검증할 수 있다',
          ],
          refUrl: 'https://www.ncs.go.kr/',
        },
      },
    ],
  },
  {
    id: 'g-data',
    label: '데이터분석',
    units: [
      {
        id: 'u-preprocess',
        label: '데이터 수집·전처리',
        proficiency: 0.71,
        ncs: {
          code: '2001020205_20v3',
          level: 4,
          category: '정보통신 > 정보기술 > 데이터분석',
          definition:
            '분석 목적에 맞춰 원천 데이터를 수집하고 결측·이상치를 처리해 분석 가능한 형태로 정제하는 능력.',
          elements: ['데이터 수집', '데이터 클렌징', '데이터 통합'],
          criteria: [
            '데이터 원천을 식별하고 수집 절차를 설계할 수 있다',
            '결측치·이상치를 정의된 기준으로 처리할 수 있다',
            '이종 데이터를 일관된 스키마로 통합할 수 있다',
          ],
          refUrl: 'https://www.ncs.go.kr/',
        },
      },
      {
        id: 'u-eda',
        label: '탐색적 데이터 분석',
        proficiency: 0.64,
        ncs: {
          code: '2001020206_20v3',
          level: 4,
          category: '정보통신 > 정보기술 > 데이터분석',
          definition:
            '데이터의 분포·관계·이상 패턴을 시각화와 통계 요약을 통해 탐색하고 가설을 도출하는 능력.',
          elements: ['기술통계 산출', '시각화', '가설 수립'],
          criteria: [
            '변수의 분포와 상관관계를 산출할 수 있다',
            '적절한 시각화 기법을 선택해 패턴을 표현할 수 있다',
            '탐색 결과를 토대로 분석 가설을 설정할 수 있다',
          ],
          refUrl: 'https://www.ncs.go.kr/',
        },
      },
    ],
  },
  {
    id: 'g-ai',
    label: '인공지능',
    units: [
      {
        id: 'u-ml',
        label: '머신러닝 모델링',
        proficiency: 0.45,
        ncs: {
          code: '2001020303_22v6',
          level: 5,
          category: '정보통신 > 정보기술 > 인공지능',
          definition:
            '문제 유형에 적합한 머신러닝 알고리즘을 선택해 모델을 학습·검증·튜닝하는 능력.',
          elements: ['알고리즘 선택', '모델 학습·검증', '하이퍼파라미터 튜닝'],
          criteria: [
            '문제 유형에 따라 적합한 알고리즘을 선정할 수 있다',
            '교차검증으로 일반화 성능을 평가할 수 있다',
            '하이퍼파라미터를 체계적으로 튜닝할 수 있다',
          ],
          refUrl: 'https://www.ncs.go.kr/',
        },
      },
      {
        id: 'u-dl',
        label: '딥러닝 응용',
        proficiency: 0.23,
        ncs: {
          code: '2001020304_22v6',
          level: 6,
          category: '정보통신 > 정보기술 > 인공지능',
          definition:
            '심층신경망 구조를 설계·학습시켜 이미지·자연어 등 비정형 데이터 문제를 해결하는 능력.',
          elements: ['네트워크 설계', '학습 파이프라인 구축', '모델 최적화'],
          criteria: [
            '과제 특성에 맞는 신경망 구조를 설계할 수 있다',
            '학습·검증 파이프라인을 자동화할 수 있다',
            '경량화·가속화 기법을 적용할 수 있다',
          ],
          refUrl: 'https://www.ncs.go.kr/',
        },
      },
    ],
  },
];

const PEERS = ['이도윤', '박서연', '최민준'];

/** 학습자 id — 뷰에서 카메라 포커스 대상으로 참조합니다. */
export const LEARNER_ID = 'me';

/** 능력단위 id → 숙련도(0~1). `radialRadius` 로 중심 거리를 정할 때 씁니다. */
export const UNIT_PROFICIENCY: Record<string, number> = Object.fromEntries(
  GROUPS.flatMap((group) => group.units.map((unit) => [unit.id, unit.proficiency])),
);

/** 능력군 id 목록 — 카메라로 순회할 때 씁니다. */
export const GROUP_IDS: string[] = GROUPS.map((group) => group.id);

/** 능력군 id → 그 능력군과 하위 능력단위 id (강조 경로용). */
export function subtreeIds(groupId: string): string[] {
  const group = GROUPS.find((g) => g.id === groupId);
  if (!group) return [];
  return [group.id, ...group.units.map((unit) => unit.id)];
}

/** 중심 → 능력군 → 능력단위 3단 트리 + 중심 직결 동료 노드. */
export function buildNcsLearnerGraph(): ForceGraph {
  const nodes: ForceNode[] = [
    { id: LEARNER_ID, label: '김춘식', group: 'self', weight: 3 },
  ];
  const links: ForceLink[] = [];

  for (const group of GROUPS) {
    nodes.push({ id: group.id, label: group.label, group: 'skill', weight: 1.8 });
    links.push({ source: LEARNER_ID, target: group.id });
    for (const unit of group.units) {
      nodes.push({
        id: unit.id,
        label: unit.label,
        group: 'unit',
        weight: 1,
        title: unit.label,
        ncs: unit.ncs,
      });
      links.push({ source: group.id, target: unit.id });
    }
  }

  PEERS.forEach((label, index) => {
    const id = `peer-${index}`;
    nodes.push({ id, label, group: 'peer', weight: 0.9 });
    links.push({ source: LEARNER_ID, target: id });
  });

  return { nodes, links };
}
