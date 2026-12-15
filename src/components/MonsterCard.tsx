import { useEffect, useRef, useState } from 'react';
import type { BattleKeyword, BattleMonster } from '../api/types';
import PixelSprite from './PixelSprite';
import Px from './Px';
import HoverTip from './HoverTip';
import { monsterSprite } from '../utils/sprites';
import PixelFx, { type PixelFxSpec } from './PixelFx';

const TYPE_LABEL = ['일반', '엘리트', '보스'];
/** 설명을 아직 받지 못했을 때(또는 받지 못했을 때) 칩에 쓰는 이름. 규칙 설명은 서버가 준다 */
const FALLBACK_LABEL: Record<string, string> = {
  BLEED: '출혈', BURN: '화상', POISON: '독', STUN: '기절', ENRAGED: '격노',
};

/** 이번 턴 행동 예고 표시. 숫자는 서버가 계산한 예고 공격력(intentAtk)을 그대로 쓴다 */
function intentLabel(monster: BattleMonster): { icon: string; text: string; className: string } {
  if ((monster.buffs?.STUN ?? 0) > 0) return { icon: 'star:stun', text: '기절해서 움직이지 못한다', className: 'stunned' };
  switch (monster.intent) {
    case 'HEAVY': return { icon: 'burst', text: `강공 예고 ${monster.intentAtk}`, className: 'heavy' };
    case 'GUARD': return { icon: 'crest:steel', text: '방어 태세라 타격 피해가 절반', className: 'guard' };
    default: return { icon: 'sword', text: `공격 예고 ${monster.intentAtk}`, className: 'attack' };
  }
}

export type FxKind = 'slash' | 'heavy' | 'fire' | 'poison' | 'stun';

/**
 * 스킬 이펙트 종류 -> pixelfx 효과.
 * 색은 게임 팔레트에 맞춘다: 베기는 플레이어의 칼날(금빛·상아), 화상은 마계의 붉은빛, 독은 바닥을 기는 독기.
 * 길게 이어지는 효과는 전투 박자(행동 하나에 1초 안팎)에 맞게 끊는다.
 */
const PIXEL_FX: Record<FxKind, PixelFxSpec> = {
  slash: {
    name: 'doubleSlash',
    // 기준점이 휘두르는 쪽이라 칼날이 교차하는 자리를 몬스터 위로 옮긴다
    offsetX: -62,
    options: { palette: ['#2a1a08', '#5c3a10', '#8a6418', '#c9a03a', '#e8c860', '#f6e6a8', '#ffffff'] },
  },
  heavy: { name: 'critHit' },
  fire: {
    name: 'smallExplosion',
    maxSeconds: 1.2,
    options: { size: 0.45, stone: '#3a1412', palette: ['#2a0a08', '#7d1f1a', '#c0302a', '#e0483c', '#ff7a4a', '#ffb070', '#ffe0b0', '#ffffff'] },
  },
  // 바닥을 기는 독기. 넓게 퍼지는 효과라 폭을 줄인다
  poison: { name: 'poisonCloud', maxSeconds: 1.2, options: { spread: 0.45 } },
  // 별은 머리 위를 돈다. pixelfx 인물보다 우리 스프라이트가 커서 머리 높이만큼 올린다
  stun: { name: 'stunned', maxSeconds: 1.1, offsetY: 18 },
};

const DEATH_FX: PixelFxSpec = { name: 'poof' };

/** 시험 중: 주소에 ?cssfx 를 붙이면 예전 CSS 이펙트로 본다 (비교용) */
const USE_PIXEL_FX = typeof window === 'undefined' || !new URLSearchParams(window.location.search).has('cssfx');

interface Props {
  monster: BattleMonster;
  selected: boolean;
  onSelect: (key: number) => void;
  /** 이번 턴 이 몬스터에게 재생 중인 스킬 이펙트 */
  fxKind?: FxKind | null;
  fxId?: number;
  /** 이번 턴 받은 피해량 (플로팅 데미지) */
  damage?: number | null;
  /** 전투 키워드 설명 (서버 GET /api/game/keywords). 없으면 칩에 이름만 쓴다 */
  keywords?: Record<string, BattleKeyword>;
}

