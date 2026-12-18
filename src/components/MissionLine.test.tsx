import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import MissionLine from './MissionLine';
import PrologueDialog, { PROLOGUE_SCENE_COUNT } from './PrologueDialog';
import type { Faction, StatusDTO } from '../api/types';
import { ENDINGS, endingKeyOf, floorLabel, floorOf } from '../utils/mission';

/** 임무 줄과 프롤로그의 마크업 검사 (브라우저 없이 문자열로 렌더링한다) */

function status(stage: number, node: number, dominant: Faction | null): StatusDTO {
  return {
    stateDTO: {
      gameStateId: 1, difficulty: 'NORMAL', isActive: true, currentStage: stage, currentNodeId: node,
      score: 0, gold: 0, startingPoints: 0, hasPhoenix: false,
    },
    characterDTO: null,
    consumableInventoryDTO: [],
    equipmentDTO: null,
    relicInventoryDTO: [],
    skillSlotDTO: [],
    maxSkillSlots: 8,
    minSlotsToDropBasic: 3,
    finalStage: 5,
    alignment: { heaven: 0, abyss: 0, human: 0, dominant, blessing: null, tier: 0, nextTierAt: 3, factions: [] },
  } as unknown as StatusDTO;
}

describe('임무 줄', () => {
  it('기록자의 부탁, 마지막 층, 지금 층을 보여 준다', () => {
    const html = renderToStaticMarkup(<MissionLine status={status(2, 4, null)} />);
    expect(html).toContain('기록자의 부탁');
    expect(html).toContain('5층 마계의 문으로 내려가 왕을 쓰러뜨려라');
    expect(html).toContain('지금 2층 왕실 기사단 구역');
  });

  it('서버가 준 dominant로 지금 가는 결말을 고른다', () => {
    expect(renderToStaticMarkup(<MissionLine status={status(1, 3, 'ABYSS')} />)).toContain(`이대로 가면 <b>${ENDINGS.ABYSS.name}</b>`);
    expect(renderToStaticMarkup(<MissionLine status={status(1, 3, null)} />)).toContain(`이대로 가면 <b>${ENDINGS.NONE.name}</b>`);
    expect(endingKeyOf(undefined)).toBe('NONE');
  });

  it('층의 첫 노드에서만 그 층의 소개를 보여 준다', () => {
    const intro = floorOf(3).intro;
    expect(renderToStaticMarkup(<MissionLine status={status(3, 1, null)} />)).toContain(intro);
    expect(renderToStaticMarkup(<MissionLine status={status(3, 2, null)} />)).not.toContain(intro);
  });

  it('마지막 층을 주지 않는 예전 서버에서는 그리지 않는다', () => {
    const old = status(1, 1, null);
    delete old.finalStage;
    expect(renderToStaticMarkup(<MissionLine status={old} />)).toBe('');
  });

  it('표에 없는 층은 번호만 쓴다', () => {
    expect(floorLabel(1)).toBe('1층 지상');
    expect(floorLabel(7)).toBe('7층');
  });
});

describe('프롤로그', () => {
  it('첫 장면은 건너뛰기, 장면 번호, 다음 버튼을 보여 준다', () => {
    const html = renderToStaticMarkup(<PrologueDialog onClose={() => {}} />);
    expect(html).toContain(`1 / ${PROLOGUE_SCENE_COUNT}`);
    expect(html).toContain('건너뛰기');
    expect(html).toContain('role="dialog"');
  });
});
