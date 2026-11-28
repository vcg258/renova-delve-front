import type { KingdomInfo } from '../api/types';
import Px from './Px';

const BARS: { key: 'heaven' | 'abyss' | 'human'; label: string; icon: string; className: string }[] = [
  { key: 'heaven', label: '천상', icon: 'wings', className: 'heaven' },
  { key: 'abyss', label: '마계', icon: 'flame', className: 'abyss' },
  { key: 'human', label: '인간', icon: 'sword', className: 'human' },
];

/**
 * 저울이 움직이는 방식. 수치는 서버가 내려준 규칙 값을 쓴다 (예전 서버면 기본값)
 */
export function KingdomHelp({ kingdom }: { kingdom: KingdomInfo }) {
  const days = kingdom.windowDays ?? 7;
  const share = kingdom.dominantShare ?? 40;
  const margin = kingdom.leadMargin ?? 10;
  return (
    <details className="kingdom-help">
      <summary>저울은 어떻게 움직이나</summary>
      <ol>
        <li>조우에서 천상, 마계, 인간 중 하나의 방식을 고를 때마다 그 세력에 한 표씩 쌓인다.</li>
        <li>지난 {days}일 동안의 표를 원정자마다 비율로 바꿔 더한다. 많이 플레이한 사람도 한 표만큼만 반영된다.</li>
        <li>한 세력이 {share}% 이상이고 2위보다 {margin}%p 이상 앞서면 그 세력의 정세가 된다. 아니면 균형이다.</li>
        <li>정세는 원정을 시작할 때 정해지고, 그 원정이 끝날 때까지 적의 강함과 골드, 경험치에 조금씩 작용한다.</li>
      </ol>
    </details>
  );
}

/**
 * 왕국의 저울: 지난 7일 동안 모든 원정자가 택한 방식의 비율과, 그 결과인 왕국의 정세.
 * compact면 원정 준비 화면용으로 정세와 효과만 보여 준다.
 */
export default function KingdomScale({ kingdom, compact = false }: { kingdom: KingdomInfo; compact?: boolean }) {
  const effects = kingdom.effects.length > 0 ? kingdom.effects.join(', ') : '효과 없음';
  return (
    <section className={`kingdom-scale state-${kingdom.state.toLowerCase()} ${compact ? 'compact' : ''}`}>
      <h3><Px s="crest" /> 왕국의 저울</h3>
      <p className="kingdom-state">{kingdom.title}</p>
      {!compact && (
        <div className="kingdom-bars" aria-label="지난 7일 동안 원정자들이 택한 방식">
          {BARS.map((bar) => (
            <div key={bar.key} className={`kingdom-bar ${bar.className}`}>
              <span className="kingdom-bar-label"><Px s={bar.icon} /> {bar.label}</span>
              <span className="kingdom-bar-track"><span className="kingdom-bar-fill" style={{ width: `${kingdom[bar.key]}%` }} /></span>
              <span className="kingdom-bar-value">{kingdom[bar.key]}%</span>
            </div>
          ))}
        </div>
      )}
      <p className="kingdom-desc">{kingdom.description}</p>
      <p className="dim small">
        {compact ? '이번 원정에 걸리는 정세' : `지난 7일, 원정자 ${kingdom.players}명의 선택 (한 사람이 한 표). 새 원정은 이 정세로 시작한다`}
        : {effects}
      </p>
      <KingdomHelp kingdom={kingdom} />
    </section>
  );
}
