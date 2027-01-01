import type { EquipmentTrait } from '../api/types';
import { splitTrait } from '../utils/traits';

/** 장비의 특색을 한 줄에 하나씩. 영웅 장비의 고유 효과는 금색, 세트는 초록색으로 구분한다 */
export default function TraitLines({ traits, setNote }: { traits?: EquipmentTrait[] | null; setNote?: string | null }) {
  if ((!traits || traits.length === 0) && !setNote) return null;
  const set = setNote ? splitTrait(setNote) : null;
  return (
    <span className="gear-traits">
      {(traits ?? []).map((t) => (
        <span key={t.title} className={`gear-trait${t.unique ? ' unique' : ''}`}><b>{t.title}</b> {t.description}</span>
      ))}
      {set && <span className="gear-trait set"><b>{set.name}</b> {set.detail}</span>}
    </span>
  );
}
