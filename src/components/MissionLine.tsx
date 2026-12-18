import HoverTip from './HoverTip';
import Px from './Px';
import type { StatusDTO } from '../api/types';
import { ENDING_ORDER, ENDINGS, endingKeyOf, floorLabel, floorOf } from '../utils/mission';

/**
 * 상태 바 아래의 임무 줄: 기록자에게 받은 부탁, 지금 층, 지금 성향으로 맞을 결말.
 * 누르면 층 목록과 결말 4종을 펼친다. 새 층의 첫 노드에서는 그 층의 소개 한 줄을 함께 보여 준다.
 * 마지막 층 번호와 결말을 정하는 세력은 서버 값이다(finalStage, alignment.dominant).
 */
export default function MissionLine({ status }: { status: StatusDTO }) {
  const stage = status.stateDTO.currentStage;
  const node = status.stateDTO.currentNodeId ?? 0;
  const finalStage = status.finalStage;
  const ending = endingKeyOf(status.alignment?.dominant);
  const intro = node <= 1 ? floorOf(stage).intro : '';

  // 예전 서버는 마지막 층을 주지 않는다. 그때는 임무 줄을 그리지 않는다
  if (!finalStage) return null;

  return (
    <div className="mission">
      <HoverTip className="mission-line" align="left" tip={
        <>
          <strong className="tip-title">경계의 기록자의 부탁</strong>
          <span className="tip-text">{finalStage}층 최심부, 마계의 문 앞에 악마가 된 왕이 있다. 왕을 쓰러뜨리면 원정이 끝나고 왕국의 결말이 정해진다.</span>
          <span className="tip-list">
            {Array.from({ length: finalStage }, (_, i) => i + 1).map((n) => (
              <span key={n} className={`mission-floor ${n === stage ? 'now' : n < stage ? 'done' : ''}`}>{floorLabel(n)}</span>
            ))}
          </span>
          <strong className="tip-title">결말</strong>
          <span className="tip-list">
            {ENDING_ORDER.map((key) => (
              <span key={key} className={`mission-ending ${key.toLowerCase()} ${key === ending ? 'now' : ''}`}>
                <b>{ENDINGS[key].name}</b> {ENDINGS[key].summary}
              </span>
            ))}
          </span>
          <span className="tip-note">왕을 쓰러뜨린 순간 한 세력이 혼자 앞서 있으면 그 세력의 결말이 된다. 동률이거나 아직 어느 쪽에도 기울지 않았으면 주인 없는 새벽이다.</span>
        </>
      }>
        <span className="mission-giver"><Px s="candle" /> 기록자의 부탁</span>
        <span className="mission-goal">{finalStage}층 마계의 문으로 내려가 왕을 쓰러뜨려라</span>
        <span className="mission-where">지금 {floorLabel(stage)}</span>
        <span className={`mission-ending-now ${ending.toLowerCase()}`}>이대로 가면 <b>{ENDINGS[ending].name}</b></span>
      </HoverTip>
      {intro && <p className="mission-intro">{intro}</p>}
    </div>
  );
}
