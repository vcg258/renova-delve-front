import type { NodeType } from '../api/types';
import type { PixelFxSpec } from '../components/PixelFx';

/*
 * 세력별 특수 노드의 화면 쪽 규칙. 노드가 열릴지, 선택지와 결과는 서버가 정하고,
 * 여기서는 선택지 화면으로 보낼지와 연출(세력 색, 열릴 때의 효과)만 맡는다.
 */

/** 선택지 화면으로 가는 노드 (전투가 아닌 노드) */
const ENCOUNTER_NODES: NodeType[] = ['ENCOUNTER', 'CONTRACT', 'GAMBLE', 'ALTAR', 'HIDDEN_ROOM'];

export function isEncounterNode(type: NodeType): boolean {
  return ENCOUNTER_NODES.includes(type);
}

/** 도박장: 붉은 등불 */
const LANTERN_RED = ['#07040a', '#2a0a10', '#5c1018', '#8c1a22', '#c0302a', '#e0583c', '#ffb070', '#ffe8d0'];

const FACTION_CLASS: Record<string, string> = {
  HEAVEN: 'faction-heaven', ABYSS: 'faction-abyss', HUMAN: 'faction-human',
};

interface SpecialLook {
  /** 세력 색 클래스 (기존 세력 칩과 같은 이름) */
  className: string;
  /** 노드가 열릴 때 한 번 재생하는 효과 */
  fx: PixelFxSpec;
}

/**
 * 특수 노드의 모습. 숨겨진 방은 변신한 세력의 방이라 첫 선택지의 세력 색을 따른다.
 *
 * @param type     노드 종류
 * @param factions 선택지 세력 (서버가 보낸 순서)
 * @return 특수 노드가 아니면 null
 */
export function specialLook(type: NodeType, factions: string[]): SpecialLook | null {
  switch (type) {
    case 'GAMBLE':
      return { className: 'faction-abyss', fx: { name: 'flamePillar', maxSeconds: 1.8, options: { palette: LANTERN_RED } } };
    case 'ALTAR':
      return { className: 'faction-heaven', fx: { name: 'holyPillar', maxSeconds: 2.2 } };
    case 'HIDDEN_ROOM':
      return { className: FACTION_CLASS[factions[0] ?? ''] ?? 'faction-human', fx: { name: 'poof', maxSeconds: 1.4 } };
    default:
      return null;
  }
}
