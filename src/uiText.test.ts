import { describe, expect, it } from 'vitest';

const sources = import.meta.glob(['./**/*.tsx', '!./**/*.test.tsx', '!./vendor/**'], {
  query: '?raw', import: 'default', eager: true,
}) as Record<string, string>;

/** 주석 줄을 빼고 화면 문구가 될 수 있는 줄만 남긴다 */
function codeLines(source: string): string[] {
  return source.split('\n').filter((line) => !/^\s*(\*|\/\/|\/\*)/.test(line));
}

describe('화면 문구', () => {
  it('말줄임은 마침표 세 개가 아니라 줄임표 한 글자(…)로 쓴다', () => {
    const found = Object.entries(sources).flatMap(([file, src]) =>
      codeLines(src)
        .filter((line) => /[가-힣)]\.\.\.|['"`>]\.\.\./.test(line))
        .map((line) => `${file}: ${line.trim()}`));
    expect(found).toEqual([]);
  });

  it('버튼 문구 끝에 화살표를 붙이지 않는다', () => {
    const found = Object.entries(sources).flatMap(([file, src]) =>
      codeLines(src)
        .filter((line) => /\s→\s*<\/button>/.test(line))
        .map((line) => `${file}: ${line.trim()}`));
    expect(found).toEqual([]);
  });
});
