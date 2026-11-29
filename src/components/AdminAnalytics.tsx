import { useEffect, useState } from 'react';
import { fetchAnomalies, fetchGameStatus, fetchItemPicks, fetchTrend } from '../api/admin';
import { errorMessage } from '../api/client';
import type {
  AnomalyReport, DifficultyStats, GameStatusStats, ItemPick, ItemPickStats, StatsRange, Trend, TrendPoint,
} from '../api/types';
import { rarityClass } from '../utils/rarity';

/*
 * 운영 콘솔 통계. 그래프는 외부 라이브러리 없이 SVG로 그린다.
 * 서로 단위가 다른 값(회원 수, 원정 수)은 한 그래프에 축 두 개로 겹치지 않고 그래프를 나눈다.
 * 원정 결과 색(클리어 / 패배 / 포기)은 어두운 배경에서 색각 이상 검사를 통과한 조합이다.
 */

const RANGES: { value: StatsRange; label: string }[] = [
  { value: 'TODAY', label: '오늘' },
  { value: 'WEEK', label: '7일' },
  { value: 'MONTH', label: '30일' },
];

const DIFFICULTY_LABEL: Record<string, string> = {
  TOTAL: '전체', EASY: '쉬움', NORMAL: '보통', HARD: '어려움', HELL: '지옥',
};

/** 원정 결과 세 가지. 색은 정체(어떤 결과인지)만 나타내고, 글자는 항상 본문 색으로 쓴다 */
export const OUTCOMES = [
  { key: 'cleared', label: '클리어', color: '#3f9fd0' },
  { key: 'defeated', label: '패배', color: '#e0703c' },
  { key: 'abandoned', label: '포기', color: '#b065b8' },
] as const;

const ITEM_KINDS: { key: keyof Pick<ItemPickStats, 'weapons' | 'armors' | 'helmets' | 'skills' | 'relics'>; label: string }[] = [
  { key: 'weapons', label: '무기' },
  { key: 'armors', label: '갑옷' },
  { key: 'helmets', label: '투구' },
  { key: 'skills', label: '스킬' },
  { key: 'relics', label: '유물' },
];

/** y축 눈금: 0, 중간, 최댓값. 정수만, 겹치는 값은 하나로 */
export function ticks(max: number): number[] {
  return [...new Set([0, Math.round(max / 2), max])];
}

/**
 * 막대 하나짜리 시계열. 마우스를 올리면 구간 값이 뜬다(SVG title).
 * 구간이 많으면 x축 이름은 몇 개만 적는다.
 */
