import { describe, expect, it } from 'vitest';
import { publicEnvProblems } from './publicEnv';

describe('publicEnvProblems', () => {
  const ok = { VITE_OPERATOR_NAME: 'GM', VITE_OPERATOR_CONTACT: 'a@b.kr' };

  it('운영자명과 문의 이메일이 있으면 문제가 없다', () => {
    expect(publicEnvProblems(ok)).toEqual([]);
  });

  it('값이 없거나 공백뿐이면 그 이름을 알린다', () => {
    expect(publicEnvProblems({ VITE_OPERATOR_NAME: '  ' })).toEqual([
      'VITE_OPERATOR_NAME 값이 비어 있습니다.',
      'VITE_OPERATOR_CONTACT 값이 비어 있습니다.',
    ]);
  });

  it('문의처가 이메일 모양이 아니면 알린다', () => {
    expect(publicEnvProblems({ ...ok, VITE_OPERATOR_CONTACT: '문의처' })).toEqual([
      'VITE_OPERATOR_CONTACT가 이메일 주소가 아닙니다.',
    ]);
  });

  it('보호책임자 성명은 비어도 된다(운영자명을 쓴다)', () => {
    expect(publicEnvProblems({ ...ok, VITE_PRIVACY_OFFICER_NAME: '' })).toEqual([]);
  });
});
