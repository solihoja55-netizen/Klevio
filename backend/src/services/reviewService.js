import mongoose from 'mongoose';
import { REVIEW_REWARD, REVIEW_REWARDS_PER_DAY, REVIEW_WORDS } from '../config/review.js';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { Lesson, notArchived } from '../models/Lesson.js';
import { ReviewSession } from '../models/ReviewSession.js';
import { WordCard } from '../models/WordCard.js';
import { AppError } from '../utils/AppError.js';
import { dayKey } from '../utils/day.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { makeQuestion } from '../utils/reviewQuestions.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { shuffle } from '../utils/shuffle.js';
import { getTranslation } from '../utils/translations.js';
import { giveRewards } from './achievementService.js';
import { changeDiamonds } from './diamondService.js';
import { getCourseProgress } from './progressService.js';
import { addStudyDay } from './streakService.js';
import { getStudentDay, moveCard } from './wordDeckService.js';

const SESSION_MS = 24 * 60 * 60 * 1000; // брошенную тренировку через сутки собираем заново

// Слова, которые сейчас есть в курсе, на языке locale: [{ lessonId, key, word, translation, picture }].
// key — слово из оригинала урока, по нему находим карточку
async function loadCourseWords(courseId, locale) {
  const lessons = await Lesson.find({ courseId, ...notArchived() })
    .select(`words translations.${locale}.words translations.${locale}.isOutdated`)
    .sort({ order: 1, _id: 1 });
  return lessons.flatMap((lesson) => {
    const translated = getTranslation(lesson, locale)?.words ?? [];
    return lesson.words.map((original, i) => {
      const { word, translation, picture } = translated[i] ?? original;
      return { lessonId: lesson._id, key: original.word, word, translation, picture };
    });
  });
}

// Карточки, которым пора, самые старые первыми. Слово могли убрать из урока — такое не спрашиваем
async function findDueCards(userId, courseId, words) {
  const keys = new Set(words.map(({ key }) => key));
  const today = await getStudentDay(userId, new Date());
  const cards = await WordCard.find({
    userId,
    courseId,
    dueDay: mongoose.trusted({ $ne: null, $lte: today }),
  }).sort({ dueDay: 1, _id: 1 });
  return cards.filter(({ word }) => keys.has(word));
}

function rewardKeys(userId, now) {
  return Array.from(
    { length: REVIEW_REWARDS_PER_DAY },
    (_, i) => `review:${userId}:${dayKey(now)}:${i + 1}`,
  );
}

// Первая невыданная сегодня награда. undefined — на сегодня хватит.
// День по UTC, как у тренажёров: сменой часового пояса лишнюю награду не получить
async function findFreeReward(userId, now, session) {
  const keys = rewardKeys(userId, now);
  const used = await DiamondTransaction.distinct('key', {
    key: mongoose.trusted({ $in: keys }),
  }).session(session ?? null);
  return keys.find((key) => !used.includes(key));
}

// Счётчик для кабинета и страницы курса. null: в курсе нет слов, блок не нужен
export async function getReview(userId, courseId, locale) {
  await getCourseProgress(userId, courseId); // проверяет, что курс начат
  const words = await loadCourseWords(courseId, locale);
  if (words.length === 0) {
    return null;
  }
  const [due, total, freeReward] = await Promise.all([
    findDueCards(userId, courseId, words),
    WordCard.countDocuments({ userId, courseId }),
    findFreeReward(userId, new Date()),
  ]);
  return {
    due: due.length,
    total, // 0: ни одного урока со словами ещё не прошли
    perSession: REVIEW_WORDS,
    reward: freeReward ? REVIEW_REWARD : 0,
  };
}

// ——— Тренировка ———

// Вместо картинки бывает надпись: «we» у слова we. Она выдала бы ответ
function isTextPicture(picture) {
  return !/^(flag|img):/.test(picture) && /[\p{L}\d]/u.test(picture);
}

// Картинка тоже может подсказать перевод, поэтому в таких вопросах показываем её после ответа
function canShowPicture({ picture, kind, answer }) {
  return Boolean(picture) && (answer !== null || (kind === 'toWord' && !isTextPicture(picture)));
}

