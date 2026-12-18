import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { canSpeak } from '@/lib/speech';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './WordCards.module.css';
import { WordDeck } from './WordDeck';

const t = ru.lesson;

// Слова урока. В курсе языка это слова с переводом, в остальных — понятия с объяснением
export function WordCards({ words, hero, track }) {
  const [opened, setOpened] = useState([]); // открывали хотя бы раз
  const isLanguage = canSpeak(track);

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
      <WordDeck
        words={words}
        track={track}
        onOpen={(i) => setOpened((list) => (list.includes(i) ? list : [...list, i]))}
      />
    </>
  );
}
