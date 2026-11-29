import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import TutorialDialog, { TUTORIAL_PAGE_COUNT } from './TutorialDialog';

describe('기본 안내', () => {
  it('첫 쪽은 건너뛰기와 다음 버튼, 쪽 번호를 보여 준다', () => {
    const html = renderToStaticMarkup(<TutorialDialog onClose={() => {}} />);
    expect(html).toContain(`1 / ${TUTORIAL_PAGE_COUNT}`);
    expect(html).toContain('건너뛰기');
    expect(html).toContain('다음');
    expect(html).toContain('role="dialog"');
  });
});
