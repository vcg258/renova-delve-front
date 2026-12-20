import { describe, expect, it } from 'vitest';
import type { SkillDTO } from '../api/types';
import { SKILL_FX, skillFx } from './skillFx';
import { FORM_PALETTE } from './forms';
import { EFFECTS } from '../vendor/pixelfx/effects';

const skill = (over: Partial<SkillDTO>): SkillDTO => ({
  name: '새 스킬', target: 'EnemySingle', attackCount: 1, coefficient: 1, cost: 0, cooldown: 0,
  statusEffect: 0, effectStack: 0, description: '', basic: false, ...over,
});

describe('skillFx', () => {
  it('이름이 정해진 스킬은 표의 효과를 쓴다', () => {
    expect(skillFx(skill({ name: '회전 베기', target: 'EnemyAll' }))).toBe(SKILL_FX['회전 베기']);
  });

  it('기본 공격과 연속 공격의 효과가 다르다', () => {
    expect(skillFx(skill({ name: '기본 공격' })).name).not.toBe(skillFx(skill({ name: '연속 베기' })).name);
  });

  it('표에 없는 스킬은 성질로 고른다', () => {
    expect(skillFx(skill({ statusEffect: 3 }))).toBe(SKILL_FX['독안개']);
    expect(skillFx(skill({ coefficient: 2 }))).toBe(SKILL_FX['강타']);
    expect(skillFx(skill({ target: 'EnemyAll' }))).toBe(SKILL_FX['회전 베기']);
    expect(skillFx(skill({ attackCount: 2 })).name).toBe('doubleSlash');
    expect(skillFx(skill({}))).toBe(SKILL_FX['기본 공격']);
  });

  it('표의 효과는 모두 등록돼 있다', () => {
    for (const spec of Object.values(SKILL_FX)) expect(EFFECTS[spec.name]).toBeDefined();
  });
});

describe('변신 중 스킬 이펙트', () => {
  it('변신하지 않았으면 원래 효과 그대로다', () => {
    expect(skillFx(skill({ name: '기본 공격' }), null)).toBe(SKILL_FX['기본 공격']);
  });

  it('칼날색 스킬은 효과 모양을 두고 세력 색으로 바뀐다', () => {
    const tinted = skillFx(skill({ name: '기본 공격' }), 'FIEND');
    expect(tinted.name).toBe(SKILL_FX['기본 공격'].name);
    expect(tinted.offsetX).toBe(SKILL_FX['기본 공격'].offsetX);
    expect(tinted.options?.palette).toBe(FORM_PALETTE.FIEND.palette);
    expect(tinted.options?.sparks).toBe(FORM_PALETTE.FIEND.sparks);
  });

  it('팔레트가 없던 효과에도 세력 색을 입힌다', () => {
    expect(skillFx(skill({ name: '강타', coefficient: 1.8 }), 'SERAPH').options?.palette).toBe(FORM_PALETTE.SERAPH.palette);
  });

  it('세력마다 색이 다르다', () => {
    const palettes = (['SERAPH', 'FIEND', 'AWAKENED'] as const)
      .map((f) => skillFx(skill({ name: '기본 공격' }), f).options?.palette);
    expect(new Set(palettes).size).toBe(3);
  });

  it('상태이상을 거는 스킬은 상태이상 색을 지킨다', () => {
    expect(skillFx(skill({ name: '출혈 베기', statusEffect: 1 }), 'SERAPH')).toBe(SKILL_FX['출혈 베기']);
    expect(skillFx(skill({ name: '독안개', statusEffect: 3 }), 'AWAKENED')).toBe(SKILL_FX['독안개']);
  });

  it('제 색이 따로 있는 스킬은 그대로 둔다', () => {
    expect(skillFx(skill({ name: '마계의 계약검' }), 'SERAPH')).toBe(SKILL_FX['마계의 계약검']);
  });
});
