import type { EquipmentTrait } from '../api/types';
import { splitTrait } from '../utils/traits';
import TraitLines from './TraitLines';

/** 장비를 바꾸면 잃는 세트 효과와 특성 */
export default function GearLosses({ traits, sets }: { traits: EquipmentTrait[]; sets?: string[] }) {
  const lostSets = (sets ?? []).map(splitTrait);
  if (traits.length === 0 && lostSets.length === 0) return null;
  return (
    <span className="trait-loss">
      바꾸면 사라짐
      {lostSets.length > 0 && (
        <span className="gear-traits">
          {lostSets.map(({ name, detail }) => <span key={name} className="gear-trait set"><b>{name}</b> {detail}</span>)}
        </span>
      )}
      <TraitLines traits={traits} />
    </span>
  );
}
