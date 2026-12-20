import { useState } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { Block, VoiceProblem } from './Block';
import styles from './WordsBlock.module.css';

const SHORT_TEXT = /^[\dA-Za-z✕<>=+]{1,4}$/; // «12» или «we» вместо эмодзи

export function WordPicture({ picture }) {
  return (
    picture && (
      <span
        className={SHORT_TEXT.test(picture) ? styles.label : styles.emoji}
        aria-hidden="true"
      >
        {picture}
      </span>
    )
  );
}

// Слова с картинками. Перевод можно скрыть и проверить себя: нажатие открывает его у одного слова
export function WordsBlock({ words, lang, speech }) {
  const { ui } = useLocale();
  const t = ui.lesson.visual;
  const [isHidden, setIsHidden] = useState(false);
  const [opened, setOpened] = useState([]);

  function toggle() {
    setIsHidden(!isHidden);
    setOpened([]);
  }

  function handleClick(i) {
    setOpened((list) => (list.includes(i) ? list : [...list, i]));
    if (lang) {
      speech.play('words', [words[i].word], i);
    }
  }

  return (
    <Block
      number={3}
      title={lang ? ui.lesson.words : ui.lesson.terms}
      action={
        <button type="button" className={styles.toggle} onClick={toggle}>
          {isHidden ? t.showTranslation : t.hideTranslation}
        </button>
      }
    >
      <ul className={styles.words}>
        {words.map(({ word, translation, picture }, i) => {
          const isCovered = isHidden && !opened.includes(i);
          return (
            <li key={i}>
              <button
                type="button"
                className={`${styles.word} ${speech.isActive('words', i) ? styles.active : ''}`}
                onClick={() => handleClick(i)}
              >
                <WordPicture picture={picture} />
                <strong lang={lang}>{word}</strong>{' '}
                <span
                  className={isCovered ? styles.covered : styles.translation}
                  aria-hidden={isCovered}
                >
                  {translation}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className={styles.hint}>{lang ? t.wordsHint : t.termsHint}</p>
      {speech.failedBlock === 'words' && <VoiceProblem />}
    </Block>
  );
}
