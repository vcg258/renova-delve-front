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

describe('작은 정리 (2026-12-20)', () => {
  it('어두운 화면임을 브라우저에 알려 기본 스크롤바와 입력칸도 어둡게 그린다', () => {
    expect(lastBlock(css, 'html')).toMatch(/color-scheme:\s*dark/);
  });

  it('전리품과 상점 카드는 자리를 움직이지 않고 나타나 서로 겹치지 않는다', () => {
    // 움직임 줄이기용 'none'을 뺀 마지막 등장 애니메이션
    const names = [...css.matchAll(/\.reward-card, \.shop-card\s*\{[^}]*animation:\s*([\w-]+)/g)]
      .map((m) => m[1]).filter((n) => n !== 'none');
    const name = names[names.length - 1];
    expect(name).toBeDefined();
    expect(name).not.toBe('monsterAppear');
    const frames = css.match(new RegExp(`@keyframes ${name}\\s*\\{([\\s\\S]*?)\\n\\}`))?.[1] ?? '';
    expect(frames).not.toBe('');
    expect(frames).not.toContain('transform');
  });
});

describe('휴대폰 전투 이펙트', () => {
  // 이펙트 캔버스는 화면보다 넓을 수 있다(화염구 600px). 넘친 폭이 문서 폭이 되면 휴대폰 브라우저가 화면을 축소한다
  it('앱 바깥으로 넘친 가로 폭을 잘라 문서 폭을 늘리지 않는다', () => {
    // hidden은 스크롤 상자를 만들어 상태 바의 sticky가 풀린다. clip은 자르기만 한다
    expect(lastBlock(css, '#root')).toMatch(/overflow-x:\s*clip/);
  });
});
