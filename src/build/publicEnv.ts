/**
 * 공개 빌드(운영 배포)에서 반드시 있어야 하는 환경변수를 검사한다.
 * 약관·개인정보 처리방침의 운영자명과 문의처는 빌드 시점에 화면에 박히므로,
 * 비어 있으면 자리표시자가 그대로 공개된다. vite.config.ts가 RD_PUBLIC_BUILD=true일 때 부른다.
 */
const REQUIRED = ['VITE_OPERATOR_NAME', 'VITE_OPERATOR_CONTACT'] as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function publicEnvProblems(env: Record<string, string | undefined>): string[] {
  const problems: string[] = [];
  for (const key of REQUIRED) {
    if (!env[key]?.trim()) problems.push(`${key} 값이 비어 있습니다.`);
  }
  const contact = env.VITE_OPERATOR_CONTACT?.trim();
  if (contact && !EMAIL.test(contact)) problems.push('VITE_OPERATOR_CONTACT가 이메일 주소가 아닙니다.');
  return problems;
}
