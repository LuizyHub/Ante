import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { FLASH, PROCESS, img } from '../data/content';
import { Label, Reveal } from './Primitives';
import { useMedia } from '../lib/hooks';

export function Process() {
  return (
    <section className="process section section--kraft" id="process" aria-labelledby="process-title">
      <div className="wrap">
        <div className="process__head">
          <Label>Process — 06</Label>
          <Reveal as="h2" className="display">
            <span id="process-title">
              Dot <em>by</em> dot.
            </span>
          </Reveal>
          <Reveal as="p" className="process__sub" delay={0.1}>
            기계 없이, 바늘 하나로. 수천 번의 작은 점이 모여 하나의 선이 됩니다. 그래서 핸드포크의 선은 조금 떨리고, 조금
            느리고, 그만큼 따뜻합니다.
          </Reveal>
        </div>
        <ol className="steps">
          {PROCESS.map((p, i) => (
            <Reveal as="div" key={p.no} delay={i * 0.08} className="step">
              <span className="step__no">{p.no}</span>
              <h3>
                {p.t}
                <small>{p.en}</small>
              </h3>
              <p>{p.d}</p>
            </Reveal>
          ))}
        </ol>
        <PokePad />
      </div>
    </section>
  );
}

/* ───────────────────────── Interactive hand-poke pad ───────────────────────── */

const INK = '#15110E';
const RED = '#B8341F';
const GUIDES = ['f05', 'f02', 'f04'];

