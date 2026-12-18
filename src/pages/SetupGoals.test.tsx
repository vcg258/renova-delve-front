import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LockedCard, SetupGoals, SetupSummary, nextDifficulty } from './SetupPage';
import type { SetupOptions } from '../api/types';

const options = (overrides: Partial<SetupOptions> = {}): SetupOptions => ({
  budget: 500, bonusBudget: 0, maxSkillPicks: 3, pacts: [], weapons: [], armors: [], helmets: [], skills: [], relics: [],
  locked: { weapons: [1, 2], armors: [3], helmets: [], skills: [4], relics: [] },
  budgetPerCollection: 10, maxBonusBudget: 500, bestCleared: null, ...overrides,
});

describe('원정 준비의 다음 목표', () => {
  it('다음 난이도는 클리어한 가장 높은 난이도의 바로 위다', () => {
    expect(nextDifficulty(null)).toBe('EASY');
    expect(nextDifficulty('EASY')).toBe('NORMAL');
    expect(nextDifficulty('HELL')).toBeNull();
  });

  it('처음이면 쉬움부터, 잠긴 항목 수와 남은 예산 성장을 보여 준다', () => {
    const html = renderToStaticMarkup(<SetupGoals options={options()} />);
    expect(html).toContain('쉬움 난이도로');
    expect(html).toContain('4개 남았다');
    expect(html).toContain('10씩 늘어난다');
    expect(html).toContain('최대 +500');
  });

  it('보통을 깼으면 어려움을 권하고, 다 해금했고 예산이 꽉 찼으면 그 줄은 없다', () => {
    const html = renderToStaticMarkup(<SetupGoals options={options({
      bestCleared: 'NORMAL', bonusBudget: 500,
      locked: { weapons: [], armors: [], helmets: [], skills: [], relics: [] },
    })} />);
    expect(html).toContain('보통 클리어. 다음은 어려움');
    expect(html).not.toContain('잠긴');
    expect(html).not.toContain('늘어난다');
  });
});

describe('원정 준비의 아래 요약', () => {
  const opts = options({
    weapons: [{ weaponId: 1, name: '낡은 검', type: 'SWORD', atkBonus: 2, specialEffect: 0, scoreCost: 0, description: '' }],
    skills: [{ skillId: 7, name: '헬파이어', target: 'EnemyAll', attackCount: 1, coefficient: 1.2, cost: 300, cooldown: 3,
      statusEffect: 2, effectStack: 1, description: '', basic: false }],
    pacts: [{ code: 'NO_SHOP', title: '상인 없는 길', description: '', scoreBonusPercent: 15 }],
  });

  it('쓴 포인트와 남은 포인트, 고른 것의 이름을 모두 보여 준다', () => {
    const html = renderToStaticMarkup(<SetupSummary options={opts} used={300} difficulty="NORMAL" weaponId={1}
      armorId={null} helmetId={null} skillIds={[7]} relicIds={[]} pacts={['NO_SHOP']} />);
    expect(html).toContain('300 / 500pt');
    expect(html).toContain('남은 200pt');
    expect(html).toContain('<li>보통</li>');
    expect(html).toContain('<li>낡은 검</li>');
    expect(html).toContain('<li>헬파이어</li>');
    expect(html).toContain('서약: 상인 없는 길');
  });

  it('출신을 고르면 이름이 맨 앞에 붙고, 출신의 예산 추가분까지 포함해 계산한다', () => {
    const withOrigins = { ...opts, origins: [
      { code: 'WANDERER', label: '방랑자', effect: '', condition: null, faction: null, budgetBonus: 0, unlocked: true },
      { code: 'PILGRIM', label: '새벽의 순례자', effect: '', condition: '', faction: null, budgetBonus: 150, unlocked: true },
    ] };
    const html = renderToStaticMarkup(<SetupSummary options={withOrigins} used={600} difficulty="NORMAL" weaponId={null}
      armorId={null} helmetId={null} skillIds={[]} relicIds={[]} pacts={[]} origin="PILGRIM" />);
    expect(html).toContain('<li>새벽의 순례자</li>');
    expect(html).toContain('600 / 650pt');
    expect(html).toContain('남은 50pt');
    const wanderer = renderToStaticMarkup(<SetupSummary options={withOrigins} used={0} difficulty="NORMAL" weaponId={null}
      armorId={null} helmetId={null} skillIds={[]} relicIds={[]} pacts={[]} origin="WANDERER" />);
    expect(wanderer).not.toContain('방랑자');
  });

  it('예산을 넘으면 넘은 만큼 알린다', () => {
    const html = renderToStaticMarkup(<SetupSummary options={opts} used={650} difficulty="EASY" weaponId={null}
      armorId={null} helmetId={null} skillIds={[]} relicIds={[]} pacts={[]} />);
    expect(html).toContain('150pt 초과');
  });
});

describe('원정 준비의 잠긴 칸', () => {
  it('도감의 빈칸처럼 실루엣과 ???, 해금 조건만 보인다', () => {
    const html = renderToStaticMarkup(<LockedCard className="rarity-epic" sprite="sword" />);
    expect(html).toContain('???');
    expect(html).toContain('codex-silhouette');
    expect(html).toContain('원정에서 손에 넣으면 해금');
    expect(html).not.toContain('option-cost');
  });
});
