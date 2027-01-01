import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { EquipmentTrait } from '../api/types';
import GearLosses from './GearLosses';

const trait = { title: '급소', description: '치명타 확률 +15%', unique: false } as EquipmentTrait;

describe('장비를 바꾸면 잃는 것', () => {
  it('세트 효과와 특성을 한 덩어리에 함께 적는다', () => {
    const html = renderToStaticMarkup(<GearLosses traits={[trait]} sets={['순례자 2세트 — 전투에서 이기면 회복']} />);
    expect(html.match(/바꾸면 사라짐/g)).toHaveLength(1);
    expect(html).toContain('<b>순례자 2세트</b> 전투에서 이기면 회복');
    expect(html).toContain('<b>급소</b>');
  });

  it('세트 효과만 잃어도 적고, 잃는 것이 없으면 그리지 않는다', () => {
    expect(renderToStaticMarkup(<GearLosses traits={[]} sets={['순례자 2세트 — 회복']} />)).toContain('순례자 2세트');
    expect(renderToStaticMarkup(<GearLosses traits={[]} sets={undefined} />)).toBe('');
  });
});
