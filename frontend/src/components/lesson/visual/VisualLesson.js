import Link from 'next/link';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { useLocale } from '@/context/LocaleContext';
import { useSpeech } from '@/hooks/useSpeech';
import { getCourseLang } from '@/lib/language';
import { ChessBoard } from '../ChessBoard';
import { ContentLanguage, getContentLang } from '../ContentLanguage';
import { FavoriteButton } from '../FavoriteButton';
import { Figure, LessonText } from '../LessonText';
import { AlphabetBlock, getLetters } from './AlphabetBlock';
import { ExamplesBlock } from './ExamplesBlock';
import { LessonHero } from './LessonHero';
import { ListeningBlock } from './ListeningBlock';
import { ReadingBlock } from './ReadingBlock';
import { RuleBlock } from './RuleBlock';
import styles from './VisualLesson.module.css';
import { WordsBlock } from './WordsBlock';

// Урок с оформлением: сцена и пять блоков. Тест, заметка и домашняя работа одинаковы
// у всех уроков, они остаются в LessonContent
export function VisualLesson({ lesson, position }) {
  const { ui } = useLocale();
  const t = ui.lesson;
  const { course, visual, words } = lesson;
  const lang = getCourseLang(course.track);
  const contentLang = getContentLang({ ...course, contentLocale: lesson.contentLocale });
  const letters = getLetters(lesson);
  const hasLetters = letters.length > 0;
  const speech = useSpeech(course.track);
  const { background, color } = HERO_THEMES[visual.hero];

  return (
    <>
      <LessonHero
        title={lesson.title}
        visual={visual}
        track={course.track}
        lang={lang}
        contentLang={contentLang}
        position={position}
      >
        <Link href="/learn" className={styles.back}>
          <span className="arrow" aria-hidden="true">
            ←
          </span>{' '}
          {t.toLessons}
        </Link>
      </LessonHero>
      <div className={styles.favorite}>
        <ContentLanguage lang={contentLang} />
        <FavoriteButton lessonId={lesson._id} initialIsFavorite={lesson.isFavorite} />
      </div>
      <div className={styles.blocks} style={{ '--lesson-bg': background, '--lesson-ink': color }}>
        <div className={`${styles.grid} ${hasLetters ? styles.withAlphabet : ''}`}>
          <RuleBlock
            rule={visual.rule}
            note={visual.note}
            lang={lang}
            contentLang={contentLang}
          />
          {hasLetters && <AlphabetBlock letters={letters} lang={lang} speech={speech} />}
          <ExamplesBlock visual={visual} lang={lang} speech={speech} />
          {words.length > 0 && <WordsBlock words={words} lang={lang} speech={speech} />}
          <ReadingBlock
            reading={visual.reading}
            friend={visual.friend}
            lang={lang}
            contentLang={contentLang}
            speech={speech}
          />
          {lang && <ListeningBlock lines={visual.reading.lines} speech={speech} />}
        </div>
      </div>
      <Details lesson={lesson} lang={lang} contentLang={contentLang} />
    </>
  );
}

// Подробное объяснение. Заголовок в начале текста повторяет название урока, здесь он не нужен
function Details({ lesson: { content, images, chessPosition }, lang, contentLang }) {
  const { ui } = useLocale();
  const t = ui.lesson;
  const text = content.replace(/^\s*# .*(\n|$)/, '').trim();
  if (!text && images.length === 0 && !chessPosition) {
    return null;
  }
  return (
    <details className={styles.details}>
      <summary>{t.visual.details}</summary>
      <div className={styles.explanation}>
        {text && (
          <div lang={contentLang} dir="ltr">
            <LessonText text={text} lang={lang} contentLang={contentLang} />
          </div>
        )}
        {images.map((image, i) => (
          <Figure key={i} src={image.url} caption={image.alt} />
        ))}
        {chessPosition && <ChessBoard fen={chessPosition} />}
      </div>
    </details>
  );
}
