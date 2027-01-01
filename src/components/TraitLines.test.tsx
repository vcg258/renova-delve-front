import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { EquipmentTrait } from '../api/types';
import { kindTrait, lostTraits } from '../utils/inventory';
import TraitLines from './TraitLines';

const vital: EquipmentTrait = { title: '급소', description: '치명타 확률 +15%', unique: false };
const flow: EquipmentTrait = { title: '연계', description: '직전에 쓴 스킬과 다른 스킬로 공격하면 피해 +10%', unique: false };
const purge: EquipmentTrait = { title: '정화', description: '적을 쓰러뜨릴 때마다 최대 HP의 3% 회복', unique: true };

describe('장비 특색 표시', () => {
  it('이름과 설명을 줄마다 적고, 고유 효과는 따로 표시한다', () => {
    const html = renderToStaticMarkup(<TraitLines traits={[flow, purge]} />);
    expect(html).toContain('연계');
    expect(html).toContain('최대 HP의 3% 회복');
    expect(html.match(/gear-trait unique/g)).toHaveLength(1);
  });

  it('세트 이름과 효과를 마지막 줄에 적는다', () => {
    const html = renderToStaticMarkup(<TraitLines traits={null} setNote="순례자 세트 — 2개 회복, 3개 골드" />);
    expect(html).toContain('<b>순례자 세트</b> 2개 회복, 3개 골드');
  });

  it('특색이 없거나 예전 서버라 값이 없으면 아무것도 그리지 않는다', () => {
    expect(renderToStaticMarkup(<TraitLines traits={[]} />)).toBe('');
    expect(renderToStaticMarkup(<TraitLines traits={undefined} />)).toBe('');
  });
});

describe('상점 비교', () => {
  it('바꾸면 사라지는 특색만 고른다', () => {
    expect(lostTraits({ traits: [vital], currentTraits: [flow, purge] })).toEqual([flow, purge]);
    expect(lostTraits({ traits: [flow, purge], currentTraits: [flow] })).toEqual([]);
  });

  it('장비가 아니거나 빈손이면 사라지는 특색이 없다', () => {
    expect(lostTraits({ traits: null, currentTraits: null })).toEqual([]);
    expect(lostTraits({ traits: [vital], currentTraits: [] })).toEqual([]);
  });
});

describe('종류 특성', () => {
  it('묶음에서 잠기지 않은 장비의 종류 특성을 찾는다', () => {
    expect(kindTrait([{ traits: null }, { traits: [flow, purge] }])).toEqual(flow);
    expect(kindTrait([{ traits: null }])).toBeNull();
  });
});