export function ColumnChart({ points, value, name }: {
  points: TrendPoint[];
  value: (p: TrendPoint) => number;
  name: string;
}) {
  const W = 560, H = 140, PAD_L = 28, PAD_B = 20, PAD_T = 8;
  const max = Math.max(1, ...points.map(value));
  const step = (W - PAD_L) / Math.max(1, points.length);
  const bar = Math.max(2, step - 2); // 막대 사이 2px 틈
  const labelEvery = Math.ceil(points.length / 8);
  const y = (v: number) => PAD_T + (H - PAD_T - PAD_B) * (1 - v / max);
  return (
    <svg className="column-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${name} 그래프`}>
      {ticks(max).map((t) => (
        <g key={t}>
          <line x1={PAD_L} x2={W} y1={y(t)} y2={y(t)} className="chart-grid" />
          <text x={PAD_L - 4} y={y(t) + 3} className="chart-axis" textAnchor="end">{t}</text>
        </g>
      ))}
      {points.map((p, i) => {
        const v = value(p);
        const top = y(v);
        return (
          <g key={p.start}>
            {/* 마우스 대상은 막대보다 넓게(구간 전체) */}
            <rect x={PAD_L + i * step} y={PAD_T} width={step} height={H - PAD_T - PAD_B} className="chart-hit">
              <title>{`${p.label}: ${name} ${v}`}</title>
            </rect>
            {v > 0 && <rect x={PAD_L + i * step + 1} y={top} width={bar} height={H - PAD_B - top} className="chart-bar" />}
            {i % labelEvery === 0 && (
              <text x={PAD_L + i * step + step / 2} y={H - 5} className="chart-axis" textAnchor="middle">{p.label}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** 난이도별 원정 결과 누적 막대 (가로). 각 칸 위에 수를 직접 적고, 범례도 둔다 */
export function OutcomeBars({ rows }: { rows: DifficultyStats[] }) {
  const max = Math.max(1, ...rows.map((r) => r.cleared + r.defeated + r.abandoned));
  return (
    <div className="outcome-bars">
      <ul className="chart-legend" aria-label="범례">
        {OUTCOMES.map((o) => <li key={o.key}><i style={{ background: o.color }} />{o.label}</li>)}
      </ul>
      {rows.map((r) => {
        const total = r.cleared + r.defeated + r.abandoned;
        return (
          <div key={r.difficulty} className="outcome-row">
            <span className="outcome-name">{DIFFICULTY_LABEL[r.difficulty] ?? r.difficulty}</span>
            <span className="outcome-track" style={{ width: `${(total / max) * 100}%` }}>
              {OUTCOMES.map((o) => {
                const v = r[o.key];
                return v > 0 ? (
                  <span key={o.key} className="outcome-seg" style={{ flexGrow: v, background: o.color }}
                    title={`${DIFFICULTY_LABEL[r.difficulty]} ${o.label} ${v}`}>{v}</span>
                ) : null;
              })}
            </span>
            <span className="outcome-rate dim small">{total === 0 ? '끝난 원정 없음' : `클리어율 ${r.clearRate}%`}</span>
          </div>
        );
      })}
    </div>
  );
}

/** 아이템 선택률 표 한 종류. 선택률 막대는 같은 색 하나(크기만 나타냄) */
export function PickTable({ items, baseline }: { items: ItemPick[]; baseline: number }) {
  return (
    <table className="ranking-table pick-table">
      <thead>
        <tr><th>아이템</th><th>원정 수</th><th>선택률</th><th>클리어율</th></tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id} className={rarityClass(item.rarity)}>
            <td>{item.name}</td>
            <td>{item.picks}</td>
            <td>
              <span className="pick-bar"><i style={{ width: `${Math.min(100, item.pickRate)}%` }} /></span>
              {item.pickRate}%
            </td>
            <td className={item.picks === 0 ? 'dim' : item.clearRate > baseline ? 'above' : item.clearRate < baseline ? 'below' : ''}>
              {item.picks === 0 ? '없음' : `${item.clearRate}%`}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * 운영 콘솔의 통계 묶음: 기간 고르기 → 이용자 추이 → 원정 현황 → 아이템 선택률 → 살펴볼 행동.
 */
export default function AdminAnalytics() {
  const [range, setRange] = useState<StatsRange>('WEEK');
  const [difficulty, setDifficulty] = useState('ALL');
  const [itemKind, setItemKind] = useState<(typeof ITEM_KINDS)[number]['key']>('skills');
  const [trend, setTrend] = useState<Trend | null>(null);
  const [status, setStatus] = useState<GameStatusStats | null>(null);
  const [items, setItems] = useState<ItemPickStats | null>(null);
  const [anomalies, setAnomalies] = useState<AnomalyReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    Promise.all([fetchTrend(range), fetchGameStatus(range), fetchAnomalies(range)])
      .then(([t, s, a]) => { setTrend(t); setStatus(s); setAnomalies(a); })
      .catch((err) => setError(errorMessage(err)));
  }, [range]);

  useEffect(() => {
    fetchItemPicks(range, difficulty).then(setItems).catch((err) => setError(errorMessage(err)));
  }, [range, difficulty]);

  return (
    <>
      <div className="analytics-filters" role="group" aria-label="기간">
        {RANGES.map((r) => (
          <button key={r.value} className={`mini ${range === r.value ? 'selected' : ''}`} aria-pressed={range === r.value}
            onClick={() => setRange(r.value)}>{r.label}</button>
        ))}
        {error && <span className="error-text small" role="alert">{error}</span>}
      </div>

      {trend && (
        <section className="setup-section">
          <h3>이용자 추이</h3>
          <p className="dim small">
            이용 회원 {trend.activeMembers}명(중복 제외), 새 가입 {trend.newMembers}명, 원정 시작 {trend.gamesStarted}번.
            이용 회원은 로그인한 채 서비스를 쓴 회원이고, 한 시간 단위로 센다.
          </p>
          <div className="chart-pair">
            <figure>
              <figcaption>이용 회원 수</figcaption>
              <ColumnChart points={trend.points} value={(p) => p.activeMembers} name="이용 회원" />
            </figure>
            <figure>
              <figcaption>원정 시작 수</figcaption>
              <ColumnChart points={trend.points} value={(p) => p.gamesStarted} name="원정 시작" />
            </figure>
          </div>
          <details className="chart-table">
            <summary>표로 보기</summary>
            <table className="ranking-table">
              <thead>
                <tr><th>구간</th><th>이용 회원</th><th>가입</th><th>원정 시작</th>
                  {OUTCOMES.map((o) => <th key={o.key}>{o.label}</th>)}</tr>
              </thead>
              <tbody>
                {trend.points.map((p) => (
                  <tr key={p.start}><td>{p.label}</td><td>{p.activeMembers}</td><td>{p.newMembers}</td>
                    <td>{p.gamesStarted}</td><td>{p.cleared}</td><td>{p.defeated}</td><td>{p.abandoned}</td></tr>
                ))}
              </tbody>
            </table>
          </details>
        </section>
      )}

      {status && (
        <section className="setup-section">
          <h3>원정 현황</h3>
          <div className="stat-grid">
            <StatTile label="진행 중 (지금)" value={status.total.playing} />
            <StatTile label="새로 시작" value={status.total.started} />
            <StatTile label="클리어" value={status.total.cleared} />
            <StatTile label="패배" value={status.total.defeated} />
            <StatTile label="포기" value={status.total.abandoned} />
          </div>
          <OutcomeBars rows={status.difficulties} />
          <table className="ranking-table difficulty-table">
            <thead><tr><th>난이도</th><th>새로 시작</th><th>진행 중</th><th>클리어율</th></tr></thead>
            <tbody>
              {status.difficulties.map((d) => (
                <tr key={d.difficulty}>
                  <td>{DIFFICULTY_LABEL[d.difficulty]}</td><td>{d.started}</td><td>{d.playing}</td>
                  <td>{d.cleared + d.defeated === 0 ? '없음' : `${d.clearRate}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="dim small">클리어율은 클리어 / (클리어 + 패배)이고 포기는 넣지 않는다.</p>
        </section>
      )}

      {items && (
        <section className="setup-section">
          <h3>아이템 선택률</h3>
          <p className="dim small">
            기간 안에 끝난 원정(클리어, 패배) {items.games}번의 <b>최종 장비·스킬·유물</b> 기준이다.
            클리어율이 전체 평균({items.clearRate}%)보다 높으면 밝게, 낮으면 흐리게 표시한다. 표본이 적은 아이템은 그대로 믿지 말 것.
          </p>
          <div className="analytics-filters">
            {ITEM_KINDS.map((k) => (
              <button key={k.key} className={`mini ${itemKind === k.key ? 'selected' : ''}`} aria-pressed={itemKind === k.key}
                onClick={() => setItemKind(k.key)}>{k.label}</button>
            ))}
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} aria-label="난이도">
              <option value="ALL">전체 난이도</option>
              {['EASY', 'NORMAL', 'HARD', 'HELL'].map((d) => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
            </select>
          </div>
          <div className="admin-table-wrap">
            <PickTable items={items[itemKind]} baseline={items.clearRate} />
          </div>
        </section>
      )}

      {anomalies && (
        <section className="setup-section">
          <h3>살펴볼 행동</h3>
          <p className="dim small">판정이 아니라 운영자가 확인할 후보다. 서버가 수치를 쥐고 있어 조작은 막혀 있으므로, 매크로·리롤·서버 결함의 흔적을 찾는다.</p>
          <ul className="anomaly-rules">
            {anomalies.rules.map((r) => (
              <li key={r.rule}><strong>{r.title} {r.count}건</strong><span className="dim small">{r.description}</span></li>
            ))}
          </ul>
          {anomalies.items.length === 0 ? (
            <p className="dim">이 기간에 걸린 행동이 없다.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="ranking-table">
                <thead><tr><th>규칙</th><th>회원</th><th>내용</th><th>시각</th></tr></thead>
                <tbody>
                  {anomalies.items.map((a, i) => (
                    <tr key={`${a.rule}-${a.memberId}-${i}`}>
                      <td>{anomalies.rules.find((r) => r.rule === a.rule)?.title ?? a.rule}</td>
                      <td>{a.nickname ?? '(알 수 없음)'} <span className="dim small">@{a.loginId}</span></td>
                      <td>{a.detail}</td>
                      <td className="dim small">{a.at.slice(0, 16).replace('T', ' ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
    </div>
  );
}
