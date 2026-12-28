import { useEffect } from 'react';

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
