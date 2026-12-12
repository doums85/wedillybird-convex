'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import {
  BudgetPanel,
  DEMO,
  DayOfCard,
  Panel,
  RepliesPanel,
  SeatingPanel,
  Stat,
  TasksPanel,
  WhatsAppCard,
  repliedAt,
  useLoopStep,
} from './product-mocks';

const TABS = [
  'guests',
  'replies',
  'reminders',
  'seating',
  'planning',
  'budget',
  'dayOf',
  'photos',
] as const;
type Tab = (typeof TABS)[number];

const LIST = ['Aminata Diallo', 'Léa Girard', 'Tom Girard', 'Mamadou Keita', 'Sophie Arnaud'];

/**
 * Landing — visite des outils.
 *
 * Huit onglets, un par outil, chacun avec son écran de démonstration. La visite
 * avance seule toutes les 5 s jusqu'au premier clic, puis c'est le visiteur qui
 * choisit. Remplace les « 4 piliers » : la page montre tout le produit en
 * action, l'invitation n'est qu'un outil parmi les autres.
 *
 * Sur grand écran (et sans « réduire les animations »), la visite se joue au
 * défilement : la section reste collée à l'écran, chaque tranche de défilement
 * fait passer à l'outil suivant, avec un grand numéro, une barre de
 * progression et un changement d'écran en profondeur. Un clic sur un outil
 * fait défiler jusqu'à lui.
 */
