import Dialog from './Dialog';
import PixelFx from './PixelFx';
import type { FormInfo } from '../api/types';
import { FORM_LOOK } from '../utils/forms';

/**
 * 세력 변신의 순간. 성향이 한 세력에 충분히 기울면 한 번 뜬다.
 * 빛이 오는 방향이 세력마다 다르다: 천상은 위에서, 마계는 아래에서, 인간은 가운데에서.
 * 규칙 문구는 서버가 정한 것을 그대로 쓴다.
 */
export default function FormDialog({ form, onClose }: { form: FormInfo; onClose: () => void }) {
  const look = FORM_LOOK[form.code];
  return (
    <Dialog label={`세력 변신: ${form.label}`} onClose={onClose} className={`form-scene ${look.className}`}>
      <div className="form-body">
        <div className="form-stage" aria-hidden="true">
          <span className="pixel-fx-anchor"><PixelFx {...look.fx} /></span>
        </div>
        <h2 className="form-name">{form.label}</h2>
        <p className="form-line">{look.line}</p>
        <p className="form-rule">{form.rule}</p>
        <button className="primary" data-autofocus onClick={onClose}>받아들인다</button>
      </div>
    </Dialog>
  );
}
