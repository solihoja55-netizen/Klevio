'use client';

import { useEffect, useRef } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { mountStudio } from '@/lib/studio/studio';
import { Block } from '../visual/Block';
import styles from './StudioBlock.module.css';

// Блок «Мастерская» урока дизайна: живой инструмент или сцена конструктора.
// Сам инструмент рисует studio.js; React только даёт ему узел и убирает его при уходе с урока
export function StudioBlock({ number, studio }) {
  const { ui } = useLocale();
  const host = useRef(null);

  useEffect(() => {
    if (!host.current) return undefined;
    try {
      return mountStudio(host.current, studio);
    } catch {
      host.current.textContent = ui.lesson.calc.broken;
      return undefined;
    }
  }, [studio, ui]);

  return (
    <Block number={number} title={ui.lesson.studio.title}>
      <div ref={host} className={styles.root} />
    </Block>
  );
}
