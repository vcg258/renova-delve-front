import type { SynergyChange } from '../utils/synergy';
import Px from './Px';

/** 도감에 없는 항목 표시. 점선은 도감의 빈칸을 뜻한다 */
export function UncollectedMark({ show }: { show?: boolean }) {
  return show ? <>{' '}<span className="uncollected-mark">미획득</span></> : null;
}

/** 처음 얻은 항목과 켜지거나 꺼진 조합 안내. 화면을 읽어 주는 프로그램이 바뀐 내용을 알아채도록 빈 영역을 늘 남겨 둔다 */
export function FirstGetNotice({ name, synergy }: { name: string | null; synergy?: SynergyChange | null }) {
  return (
    <div className="first-get-area" role="status">
      {(name || synergy) && (
        <div className="first-get">
          <Px s="scroll" size={32} />
          <span>
            {name && <strong>최초 획득! {name}</strong>}
            {name && <span className="first-get-note">도감에 등록했습니다</span>}
            {synergy && synergy.on.length > 0 && <strong>조합 켜짐: {synergy.on.join(', ')}</strong>}
            {synergy && synergy.off.length > 0 && <span className="first-get-note">조합 꺼짐: {synergy.off.join(', ')}</span>}
          </span>
        </div>
      )}
    </div>
  );
}
