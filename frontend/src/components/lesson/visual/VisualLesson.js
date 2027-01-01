import Link from 'next/link';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { useLocale } from '@/context/LocaleContext';
import { useSpeech } from '@/hooks/useSpeech';
import { getCourseLang } from '@/lib/language';
import { ChessSteps } from '../chess/ChessSteps';
import { ContentLanguage, getContentLang } from '../ContentLanguage';
import { FavoriteButton } from '../FavoriteButton';
import { AlphabetBlock, getLetters } from './AlphabetBlock';
import { Block } from './Block';
import { ExamplesBlock } from './ExamplesBlock';
import { Explanation, hasExplanation } from './Explanation';
import { GeneralBlocks } from './GeneralBlocks';
import { LessonHero } from './LessonHero';
import { ListeningBlock } from './ListeningBlock';
import { ReadingBlock } from './ReadingBlock';
import { RuleBlock } from './RuleBlock';
import styles from './VisualLesson.module.css';
import { WordsBlock } from './WordsBlock';

// Урок с оформлением: сцена и пять блоков. У курсов без track (арифметика) порядок другой,
// он в GeneralBlocks. Тест, заметка и домашняя работа одинаковы у всех уроков,
// они остаются в LessonContent. onBoardDone — решены все задания на доске (уроки шахмат)
export function VisualLesson({ lesson, position, onBoardDone }) {
  const { ui } = useLocale();
  const t = ui.lesson;
  const { course, visual, words } = lesson;
  const lang = getCourseLang(course.track);
  const contentLang = getContentLang({ ...course, contentLocale: lesson.contentLocale });
  const letters = getLetters(lesson);
  const hasLetters = letters.length > 0;
  const hasReading = Boolean(visual.reading?.lines?.length); // истории может не быть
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
        {course.track ? (
          <div className={`${styles.grid} ${hasLetters ? styles.withAlphabet : ''}`}>
            <RuleBlock
              rule={visual.rule}
              note={visual.note}
              lang={lang}
              contentLang={contentLang}
            />
            {hasLetters && <AlphabetBlock letters={letters} lang={lang} speech={speech} />}
            <ExamplesBlock visual={visual} lang={lang} speech={speech} />
            {lesson.board && (
              <div className={styles.wide}>
                <Block number={3} title={t.boardSteps.title}>
                  <ChessSteps lessonId={lesson._id} onDone={onBoardDone} />
                </Block>
              </div>
            )}
            {words.length > 0 && (
              <WordsBlock
                number={lesson.board ? 4 : 3}
                words={words}
                lang={lang}
                speech={speech}
              />
            )}
            {hasReading && (
              <ReadingBlock
                reading={visual.reading}
                friend={visual.friend}
                lang={lang}
                contentLang={contentLang}
                speech={speech}
              />
            )}
            {lang && hasReading && <ListeningBlock lines={visual.reading.lines} speech={speech} />}
          </div>
        ) : (
          <GeneralBlocks lesson={lesson} contentLang={contentLang} speech={speech} />
        )}
      </div>
      {course.track && <Details lesson={lesson} lang={lang} contentLang={contentLang} />}
    </>
  );
}

// Подробное объяснение. Сначала закрыто: главное уже есть в блоках
function Details({ lesson, lang, contentLang }) {
  const { ui } = useLocale();
  if (!hasExplanation(lesson)) {
    return null;
  }
  return (
    <details className={styles.details}>
      <summary>{ui.lesson.visual.details}</summary>
      <div className={styles.explanation}>
        <Explanation lesson={lesson} lang={lang} contentLang={contentLang} />
      </div>
    </details>
  );
}
