import type { Faction } from '../api/types';

/*
 * 원정의 목적: 층 이름과 결말.
 * 세계관은 서버의 나레이터 프롬프트(MonsterRagService)에 있고, 화면은 그중 플레이어가 알아야 할 것만 보여 준다.
 * 마지막 층 번호와 결말을 정하는 세력(dominant)은 서버 값을 받는다. 여기 적는 것은 이름과 문구뿐이다.
 */

export interface Floor {
  /** 층 이름 (상태 바 아래 임무 줄) */
  name: string;
  /** 그 층에 처음 들어섰을 때 보여 주는 한 줄 */
  intro: string;
}

/** 층 번호(스테이지) → 이름과 소개. 서버 프롬프트의 "던전 구조"와 같은 순서다 */
const FLOORS: Record<number, Floor> = {
  1: { name: '지상', intro: '무너진 정문과 왕실 정원. 광기에 물든 사용인과 괴물이 서성이고, 하늘에는 정화를 준비하는 천상의 빛이 걸려 있다.' },
  2: { name: '왕실 기사단 구역', intro: '연무장과 병기고를 미쳐 버린 기사들이 지킨다. 몇몇은 천사의 계시를 받았다고 믿으며 이성을 붙들고 있다.' },
  3: { name: '궁정 마법사 구역', intro: '금서 보관소와 마법사의 탑. 왕의 계약서 사본과 천상의 경고문이 남아 있다.' },
  4: { name: '지하', intro: '고문실과 피의 제단. 제물로 바쳐진 자들의 흔적이 남아 있고, 천상의 빛은 여기까지 닿지 않는다.' },
  5: { name: '최심부', intro: '마계의 문 앞. 악마가 된 왕이 문을 지키고 있다.' },
};

/** 층 정보. 표에 없는 층(서버가 층을 늘린 경우)은 번호만 쓴다 */
export function floorOf(stage: number): Floor {
  return FLOORS[stage] ?? { name: `${stage}층`, intro: '' };
}

/** "1층 지상"처럼 번호와 이름을 붙인 표기 */
export function floorLabel(stage: number): string {
  const floor = FLOORS[stage];
  return floor ? `${stage}층 ${floor.name}` : `${stage}층`;
}

export type EndingKey = Faction | 'NONE';

export interface Ending {
  name: string;
  /** 결말의 줄거리 한 줄 */
  summary: string;
}

/** 결말 4종. 이름은 업적(END_*) 이름과 같다 */
export const ENDINGS: Record<EndingKey, Ending> = {
  HEAVEN: { name: '하늘에 진 빚', summary: '천상의 빛이 문을 봉인한다. 정화는 멈추지만, 살아남은 자들은 하늘에 빚을 진다.' },
  ABYSS: { name: '문의 새 주인', summary: '문은 닫히지 않는다. 그 문의 주인이 왕에서 당신으로 바뀐다.' },
  HUMAN: { name: '누구의 가호도 없이', summary: '인간의 손으로 문을 닫는다. 천사와 악마가 처음으로 인간을 두려워한다.' },
  NONE: { name: '주인 없는 새벽', summary: '문은 닫히지만, 천상도 마계도 당신을 제 편이라 부르지 못한다.' },
};

export const ENDING_ORDER: EndingKey[] = ['HEAVEN', 'ABYSS', 'HUMAN', 'NONE'];

/** 지금 성향으로 맞을 결말. 결말을 정하는 세력은 서버가 준 dominant다 */
export function endingKeyOf(dominant: Faction | null | undefined): EndingKey {
  return dominant ?? 'NONE';
}
