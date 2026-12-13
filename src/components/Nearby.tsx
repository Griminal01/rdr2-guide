import { useState } from 'react';
import { nearbyEntries, type NearbyEntry } from '../data/nearby';
import type { Spot } from '../data/places';
import type { Companion } from '../state/useCompanion';
import { checkPin } from './pins';
import { CheckButton, Disclosure, struck } from './ui';
import { MapLink } from './whereToFind';

/**
 * "Nearby, for 100%": optional checklist pickups close to where the step in
 * hand starts. The list is taken once per opening, so a row ticked while the
 * fold is open stays, struck, until the fold is closed.
 */
export function Nearby({ origin, companion }: { origin: Spot; companion: Companion }) {
  const { unlocked, checks } = companion.state;
  const [open, setOpen] = useState(false);
  const [listed, setListed] = useState<NearbyEntry[]>([]);
  const count = open ? listed.length : nearbyEntries(origin, unlocked, checks).length;
  if (!open && count === 0) return null;
  const toggle = (next: boolean) => {
    if (next) setListed(nearbyEntries(origin, unlocked, checks));
    setOpen(next);
  };
  return (
    <Disclosure label={`Nearby, for 100% (${count})`} open={open} onToggle={toggle}>
      <p className="text-[15px] text-mute">Optional. None of these is needed to carry on with the story.</p>
      <ul className="flex flex-col gap-2">
        {listed.map(({ item, section }) => {
          const done = Object.hasOwn(checks, item.id);
          return (
            <li key={item.id} className="flex items-start gap-2">
              <CheckButton done={done} label={item.name} onToggle={() => companion.check(item.id, !done)} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-[15px] text-mute italic">{section.title}</span>
                <span className={`break-words ${done ? struck : ''}`}>{item.name}</span>
                {item.spot && <MapLink spot={item.spot} pinKey={checkPin(item.id)} />}
              </div>
            </li>
          );
        })}
      </ul>
    </Disclosure>
  );
}
