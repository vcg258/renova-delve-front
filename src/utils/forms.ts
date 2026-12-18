import type { FormCode, FormInfo, SkillDTO } from '../api/types';
import type { PixelFxSpec } from '../components/PixelFx';

/*
 * 세력 변신의 화면 쪽 규칙. 변신 여부와 규칙 문구, 피의 대가는 서버가 정하고,
 * 여기서는 연출(효과, 기록자의 한 줄)과 버튼 표시, 전투 기록 읽기만 맡는다.
 */

/** 마계화: 검붉은 불 */
const ABYSS_FLAME = ['#07040a', '#2a0a10', '#5c1018', '#8c1a22', '#c0302a', '#e0583c', '#ffb070', '#ffe8d0'];
/** 각성: 강철빛 번개 */
const STEEL_VOLT = ['#0e1218', '#24303e', '#41536a', '#6b829c', '#9fb4c8', '#d4e0ec', '#ffffff'];
const STEEL_SPARK = ['#ffffff', '#d4e0ec', '#9fb4c8', '#6b829c'];

interface FormLook {
  /** 세력 색 클래스 (기존 세력 칩과 같은 이름) */
  className: string;
  /** 변신하는 순간의 효과 */
  fx: PixelFxSpec;
  /** 변신하는 순간 기록자가 하는 말 */
  line: string;
}

export const FORM_LOOK: Record<FormCode, FormLook> = {
  SERAPH: {
    className: 'faction-heaven',
    fx: { name: 'holyPillar', maxSeconds: 2.6 },
    line: '하늘의 빛이 네 어깨에 내려앉았다. 이제 네 방패는 맞은 만큼 돌려준다.',
  },
  FIEND: {
    className: 'faction-abyss',
    fx: { name: 'shadowFlames', maxSeconds: 2.4, options: { palette: ABYSS_FLAME } },
    line: '문 너머의 불이 네 피에 섞였다. 기다림 대신 피를 내면 된다.',
  },
  AWAKENED: {
    className: 'faction-human',
    fx: { name: 'chargeUp', maxSeconds: 2.4, options: { palette: STEEL_VOLT, sparks: STEEL_SPARK } },
    line: '누구의 가호도 빌리지 않은 손이 깨어났다. 하나를 쓰러뜨리면 멈추지 마라.',
  },
};

/** 천상화 반사 때 적 카드에 띄우는 효과 */
export const REFLECT_FX: PixelFxSpec = { name: 'divineShield', maxSeconds: 1.1 };

interface WithForm {
  alignment?: { form?: FormInfo | null } | null;
}

/**
 * 방금 변신했는지. 직전 상태에 없던 모습이 생겼을 때만 그 모습을 돌려준다.
 * 처음 불러온 상태(새로고침, 재접속)에서는 연출하지 않는다.
 */
export function newForm(prev: WithForm | null, next: WithForm): FormInfo | null {
  if (!prev) return null;
  const before = prev.alignment?.form ?? null;
  const after = next.alignment?.form ?? null;
  if (!after || before?.code === after.code) return null;
  return after;
}

/**
 * 스킬 버튼 하나의 상태. 마계화(bloodPrice가 있음)면 쿨타임 스킬도 HP를 치르고 쓸 수 있다.
 * 서버가 최종 판정하고, 화면은 눌러 보고 거절당하기 전에 막거나 대가를 미리 적는다.
 */
export function slotUse(slot: { coolTime: number }, target: SkillDTO['target'], bloodPrice: number | null | undefined,
  currentHp: number): { usable: boolean; meta: string; blood: boolean } {
  if (slot.coolTime <= 0) return { usable: true, meta: target === 'EnemyAll' ? '전체' : '단일', blood: false };
  if (bloodPrice != null && currentHp > bloodPrice) {
    return { usable: true, meta: `HP ${bloodPrice} 치르고`, blood: true };
  }
  return { usable: false, meta: `쿨 ${slot.coolTime}턴`, blood: false };
}

const REFLECT_LINE = /^천상의 방패가 (.+)의 공격을 되돌린다/;

/** 천상의 방패가 피해를 되돌린 적의 키 (전투 기록에서 읽는다) */
export function reflectedKeys(log: string[], monsters: { key: number; name: string }[]): number[] {
  const names = new Set(log.map((line) => REFLECT_LINE.exec(line)?.[1]).filter((n): n is string => !!n));
  return monsters.filter((m) => names.has(m.name)).map((m) => m.key);
}

/** 이번 턴에 각성의 "한 번 더"가 발동했는지 */
export function awakenedIn(log: string[]): boolean {
  return log.some((line) => line.startsWith('각성!'));
}

/** 변신 규칙이 발동한 전투 기록 줄에 세력 색을 입힌다 */
export function formLogClass(line: string): string {
  if (REFLECT_LINE.test(line)) return `form-log ${FORM_LOOK.SERAPH.className}`;
  if (line.startsWith('피의 대가!')) return `form-log ${FORM_LOOK.FIEND.className}`;
  if (awakenedIn([line])) return `form-log ${FORM_LOOK.AWAKENED.className}`;
  return '';
}
