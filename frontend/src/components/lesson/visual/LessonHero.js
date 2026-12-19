import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { Scene } from '../scenes';
import { ForeignText } from './ForeignText';
import styles from './LessonHero.module.css';

// Верх урока: название, главная мысль и сцена с двумя героями.
// track — курс: у языка могут быть свои фоны. contentLang — язык самого текста.
// titleAs: в админ-панели это предпросмотр, там h1 уже есть. children — ссылка над названием
export function LessonHero({
  title,
  visual,
  track,
  lang,
  contentLang,
  position,
  titleAs: Title = 'h1',
  children,
}) {
  return (
    <div className={styles.place}>
      <div className={styles.hero} style={HERO_THEMES[visual.hero]}>
        <div className={styles.text}>
          {children}
          <Title className={styles.title} dir="auto">
            <ForeignText text={title} lang={lang} contentLang={contentLang} />
          </Title>
          <p dir="auto">
            <ForeignText text={visual.lead} lang={lang} contentLang={contentLang} />
          </p>
          {position && <p className={styles.position}>{position}</p>}
        </div>
        <div className={styles.picture}>
          <Scene name={visual.scene} track={track} className={styles.scene} />
          <div className={styles.friend}>
            <Character hero={visual.friend} decorative />
          </div>
          <div className={styles.main}>
            <Character hero={visual.hero} state="talking" decorative />
          </div>
          <p className={styles.bubble} lang={lang} dir="auto">
            <Emphasis text={visual.bubble} />
          </p>
        </div>
      </div>
    </div>
  );
}

// «I *am* here»: слово между звёздочками выделяем. HTML из текста не выводим
function Emphasis({ text }) {
  return text.split(/\*(.+?)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}
