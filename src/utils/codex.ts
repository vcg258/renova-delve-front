import type { ItemType, RewardView } from '../api/types';

/** 전리품에서 고른 것이 도감에 없던 스킬·유물이면 그 이름, 아니면 null (소모품은 표시하지 않는다) */
export function firstRewardName(reward: RewardView | null, itemType: ItemType, itemId: number | null): string | null {
  if (!reward || itemId == null) return null;
  if (itemType === 'SKILL' && reward.uncollectedSkillIds?.includes(itemId)) {
    return reward.skills.find((s) => s.skillId === itemId)?.name ?? null;
  }
  if (itemType === 'RELIC' && reward.uncollectedRelicIds?.includes(itemId)) {
    return reward.relics.find((r) => r.relicId === itemId)?.name ?? null;
  }
  return null;
}
