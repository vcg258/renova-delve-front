/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { publicEnvProblems } from './src/build/publicEnv';

// /api 요청을 백엔드(8080)로 프록시 -> CORS/쿠키 문제 없이 개발 가능
// 백엔드를 다른 포트에 띄웠다면 API_TARGET 환경변수로 바꾼다 (예: API_TARGET=http://localhost:8081 npm run dev)
// 공개 빌드(RD_PUBLIC_BUILD=true, 백엔드 Deploy가 켠다)는 운영자 정보가 비어 있으면 실패한다.
// CI와 로컬 빌드는 검사하지 않는다(화면에 자리표시자가 보일 뿐이다).
export default defineConfig(({ command, mode }) => {
  const apiTarget = loadEnv(mode, '.', 'API_').API_TARGET || 'http://localhost:8080';
  const env = loadEnv(mode, '.', ''); // .env 파일과 셸 환경변수를 함께 읽는다
  if (command === 'build' && env.RD_PUBLIC_BUILD === 'true') {
    const problems = publicEnvProblems(env);
    if (problems.length > 0) {
      throw new Error(`공개 빌드에 필요한 환경변수가 없습니다.\n- ${problems.join('\n- ')}`);
    }
  }
  return {
    plugins: [react()],
    // 화면 배치 규칙 테스트(styles.test.ts)가 styles.css 원문을 읽을 수 있게 한다
    test: { css: { include: [/styles\.css/] } },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
