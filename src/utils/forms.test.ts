import { describe, expect, it } from 'vitest';
import { AWAKENED_FX, BLOOD_PRICE_FX, FORM_LOOK, FORM_PALETTE, awakenedFxTargets, awakenedIn, newForm, reflectedKeys, slotUse } from './forms';
import { EFFECTS } from '../vendor/pixelfx/effects';
import type { FormInfo } from '../api/types';

const fiend: FormInfo = { code: 'FIEND', label: '마계화', rule: '규칙' };
const seraph: FormInfo = { code: 'SERAPH', label: '천상화', rule: '규칙' };
const st = (form: FormInfo | null) => ({ alignment: { form } });

describe('변신 판정', () => {
  it('직전 상태에 없던 모습이 생기면 그 모습을 돌려준다', () => {
    expect(newForm(st(null), st(fiend))).toEqual(fiend);
    expect(newForm(st(seraph), st(fiend))).toEqual(fiend);
  });

  it('처음 불러온 상태(새로고침)나 그대로인 모습, 풀린 모습에는 연출하지 않는다', () => {
    expect(newForm(null, st(fiend))).toBeNull();
    expect(newForm(st(fiend), st(fiend))).toBeNull();
    expect(newForm(st(fiend), st(null))).toBeNull();
  });

  it('세 모습 모두 연출 효과와 기록자의 한 줄이 있다', () => {
    for (const code of ['SERAPH', 'FIEND', 'AWAKENED'] as const) {
      expect(FORM_LOOK[code].fx.name).toBeTruthy();
      expect(FORM_LOOK[code].line.length).toBeGreaterThan(0);
    }
  });
});

describe('스킬 버튼', () => {
  it('쿨타임이 없으면 쓸 수 있고 대상 범위를 보여 준다', () => {
    expect(slotUse({ coolTime: 0 }, 'EnemyAll', null, 50)).toEqual({ usable: true, meta: '전체', blood: false });
  });

  it('쿨타임이면 막히고 남은 턴을 보여 준다', () => {
    expect(slotUse({ coolTime: 2 }, 'EnemySingle', null, 50)).toEqual({ usable: false, meta: '쿨 2턴', blood: false });
  });

  it('마계화면 쿨타임 스킬도 HP를 치르고 쓸 수 있다', () => {
    expect(slotUse({ coolTime: 2 }, 'EnemySingle', 13, 50)).toEqual({ usable: true, meta: '-13', blood: true });
  });

  it('마계화라도 HP가 대가보다 적거나 같으면 막힌다', () => {
    expect(slotUse({ coolTime: 2 }, 'EnemySingle', 13, 13)).toEqual({ usable: false, meta: '쿨 2턴', blood: false });
  });
});

describe('전투 기록 읽기', () => {
  const monsters = [{ key: 1, name: '광증의 기사' }, { key: 2, name: '역병 쥐' }];

  it('천상의 방패가 되돌린 적을 찾는다', () => {
    const log = ['방어 태세!', '천상의 방패가 역병 쥐의 공격을 되돌린다! 9의 피해'];
    expect(reflectedKeys(log, monsters)).toEqual([2]);
  });

  it('각성이 발동했는지 안다', () => {
    expect(awakenedIn(['각성! 적을 쓰러뜨린 기세로 한 번 더 움직인다'])).toBe(true);
    expect(awakenedIn(['[강타] 사용!'])).toBe(false);
  });
});

describe('전투 기록 줄 색', () => {
  it('변신 규칙이 발동한 줄은 그 세력의 색 클래스를 받는다', async () => {
    const { formLogClass } = await import('./forms');
    expect(formLogClass('천상의 방패가 역병 쥐의 공격을 되돌린다! 9의 피해')).toBe('form-log faction-heaven');
    expect(formLogClass('피의 대가! HP 13만큼 피를 흘려 쿨타임을 무시한다')).toBe('form-log faction-abyss');
    expect(formLogClass('각성! 적을 쓰러뜨린 기세로 한 번 더 움직인다')).toBe('form-log faction-human');
    expect(formLogClass('[강타] 사용!')).toBe('');
  });
});

describe('변신 규칙이 발동할 때의 효과', () => {
  const m = (key: number, currentHp: number) => ({ key, currentHp });

  it('각성이 발동한 턴에는 살아 있는 적 위에 번개를 띄운다', () => {
    expect(awakenedFxTargets(['각성! 기세를 몰아 한 번 더 움직인다.'], [m(1, 0), m(2, 10), m(3, 4)])).toEqual([2, 3]);
  });

  it('각성이 발동하지 않았거나 남은 적이 없으면 띄우지 않는다', () => {
    expect(awakenedFxTargets(['고블린을 베었다.'], [m(1, 10)])).toEqual([]);
    expect(awakenedFxTargets(['각성! 기세를 몰아 한 번 더 움직인다.'], [m(1, 0)])).toEqual([]);
  });

  it('효과는 등록된 pixelfx 효과이고 세력 색을 쓴다', () => {
    expect(EFFECTS[BLOOD_PRICE_FX.name]).toBeDefined();
    expect(EFFECTS[AWAKENED_FX.name]).toBeDefined();
    expect(BLOOD_PRICE_FX.options?.palette).toBe(FORM_PALETTE.FIEND.palette);
    expect(AWAKENED_FX.options?.palette).toBe(FORM_PALETTE.AWAKENED.palette);
  });
});
