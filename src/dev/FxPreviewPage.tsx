import { useEffect, useState } from 'react';
import MonsterCard from '../components/MonsterCard';
import type { BattleMonster } from '../api/types';
import { SKILL_FX } from '../utils/skillFx';

/**
 * 개발 서버에서만 열리는 전투 이펙트 미리보기(/dev/fx). 운영 빌드에는 들어가지 않는다.
 * 실제 몬스터 카드 위에서 스킬별 이펙트와 쓰러질 때의 효과를 되풀이해 재생한다.
 */
const MONSTERS = ['빛을 잃은 성가대', '광증의 기사', '지옥불 임프', '역병 쥐', '타락한 수호자'];

const REPLAY_MS = 2000;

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

  // 쓰러지는 효과: 한 번은 살아 있고 다음 번에 쓰러지기를 반복한다
  const dying = tick % 2 === 0;

  return (
    <div style={{ padding: 24, display: 'flex', flexWrap: 'wrap', gap: 28, justifyContent: 'center', alignItems: 'flex-start' }}>
      {Object.entries(SKILL_FX).map(([skill, spec], i) => (
        <figure key={skill} style={{ margin: 0, textAlign: 'center' }}>
          <MonsterCard monster={monster(i + 1, MONSTERS[i % MONSTERS.length], 50)} selected={false} onSelect={() => {}}
            fx={spec} fxId={tick} damage={null} />
          <figcaption style={{ marginTop: 8 }}>{skill}</figcaption>
        </figure>
      ))}
      <figure style={{ margin: 0, textAlign: 'center' }}>
        <MonsterCard monster={monster(99, '빛을 잃은 성가대', dying ? 0 : 72)}
          selected={false} onSelect={() => {}} fx={null} damage={null} />
        <figcaption style={{ marginTop: 8 }}>쓰러짐</figcaption>
      </figure>
    </div>
  );
}
