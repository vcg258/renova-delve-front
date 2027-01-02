import type { Rarity, SkillInfo } from '../api/types';

/** 등급 순서: 흔함 → 희귀 → 영웅. 등급이 없으면 흔함으로 본다 */
const RARITY_ORDER: Record<Rarity, number> = { COMMON: 0, RARE: 1, EPIC: 2 };

export function rarityRank(rarity?: Rarity | null): number {
  return rarity ? RARITY_ORDER[rarity] : 0;
}

/** 장비 종류 이름과 표시 순서. 목록에 없는 종류는 맨 뒤에 코드 그대로 */
export const WEAPON_KINDS: Record<string, string> = { SWORD: '검', DAGGER: '단검', BLUNT: '둔기', STAFF: '지팡이' };
export const ARMOR_KINDS: Record<string, string> = { CLOTH: '천옷', LEATHER: '가죽', CHAIN: '사슬', METAL: '판금' };
export const HELMET_KINDS: Record<string, string> = { CLOTH: '두건', LEATHER: '가죽', METAL: '철모', MASK: '가면' };
export const RELIC_KINDS: Record<string, string> = { COMMON: '흔한 유물', RARE: '희귀한 유물', EPIC: '전설의 유물' };

/** 스킬 종류: 상태이상이 있으면 그 이름, 없으면 대상(단일 / 전체 / 자신) */
export const SKILL_KINDS: Record<string, string> = {
  BLEED: '출혈', BURN: '화상', POISON: '독', STUN: '기절', SINGLE: '단일 공격', ALL: '전체 공격', SELF: '자신',
};

export function skillKind(skill: Pick<SkillInfo, 'statusEffect' | 'target'>): string {
  switch (skill.statusEffect) {
    case 1: return 'BLEED';
    case 2: return 'BURN';
    case 3: return 'POISON';
    case 4: return 'STUN';
  }
  if (skill.target === 'EnemyAll') return 'ALL';
  if (skill.target === 'Self') return 'SELF';
  return 'SINGLE';
}

export interface KindGroup<T> {
  kind: string;
  label: string;
  items: T[];
}

/**
 * 원정 준비 목록을 종류별로 묶고, 묶음 안은 등급 → 비용 → 이름 순으로 정렬한다.
 * 묶음 순서는 kinds에 적힌 순서이고, kinds에 없는 종류는 뒤에 붙는다.
 */
export function groupByKind<T>(items: T[], kindOf: (item: T) => string, kinds: Record<string, string>,
  rarityOf: (item: T) => Rarity | null | undefined, costOf: (item: T) => number, nameOf: (item: T) => string): KindGroup<T>[] {
  const order = Object.keys(kinds);
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const kind = kindOf(item);
    groups.set(kind, [...(groups.get(kind) ?? []), item]);
  }
  const rank = (kind: string) => (order.includes(kind) ? order.indexOf(kind) : order.length);
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([kind, list]) => ({
      kind,
      label: kinds[kind] ?? kind,
      items: [...list].sort((a, b) =>
        rarityRank(rarityOf(a)) - rarityRank(rarityOf(b)) || costOf(a) - costOf(b) || nameOf(a).localeCompare(nameOf(b), 'ko')),
    }));
}

/**
 * 처음 골라 둘 장비: 잠기지 않은 것 가운데 가장 싼 것.
 * 잠긴 장비는 비용이 비어서 오므로 비용만 비교하면 잠긴 것이 골라진다.
 */
export function cheapestUnlocked<T extends { scoreCost: number }>(items: T[], locked: number[] | undefined, idOf: (item: T) => number): number | null {
  const open = items.filter((item) => !locked?.includes(idOf(item)));
  return open.length === 0 ? null : idOf(open.reduce((a, b) => (a.scoreCost <= b.scoreCost ? a : b)));
}
