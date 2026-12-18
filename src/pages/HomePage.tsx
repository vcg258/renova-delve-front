import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { abandonGame, getCurrentGame, getKingdom, getLastRunFaction } from '../api/game';
import { useAuth } from '../context/AuthContext';
import type { Faction, GameView, KingdomInfo } from '../api/types';
import KingdomChip from '../components/KingdomChip';
import { menuScene, setScene } from '../utils/scene';
import LegalLinks from '../components/LegalLinks';
import GuideChat from '../components/GuideChat';
import Px from '../components/Px';

export default function HomePage() {
  const { member, signOut } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<GameView | null>(null);
  const [loading, setLoading] = useState(true);
  const [kingdom, setKingdom] = useState<KingdomInfo | null>(null);
  const [lastFaction, setLastFaction] = useState<Faction | null>(null);

  const hasActiveGame = view && view.phase !== 'NONE' && view.phase !== 'GAMEOVER' && view.phase !== 'CLEAR';

  useEffect(() => {
    getCurrentGame()
      .then(setView)
      .catch(() => setView(null))
      .finally(() => setLoading(false));
    // 부가 정보: 실패하면 저울만 숨긴다
    getKingdom().then(setKingdom).catch(() => setKingdom(null));
    // 배경: 마지막 원정에서 기운 세력의 장면. 실패하면 기본 장면 그대로
    getLastRunFaction().then(setLastFaction).catch(() => setLastFaction(null));
  }, []);

  useEffect(() => { setScene(menuScene(lastFaction)); }, [lastFaction]);

  const startNew = async () => {
    if (hasActiveGame && !confirm('진행 중인 모험이 있습니다. 포기하고 새로 시작할까요?')) return;
    if (hasActiveGame) await abandonGame().catch(() => {});
    navigate('/setup');
  };

  return (
    <div className={`page home-page tone-${(lastFaction ?? 'none').toLowerCase()}`}>
      <header className="home-header">
        <h1 className="game-title"><span className="t-heaven">Renova</span> <span className="amp">&amp;</span> <span className="t-abyss">Delve</span></h1>
        <p className="subtitle">천상과 마계 사이에 끼인 왕국 레노바. 당신의 선택이 이야기가 된다.</p>
        <p className="dim">
          모험가: {member?.nickname}
          {member?.role === 'ADMIN' && <span className="role-chip admin">운영자</span>}
        </p>
        {kingdom && <KingdomChip kingdom={kingdom} />}
      </header>

      {/* 가운데는 비워 배경(마지막 원정의 세력 장면)이 보이게 한다 */}
      <div className="home-sky" aria-hidden="true" />


      <main className="home-menu">
        <div className="home-primary">
          {hasActiveGame && (
            <button className="menu-btn continue" onClick={() => navigate('/game')}>
              <span className="menu-title"><Px s="sword" /> 이어하기</span>
              <span className="menu-desc">
                스테이지 {view?.status?.stateDTO.currentStage}의 {view?.status?.stateDTO.currentNodeId ?? 0}번째 걸음에서 이어서
              </span>
            </button>
          )}
          <button className={`menu-btn ${hasActiveGame ? '' : 'start'}`} onClick={startNew} disabled={loading}>
            <span className="menu-title"><Px s="candle" /> 새로운 잠입</span>
            <span className="menu-desc">장비를 꾸리고 마계의 문이 열린 왕궁으로</span>
          </button>
        </div>

        <nav className="home-nav" aria-label="기록과 설정">
          <button onClick={() => navigate('/chronicle')}>
            <Px s="scroll" /><span className="nav-title">연대기</span>
          </button>
          <button onClick={() => navigate('/ranking')}>
            <Px s="trophy" /><span className="nav-title">랭킹</span>
          </button>
          <button onClick={() => navigate('/collection')}>
            <Px s="book" /><span className="nav-title">도감</span>
          </button>
          <button onClick={() => navigate('/profile')}>
            <Px s="key" /><span className="nav-title">내 정보</span>
          </button>
          {member?.role === 'ADMIN' && (
            <button className="admin-menu" onClick={() => navigate('/admin')}>
              <Px s="gear" /><span className="nav-title">운영 콘솔</span>
            </button>
          )}
        </nav>

        <button className="link-btn home-logout" onClick={() => signOut()}>로그아웃</button>
      </main>

      <LegalLinks />

      <GuideChat />
    </div>
  );
}
