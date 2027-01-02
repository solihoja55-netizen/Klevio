import { useCallback, useEffect, useState } from 'react';
import { BackLink } from '@/components/course/BackLink';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Section } from '@/components/ui/Section';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import { ChessSteps } from './chess/ChessSteps';
import { StepLesson } from './chess/StepLesson';
import { ChessBoard } from './ChessBoard';
import { ContentLanguage, getContentLang } from './ContentLanguage';
import { FavoriteButton } from './FavoriteButton';
import { Homework } from './Homework';
import styles from './LessonContent.module.css';
import { LessonFinish } from './LessonFinish';
import { LessonNav } from './LessonNav';
import { Figure, LessonText } from './LessonText';
import { NoteEditor } from './NoteEditor';
import { PracticeLink } from './practice/PracticeLink';
import { VisualLesson } from './visual/VisualLesson';
import { WordCards } from './WordCards';

export function LessonContent({ initialLesson, userId }) {
  const { ui, fill } = useLocale();
  const t = ui.lesson;
  const { selectCourse, refresh } = useCabinet();
  const [lesson, setLesson] = useState(initialLesson);
  useEffect(() => setLesson(initialLesson), [initialLesson]); // сменили язык — пришёл перевод
  usePageTitle(lesson.title);

  const { course } = lesson;
  const index = course.lessons.findIndex(({ _id }) => _id === lesson._id);
  const isStepLesson = Boolean(lesson.board) && !lesson.visual; // урок шахмат лентой шагов
  const position = fill(t.position, { number: index + 1, total: course.lessons.length });

  // Урок могли открыть по ссылке из другого курса: меню показывает курс этого урока
  useEffect(() => {
    selectCourse(course._id);
  }, [course._id, selectCourse]);

  // Задания на доске решены: открываем тест, не загружая урок заново
  const handleBoardDone = useCallback(
    () => setLesson((old) => ({ ...old, board: { ...old.board, isDone: true } })),
    [],
  );

  async function markCompleted() {
    await api('PUT', `/lessons/${lesson._id}/complete`);
    // Сервер открыл домашнее задание: получаем урок заново, уже с его условием
    const { data } = await api('GET', `/lessons/${lesson._id}`);
    setLesson(data);
    refresh();
  }

  return (
    <>
      {isStepLesson && (
        <StepLesson lesson={lesson} position={position} onBoardDone={handleBoardDone} />
      )}
      {!isStepLesson && lesson.visual && (
        <VisualLesson lesson={lesson} position={position} onBoardDone={handleBoardDone} />
      )}
      {!isStepLesson && !lesson.visual && (
        <PlainLesson lesson={lesson} position={position} onBoardDone={handleBoardDone} />
      )}
      {!isStepLesson && (
        <Section>
          <NoteEditor lessonId={lesson._id} userId={userId} />
        </Section>
      )}
      <Section>
        <LessonFinish
          test={lesson.test}
          isCompleted={lesson.isCompleted}
          isLocked={Boolean(lesson.board) && !lesson.board.isDone && !lesson.isCompleted}
          onComplete={markCompleted}
        />
        {lesson.hasPractice && <PracticeLink lessonId={lesson._id} />}
        {lesson.assignments.length > 0 && (
          <Homework assignments={lesson.assignments} hasTest={Boolean(lesson.test)} />
        )}
      </Section>
      {isStepLesson && (
        <Section>
          <NoteEditor lessonId={lesson._id} userId={userId} />
        </Section>
      )}
      <Section>
        {/* Следующий урок сервер откроет, только когда пройден этот */}
        <LessonNav
          previous={course.lessons[index - 1]}
          next={lesson.isCompleted ? course.lessons[index + 1] : undefined}
        />
      </Section>
    </>
  );
}

// Урок без оформления: обычный текст и карточки слов
function PlainLesson({ lesson, position, onBoardDone }) {
  const { ui } = useLocale();
  const t = ui.lesson;
  const { course, words } = lesson;
  const contentLang = getContentLang({ ...course, contentLocale: lesson.contentLocale });

  return (
    <>
      <BackLink href="/learn" text={t.toLessons} />
      <h1 className={styles.title} lang={contentLang} dir="auto">
        {lesson.title}
      </h1>
      <p className={styles.position}>{position}</p>
      <ContentLanguage lang={contentLang} />
      <FavoriteButton lessonId={lesson._id} initialIsFavorite={lesson.isFavorite} />
      <Section>
        {lesson.content.trim() ? (
          <div lang={contentLang} dir="ltr">
            <LessonText text={lesson.content} />
          </div>
        ) : (
          <p>{t.empty}</p>
        )}
        {lesson.images.map((image, i) => (
          <Figure key={i} src={image.url} caption={image.alt} />
        ))}
        {lesson.chessPosition && <ChessBoard fen={lesson.chessPosition} />}
      </Section>
      {lesson.board && (
        <Section>
          <h2>{t.boardSteps.title}</h2>
          <ChessSteps lessonId={lesson._id} onDone={onBoardDone} />
        </Section>
      )}
      {words.length > 0 && (
        <Section>
          <WordCards words={words} hero={getCategoryHero(course.category?.slug)} track={course.track} />
        </Section>
      )}
    </>
  );
}
