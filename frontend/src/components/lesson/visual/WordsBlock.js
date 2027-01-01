import { useState } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { Block, VoiceProblem } from './Block';
import styles from './WordsBlock.module.css';

const SHORT_TEXT = /^[\dA-Za-z✕<>=+]{1,4}$/; // «12» или «we» вместо эмодзи

const PHOTO = /^img:([a-z0-9-]{1,12})$/; // «img:leopard» — фото из public/world/photos
const FLAG = /^flag:([a-z]{2,3}(?:-[a-z]{2,3})?)$/; // «flag:uz» — флаг из public/flags

export function WordPicture({ picture }) {
  const photo = picture?.match(PHOTO);
  if (photo) {
    // Настоящее фото из public/world/photos: животные, планеты. Авторы — в блоке «Фото в уроке»
    return <img className={styles.photo} src={`/world/photos/${photo[1]}.jpg`} alt="" loading="lazy" />;
  }
  const flag = picture?.match(FLAG);
  if (flag) {
    // Флаг рисунком, а не эмодзи: на Windows эмодзи флагов показываются буквами
    return <img className={styles.flag} src={`/flags/${flag[1]}.svg`} alt="" loading="lazy" />;
  }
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
export function WordsBlock({ number = 3, words, lang, speech }) {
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
      number={number}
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
