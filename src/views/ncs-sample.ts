import { buildGraph, type ForceGraph } from 'vue-force-network-map';

/**
 * NCS(국가직무능력표준) 학습자 네트워크 샘플 그래프.
 *
 * 구조:
 *   - 중앙(self)      : 학습자 본인
 *   - 능력군(skill)   : NCS 중분류 (정보기술)
 *   - 능력단위(topic) : NCS 세분류 능력단위 (NcsInfo 메타데이터 포함)
 *   - 동료(peer)      : 같은 능력단위를 학습 중인 사람
 *
 * 각 능력단위 노드는 `ncs` 필드를 가지므로 클릭 시 NcsDetailModal 이 열립니다.
 */
export function buildNcsLearnerGraph(): ForceGraph {
  return buildGraph({
    center: { id: 'me', label: '김춘식' },
    clusters: [
      { group: 'skill', items: ['응용SW엔지니어링', '데이터분석', '인공지능'] },
      {
        group: 'topic',
        items: [
          {
            label: 'Python 프로그래밍',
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
            label: '데이터 수집·전처리',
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
            label: '탐색적 데이터 분석',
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
          {
            label: '머신러닝 모델링',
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
            label: '딥러닝 응용',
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
      { group: 'peer', items: ['이도윤', '박서연', '최민준'] },
    ],
  });
}
