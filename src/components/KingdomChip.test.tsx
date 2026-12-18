import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import KingdomChip from './KingdomChip';
import type { KingdomInfo } from '../api/types';

const kingdom = {
  state: 'HEAVEN_RISING', title: '천상의 빛이 짙어진다', description: '설명', effects: ['적 HP -5%'],
  heaven: 52, abyss: 20, human: 28, players: 4,
} as KingdomInfo;

describe('메인 화면의 왕국의 저울 칩', () => {
  it('처음에는 접혀서 정세 이름만 보인다', () => {
    const html = renderToStaticMarkup(<KingdomChip kingdom={kingdom} />);
    expect(html).toContain('천상의 빛이 짙어진다');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('kingdom-bars');
  });

  it('펼치면 기존 저울 전체를 보여 준다', () => {
    const html = renderToStaticMarkup(<KingdomChip kingdom={kingdom} defaultOpen />);
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('kingdom-bars');
  });

  it('칩 테두리는 정세 세력 색을 따른다', () => {
    expect(renderToStaticMarkup(<KingdomChip kingdom={kingdom} />)).toContain('state-heaven_rising');
  });
});
