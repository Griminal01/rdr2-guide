import { useEffect, useState, type ReactNode } from 'react';
import { isChapterOpen } from '../data/chapters';
import { ANIMALS, CLEAN_KILL, SATCHELS, SERVICES, TRINKETS } from '../data/hunting';
import {
  doNotSell,
  openSatchels,
  openTrinkets,
  peltCounterKey,
  peltsStillNeeded,
  satchelCheckId,
  trinketCheckId,
} from '../data/huntingProgress';
import type { Animal, AnimalSize, IngredientKind, Satchel, Service, TrinketRecipe } from '../data/model';
import { spotXY } from '../data/places';
import type { Companion } from '../state/useCompanion';
import { useFocus, useFocusTarget } from './focus';
import { btn, Card, CheckButton, Chip, Disclosure, plural, SectionTitle } from './ui';

const SIZE_LABEL: Readonly<Record<AnimalSize | 'legendary', string>> = {
  small: 'Small',
  moderate: 'Moderate',
  large: 'Large',
  legendary: 'Legendary',
};

const INGREDIENT_LABEL: Readonly<Record<IngredientKind, string>> = {
  legendary: 'Legendary part',
  jewellery: 'Jewellery: do not sell',
  valuable: 'Valuable: do not sell',
  other: 'Ingredient',
};

const SERVICE_LABEL: Readonly<Record<Service['kind'], string>> = {
  trapper: 'Trapper',
  fence: 'Fence',
  butcher: 'Butcher',
  naturalist: 'Naturalist',
};

/**
 * Hunting and crafting: what not to sell, which pelts are still needed across
 * every satchel, Pearson's satchels, the Fence's talismans and trinkets, the
 * clean-kill weapon matrix, where the animals are and who buys what. Only
 * items from parts of the story the player has opened are listed.
 */
export function HuntView({ companion }: { companion: Companion }) {
  const { state } = companion;
  const satchels = openSatchels(state);
  const trinkets = openTrinkets(state);
  const lockedSatchels = SATCHELS.length - satchels.length;
  const lockedTrinkets = TRINKETS.length - trinkets.length;

  return (
    <div className="flex flex-col gap-4">
      <KeepAlerts companion={companion} />
      <PeltsNeeded companion={companion} />

      <Card>
        <SectionTitle>Pearson’s satchels</SectionTitle>
        <p className="-mt-2 mb-3 text-[15px] text-mute">
          Craft them at the camp ledger’s satchel page (Pearson’s wagon). Only perfect pelts count; set them aside with the
          counters below as you skin them.
        </p>
        <ul className="flex flex-col gap-3">
          {satchels.map((s) => (
            <SatchelRow key={s.id} satchel={s} companion={companion} />
          ))}
        </ul>
        {lockedSatchels > 0 && (
          <p className="mt-3 text-sm text-mute">{plural(lockedSatchels, 'more satchel')} unlock in later parts of the guide.</p>
        )}
      </Card>

      <Card>
        <SectionTitle>Talismans &amp; trinkets</SectionTitle>
        <p className="-mt-2 mb-3 text-[15px] text-mute">Crafted at any Fence. Legendary parts come from the trapper.</p>
        <ul className="flex flex-col gap-3">
          {trinkets.map((t) => (
            <TrinketRow key={t.id} recipe={t} companion={companion} />
          ))}
        </ul>
        {lockedTrinkets > 0 && (
          <p className="mt-3 text-sm text-mute">{plural(lockedTrinkets, 'more recipe')} unlock in later parts of the guide.</p>
        )}
      </Card>

      <CleanKill />
      <Animals companion={companion} />
      <Services companion={companion} />
    </div>
  );
}

