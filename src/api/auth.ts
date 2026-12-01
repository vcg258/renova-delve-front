import axios from 'axios';
import { api, setAccessToken } from './client';
import type { MemberInfo } from './types';

export interface LoginResult {
  accessToken: string;
  loginId: string;
  nickname: string;
  role: string;
}

/**
 * 로그인. 이 계정으로 다른 기기에 접속해 있었다면 그 기기는 로그아웃된다.
 * rememberMe가 false면 브라우저를 닫을 때 로그아웃된다(쿠키가 브라우저 세션 동안만 남는다).
 */
export async function login(loginId: string, password: string, rememberMe = false): Promise<LoginResult> {
  // 로그인 필터는 인터셉터 없이 직접 호출
  const res = await axios.post<LoginResult>('/api/auth/login', { loginId, password, rememberMe },
    { withCredentials: true });
  const token = res.data?.accessToken;
  if (!token) throw new Error('로그인 응답에 토큰이 없습니다.');
  setAccessToken(token);
  return res.data;
}

export interface SignupConsent {
  agreeTerms: boolean;
  agreePrivacy: boolean;
  ageConfirmed: boolean;
}

export interface SignupProfile {
  loginId: string;
  password: string;
  nickname: string;
  name: string;
  email: string;
  /** 이메일 인증 확인증. 서버가 인증을 요구하지 않는 환경(메일 미설정)에서는 null */
  emailProof: string | null;
}

export async function signup(profile: SignupProfile, consent: SignupConsent): Promise<void> {
  await axios.post('/api/auth/signup', { ...profile, ...consent });
}

/* ===== 이메일 인증 (가입, 이메일 변경) ===== */
// 코드 받기는 주소가 이미 쓰이고 있어도 같은 응답을 준다(그 경우 코드 대신 안내 메일이 간다).

/** 서버가 이메일 인증을 요구하는지 (메일을 보낼 수 없는 환경에서는 요구하지 않는다) */
export async function isEmailVerificationRequired(): Promise<boolean> {
  return (await axios.get<{ required: boolean }>('/api/auth/email-verification')).data.required;
}

export async function sendEmailCode(email: string): Promise<string> {
  return (await axios.post<{ message: string }>('/api/auth/email-verification/send', { email })).data.message;
}

/** 코드가 맞으면 확인증을 돌려준다. 가입·이메일 변경 요청에 함께 보낸다 */
export async function verifyEmailCode(email: string, code: string): Promise<string> {
  return (await axios.post<{ proof: string }>('/api/auth/email-verification/verify', { email, code })).data.proof;
}

/* ===== 아이디 찾기 / 비밀번호 재설정 (로그인 전) ===== */
// 서버는 계정이 있든 없든 같은 안내 문구를 돌려준다.

export async function findLoginId(name: string, email: string): Promise<string> {
  return (await axios.post<{ message: string }>('/api/auth/find-id', { name, email })).data.message;
}

export async function requestPasswordReset(loginId: string, email: string): Promise<string> {
  return (await axios.post<{ message: string }>('/api/auth/password-reset/request', { loginId, email })).data.message;
}

/** 재설정 링크가 아직 유효한지 (토큰을 소비하지 않는다). 토큰은 주소가 아니라 본문으로 보낸다 */
export async function checkResetToken(token: string): Promise<boolean> {
  return (await axios.post<{ valid: boolean }>('/api/auth/password-reset/check', { token })).data.valid;
}

export async function confirmPasswordReset(token: string, newPassword: string): Promise<void> {
  await axios.post('/api/auth/password-reset/confirm', { token, newPassword });
}

/** 이름·이메일 등록 / 변경. 비밀번호가 있는 계정은 현재 비밀번호를, 이메일을 바꿀 때는 인증 확인증을 함께 보낸다 */
export async function changeContact(name: string, email: string, currentPassword: string | null,
  emailProof: string | null): Promise<void> {
  await api.patch('/member/contact', { name, email, currentPassword, emailProof });
}

/** 내 정보 내려받기 (서비스가 보관 중인 내 개인정보) */
export async function exportMyData(): Promise<unknown> {
  return (await api.get('/member/me/export')).data;
}

export async function checkLoginId(loginId: string): Promise<boolean> {
  const res = await axios.get<{ available: boolean }>('/api/auth/check-login-id', { params: { loginId } });
  return res.data.available;
}

export async function checkNickname(nickname: string): Promise<boolean> {
  const res = await axios.get<{ available: boolean }>('/api/auth/check-nickname', { params: { nickname } });
  return res.data.available;
}

export async function logout(): Promise<void> {
  try {
    await axios.post('/api/auth/logout', {}, { withCredentials: true });
  } finally {
    setAccessToken(null);
  }
}

export async function fetchMe(): Promise<MemberInfo> {
  const res = await api.get<MemberInfo>('/member/me');
  return res.data;
}

/** 기본 안내를 봤다고 서버에 남긴다 (계정마다 한 번만 자동으로 뜨게) */
export async function markTutorialSeen(): Promise<void> {
  await api.post('/member/tutorial');
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await api.patch('/member/password', { currentPassword, newPassword });
}

export async function changeNickname(nickname: string): Promise<void> {
  await api.patch('/member/nickname', { nickname });
}

export async function withdraw(): Promise<void> {
  await api.delete('/member');
  setAccessToken(null);
}
