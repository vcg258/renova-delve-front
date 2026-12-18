import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import OriginPicker, { originBudgetBonus } from './OriginPicker';
import type { OriginInfo } from '../api/types';

const origins: OriginInfo[] = [
  { code: 'WANDERER', label: '방랑자', effect: '시작할 때 바뀌는 것이 없다', condition: null, faction: null, budgetBonus: 0, unlocked: true },
  { code: 'PALADIN', label: '성기사', effect: '천상 성향 2, 최대 HP +15, 공격 -2', condition: '천상에 기운 채 결말을 맞으면 열린다', faction: 'HEAVEN', budgetBonus: 0, unlocked: true },
  { code: 'WARLOCK', label: '계약자', effect: '마계 성향 2, 최대 HP -10, 공격 +3', condition: '마계에 기운 채 결말을 맞으면 열린다', faction: 'ABYSS', budgetBonus: 0, unlocked: false },
  { code: 'PILGRIM', label: '새벽의 순례자', effect: '원정 준비 포인트 +150', condition: '어느 쪽에도 기울지 않은 채 결말을 맞으면 열린다', faction: null, budgetBonus: 150, unlocked: true },
];

describe('출신 고르기', () => {
  it('열린 출신은 효과와 함께 고를 수 있고, 고른 것은 눌린 상태다', () => {
    const html = renderToStaticMarkup(<OriginPicker origins={origins} value="PALADIN" onPick={() => {}} />);
    expect(html).toContain('천상 성향 2, 최대 HP +15, 공격 -2');
    expect(html).toMatch(/aria-pressed="true"[^>]*>[\s\S]*?성기사/);
    expect(html).toContain('faction-heaven');
  });

  it('잠긴 출신은 효과 대신 여는 조건을 보여 주고 누를 수 없다', () => {
    const html = renderToStaticMarkup(<OriginPicker origins={origins} value="WANDERER" onPick={() => {}} />);
    expect(html).toContain('마계에 기운 채 결말을 맞으면 열린다');
    expect(html).not.toContain('마계 성향 2');
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>[\s\S]*?계약자/);
  });

  it('초상은 몬스터가 아니라 출신 전용 사람 초상이다', () => {
    const html = renderToStaticMarkup(<OriginPicker origins={origins} value="WANDERER" onPick={() => {}} />);
    expect(html).not.toMatch(/knight|mage|rogue/);
  });

  it('출신 목록이 없으면(예전 서버) 아무것도 그리지 않는다', () => {
    expect(renderToStaticMarkup(<OriginPicker origins={undefined} value="WANDERER" onPick={() => {}} />)).toBe('');
  });

  it('예산 추가분은 서버가 준 값을 고른 출신에서 읽는다', () => {
    expect(originBudgetBonus(origins, 'PILGRIM')).toBe(150);
    expect(originBudgetBonus(origins, 'PALADIN')).toBe(0);
    expect(originBudgetBonus(undefined, 'PILGRIM')).toBe(0);
  });
});
