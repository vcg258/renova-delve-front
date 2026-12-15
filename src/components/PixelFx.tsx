import { useEffect, useRef } from 'react';
import { EFFECTS, clearFrame, composite, createFrame, createFx } from '../vendor/pixelfx/effects';

export type PixelFxName = keyof typeof EFFECTS;

/**
 * 효과 1픽셀을 화면 몇 픽셀로 그릴지.
 * pixelfx는 키 24~30픽셀 인물을 기준으로 그려져, 2배일 때 우리 몬스터(16픽셀 x 4배)와 크기가 맞는다.
 */
const SCALE = 2;
/** 탭이 가려졌다 돌아올 때 한꺼번에 흐르지 않게 한 프레임의 상한 */
const MAX_DT = 1 / 20;

/** 게임에서 효과 하나를 어떻게 재생할지 */
export interface PixelFxSpec {
  name: PixelFxName;
  /** 효과 옵션 (palette, size, seed ...) */
  options?: Record<string, unknown>;
  /** 이 시간이 지나면 서서히 멈춘다 (길게 이어지는 효과를 전투 박자에 맞게 끊는다) */
  maxSeconds?: number;
  /** 기준점에서 화면 픽셀로 옮길 거리 (x는 오른쪽, y는 위쪽이 +). 공격 효과는 기준점이 때리는 쪽이라 맞는 자리로 옮긴다 */
  offsetX?: number;
  offsetY?: number;
}

/**
 * pixelfx 효과 하나를 캔버스에 한 번 재생한다. 부모의 아래 가운데(발밑)에 효과의 기준점을 놓는다.
 * 움직임 줄이기를 켠 사용자에게는 그리지 않는다.
 */
export default function PixelFx({ name, options, maxSeconds, offsetX = 0, offsetY = 0 }: PixelFxSpec) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mod = EFFECTS[name];
  const [w, h] = mod.meta.size;
  const [ox, oy] = mod.meta.origin;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const frame = createFrame(w, h);
    const image = new ImageData(w, h);
    const fx = createFx(mod, { ...options, x: ox, y: oy });
    const limit = (maxSeconds ?? Infinity) * 1000;
    const start = performance.now();
    let last = start;
    let raf = 0;

    const tick = (now: number) => {
      fx.update(Math.min(MAX_DT, (now - last) / 1000));
      last = now;
      if (now - start > limit) fx.stop();
      clearFrame(frame);
      fx.draw(frame);
      composite(frame, image.data);
      ctx.putImageData(image, 0, 0);
      if (fx.done()) {
        // 끝난 뒤 마지막 장면이 남지 않게 지운다 (부모가 이 컴포넌트를 바로 치우지 않을 수 있다)
        ctx.clearRect(0, 0, w, h);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // 효과 하나를 한 번 재생하는 컴포넌트라 처음 그릴 때만 시작한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pixel-fx"
      width={w}
      height={h}
      aria-hidden="true"
      style={{
        width: w * SCALE,
        height: h * SCALE,
        marginLeft: -ox * SCALE + offsetX,
        marginBottom: -(h - oy) * SCALE + offsetY,
      }}
    />
  );
}
