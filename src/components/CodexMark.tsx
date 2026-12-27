import Px from './Px';

/** 도감에 없는 항목 표시. 점선은 도감의 빈칸을 뜻한다 */
export function UncollectedMark({ show }: { show?: boolean }) {
  return show ? <>{' '}<span className="uncollected-mark">미획득</span></> : null;
}

/** 처음 얻은 항목 안내. 화면을 읽어 주는 프로그램이 바뀐 내용을 알아채도록 빈 영역을 늘 남겨 둔다 */
export function FirstGetNotice({ name }: { name: string | null }) {
  return (
    <div className="first-get-area" role="status">
      {name && (
        <div className="first-get">
          <Px s="scroll" size={32} />
          <span>
            <strong>최초 획득! {name}</strong>
            <span className="first-get-note">도감에 등록했습니다</span>
          </span>
        </div>
      )}
    </div>
  );
}
