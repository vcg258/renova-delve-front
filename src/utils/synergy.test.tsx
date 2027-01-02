import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { StatusDTO } from '../api/types';
import { FirstGetNotice } from '../components/CodexMark';
import SynergyGains, { SynergyLosses } from '../components/SynergyGains';
import { synergyChange, synergyLogClass } from './synergy';

const status = (skillSynergies: string[], gameStateId = 1) =>
  ({ stateDTO: { gameStateId }, skillSynergies, relicSynergies: [] }) as unknown as StatusDTO;

describe('조합 변화', () => {
  it('스킬을 배우거나 바꾸면 켜진 조합과 꺼진 조합의 이름을 준다', () => {
    expect(synergyChange(status(['휩쓸기 — a']), status(['피의 연계 — b']))).toEqual({ on: ['피의 연계'], off: ['휩쓸기'] });
  });

  it('장비를 갈아입어 달라진 세트 효과도 알린다', () => {
    const wearing = (setSynergies: string[]) => ({ ...status([]), setSynergies }) as StatusDTO;
    expect(synergyChange(wearing(['순례자 2세트 — a']), wearing(['마계 군주 2세트 — b'])))
      .toEqual({ on: ['마계 군주 2세트'], off: ['순례자 2세트'] });
  });

  it('처음 불러왔거나 다른 원정이거나 그대로면 알리지 않는다', () => {
    expect(synergyChange(null, status(['휩쓸기 — a']))).toBeNull();
    expect(synergyChange(status([]), status(['휩쓸기 — a'], 2))).toBeNull();
    expect(synergyChange(status(['휩쓸기 — a']), status(['휩쓸기 — a']))).toBeNull();
  });

  it('켜져 있는 조합의 이름이 나온 전투 기록만 강조한다', () => {
    expect(synergyLogClass('[휩쓸기] 전체 공격 피해 +10%', status(['휩쓸기 — a']))).toBe('synergy-log');
    expect(synergyLogClass('고블린에게 3의 피해', status(['휩쓸기 — a']))).toBe('');
  });
});

describe('조합 표시', () => {
  it('카드에 고르면 켜질 조합과 효과를 적고, 없으면 그리지 않는다', () => {
    const html = renderToStaticMarkup(<SynergyGains gains={['피의 연계 — 출혈 피해 +50% (출혈 스킬 2개 이상)']} />);
    expect(html).toContain('피의 연계 켜짐');
    expect(html).toContain('출혈 피해 +50%');
    expect(html).not.toContain('2개 이상');
    expect(renderToStaticMarkup(<SynergyGains gains={[]} />)).toBe('');
  });

  it('버리거나 바꾸면 꺼지는 조합은 이름만 적는다', () => {
    expect(renderToStaticMarkup(<SynergyLosses losses={['휩쓸기 — a', '피의 연계 — b']} />)).toContain('휩쓸기, 피의 연계 꺼짐');
    expect(renderToStaticMarkup(<SynergyLosses losses={[]} />)).toBe('');
  });

  it('최초 획득과 조합 변화를 한 안내에 함께 담는다', () => {
    const html = renderToStaticMarkup(<FirstGetNotice name="연속 베기" synergy={{ on: ['피의 연계'], off: ['휩쓸기'] }} />);
    expect(html).toContain('최초 획득! 연속 베기');
    expect(html).toContain('조합 켜짐: 피의 연계');
    expect(html).toContain('조합 꺼짐: 휩쓸기');
    expect(renderToStaticMarkup(<FirstGetNotice name={null} synergy={{ on: ['피의 연계'], off: [] }} />)).not.toContain('최초 획득');
  });
});