export function LandingProductTour() {
  const t = useTranslations('Landing.tour');
  const tp = useTranslations('Landing.product');
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (min-height: 700px)');
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  const pinned = wide && !reduced;

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [scrollIdx, setScrollIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!pinned) return;
    setProgress(v);
    setScrollIdx(Math.min(TABS.length - 1, Math.max(0, Math.floor(v * TABS.length))));
  });

  const [picked, setPicked] = useState<Tab | null>(null);
  const auto = useLoopStep(TABS.length, 5000, picked === null && !pinned);
  const active: Tab = pinned ? TABS[scrollIdx]! : (picked ?? TABS[auto]!);
  const activeIdx = TABS.indexOf(active);

  function pick(tab: Tab) {
    const el = ref.current;
    if (!pinned || !el) {
      setPicked(tab);
      return;
    }
    const i = TABS.indexOf(tab);
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / TABS.length) * run, behavior: 'smooth' });
  }
  const step = useLoopStep(5, 1500);
  const replied = repliedAt(step);

  return (
    <section
      ref={ref}
      id="features"
      className={cn(
        'paper-grain relative bg-[color:var(--color-ivory-100)]',
        pinned ? 'h-[560vh]' : 'py-32',
      )}
    >
      <div
        className={cn(pinned && 'sticky top-0 flex h-[100svh] items-center overflow-hidden pt-16')}
      >
        {/* Grand numéro de l'outil, en fond */}
        {pinned ? (
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={active}
              aria-hidden
              initial={{ opacity: 0, y: 80, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -80, filter: 'blur(8px)' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-display pointer-events-none absolute right-[-2vw] bottom-[-6vh] leading-none text-[color:var(--color-gold-300)] italic select-none"
              style={{ fontSize: '42vh', letterSpacing: '-0.06em', opacity: 0.5 }}
            >
              {String(activeIdx + 1).padStart(2, '0')}
            </motion.span>
          </AnimatePresence>
        ) : null}
        <div className="container-page relative w-full">
          <span
            className={cn(
              'inline-block font-mono text-[11px] tracking-[0.32em] text-[color:var(--color-ink-500)] uppercase',
              pinned ? 'mb-4' : 'mb-10',
            )}
          >
            {t('chapter')}
          </span>
          <header className={cn('flex max-w-4xl flex-col', pinned ? 'mb-8 gap-3' : 'mb-16 gap-7')}>
            <span className="text-xs font-medium tracking-[0.24em] text-[color:var(--color-gold-700)] uppercase">
              {t('eyebrow')}
            </span>
            <h2
              className="font-display text-balance italic"
              style={{
                fontSize: pinned ? 'clamp(2rem, 3.6vw, 3rem)' : 'clamp(2.25rem, 5vw, 3.75rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.025em',
                color: 'var(--color-ink-900)',
              }}
            >
              {t('title')}
            </h2>
            <p
              className={cn(
                'max-w-2xl text-base leading-relaxed text-[color:var(--color-ink-700)] sm:text-lg',
                pinned && 'hidden',
              )}
            >
              {t('subtitle')}
            </p>
          </header>

          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div className="relative">
              {pinned ? (
                <span
                  aria-hidden
                  className="absolute top-0 bottom-0 -left-6 w-px bg-[color:var(--color-border)]"
                >
                  <span
                    className="absolute inset-x-0 top-0 origin-top bg-[color:var(--color-blush-600)]"
                    style={{ height: '100%', transform: `scaleY(${progress})` }}
                  />
                </span>
              ) : null}
              <div
                role="tablist"
                aria-label={t('eyebrow')}
                aria-orientation="vertical"
                className="flex snap-x gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0"
              >
                {TABS.map((tab, i) => {
                  const on = tab === active;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      id={`tour-tab-${tab}`}
                      aria-selected={on}
                      aria-controls="tour-panel"
                      onClick={() => pick(tab)}
                      className={cn(
                        'focus-ring shrink-0 snap-start rounded-full border px-4 py-2 text-left transition-colors lg:rounded-none lg:border-0 lg:border-b lg:px-0',
                        pinned ? 'lg:py-3' : 'lg:py-5',
                        on
                          ? 'border-[color:var(--color-ink-900)] bg-white lg:bg-transparent'
                          : 'border-[color:var(--color-border)] lg:hover:border-[color:var(--color-gold-500)]',
                      )}
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="hidden font-mono text-[10px] tracking-[0.24em] text-[color:var(--color-gold-700)] lg:inline">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={cn(
                            'lg:font-display text-sm whitespace-nowrap transition-[font-size,color] duration-500 lg:leading-tight lg:italic',
                            pinned
                              ? on
                                ? 'lg:text-[2.25rem]'
                                : 'lg:text-[1.35rem]'
                              : 'lg:text-[1.75rem]',
                            on
                              ? 'text-[color:var(--color-ink-900)]'
                              : 'text-[color:var(--color-ink-500)]',
                          )}
                        >
                          {t(`tabs.${tab}.name`)}
                        </span>
                      </span>
                      {on ? (
                        <span className="mt-2 hidden max-w-md pl-8 text-[15px] leading-relaxed text-[color:var(--color-ink-700)] lg:block">
                          {t(`tabs.${tab}.desc`)}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              id="tour-panel"
              role="tabpanel"
              aria-labelledby={`tour-tab-${active}`}
              className={cn(
                'relative min-h-[420px] rounded-[var(--radius-3xl)] border border-[color:var(--color-border)] bg-[color:var(--color-ivory-50)] p-5 shadow-[var(--shadow-lifted)] sm:p-8 lg:self-start',
                pinned ? 'lg:self-center' : 'lg:sticky lg:top-28',
              )}
              style={pinned ? { perspective: 1200 } : undefined}
            >
              <p className="mb-5 text-[15px] leading-relaxed text-[color:var(--color-ink-700)] lg:hidden">
                {t(`tabs.${active}.desc`)}
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  initial={
                    pinned
                      ? { opacity: 0, y: 40, rotateX: 10, scale: 0.97, filter: 'blur(6px)' }
                      : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1, filter: 'blur(0px)' }}
                  exit={
                    pinned
                      ? { opacity: 0, y: -30, rotateX: -8, scale: 0.98, filter: 'blur(6px)' }
                      : { opacity: 0, y: -8 }
                  }
                  transition={{ duration: pinned ? 0.45 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                  aria-hidden
                  className="grid gap-3"
                >
                  {active === 'guests' ? (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <Stat label={tp('stats.guests')} value={DEMO.guests} />
                        <Stat label={tp('stats.replied')} value={replied} />
                      </div>
                      <Panel title={t('panels.guestList')} aside={t('panels.shared')}>
                        <ul className="grid gap-2.5">
                          {LIST.map((name, i) => (
                            <li key={name} className="flex justify-between">
                              <span>{name}</span>
                              <span className="text-[color:var(--color-ink-500)]">
                                {t(`panels.groups.${i % 2 === 0 ? 'bride' : 'groom'}`)}
                              </span>
                            </li>
                          ))}
                          <li className="text-[color:var(--color-ink-500)]">{t('panels.more')}</li>
                        </ul>
                      </Panel>
                    </>
                  ) : null}
                  {active === 'replies' ? (
                    <>
                      <div className="grid grid-cols-3 gap-3">
                        <Stat label={tp('stats.replied')} value={replied} />
                        <Stat
                          label={tp('stats.toRemind')}
                          value={DEMO.guests - replied}
                          tone="gold"
                        />
                        <Stat label={t('panels.vegetarian')} value={11} />
                      </div>
                      <RepliesPanel step={step} />
                    </>
                  ) : null}
                  {active === 'reminders' ? (
                    <>
                      <Panel title={t('panels.noReply')} aside={String(DEMO.guests - replied)}>
                        <div className="rounded-xl bg-[color:var(--color-blush-700)] py-2.5 text-center text-sm font-medium text-white">
                          {t('panels.remindAll')}
                        </div>
                        <ul className="mt-3 grid gap-1.5 text-[color:var(--color-ink-500)]">
                          <li>{t('panels.remind7')}</li>
                          <li>{t('panels.remind1')}</li>
                        </ul>
                      </Panel>
                      <WhatsAppCard className="shadow-none" />
                    </>
                  ) : null}
                  {active === 'seating' ? <SeatingPanel step={step} /> : null}
                  {active === 'planning' ? (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <Stat label={t('panels.tasksDone')} value={31} />
                        <Stat label={tp('stats.lateTasks')} value={2} tone="blush" />
                      </div>
                      <TasksPanel />
                    </>
                  ) : null}
                  {active === 'budget' ? <BudgetPanel /> : null}
                  {active === 'dayOf' ? (
                    <>
                      <DayOfCard step={step} className="shadow-none" />
                      <Panel title={t('panels.lastScans')} aside={t('panels.offline')}>
                        <ul className="grid gap-2.5">
                          {LIST.slice(0, 3).map((name, i) => (
                            <li key={name} className="flex justify-between">
                              <span>{name}</span>
                              <span className="text-[color:var(--color-ink-500)] tabular-nums">
                                {t('panels.table', { n: i + 1 })}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </Panel>
                    </>
                  ) : null}
                  {active === 'photos' ? (
                    <Panel title={t('panels.gallery')} aside={t('panels.photoCount')}>
                      <div className="grid grid-cols-4 gap-2">
                        {Array.from({ length: 8 }, (_, i) => (
                          <div
                            key={i}
                            className="aspect-square rounded-lg"
                            style={{
                              background:
                                i % 3 === 0
                                  ? 'var(--color-blush-200)'
                                  : i % 3 === 1
                                    ? 'var(--color-champagne-200)'
                                    : 'var(--color-ivory-100)',
                            }}
                          />
                        ))}
                      </div>
                      <p className="mt-3 text-xs text-[color:var(--color-ink-500)]">
                        {t('panels.selfie')}
                      </p>
                    </Panel>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
