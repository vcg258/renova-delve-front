import { describe, expect, it } from 'vitest';
import { groupByKind, skillKind, WEAPON_KINDS, cheapestUnlocked } from './setupSort';
import type { Rarity } from '../api/types';

interface Item { name: string; type: string; rarity?: Rarity; cost: number }
const item = (name: string, type: string, rarity: Rarity | undefined, cost: number): Item => ({ name, type, rarity, cost });

describe('원정 준비 정렬', () => {
  it('종류별로 묶고, 묶음 안은 등급 → 비용 → 이름 순이다', () => {
    const groups = groupByKind([
      item('심연의 철퇴', 'BLUNT', 'EPIC', 420),
      item('낡은 검', 'SWORD', 'COMMON', 0),
      item('천상 기사의 검', 'SWORD', 'RARE', 250),
      item('견습 기사의 검', 'SWORD', 'COMMON', 100),
      item('전쟁 둔기', 'BLUNT', 'COMMON', 200),
    ], (w) => w.type, WEAPON_KINDS, (w) => w.rarity, (w) => w.cost, (w) => w.name);

    expect(groups.map((g) => g.label)).toEqual(['검', '둔기']);
    expect(groups[0].items.map((w) => w.name)).toEqual(['낡은 검', '견습 기사의 검', '천상 기사의 검']);
    expect(groups[1].items.map((w) => w.name)).toEqual(['전쟁 둔기', '심연의 철퇴']);
  });

  it('모르는 종류는 코드 그대로 맨 뒤에 붙는다', () => {
    const groups = groupByKind([item('활', 'BOW', 'COMMON', 0), item('낡은 검', 'SWORD', 'COMMON', 0)],
      (w) => w.type, WEAPON_KINDS, (w) => w.rarity, (w) => w.cost, (w) => w.name);
    expect(groups.map((g) => g.label)).toEqual(['검', 'BOW']);
  });

  it('스킬 종류는 상태이상이 먼저, 없으면 대상으로 나눈다', () => {
    expect(skillKind({ statusEffect: 1, target: 'EnemyAll' })).toBe('BLEED');
    expect(skillKind({ statusEffect: 0, target: 'EnemyAll' })).toBe('ALL');
    expect(skillKind({ statusEffect: 0, target: 'Self' })).toBe('SELF');
    expect(skillKind({ statusEffect: 0, target: 'EnemySingle' })).toBe('SINGLE');
  });
});

describe('처음 골라 두는 장비', () => {
  const gear = [{ id: 7, scoreCost: 0 }, { id: 1, scoreCost: 0 }, { id: 2, scoreCost: 100 }];

  it('잠긴 장비는 비용이 0으로 와도 고르지 않는다', () => {
    expect(cheapestUnlocked(gear, [7], (g) => g.id)).toBe(1);
  });

  it('모두 잠겼거나 비었으면 고르지 않는다', () => {
    expect(cheapestUnlocked(gear, [7, 1, 2], (g) => g.id)).toBeNull();
    expect(cheapestUnlocked([], undefined, (g: { id: number; scoreCost: number }) => g.id)).toBeNull();
  });
});
