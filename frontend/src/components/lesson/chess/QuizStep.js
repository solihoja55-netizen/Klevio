import { useState } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Button } from '@/components/ui/Button';
import { OptionButton } from '@/components/ui/OptionButton';
import { useLocale } from '@/context/LocaleContext';
import styles from './ChessSteps.module.css';
import { StepFrame } from './StepFrame';
import { useStepAnswer } from './useStepAnswer';

const SHORT = 8; // букв в варианте

// «Проверь себя»: вопрос с вариантами или «нажми на поле»
export function QuizStep({ lessonId, number, step, onNext, onDone, onLost }) {
  const { ui } = useLocale();
  const t = ui.lesson.boardSteps;
  const answer = useStepAnswer({ lessonId, number, path: 'answer', onDone, onLost });
  const { response, isBlocked, send } = answer;
  const [chosen, setChosen] = useState(null); // номер варианта или поле
  const isSolved = response?.status === 'solved';
  const right = isSolved ? null : response?.answer; // третья ошибка: показываем верный ответ
  const canAnswer = !isBlocked && !isSolved;

  function choose(value, body) {
    if (canAnswer) {
      setChosen(value);
      send(body);
    }
  }

  function getState(i) {
    if (chosen === i) {
      if (isBlocked) {
        return 'selected';
      }
      return isSolved ? 'correct' : 'wrong';
    }
    return right?.option === i ? 'correct' : 'idle';
  }

  const isOnBoard = !step.options;
  const isShort = step.options?.every((option) => option.length <= SHORT); // встанут в один ряд
  const isWrong = isOnBoard && chosen && !isBlocked && !isSolved;
  return (
    <StepFrame
      kind="quiz"
      text={step.text}
      hint={step.hint}
      answer={answer}
      board={
        <ChessBoard
          fen={step.fen}
          circles={step.marks}
          marked={isOnBoard && chosen && !isWrong ? [chosen] : []}
          checked={isWrong ? chosen : undefined}
          hinted={isOnBoard ? (right?.squares ?? (isSolved ? [chosen] : [])) : []}
          onSquare={isOnBoard ? ({ name }) => choose(name, { square: name }) : undefined}
          hideTurn
        />
      }
    >
      {step.options && !isSolved && (
        <div className={`${styles.options} ${isShort ? styles.inRow : ''}`}>
          {step.options.map((option, i) => (
            <OptionButton
              key={i}
              state={getState(i)}
              disabled={!canAnswer}
              onClick={() => choose(i, { option: i })}
            >
              <span dir="auto">{option}</span>
            </OptionButton>
          ))}
        </div>
      )}
      {isSolved && (
        <Button onClick={() => onNext(response.next)} autoFocus>
          {t.next}
        </Button>
      )}
    </StepFrame>
  );
}
