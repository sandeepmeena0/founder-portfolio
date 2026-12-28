import { useEffect, useRef, useState } from 'react';

const parseMetricParts = (raw = '') => {
  const str = String(raw ?? '').trim();
  const match = str.match(/^([^0-9-]*)(-?\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numStr, suffix] = match;
  const hasComma = numStr.includes(',');
  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  const target = parseFloat(numStr.replace(/,/g, ''));
  if (!Number.isFinite(target)) return null;
  return { prefix, target, suffix, hasComma, decimals, original: str };
};

const formatAnimatedNumber = (value, { prefix, suffix, hasComma, decimals }) => {
  const fixed = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = hasComma ? Number(intPart).toLocaleString('en-US') : intPart;
  return `${prefix}${decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt}${suffix}`;
};

export const CountUpMetric = ({ value, duration = 1100, className = '' }) => {
  const parsed = parseMetricParts(value);
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const [display, setDisplay] = useState(parsed ? formatAnimatedNumber(0, parsed) : String(value ?? ''));

  useEffect(() => {
    const el = ref.current;
    if (!el || !parsed) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(parsed.original);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  useEffect(() => {
    if (!started || !parsed) return undefined;
    let rafId = 0;
    const startTs = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - startTs) / duration);
      // Smooth quartic ease-out
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(formatAnimatedNumber(parsed.target * eased, parsed));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(parsed.original);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started, value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {parsed ? display : value}
    </span>
  );
};

export const CursorSpotlight = ({ disabled = false }) => {
  useEffect(() => {
    if (disabled || typeof window === 'undefined') return undefined;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) return undefined;

    let activeCard = null;
    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    const applyPosition = () => {
      rafId = 0;
      if (!activeCard) return;
      const rect = activeCard.getBoundingClientRect();
      activeCard.style.setProperty('--mx', `${Math.round(lastX - rect.left)}px`);
      activeCard.style.setProperty('--my', `${Math.round(lastY - rect.top)}px`);
    };

    const onPointerMove = (e) => {
      const card = e.target?.closest?.('.glass-card-hover');
      if (card !== activeCard) {
        if (activeCard) activeCard.removeAttribute('data-spotlight');
        activeCard = card;
        if (activeCard) activeCard.setAttribute('data-spotlight', '1');
      }
      if (!activeCard) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(applyPosition);
    };

    const onPointerLeave = () => {
      if (activeCard) {
        activeCard.removeAttribute('data-spotlight');
        activeCard = null;
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (activeCard) activeCard.removeAttribute('data-spotlight');
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [disabled]);

  return null;
};
