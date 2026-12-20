import { useEffect, useState } from 'react';
import MonsterCard from '../components/MonsterCard';
import type { BattleMonster, FormCode, SkillDTO } from '../api/types';
import type { PixelFxSpec } from '../components/PixelFx';
import { SKILL_FX, skillFx } from '../utils/skillFx';
import { AWAKENED_FX, BLOOD_PRICE_FX, FORM_LOOK } from '../utils/forms';

/**
 * 개발 서버에서만 열리는 전투 이펙트 미리보기(/dev/fx). 운영 빌드에는 들어가지 않는다.
 * 실제 몬스터 카드 위에서 스킬별 이펙트와 쓰러질 때의 효과를 되풀이해 재생한다.
 * 주소에 ?form=SERAPH|FIEND|AWAKENED를 붙이면 그 변신 중의 색과 규칙 발동 효과를 함께 보여 준다.
 */
const MONSTERS = ['빛을 잃은 성가대', '광증의 기사', '지옥불 임프', '역병 쥐', '타락한 수호자'];

const REPLAY_MS = 2000;

/** 변신 색을 볼 칼날색 스킬 (상태이상 없음) */
const PLAIN_SKILLS = ['기본 공격', '찌르기', '강타', '회전 베기', '처형', '천상의 심판'];

function plainSkill(name: string): SkillDTO {
  return {
    name, target: 'EnemySingle', attackCount: 1, coefficient: 1, cost: 0, cooldown: 0,
    statusEffect: 0, effectStack: 0, description: '', basic: false,
  };
}

function formFromUrl(): FormCode | null {
  const form = new URLSearchParams(window.location.search).get('form');
  return form && form in FORM_LOOK ? (form as FormCode) : null;
}

function monster(key: number, name: string, hp: number): BattleMonster {
  return {
    key, monsterId: key, name, monsterType: 0, maxHp: 72, currentHp: hp, atk: 10, def: 2,
    buffs: {}, description: '', intent: 'ATTACK', intentAtk: 10, enraged: false,
  };
}

export default function FxPreviewPage() {
  const [tick, setTick] = useState(1);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), REPLAY_MS);
    return () => clearInterval(timer);
  }, []);

  const form = formFromUrl();
  const entries: [string, PixelFxSpec][] = form
    ? [
      ...PLAIN_SKILLS.map((name): [string, PixelFxSpec] => [name, skillFx(plainSkill(name), form)]),
      ['마계화 피의 대가', BLOOD_PRICE_FX],
      ['각성 한 번 더', AWAKENED_FX],
    ]
    : Object.entries(SKILL_FX);

  // 쓰러지는 효과: 한 번은 살아 있고 다음 번에 쓰러지기를 반복한다
  const dying = tick % 2 === 0;

  return (
    <div style={{ padding: 24, display: 'flex', flexWrap: 'wrap', gap: 28, justifyContent: 'center', alignItems: 'flex-start' }}>
      {entries.map(([skill, spec], i) => (
        <figure key={skill} style={{ margin: 0, textAlign: 'center' }}>
          <MonsterCard monster={monster(i + 1, MONSTERS[i % MONSTERS.length], 50)} selected={false} onSelect={() => {}}
            effects={[{ spec, id: tick }]} damage={null} />
          <figcaption style={{ marginTop: 8 }}>{skill}</figcaption>
        </figure>
      ))}
      <figure style={{ margin: 0, textAlign: 'center' }}>
        <MonsterCard monster={monster(99, '빛을 잃은 성가대', dying ? 0 : 72)}
          selected={false} onSelect={() => {}} damage={null} />
        <figcaption style={{ marginTop: 8 }}>쓰러짐</figcaption>
      </figure>
    </div>
  );
}
