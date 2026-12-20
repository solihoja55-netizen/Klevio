import { useLocale } from '@/context/LocaleContext';
import { Block } from './Block';
import { ExamplesBlock } from './ExamplesBlock';
import { Explanation, hasExplanation } from './Explanation';
import { LessonFigure } from './LessonFigure';
import { ReadingBlock } from './ReadingBlock';
import { RuleBlock } from './RuleBlock';
import { TermsBlock } from './TermsBlock';
import styles from './VisualLesson.module.css';

// Блоки урока обычного курса, например арифметики. Объяснение здесь главное, поэтому оно
// открыто и стоит сразу после правила. Озвучки нет
export function GeneralBlocks({ lesson, contentLang, speech }) {
  const { ui, fill } = useLocale();
  const t = ui.lesson.visual;
  const { title, visual, words } = lesson;
  const hasText = Boolean(visual.figure) || hasExplanation(lesson);
  const hasTerms = words.length > 0;
  const examplesNumber = hasText ? 3 : 2; // пустого блока нет, и номера идут подряд

  return (
    <div className={styles.grid}>
      <div className={styles.wide}>
        <RuleBlock rule={visual.rule} note={visual.note} contentLang={contentLang} />
      </div>
      {hasText && (
        <div className={styles.wide}>
          <Block number={2} title={t.explanation}>
            <LessonFigure figure={visual.figure} label={fill(t.figure, { title })} />
            <div className={styles.openText}>
              <Explanation lesson={lesson} contentLang={contentLang} />
            </div>
          </Block>
        </div>
      )}
      <div className={hasTerms ? styles.half : styles.wide}>
        <ExamplesBlock number={examplesNumber} visual={visual} speech={speech} />
      </div>
      {hasTerms && (
        <div className={styles.half}>
          <TermsBlock number={examplesNumber + 1} words={words} />
        </div>
      )}
      <div className={styles.wide}>
        <ReadingBlock
          number={examplesNumber + (hasTerms ? 2 : 1)}
          reading={visual.reading}
          friend={visual.friend}
          contentLang={contentLang}
          speech={speech}
        />
      </div>
    </div>
  );
}
