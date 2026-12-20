import { describe, expect, it } from 'vitest';
import css from './styles.css?raw';

/** 마지막에 나온 규칙이 이기므로, 선택자에 해당하는 블록 중 마지막 것을 돌려준다 */
function lastBlock(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matches = [...source.matchAll(new RegExp(`(?:^|[\\s}])${escaped}\\s*\\{([^}]*)\\}`, 'g'))];
  return matches.length ? matches[matches.length - 1][1] : '';
}

describe('화면 배치 규칙', () => {
  it('한글 낱말을 중간에서 끊지 않는다', () => {
    const body = lastBlock(css, 'body');
    expect(body).toContain('word-break: keep-all');
    expect(body).toContain('overflow-wrap: break-word');
  });

  it('PC 원정 화면 아래에 안내자 버튼 자리를 남긴다', () => {
    const block = css.match(/\/\* 떠 있는 안내자 자리 \*\/([\s\S]*?)\/\* 떠 있는 안내자 자리 끝 \*\//)?.[1] ?? '';
    expect(lastBlock(block, '.game-page')).toMatch(/padding-bottom:\s*1[1-9]\dpx/);
  });

  it('휴대폰 홈 화면 아래에 안내자 버튼 자리를 남긴다', () => {
    const block = css.match(/\/\* 떠 있는 안내자 자리 \*\/([\s\S]*?)\/\* 떠 있는 안내자 자리 끝 \*\//)?.[1] ?? '';
    expect(lastBlock(block, '.home-page')).toMatch(/padding-bottom:\s*(7\d|8\d)px/);
  });
});
