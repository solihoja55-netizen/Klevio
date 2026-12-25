import { useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { Block } from '../visual/Block';
import { mountTrainer } from './engine';
import styles from './TrainerBlock.module.css';

// Тренажёр в уроке «Развития мышления». Игру рисует engine.js, а здесь мы
// сообщаем серверу о начале игры и о результате: он сам считает время и решает, начислять ли алмазы
export function TrainerBlock({ number, trainers, lessonId }) {
  const { ui, fill, getErrorText } = useLocale();
  const t = ui.lesson.trainer;
  const { status } = useAuth();
  const { refresh } = useCabinet();
  const ref = useRef(null);
  // Свежие тексты и функции для колбэка, который живёт дольше одного рендера
  const latest = useRef({});
  latest.current = { t, fill, getErrorText, status, refresh };

  useEffect(() => {
    const host = ref.current;
    // Гостю номер игры не нужен: его результат не сохраняем
    async function onStart(trainer) {
      if (latest.current.status !== 'user') {
        return null;
      }
      const { data } = await api('POST', '/rewards/trainers/start', { trainer });
      return data.sessionId;
    }
    async function onResult(trainer, score, game) {
      const { t: text, fill: put, getErrorText: errorText, status: who, refresh: update } = latest.current;
      if (who !== 'user') {
        return text.guest;
      }
      try {
        const sessionId = await game;
        const { data } = await api('POST', '/rewards/trainers', { trainer, sessionId, score });
        if (data.earned > 0) {
          update?.();
        }
        const parts = [];
        if (data.isRecord) parts.push(text.record);
        if (data.earned > 0) {
          parts.push(put(text.earned, { amount: data.earned }));
        } else if (data.playsLeft === 0) {
          // Если награды ещё есть, а алмазов нет, игра просто не пройдена: тогда пишем только остаток
          parts.push(text.noReward);
        }
        parts.push(put(text.left, { plays: data.playsLeft, records: data.recordsLeft }));
        return parts.join(' ');
      } catch (error) {
        return errorText(error);
      }
    }
    const stops = trainers.map((key) => {
      const box = document.createElement('div');
      host.append(box);
      return mountTrainer(box, key, { onStart, onResult });
    });
    return () => {
      stops.forEach((stop) => stop());
      host.innerHTML = '';
    };
    // Тренажёр пересоздаём только при смене урока
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, trainers.join()]);

  return (
    <Block number={number} title={t.title}>
      <p className={styles.note}>{fill(t.rules, { play: 2, record: 5 })}</p>
      <div ref={ref} className={styles.wrap} />
    </Block>
  );
}
