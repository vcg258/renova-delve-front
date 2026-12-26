import type { EquipmentTrait } from '../api/types';

/** 장비의 특색을 한 줄에 하나씩. 영웅 장비의 고유 효과는 금색으로 구분한다 */
export default function TraitLines({ traits }: { traits?: EquipmentTrait[] | null }) {
  if (!traits || traits.length === 0) return null;
  return (
    <span className="gear-traits">
      {traits.map((t) => (
        <span key={t.title} className={`gear-trait${t.unique ? ' unique' : ''}`}><b>{t.title}</b> {t.description}</span>
      ))}
    </span>
  );
}
