import { useEffect, useRef, useState } from 'react';
import { nextGate, openGuides } from '../data/chapters';
import { homeChapter } from '../state/guidePage';
import type { Companion } from '../state/useCompanion';
import { useGuides } from '../state/useLazy';
import { CatchUp, catchUpParts } from './CatchUp';
import { ChapterPage } from './ChapterPage';
import { ChapterPicker, GateCard, isGuideChapter, type Page } from './ChapterPicker';
import { useFocus } from './focus';
import type { StepActions } from './StepRow';
import { btn, Card, SectionTitle } from './ui';

/**
 * The Guide: one page for one chapter. It opens on the chapter the player is
 * in (the last one reached once the story is done) with what to do now and
 * how, then the rest of the chapter in the guide's order. Other chapters, and
 * the next spoiler gate, are a tap away under "Other chapters".
 *
 * Guides behind a closed gate are never loaded: only open ids are asked for.
 */
export function GuideView({
  companion,
  actions,
  home,
}: {
  companion: Companion;
  actions: StepActions;
  /** Goes up by one each time the Guide tab is tapped: back to the current chapter, at the top. */
  home: number;
}) {
  const { state, view } = companion;
  const homePage = homeChapter(view);
  const open = openGuides(state.unlocked);
  const gate = nextGate(state.unlocked);
  const { guides, error } = useGuides(open, state.unlocked);
  const { focus } = useFocus();
  // Null is home: the page follows the player when the story moves on.
  const [picked, setPicked] = useState<Page | null>(null);
  // A first visit, with nothing ticked yet: say how this works, and offer to
  // catch up. Decided once per visit, here rather than on the chapter's page,
  // so "Caught up" and its undo stay while the page follows the player.
  const [welcome] = useState(() => view.doneSteps === 0 && catchUpParts(view).length > 0);

  const reached = (id: string) => view.chapters.some((c) => c.id === id);
  const exists = (p: Page): boolean =>
    p === 'gate' ? gate !== null && !reached(gate) : reached(p) || (isGuideChapter(p) && open.includes(p));
  const page: Page = picked !== null && exists(picked) ? picked : homePage;

  const pick = (next: Page) => {
    setPicked(next === homePage ? null : next);
    window.scrollTo(0, 0);
  };

  // The Guide tab was tapped: home, at the top.
  const lastHome = useRef(home);
  useEffect(() => {
    if (lastHome.current === home) return;
    lastHome.current = home;
    setPicked(null);
    window.scrollTo(0, 0);
  }, [home]);

  // A jump selects the chapter its step is in.
  useEffect(() => {
    if (focus?.view === 'guide') setPicked(focus.chapter === homePage ? null : focus.chapter);
    // Only a new jump should move the page.
  }, [focus]);

  // A page that has gone (a part locked again, a catch-up undone) gives way to home, and so does a
  // page the story has reached: picked is then home itself, so the page follows the player again.
  useEffect(() => {
    if (picked !== null && (picked === homePage || !exists(picked))) setPicked(null);
  });

  const guideOpen = page !== 'gate' && isGuideChapter(page) && open.includes(page);
  const guide = guideOpen ? guides.get(page) : undefined;

  return (
    <div className="flex flex-col gap-5">
      {welcome && page === homePage && (
        <Card>
          <SectionTitle>New here?</SectionTitle>
          <p className="-mt-1 mb-4 text-paper">
            Tick each step as you finish it in the game. The guide moves on with you, and anything you have not reached
            stays hidden, even the next story mission’s name until you tap it.
          </p>
          <CatchUp companion={companion} />
        </Card>
      )}
      {page === 'gate' ? (
        gate && (
          <>
            <GateCard
              key={gate}
              gate={gate}
              reached={false}
              onOpen={() => {
                companion.setGate(gate, true);
                setPicked(gate);
              }}
            />
            <button type="button" className={`${btn} self-start`} onClick={() => pick(homePage)}>
              Back to where you are
            </button>
            <ChapterPicker companion={companion} page={page} onPick={pick} />
          </>
        )
      ) : (
        <ChapterPage
          key={page}
          chapter={page}
          isHome={page === homePage}
          guide={guide}
          loading={guideOpen && !guide && error === null}
          error={guideOpen ? error : null}
          companion={companion}
          actions={actions}
          onPick={pick}
        />
      )}
    </div>
  );
}
