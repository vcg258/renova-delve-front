import { useEffect, useState } from 'react';
import { isEmailVerificationRequired, sendEmailCode, verifyEmailCode } from '../api/auth';
import { errorMessage } from '../api/client';

/** 다시 받기까지 기다리는 시간 (초). 서버도 주소·IP 단위로 따로 제한한다 */
const RESEND_SECONDS = 30;

/**
 * 서버가 이메일 인증을 요구하는지. 응답 전과 실패 시에는 요구하는 것으로 본다
 * (메일을 보낼 수 있는 운영 환경이 기본이다).
 */
export function useEmailVerificationRequired(): boolean {
  const [required, setRequired] = useState(true);
  useEffect(() => {
    let alive = true;
    isEmailVerificationRequired()
      .then((value) => { if (alive) setRequired(value); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return required;
}

interface Props {
  /** 입력 중인 이메일. 바뀌면 부모가 key로 이 컴포넌트를 새로 만든다 */
  email: string;
  emailValid: boolean;
  /** 인증되면 확인증을 넘긴다 */
  onVerified: (proof: string) => void;
}

/**
 * 이메일 칸 아래의 인증 단계: 코드 받기 → 6자리 입력 → 인증 완료.
 * 이메일이 바뀌면 처음부터 다시 해야 한다 (확인증은 주소에 묶여 있다).
 */
export default function EmailVerifier({ email, emailValid, onVerified }: Props) {
  const [sent, setSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const send = async () => {
    setBusy(true);
    setError(false);
    try {
      setMessage(await sendEmailCode(email.trim()));
      setSent(true);
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(true);
      setMessage(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setBusy(true);
    setError(false);
    try {
      onVerified(await verifyEmailCode(email.trim(), code.trim()));
      setVerified(true);
      setMessage(null);
    } catch (err) {
      setError(true);
      setMessage(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (verified) {
    return <span className="field-hint ok">이메일 인증을 마쳤습니다</span>;
  }

  return (
    <div className="email-verifier">
      <div className="email-verifier-row">
        {sent && (
          <input inputMode="numeric" autoComplete="one-time-code" placeholder="인증 코드 6자리" aria-label="인증 코드"
            maxLength={6} value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && code.length === 6 && !busy && verify()} />
        )}
        {sent && (
          <button type="button" className="primary" disabled={busy || code.length !== 6} onClick={verify}>확인</button>
        )}
        <button type="button" className="ghost" disabled={busy || !emailValid || cooldown > 0} onClick={send}>
          {!sent ? '인증 코드 받기' : cooldown > 0 ? `다시 받기 (${cooldown})` : '다시 받기'}
        </button>
      </div>
      {message
        ? <span className={`field-hint${error ? ' error' : ''}`} role="status">{message}</span>
        : !sent && emailValid && <span className="field-hint">이 주소로 코드를 받아 입력해야 다음으로 넘어갈 수 있습니다</span>}
    </div>
  );
}