export default function MonsterCard({ monster, selected, onSelect, fxKind, fxId, damage, keywords = {} }: Props) {
  const label = (key: string) => keywords[key]?.label ?? FALLBACK_LABEL[key] ?? key;
  const dead = monster.currentHp <= 0;
  const hpPercent = Math.max(0, Math.min(100, (monster.currentHp / monster.maxHp) * 100));
  const typeClass = monster.monsterType === 2 ? 'boss' : monster.monsterType === 1 ? 'elite' : '';
  const intent = intentLabel(monster);

  // 이 카드가 보는 동안 쓰러지면 연기와 함께 사라지는 효과를 한 번 재생한다
  const wasDead = useRef(dead);
  const [poofId, setPoofId] = useState(0);
  useEffect(() => {
    if (dead && !wasDead.current) setPoofId((id) => id + 1);
    wasDead.current = dead;
  }, [dead]);

  return (
    <button
      className={`monster-card ${typeClass} ${selected ? 'selected' : ''} ${dead ? 'dead' : ''} ${fxKind ? 'being-hit' : ''}`}
      onClick={() => !dead && onSelect(monster.key)}
      disabled={dead}
      title={monster.description}
    >
      {/* 초상화는 내용을 잘라내므로, 이펙트는 잘라내지 않는 바깥 틀에 붙인다 */}
      <div className="monster-portrait-frame">
        <div className={`monster-portrait ${typeClass}`}>
          <PixelSprite sprite={monsterSprite(monster.name)} size={monster.monsterType === 2 ? 80 : 64} className="monster-sprite" title={monster.name} />
        </div>
        {USE_PIXEL_FX && (fxKind || poofId > 0) && (
          <span className="pixel-fx-anchor">
            {fxKind && <PixelFx key={`fx-${fxId}`} {...PIXEL_FX[fxKind]} />}
            {poofId > 0 && <PixelFx key={`poof-${poofId}`} {...DEATH_FX} />}
          </span>
        )}
      </div>
      <div className="monster-head">
        <span className="monster-name">{monster.name}</span>
        <span className={`monster-type ${typeClass}`}>{TYPE_LABEL[monster.monsterType] ?? '?'}</span>
      </div>
      <div className="bar monster-hp">
        <div className="bar-fill enemy" style={{ width: `${hpPercent}%` }} />
      </div>
      <div className="monster-stats">
        <span>HP {monster.currentHp}/{monster.maxHp}</span>
        <span className="monster-atkdef"><Px s="sword" />{monster.atk} <Px s="crest:steel" />{monster.def}</span>
      </div>
      {!dead && <div className={`monster-intent ${intent.className}`}><Px s={intent.icon} /> {intent.text}</div>}
      <div className="monster-buffs">
        {monster.enraged && !dead && (
          <HoverTip tip={keywords.ENRAGED?.description ?? label('ENRAGED')} focusable={false}>
            <span className="buff-chip enraged">{label('ENRAGED')}</span>
          </HoverTip>
        )}
        {Object.entries(monster.buffs ?? {}).map(([buff, stack]) => (
          <HoverTip key={buff} tip={<><strong>{label(buff)} {stack}</strong><br />{keywords[buff]?.description ?? ''}</>}
            focusable={false}>
            <span className={`buff-chip ${buff.toLowerCase()}`}>{label(buff)} {stack}</span>
          </HoverTip>
        ))}
      </div>

      {/* ===== 스킬 이펙트 오버레이 ===== */}
      {!USE_PIXEL_FX && fxKind && (
        <span className="fx-overlay" key={fxId}>
          {fxKind === 'slash' && (<><i className="fx-slash" /><i className="fx-slash second" /></>)}
          {fxKind === 'heavy' && (<><i className="fx-shockwave" /><i className="fx-slash heavy" /></>)}
          {fxKind === 'fire' && (<><i className="fx-fire" /><i className="fx-fire-spark" /></>)}
          {fxKind === 'poison' && (<><i className="fx-poison" /><i className="fx-poison-drip" /></>)}
          {fxKind === 'stun' && <i className="fx-stun"><Px s="star:stun" /><Px s="star:stun" /><Px s="star:stun" /></i>}
        </span>
      )}

      {/* ===== 플로팅 데미지 ===== */}
      {damage != null && damage > 0 && (
        <span className={`dmg-float ${damage >= 60 ? 'big' : ''}`} key={`d-${fxId}-${damage}`}>
          -{damage}
        </span>
      )}

      {dead && <div className="dead-mark"><Px s="grave" size={32} /></div>}
    </button>
  );
}
