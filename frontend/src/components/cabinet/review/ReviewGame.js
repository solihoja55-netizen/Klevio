import { useEffect, useRef, useState } from 'react';
import { WordPicture } from '@/components/lesson/visual/WordsBlock';
import { HeroStage } from '@/components/test/HeroStage';
import { Button } from '@/components/ui/Button';
import { OptionButton } from '@/components/ui/OptionButton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { getCourseLang } from '@/lib/language';
import styles from './ReviewView.module.css';

const GUARD_MS = 400;

const findNext = (review) => review.questions.find(({ answer }) => !answer)?._id;

// Вопросы тренировки. Верно или нет, решает сервер, здесь только показываем
export function ReviewGame({ review, course, hero, onChange, onLost, onFinish }) {
  const { ui, fill } = useLocale();
  const [questionId, setQuestionId] = useState(() => findNext(review));
  const [chosen, setChosen] = useState(null); // ответ, который сейчас проверяет сервер
  const [error, setError] = useState(null);
  const shownAt = useRef(0);

  const { questions } = review;
  const question = questions.find(({ _id }) => _id === questionId);
  const done = questions.filter(({ answer }) => answer).length;

  useEffect(() => {
    shownAt.current = Date.now();
  }, [questionId]);

  async function handleAnswer(option) {
    // Второй щелчок двойного нажатия по «Следующий вопрос» ответом не считаем
    if (chosen !== null || Date.now() - shownAt.current < GUARD_MS) {
      return;
    }
    setError(null);
    setChosen(option);
    try {
      const { data } = await api('POST', `/reviews/${review._id}/answer`, { questionId, option });
      onChange(data);
    } catch (failure) {
      if (failure.code === 'REVIEW_NOT_FOUND') {
        onLost(failure);
        return;
      }
      setError(failure); // можно нажать ещё раз: дважды сервер не засчитает
    }
    setChosen(null);
  }

  function handleNext() {
    if (review.isActive) {
      setQuestionId(findNext(review));
    } else {
      onFinish();
    }
  }

  let mood = 'idle';
  if (question.answer) {
    mood = question.answer.isCorrect ? 'win' : 'sad';
  }
  return (
    <>
      <div className={styles.progress}>
        <ProgressBar
          percent={(done / questions.length) * 100}
          label={fill(ui.test.progress, { done, total: questions.length })}
        />
      </div>
      <div className={styles.grid}>
        <div className={styles.hero}>
          <HeroStage key={questionId} hero={hero} state={mood} />
        </div>
        <Question
          key={questionId}
          question={question}
          number={questions.indexOf(question) + 1}
          total={questions.length}
          lang={getCourseLang(course.track)}
          chosen={chosen}
          error={error}
          isLast={!review.isActive}
          onAnswer={handleAnswer}
          onNext={handleNext}
        />
      </div>
    </>
  );
}

function Question({ question, number, total, lang, chosen, error, isLast, onAnswer, onNext }) {
  const { ui, fill, getErrorText } = useLocale();
  const t = ui.review;
  const titleRef = useRef(null);
  const { kind, text, picture, options, answer } = question;
  const isToWord = kind === 'toWord';

  // Новый вопрос: программа чтения экрана читает его, а с клавиатуры удобно идти к вариантам
  useEffect(() => {
    titleRef.current.focus({ preventScroll: true });
  }, []);

  function getState(i) {
    if (!answer) {
      return chosen === i ? 'selected' : 'idle';
    }
    if (answer.correct === i) {
      return 'correct';
    }
    return answer.option === i ? 'wrong' : 'idle';
  }

  return (
    <div>
      <p className={styles.number}>{fill(ui.test.question, { number, total })}</p>
      <h2 ref={titleRef} tabIndex={-1} className={styles.question}>
        <small>{isToWord ? t.toWord : t.toTranslation}</small>
        <WordPicture picture={picture} />
        <span dir="auto" lang={isToWord ? undefined : lang}>
          {text}
        </span>
      </h2>
      {options.map((option, i) => (
        <OptionButton
          key={i}
          state={getState(i)}
          disabled={Boolean(answer) || chosen !== null}
          onClick={() => onAnswer(i)}
        >
          <span dir="auto" lang={isToWord ? lang : undefined}>
            {option}
          </span>
        </OptionButton>
      ))}
      <div className={styles.feedback} aria-live="polite">
        {answer && (
          <>
            <strong className={answer.isCorrect ? styles.right : styles.wrong}>
              {answer.isCorrect
                ? ui.test.right[number % ui.test.right.length]
                : fill(t.wrong, { answer: options[answer.correct] })}
            </strong>
            <Button onClick={onNext} autoFocus>
              {isLast ? ui.test.toResult : ui.test.next}
            </Button>
          </>
        )}
        {!answer && error && <strong className={styles.wrong}>{getErrorText(error)}</strong>}
        <SlowNote isWaiting={chosen !== null} />
      </div>
    </div>
  );
}
