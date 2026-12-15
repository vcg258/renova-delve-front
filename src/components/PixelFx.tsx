import { useEffect, useRef } from 'react';
import { EFFECTS, clearFrame, composite, createFrame, createFx } from '../vendor/pixelfx/effects';

export type PixelFxName = keyof typeof EFFECTS;

/** 효과 1픽셀을 화면 몇 픽셀로 그릴지 */
const SCALE = 2;
/** 반복 효과(상태이상)를 몇 초 보여 주고 사라지게 할지 */
const LOOP_SECONDS = 1.1;
/** 탭이 가려졌다 돌아올 때 한꺼번에 흐르지 않게 한 프레임의 상한 */
const MAX_DT = 1 / 20;

interface Props {
  name: PixelFxName;
  /** 끝나면 부른다 (부모가 이 컴포넌트를 치운다) */
  onDone?: () => void;
}

/**
 * pixelfx 효과 하나를 캔버스에 한 번 재생한다. 부모의 아래 가운데(발밑)를 효과의 기준점(공격 효과는 맞는 자리)에 맞춘다.
 * 움직임 줄이기를 켠 사용자에게는 그리지 않는다.
 */
export default function PixelFx({ name, onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mod = EFFECTS[name];
  const [w, h] = mod.meta.size;
  const [ox, oy] = mod.meta.origin;
  // 공격 효과는 기준점이 때리는 쪽이다. 맞는 자리(act.target.x)를 몬스터 위에 놓는다
  const hitX = ox + (mod.act?.target?.x ?? 0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      onDone?.();
      return;
    }
    const frame = createFrame(w, h);
    const image = new ImageData(w, h);
    const fx = createFx(mod, { x: ox, y: oy });
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(MAX_DT, (now - last) / 1000);
      last = now;
      fx.update(dt);
      // 반복 효과는 정해 둔 시간만 보여 주고 서서히 멈춘다
      if (mod.meta.loop && now - start > LOOP_SECONDS * 1000) fx.stop();
      clearFrame(frame);
      fx.draw(frame);
      composite(frame, image.data);
      ctx.putImageData(image, 0, 0);
      if (fx.done()) {
        // 끝난 뒤 마지막 장면이 남지 않게 지운다 (부모가 이 컴포넌트를 바로 치우지 않을 수 있다)
        ctx.clearRect(0, 0, w, h);
        onDone?.();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    const start = performance.now();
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
        marginLeft: -hitX * SCALE,
        marginBottom: -(h - oy) * SCALE,
      }}
    />
  );
}
