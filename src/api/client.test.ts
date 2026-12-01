import { AxiosError, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { isSessionReplaced } from './client';

function errorWith(status: number, data: unknown): AxiosError {
  return new AxiosError('fail', String(status), undefined, undefined, { status, data } as AxiosResponse);
}

describe('isSessionReplaced', () => {
  it('다른 기기 로그인으로 끝난 세션 응답을 알아본다 (토큰 검사·재발급 공통)', () => {
    expect(isSessionReplaced(errorWith(401, { msg: 'SESSION_REPLACED', date: 'x' }))).toBe(true);
  });

  it('만료·형식 오류·다른 오류는 교체로 보지 않는다', () => {
    expect(isSessionReplaced(errorWith(403, { msg: 'Expired Token' }))).toBe(false);
    expect(isSessionReplaced(errorWith(401, { msg: 'BAD_REFRESH' }))).toBe(false);
    expect(isSessionReplaced(errorWith(403, { msg: 'SESSION_REPLACED' }))).toBe(false);
    expect(isSessionReplaced(new Error('network'))).toBe(false);
  });
});
