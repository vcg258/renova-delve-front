import { useRef, useState, type PointerEvent, type ReactNode } from 'react';

type Align = 'center' | 'left' | 'right';
type Side = 'bottom' | 'top';

interface Props {
  /** 마우스를 올리면 펼쳐지는 내용 */
  tip: ReactNode;
  children: ReactNode;
  className?: string;
  /** 말풍선이 붙는 쪽. 화면 밖으로 넘치면 펼칠 때 넘친 만큼 안쪽으로 민다 */
  align?: Align;
  /** 말풍선이 뜨는 방향 (기본값). 아래가 모자라면 자동으로 위로 띄운다 */
  side?: Side;
  /** 안에 이미 버튼 같은 포커스 가능한 요소가 있으면 false (탭 정지점이 두 번 생기지 않게) */
  focusable?: boolean;
}

/** 화면 가장자리에서 띄울 최소 여백 */
const EDGE = 8;

/**
 * 펼쳐진 말풍선이 화면 밖으로 넘치는지 보고, 안으로 들일 배치를 돌려준다.
 * 가로는 넘친 만큼 밀어 넣는다(shift, px). 정렬만 바꾸면 화면 가운데의 칩에서는 어느 쪽으로 붙여도 넘친다.
 * (순수 함수: 화면 크기와 지금 말풍선 위치만 받는다. rect는 지금 shift가 적용된 위치다)
 */
export function fitPlacement(rect: { left: number; right: number; top: number; bottom: number },
                             viewport: { width: number; height: number },
                             current: { side: Side; shift: number }): { side: Side; shift: number } {
  let { side, shift } = current;
  if (rect.left < EDGE) shift += EDGE - rect.left;
  else if (rect.right > viewport.width - EDGE) shift -= rect.right - (viewport.width - EDGE);
  if (side === 'bottom' && rect.bottom > viewport.height - EDGE && rect.top > rect.bottom - rect.top + EDGE * 4) side = 'top';
  return { side, shift: Math.round(shift) };
}

/**
 * 마우스를 올리면(또는 키보드 포커스·터치로 선택하면) 말풍선이 펼쳐지는 감싸개.
 * 브라우저 기본 툴팁(title)은 뜨기까지 느리고 줄바꿈·서식이 안 되어 쓰지 않는다.
 * 표시 여부는 CSS(:hover / :focus-within)로 정하고, 펼칠 때 한 번 재서 화면 밖으로 넘치면 안쪽으로 옮긴다.
 * 마우스로 누른 것은 포커스를 잡지 않는다(떼면 닫히게). 터치와 키보드는 포커스로 연다.
 */
export default function HoverTip({ tip, children, className = '', align = 'center', side = 'bottom', focusable = true }: Props) {
  const panel = useRef<HTMLSpanElement>(null);
  const [placeSide, setPlaceSide] = useState<Side>(side);

  /**
   * 펼쳐진 말풍선을 재서 화면 안으로 들인다.
   * 밀어 넣는 거리(--tip-shift)는 요소에 바로 적고 그 자리에서 다시 잰다. 상태로 두면 화면에 반영되기 전에 다음 측정이 끼어든다.
   * 옮긴 뒤 다시 재어, 더 움직이지 않을 때까지 몇 번 반복한다.
   * 아직 그려지지 않아 크기가 0이면 다음 프레임에 다시 잰다.
   */
  const fit = (tries = 0) => {
    const el = panel.current;
    if (!el || typeof window === 'undefined') return;
    if (el.getBoundingClientRect().width === 0) {
      if (tries < 5) requestAnimationFrame(() => fit(tries + 1));
      return;
    }
    // 휴대폰에서는 말풍선이 삐져나오면 innerWidth가 그만큼 넓어진다. 레이아웃 기준 폭(clientWidth)으로 잰다
    const viewport = { width: document.documentElement.clientWidth, height: window.innerHeight };
    let current = { side: placeSide, shift: 0 };
    el.style.setProperty('--tip-shift', '0px');
    for (let i = 0; i < 4; i++) {
      const next = fitPlacement(el.getBoundingClientRect(), viewport, current);
      if (next.shift === current.shift) {
        current = next;
        break;
      }
      current = next;
      el.style.setProperty('--tip-shift', `${current.shift}px`);
    }
    if (current.side !== placeSide) setPlaceSide(current.side);
  };

  const reset = () => {
    panel.current?.style.setProperty('--tip-shift', '0px');
    setPlaceSide(side);
  };

  const keepMouseFromFocusing = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') e.preventDefault();
  };

  return (
    <span className={`hovertip ${className}`} tabIndex={focusable ? 0 : undefined}
      onMouseEnter={() => fit()} onFocus={() => fit()} onMouseLeave={reset} onBlur={reset} onPointerDown={keepMouseFromFocusing}>
      {children}
      <span ref={panel} className={`hovertip-panel align-${align} side-${placeSide}`} role="tooltip">{tip}</span>
    </span>
  );
}
