import { useLocale } from '@/context/LocaleContext';
import alphabets from '@/lib/alphabets.json';
import styles from './AlphabetBlock.module.css';
import { Block, VoiceProblem } from './Block';

// Алфавит нужен только в самом первом уроке языка
export function hasAlphabet({ _id, course }) {
  return Boolean(alphabets[course.track]) && course.level === 'A0' && course.lessons[0]?._id === _id;
}

// Карточка — кнопка: нажали и услышали букву. Название буквы есть только на языках,
// которые записаны в alphabets.json
export function AlphabetBlock({ lang, speech }) {
  const { ui, code } = useLocale();
  const t = ui.lesson.visual;
  return (
    <Block number="Aa" title={t.alphabet}>
      <ul className={styles.letters} dir="ltr">
        {alphabets[lang].map(({ letter, [code]: name }, i) => (
          <li key={letter}>
            <button
              type="button"
              className={`${styles.letter} ${speech.isActive('alphabet', i) ? styles.active : ''}`}
              onClick={() => speech.play('alphabet', [letter.toLowerCase()], i)}
            >
              <strong lang={lang}>
                {letter}
                {letter.toLowerCase()}
              </strong>
              {name && <span>{name}</span>}
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.hint}>{t.alphabetHint}</p>
      {speech.failedBlock === 'alphabet' && <VoiceProblem />}
    </Block>
  );
}
