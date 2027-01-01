import { splitTrait } from '../utils/traits';

/** 고르면 새로 켜지는 조합을 상점, 전리품 카드에 적는다. 조건은 이미 채워지므로 끝의 괄호는 뺀다. 세트 효과는 세트 색으로 구분한다 */
export default function SynergyGains({ gains, isSet }: { gains?: string[] | null; isSet?: boolean }) {
  if (!gains || gains.length === 0) return null;
  return (
    <span className={`synergy-gains${isSet ? ' set' : ''}`}>
      {gains.map((text) => {
        const { name, detail } = splitTrait(text);
        return <span key={name} className="synergy-gain"><b>{name} 켜짐</b> {detail.replace(/ \([^)]*\)$/, '')}</span>;
      })}
    </span>
  );
}

/** 버리거나 바꾸면 꺼지는 조합 */
export function SynergyLosses({ losses }: { losses?: string[] | null }) {
  if (!losses || losses.length === 0) return null;
  return <span className="synergy-loss">{losses.map((text) => splitTrait(text).name).join(', ')} 꺼짐</span>;
}
