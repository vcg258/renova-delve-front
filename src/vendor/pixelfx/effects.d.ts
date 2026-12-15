// effects.js의 타입. pixelfx는 JS라 쓰는 부분만 적는다.

export interface FxMeta {
  name: string;
  size: [number, number];
  origin: [number, number];
  duration: number;
  loop: boolean;
}

export interface FxModule {
  meta: FxMeta;
  /** 공격 효과에서 맞는 쪽의 위치 (효과의 기준점에서 x만큼 떨어져 있다) */
  act?: { target?: { x: number } };
}

export interface Frame {
  w: number;
  h: number;
}

export interface FxInstance {
  meta: FxMeta;
  update(dt: number): void;
  draw(frame: Frame, layer?: 'back' | 'front'): void;
  stop(): void;
  done(): boolean;
}

export function createFrame(w: number, h: number, ox?: number, oy?: number): Frame;
export function clearFrame(frame: Frame): Frame;
export function createFx(mod: FxModule, options?: Record<string, unknown>): FxInstance;
export function composite(frame: Frame, out: Uint8ClampedArray, bg?: number | null, lightK?: number): Uint8ClampedArray;

export const EFFECTS: Record<'doubleSlash' | 'critHit' | 'burning' | 'poisoned' | 'stunned' | 'poof', FxModule>;
