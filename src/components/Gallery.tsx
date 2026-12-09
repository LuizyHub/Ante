import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useIsPresent, useScroll, useSpring, useTransform } from 'motion/react';
import { FLASH, WORKS, img, placeholders, type Flash, type Work } from '../data/content';
import { useMedia, won } from '../lib/hooks';
import { lockScroll, unlockScroll } from '../lib/scroll';
import { useLang, useT } from '../lib/i18n';
import { Ink, Label, Reveal } from './Primitives';

/* ───────────────────────── shared modal shell ───────────────────────── */

function useModalKeys(onClose: () => void, onPrev: () => void, onNext: () => void) {
  // hold the page still while open; let go the moment the exit animation starts,
  // so "book this" can scroll the page while the sheet is still fading out
  const present = useIsPresent();
  const locked = useRef(false);
  useEffect(() => {
    if (present && !locked.current) {
      lockScroll();
      locked.current = true;
    }
    if (!present && locked.current) {
      unlockScroll();
      locked.current = false;
    }
  }, [present]);
  useEffect(
    () => () => {
      if (locked.current) unlockScroll();
      locked.current = false;
    },
    [],
  );
  useEffect(() => {
    if (!present) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose, onPrev, onNext, present]);
}

/** Horizontal swipe on touch screens. */
function useSwipe(onPrev: () => void, onNext: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.x;
      const dy = e.changedTouches[0].clientY - start.current.y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) (dx < 0 ? onNext : onPrev)();
      start.current = null;
    },
  };
}

/* ───────────────────────── Flash ───────────────────────── */

