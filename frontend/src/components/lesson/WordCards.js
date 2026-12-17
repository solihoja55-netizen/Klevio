import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './WordCards.module.css';

const t = ru.lesson;

// Карточки — обычные кнопки, поэтому Enter и пробел работают сами.
// isLanguage: в курсе языка это слова с переводом, в остальных — понятия с объяснением
export function WordCards({ words, hero, isLanguage }) {
  const [flipped, setFlipped] = useState([]); // повёрнуты сейчас
  const [opened, setOpened] = useState([]); // открывали хотя бы раз

  function flip(i) {
    setFlipped((list) => (list.includes(i) ? list.filter((item) => item !== i) : [...list, i]));
    setOpened((list) => (list.includes(i) ? list : [...list, i]));
  }

  return (
    <>
      <h2>{isLanguage ? t.words : t.terms}</h2>
      <div className={styles.tip}>
        <Character hero={hero} className={styles.hero} decorative />
        <div>
          <p>{isLanguage ? t.wordsTip : t.termsTip}</p>
          <p className={styles.count} aria-live="polite">
            {fill(t.wordsOpened, { opened: opened.length, total: words.length })}
          </p>
        </div>
      </div>
      <ul className={styles.cards}>
        {words.map(({ word, translation }, i) => {
          const isFlipped = flipped.includes(i);
          return (
            <li key={i}>
              <button
                type="button"
                className={`${styles.card} ${isFlipped ? styles.flipped : ''}`}
                aria-pressed={isFlipped}
                onClick={() => flip(i)}
              >
                <span className={styles.inner}>
                  {/* aria-hidden: вслух читается только видимая сторона */}
                  <span className={styles.side} aria-hidden={isFlipped}>
                    {word}
                  </span>
                  <span className={`${styles.side} ${styles.back}`} aria-hidden={!isFlipped}>
                    {translation}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
