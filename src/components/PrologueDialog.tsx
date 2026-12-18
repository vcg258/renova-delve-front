import { useState } from 'react';
import Dialog from './Dialog';
import Px from './Px';
import type { SpriteKey } from './PixelSprite';

/*
 * 프롤로그: 왜 왕궁으로 내려가는지, 무엇을 고르게 되는지.
 * 마지막 장면에서 경계의 기록자(안내자)가 임무를 맡긴다. "목표:" 딱지 대신 이 세계의 인물이 부탁하는 장면으로 보여 준다.
 * 세계관의 원본은 서버의 나레이터 프롬프트(MonsterRagService)다. 내용을 바꾸면 그쪽과 어긋나지 않게 한다.
 */

interface Scene {
  /** 장면의 그림 (세력이 셋이면 세력 색으로 나란히) */
  art: { s: SpriteKey; tone?: 'heaven' | 'human' | 'abyss' }[];
  lines: string[];
  /** 기록자가 맡기는 임무 (마지막 장면) */
  charge?: string;
}

const SCENES: Scene[] = [
  {
    art: [{ s: 'crown' }],
    lines: ['레노바의 늙은 왕은 죽음이 두려웠다.', '그는 영생을 얻으려 악마와 계약했고, 그 값은 백성이 치렀다.'],
  },
  {
    art: [{ s: 'door' }],
    lines: ['계약의 대가로 왕궁 지하에 마계의 문이 열렸다.', '문에서 새어 나온 숨결에 사람도 짐승도 미쳐 갔다.'],
  },
  {
    art: [{ s: 'wings' }],
    lines: ['천상은 이것을 휴전을 깬 죄라 불렀다.', '문이 닫히지 않으면 왕국을 통째로 불태워 정화하겠다고 했다.'],
  },
  {
    art: [{ s: 'wings', tone: 'heaven' }, { s: 'sword', tone: 'human' }, { s: 'flame', tone: 'abyss' }],
    lines: [
      '천사와 악마는 휴전 때문에 문에 직접 손댈 수 없다. 그래서 인간에게 손을 내민다.',
      '문을 닫을 수도, 차지할 수도 있는 것은 인간뿐이다. 누구의 손을 잡는지가 이 왕국의 결말이 된다.',
    ],
  },
  {
    art: [{ s: 'candle' }],
    lines: ['무너진 정문 앞에서, 촛불을 든 이가 당신을 불러 세운다.'],
    charge: '그러니 네가 내려가라. 최심부의 문 앞에 악마가 된 왕이 있다. 왕을 쓰러뜨리고, 그 문을 어떻게 할지 네가 정해라.',
  },
];

/** 프롤로그 장면 수 (테스트용) */
export const PROLOGUE_SCENE_COUNT = SCENES.length;

export default function PrologueDialog({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const scene = SCENES[index];
  const last = index === SCENES.length - 1;

  return (
    <Dialog label="레노바의 이야기" onClose={onClose} className="prologue">
      <div className={`prologue-scene ${scene.charge ? 'charge' : ''}`}>
        <div className="prologue-art" aria-hidden="true">
          {scene.art.map((a, i) => (
            <span key={i} className={`prologue-sprite ${a.tone ?? ''}`}>
              <Px s={a.s} size={scene.art.length > 1 ? 64 : 96} />
            </span>
          ))}
        </div>
        <div className="prologue-text">
          {scene.lines.map((line, i) => <p key={i}>{line}</p>)}
        </div>
        {scene.charge && (
          <blockquote className="prologue-charge">
            <p>{scene.charge}</p>
            <footer>경계의 기록자</footer>
          </blockquote>
        )}
        <div className="prologue-actions">
          {index > 0
            ? <button className="ghost" onClick={() => setIndex(index - 1)}>이전</button>
            : <button className="ghost" onClick={onClose}>건너뛰기</button>}
          <span className="prologue-step dim small">{index + 1} / {SCENES.length}</span>
          <button className="primary" data-autofocus onClick={() => (last ? onClose() : setIndex(index + 1))}>
            {last ? '임무를 받는다' : '다음'}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
