import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { FLASH, INSTAGRAM } from '../data/content';
import { lockScroll, scrollToId, unlockScroll } from '../lib/scroll';
import { useLang, useT } from '../lib/i18n';
import { Ink, Star } from './Primitives';

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang" role="group" aria-label="Language / 언어">
      <button className={lang === 'ko' ? 'is-on' : ''} aria-pressed={lang === 'ko'} onClick={() => setLang('ko')}>
        KO
      </button>
      <button className={lang === 'en' ? 'is-on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
        EN
      </button>
    </div>
  );
}

const EASE = [0.76, 0, 0.24, 1] as const;

/* ───────────────────────── Loader ───────────────────────── */

const FIGURE = [
  'M113 46 a13 13 0 1 1 -26 0 a13 13 0 1 1 26 0',
  'M100 60 C 101 82, 98 100, 102 122',
  'M66 74 C 80 82, 92 86, 100 82 C 112 76, 122 66, 132 52',
  'M102 122 C 93 138, 85 152, 72 168',
  'M102 122 C 113 136, 125 144, 140 152',
];

export function Loader({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    lockScroll();
    const dur = reduce ? 200 : 1900;
    const start = performance.now();
    let raf = 0;
    let to = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else to = window.setTimeout(onDone, reduce ? 0 : 280);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(to);
      unlockScroll();
    };
  }, [onDone, reduce]);

  return (
    <motion.div
      className="loader"
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 1, ease: EASE }}
    >
      <svg className="loader__figure boil" viewBox="40 20 120 165" aria-hidden>
        {FIGURE.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.55, delay: 0.1 + i * 0.26, ease: 'easeInOut' }}
          />
        ))}
        <motion.circle
          cx="146"
          cy="36"
          r="7"
          fill="var(--red)"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.55, type: 'spring', stiffness: 400, damping: 12 }}
        />
      </svg>
      <div className="loader__foot">
        <span>Ante — hand poke</span>
        <span className="loader__count">{String(n).padStart(3, '0')}</span>
      </div>
    </motion.div>
  );
}

/* ───────────────────────── Nav ───────────────────────── */

const LINKS = [
  { id: 'flash', label: 'Flash', ko: '도안' },
  { id: 'works', label: 'Works', ko: '작업' },
  { id: 'about', label: 'About', ko: '소개' },
  { id: 'process', label: 'Process', ko: '과정' },
  { id: 'faq', label: 'FAQ', ko: '자주 묻는 질문' },
];