function KeepAlerts({ companion }: { companion: Companion }) {
  const alerts = doNotSell(companion.state);
  if (alerts.length === 0) {
    return (
      <Card tone="ok">
        <SectionTitle>Do not sell</SectionTitle>
        <p className="text-[15px] text-paper">
          No uncrafted talisman or trinket you can see needs jewellery or valuables right now. Sell freely.
        </p>
      </Card>
    );
  }
  return (
    <Card tone="alert">
      <SectionTitle>Do not sell</SectionTitle>
      <p className="-mt-2 mb-3 text-[15px] text-paper">
        The Fence will buy these, but you need them to craft. Keep at least this many.
      </p>
      <ul className="flex flex-col">
        {alerts.map((a) => (
          <li key={a.item} className="border-t border-crimson/35 py-3 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <b className="font-semibold">{a.item}</b>
              <span className="font-semibold tabular-nums text-crimson-ink">Keep {a.count}</span>
            </div>
            <p className="text-[15px] text-mute italic">For the {a.recipes.join(', ')}</p>
            {a.note && <p className="text-[15px] text-paper">{a.note}</p>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function MapButton({ animal }: { animal: Animal }) {
  const { jump } = useFocus();
  const spot = animal.spots[0];
  if (!spot) return null;
  return (
    <button
      type="button"
      onClick={() => jump({ view: 'map', ...spotXY(spot) })}
      className="tap -ml-1 self-start rounded-lg px-1 text-sm font-semibold text-sky"
    >
      Show on map
    </button>
  );
}

const ANIMAL_BY_ID = new Map(ANIMALS.map((a) => [a.id, a]));

function PeltsNeeded({ companion }: { companion: Companion }) {
  const rows = peltsStillNeeded(companion.state);
  const total = rows.reduce((s, r) => s + r.remaining, 0);
  return (
    <Card>
      <SectionTitle>Pelts still needed</SectionTitle>
      {rows.length === 0 ? (
        <p className="text-[15px] text-mute">Every satchel you can see is crafted or has its pelts set aside.</p>
      ) : (
        <>
          <p className="-mt-2 mb-3 text-[15px] text-mute">
            {plural(total, 'perfect pelt')} across every uncrafted satchel, biggest shortfall first.
          </p>
          <ul className="flex flex-col gap-3">
            {rows.map((r) => {
              const animal = ANIMAL_BY_ID.get(r.animal);
              return (
                <li key={r.item} className="flex flex-col">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <b className="font-semibold">{r.item}</b>
                    <span className="font-bold tabular-nums">
                      {r.have} / {r.need}
                    </span>
                  </div>
                  <span className="text-sm text-mute">
                    {r.size ? `${SIZE_LABEL[r.size]}, for ` : 'For '}
                    {r.satchels.join(', ')}
                  </span>
                  {animal && <span className="text-sm text-paper">{animal.where}</span>}
                  {animal && <MapButton animal={animal} />}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Card>
  );
}

function Stepper({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn} aria-label={`One less: ${label}`} disabled={value <= 0} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="min-w-12 text-center font-bold tabular-nums">
        {value} / {max}
      </span>
      <button type="button" className={btn} aria-label={`One more: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}

function SatchelRow({ satchel, companion }: { satchel: Satchel; companion: Companion }) {
  const { state } = companion;
  const [open, setOpen] = useState(false);
  const id = satchelCheckId(satchel.id);
  const crafted = Object.hasOwn(state.checks, id);
  const have = satchel.needs.reduce(
    (s, n) => s + Math.min(n.count, state.counters[peltCounterKey(satchel.id, n.animal)] ?? 0),
    0,
  );
  const need = satchel.needs.reduce((s, n) => s + n.count, 0);
  const prereqs = satchel.needsSatchels ?? [];
  const prereqsDone = prereqs.filter((p) => Object.hasOwn(state.checks, satchelCheckId(p))).length;

  return (
    <li className="flex gap-3">
      <CheckButton done={crafted} label={`Crafted: ${satchel.name}`} onToggle={() => companion.check(id, !crafted)} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 break-words">
        <span className={crafted ? 'text-mute line-through decoration-brass-deep' : 'font-semibold'}>{satchel.name}</span>
        <span className="text-sm text-paper">{satchel.effect}</span>
        <span className="text-sm font-semibold text-mute">
          {crafted ? 'Crafted' : `${have} of ${plural(need, 'pelt')} set aside`}
          {prereqs.length > 0 && `, ${prereqsDone} of ${prereqs.length} other satchels crafted`}
        </span>
        {!crafted && (
          <Disclosure label="Pelts" open={open} onToggle={setOpen}>
            <ul className="flex flex-col gap-2">
              {satchel.needs.map((n) => {
                const key = peltCounterKey(satchel.id, n.animal);
                const value = Math.min(n.count, state.counters[key] ?? 0);
                return (
                  <li key={key} className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[15px]">{n.item}</span>
                    <Stepper
                      label={`${n.item} for the ${satchel.name}`}
                      value={value}
                      max={n.count}
                      onChange={(v) => companion.setCount(key, v)}
                    />
                  </li>
                );
              })}
            </ul>
            {satchel.note && <p className="text-sm text-mute">{satchel.note}</p>}
          </Disclosure>
        )}
      </div>
    </li>
  );
}

function TrinketRow({ recipe, companion }: { recipe: TrinketRecipe; companion: Companion }) {
  const { state } = companion;
  const [open, setOpen] = useState(false);
  const id = trinketCheckId(recipe.id);
  const crafted = Object.hasOwn(state.checks, id);
  const keep = recipe.ingredients.filter((i) => i.kind === 'jewellery' || i.kind === 'valuable');
  return (
    <li className="flex gap-3">
      <CheckButton done={crafted} label={`Crafted: ${recipe.name}`} onToggle={() => companion.check(id, !crafted)} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 break-words">
        <span className="flex flex-wrap items-center gap-2">
          <span className={crafted ? 'text-mute line-through decoration-brass-deep' : 'font-semibold'}>{recipe.name}</span>
          <Chip tone={recipe.kind === 'talisman' ? 'brass' : 'plain'}>{recipe.kind === 'talisman' ? 'Talisman' : 'Trinket'}</Chip>
        </span>
        <span className="text-sm text-paper">{recipe.effect}</span>
        {!crafted && keep.length > 0 && (
          <span className="text-sm font-semibold text-crimson-ink">
            Do not sell: {keep.map((i) => `${i.count} × ${i.item}`).join(', ')}
          </span>
        )}
        <Disclosure label="Recipe" open={open} onToggle={setOpen}>
          <ul className="flex flex-col gap-2 text-[15px]">
            {recipe.ingredients.map((i) => {
              const hunted = i.legendary ? Object.hasOwn(state.checks, i.legendary) : null;
              return (
                <li key={i.item} className="flex flex-col">
                  <span>
                    <b className="font-semibold">
                      {i.count} × {i.item}
                    </b>{' '}
                    <Chip tone={i.kind === 'jewellery' || i.kind === 'valuable' ? 'alert' : i.kind === 'legendary' ? 'brass' : 'plain'}>
                      {INGREDIENT_LABEL[i.kind]}
                    </Chip>
                  </span>
                  {i.where && <span className="text-sm text-mute">{i.where}</span>}
                  {hunted !== null && (
                    <span className={`text-sm ${hunted ? 'text-sage' : 'text-mute'}`}>
                      {hunted ? 'Legendary hunted (ticked in 100%)' : 'Legendary not ticked yet in 100%'}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="text-sm text-mute">Price at the Fence: ${recipe.price}</p>
          {recipe.note && <p className="text-sm text-mute">{recipe.note}</p>}
        </Disclosure>
      </div>
    </li>
  );
}

function List({ title, items, tone = 'plain' }: { title: string; items: readonly ReactNode[]; tone?: 'plain' | 'alert' }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h4 className={`text-[15px] font-semibold italic ${tone === 'alert' ? 'text-crimson-ink' : 'text-mute'}`}>{title}</h4>
      <ul className="list-disc pl-5 text-[15px] text-paper">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </div>
  );
}

/** The clean-kill matrix as stacked rows: no table, so nothing scrolls sideways at 390 px. */
function CleanKill() {
  return (
    <Card>
      <SectionTitle>Clean-kill weapon matrix</SectionTitle>
      <p className="-mt-2 mb-3 text-[15px] text-mute">
        A perfect pelt needs a three-star animal, the right weapon and one clean shot (head or heart). Study the animal with
        binoculars first.
      </p>
      <ul className="flex flex-col gap-4">
        {CLEAN_KILL.map((row) => (
          <li key={row.size} className="border-t border-line pt-3 first:border-t-0 first:pt-0">
            <h3 className="text-[19px] leading-tight font-semibold">{row.label}</h3>
            <p className="text-sm text-mute">For example: {row.examples.join(', ')}</p>
            <div className="mt-2 flex flex-col gap-2">
              <List
                title="Use"
                items={row.best.map((b) => (
                  <>
                    <b className="font-semibold text-ink">{b.weapon}</b> with {b.ammo}
                    {b.note ? `. ${b.note}` : ''}
                  </>
                ))}
              />
              <List title="Avoid" tone="alert" items={row.avoid} />
              <List title="Tips" items={row.tips} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Opens a section when a jump points at one of its rows. */
function useOpenOnFocus(prefix: string): [boolean, (open: boolean) => void] {
  const { focus } = useFocus();
  const [open, setOpen] = useState(false);
  const wanted = focus?.view === 'hunt' && focus.key.startsWith(prefix);
  useEffect(() => {
    if (wanted) setOpen(true);
  }, [wanted]);
  return [open, setOpen];
}

function AnimalRow({ animal }: { animal: Animal }) {
  const ref = useFocusTarget<HTMLLIElement>('hunt', `animal:${animal.id}`);
  return (
    <li ref={ref} tabIndex={-1} className="flex flex-col gap-0.5">
      <span className="flex flex-wrap items-center gap-2">
        <b className="font-semibold">{animal.name}</b>
        <Chip>{SIZE_LABEL[animal.size]}</Chip>
      </span>
      <span className="text-[15px] text-paper">{animal.where}</span>
      {(animal.tips ?? []).map((t, i) => (
        <span key={i} className="text-sm text-mute">
          {t}
        </span>
      ))}
      <MapButton animal={animal} />
    </li>
  );
}

function Animals({ companion }: { companion: Companion }) {
  const [open, setOpen] = useOpenOnFocus('animal:');
  const animals = ANIMALS.filter((a) => isChapterOpen(companion.state.unlocked, a.unlock));
  if (animals.length === 0) return null;
  return (
    <Card>
      <SectionTitle>Where to find them</SectionTitle>
      <Disclosure label={`Animals for satchels (${animals.length})`} open={open} onToggle={setOpen}>
        <ul className="flex flex-col gap-3">
          {animals.map((a) => (
            <AnimalRow key={a.id} animal={a} />
          ))}
        </ul>
      </Disclosure>
    </Card>
  );
}

function ServiceRow({ service }: { service: Service }) {
  const ref = useFocusTarget<HTMLLIElement>('hunt', `service:${service.id}`);
  const { jump } = useFocus();
  return (
    <li ref={ref} tabIndex={-1} className="flex flex-col gap-0.5">
      <span className="flex flex-wrap items-center gap-2">
        <b className="font-semibold">{service.name}</b>
        <Chip>{SERVICE_LABEL[service.kind]}</Chip>
      </span>
      {service.note && <span className="text-sm text-mute">{service.note}</span>}
      <button
        type="button"
        onClick={() => jump({ view: 'map', ...spotXY(service.spot) })}
        className="tap -ml-1 self-start rounded-lg px-1 text-sm font-semibold text-sky"
      >
        Show on map
      </button>
    </li>
  );
}

function Services({ companion }: { companion: Companion }) {
  const [open, setOpen] = useOpenOnFocus('service:');
  const services = SERVICES.filter((s) => isChapterOpen(companion.state.unlocked, s.unlock));
  if (services.length === 0) return null;
  return (
    <Card>
      <SectionTitle>Trappers, fences &amp; butchers</SectionTitle>
      <Disclosure label={`Where to sell and craft (${services.length})`} open={open} onToggle={setOpen}>
        <ul className="flex flex-col gap-3">
          {services.map((s) => (
            <ServiceRow key={s.id} service={s} />
          ))}
        </ul>
      </Disclosure>
    </Card>
  );
}
