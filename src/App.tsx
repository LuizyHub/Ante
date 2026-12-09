import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Booking, type Preselect } from './components/Booking';
import { FlashSection, Works } from './components/Gallery';
import { Hero, Loader, Nav } from './components/Intro';
import { Faq, Footer } from './components/Outro';
import { Cursor, Grain, SvgDefs } from './components/Primitives';
import { Process } from './components/Process';
import { About, Manifesto, Marquee, Paradox } from './components/Story';
import { LangProvider, useT } from './lib/i18n';
import { initLenis, scrollToId } from './lib/scroll';

export default function App() {
  return (
    <LangProvider>
      <Site />
    </LangProvider>
  );
}

function Site() {
  const t = useT();
  const [loaded, setLoaded] = useState(false);
  const [preselect, setPreselect] = useState<Preselect>(null);

  useEffect(() => initLenis() ?? undefined, []);
  const done = useCallback(() => setLoaded(true), []);

  const book = useCallback((id: string) => {
    setPreselect((p) => ({ id, n: (p?.n ?? 0) + 1 }));
    // wait a beat for the modal to close and release the scroll lock
    setTimeout(() => scrollToId('booking'), 450);
  }, []);

  return (
    <>
      <SvgDefs />
      <a className="skip" href="#flash">
        {t('본문으로 건너뛰기', 'Skip to content')}
      </a>
      <AnimatePresence>{!loaded && <Loader onDone={done} />}</AnimatePresence>
      <Nav />
      <main>
        <Hero ready={loaded} />
        <Manifesto />
        <Paradox />
        <FlashSection onBook={book} />
        <Works />
        <About />
        <Marquee />
        <Process />
        <Booking preselect={preselect} />
        <Faq />
      </main>
      <Footer />
      <Grain />
      <Cursor />
    </>
  );
}
