import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const SLIDES = [
  { image: '/home-slide-1.jpg' },
  { image: '/home-slide-2.jpg' },
  { image: '/home-slide-3.jpg' },
];

export default function HomeSlider() {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const [unavailable, setUnavailable] = useState([]);

  useEffect(() => {
    const availableSlides = SLIDES.map((_, index) => index).filter((index) => !unavailable.includes(index));
    if (availableSlides.length < 2) return undefined;

    const timer = window.setInterval(() => {
      setActive((current) => {
        const currentPosition = availableSlides.indexOf(current);
        return availableSlides[(currentPosition + 1) % availableSlides.length];
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [unavailable]);

  useEffect(() => {
    if (!unavailable.includes(active)) return;
    const firstAvailable = SLIDES.findIndex((_, index) => !unavailable.includes(index));
    if (firstAvailable !== -1) setActive(firstAvailable);
  }, [active, unavailable]);

  const move = (offset) => {
    const availableSlides = SLIDES.map((_, index) => index).filter((index) => !unavailable.includes(index));
    setActive((current) => {
      if (availableSlides.length === 0) return current;
      const currentPosition = availableSlides.indexOf(current);
      return availableSlides[(currentPosition + offset + availableSlides.length) % availableSlides.length];
    });
  };

  const hasMultipleSlides = SLIDES.length - unavailable.length > 1;

  return (
    <section className="w-full pt-3" aria-label={t('Home image slider')}>
      <div className="relative isolate h-[clamp(180px,50vw,680px)] w-full overflow-hidden bg-emerald-50">
        {SLIDES.map((slide, index) => (
          <div
            key={slide.image}
            className={`absolute inset-0 transition-opacity duration-700 ${active === index ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            aria-hidden={active !== index}
          >
            <img
              src={slide.image}
              alt=""
              className="absolute inset-0 h-full w-full object-contain"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
                setUnavailable((slides) => (
                  slides.includes(index) ? slides : [...slides, index]
                ));
              }}
            />
          </div>
        ))}

        {hasMultipleSlides && (
          <>
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label={t('Previous slide')}
              className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 sm:left-5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label={t('Next slide')}
              className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 sm:right-5"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2" aria-label={t('Choose slide')}>
              {SLIDES.map((slide, index) => unavailable.includes(index) ? null : (
                <button
                  key={slide.image}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={t(`Go to slide ${index + 1}`)}
                  aria-current={active === index ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all ${active === index ? 'w-7 bg-gold-400' : 'w-2.5 bg-white/70 hover:bg-white'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
