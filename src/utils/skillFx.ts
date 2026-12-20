import type { FormCode, SkillDTO } from '../api/types';
import type { PixelFxSpec } from '../components/PixelFx';
import { FORM_PALETTE } from './forms';

/*
 * 스킬 -> 전투 이펙트(pixelfx).
 * 스킬마다 어울리는 효과를 이름으로 정하고, 표에 없는 스킬은 성질(상태이상, 타수, 계수)로 고른다.
 * 색은 게임 팔레트에 맞춘다: 플레이어의 칼날은 금빛·상아, 출혈은 핏빛, 마계는 검붉은 빛, 독은 녹색.
 * 공격 효과는 기준점이 휘두르는 사람의 발밑이라, offsetX로 칼끝이 닿는 자리를 몬스터 위로 옮긴다.
 * 전투 박자에 맞게 긴 효과는 maxSeconds로 끊는다. 화면은 1.5초 뒤 이펙트를 치우므로 그보다 짧게 둔다.
 */

/** 플레이어의 칼날: 금빛·상아 */
const BLADE = ['#2a1a08', '#5c3a10', '#8a6418', '#c9a03a', '#e8c860', '#f6e6a8', '#ffffff'];
/** 출혈: 칼날 끝이 핏빛으로 식는다 */
const BLOOD = ['#1e0606', '#4a0c0c', '#7a1414', '#a8201c', '#d03a30', '#f08a78', '#ffe6e0'];
/** 독: 녹색 */
const VENOM = ['#0c1a08', '#1f3a10', '#3a6a1a', '#5fa02a', '#8fd04a', '#d0f4a0', '#ffffff'];
/** 마계의 불: 검붉은 빛 */
const ABYSS_FIRE = ['#2a0a08', '#7d1f1a', '#c0302a', '#e0483c', '#ff7a4a', '#ffb070', '#ffe0b0', '#ffffff'];
/** 마계의 칼날: 검보랏빛 몸에 붉은 날 */
const ABYSS_EDGE = ['#07040c', '#140a22', '#2a1240', '#4a1a5c', '#7a2a6a', '#c04060', '#ffb0c0', '#ffffff'];

const SPARKS_BLOOD = ['#ffe6e0', '#f08a78', '#d03a30', '#7a1414'];
const SPARKS_VENOM = ['#ffffff', '#d0f4a0', '#8fd04a', '#3a6a1a'];

/** 이름이 정해진 스킬 */
export const SKILL_FX: Record<string, PixelFxSpec> = {
  // 한 번 베기
  '기본 공격': { name: 'swordSlash', offsetX: -58, options: { palette: BLADE } },
  // 빠르게 찌른다
  '찌르기': { name: 'thrust', offsetX: -125, options: { palette: BLADE, reach: 56 } },
  // 온 힘을 실은 일격
  '강타': { name: 'critHit' },
  // 세 번 빠르게: 사방으로 작은 초승달이 쏟아진다
  '연속 베기': { name: 'daggerFlurry', offsetX: -70, options: { palette: BLOOD, sparks: SPARKS_BLOOD } },
  // 깊게 두 번: 교차하는 핏빛 X
  '출혈 베기': { name: 'doubleSlash', offsetX: -62, options: { palette: BLOOD } },
  // 계약의 검술: 마계 빛의 X
  '마계의 계약검': { name: 'doubleSlash', offsetX: -62, options: { palette: ABYSS_EDGE } },
  // 휘도는 칼날
  '회전 베기': { name: 'spinSlash', options: { palette: BLADE, radius: 34 } },
  '피의 소용돌이': { name: 'spinSlash', options: { palette: BLOOD, sparks: SPARKS_BLOOD, radius: 34 } },
  // 필살기: 머리 위에서 내려찍는 굵은 칼날
  '처형': { name: 'heavyCleave', offsetX: -56, maxSeconds: 1.3 },
  // 불
  '불씨 던지기': { name: 'hitSpark', options: { palette: ABYSS_FIRE } },
  '화염구': { name: 'smallExplosion', maxSeconds: 1.2, options: { size: 0.45, stone: '#3a1412', palette: ABYSS_FIRE } },
  '헬파이어': { name: 'flamePillar', maxSeconds: 1.4, options: { height: 70, stone: '#3a1412', palette: ABYSS_FIRE } },
  // 독
  '맹독 단검': { name: 'thrust', offsetX: -125, options: { palette: VENOM, sparks: SPARKS_VENOM, reach: 56 } },
  '독침': { name: 'hitSpark', options: { palette: VENOM } },
  '독안개': { name: 'poisonCloud', maxSeconds: 1.2, options: { spread: 0.45 } },
  // 기절: 머리 위를 도는 별 / 방패로 내리치는 둔탁한 충격
  '기절 타격': { name: 'stunned', maxSeconds: 1.1, offsetY: 18 },
  '방패 강타': { name: 'bluntHit' },
  // 빛의 창
  '천상의 심판': { name: 'smite', maxSeconds: 1.3 },
};

/** 표에 없는 스킬: 상태이상 -> 계수 -> 타수 순으로 고른다 */
function fallbackFx(skill: SkillDTO): PixelFxSpec {
  switch (skill.statusEffect) {
    case 1: return SKILL_FX['출혈 베기'];
    case 2: return SKILL_FX['화염구'];
    case 3: return SKILL_FX['독안개'];
    case 4: return SKILL_FX['기절 타격'];
  }
  if (skill.coefficient >= 1.5) return SKILL_FX['강타'];
  if (skill.target === 'EnemyAll') return SKILL_FX['회전 베기'];
  return skill.attackCount >= 2
    ? { name: 'doubleSlash', offsetX: -62, options: { palette: BLADE } }
    : SKILL_FX['기본 공격'];
}

/**
 * 스킬의 이펙트. 변신 중이면 칼날색(금빛이거나 색을 정하지 않은) 스킬을 그 세력의 색으로 칠한다.
 * 상태이상을 거는 스킬과 제 색이 따로 있는 스킬(마계의 계약검 등)은 색이 정보라 그대로 둔다.
 */
export function skillFx(skill: SkillDTO, form?: FormCode | null): PixelFxSpec {
  const spec = SKILL_FX[skill.name] ?? fallbackFx(skill);
  if (!form || skill.statusEffect) return spec;
  const palette = spec.options?.palette;
  if (palette !== undefined && palette !== BLADE) return spec;
  const look = FORM_PALETTE[form];
  return { ...spec, options: { ...spec.options, palette: look.palette, sparks: look.sparks } };
}

/** 화염 폭탄류 소모품 */
export const FIRE_BOMB_FX: PixelFxSpec = SKILL_FX['화염구'];