export function Nav() {
  const t = useT();
  const { lang } = useLang();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const last = useRef(0);

  useMotionValueEvent(scrollY, 'change', (y) => {
    setSolid(y > 40);
    if (open) return;
    setHidden(y > last.current && y > 300);
    last.current = y;
  });

  useEffect(() => {
    if (!open) return;
    lockScroll();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => {
      unlockScroll();
      window.removeEventListener('keydown', esc);
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    // let the menu close before scrolling so the scroll lock is released
    setTimeout(() => scrollToId(id), open ? 420 : 0);
  };

  return (
    <>
      <motion.header
        className={`nav ${solid ? 'is-solid' : ''} ${open ? 'is-open' : ''}`}
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.3, 0.7, 0.2, 1] }}
      >
        <button className="nav__logo" onClick={() => go('top')} aria-label={t('Ante, 맨 위로', 'Ante, back to top')}>
          Ante<i />
        </button>
        <nav className="nav__links" aria-label={t('주요 메뉴', 'Main menu')}>
          {LINKS.map((l) => (
            <button key={l.id} onClick={() => go(l.id)}>
              {l.label}
            </button>
          ))}
        </nav>
        <LangToggle />
        <button className="nav__cta" onClick={() => go('booking')}>
          {t('예약하기', 'Book now')}
        </button>
        <button
          className="nav__burger"
          aria-label={open ? t('메뉴 닫기', 'Close menu') : t('메뉴 열기', 'Open menu')}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 36px) 34px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 36px) 34px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 36px) 34px)' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <ul>
              {[...LINKS, { id: 'booking', label: 'Booking', ko: '예약' }].map((l, i) => (
                <motion.li
                  key={l.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.2, 0.7, 0.1, 1] }}
                >
                  <button onClick={() => go(l.id)}>
                    <small>0{i + 1}</small>
                    {l.label}
                    {lang === 'ko' && <em>{l.ko}</em>}
                  </button>
                </motion.li>
              ))}
            </ul>
            <div className="menu__foot">
              <a href={INSTAGRAM.url} target="_blank" rel="noreferrer">
                Instagram {INSTAGRAM.handle}
              </a>
              <span>Poetic Primitivism</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const artY = useTransform(scrollYProgress, [0, 1], ['0%', '-28%']);
  const wordY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // the drawing leans towards the pointer
  const mx = useSpring(0, { stiffness: 60, damping: 18 });
  const my = useSpring(0, { stiffness: 60, damping: 18 });
  const rot = useTransform(mx, [-1, 1], [-5, 5]);
  const tx = useTransform(mx, [-1, 1], ['-2.5%', '2.5%']);
  const ty = useTransform(my, [-1, 1], ['-2%', '2%']);

  useEffect(() => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [mx, my, reduce]);

  const t = useT();
  const hero = FLASH.find((f) => f.id === 'f04')!;

  return (
    <section className="hero" id="top" ref={ref}>
      <motion.div className="hero__meta" style={{ opacity: fade }}>
        <span>Hand-poke tattoo</span>
        <span>Seoul — by appointment</span>
        <span className="hide-sm">Est. 2026 · Vol. 01</span>
      </motion.div>

      <motion.div className="hero__art" style={{ y: artY }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.92, rotate: -6 }}
          animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
          transition={{ duration: 1.6, ease: [0.2, 0.7, 0.1, 1], delay: 0.35 }}
        >
          <motion.div style={{ rotate: rot, x: tx, y: ty }}>
            <div className="hero__float">
              <Ink id={hero.id} ratio={hero.ratio} size={1200} className="boil" label={t('잠자리 두 마리에 매달려 나는 사람 도안', 'Drawing of a person carried by two dragonflies')} />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.h1 className="hero__word" style={{ y: wordY }} aria-label="Ante">
        {'Ante'.split('').map((c, i) => (
          <span key={i} className="hero__char">
            <motion.span
              initial={{ y: '110%' }}
              animate={ready ? { y: '0%' } : undefined}
              transition={{ duration: 1.3, delay: 0.1 + i * 0.08, ease: [0.2, 0.8, 0.1, 1] }}
            >
              {c}
            </motion.span>
          </span>
        ))}
        <motion.i
          className="hero__dot"
          initial={{ scale: 0 }}
          animate={ready ? { scale: 1 } : undefined}
          transition={{ delay: 0.9, type: 'spring', stiffness: 380, damping: 11 }}
        />
      </motion.h1>

      <motion.div
        className="hero__bottom"
        initial={{ opacity: 0, y: 20 }}
        animate={ready ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 1, delay: 0.8 }}
      >
        <p className="hero__lede">
          {t('단순한 그림으로,', 'Complex stories,')}
          <br />
          {t('복잡한 이야기를.', 'through simple drawings.')}
        </p>
        <Rotator />
        <button className="badge" onClick={() => scrollToId('flash')} data-cursor="Flash" aria-label={t('도안 보러 가기', 'See the flash designs')}>
          <svg viewBox="0 0 120 120" aria-hidden>
            <defs>
              <path id="badge-c" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" />
            </defs>
            <text>
              <textPath href="#badge-c">{t('POETIC PRIMITIVISM · 시적 원시주의 ·', 'POETIC PRIMITIVISM · HAND-POKE · SEOUL ·')}</textPath>
            </text>
          </svg>
          <span className="badge__arrow">↓</span>
        </button>
      </motion.div>
    </section>
  );
}

function Rotator() {
  const t = useT();
  const { lang } = useLang();
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % FLASH.length), 3200);
    return () => clearInterval(id);
  }, []);
  const p = FLASH[i];
  return (
    <div className="rotator" aria-live="polite">
      <Star className="rotator__star" />
      <AnimatePresence mode="wait">
        <motion.p
          key={i}
          initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
          transition={{ duration: 0.6 }}
        >
          <em>{t(p.ko)}</em> {lang === 'ko' && <span className="rotator__en">{p.title}</span>}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
