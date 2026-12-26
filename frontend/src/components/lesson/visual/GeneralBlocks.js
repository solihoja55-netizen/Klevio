import { useLocale } from '@/context/LocaleContext';
import { PhotoCredits, photoKeys, WorldFacts, WorldHero, WorldInteractive, WorldMapQuiz, WorldPlanetGame } from '../world/WorldBlocks';
import { CalcBlock } from '../calc/CalcBlock';
import { StudioBlock } from '../studio/StudioBlock';
import { TrainerBlock } from '../trainer/TrainerBlock';
import { Block } from './Block';
import { CodeWindow } from './CodeWindow';
import { ExamplesBlock } from './ExamplesBlock';
import { Explanation, hasExplanation } from './Explanation';
import { LearnBlock } from './LearnBlock';
import { LessonFigure } from './LessonFigure';
import { ReadingBlock } from './ReadingBlock';
import { RuleBlock } from './RuleBlock';
import { TermsBlock } from './TermsBlock';
import styles from './VisualLesson.module.css';

// Живой блок, который ставим сразу после правила, а не после объяснения
const FIRST = new Set(['tour', 'planets']);

// Блоки урока обычного курса, например арифметики. Объяснение здесь главное, поэтому оно
// открыто и стоит сразу после правила. В уроках IT перед ним окно с кодом, в «Знаниях о
// мире» — глобус, планетарий или опыт, в «Развитии мышления» после него тренажёр, в «Бизнесе и
// финансах» — калькулятор. Озвучки нет
export function GeneralBlocks({ lesson, contentLang, speech }) {
  const { ui, fill } = useLocale();
  const t = ui.lesson.visual;
  const { _id: id, title, visual, words } = lesson;
  const world = visual.world;
  const hasCode = visual.figure?.type === 'code';
  const picture = hasCode ? undefined : visual.figure;
  const hasText = Boolean(picture) || hasExplanation(lesson) || Boolean(world?.hero);
  // Больше четырёх слов — это не термины, а то, что нужно выучить: флаги, столицы.
  // Тогда они идут отдельным широким блоком «Выучи» после объяснения
  const isLearn = words.length > 4;
  const hasTerms = words.length > 0 && !isLearn;
  const photos = world ? photoKeys(lesson) : [];

  // Номера идут подряд, сколько бы блоков ни было
  let n = 1;
  const next = () => ++n;
  const live = world?.mode ? <WorldInteractive key={`w${id}`} world={world} lessonId={id} /> : null;
  const blocks = [];
  const wide = (key, node) => blocks.push(<div key={key} className={styles.wide}>{node}</div>);

  if (hasCode) wide('code', <CodeWindow key={id} number={next()} figure={visual.figure} />);
  if (live && FIRST.has(world.mode)) wide('live', <WorldInteractive world={world} lessonId={id} number={next()} />);
  if (hasText) {
    wide(
      'text',
      <Block number={next()} title={t.explanation}>
        <WorldHero hero={world?.hero} />
        <LessonFigure figure={picture} label={fill(t.figure, { title })} />
        <div className={styles.openText}>
          <Explanation lesson={lesson} contentLang={contentLang} />
          <WorldFacts facts={world?.facts} />
        </div>
      </Block>,
    );
  }
  if (live && !FIRST.has(world.mode)) wide('live', <WorldInteractive world={world} lessonId={id} number={next()} />);
  if (world?.mode === 'planets' && world.planets?.length === 8) wide('game', <WorldPlanetGame world={world} lessonId={id} number={next()} />);
  if (visual.trainers?.length) wide('trainer', <TrainerBlock number={next()} trainers={visual.trainers} lessonId={id} />);
  if (visual.calculator) wide('calc', <CalcBlock key={id} number={next()} calculator={visual.calculator} />);
  if (visual.studio) wide('studio', <StudioBlock key={id} number={next()} studio={visual.studio} />);
  if (isLearn) wide('learn', <LearnBlock key={id} number={next()} words={words} />);
  const examplesNumber = next();
  blocks.push(
    <div key="examples" className={hasTerms ? styles.half : styles.wide}>
      <ExamplesBlock number={examplesNumber} visual={visual} speech={speech} />
    </div>,
  );
  if (hasTerms) {
    blocks.push(
      <div key="terms" className={styles.half}>
        <TermsBlock number={next()} words={words} />
      </div>,
    );
  }
  if (world?.mapQuiz?.length) wide('quiz', <WorldMapQuiz world={world} lessonId={id} number={next()} />);
  // Истории нет в уроках «Бизнеса и финансов»
  if (visual.reading?.lines?.length) {
    wide(
      'reading',
      <ReadingBlock number={next()} reading={visual.reading} friend={visual.friend} contentLang={contentLang} speech={speech} />,
    );
  }
  if (photos.length) wide('photos', <PhotoCredits number={next()} keys={photos} />);

  return (
    <div className={styles.grid}>
      <div className={styles.wide}>
        <RuleBlock rule={visual.rule} note={visual.note} contentLang={contentLang} />
      </div>
      {blocks}
    </div>
  );
}
