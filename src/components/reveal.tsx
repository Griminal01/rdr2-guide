import { createContext, useContext } from 'react';
import type { VisibleNode } from '../engine/graph';
import type { NodeId, Prefs } from '../engine/types';
import { KIND_LABEL } from '../engine/types';
import { Seal, slip } from './ui';

/**
 * Second spoiler layer, on top of the engine's firewall: some visible names
 * stay hidden until tapped. Graves always; the next story mission unless the
 * player opts in. A hidden name is not in the DOM at all, not even in an
 * aria-label, until revealed.
 */
export function isTitleHidden(node: VisibleNode, prefs: Prefs, revealed: ReadonlySet<NodeId>): boolean {
  if (revealed.has(node.id)) return false;
  if (node.kind === 'grave') return true;
  return node.kind === 'main' && node.isNextMain && !prefs.revealMissionNames;
}

export interface RevealApi {
  readonly isHidden: (node: VisibleNode) => boolean;
  /** Whether the player has tapped to show this step this session (in view or not). */
  readonly isRevealed: (id: NodeId) => boolean;
  readonly reveal: (id: NodeId) => void;
}

export const RevealContext = createContext<RevealApi>({ isHidden: () => false, isRevealed: () => false, reveal: () => {} });

export const useReveal = (): RevealApi => useContext(RevealContext);

export function kindLabel(node: VisibleNode): string {
  return node.number !== null ? `${KIND_LABEL.main} ${node.number}` : KIND_LABEL[node.kind];
}

/** A name safe for screen readers: the title, or the kind label when hidden. */
export function accessibleName(node: VisibleNode, hidden: boolean): string {
  return hidden ? kindLabel(node) : node.title;
}

export function NodeTitle({
  node,
  className = '',
  inline = false,
}: {
  node: VisibleNode;
  className?: string;
  /** Set inside a sentence: the slip keeps the spaces either side of it instead of lining up with a column. */
  inline?: boolean;
}) {
  const { isHidden, reveal } = useReveal();
  if (isHidden(node)) {
    return (
      <button
        type="button"
        onClick={() => reveal(node.id)}
        className={inline ? `${slip.replace('-ml-1 ', '')} mx-1` : slip}
      >
        <Seal />
        {node.kind === 'grave' ? 'Tap to show who' : 'Tap to show mission name'}
      </button>
    );
  }
  return (
    <span className={className}>
      {node.kind === 'grave' ? 'Pay respects: ' : ''}
      {node.title}
    </span>
  );
}