function PokePad() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const carry = useRef(0);
  const dots = useRef(0);
  const [count, setCount] = useState(0);
  const [color, setColor] = useState<'ink' | 'red'>('ink');
  const [guide, setGuide] = useState(0);
  const isMobile = useMedia('(max-width: 700px)');
  // dot diameter in px; smaller default on phones
  const [size, setSize] = useState<number | null>(null);
  const dia = size ?? (isMobile ? 1.6 : 2.4);
  const diaRef = useRef(dia);
  diaRef.current = dia;
  const [touched, setTouched] = useState(false);
  const inView = useInView(wrap, { once: true, margin: '-20%' });

  // keep the bitmap crisp and preserve the drawing across resizes
  useEffect(() => {
    const c = canvas.current!;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const { width, height } = c.getBoundingClientRect();
      if (!width || !height) return;
      const prev = document.createElement('canvas');
      prev.width = c.width;
      prev.height = c.height;
      if (c.width && c.height) prev.getContext('2d')!.drawImage(c, 0, 0);
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      const ctx = c.getContext('2d')!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prev.width && prev.height) ctx.drawImage(prev, 0, 0, width, height);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  const poke = useCallback(
    (x: number, y: number) => {
      const ctx = canvas.current!.getContext('2d')!;
      const d = diaRef.current;
      const j = d * 0.12;
      const px = x + (Math.random() - 0.5) * 2 * j;
      const py = y + (Math.random() - 0.5) * 2 * j;
      const r = d / 2;
      ctx.fillStyle = color === 'ink' ? INK : RED;
      // a faint halo: ink spreading into skin
      ctx.globalAlpha = 0.07;
      ctx.beginPath();
      ctx.arc(px, py, r * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      dots.current++;
    },
    [color],
  );

  // throttle the counter to animation frames
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setCount((c) => (c === dots.current ? c : dots.current));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const down = (e: React.PointerEvent) => {
    canvas.current!.setPointerCapture(e.pointerId);
    const p = pos(e);
    last.current = p;
    carry.current = 0;
    poke(p.x, p.y);
    setTouched(true);
  };
  const move = (e: React.PointerEvent) => {
    if (!last.current) return;
    const p = pos(e);
    const dx = p.x - last.current.x;
    const dy = p.y - last.current.y;
    const d = Math.hypot(dx, dy);
    const step = Math.max(1.76, diaRef.current * 1.2);
    let t = step - carry.current;
    while (t <= d) {
      poke(last.current.x + (dx * t) / d, last.current.y + (dy * t) / d);
      t += step;
    }
    carry.current = d - (t - step);
    last.current = p;
  };
  const up = () => {
    last.current = null;
  };

  const clear = () => {
    const c = canvas.current!;
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    dots.current = 0;
    setTouched(false);
  };

  const save = () => {
    const c = canvas.current!;
    const out = document.createElement('canvas');
    out.width = c.width;
    out.height = c.height;
    const ctx = out.getContext('2d')!;
    ctx.fillStyle = '#ECE5D6';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(c, 0, 0);
    ctx.fillStyle = INK;
    ctx.font = `${Math.round(out.width / 28)}px "Instrument Serif", serif`;
    ctx.fillText(`Ante — ${dots.current.toLocaleString()} pokes`, out.width * 0.04, out.height * 0.95);
    const a = document.createElement('a');
    a.download = 'ante-handpoke.png';
    a.href = out.toDataURL('image/png');
    a.click();
  };

  const g = FLASH.find((f) => f.id === GUIDES[guide % (GUIDES.length + 1)]);

  return (
    <div className="poke" ref={wrap}>
      <div className="poke__side">
        <Label>Try it — 직접 찔러보기</Label>
        <h3>
          한 점씩,
          <br />
          <em>천천히.</em>
        </h3>
        <p>
          화면을 손가락이나 마우스로 그어보세요. 기계 대신 손으로 찍은 점이 모여 선이 됩니다. 흐릿한 도안을 따라 그려도
          좋아요.
        </p>
        <div className="poke__count" aria-live="off">
          <motion.span key={Math.floor(count / 50)} initial={{ y: -4 }} animate={{ y: 0 }}>
            {count.toLocaleString()}
          </motion.span>
          <small>pokes</small>
        </div>
        <p className="poke__note">작은 타투 하나에 보통 3,000 – 8,000번의 점이 들어갑니다.</p>
        <div className="poke__tools">
          <div className="seg" role="radiogroup" aria-label="잉크 색">
            <button role="radio" aria-checked={color === 'ink'} onClick={() => setColor('ink')}>
              <i style={{ background: INK }} /> Black
            </button>
            <button role="radio" aria-checked={color === 'red'} onClick={() => setColor('red')}>
              <i style={{ background: RED }} /> Red
            </button>
          </div>
          <label className="poke__size">
            <span>점 크기</span>
            <input
              type="range"
              min={0.8}
              max={6}
              step={0.2}
              value={dia}
              onChange={(e) => setSize(Number(e.target.value))}
              aria-label="점 크기"
              style={{ ['--p' as string]: `${((dia - 0.8) / 5.2) * 100}%` }}
            />
            <output className="poke__px">
              <i style={{ width: dia, height: dia }} />
              <b>{dia.toFixed(1)}px</b>
            </output>
          </label>
          <button className="chip" onClick={() => setGuide((v) => (v + 1) % (GUIDES.length + 1))}>
            가이드: {g ? g.title : '없음'}
          </button>
          <button className="chip" onClick={clear}>
            지우기
          </button>
          <button className="chip" onClick={save} disabled={!touched}>
            저장 ↓
          </button>
        </div>
      </div>
      <div className="poke__paper">
        {g && (
          <img
            className="poke__guide"
            src={img(`flash/${g.id}-ink-600.webp`)}
            alt=""
            aria-hidden
            style={{ aspectRatio: String(g.ratio) }}
          />
        )}
        <canvas
          ref={canvas}
          className="poke__canvas"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          aria-label="핸드포크 체험 캔버스. 드래그해서 점을 찍을 수 있어요."
          role="img"
          data-cursor=""
        />
        {!touched && inView && (
          <motion.div className="poke__hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <span className="poke__finger" />
            여기를 그어보세요
          </motion.div>
        )}
      </div>
    </div>
  );
}
