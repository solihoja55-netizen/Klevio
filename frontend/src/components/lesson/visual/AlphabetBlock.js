import { useLocale } from '@/context/LocaleContext';
import alphabets from '@/lib/alphabets.json';
import styles from './AlphabetBlock.module.css';
import { Block, VoiceProblem } from './Block';

const WHOLE_ALPHABET = 20; // букв больше — это уже не буквы урока, а весь алфавит

// Какие буквы показать: [{ letter, ru, uz }]. Пустой список — блок не нужен.
// Если урок не называет свои буквы, весь алфавит стоит в самом первом уроке языка
export function getLetters({ _id, course, visual }) {
  const alphabet = alphabets[course.track] ?? [];
  const letters = visual.letters ?? [];
  if (letters.length === 0) {
    const isFirst = course.level === 'A0' && course.lessons[0]?._id === _id;
    return isFirst ? alphabet : [];
  }
  if (letters.length > WHOLE_ALPHABET && alphabet.length > 0) {
    return alphabet.filter(({ letter }) => letters.includes(letter)); // по алфавиту
  }
  return letters.map((letter) => alphabet.find((item) => item.letter === letter) ?? { letter });
}

// «Aa». У немецкой ß нет заглавной пары, её пишем один раз
function getPair(letter) {
  const small = letter.toLowerCase();
  return small === letter ? letter : letter + small;
}

// Карточка — кнопка: нажали и услышали букву. Название буквы есть только на языках,
// которые записаны в alphabets.json
export function AlphabetBlock({ letters, lang, speech }) {
  const { ui, code } = useLocale();
  const t = ui.lesson.visual;
  const isWhole = letters.length > WHOLE_ALPHABET;
  return (
    <Block number="Aa" title={isWhole ? t.alphabet : t.letters}>
      <ul className={`${styles.letters} ${isWhole ? '' : styles.few}`} dir="ltr">
        {letters.map(({ letter, [code]: name }, i) => (
          <li key={letter}>
            <button
              type="button"
              className={`${styles.letter} ${speech.isActive('alphabet', i) ? styles.active : ''}`}
              onClick={() => speech.play('alphabet', [letter.toLowerCase()], i)}
            >
              <strong lang={lang}>{getPair(letter)}</strong>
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
