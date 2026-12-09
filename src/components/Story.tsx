import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { FLASH, KEYWORDS, LINEAGE, MOVEMENTS, TRAITS } from '../data/content';
import { Ink, Label, Reveal, Star } from './Primitives';

/* ───────────────────────── Manifesto ───────────────────────── */

const MANIFESTO: { w: string; em?: boolean }[] = [
  { w: '기술적으로' },
  { w: '복잡한' },
  { w: '그림으로' },
  { w: '단순한' },
  { w: '이야기를' },
  { w: '하는' },
  { w: '대신,' },
  { w: '단순한', em: true },
  { w: '그림으로', em: true },
  { w: '복잡한', em: true },
  { w: '이야기를', em: true },
  { w: '합니다.' },
];

function Word({ w, em, progress, i, n }: { w: string; em?: boolean; progress: MotionValue<number>; i: number; n: number }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.12, 1]);
  const y = useTransform(progress, [i / n, (i + 1) / n], [8, 0]);
  return (
    <motion.span className={em ? 'em' : undefined} style={{ opacity, y }}>
      {w}{' '}
    </motion.span>
  );
}

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  return (
    <section className="manifesto section" aria-labelledby="manifesto-title">
      <div className="wrap">
        <Label>Manifesto — 01</Label>
        <h2 id="manifesto-title" className="sr-only">
          작업 선언
        </h2>
        <div ref={ref} className="manifesto__text">
          {MANIFESTO.map((m, i) => (
            <Word key={i} {...m} progress={scrollYProgress} i={i} n={MANIFESTO.length} />
          ))}
        </div>
        <div className="manifesto__cols">
          <Reveal as="p">
            원초적인 형태와 유기적인 선을 기반으로 인간의 감정과 존재에 관한 이야기를 새깁니다. 단순화된 인물과 상징,
            민속적 문양, 초현실적인 장면을 활용하며 핸드포크 특유의 불규칙하고 아날로그적인 질감을 추구합니다.
          </Reveal>
          <Reveal as="p" delay={0.12}>
            정해진 의미를 전달하기보다는, 보는 사람이 각자의 경험으로 해석하고 질문할 수 있는 그림을 지향합니다. 그림은
            단순하지만, 그 안에 담긴 질문은 단순하지 않으니까요.
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Paradox ───────────────────────── */

export function Paradox() {
  return (
    <section className="paradox section section--dark" aria-labelledby="paradox-title">
      <div className="wrap">
        <div className="paradox__head">
          <Label light>Influences — 02</Label>
          <Reveal as="h2" className="display display--light">
            <span id="paradox-title">
              여섯 갈래의 <em>뿌리.</em>
            </span>
          </Reveal>
          <Reveal as="p" className="paradox__sub" delay={0.1}>
            Ante의 단순한 선 뒤에는 오래된 미술의 흐름들이 있습니다. 원시, 순수, 상징, 초현실, 민속, 실존. 여섯 개의
            사조가 한 장의 도안 안에서 만납니다. <span className="hint">카드를 눌러 뜻을 확인해 보세요.</span>
          </Reveal>
        </div>
        <div className="paradox__grid">
          {MOVEMENTS.map((m, i) => (
            <FlipCard key={m.en} i={i} {...m} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FlipCard({ en, ko, mean, i }: { en: string; ko: string; mean: string; i: number }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <Reveal delay={(i % 3) * 0.08}>
      <button
        className={`flip ${flipped ? 'is-flipped' : ''}`}
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={`${ko} ${en}`}
        data-cursor="Turn"
      >
        <span className="flip__inner">
          <span className="flip__face flip__front">
            <small>0{i + 1} / 06</small>
            <strong>{ko}</strong>
            <span className="flip__en">{en}</span>
            <span className="flip__turn">↻</span>
          </span>
          <span className="flip__face flip__back">
            <small>{en}</small>
            <strong>{ko}</strong>
            <span className="flip__mean">{mean}</span>
            <span className="flip__turn">↺</span>
          </span>
        </span>
      </button>
    </Reveal>
  );
}

/* ───────────────────────── About ───────────────────────── */

export function About() {
  const ladder = FLASH.find((f) => f.id === 'f05')!;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['10%', '-10%']);
  return (
    <section className="about section" id="about" aria-labelledby="about-title">
      <div className="wrap about__grid">
        <div className="about__left">
          <Label>About — 05</Label>
          <Reveal as="h2" className="display">
            <span id="about-title">
              Poetic
              <br />
              <em>Primitivism</em>
            </span>
          </Reveal>
          <Reveal as="p" className="about__ko" delay={0.1}>
            시적 원시주의
          </Reveal>
          <div className="about__art" ref={ref}>
            <motion.div style={{ y }}>
              <Ink id={ladder.id} ratio={ladder.ratio} className="about__ink" label="사다리를 잡아주는 사람 도안" />
            </motion.div>
          </div>
        </div>

        <div className="about__right">
          <Reveal as="p" className="about__lead">
            미니멀한 핸드포크 타투라기보다, 원초적인 조형 언어로 인간의 감정과 철학을 이야기하는{' '}
            <em>상징주의적 작업</em>에 가깝습니다.
          </Reveal>

          <ol className="traits">
            {TRAITS.map((t, i) => (
              <Reveal as="div" key={t.t} delay={i * 0.05} className="traits__row">
                <span className="traits__no">0{i + 1}</span>
                <div>
                  <h3>
                    {t.t} <small>{t.en}</small>
                  </h3>
                  <p>{t.d}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <div className="lineage">
            <div className="lineage__head">
              <Label>Lineage — 미술 사조</Label>
              <span className="lineage__count">08</span>
            </div>
            <ul>
              {LINEAGE.map((l, i) => (
                <Reveal as="div" key={l.name} delay={i * 0.04} className="lineage__row">
                  <span className="lineage__name">{l.name}</span>
                  <span className="lineage__ko">{l.ko}</span>
                  <span className="lineage__link">{l.link}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Marquee ───────────────────────── */

export function Marquee() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-30%', '0%']);
  const row = [...KEYWORDS, ...KEYWORDS];
  return (
    <section className="marquee" ref={ref} aria-label="핵심 키워드">
      <motion.div className="marquee__row" style={{ x: x1 }}>
        {row.map((k, i) => (
          <span key={i}>
            {k}
            <Star />
          </span>
        ))}
      </motion.div>
      <motion.div className="marquee__row marquee__row--alt" style={{ x: x2 }}>
        {[...row].reverse().map((k, i) => (
          <span key={i}>
            {k}
            <Star />
          </span>
        ))}
      </motion.div>
    </section>
  );
}
