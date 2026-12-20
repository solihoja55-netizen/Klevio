import { useLocale } from '@/context/LocaleContext';
import { Block } from './Block';
import { CodeWindow } from './CodeWindow';
import { ExamplesBlock } from './ExamplesBlock';
import { Explanation, hasExplanation } from './Explanation';
import { LessonFigure } from './LessonFigure';
import { ReadingBlock } from './ReadingBlock';
import { RuleBlock } from './RuleBlock';
import { TermsBlock } from './TermsBlock';
import styles from './VisualLesson.module.css';

// Блоки урока обычного курса, например арифметики. Объяснение здесь главное, поэтому оно
// открыто и стоит сразу после правила. В уроках IT перед ним окно с кодом. Озвучки нет
export function GeneralBlocks({ lesson, contentLang, speech }) {
  const { ui, fill } = useLocale();
  const t = ui.lesson.visual;
  const { title, visual, words } = lesson;
  const hasCode = visual.figure?.type === 'code';
  const picture = hasCode ? undefined : visual.figure;
  const hasText = Boolean(picture) || hasExplanation(lesson);
  const hasTerms = words.length > 0;
  // Пустого блока нет, и номера идут подряд
  const textNumber = hasCode ? 3 : 2;
  const examplesNumber = hasText ? textNumber + 1 : textNumber;

  return (
    <div className={styles.grid}>
      <div className={styles.wide}>
        <RuleBlock rule={visual.rule} note={visual.note} contentLang={contentLang} />
      </div>
      {hasCode && (
        <div className={styles.wide}>
          <CodeWindow key={lesson._id} number={2} figure={visual.figure} />
        </div>
      )}
      {hasText && (
        <div className={styles.wide}>
          <Block number={textNumber} title={t.explanation}>
            <LessonFigure figure={picture} label={fill(t.figure, { title })} />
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
