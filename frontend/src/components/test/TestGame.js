import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import { useSecondsLeft } from '@/hooks/useSecondsLeft';
import { api } from '@/lib/api';
import { HeroStage } from './HeroStage';
import { Question } from './Question';
import styles from './TestGame.module.css';
import { TestHud } from './TestHud';

const GUARD_MS = 400;

function findNext(attempt) {
  return attempt.questions.find(({ answer }) => !answer)?._id;
}

// Сменили язык посреди теста: берём с сервера только тексты. Порядок вариантов на всех языках один,
// поэтому ответы, жизни и открытый вопрос остаются как были
function useTranslatedQuestions(attemptId, setAttempt) {
  const { code } = useLocale();
  const loadedCode = useRef(code);

  useEffect(() => {
    if (loadedCode.current === code) {
      return undefined;
    }
    let isOld = false;
    api('GET', `/attempts/${attemptId}`).then(
      ({ data }) => {
        if (isOld) {
          return;
        }
        loadedCode.current = code;
        const texts = new Map(data.questions.map((item) => [item._id, item]));
        setAttempt((old) => ({
          ...old,
          questions: old.questions.map((item) => {
            const { text, options } = texts.get(item._id);
            return { ...item, text, options };
          }),
        }));
      },
      () => {}, // тест можно пройти и на прежнем языке
    );
    return () => {
      isOld = true;
    };
  }, [code, attemptId, setAttempt]);
}

// Вопросы теста. Верно или нет, жизни и алмазы приходят с сервера, здесь их только показываем
export function TestGame({ initialAttempt, course }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState(initialAttempt);
  const [questionId, setQuestionId] = useState(() => findNext(initialAttempt));
  const [chosen, setChosen] = useState(null); // ответ, который сейчас проверяет сервер
  const [loss, setLoss] = useState(null); // что отнял последний ответ: { lives, diamonds }
  const [error, setError] = useState(null);
  const isBusy = useRef(false);
  const shownAt = useRef(0);

  const question = attempt.questions.find(({ _id }) => _id === questionId);
  const isFinished = attempt.status !== 'active';

  function openResult() {
    router.replace(`/attempts/${attempt._id}`);
  }

  const secondsLeft = useSecondsLeft(attempt, openResult);

  // Пока загружали попытку, она закончилась: спрашивать уже нечего
  const isOver = !question;
  useEffect(() => {
    if (isOver) {
      router.replace(`/attempts/${initialAttempt._id}`);
    }
  }, [isOver, initialAttempt._id, router]);

  useEffect(() => {
    shownAt.current = Date.now();
  }, [questionId]);

  useTranslatedQuestions(attempt._id, setAttempt);

  // Сервер засчитал ответ: сравниваем с тем, что было, и показываем разницу
  function showAnswer(summary, answer) {
    setLoss({
      lives: attempt.lives - summary.lives,
      diamonds: attempt.possibleDiamonds - summary.possibleDiamonds,
    });
    // old, а не attempt: пока ждали ответ, вопросы могли перевестись на другой язык
    setAttempt((old) => ({
      ...old,
      ...summary,
      questions: old.questions.map((item) =>
        item._id === questionId ? { ...item, answer } : item,
      ),
    }));
  }

  // Ответ не пришёл. Сам запрос не повторяем, а спрашиваем, успел ли сервер его засчитать
  async function checkAnswer(failure) {
    try {
      const { data: fresh } = await api('GET', `/attempts/${attempt._id}`);
      const { answer } = fresh.questions.find(({ _id }) => _id === questionId);

      if (answer) {
        showAnswer(fresh, answer);
      } else if (fresh.status !== 'active') {
        openResult(); // время вышло раньше, чем ответ дошёл
      } else {
        setAttempt(fresh);
        setError(failure.isUnavailable ? { code: 'ANSWER_NOT_SENT' } : failure);
      }
    } catch (secondFailure) {
      setError(secondFailure); // можно нажать ещё раз: дважды сервер не засчитает
    }
  }

  // value: номер варианта, а у вопроса с isFree — поле доски
  async function handleAnswer(value) {
    // Второй щелчок двойного нажатия по «Начать» или «Следующий вопрос» мог попасть
    // в вариант нового вопроса. Такой щелчок не считаем ответом
    if (isBusy.current || Date.now() - shownAt.current < GUARD_MS) {
      return;
    }
    isBusy.current = true;
    setError(null);
    setChosen(value);
    try {
      const { data } = await api('POST', `/attempts/${attempt._id}/answer`, {
        questionId,
        ...(question.isFree ? { square: value } : { option: value }),
      });
      const { option, square, isCorrect } = data;
      showAnswer(data.attempt, { option, square, isCorrect });
    } catch (failure) {
      await checkAnswer(failure);
    } finally {
      isBusy.current = false;
      setChosen(null);
    }
  }

  function handleNext() {
    if (isFinished) {
      openResult();
      return;
    }
    setLoss(null);
    setQuestionId(findNext(attempt));
  }

  if (isOver) {
    return null;
  }

  const { answer } = question;
  let mood = 'idle';
  if (answer) {
    mood = answer.isCorrect ? 'win' : 'sad';
  }

  return (
    <Section>
      <TestHud attempt={attempt} secondsLeft={secondsLeft} loss={loss} />
      <div className={`${styles.grid} ${question.fen ? styles.withBoard : ''}`}>
        {/* key: у нового вопроса герой и варианты начинают сначала. Ключи соседей должны различаться */}
        <HeroStage
          key={`hero-${questionId}`}
          hero={getCategoryHero(course.category?.slug)}
          state={mood}
        />
        <Question
          key={`question-${questionId}`}
          question={question}
          number={attempt.questions.indexOf(question) + 1}
          total={attempt.questions.length}
          chosen={chosen}
          loss={loss}
          error={error}
          isLast={isFinished}
          onAnswer={handleAnswer}
          onNext={handleNext}
        />
      </div>
    </Section>
  );
}
