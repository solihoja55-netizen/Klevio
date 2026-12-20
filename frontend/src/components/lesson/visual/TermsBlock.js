import { useLocale } from '@/context/LocaleContext';
import { Block } from './Block';
import { WordPicture } from './WordsBlock';
import styles from './WordsBlock.module.css';

// Термины урока: слово и объяснение. Нажимать не на что, поэтому это не кнопки
export function TermsBlock({ number, words }) {
  const { ui } = useLocale();
  return (
    <Block number={number} title={ui.lesson.visual.terms}>
      <ul className={`${styles.words} ${styles.terms}`}>
        {words.map(({ word, translation, picture }, i) => (
          <li key={i} className={styles.word}>
            <WordPicture picture={picture} />
            <strong dir="auto">{word}</strong>{' '}
            <span className={styles.translation} dir="auto">
              {translation}
            </span>
          </li>
        ))}
      </ul>
    </Block>
  );
}
