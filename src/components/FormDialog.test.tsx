import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import FormDialog from './FormDialog';
import { FORM_LOOK } from '../utils/forms';

describe('변신 연출 창', () => {
  it('모습 이름, 서버가 준 규칙, 기록자의 한 줄을 보여 준다', () => {
    const html = renderToStaticMarkup(
      <FormDialog form={{ code: 'FIEND', label: '마계화', rule: '쿨타임이 남은 스킬도 최대 HP의 10%를 치르고 쓸 수 있다' }}
        onClose={() => {}} />);

    expect(html).toContain('role="dialog"');
    expect(html).toContain('마계화');
    expect(html).toContain('최대 HP의 10%를 치르고');
    expect(html).toContain(FORM_LOOK.FIEND.line);
    expect(html).toContain('form-scene faction-abyss');
    expect(html).toContain('받아들인다');
  });
});
