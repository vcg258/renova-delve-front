import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { useAuth } from './AuthContext';

export interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
}

export const GUIDE_GREETING: ChatMessage = {
  role: 'ai',
  text: '나는 천상에도 마계에도 속하지 않는 경계의 기록자다.\n네 상태도, 눈앞의 적도 들여다볼 수 있으니 무엇이든 묻거라.',
};

interface GuideState {
  messages: ChatMessage[];
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const GuideContext = createContext<GuideState | null>(null);

/**
 * 안내자와 나눈 대화를 화면 이동과 상관없이 유지한다.
 * 홈 → 원정 준비 → 원정으로 넘어가도 같은 대화가 이어진다. 다른 계정으로 바뀌면 비운다.
 */
export function GuideProvider({ children }: { children: ReactNode }) {
  const { member } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([GUIDE_GREETING]);
  const [open, setOpen] = useState(false);
  const memberId = member?.memberId ?? null;

  useEffect(() => {
    setMessages([GUIDE_GREETING]);
    setOpen(false);
  }, [memberId]);

  return <GuideContext.Provider value={{ messages, setMessages, open, setOpen }}>{children}</GuideContext.Provider>;
}

/** Provider 밖(테스트 등)에서는 화면마다 따로 쓰는 상태로 돌아간다 */
export function useGuideState(): GuideState {
  const shared = useContext(GuideContext);
  const [messages, setMessages] = useState<ChatMessage[]>([GUIDE_GREETING]);
  const [open, setOpen] = useState(false);
  return shared ?? { messages, setMessages, open, setOpen };
}
