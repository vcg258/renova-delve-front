import { useState, type ReactNode } from 'react';
import type { BattleMonster, StatusDTO } from '../api/types';
import Dialog from './Dialog';
import MonsterCard from './MonsterCard';
import Px from './Px';
import StatusBar from './StatusBar';

/*
 * 기본 안내: 원정의 흐름, 전투, 자원, 조우와 세력.
 * 그림은 실제 화면 부품(상태 바, 몬스터 카드)에 예시 값을 넣어 그린다. 화면이 바뀌면 안내 그림도 같이 바뀐다.
 * 수치(배율 등)는 서버 규칙이라 여기 적지 않고, 무엇을 보면 되는지만 알려 준다.
 */

const SAMPLE_STATUS: StatusDTO = {
  stateDTO: {
    gameStateId: 0, difficulty: 'NORMAL', isActive: true, currentStage: 1, currentNodeId: 4,
    score: 180, gold: 95, startingPoints: 0, hasPhoenix: false,
  },
  characterDTO: { characterId: 0, level: 3, currentExp: 120, expToNext: 300, currentHp: 64, maxHp: 90, attack: 14, defense: 6 },
  consumableInventoryDTO: [],
  equipmentDTO: null,
  relicInventoryDTO: [],
  skillSlotDTO: [],
  maxSkillSlots: 8,
  minSlotsToDropBasic: 3,
};

const sampleMonster = (key: number, name: string, intent: BattleMonster['intent'], intentAtk: number, hp: number): BattleMonster => ({
  key, monsterId: 0, name, monsterType: 0, maxHp: 60, currentHp: hp, atk: 10, def: 2,
  buffs: {}, description: '', intent, intentAtk, enraged: false,
});

const SAMPLE_MONSTERS = [
  sampleMonster(0, '굶주린 들개', 'ATTACK', 10, 42),
  sampleMonster(1, '타락한 순례자', 'HEAVY', 16, 60),
  sampleMonster(2, '문지기 석상', 'GUARD', 0, 55),
];

interface Page {
  title: string;
  shot: ReactNode;
  points: ReactNode[];
}

