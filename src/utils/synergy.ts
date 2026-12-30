import type { StatusDTO } from '../api/types';
import { splitTrait } from './traits';

/** 켜져 있는 조합 (장비 세트, 스킬 조합, 유물 조합). 서버가 준 "이름 — 설명" 그대로 */
export function activeSynergies(status: StatusDTO | null): string[] {
  return [...(status?.setSynergies ?? []), ...(status?.skillSynergies ?? []), ...(status?.relicSynergies ?? [])];
}

export interface SynergyChange {
  on: string[];  // 새로 켜진 조합의 이름
  off: string[]; // 꺼진 조합의 이름
}

/** 상태가 바뀌며 켜지거나 꺼진 조합. 처음 불러온 상태이거나 다른 원정이면 알리지 않는다 */
export function synergyChange(before: StatusDTO | null, after: StatusDTO | null): SynergyChange | null {
  if (!before || !after || before.stateDTO.gameStateId !== after.stateDTO.gameStateId) return null;
  const names = (status: StatusDTO) => activeSynergies(status).map((text) => splitTrait(text).name);
  const was = names(before);
  const now = names(after);
  const on = now.filter((name) => !was.includes(name));
  const off = was.filter((name) => !now.includes(name));
  return on.length || off.length ? { on, off } : null;
}

/** 전투 기록에 조합 이름이 나오는 줄이면 강조한다 */
export function synergyLogClass(line: string, status: StatusDTO | null): string {
  return activeSynergies(status).some((text) => line.includes(splitTrait(text).name)) ? 'synergy-log' : '';
}
