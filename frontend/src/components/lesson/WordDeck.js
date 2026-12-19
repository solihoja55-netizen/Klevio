import { useEffect, useState } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { getCourseLang } from '@/lib/language';
import { canSpeak, speak, stopSpeaking } from '@/lib/speech';
import styles from './WordDeck.module.css';

// Карточки — обычные кнопки, поэтому Enter и пробел работают сами.
// В курсах языков на карточке есть вторая кнопка: послушать слово.
// onOpen(номер) — карточку перевернули
export function WordDeck({ words, track, onOpen }) {
  const { ui, fill } = useLocale();
  const t = ui.lesson;
  const [flipped, setFlipped] = useState([]); // повёрнуты сейчас
  const [hasNoVoice, setHasNoVoice] = useState(false);

  useEffect(() => stopSpeaking, []); // ушли со страницы — замолчать

  function flip(i) {
    setFlipped((list) => (list.includes(i) ? list.filter((item) => item !== i) : [...list, i]));
    onOpen?.(i);
  }

  async function listen(word) {
    setHasNoVoice((await speak(word, track)) === 'failed');
  }

  return (
    <>
      <ul className={styles.cards}>
        {words.map(({ word, translation }, i) => {
          const isFlipped = flipped.includes(i);
          return (
            <li key={i} className={styles.place}>
              <button
                type="button"
                className={`${styles.card} ${isFlipped ? styles.flipped : ''}`}
                aria-pressed={isFlipped}
                onClick={() => flip(i)}
              >
                <span className={styles.inner}>
                  {/* aria-hidden: вслух читается только видимая сторона */}
                  <span className={styles.side} aria-hidden={isFlipped} lang={getCourseLang(track)}>
                    <span dir="auto">{word}</span>
                  </span>
                  <span className={`${styles.side} ${styles.back}`} aria-hidden={!isFlipped}>
                    <span dir="auto">{translation}</span>
                  </span>
                </span>
              </button>
              {canSpeak(track) && (
                <button
                  type="button"
                  className={styles.listen}
                  aria-label={fill(t.listen, { word })}
                  onClick={() => listen(word)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
                    <path
                      d="M16 9c1.3 1.6 1.3 4.4 0 6M18.500 6.500c2.800 3.200 2.800 7.800 0 11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className={styles.problem} role="status">
        {hasNoVoice && t.noVoice}
      </p>
    </>
  );
}
