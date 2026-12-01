import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

/**
 * AccessToken은 메모리에만 보관 (XSS 대비, README 설계 그대로).
 * RefreshToken은 httpOnly 쿠키로 서버가 관리한다.
 */
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 90_000, // AI 서사 생성이 길어질 수 있어 넉넉히 (무한 대기 방지)
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken && config.headers) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshing: Promise<string | null> | null = null;

/** 로그인 화면 계열에서는 다시 로그인 화면으로 보내지 않는다 (무한 이동 방지) */
const AUTH_PATHS = ['/auth', '/recover', '/reset-password'];

/**
 * 다른 기기에서 이 계정으로 로그인해 이 기기의 세션이 끝났다는 응답인지.
 * 토큰 검사(SESSION_REPLACED 문구)와 재발급(SESSION_REPLACED 코드) 모두 msg에 같은 값을 싣는다.
 */
export function isSessionReplaced(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  const data = error.response?.data as { msg?: unknown } | undefined;
  return error.response?.status === 401 && data?.msg === 'SESSION_REPLACED';
}

let leaving = false;

/**
 * 세션이 끝났을 때 로그인 화면으로 보낸다. 다른 기기 로그인 때문이면 그 이유를 함께 보여 준다.
 * 한 번만 이동한다 (재발급 실패와 원래 요청 실패가 이어서 부르면 먼저 정한 이유가 남아야 한다).
 */
function leaveToLogin(replaced: boolean) {
  setAccessToken(null);
  if (leaving) return;
  if (!AUTH_PATHS.some((path) => window.location.pathname.startsWith(path))) {
    leaving = true;
    window.location.assign(replaced ? '/auth?replaced=1' : '/auth?expired=1');
  }
}

/**
 * RefreshToken 쿠키로 AccessToken 재발급.
 * 새로고침 직후(메모리 토큰 소실)에도 세션을 복원한다.
 */
export async function refreshAccessToken(): Promise<string | null> {
  if (!refreshing) {
    refreshing = axios
      .post('/api/auth/refresh', { accessToken }, { withCredentials: true })
      .then((res) => {
        const token = (res.data && res.data.accessToken) || null;
        setAccessToken(token);
        return token;
      })
      .catch((error) => {
        setAccessToken(null);
        // 새로고침 직후 재발급에서 알게 되는 경우도 이유를 보여 준다
        if (isSessionReplaced(error)) leaveToLogin(true);
        return null;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

// 401/403 -> 토큰 재발급 후 1회 재시도. 재발급까지 실패하면 세션 만료 -> 로그인 화면으로.
// 다른 기기에서 로그인해 끝난 세션이면 재발급해도 소용없으므로 바로 로그인 화면으로 보낸다.
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (isSessionReplaced(error)) {
      leaveToLogin(true);
      return Promise.reject(error);
    }
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    const status = error.response?.status;
    if (original && !original._retried && (status === 401 || status === 403)) {
      original._retried = true;
      const token = await refreshAccessToken();
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return api.request(original);
      }
      // 세션이 완전히 만료됨 -> 로그인 화면으로 (무한 루프 방지). 재발급이 "교체됨"이었으면 이미 이동했다
      leaveToLogin(false);
    }
    return Promise.reject(error);
  },
);

/** 에러 응답에서 사람이 읽을 메시지 추출 */
export function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    let message = '';
    if (typeof data === 'string' && data.trim()) message = data;
    else if (data && typeof data === 'object' && 'error' in data) message = String((data as { error: string }).error);

    if (message.includes('인증이 필요')) return '세션이 만료되었습니다. 다시 로그인해주세요.';
    if (message) return message;
    if (err.response?.status === 401) return '세션이 만료되었습니다. 다시 로그인해주세요.';
    if (err.response?.status === 404) return '요청한 대상을 찾을 수 없습니다.';
  }
  return '요청 처리 중 오류가 발생했습니다.';
}
