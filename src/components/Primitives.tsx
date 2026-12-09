import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { img } from '../data/content';

/** Shared SVG filters. `boil-*` jitter edges like a hand-drawn animation frame. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        {[0, 1, 2].map((i) => (
          <filter id={`boil-${i}`} key={i} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed={i * 11 + 2} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </defs>
    </svg>
  );
}

/** Paper grain over the whole page. */
export function Grain() {
  return <div className="grain" aria-hidden />;
}

/**
 * A drawing cut out of its paper. Rendered as a CSS mask so the ink can be
 * recoloured (it bleeds vermilion on hover).
 */
export function Ink({
  id,
  ratio,
  size = 600,
  className = '',
  label,
  style,
}: {
  id: string;
  ratio: number;
  size?: 600 | 1200;
  className?: string;
  label?: string;
  style?: CSSProperties;
}) {
  const url = `url(${img(`flash/${id}-ink-${size}.webp`)})`;
  return (
    <div
      className={`ink ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ aspectRatio: String(ratio), WebkitMaskImage: url, maskImage: url, ...style }}
    />
  );
}

/** Words that rise out of a clipping mask when scrolled into view. */
export function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'span' | 'h2' | 'h3' | 'p';
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const reduce = useReducedMotion();
  const M = motion[Tag] as typeof motion.div;
  return (
    <M
      ref={ref as never}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 1, delay, ease: [0.2, 0.7, 0.1, 1] }}
    >
      {children}
    </M>
  );
}

/** Small mono label with a hand-poked dot. */
export function Label({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <span className={`label ${light ? 'label--light' : ''}`}>{children}</span>;
}

/** Custom ink-dot cursor for mouse users. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setEnabled(mq.matches);
    if (!mq.matches) return;
    document.documentElement.classList.add('has-cursor');
    let x = -100,
      y = -100,
      cx = -100,
      cy = -100,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor], a, button, input, textarea, label');
      if (!t) setLabel(null);
      else setLabel(t.dataset.cursor ?? '');
    };
    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      if (dot.current) dot.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const leave = () => setLabel(null);
    window.addEventListener('pointermove', move);
    document.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  if (!enabled) return null;
  return (
    <div ref={dot} className="cursor" aria-hidden>
      <div className={`cursor__body ${label !== null ? 'is-hover' : ''} ${label ? 'has-label' : ''}`}>
        {label ? <span>{label}</span> : null}
      </div>
    </div>
  );
}

/** A tiny asterisk-star, drawn by hand-ish. */
export function Star({ className = '' }: { className?: string }) {
  return (
    <svg className={`star ${className}`} viewBox="0 0 40 40" aria-hidden>
      <path
        d="M20 3 C21 12 22 16 20 37 M4 19 C13 20 25 20 37 21 M8 8 C16 16 24 24 32 33 M32 7 C25 15 16 25 8 33"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
