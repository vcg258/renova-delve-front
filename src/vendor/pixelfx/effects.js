// 게임에서 쓰는 pixelfx 효과 목록과 재생에 필요한 함수만 한곳에서 내보낸다.
export { createFrame, clearFrame, createFx, composite } from "./core/index.js";

import * as doubleSlash from "./fx/melee/double-slash.js";
import * as critHit from "./fx/impacts/crit-hit.js";
import * as burning from "./fx/status/burning.js";
import * as poisoned from "./fx/status/poisoned.js";
import * as stunned from "./fx/status/stunned.js";
import * as poof from "./fx/spawn/poof.js";

export const EFFECTS = { doubleSlash, critHit, burning, poisoned, stunned, poof };
