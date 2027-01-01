'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { useStreak } from '@/context/StreakContext';
import { useApi } from '@/hooks/useApi';
import { useNextLevel } from '@/hooks/useNextLevel';
import { api } from '@/lib/api';
import { readCurrentCourse, saveCurrentCourse } from '@/lib/currentCourse';
import { withTimeZone } from '@/lib/timeZone';

const CabinetContext = createContext(null);
const TOAST_MS = 3500;
const BACKGROUND_MS = 3000;

// Общее для всех страниц кабинета: ученик, его курсы, выбранный курс, окно и короткие сообщения
export function CabinetProvider({ user, children }) {
  const { refreshUser } = useAuth();
  const courses = useApi('/users/me/courses');
  const tasks = useApi(withTimeZone('/users/me/tasks')); // задания дня и сколько ждёт домашних работ
  const fresh = useApi('/users/me/achievements/new'); // новые достижения, о них ещё не сказали
  const league = useApi('/users/me/league'); // недельная лига: значок в шапке и страница «Лига»
  const [currentId, setCurrentId] = useState(() => readCurrentCourse(user._id));
  const [dialog, setDialog] = useState(null); // null, mine (мои курсы) или all (выбрать новый)
  const [toasts, setToasts] = useState([]); // первое на экране, остальные ждут
  const [toast = null] = toasts;
  const streak = useStreak();

  // Выбранный курс могли скрыть: тогда открываем начатый последним
  const current =
    courses.data?.find(({ course }) => course._id === currentId) ?? courses.data?.[0] ?? null;
  const nextLevel = useNextLevel(current?.course); // куда идти, когда этот уровень пройден

  const selectCourse = useCallback(
    (courseId) => {
      saveCurrentCourse(user._id, courseId);
      setCurrentId(courseId);
    },
    [user._id],
  );

  const refreshCourses = courses.refresh;
  const refreshTasks = tasks.refresh;
  const refreshStreak = streak.refresh;
  const refreshFresh = fresh.refresh;
  const refreshLeague = league.refresh;
  // Достижения и место в лиге сервер проверяет в фоне, уже после ответа, поэтому спросим чуть позже
  const refreshLater = useLater(
    useCallback(() => Promise.all([refreshFresh(), refreshLeague()]), [refreshFresh, refreshLeague]),
    BACKGROUND_MS,
  );

  // Итоги недели могли подвести только что: награда уже пришла, а в шапке ещё прежние алмазы
  const leagueReward = league.data?.lastWeek?.reward ?? 0;
  useEffect(() => {
    if (leagueReward > 0) {
      refreshUser();
    }
  }, [leagueReward, refreshUser]);

  // Курс, который уже начат, сервер второй раз не создаёт и прогресс не меняет.
  // Возвращает прогресс: в нём урок, с которого продолжать.
  // startLesson — номер урока, если ученик выбрал, с какого класса начать
  const startCourse = useCallback(
    async (courseId, startLesson) => {
      const { data } = await api(
        'POST',
        `/courses/${courseId}/enroll`,
        startLesson ? { startLesson } : undefined,
      );
      await refreshCourses(); // сначала список: иначе на миг откроется другой курс
      selectCourse(courseId);
      return data;
    },
    [selectCourse, refreshCourses],
  );

  // Только награды: алмазы, задания, серия, достижения и лига. Прогресс курсов не изменился
  const refreshRewards = useCallback(() => {
    refreshLater();
    return Promise.all([refreshTasks(), refreshStreak(), refreshUser()]);
  }, [refreshTasks, refreshStreak, refreshLater, refreshUser]);

  // После теста, урока или награды меняются и прогресс, и задания, и серия, и алмазы, и достижения
  const refresh = useCallback(
    () => Promise.all([refreshCourses(), refreshRewards()]),
    [refreshCourses, refreshRewards],
  );

  // Сервер прогресс не удаляет. Вместе с курсом из кабинета уходят его слова и домашние работы
  const removeCourse = useCallback(
    async (courseId) => {
      await api('DELETE', `/courses/${courseId}/enroll`);
      await Promise.all([refreshCourses(), refreshTasks()]);
    },
    [refreshCourses, refreshTasks],
  );

  // Ответ на нажатие показываем сразу, вместо того, что сейчас на экране
  const showToast = useCallback((text) => setToasts(([, ...rest]) => [{ text }, ...rest]), []);
  // Урок может и выполнить задание, и продлить серию: показываем по очереди
  const queueToast = useCallback((text) => setToasts((old) => [...old, { text }]), []);
  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timer = setTimeout(() => setToasts(([, ...rest]) => rest), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);
  useQuestToast(tasks.data?.quests?.quests, queueToast);
  useStreakToast(streak.data, queueToast);

  return (
    <CabinetContext
      value={{ user, courses, tasks, current, nextLevel, selectCourse, startCourse, removeCourse, refresh, refreshRewards, dialog, setDialog, toast, showToast, freshAchievements: fresh.data, league }}
    >
      {children}
    </CabinetContext>
  );
}

// Выполнит work через ms. Новый вызов отменяет прошлый: пять задач подряд — один запрос
function useLater(work, ms) {
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  return useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(work, ms);
  }, [work, ms]);
}

// Задание было не выполнено, а теперь выполнено: сообщаем о награде
function useQuestToast(quests, showToast) {
  const { ui, fill, plural } = useLocale();
  const waiting = useRef([]); // id заданий, которые ещё не сделаны

  useEffect(() => {
    if (!quests) {
      return;
    }
    const fresh = quests.filter(({ _id, isDone }) => isDone && waiting.current.includes(_id));
    waiting.current = quests.filter(({ isDone }) => !isDone).map(({ _id }) => _id);
    if (fresh.length > 0) {
      const amount = fresh.reduce((sum, { reward }) => sum + reward, 0);
      showToast(fill(ui.quests.completed, { diamonds: plural(amount, ui.diamondCount) }));
    }
  }, [quests]);
}

// Сегодня ещё не занимались, а теперь день засчитан: «Серия: 5 дней!»
function useStreakToast(streak, showToast) {
  const { ui, fill, plural } = useLocale();
  const isWaiting = useRef(false);

  useEffect(() => {
    if (!streak) {
      return;
    }
    if (streak.isTodayDone && isWaiting.current) {
      const { current, todayReward } = streak;
      const days = plural(current, ui.streak.dayCount);
      showToast(
        todayReward
          ? fill(ui.streak.toastReward, { days, diamonds: plural(todayReward.amount, ui.diamondCount) })
          : fill(ui.streak.toast, { days }),
      );
    }
    isWaiting.current = !streak.isTodayDone;
  }, [streak]);
}

export function useCabinet() {
  return useContext(CabinetContext);
}
