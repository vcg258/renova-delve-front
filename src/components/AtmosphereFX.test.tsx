import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import AtmosphereFX, { MENU_SKY } from './AtmosphereFX';
import { menuScene, resetScene, setScene } from '../utils/scene';

afterEach(() => resetScene());

const render = () => renderToStaticMarkup(<AtmosphereFX />);

describe('메인 화면 배경 (마지막 원정의 세력)', () => {
  it('끝난 원정이 없거나 기울지 않았으면 기본 제단화 장면', () => {
    setScene(menuScene(null));
    const html = render();
    expect(html).toContain('atmosphere menu-none');
    expect(html).not.toContain(MENU_SKY.HEAVEN[3]);
  });

  it('천상이면 금빛 하늘', () => {
    setScene(menuScene('HEAVEN'));
    const html = render();
    expect(html).toContain('atmosphere menu-heaven');
    expect(html).toContain(MENU_SKY.HEAVEN[3]);
  });

  it('마계면 검붉은 하늘과 크게 열린 문', () => {
    setScene(menuScene('ABYSS'));
    const html = render();
    expect(html).toContain('atmosphere menu-abyss');
    expect(html).toContain(MENU_SKY.ABYSS[3]);
  });

  it('인간이면 회청색 하늘 아래 횃불 켠 성벽과 깃발', () => {
    setScene(menuScene('HUMAN'));
    const html = render();
    expect(html).toContain('atmosphere menu-human');
    expect(html).toContain(MENU_SKY.HUMAN[3]);
    expect(html).toContain('world-banners');
    expect(html).toContain('world-torches');
  });

  it('원정 중(스테이지 1 이상)에는 메인 화면 장면을 쓰지 않는다', () => {
    setScene({ stage: 2, faction: 'HEAVEN', boss: false, rest: false });
    const html = render();
    expect(html).not.toContain('menu-heaven');
    expect(html).not.toContain(MENU_SKY.HEAVEN[3]);
  });
});
