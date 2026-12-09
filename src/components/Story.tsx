import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { FLASH, KEYWORDS, LINEAGE, MOVEMENTS, TRAITS } from '../data/content';
import { useLang, useT } from '../lib/i18n';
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

const MANIFESTO_EN: { w: string; em?: boolean }[] = [
  ...'Instead of telling complex stories through technically complex drawings,'.split(' ').map((w) => ({ w })),
  ...'I tell complex stories through simple drawings.'.split(' ').map((w) => ({ w, em: true })),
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
  const t = useT();
  const { lang } = useLang();
  const words = lang === 'en' ? MANIFESTO_EN : MANIFESTO;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  return (
    <section className="manifesto section" aria-labelledby="manifesto-title">
      <div className="wrap">
        <Label>Manifesto — 01</Label>
        <h2 id="manifesto-title" className="sr-only">
          {t('작업 선언', 'Manifesto')}
        </h2>
        <div ref={ref} className="manifesto__text">
          {words.map((m, i) => (
            <Word key={`${lang}${i}`} {...m} progress={scrollYProgress} i={i} n={words.length} />
          ))}
        </div>
        <div className="manifesto__cols">
          <Reveal as="p">
            {t(
              '원초적인 형태와 유기적인 선을 기반으로 인간의 감정과 존재에 관한 이야기를 새깁니다. 단순화된 인물과 상징, 민속적 문양, 초현실적인 장면을 활용하며 핸드포크 특유의 불규칙하고 아날로그적인 질감을 추구합니다.',
              'Built on primal forms and organic lines, I tattoo stories about human feeling and existence. Using simplified figures and symbols, folk patterns and surreal scenes, I pursue the irregular, analog texture unique to hand-poke.',
            )}
          </Reveal>
          <Reveal as="p" delay={0.12}>
            {t(
              '정해진 의미를 전달하기보다는, 보는 사람이 각자의 경험으로 해석하고 질문할 수 있는 그림을 지향합니다. 그림은 단순하지만, 그 안에 담긴 질문은 단순하지 않으니까요.',
              'Rather than hand over a fixed meaning, I aim for pictures each viewer can read and question through their own experience. The drawing is simple, but the question inside it is not.',
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Paradox ───────────────────────── */

export function Paradox() {
  const t = useT();
  return (
    <section className="paradox section section--dark" aria-labelledby="paradox-title">
      <div className="wrap">
        <div className="paradox__head">
          <Label light>Influences — 02</Label>
          <Reveal as="h2" className="display display--light">
            <span id="paradox-title">
              {t('여섯 갈래의 ', 'Six ')}
              <em>{t('뿌리.', 'roots.')}</em>
            </span>
          </Reveal>
          <Reveal as="p" className="paradox__sub" delay={0.1}>
            {t(
              'Ante의 단순한 선 뒤에는 오래된 미술의 흐름들이 있습니다. 원시, 순수, 상징, 초현실, 민속, 실존. 여섯 개의 사조가 한 장의 도안 안에서 만납니다. ',
              'Behind Ante’s simple lines are old currents of art: the primitive, the naïve, the symbolic, the surreal, the folk, the existential. Six movements meet in a single drawing. ',
            )}
            <span className="hint">{t('카드를 눌러 뜻을 확인해 보세요.', 'Tap a card to see what it means.')}</span>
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
  const t = useT();
  const { lang } = useLang();
  const [flipped, setFlipped] = useState(false);
  return (
    <Reveal delay={(i % 3) * 0.08}>
      <button
        className={`flip ${flipped ? 'is-flipped' : ''}`}
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={lang === 'ko' ? `${ko} ${en}` : en}
        data-cursor="Turn"
      >
        <span className="flip__inner">
          <span className="flip__face flip__front">
            <small>0{i + 1} / 06</small>
            <strong>{lang === 'ko' ? ko : en}</strong>
            {lang === 'ko' && <span className="flip__en">{en}</span>}
            <span className="flip__turn">↻</span>
          </span>
          <span className="flip__face flip__back">
            <small>{en}</small>
            <strong>{lang === 'ko' ? ko : en}</strong>
            <span className="flip__mean">{t(mean)}</span>
            <span className="flip__turn">↺</span>
          </span>
        </span>
      </button>
    </Reveal>
  );
}

/* ───────────────────────── About ───────────────────────── */

export function About() {
  const t = useT();
  const { lang } = useLang();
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
          {lang === 'ko' && (
            <Reveal as="p" className="about__ko" delay={0.1}>
              시적 원시주의
            </Reveal>
          )}
          <div className="about__art" ref={ref}>
            <motion.div style={{ y }}>
              <Ink id={ladder.id} ratio={ladder.ratio} className="about__ink" label={t('사다리를 잡아주는 사람 도안', 'Drawing of someone holding a ladder')} />
            </motion.div>
          </div>
        </div>

        <div className="about__right">
          <Reveal as="p" className="about__lead">
            {lang === 'ko' ? (
              <>
                미니멀한 핸드포크 타투라기보다, 원초적인 조형 언어로 인간의 감정과 철학을 이야기하는{' '}
                <em>상징주의적 작업</em>에 가깝습니다.
              </>
            ) : (
              <>
                Less a minimal hand-poke tattoo than <em>symbolist work</em> that tells of human feeling and philosophy in a
                primal visual language.
              </>
            )}
          </Reveal>

          <ol className="traits">
            {TRAITS.map((tr, i) => (
              <Reveal as="div" key={tr.t} delay={i * 0.05} className="traits__row">
                <span className="traits__no">0{i + 1}</span>
                <div>
                  <h3>
                    {lang === 'ko' ? (
                      <>
                        {tr.t} <small>{tr.en}</small>
                      </>
                    ) : (
                      tr.en
                    )}
                  </h3>
                  <p>{t(tr.d)}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <div className="lineage">
            <div className="lineage__head">
              <Label>{t('Lineage — 미술 사조', 'Lineage — Art movements')}</Label>
              <span className="lineage__count">08</span>
            </div>
            <ul>
              {LINEAGE.map((l, i) => (
                <Reveal as="div" key={l.name} delay={i * 0.04} className="lineage__row">
                  <span className="lineage__name">{l.name}</span>
                  <span className="lineage__ko">{lang === 'ko' ? l.ko : ''}</span>
                  <span className="lineage__link">{t(l.link)}</span>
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
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-30%', '0%']);
  const row = [...KEYWORDS, ...KEYWORDS];
  return (
    <section className="marquee" ref={ref} aria-label={t('핵심 키워드', 'Key words')}>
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
