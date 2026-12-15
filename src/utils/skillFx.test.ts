import { describe, expect, it } from 'vitest';
import type { SkillDTO } from '../api/types';
import { SKILL_FX, skillFx } from './skillFx';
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
