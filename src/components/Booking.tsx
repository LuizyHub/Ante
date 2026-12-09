import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FLASH, INSTAGRAM, PLACEMENTS } from '../data/content';
import { won } from '../lib/hooks';
import { useLang, useT } from '../lib/i18n';
import { scrollToId } from '../lib/scroll';
import { Ink, Label, Reveal } from './Primitives';


/* ───────── body map: coordinates in cm on a 100 × 180 canvas ───────── */
type Zone = { win: number; view: 'front' | 'back'; x: number; y: number; w: number; h: number; max: number; note: string };
const ZONES: Record<string, Zone> = {
  쇄골: { win: 44, view: 'front', x: 41, y: 31, w: 14, h: 4, max: 12, note: '가로로 길게 놓이는 부위' },
  위팔: { win: 32, view: 'front', x: 28, y: 46, w: 9, h: 16, max: 15, note: '팔을 감싸며 앞뒤로 이어져요' },
  '팔 안쪽': { win: 30, view: 'front', x: 21, y: 66, w: 6, h: 18, max: 15, note: '손바닥 쪽, 평평하고 잘 보여요' },
  손목: { win: 22, view: 'front', x: 18, y: 84, w: 5, h: 4, max: 6, note: '아주 작은 도안 위주' },
  옆구리: { win: 46, view: 'front', x: 36, y: 70, w: 10, h: 24, max: 20, note: '세로로 긴 도안이 잘 맞아요' },
  발목: { win: 24, view: 'front', x: 40, y: 166, w: 7, h: 6, max: 8, note: '작은 도안, 뼈 위는 피해요' },
  팔뚝: { win: 32, view: 'back', x: 21, y: 66, w: 8, h: 18, max: 18, note: '팔 바깥쪽, 면적이 넉넉해요' },
  등: { win: 72, view: 'back', x: 50, y: 50, w: 30, h: 36, max: 20, note: '가장 넓은 캔버스' },
  종아리: { win: 40, view: 'back', x: 41, y: 128, w: 10, h: 24, max: 18, note: '세로로 길게, 걸을 때 움직여요' },
};

function Silhouette({ back, k }: { back: boolean; k: number }) {
  const arm = 'M32 33 C27 36 24 44 23 52 L19 74 L15 92 L12.5 100 Q13 107 17 108 Q22 108 22.5 100 L21 93 L25 76 L30 54 C32 48 34 42 35 38';
  const leg = 'M37 96 L35 132 L36 168 L33 175 L46 175 L46 168 L48 132 L50 96';
  return (
    <g fill="var(--paper)" stroke="var(--ink)" strokeWidth={0.8 * k} strokeLinecap="round" strokeLinejoin="round">
      <g>
        <path d={leg} />
        <path d={arm} />
      </g>
      <g transform="translate(100 0) scale(-1 1)">
        <path d={leg} />
        <path d={arm} />
      </g>
      <path d="M32 33 Q50 26 68 33 L64 62 Q62 80 63 96 L37 96 Q38 80 36 62 Z" />
      <path d="M46 21 L46 28 M54 21 L54 28" />
      <ellipse cx="50" cy="12" rx="8" ry="10" />
      {back ? (
        <g strokeWidth={0.5 * k} opacity="0.7" fill="none">
          <path d="M50 28 L50 94" strokeDasharray={`${1.5 * k} ${2 * k}`} />
          <path d="M40 40 Q44 52 50 50 M60 40 Q56 52 50 50" />
        </g>
      ) : (
        <g strokeWidth={0.5 * k} opacity="0.7" fill="none">
          <path d="M50 29 Q44 29 38 31 M50 29 Q56 29 62 31" />
          <path d="M50 78 m-1 0 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0" />
        </g>
      )}
    </g>
  );
}

