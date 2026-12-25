import { useState } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { Block } from './Block';
import { WordPicture } from './WordsBlock';
import styles from './WordsBlock.module.css';

// «Выучи»: то, что нужно запомнить в уроке, — флаги, столицы, горы. Названия можно
// скрыть и вспомнить их по картинке и подсказке: нажатие открывает одно название
export function LearnBlock({ number, words }) {
  const { ui } = useLocale();
  const t = ui.lesson.visual;
  const [isHidden, setIsHidden] = useState(false);
  const [opened, setOpened] = useState([]);

  function toggle() {
    setIsHidden(!isHidden);
    setOpened([]);
  }

  function open(i) {
    setOpened((list) => (list.includes(i) ? list : [...list, i]));
  }

  return (
    <Block
      number={number}
      title={t.learn}
      action={
        <button type="button" className={styles.toggle} onClick={toggle}>
          {isHidden ? t.showAnswers : t.hideAnswers}
        </button>
      }
    >
      <ul className={`${styles.words} ${styles.learn}`}>
        {words.map(({ word, translation, picture }, i) => {
          const isCovered = isHidden && !opened.includes(i);
          return (
            <li key={i}>
              <button type="button" className={styles.word} onClick={() => open(i)}>
                <WordPicture picture={picture} />
                <strong
                  className={isCovered ? styles.covered : undefined}
                  aria-hidden={isCovered}
                  dir="auto"
                >
                  {word}
                </strong>{' '}
                <span className={styles.translation} dir="auto">
                  {translation}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className={styles.hint}>{t.learnHint}</p>
    </Block>
  );
}
