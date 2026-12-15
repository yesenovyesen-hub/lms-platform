import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function ReadingProgressBar() {
  const { pathname } = useLocation();
  const [ratio, setRatio] = useState(0);

  useEffect(() => {
    setRatio(0);
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 40) {
        setRatio(0);
        return;
      }
      setRatio(Math.max(0, Math.min(1, window.scrollY / scrollable)));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  if (ratio <= 0.01) return null;

  return (
    <div className="reading-progress-track no-print" aria-hidden="true">
      <div
        className="reading-progress-fill"
        style={{ transform: `scaleX(${ratio})` }}
      />
    </div>
  );
}
