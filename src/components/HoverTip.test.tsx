import { describe, expect, it } from 'vitest';
import { fitPlacement } from './HoverTip';

const viewport = { width: 400, height: 600 };
const start = { side: 'bottom' as const, shift: 0 };

describe('말풍선 위치 자동 조정', () => {
  it('오른쪽으로 넘치면 넘친 만큼 왼쪽으로 민다 (여백 8px)', () => {
    expect(fitPlacement({ left: 300, right: 460, top: 100, bottom: 160 }, viewport, start))
      .toEqual({ side: 'bottom', shift: -68 });
  });

  it('왼쪽으로 넘치면 넘친 만큼 오른쪽으로 민다', () => {
    expect(fitPlacement({ left: -247, right: 75, top: 100, bottom: 160 }, viewport, start))
      .toEqual({ side: 'bottom', shift: 255 });
  });

  it('이미 민 상태에서 다시 재면 그 거리에 더한다', () => {
    expect(fitPlacement({ left: 2, right: 300, top: 100, bottom: 160 }, viewport, { side: 'bottom', shift: 40 }))
      .toEqual({ side: 'bottom', shift: 46 });
  });

  it('아래가 모자라고 위에 자리가 있으면 위로 띄운다', () => {
    expect(fitPlacement({ left: 100, right: 200, top: 520, bottom: 640 }, viewport, start))
      .toEqual({ side: 'top', shift: 0 });
  });

  it('넘치지 않으면 그대로 둔다', () => {
    expect(fitPlacement({ left: 100, right: 200, top: 100, bottom: 160 }, viewport, start))
      .toEqual(start);
  });
});
