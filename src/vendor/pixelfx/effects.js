// 게임에서 쓰는 pixelfx 효과 목록과 재생에 필요한 함수만 한곳에서 내보낸다.
export { createFrame, clearFrame, createFx, composite } from "./core/index.js";

import * as doubleSlash from "./fx/melee/double-slash.js";
import * as critHit from "./fx/impacts/crit-hit.js";
import * as smallExplosion from "./fx/explosions/small-explosion.js";
import * as poisonCloud from "./fx/nature/poison-cloud.js";
import * as stunned from "./fx/status/stunned.js";
import * as poof from "./fx/spawn/poof.js";

export const EFFECTS = { doubleSlash, critHit, smallExplosion, poisonCloud, stunned, poof };
