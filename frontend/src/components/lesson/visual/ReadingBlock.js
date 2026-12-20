import { Character } from '@/components/character/Character';
import { useLocale } from '@/context/LocaleContext';
import { Block } from './Block';
import { ForeignText } from './ForeignText';
import styles from './ReadingBlock.module.css';

// Строка, которую сейчас читает голос, подсвечена и в тексте, и в переводе
export function ReadingBlock({ number = 4, reading, friend, lang, contentLang, speech }) {
  const { ui } = useLocale();
  const hasTranslation = reading.lines.some(({ translation }) => translation);
  const getClass = (i) => (speech.isActive('reading', i) ? styles.active : undefined);

  return (
    <Block number={number} title={ui.lesson.visual.reading}>
      <div className={styles.reading}>
        <div className={styles.text}>
          <h3 dir="auto">
            <ForeignText text={reading.title} lang={lang} contentLang={contentLang} />
          </h3>
          {reading.lines.map(({ text }, i) => (
            <p key={i} lang={lang} dir="auto" className={getClass(i)}>
              {text}
            </p>
          ))}
        </div>
        <Character hero={friend} decorative />
      </div>
      {hasTranslation && (
        <div className={styles.translation}>
          <strong>{ui.lesson.visual.translation}</strong>
          {reading.lines.map(({ translation }, i) => (
            <p key={i} dir="auto" className={getClass(i)}>
              {translation}
            </p>
          ))}
        </div>
      )}
    </Block>
  );
}
