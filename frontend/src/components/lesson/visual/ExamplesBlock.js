import { Character } from '@/components/character/Character';
import { useLocale } from '@/context/LocaleContext';
import { Block, SpeakerIcon, VoiceProblem } from './Block';
import styles from './ExamplesBlock.module.css';

const BACKGROUNDS = ['#bfe6ff', '#ffdcb5', '#cdf2cf'];

// В курсе языка пример — кнопка: нажали и услышали
export function ExamplesBlock({ number = 2, visual, lang, speech }) {
  const { ui } = useLocale();
  return (
    <Block number={number} title={ui.lesson.visual.examples}>
      <ul className={styles.list}>
        {visual.examples.map(({ text, translation, picture }, i) => {
          const isActive = speech.isActive('examples', i);
          const content = (
            <>
              <span
                className={styles.picture}
                style={{ background: BACKGROUNDS[i % BACKGROUNDS.length] }}
                aria-hidden="true"
              >
                <Character
                  hero={i % 2 ? visual.friend : visual.hero}
                  className={styles.hero}
                  decorative
                />
                <span className={styles.emoji}>{picture}</span>
              </span>
              <span className={styles.text}>
                <strong lang={lang} dir="auto">
                  {text}
                </strong>{' '}
                {translation && <span dir="auto">{translation}</span>}
              </span>
            </>
          );
          return (
            <li key={i}>
              {lang ? (
                <button
                  type="button"
                  className={`${styles.card} ${isActive ? styles.active : ''}`}
                  onClick={() => speech.play('examples', [text], i)}
                >
                  {content}
                  <SpeakerIcon isActive={isActive} />
                </button>
              ) : (
                <div className={styles.card}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
      {speech.failedBlock === 'examples' && <VoiceProblem />}
    </Block>
  );
}