function BodyMap({
  placement,
  size,
  red,
  art,
}: {
  placement: string;
  size: number;
  red: boolean;
  art: { id: string; ratio: number } | null;
}) {
  const t = useT();
  const zone = ZONES[placement];
  const [manual, setManual] = useState<'front' | 'back' | null>(null);
  const [zoom, setZoom] = useState(true);
  useEffect(() => setManual(null), [placement]);
  const view = manual ?? zone?.view ?? 'front';
  const showMark = zone && zone.view === view;
  const ratio = art ? art.ratio : 1;
  const tooBig = zone && size > zone.max;
  // close-up crop: show just the body part so the tattoo reads at true scale
  const close = zoom && !!zone;
  const ar = close ? 1.25 : 1.8;
  const cw = close ? Math.min(100, Math.max(zone.win, size * 2.6)) : 100;
  const ch = cw * ar;
  const cx = close ? Math.min(100 - cw, Math.max(0, zone.x - cw / 2)) : 0;
  const cy = close ? Math.min(180 - ch, Math.max(0, zone.y - ch / 2)) : 0;
  const k = cw / 100;
  return (
    <div className="sizer__preview body" aria-hidden>
      <div className="body__tabs">
        <button type="button" className={!zoom ? 'is-on' : ''} onClick={() => setZoom((z) => !z)} tabIndex={-1}>
          {zoom ? t('전신 보기', 'Full body') : t('부위 확대', 'Close-up')}
        </button>
        <span className="body__sep" />
        <button type="button" className={view === 'front' ? 'is-on' : ''} onClick={() => setManual('front')} tabIndex={-1}>
          {t('앞', 'Front')}
        </button>
        <button type="button" className={view === 'back' ? 'is-on' : ''} onClick={() => setManual('back')} tabIndex={-1}>
          {t('뒤', 'Back')}
        </button>
      </div>
      <div className={`body__fig ${close ? 'is-close' : ''}`}>
        <motion.svg
          className="body__svg"
          initial={false}
          animate={{ viewBox: `${cx} ${cy} ${cw} ${ch}` }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        >
          <Silhouette back={view === 'back'} k={k} />
          {showMark && (
            <motion.ellipse
              key={placement}
              cx={zone.x}
              cy={zone.y}
              rx={zone.w / 2}
              ry={zone.h / 2}
              fill="rgba(184,52,31,0.08)"
              stroke="var(--red)"
              strokeWidth={0.5 * k}
              strokeDasharray={`${1.6 * k} ${1.6 * k}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            />
          )}
        </motion.svg>
        {showMark && (
          <motion.div
            className="body__art"
            key={placement}
            initial={false}
            animate={{
              left: `${((zone.x - cx) / cw) * 100}%`,
              top: `${((zone.y - cy) / ch) * 100}%`,
              width: `${(size / cw) * 100}%`,
            }}
            transition={{ type: 'spring', stiffness: 200, damping: 24 }}
          >
            {art ? (
              <Ink id={art.id} ratio={ratio} className={red ? 'ink--red' : ''} />
            ) : (
              <span className={`sizer__blob ${red ? 'is-red' : ''}`} />
            )}
          </motion.div>
        )}
      </div>
      <p className={`body__cap ${tooBig ? 'is-warn' : ''}`}>
        {zone ? (
          <>
            <b>{t(placement)}</b> · {size}cm
            <br />
            {tooBig
              ? t(`이 부위엔 ${zone.max}cm 정도가 한계예요. 더 크면 옆으로 이어져요.`, `About ${zone.max}cm is the limit here. Larger wraps around the sides.`)
              : t(zone.note)}
          </>
        ) : (
          t('아직 정하지 못해도 괜찮아요. 상담 때 몸에 대보면서 함께 골라요.', 'No need to decide yet. We’ll try it on your body and choose together at the consultation.')
        )}
      </p>
    </div>
  );
}

type Kind = 'flash' | 'custom' | 'unsure';
export type Preselect = { id: string; n: number } | null;

const KINDS: { k: Kind; t: string; d: string }[] = [
  { k: 'flash', t: '플래시 도안', d: '그려둔 도안 중에서' },
  { k: 'custom', t: '커스텀', d: '나의 이야기로 새로' },
  { k: 'unsure', t: '아직 모르겠어요', d: '대화부터 해볼래요' },
];

const DOW = ['일', '월', '화', '수', '목', '금', '토'];
const DOW_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SLOTS = ['12:00', '15:00', '18:00'];

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Deterministic fake availability so the calendar looks lived-in. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) % 1000;
}
const dayState = (d: Date, today: Date): 'past' | 'closed' | 'full' | 'open' => {
  if (d <= today) return 'past';
  if (d.getDay() === 1) return 'closed';
  return hash(ymd(d)) % 4 === 0 ? 'full' : 'open';
};
const slotTaken = (date: string, slot: string) => hash(date + slot) % 3 === 0;

export function Booking({ preselect }: { preselect: Preselect }) {
  const t = useT();
  const { lang } = useLang();
  const [kind, setKind] = useState<Kind>('flash');
  const [flashId, setFlashId] = useState<string>('f04');
  const [placement, setPlacement] = useState<string>('팔 안쪽');
  const [size, setSize] = useState(7);
  const [red, setRed] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [story, setStory] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');

  useEffect(() => {
    if (!preselect) return;
    if (preselect.id === 'custom') setKind('custom');
    else {
      setKind('flash');
      setFlashId(preselect.id);
      const f = FLASH.find((x) => x.id === preselect.id);
      if (f) setSize(parseInt(f.size, 10) || 7);
    }
    setState('idle');
  }, [preselect]);

  const flash = FLASH.find((f) => f.id === flashId)!;
  const available = FLASH.filter((f) => f.status === 'available');

  const estimate = useMemo(() => {
    const colorK = red ? 1.15 : 1;
    if (kind === 'flash') {
      const base = flash.price * (0.85 + size * 0.025) * colorK;
      return { lo: base * 0.95, hi: base * 1.1, h: 0.8 + size * 0.15 };
    }
    const base = (90000 + size * 11000) * colorK;
    return { lo: base * 0.9, hi: base * 1.25, h: 0.8 + size * 0.18 };
  }, [kind, flash, size, red]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!name.trim()) err.name = '이름을 알려주세요.';
    if (!contact.trim()) err.contact = '연락받을 인스타그램 아이디나 연락처를 적어주세요.';
    if (!date || !slot) err.date = '희망 날짜와 시간을 골라주세요.';
    setErrors(err);
    if (Object.keys(err).length) {
      const first = Object.keys(err)[0];
      document.getElementById(`bk-${first}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    setState('sending');
    setTimeout(() => setState('done'), 1400);
  };

  const reset = () => {
    setState('idle');
    setDate(null);
    setSlot(null);
    setStory('');
    scrollToId('booking');
  };

  return (
    <section className="booking section" id="booking" aria-labelledby="booking-title">
      <div className="wrap">
        <div className="booking__head">
          <Label>Booking — 07</Label>
          <Reveal as="h2" className="display">
            <span id="booking-title">
              {t('이야기를 ', 'Tell me ')}
              <em>{t('들려주세요.', 'your story.')}</em>
            </span>
          </Reveal>
          <Reveal as="p" className="booking__sub" delay={0.1}>
            {t(
              '어떤 그림을 원하는지 몰라도 괜찮아요. 지금의 마음, 오래 붙잡고 있던 문장, 혹은 그냥 좋아하는 동물 하나면 충분합니다. 보통 2–3일 안에 답장을 드려요.',
              'It’s fine if you don’t know what you want. A feeling right now, a sentence you’ve held onto, or just an animal you like is enough. I usually reply within 2–3 days.',
            )}
          </Reveal>
        </div>

        <AnimatePresence mode="wait">
          {state !== 'done' ? (
            <motion.form
              key="form"
              className="bform"
              onSubmit={submit}
              noValidate
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              {/* 01 kind */}
              <fieldset className="bstep">
                <legend>
                  <span>01</span> {t('어떤 작업인가요?', 'What kind of piece?')}
                </legend>
                <div className="kinds">
                  {KINDS.map((k) => (
                    <button
                      type="button"
                      key={k.k}
                      className={`kind ${kind === k.k ? 'is-on' : ''}`}
                      aria-pressed={kind === k.k}
                      onClick={() => setKind(k.k)}
                    >
                      <strong>{t(k.t)}</strong>
                      <span>{t(k.d)}</span>
                    </button>
                  ))}
                </div>
                <AnimatePresence initial={false}>
                  {kind === 'flash' && (
                    <motion.div
                      className="pick"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.1, 1] }}
                    >
                      <div className="pick__row" data-lenis-prevent>
                        {available.map((f) => (
                          <button
                            type="button"
                            key={f.id}
                            className={`pick__item ${flashId === f.id ? 'is-on' : ''}`}
                            onClick={() => setFlashId(f.id)}
                            aria-pressed={flashId === f.id}
                            aria-label={f.title}
                          >
                            <span className="pick__thumb">
                              <Ink id={f.id} ratio={f.ratio} />
                            </span>
                            <span className="pick__name">{f.title}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </fieldset>

              {/* 02 placement + size */}
              <fieldset className="bstep">
                <legend>
                  <span>02</span> {t('어디에, 얼마나 크게?', 'Where, and how big?')}
                </legend>
                <div className="chips" role="radiogroup" aria-label={t('부위', 'Placement')}>
                  {PLACEMENTS.map((p) => (
                    <button
                      type="button"
                      key={p}
                      role="radio"
                      aria-checked={placement === p}
                      className={`chip ${placement === p ? 'is-on' : ''}`}
                      onClick={() => setPlacement(p)}
                    >
                      {t(p)}
                    </button>
                  ))}
                </div>
                <div className="sizer">
                  <div className="sizer__ctl">
                    <label htmlFor="bk-size">
                      {t('크기', 'Size')} <strong>{size} cm</strong>
                    </label>
                    <input
                      id="bk-size"
                      type="range"
                      min={3}
                      max={20}
                      step={1}
                      value={size}
                      onChange={(e) => setSize(Number(e.target.value))}
                      style={{ ['--p' as string]: `${((size - 3) / 17) * 100}%` }}
                    />
                    <div className="sizer__ticks" aria-hidden>
                      <span>3</span>
                      <span>10</span>
                      <span>20 cm</span>
                    </div>
                    <div className="seg" role="radiogroup" aria-label={t('색', 'Color')}>
                      <button type="button" role="radio" aria-checked={!red} onClick={() => setRed(false)}>
                        <i style={{ background: 'var(--ink)' }} /> {t('블랙', 'Black')}
                      </button>
                      <button type="button" role="radio" aria-checked={red} onClick={() => setRed(true)}>
                        <i style={{ background: 'var(--red)' }} /> {t('레드 포인트', 'Red accent')}
                      </button>
                    </div>
                  </div>
                  <BodyMap
                    placement={placement}
                    size={size}
                    red={red}
                    art={kind === 'flash' ? { id: flash.id, ratio: flash.ratio } : null}
                  />
                </div>
              </fieldset>

              {/* 03 date */}
              <fieldset className="bstep" id="bk-date">
                <legend>
                  <span>03</span> {t('언제가 좋을까요?', 'When works for you?')}
                </legend>
                <Calendar
                  date={date}
                  slot={slot}
                  onDate={(d) => {
                    setDate(d);
                    setSlot(null);
                  }}
                  onSlot={setSlot}
                />
                {errors.date && <p className="err">{t(errors.date)}</p>}
              </fieldset>

              {/* 04 about you */}
              <fieldset className="bstep">
                <legend>
                  <span>04</span> {t('당신에 대해', 'About you')}
                </legend>
                <div className="fields">
                  <div className={`field ${errors.name ? 'has-err' : ''}`}>
                    <input id="bk-name" value={name} onChange={(e) => setName(e.target.value)} placeholder=" " autoComplete="name" />
                    <label htmlFor="bk-name">{t('이름', 'Name')}</label>
                    {errors.name && <p className="err">{t(errors.name)}</p>}
                  </div>
                  <div className={`field ${errors.contact ? 'has-err' : ''}`}>
                    <input id="bk-contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder=" " />
                    <label htmlFor="bk-contact">{t('인스타그램 아이디 또는 연락처', 'Instagram ID or contact')}</label>
                    {errors.contact && <p className="err">{t(errors.contact)}</p>}
                  </div>
                  <div className="field field--area">
                    <textarea id="bk-story" rows={4} value={story} onChange={(e) => setStory(e.target.value)} placeholder=" " maxLength={600} />
                    <label htmlFor="bk-story">{t('새기고 싶은 이야기 (선택)', 'The story you want to carry (optional)')}</label>
                    <span className="field__count">{story.length} / 600</span>
                  </div>
                </div>
              </fieldset>

              <div className="bsummary">
                <div className="bsummary__est">
                  <span>{t('예상 금액', 'Estimate')}</span>
                  <strong>
                    {won(Math.round(estimate.lo / 10000) * 10000)} – {won(Math.round(estimate.hi / 10000) * 10000)}
                  </strong>
                  <span>
                    {lang === 'ko'
                      ? `예상 소요 약 ${estimate.h.toFixed(1)}시간 · 예약금 ₩30,000`
                      : `≈ ${estimate.h.toFixed(1)} hrs · ₩30,000 deposit`}
                  </span>
                </div>
                <button className="btn btn--red btn--big" type="submit" disabled={state === 'sending'}>
                  {state === 'sending' ? (
                    <span className="sending">
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : (
                    t('예약 문의 보내기 →', 'Send booking request →')
                  )}
                </button>
              </div>
              <p className="bform__note">
                {lang === 'ko' ? (
                  <>
                    * 프로토타입 페이지라 실제로 전송되지는 않아요. 진짜 예약은{' '}
                    <a href={INSTAGRAM.url} target="_blank" rel="noreferrer">
                      인스타그램 DM {INSTAGRAM.handle}
                    </a>
                    으로.
                  </>
                ) : (
                  <>
                    * This is a prototype — nothing is actually sent. For a real booking, DM{' '}
                    <a href={INSTAGRAM.url} target="_blank" rel="noreferrer">
                      Instagram {INSTAGRAM.handle}
                    </a>
                    .
                  </>
                )}
              </p>
            </motion.form>
          ) : (
            <motion.div
              key="done"
              className="bdone"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <motion.div
                className="stamp"
                initial={{ scale: 2.4, rotate: -30, opacity: 0 }}
                animate={{ scale: 1, rotate: -12, opacity: 1 }}
                transition={{ delay: 0.25, type: 'spring', stiffness: 260, damping: 14 }}
                aria-hidden
              >
                <svg viewBox="0 0 160 160">
                  <defs>
                    <path id="stamp-c" d="M80 80 m-58 0 a58 58 0 1 1 116 0 a58 58 0 1 1 -116 0" />
                  </defs>
                  <circle cx="80" cy="80" r="74" />
                  <circle cx="80" cy="80" r="44" />
                  <text>
                    <textPath href="#stamp-c">ANTE · HAND POKE · RECEIVED · {t('접수', 'THANKS')} ·</textPath>
                  </text>
                  <text x="80" y="88" textAnchor="middle" className="stamp__mid">
                    {t('접수', 'SENT')}
                  </text>
                </svg>
              </motion.div>
              <h3>
                {t(`고마워요, ${name}님.`, `Thank you, ${name}.`)}
                <br />
                <em>{t('이야기 잘 받았어요.', 'I received your story.')}</em>
              </h3>
              <dl className="specs">
                <div>
                  <dt>{t('작업', 'Piece')}</dt>
                  <dd>{kind === 'flash'
                      ? t(`${flash.title} (플래시)`, `${flash.title} (flash)`)
                      : kind === 'custom'
                        ? t('커스텀 도안', 'Custom design')
                        : t('상담 먼저', 'Consultation first')}</dd>
                </div>
                <div>
                  <dt>{t('부위 / 크기', 'Placement / size')}</dt>
                  <dd>
                    {t(placement)} · {size}cm{red ? t(' · 레드', ' · red') : ''}
                  </dd>
                </div>
                <div>
                  <dt>{t('희망 일정', 'Preferred date')}</dt>
                  <dd>
                    {date?.replaceAll('-', '. ')} {slot}
                  </dd>
                </div>
                <div>
                  <dt>{t('답장 받을 곳', 'Reply to')}</dt>
                  <dd>{contact}</dd>
                </div>
              </dl>
              <p className="bdone__note">
                {t(
                  `2–3일 안에 ${contact}로 연락드릴게요. (프로토타입이라 실제로 전송되진 않았어요.)`,
                  `I’ll reach out at ${contact} within 2–3 days. (This is a prototype, so nothing was actually sent.)`,
                )}
              </p>
              <button className="btn btn--ghost" onClick={reset}>
                {t('다시 작성하기', 'Start over')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function Calendar({
  date,
  slot,
  onDate,
  onSlot,
}: {
  date: string | null;
  slot: string | null;
  onDate: (d: string) => void;
  onSlot: (s: string) => void;
}) {
  const t = useT();
  const { lang } = useLang();
  const today = useMemo(() => {
    const d0 = new Date();
    d0.setHours(0, 0, 0, 0);
    return d0;
  }, []);
  const [offset, setOffset] = useState(0);
  const month = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const lead = month.getDay();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];

  return (
    <div className="cal">
      <div className="cal__month">
        <div className="cal__head">
          <button type="button" onClick={() => setOffset((o) => Math.max(0, o - 1))} disabled={offset === 0} aria-label={t('이전 달', 'Previous month')}>
            ←
          </button>
          <strong>
            {month.getFullYear()}. {String(month.getMonth() + 1).padStart(2, '0')}
          </strong>
          <button type="button" onClick={() => setOffset((o) => Math.min(2, o + 1))} disabled={offset === 2} aria-label={t('다음 달', 'Next month')}>
            →
          </button>
        </div>
        <div className="cal__grid" role="grid">
          {(lang === 'ko' ? DOW : DOW_EN).map((d) => (
            <span key={d} className="cal__dow">
              {d}
            </span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={`e${i}`} />;
            const s = dayState(d, today);
            const key = ymd(d);
            return (
              <button
                type="button"
                key={key}
                className={`cal__day is-${s} ${date === key ? 'is-on' : ''} ${ymd(today) === key ? 'is-today' : ''}`}
                disabled={s !== 'open'}
                onClick={() => onDate(key)}
                aria-label={
                  lang === 'ko'
                    ? `${d.getMonth() + 1}월 ${d.getDate()}일${s === 'open' ? '' : s === 'full' ? ' 예약 마감' : s === 'closed' ? ' 휴무' : ''}`
                    : `${MONTHS[d.getMonth()]} ${d.getDate()}${s === 'open' ? '' : s === 'full' ? ' — fully booked' : s === 'closed' ? ' — closed' : ''}`
                }
                aria-pressed={date === key}
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>
        <div className="cal__legend">
          <span>
            <i className="l-open" /> {t('가능', 'Open')}
          </span>
          <span>
            <i className="l-full" /> {t('마감', 'Full')}
          </span>
          <span>{t('월요일 휴무', 'Closed Mondays')}</span>
        </div>
      </div>
      <div className="cal__slots">
        <span className="cal__slots-label">{date
            ? lang === 'ko'
              ? `${date.slice(5).replace('-', '월 ')}일, 몇 시?`
              : `${MONTHS[Number(date.slice(5, 7)) - 1]} ${Number(date.slice(8))} — what time?`
            : t('날짜를 먼저 골라주세요', 'Pick a date first')}</span>
        {SLOTS.map((s) => {
          const taken = !date || slotTaken(date, s);
          return (
            <button
              type="button"
              key={s}
              disabled={taken}
              className={`slot ${slot === s ? 'is-on' : ''}`}
              onClick={() => onSlot(s)}
              aria-pressed={slot === s}
            >
              {s}
              <small>{date ? (taken ? t('마감', 'Full') : t('가능', 'Open')) : '—'}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
