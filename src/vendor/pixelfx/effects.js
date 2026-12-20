// 게임에서 쓰는 pixelfx 효과 목록과 재생에 필요한 함수만 한곳에서 내보낸다.
export { createFrame, clearFrame, createFx, composite } from "./core/index.js";

import * as swordSlash from "./fx/melee/sword-slash.js";
import * as doubleSlash from "./fx/melee/double-slash.js";
import * as daggerFlurry from "./fx/melee/dagger-flurry.js";
import * as spinSlash from "./fx/melee/spin-slash.js";
import * as heavyCleave from "./fx/melee/heavy-cleave.js";
import * as thrust from "./fx/melee/thrust.js";
import * as critHit from "./fx/impacts/crit-hit.js";
import * as hitSpark from "./fx/impacts/hit-spark.js";
import * as bluntHit from "./fx/impacts/blunt-hit.js";
import * as smallExplosion from "./fx/explosions/small-explosion.js";
import * as flamePillar from "./fx/fire/flame-pillar.js";
import * as poisonCloud from "./fx/nature/poison-cloud.js";
import * as smite from "./fx/holy/smite.js";
import * as stunned from "./fx/status/stunned.js";
import * as poof from "./fx/spawn/poof.js";
// 세력 변신
import * as holyPillar from "./fx/holy/holy-pillar.js";
import * as divineShield from "./fx/holy/divine-shield.js";
import * as shadowFlames from "./fx/shadow/shadow-flames.js";
import * as chargeUp from "./fx/lightning/charge-up.js";

export const EFFECTS = {
  swordSlash, doubleSlash, daggerFlurry, spinSlash, heavyCleave, thrust,
  critHit, hitSpark, bluntHit, smallExplosion, flamePillar, poisonCloud, smite, stunned, poof,
  holyPillar, divineShield, shadowFlames, chargeUp,
};
