import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { RewardView } from '../api/types';
import { firstRewardName } from '../utils/codex';
import { FirstGetNotice, UncollectedMark } from './CodexMark';

const reward = {
  exp: 0, gold: 0, consumables: [{ consumableId: 7, name: '붉은 물약' }],
  skills: [{ skillId: 1, name: '화염구' }, { skillId: 2, name: '처형' }],
  relics: [{ relicId: 7, name: '피의 성배' }],
  uncollectedSkillIds: [2], uncollectedRelicIds: [7],
} as unknown as RewardView;

describe('미획득 표시', () => {
  it('도감에 없을 때만 그린다. 예전 서버라 값이 없으면 그리지 않는다', () => {
    expect(renderToStaticMarkup(<UncollectedMark show />)).toContain('미획득');
    expect(renderToStaticMarkup(<UncollectedMark show={false} />)).toBe('');
    expect(renderToStaticMarkup(<UncollectedMark show={undefined} />)).toBe('');
  });
});

describe('최초 획득 안내', () => {
  it('얻은 항목의 이름과 도감 등록을 알린다. 알릴 것이 없어도 읽어 주는 영역은 남는다', () => {
    const html = renderToStaticMarkup(<FirstGetNotice name="피의 성배" />);
    expect(html).toContain('최초 획득!');
    expect(html).toContain('피의 성배');
    expect(html).toContain('도감에 등록했습니다');
    const empty = renderToStaticMarkup(<FirstGetNotice name={null} />);
    expect(empty).toContain('role="status"');
    expect(empty).not.toContain('최초 획득');
  });

  it('전리품에서 고른 것이 미획득이었으면 이름을 돌려준다', () => {
    expect(firstRewardName(reward, 'SKILL', 2)).toBe('처형');
    expect(firstRewardName(reward, 'SKILL', 1)).toBeNull();
    expect(firstRewardName(reward, 'RELIC', 7)).toBe('피의 성배');
  });

  it('소모품과 건너뛰기, 예전 서버의 전리품은 알리지 않는다', () => {
    expect(firstRewardName(reward, 'CONSUMABLE', 7)).toBeNull();
    expect(firstRewardName(reward, 'SKIP', null)).toBeNull();
    expect(firstRewardName({ ...reward, uncollectedRelicIds: undefined }, 'RELIC', 7)).toBeNull();
    expect(firstRewardName(null, 'RELIC', 7)).toBeNull();
  });
});
