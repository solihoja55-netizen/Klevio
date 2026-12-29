'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { useNextLevel } from '@/hooks/useNextLevel';
import { api } from '@/lib/api';
import { readCurrentCourse, saveCurrentCourse } from '@/lib/currentCourse';
import { withTimeZone } from '@/lib/timeZone';

const CabinetContext = createContext(null);
const TOAST_MS = 3500;

// Общее для всех страниц кабинета: ученик, его курсы, выбранный курс, окно и короткие сообщения
export function CabinetProvider({ user, children }) {
  const { refreshUser } = useAuth();
  const courses = useApi('/users/me/courses');
  const tasks = useApi(withTimeZone('/users/me/tasks')); // задания дня и сколько ждёт домашних работ
  const [currentId, setCurrentId] = useState(() => readCurrentCourse(user._id));
  const [dialog, setDialog] = useState(null); // null, mine (мои курсы) или all (выбрать новый)
  const [toast, setToast] = useState(null);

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

  // После теста, урока или награды меняются и прогресс, и задания, и алмазы
  const refresh = useCallback(
    () => Promise.all([refreshCourses(), refreshTasks(), refreshUser()]),
    [refreshCourses, refreshTasks, refreshUser],
  );

  // Сервер прогресс не удаляет. Вместе с курсом из кабинета уходят его слова и домашние работы
  const removeCourse = useCallback(
    async (courseId) => {
      await api('DELETE', `/courses/${courseId}/enroll`);
      await Promise.all([refreshCourses(), refreshTasks()]);
    },
    [refreshCourses, refreshTasks],
  );

  const showToast = useCallback((text) => setToast({ text }), []);
  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);
  useQuestToast(tasks.data?.quests?.quests, showToast);

  return (
    <CabinetContext
      value={{ user, courses, tasks, current, nextLevel, selectCourse, startCourse, removeCourse, refresh, dialog, setDialog, toast, showToast }}
    >
      {children}
    </CabinetContext>
  );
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

export function useCabinet() {
  return useContext(CabinetContext);
}
