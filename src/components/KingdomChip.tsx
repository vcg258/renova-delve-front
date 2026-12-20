import { useState } from 'react';
import type { KingdomInfo } from '../api/types';
import KingdomScale from './KingdomScale';
import Px from './Px';

/**
 * 메인 화면의 왕국의 저울: 배경이 보이도록 정세 이름만 칩으로 두고, 누르면 저울 전체를 펼친다.
 */
export default function KingdomChip({ kingdom, defaultOpen = false }: { kingdom: KingdomInfo; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="kingdom-chip-wrap">
      <button
        type="button"
        className={`kingdom-chip state-${kingdom.state.toLowerCase()}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Px s="crest" size={16} /> {kingdom.title}
      </button>
      {open && <KingdomScale kingdom={kingdom} />}
    </div>
  );
}
