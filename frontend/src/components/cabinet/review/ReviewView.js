'use client';

import { useState } from 'react';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { HeroStage } from '@/components/test/HeroStage';
import { Button } from '@/components/ui/Button';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { CourseGate } from '../CourseGate';
import { PageState } from '../PageState';
import { ReviewGame } from './ReviewGame';
import { getReviewText } from './ReviewPanel';
import styles from './ReviewView.module.css';

export function ReviewView() {
  const { ui } = useLocale();
  return (
    <CourseGate>
      {({ course }) => (
        <>
          <h1>{ui.review.title}</h1>
          <Review key={course._id} course={course} />
        </>
      )}
    </CourseGate>
  );
}

// Сначала счётчик и кнопка, потом вопросы, в конце итог. Всё считает сервер
function Review({ course }) {
  const { getErrorText } = useLocale();
  const { refresh: refreshCabinet, showToast } = useCabinet();
  const state = useApi(`/courses/${course._id}/review`);
  const starting = useAction();
  const [review, setReview] = useState(null); // тренировка с сервера
  const [isPlaying, setIsPlaying] = useState(false);
  const hero = getCategoryHero(course.category?.slug);

  // Незаконченную тренировку сервер вернёт вместе с ответами
  const start = () =>
    starting.run(async () => {
      const { data } = await api('POST', `/courses/${course._id}/review`);
      setReview(data);
      setIsPlaying(true);
    });

  function handleChange(next) {
    setReview(next);
    if (!next.isActive) {
      state.refresh();
      refreshCabinet(); // алмазы, серия и задания
    }
  }

  // Тренировка устарела: возвращаемся к началу
  function handleLost(error) {
    showToast(getErrorText(error));
    setReview(null);
    setIsPlaying(false);
    state.refresh();
  }

  if (isPlaying) {
    return (
      <ReviewGame
        review={review}
        course={course}
        hero={hero}
        onChange={handleChange}
        onLost={handleLost}
        onFinish={() => setIsPlaying(false)}
      />
    );
  }
  return (
    <PageState state={state}>
      {(data) => (
        <div className={styles.grid}>
          <HeroStage hero={hero} state={review ? 'win' : 'idle'} />
          <div>
            {review && <Result result={review.result} />}
            <Start data={data} isAgain={Boolean(review)} starting={starting} onStart={start} />
          </div>
        </div>
      )}
    </PageState>
  );
}

function Start({ data, isAgain, starting, onStart }) {
  const locale = useLocale();
  const { ui, fill, plural, getErrorText } = locale;
  const t = ui.review;
  return (
    <>
      <p className={styles.count}>{getReviewText(data, locale)}</p>
      {data.due > 0 ? (
        <>
          {!isAgain && <p>{fill(t.rules, { count: data.perSession })}</p>}
          <p>
            {data.reward > 0
              ? fill(t.reward, { diamonds: plural(data.reward, ui.diamondCount) })
              : t.noReward}
          </p>
          <Button disabled={starting.isSending} onClick={onStart}>
            {isAgain ? t.again : t.start}
          </Button>
        </>
      ) : (
        <Button href="/learn">{ui.lesson.toLessons}</Button>
      )}
      {starting.error && (
        <p className={styles.wrong} role="alert">
          {getErrorText(starting.error)}
        </p>
      )}
    </>
  );
}

function Result({ result }) {
  const { ui, fill, plural } = useLocale();
  const t = ui.review;
  return (
    <div className={styles.result} role="status">
      <h2>{fill(t.score, { correct: result.correct, total: result.total })}</h2>
      <p>{fill(t.learned, { count: result.learnedTotal })}</p>
      {result.diamonds > 0 && (
        <p className={styles.diamonds}>
          <bdi dir="ltr">+</bdi>
          {plural(result.diamonds, ui.diamondCount)}
        </p>
      )}
    </div>
  );
}
