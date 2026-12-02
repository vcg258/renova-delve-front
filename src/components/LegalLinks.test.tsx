import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import LegalLinks, { SOURCE_URL } from './LegalLinks';

describe('화면 아래 링크', () => {
  it('공개 저장소로 가는 GitHub 링크를 새 탭으로 연다', () => {
    const html = renderToStaticMarkup(<MemoryRouter><LegalLinks /></MemoryRouter>);
    expect(html).toContain(`href="${SOURCE_URL}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('GitHub');
  });
});