export function FlashSection({ onBook }: { onBook: (id: string) => void }) {
  const t = useT();
  const { lang } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="flash section" id="flash" aria-labelledby="flash-title">
      <div className="wrap">
        <div className="flash__head">
          <div>
            <Label>Flash — 03</Label>
            <Reveal as="h2" className="display display--huge">
              <span id="flash-title">Flash</span>
            </Reveal>
          </div>
          <Reveal className="flash__intro" delay={0.1}>
            <p>
              {lang === 'ko' ? (
                <>
                  크라프트지 위에 펜으로 그린 도안들. 모든 플래시는 <strong>단 한 사람에게만</strong> 새겨지는 원오프(one-off)
                  작업이에요. 마음에 드는 그림을 눌러 이야기를 읽어보세요.
                </>
              ) : (
                <>
                  Designs drawn in pen on kraft paper. Every flash is a one-off, tattooed on <strong>one person only</strong>.
                  Tap a drawing to read its story.
                </>
              )}
            </p>
            <div className="flash__legend">
              <span>
                <i className="dot dot--on" /> {t('예약 가능', 'Available')}
              </span>
              <span>
                <i className="dot" /> {t('예약 마감', 'Reserved')}
              </span>
              <span>Sheet Vol.1 — 2026</span>
            </div>
          </Reveal>
        </div>

        <div className="flash__grid">
          {FLASH.map((f, i) => (
            <Reveal key={f.id} delay={(i % 3) * 0.08} className={`flash__cell flash__cell--${i + 1}`}>
              <button className="fcard" onClick={() => setOpen(i)} data-cursor="Read" aria-label={lang === 'ko' ? `${f.title} — ${f.ko} 자세히 보기` : `${f.title} — read more`}>
                <span className="fcard__paper">
                  <span className="fcard__no">No.{f.no}</span>
                  <Ink id={f.id} ratio={f.ratio} className="fcard__ink" />
                  {f.status === 'reserved' && <span className="fcard__stamp">Reserved</span>}
                </span>
                <span className="fcard__meta">
                  <span className="fcard__title">
                    <i className={`dot ${f.status === 'available' ? 'dot--on' : ''}`} />
                    {f.title}
                  </span>
                  {lang === 'ko' && <span className="fcard__ko">{f.ko}</span>}
                  <span className="fcard__spec">
                    <span>{f.size}</span>
                    <span>{won(f.price)}</span>
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
          <Reveal delay={0.16} className="flash__cell flash__cell--custom">
            <button className="fcard fcard--custom" onClick={() => onBook('custom')} data-cursor="Book">
              <span className="fcard__custom-inner">
                <Label>Custom</Label>
                <strong>
                  {t('당신의 이야기로', 'Drawn new')}
                  <br />
                  {t('새로 그립니다', 'from your story')}
                </strong>
                <span>
                  {t(
                    '슬픔과 기쁨이 섞인 이야기, 아직 이름 붙이지 못한 감정. 대화에서 시작하는 커스텀 도안.',
                    'A story mixed with sadness and joy, a feeling you haven’t named yet. A custom design that starts with a conversation.',
                  )}
                </span>
                <span className="fcard__arrow">{t('커스텀 문의 →', 'Ask about custom →')}</span>
              </span>
            </button>
          </Reveal>
        </div>
      </div>

      <AnimatePresence>
        {open !== null && (
          <FlashModal
            index={open}
            setIndex={setOpen}
            onBook={(id) => {
              setOpen(null);
              onBook(id);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

function FlashModal({
  index,
  setIndex,
  onBook,
}: {
  index: number;
  setIndex: (i: number | null) => void;
  onBook: (id: string) => void;
}) {
  const t = useT();
  const { lang } = useLang();
  const f: Flash = FLASH[index];
  const [view, setView] = useState<'ink' | 'paper'>('ink');
  const close = useCallback(() => setIndex(null), [setIndex]);
  const prev = useCallback(() => setIndex((index - 1 + FLASH.length) % FLASH.length), [index, setIndex]);
  const next = useCallback(() => setIndex((index + 1) % FLASH.length), [index, setIndex]);
  useModalKeys(close, prev, next);
  const swipe = useSwipe(prev, next);

  return (
    <motion.div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ko' ? `${f.title} 도안` : f.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      onClick={close}
    >
      <motion.div
        className="modal__sheet fmodal"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.1, 1] }}
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        {...swipe}
      >
        <button className="modal__close" onClick={close} aria-label={t('닫기', 'Close')}>
          ×
        </button>

        <div className="fmodal__visual">
          <div className="fmodal__toggle" role="tablist" aria-label={t('보기 방식', 'View')}>
            <button role="tab" aria-selected={view === 'ink'} onClick={() => setView('ink')}>
              Ink
            </button>
            <button role="tab" aria-selected={view === 'paper'} onClick={() => setView('paper')}>
              {t('원본 스케치', 'Original sketch')}
            </button>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={f.id + view}
              className={`fmodal__frame fmodal__frame--${view}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.4 }}
            >
              {view === 'ink' ? (
                <Ink id={f.id} ratio={f.ratio} size={1200} className="fmodal__ink boil" label={f.title} />
              ) : (
                <img
                  src={img(`flash/${f.id}-paper-1600.webp`)}
                  srcSet={`${img(`flash/${f.id}-paper-800.webp`)} 800w, ${img(`flash/${f.id}-paper-1600.webp`)} 1600w`}
                  sizes="(min-width: 900px) 50vw, 100vw"
                  alt={lang === 'ko' ? `${f.title} 원본 스케치 사진` : `${f.title} — photo of the original sketch`}
                  style={{ backgroundImage: `url(${placeholders[`${f.id}-paper`]})` }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="fmodal__info">
          <div className="fmodal__top">
            <Label>
              Flash No.{f.no} / 0{FLASH.length}
            </Label>
            <span className={`status ${f.status === 'available' ? 'status--on' : ''}`}>
              {f.status === 'available' ? 'Available' : 'Reserved'}
            </span>
          </div>
          <h3 className="fmodal__title">{f.title}</h3>
          {lang === 'ko' && <p className="fmodal__ko">{f.ko}</p>}
          <p className="fmodal__story">{t(f.story)}</p>
          <dl className="specs">
            <div>
              <dt>{t('크기', 'Size')}</dt>
              <dd>{f.size}</dd>
            </div>
            <div>
              <dt>{t('소요 시간', 'Time')}</dt>
              <dd>{t(f.hours)}</dd>
            </div>
            <div>
              <dt>{t('가격', 'Price')}</dt>
              <dd>{won(f.price)}</dd>
            </div>
            <div>
              <dt>{t('키워드', 'Keywords')}</dt>
              <dd>{f.tags.join(' · ')}</dd>
            </div>
          </dl>
          {f.status === 'available' ? (
            <button className="btn btn--red" onClick={() => onBook(f.id)}>
              {t('이 도안으로 예약하기 →', 'Book this design →')}
            </button>
          ) : (
            <button className="btn btn--ghost" onClick={() => onBook('custom')}>
              {t('예약 마감 — 비슷한 커스텀 문의하기', 'Reserved — ask about a similar custom piece')}
            </button>
          )}
          <div className="fmodal__nav">
            <button onClick={prev} aria-label={t('이전 도안', 'Previous design')}>
              ← Prev
            </button>
            <span>
              {index + 1} / {FLASH.length}
            </span>
            <button onClick={next} aria-label={t('다음 도안', 'Next design')}>
              Next →
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ───────────────────────── Works ───────────────────────── */

function WorkImage({ w, sizes, eager = false }: { w: Work; sizes: string; eager?: boolean }) {
  const t = useT();
  const [loaded, setLoaded] = useState(false);
  return (
    <span className="wimg" style={{ backgroundImage: `url(${placeholders[w.id]})` }}>
      <img
        src={img(`work/${w.id}-1080.webp`)}
        srcSet={[640, 1080, 1600].map((s) => `${img(`work/${w.id}-${s}.webp`)} ${s}w`).join(', ')}
        sizes={sizes}
        alt={t(`${w.title} — ${w.placement}에 새긴 타투`, `${w.title} — tattoo on the ${t(w.placement).toLowerCase()}`)}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={loaded ? 'is-loaded' : ''}
      />
    </span>
  );
}

function WorkCard({ w, onOpen }: { w: Work; onOpen: () => void }) {
  const t = useT();
  const { lang } = useLang();
  return (
    <article className="wcard">
      <button className="wcard__img" onClick={onOpen} data-cursor="View" aria-label={t(`${w.title} 크게 보기`, `View ${w.title} larger`)}>
        <WorkImage w={w} sizes="(min-width: 900px) 40vh, 90vw" />
        <span className="wcard__tag">{w.note}</span>
      </button>
      <div className="wcard__meta">
        <span className="wcard__no">{w.no}</span>
        <div>
          <h3>
            {w.title} {lang === 'ko' && <em>{w.ko}</em>}
          </h3>
          <p className="wcard__spec">
            {t(w.placement)} · {w.duration}
            {w.color ? ' · Red' : ''}
          </p>
        </div>
      </div>
      <p className="wcard__cap">{t(w.caption)}</p>
    </article>
  );
}

export function Works() {
  const t = useT();
  const desktop = useMedia('(min-width: 900px)');
  const [open, setOpen] = useState<number | null>(null);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);

  useLayoutEffect(() => {
    if (!desktop || !track.current) return;
    const measure = () => setDist(Math.max(0, track.current!.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [desktop]);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const raw = useTransform(scrollYProgress, (v) => -v * dist);
  const x = useSpring(raw, { stiffness: 120, damping: 30, mass: 0.4 });
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const intro = (
    <div className="works__intro">
      <Label light>Works — 04</Label>
      <h2 className="display display--light display--huge" id="works-title">
        Skin
      </h2>
      <p>
        {t(
          '종이 위의 선이 사람의 몸으로 옮겨간 뒤. 피부의 결과 움직임을 따라, 그림은 조금씩 다른 이야기가 됩니다.',
          'Once the line on paper moves onto a body, it follows the grain and motion of skin — and the drawing becomes a slightly different story.',
        )}
      </p>
      {desktop && <span className="works__hint">Scroll →</span>}
    </div>
  );

  return (
    <section
      ref={section}
      className={`works section--dark ${desktop ? 'works--pinned' : ''}`}
      id="works"
      aria-labelledby="works-title"
      style={desktop ? { height: `calc(100vh + ${dist}px)` } : undefined}
    >
      {desktop ? (
        <div className="works__sticky">
          <motion.div className="works__track" ref={track} style={{ x }}>
            {intro}
            {WORKS.map((w, i) => (
              <WorkCard key={w.id} w={w} onOpen={() => setOpen(i)} />
            ))}
            <div className="works__end">
              <p>
                {t('더 많은 작업은', 'More work')}
                <br />
                {t('인스타그램에서.', 'on Instagram.')}
              </p>
            </div>
          </motion.div>
          <div className="works__progress">
            <motion.span style={{ scaleX: bar }} />
          </div>
        </div>
      ) : (
        <div className="wrap works__stack">
          {intro}
          {WORKS.map((w, i) => (
            <Reveal key={w.id}>
              <WorkCard w={w} onOpen={() => setOpen(i)} />
            </Reveal>
          ))}
        </div>
      )}

      <AnimatePresence>{open !== null && <WorkModal index={open} setIndex={setOpen} />}</AnimatePresence>
    </section>
  );
}

function WorkModal({ index, setIndex }: { index: number; setIndex: (i: number | null) => void }) {
  const t = useT();
  const { lang } = useLang();
  const w = WORKS[index];
  const close = useCallback(() => setIndex(null), [setIndex]);
  const prev = useCallback(() => setIndex((index - 1 + WORKS.length) % WORKS.length), [index, setIndex]);
  const next = useCallback(() => setIndex((index + 1) % WORKS.length), [index, setIndex]);
  useModalKeys(close, prev, next);
  const swipe = useSwipe(prev, next);
  return (
    <motion.div
      className="modal modal--dark"
      role="dialog"
      aria-modal="true"
      aria-label={w.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={close}
      {...swipe}
    >
      <button className="modal__close modal__close--light" onClick={close} aria-label={t('닫기', 'Close')}>
        ×
      </button>
      <div className="wmodal" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence mode="wait">
          <motion.div
            key={w.id}
            className="wmodal__img"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.4, ease: [0.2, 0.8, 0.1, 1] }}
          >
            <WorkImage w={w} sizes="(min-width: 900px) 60vh, 100vw" eager />
          </motion.div>
        </AnimatePresence>
        <div className="wmodal__info">
          <Label light>
            Work {w.no} / 0{WORKS.length}
          </Label>
          <h3>
            {w.title} {lang === 'ko' && <em>{w.ko}</em>}
          </h3>
          <p>{t(w.caption)}</p>
          <dl className="specs specs--light">
            <div>
              <dt>{t('부위', 'Placement')}</dt>
              <dd>{t(w.placement)}</dd>
            </div>
            <div>
              <dt>{t('시간', 'Time')}</dt>
              <dd>{w.duration}</dd>
            </div>
            <div>
              <dt>{t('상태', 'Status')}</dt>
              <dd>{w.note}</dd>
            </div>
          </dl>
          <div className="fmodal__nav fmodal__nav--light">
            <button onClick={prev}>← Prev</button>
            <span>
              {index + 1} / {WORKS.length}
            </span>
            <button onClick={next}>Next →</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

