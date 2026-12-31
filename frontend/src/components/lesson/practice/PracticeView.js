'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BackLink } from '@/components/course/BackLink';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { HeroStage } from '@/components/test/HeroStage';
import { Loader } from '@/components/ui/Loader';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Section } from '@/components/ui/Section';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { AccessError } from '../AccessError';
import { PracticeTask } from './PracticeTask';
import styles from './PracticeView.module.css';

const LOADING = { practice: null, error: null };

// Тренажёр «Ещё задачи». Задачи придумывает и проверяет сервер
export function PracticeView({ id }) {
  const { ui, getErrorText } = useLocale();
  const { selectCourse, refreshRewards, showToast } = useCabinet();
  const path = `/lessons/${encodeURIComponent(id)}`;
  const { data: lesson, error: lessonError, reload } = useApi(path);
  const [state, setState] = useState(LOADING);
  const [result, setResult] = useState(null); // ответ сервера на решённую задачу
  const isStale = useRef(false); // есть решённые задачи, о которых кабинет ещё не знает
  const isReady = Boolean(lesson);

  const open = useCallback(async () => {
    setState(LOADING);
    setResult(null);
    try {
      const { data } = await api('POST', `${path}/practice`);
      setState({ practice: data, error: null });
    } catch (error) {
      setState({ practice: null, error });
    }
  }, [path]);

  useEffect(() => {
    if (isReady) {
      open();
    }
  }, [isReady, open]);

  // Урок могли открыть по ссылке из другого курса: меню показывает курс этого урока
  const courseId = lesson?.course._id;
  useEffect(() => {
    if (courseId) {
      selectCourse(courseId);
    }
  }, [courseId, selectCourse]);

  // Кабинет обновляем не после каждой задачи, иначе быстрый ученик упрётся в лимит запросов.
  // Хватает конца пачки, когда приходят алмазы, и ухода со страницы
  function handleResult(data) {
    setResult(data);
    if (data.status !== 'right') {
      return;
    }
    const isPackDone = data.next.pack.done === 0;
    isStale.current = !isPackDone;
    if (isPackDone) {
      refreshRewards();
    }
  }

  const refreshLatest = useRef(refreshRewards);
  refreshLatest.current = refreshRewards;
  useEffect(
    () => () => {
      if (isStale.current) {
        refreshLatest.current();
      }
    },
    [],
  );

  // Задачу уже решили в другой вкладке: берём новую
  function handleLost(error) {
    showToast(getErrorText(error));
    open();
  }

  function handleNext() {
    setState({ practice: result.next, error: null });
    setResult(null);
  }

  const { practice } = state;
  const error = lessonError ?? state.error;
  if (error) {
    return (
      <Section>
        <AccessError
          error={error}
          notFound={lessonError ? ui.lesson.notFound : { title: ui.practice.title, text: getErrorText(error) }}
          onRetry={lessonError ? reload : open}
        />
      </Section>
    );
  }
  if (!practice) {
    return (
      <Section>
        <Loader />
      </Section>
    );
  }

  const isAnswered = Boolean(result?.next);
  // После ответа полоска уже показывает новую задачу в пачке
  const { pack, level, maxLevel } = isAnswered ? result.next : practice;
  let mood = 'idle';
  if (isAnswered) {
    mood = result.status === 'right' ? 'win' : 'sad';
  }
  return (
    <>
      <BackLink href={`/lessons/${lesson._id}`} text={ui.result.toLesson} />
      <h1 className={styles.title}>{ui.practice.title}</h1>
      <p className={styles.lesson} dir="auto">
        {lesson.title}
      </p>
      <Pack pack={pack} level={level} maxLevel={maxLevel} />
      <div className={styles.grid}>
        <div className={styles.hero}>
          <HeroStage key={practice.task._id} hero={getCategoryHero(lesson.course.category?.slug)} state={mood} />
        </div>
        <PracticeTask
          key={practice.task._id}
          task={practice.task}
          path={`${path}/practice/answer`}
          result={result}
          onResult={handleResult}
          onLost={handleLost}
          onNext={handleNext}
        />
      </div>
    </>
  );
}

// Сколько верных задач осталось до награды
function Pack({ pack, level, maxLevel }) {
  const { ui, fill, plural } = useLocale();
  const t = ui.practice;
  const text = fill(t.pack, { done: pack.done, size: pack.size });
  return (
    <div className={styles.pack}>
      <ProgressBar percent={(pack.done / pack.size) * 100} label={text} />
      <p>
        <span>{text}</span>
        <span>{fill(t.level, { level, max: maxLevel })}</span>
      </p>
      <p>
        {pack.reward > 0
          ? fill(t.reward, { diamonds: plural(pack.reward, ui.diamondCount) })
          : t.noReward}
      </p>
    </div>
  );
}
