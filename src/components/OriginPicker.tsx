import type { OriginInfo } from '../api/types';
import PixelSprite, { type SpriteKey } from './PixelSprite';

/** 출신마다 초상으로 쓰는 도트 (몬스터와 구별되게 얼굴이 보이는 사람 초상, tools/make_sprites.py) */
const ORIGIN_SPRITE: Record<string, SpriteKey> = {
  WANDERER: 'hero_wanderer',
  PALADIN: 'hero_paladin',
  WARLOCK: 'hero_warlock',
  MERCENARY: 'hero_mercenary',
  PILGRIM: 'hero_pilgrim',
};

const FACTION_CLASS: Record<string, string> = {
  HEAVEN: 'faction-heaven',
  ABYSS: 'faction-abyss',
  HUMAN: 'faction-human',
};

/** 고른 출신이 원정 준비 예산에 더하는 포인트 (서버 값) */
export function originBudgetBonus(origins: OriginInfo[] | undefined, code: string): number {
  return origins?.find((o) => o.code === code)?.budgetBonus ?? 0;
}

/**
 * 출신 고르기. 잠긴 출신은 초상을 그림자로 두고 여는 조건을 보여 준다(다음 목표).
 */
export default function OriginPicker({ origins, value, onPick }: {
  origins: OriginInfo[] | undefined;
  value: string;
  onPick: (code: string) => void;
}) {
  if (!origins?.length) return null;
  return (
    <section className="setup-section origin-section">
      <h3>출신</h3>
      <div className="origin-row">
        {origins.map((o) => {
          const tone = o.faction ? FACTION_CLASS[o.faction] : 'faction-none';
          const selected = o.unlocked && value === o.code;
          return (
            <button key={o.code} type="button"
              className={`origin-niche ${tone} ${o.unlocked ? '' : 'locked'} ${selected ? 'selected' : ''}`}
              aria-pressed={selected} disabled={!o.unlocked}
              onClick={() => onPick(o.code)}>
              <span className="origin-portrait"><PixelSprite sprite={ORIGIN_SPRITE[o.code] ?? 'question'} size={56} /></span>
              <span className="origin-name">{o.label}</span>
              <span className="origin-text">{o.unlocked ? o.effect : o.condition}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