async function toResponse(session) {
  const { _id, userId, courseId, questions, isActive, learned, diamonds } = session;
  return {
    _id,
    courseId,
    isActive,
    questions: questions.map((question) => {
      const { answer, correct } = question;
      const isAnswered = answer !== null;
      return {
        _id: question._id,
        kind: question.kind,
        text: question.text,
        options: question.options,
        picture: canShowPicture(question) ? question.picture : null,
        answer: isAnswered ? { option: answer, correct, isCorrect: answer === correct } : null,
      };
    }),
    result: isActive
      ? null
      : {
          correct: questions.filter(({ answer, correct }) => answer === correct).length,
          total: questions.length,
          learned,
          learnedTotal: await WordCard.countDocuments({ userId, dueDay: null }), // во всех курсах
          diamonds,
        },
  };
}

// Начинает тренировку или продолжает незаконченную: обновление страницы ответы не потеряет
export async function startReview(userId, courseId, locale) {
  await getCourseProgress(userId, courseId);
  const now = new Date();
  const active = await ReviewSession.findOne({ userId, courseId, isActive: true });
  if (active && now - active.startedAt < SESSION_MS) {
    return { review: await toResponse(active), created: false };
  }
  if (active) {
    // Отвеченные слова уже получили новую дату, остальные попадут в новую тренировку
    await ReviewSession.deleteOne({ _id: active._id, isActive: true });
  }

  const words = await loadCourseWords(courseId, locale);
  const due = (await findDueCards(userId, courseId, words)).slice(0, REVIEW_WORDS);
  if (due.length === 0) {
    throw new AppError(409, 'NOTHING_TO_REVIEW', 'Все слова повторены, приходите завтра');
  }

  const known = new Set(await WordCard.distinct('word', { userId, courseId }));
  const questions = shuffle(due).map((card) => {
    const same = words.filter(({ key }) => key === card.word);
    const entry = same.find(({ lessonId }) => lessonId.equals(card.lessonId)) ?? same[0];
    const mixed = shuffle(words);
    const pool = [
      ...mixed.filter(({ key }) => known.has(key)),
      ...mixed.filter(({ key }) => !known.has(key)),
    ];
    return { cardId: card._id, ...makeQuestion(entry, pool) };
  });

  try {
    const session = await ReviewSession.create({ userId, courseId, questions, startedAt: now });
    return { review: await toResponse(session), created: true };
  } catch (error) {
    // Вторая вкладка успела первой: продолжаем её тренировку
    if (isDuplicateKey(error, 'userId')) {
      return startReview(userId, courseId, locale);
    }
    throw error;
  }
}

// Последний ответ: алмазы и день серии
async function finishReview(review, now, session) {
  const { userId } = review;
  review.isActive = false;
  const key = await findFreeReward(userId, now, session);
  if (key) {
    review.diamonds = REVIEW_REWARD;
    await changeDiamonds(
      { userId, amount: REVIEW_REWARD, reason: 'review', sourceId: review._id, key },
      session,
    );
  }
  await addStudyDay(userId, now, session);
}

// Засчитывает ответ. Ответ, карточка и награда сохраняются вместе. Два одновременных запроса
// меняют одну запись: база пропустит один, а второй повторит транзакцию и увидит, что ответ уже есть.
// Поэтому двойное нажатие слово дважды не продвинет, а вернёт первый ответ
export async function answerReview(userId, reviewId, { questionId, option }) {
  const { review, isFinishedNow } = await runInTransaction(async (session) => {
    const found = await ReviewSession.findOne({ _id: reviewId, userId }).session(session);
    if (!found) {
      throw new AppError(404, 'REVIEW_NOT_FOUND', 'Тренировка не найдена, начните новую');
    }
    const question = found.questions.id(questionId);
    if (!question || option >= question.options.length) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
        question
          ? { field: 'option', message: 'Такого варианта нет', code: 'NO_SUCH_OPTION' }
          : { field: 'questionId', message: 'Такого вопроса нет', code: 'WRONG_VALUE' },
      ]);
    }
    if (question.answer !== null) {
      return { review: found, isFinishedNow: false };
    }

    const now = new Date();
    question.answer = option;
    const card = await WordCard.findById(question.cardId).session(session);
    if (card) {
      const today = await getStudentDay(userId, now, session);
      card.set({ ...moveCard(card.stage, option === question.correct, today), reviewedAt: now });
      await card.save({ session });
      found.learned += card.dueDay === null ? 1 : 0;
    }
    const isLast = found.questions.every(({ answer }) => answer !== null);
    if (isLast) {
      await finishReview(found, now, session);
    }
    await found.save({ session });
    return { review: found, isFinishedNow: isLast };
  });

  if (isFinishedNow) {
    await giveRewards(userId, 'review'); // могли выполниться задания «повторить слова» и «продлить серию»
  }
  return toResponse(review);
}