const PAGES: Page[] = [
  {
    title: '원정은 노드를 하나씩 지나간다',
    shot: (
      <div className="tutorial-track">
        <span className="stage-info">스테이지 1</span>
        <span className="node-track">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} className={`pip ${i < 3 ? 'done' : i === 3 ? 'now' : ''} ${i === 9 ? 'boss' : ''}`} />
          ))}
        </span>
        <span className="dim small">노드 4 / 10, 마지막 칸이 보스</span>
      </div>
    ),
    points: [
      '한 스테이지는 노드 10개이고, 10번째 노드에는 보스가 기다린다. 보스를 쓰러뜨리면 다음 스테이지로 내려간다.',
      '노드마다 전투, 조우, 상점 중 하나가 나온다. 나아가기 전에 갈림길(정면, 위험한 길, 은밀한 길)을 고른다.',
      '보스를 쓰러뜨린 뒤에는 모닥불에서 쉬거나 단련할 수 있다. HP가 0이 되면 원정이 끝난다.',
    ],
  },
  {
    title: '전투: 적의 예고를 보고 움직인다',
    shot: (
      <div className="tutorial-monsters">
        {SAMPLE_MONSTERS.map((m) => (
          <MonsterCard key={m.key} monster={m} selected={m.key === 1} onSelect={() => {}} fxKind={null} damage={null} />
        ))}
      </div>
    ),
    points: [
      <>적 카드 아래에 이번 턴의 행동이 미리 뜬다. <b>공격</b>, 더 아픈 <b>강공</b>, 피해를 덜 받는 <b>방어</b> 중 하나다.</>,
      '카드를 눌러 대상을 고르고, 아래의 스킬을 눌러 공격한다. 쓴 스킬은 쿨타임 동안 다시 쓸 수 없다.',
      <>강공이 예고되면 스킬 대신 <b>방어 태세</b>로 받는 피해를 크게 줄일 수 있다. 쓸 스킬이 없으면 숨 고르기, 버거우면 도망칠 수도 있다(보스전 제외).</>,
      '적에게 마우스를 올리면 출혈, 독 같은 상태이상의 설명이 나온다.',
    ],
  },
  {
    title: '자원: HP, 골드, RP',
    shot: <div className="tutorial-status"><StatusBar status={SAMPLE_STATUS} /></div>,
    points: [
      <><b>HP</b> 막대가 0이 되면 원정이 끝난다. 아래의 가는 막대는 경험치이고, 가득 차면 레벨이 올라 능력치가 오른다.</>,
      <><Px s="coin" /> <b>골드</b>는 상점에서 장비, 스킬, 물약을 사는 데 쓴다. 원정이 끝나면 사라진다.</>,
      <><Px s="star" /> <b>RP</b>(Ranking Point)는 적을 쓰러뜨리고 노드를 지날 때 쌓이고, 원정이 끝나면 랭킹 점수가 된다.</>,
      '물약 같은 소모품은 탐험 화면과 전투 화면 아래의 버튼으로 쓴다. 이 바는 화면을 내려도 위에 붙어 따라온다.',
    ],
  },
  {
    title: '조우: 천상, 마계, 인간의 방식',
    shot: (
      <div className="choice-list tutorial-choices">
        <div className="choice-btn heaven"><span className="choice-num"><Px s="wings" size={32} /></span>
          <span className="choice-body"><span className="choice-faction">천상</span>기도로 길을 묻는다</span></div>
        <div className="choice-btn abyss"><span className="choice-num"><Px s="flame" size={32} /></span>
          <span className="choice-body"><span className="choice-faction">마계</span>문 너머의 목소리와 거래한다</span></div>
        <div className="choice-btn human"><span className="choice-num"><Px s="sword" size={32} /></span>
          <span className="choice-body"><span className="choice-faction">인간</span>스스로 길을 뚫는다</span></div>
      </div>
    ),
    points: [
      '조우에서는 세 세력의 방식 중 하나를 고른다. 천상은 안전하고, 마계는 위험한 만큼 크게 얻고, 인간은 그 사이다.',
      '고른 세력의 성향이 쌓이고, 한 세력이 앞서면 가호가 붙는다. 선택은 다음 이야기와 결말에도 남는다.',
      '모든 원정자의 선택이 모여 왕국의 정세(왕국의 저울)를 바꾼다.',
    ],
  },
  {
    title: '막히면 기록자에게 묻는다',
    shot: (
      <div className="tutorial-guide">
        <span className="guide-toggle" aria-hidden="true"><Px s="candle" size={32} /><span className="guide-toggle-label">안내자</span></span>
        <span className="guide-msg ai">지금 어떤 스킬을 써야 하냐고? 네 앞의 적부터 들여다보자.</span>
      </div>
    ),
    points: [
      '오른쪽 아래의 안내자(경계의 기록자)는 내 상태와 눈앞의 적을 읽고 답한다. 화면을 옮겨도 대화가 이어진다.',
      '원정 준비에서 고를 수 있는 장비는 도감에 올린 만큼 늘어나고, 시작 포인트도 함께 늘어난다.',
      '이 안내는 원정 화면 아래의 "게임 안내"에서 언제든 다시 볼 수 있다.',
    ],
  },
];

/** 안내 페이지 수 (테스트용) */
export const TUTORIAL_PAGE_COUNT = PAGES.length;

/**
 * 기본 안내 창. 끝까지 보거나 건너뛰면 onClose가 불린다 (호출한 쪽이 서버에 '봤음'을 남긴다).
 */
export default function TutorialDialog({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const page = PAGES[index];
  const last = index === PAGES.length - 1;

  return (
    <Dialog label="게임 안내" onClose={onClose} className="tutorial">
      <div className="swap-panel tutorial-panel">
        <p className="tutorial-step dim small">{index + 1} / {PAGES.length}</p>
        <h3>{page.title}</h3>
        <div className="tutorial-shot" aria-hidden="true">{page.shot}</div>
        <ul className="tutorial-points">
          {page.points.map((point, i) => <li key={i}>{point}</li>)}
        </ul>
        <div className="shop-actions">
          {index > 0
            ? <button className="ghost" onClick={() => setIndex(index - 1)}>이전</button>
            : <button className="ghost" onClick={onClose}>건너뛰기</button>}
          <button className="primary" data-autofocus onClick={() => (last ? onClose() : setIndex(index + 1))}>
            {last ? '원정을 시작한다' : '다음'}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
