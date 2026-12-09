import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ, FLASH, INSTAGRAM } from '../data/content';
import { useT } from '../lib/i18n';
import { scrollToId } from '../lib/scroll';
import { Ink, Label, Reveal } from './Primitives';

export function Faq() {
  const t = useT();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="faq section" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <div>
          <Label>FAQ — 08</Label>
          <Reveal as="h2" className="display">
            <span id="faq-title">
              {t('자주 묻는', 'Frequently')}
              <br />
              <em>{t('질문들.', 'asked.')}</em>
            </span>
          </Reveal>
        </div>
        <div className="acc">
          {FAQ.map((f, i) => {
            const on = open === i;
            return (
              <div key={f.q} className={`acc__item ${on ? 'is-on' : ''}`}>
                <h3>
                  <button
                    onClick={() => setOpen(on ? null : i)}
                    aria-expanded={on}
                    aria-controls={`faq-${i}`}
                    id={`faq-q-${i}`}
                  >
                    <span className="acc__no">0{i + 1}</span>
                    <span className="acc__q">{t(f.q)}</span>
                    <span className="acc__icon" aria-hidden />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      id={`faq-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      className="acc__a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.1, 1] }}
                    >
                      <p>{t(f.a)}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const t = useT();
  const boa = FLASH.find((f) => f.id === 'f03')!;
  return (
    <footer className="footer section--dark">
      <div className="wrap">
        <div className="footer__cta">
          <Reveal as="p" className="footer__q">
            {t('슬프지만 행복한 이야기가 있다면,', 'If you have a story that is sad yet happy,')}
          </Reveal>
          <Reveal delay={0.1}>
            <button className="footer__big" onClick={() => scrollToId('booking')} data-cursor="Book">
              {t('새기러 오세요', 'come get it inked')} <span>→</span>
            </button>
          </Reveal>
        </div>

        <div className="footer__cols">
          <div>
            <Label light>Contact</Label>
            <a href={INSTAGRAM.url} target="_blank" rel="noreferrer" className="footer__link">
              Instagram <span className="footer__handle">{INSTAGRAM.handle}</span> ↗
            </a>
            <p>{t('예약 문의는 DM 또는 예약 폼으로', 'For bookings, DM or use the booking form')}</p>
          </div>
          <div>
            <Label light>Studio</Label>
            <p>
              Seoul, Korea
              <br />
              {t('정확한 위치는 예약 확정 후 안내드려요', 'Exact location shared once your booking is confirmed')}
            </p>
          </div>
          <div>
            <Label light>Hours</Label>
            <p>
              {t('화 – 일 · 12:00 – 20:00', 'Tue – Sun · 12:00 – 20:00')}
              <br />
              {t('월요일 휴무 · 100% 예약제', 'Closed Mondays · by appointment only')}
            </p>
          </div>
        </div>

        <div className="footer__mark" aria-hidden>
          <span className="boil">Ante</span>
          <Ink id={boa.id} ratio={boa.ratio} className="footer__boa" />
        </div>

        <div className="footer__base">
          <span>© {new Date().getFullYear()} Ante — Poetic Primitivism</span>
          <span>{t('가격·일정 등 일부 정보는 프로토타입용 예시입니다.', 'Prices, schedule and some details are prototype placeholders.')}</span>
          <button onClick={() => scrollToId('top')}>{t('맨 위로 ↑', 'Back to top ↑')}</button>
        </div>
      </div>
    </footer>
  );
}
