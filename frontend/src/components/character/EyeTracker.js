'use client';

import { useEffect } from 'react';

const MAX_SHIFT = 4;

// Зрачки всех героев на странице следят за мышкой. Стоит один раз, в layout.js.
// Меняем стили напрямую, без состояния React: мышь двигается слишком часто
export function EyeTracker() {
  useEffect(() => {
    let frame = 0;

    function handleMove(event) {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (frame || event.pointerType === 'touch' || calm) {
        return;
      }
      // Не чаще одного раза за кадр
      frame = requestAnimationFrame(() => {
        frame = 0;
        for (const pupil of document.querySelectorAll('[data-pupil]')) {
          const box = pupil.getBoundingClientRect();
          const x = event.clientX - (box.x + box.width / 2);
          const y = event.clientY - (box.y + box.height / 2);
          const shift = MAX_SHIFT / (Math.hypot(x, y) || 1);
          pupil.style.transform = `translate(${x * shift}px, ${y * shift}px)`;
        }
      });
    }

    document.addEventListener('pointermove', handleMove);
    return () => {
      document.removeEventListener('pointermove', handleMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
