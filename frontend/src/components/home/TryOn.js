'use client';

import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { BACKGROUNDS, FRAMES, LIMBS } from '@/components/character/decor';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import { SectionTitle } from './SectionTitle';
import styles from './TryOn.module.css';

export function TryOn() {
  const { ui } = useLocale();
  const t = ui.home.tryOn;
  const [frame, setFrame] = useState(null);
  const [background, setBackground] = useState(null);

  const ringStyle = {
    borderColor: FRAMES[frame],
    background: BACKGROUNDS[background],
    '--limb': LIMBS[background],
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
  const { ui } = useLocale();
  const t = ui.home.tryOn;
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
