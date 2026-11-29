import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ColumnChart, OutcomeBars, PickTable, ticks } from './AdminAnalytics';
import type { DifficultyStats, TrendPoint } from '../api/types';

const point = (label: string, activeMembers: number, gamesStarted = 0): TrendPoint => ({
  label, start: `2026-11-29T${label}`, activeMembers, newMembers: 0, gamesStarted, cleared: 0, defeated: 0, abandoned: 0,
});

describe('운영 콘솔 통계', () => {
  it('y축 눈금은 정수이고 겹치지 않는다', () => {
    expect(ticks(1)).toEqual([0, 1]);
    expect(ticks(13)).toEqual([0, 7, 13]);
  });

  it('막대 그래프는 구간마다 마우스 설명을 달고, 0인 구간은 막대를 그리지 않는다', () => {
    const html = renderToStaticMarkup(
      <ColumnChart points={[point('9시', 2), point('10시', 0)]} value={(p) => p.activeMembers} name="이용 회원" />);
    expect(html).toContain('<title>9시: 이용 회원 2</title>');
    expect(html.match(/class="chart-bar"/g)).toHaveLength(1);
  });

  it('난이도별 결과 막대에 범례와 칸마다 수를 적는다', () => {
    const row: DifficultyStats = { difficulty: 'NORMAL', started: 5, playing: 1, cleared: 1, defeated: 2, abandoned: 1, clearRate: 33.3 };
    const html = renderToStaticMarkup(<OutcomeBars rows={[row]} />);
    expect(html).toContain('클리어');
    expect(html).toContain('클리어율 33.3%');
    expect(html).toContain('보통 패배 2');
  });

  it('선택률 표는 평균보다 높은 클리어율을 구분하고, 쓰인 적 없는 아이템은 없음', () => {
    const html = renderToStaticMarkup(<PickTable baseline={30} items={[
      { id: 1, name: '헬파이어', rarity: 'EPIC', picks: 4, pickRate: 40, clearRate: 75 },
      { id: 2, name: '독침', rarity: 'COMMON', picks: 0, pickRate: 0, clearRate: 0 },
    ]} />);
    expect(html).toContain('class="above"');
    expect(html).toContain('없음');
  });
});
