# pixelfx (가져온 코드)

전투 이펙트에 쓰는 도트 이펙트 라이브러리 [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx)의 일부를 그대로 복사했다.

- 기준 커밋: `5294518ce7c72e48b6100a744596e0acf57f2826`
- 라이선스: MIT (`LICENSE`). 일부 코드의 원저작 표시는 `NOTICE.md`
- 복사한 것: `src/core/*` 전부, `src/fx`의 효과 6개와 그 효과들이 쓰는 `_lib.js`
  - `melee/sword-slash`, `melee/double-slash`, `melee/dagger-flurry`, `melee/spin-slash`, `melee/heavy-cleave`, `melee/thrust`
  - `impacts/crit-hit`, `impacts/hit-spark`, `impacts/blunt-hit`, `explosions/small-explosion`, `fire/flame-pillar`
  - `nature/poison-cloud`, `holy/smite`, `status/stunned`, `spawn/poof`
  - 세력 변신: `holy/holy-pillar`, `holy/divine-shield`, `shadow/shadow-flames`, `lightning/charge-up`
- 복사하지 않은 것: 갤러리와 그 글꼴(MIT가 아니다), 도구(`tools/`), 나머지 효과

이 폴더의 `.js` 파일은 고치지 않는다. 화면에서 쓰는 쪽은 `effects.js`(효과 목록)와 `components/PixelFx.tsx`다.
효과를 더하려면 같은 커밋에서 파일을 복사해 `effects.js`에 이름을 붙인다.
