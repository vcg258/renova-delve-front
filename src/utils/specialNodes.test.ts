import { describe, expect, it } from 'vitest';
import { isEncounterNode, specialLook } from './specialNodes';

describe('isEncounterNode', () => {
  it('조우, 계약서, 특수 노드는 선택지 화면으로 간다', () => {
    for (const type of ['ENCOUNTER', 'CONTRACT', 'GAMBLE', 'ALTAR', 'HIDDEN_ROOM'] as const) {
      expect(isEncounterNode(type)).toBe(true);
    }
  });

  it('전투 노드는 아니다', () => {
    for (const type of ['BATTLE', 'ELITE', 'BOSS', 'WRAITH'] as const) {
      expect(isEncounterNode(type)).toBe(false);
    }
  });
});

describe('specialLook', () => {
  it('도박장은 마계 색, 제단은 천상 색이다', () => {
    expect(specialLook('GAMBLE', ['ABYSS', 'ABYSS', 'HUMAN'])?.className).toBe('faction-abyss');
    expect(specialLook('ALTAR', ['HEAVEN', 'HUMAN'])?.className).toBe('faction-heaven');
  });

  it('숨겨진 방은 첫 선택지의 세력(변신한 세력) 색을 따른다', () => {
    expect(specialLook('HIDDEN_ROOM', ['HUMAN', 'HUMAN', 'HUMAN'])?.className).toBe('faction-human');
    expect(specialLook('HIDDEN_ROOM', ['HEAVEN', 'HEAVEN', 'HUMAN'])?.className).toBe('faction-heaven');
  });

  it('특수 노드마다 연출이 하나씩 있다', () => {
    expect(specialLook('GAMBLE', [])?.fx.name).toBe('flamePillar');
    expect(specialLook('ALTAR', [])?.fx.name).toBe('holyPillar');
    expect(specialLook('HIDDEN_ROOM', ['ABYSS'])?.fx.name).toBe('poof');
  });

  it('평범한 조우와 계약서에는 없다', () => {
    expect(specialLook('ENCOUNTER', ['HEAVEN'])).toBeNull();
    expect(specialLook('CONTRACT', ['ABYSS'])).toBeNull();
  });
});
