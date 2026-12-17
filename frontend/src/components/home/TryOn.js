'use client';

import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { Section } from '@/components/ui/Section';
import ru from '@/locales/ru.json';
import { SectionTitle } from './SectionTitle';
import styles from './TryOn.module.css';

const t = ru.home.tryOn;

// Коды такие же, как у товаров в магазине
const FRAMES = {
  'frame-bronze': '#c9803f',
  'frame-silver': '#b4c2d6',
  'frame-gold': '#ffc83d',
  'frame-diamond': '#2ba7df',
};
const BACKGROUNDS = {
  'background-sky': '#bfe0ff',
  'background-space': '#1d2350',
};

export function TryOn() {
  const [frame, setFrame] = useState(null);
  const [background, setBackground] = useState(null);

  const ringStyle = {
    borderColor: FRAMES[frame],
    background: BACKGROUNDS[background],
    // Тёмные руки на космосе не видно, светлые не видно на небе
    '--limb': { 'background-sky': '#16294d', 'background-space': '#8fb0ea' }[background],
  };

  return (
    <Section tone="tint">
      <div className={styles.grid}>
        <div className={styles.ring} style={ringStyle}>
          <Character hero="book" className={styles.hero} />
        </div>
        <div>
          <SectionTitle title={t.title} text={t.text} />
          <Swatches title={t.frame} colors={FRAMES} selected={frame} onSelect={setFrame} />
          <Swatches title={t.background} colors={BACKGROUNDS} selected={background} onSelect={setBackground} />
        </div>
      </div>
    </Section>
  );
}

// Ряд цветных кружков. Повторное нажатие снимает выбранное
function Swatches({ title, colors, selected, onSelect }) {
  return (
    <>
      <h3 className={styles.subtitle}>{title}</h3>
      <div className={styles.swatches} role="group" aria-label={title}>
        {Object.entries(colors).map(([code, color]) => (
          <button
            key={code}
            type="button"
            className={styles.swatch}
            style={{ background: color }}
            aria-label={t.items[code]}
            title={t.items[code]}
            aria-pressed={code === selected}
            onClick={() => onSelect(code === selected ? null : code)}
          />
        ))}
      </div>
    </>
  );
}
