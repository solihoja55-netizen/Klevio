import mongoose from 'mongoose';
import { getPracticeTopics } from '../config/practice.js';
import {
  ALL_QUESTS_BONUS,
  COURSE_QUEST_REWARD,
  NO_REPEAT_DAYS,
  QUEST_LEVELS,
  QUEST_REWARDS,
} from '../config/quests.js';
import { Category } from '../models/Category.js';
import { ChessAttempt } from '../models/ChessAttempt.js';
import { ChessProfile } from '../models/ChessProfile.js';
import { ChessPuzzle } from '../models/ChessPuzzle.js';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { PracticeAnswer } from '../models/PracticeAnswer.js';
import { Progress } from '../models/Progress.js';
import { QuestSet } from '../models/QuestSet.js';
import { StudyEvent } from '../models/StudyEvent.js';
import { Test } from '../models/Test.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { WordCard } from '../models/WordCard.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import {
  countQuest,
  DAILY_TEMPLATES,
  getCourseTemplates,
  isPossible,
  pickTemplate,
} from '../utils/questTemplates.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { shuffle } from '../utils/shuffle.js';
import { addDays, localDay, startOfLocalDay } from '../utils/timeZone.js';
import { onlyStudentCourses } from './courseService.js';
import { changeDiamonds } from './diamondService.js';
import { findOpenLessons, getCourseProgress, isLessonCompleted } from './progressService.js';
import { getStreakOn } from './streakService.js';
import { isControlLesson } from './studyService.js';
import { getStudentDay } from './wordDeckService.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const MAX_DIAMONDS = 5; // лучший результат теста

// Ученик ещё не начал ни одного курса: задания для первого урока любого курса
const FIRST_LESSON = { upcoming: [{ questions: 5, words: 0, isControl: false }], done: [] };

// ——— Из чего выбираем ———

// Начатые курсы и их настоящие уроки. courseId: только этот курс.
// Возвращает [{ course, upcoming, done, dueWords, hasPractice, hasChess }], уроки описаны в utils/questTemplates.js
async function loadCourses(userId, courseId) {
  const progresses = await Progress.find({ userId, removedAt: null, ...(courseId && { courseId }) });
  const ids = progresses.map((progress) => progress.courseId);
  const today = await getStudentDay(userId, new Date());
  const [courses, lessons, best, dueCards, hasPuzzles] = await Promise.all([
    Course.find({
      _id: mongoose.trusted({ $in: ids }),
      status: 'published',
      ...onlyStudentCourses(),
    }).select('categoryId title track'),
    Lesson.find({ courseId: mongoose.trusted({ $in: ids }) })
      .select('courseId title isArchived practice words.word')
      .sort({ order: 1, _id: 1 }),
    TestAttempt.aggregate([
      { $match: { userId, status: 'passed' } },
      { $group: { _id: '$lessonId', diamonds: { $max: '$diamonds' } } },
    ]),
    WordCard.find({
      userId,
      courseId: mongoose.trusted({ $in: ids }),
      dueDay: mongoose.trusted({ $ne: null, $lte: today }),
    }).select('courseId word'),
    ChessPuzzle.exists({}),
  ]);
  const tests = await Test.aggregate([
    { $match: { lessonId: { $in: lessons.map(({ _id }) => _id) } } },
    { $project: { lessonId: 1, questions: { $size: '$questions' } } },
  ]);
  const questionsOf = new Map(tests.map(({ lessonId, questions }) => [String(lessonId), questions]));
  const bestOf = new Map(best.map(({ _id, diamonds }) => [String(_id), diamonds]));

  const describe = (lesson) => ({
    questions: questionsOf.get(lesson.id) ?? 0,
    words: lesson.words.length,
    isControl: isControlLesson(lesson),
    canImprove: bestOf.has(lesson.id) && bestOf.get(lesson.id) < MAX_DIAMONDS,
  });

  return courses.map((course) => {
    const progress = progresses.find((item) => item.courseId.equals(course._id));
    const own = lessons.filter((lesson) => lesson.courseId.equals(course._id));
    const { current, next, open } = findOpenLessons(progress, own);
    const isDone = (lesson) => isLessonCompleted(progress, lesson._id);
    // Слово могли убрать из урока: такое не спросим
    const words = new Set(current.flatMap((lesson) => lesson.words.map(({ word }) => word)));
    return {
      course,
      upcoming: next
        ? current.slice(current.indexOf(next)).filter((lesson) => !isDone(lesson)).map(describe)
        : [],
      done: current.filter(isDone).map(describe),
      dueWords: dueCards.filter((card) => card.courseId.equals(course._id) && words.has(card.word)).length,
      hasPractice: open.some((lesson) => getPracticeTopics(lesson, course).length > 0),
      hasChess: course.track === 'chess' && Boolean(hasPuzzles),
    };
  });
}

// Новичку легче, активному сложнее: смотрим, сколько тестов сдано за неделю
async function getLevel(userId) {
  const passed = await TestAttempt.countDocuments({
    userId,
    status: 'passed',
    startedAt: mongoose.trusted({ $gte: new Date(Date.now() - WEEK_MS) }),
  });
  return QUEST_LEVELS.findLast(({ fromTests }) => passed >= fromTests);
}

// Обычные виды подходят любому из курсов. Остальным нужен курс, раздел или серия дней
const COURSE_BASE = {
  course: 'lessons',
  category: 'lessons',
  courseCorrect: 'correct',
  coursePerfect: 'perfect',
  courseRepeat: 'repeat',
  courseWords: 'words',
};

// «Слова» и «слова в курсе» — по сути одно задание
const baseOf = ({ kind }) => COURSE_BASE[kind] ?? kind;

// Превращает шаблон в задание или возвращает null, если сегодня его не выполнить
function makeDailyQuest(template, { courses, streak, hasNewCategory, knownCategories, hasChess }) {
  const { kind, target } = template;
  if (kind === 'streak') {
    // Сегодня уже засчитан — продлевать нечего
    return streak.current > 0 && !streak.isClosed
      ? { ...template, target: streak.current + 1 }
      : null;
  }
  if (kind === 'newCategory') {
    return hasNewCategory ? { ...template, knownCategories } : null;
  }
  if (kind === 'courses') {
    return courses.filter(({ upcoming }) => upcoming.length > 0).length >= target ? template : null;
  }
  if (kind === 'review') {
    // Слова всех курсов вместе: повторять можно в любом
    const dueWords = courses.reduce((total, item) => total + item.dueWords, 0);
    return dueWords >= target ? template : null;
  }
  if (kind === 'chess') {
    return hasChess ? template : null;
  }
  const base = COURSE_BASE[kind];
  if (base) {
    const found = shuffle(courses).find((item) => isPossible({ kind: base, target }, item));
    if (!found) {
      return null;
    }
    const { _id, categoryId } = found.course;
    return { ...template, ...(kind === 'category' ? { categoryId } : { courseId: _id }) };
  }
  // Хватает одного курса, в котором задание выполнимо
  const pools = courses.length > 0 ? courses : [FIRST_LESSON];
  return pools.some((item) => isPossible(template, item)) ? template : null;
}

async function chooseDailyQuests(userId, day, recent) {
  const [courses, level, streak, knownCategories, isChessPlayer] = await Promise.all([
    loadCourses(userId),
    getLevel(userId),
    getStreakOn(userId, day),
    findKnownCategories(userId),
    ChessProfile.exists({ userId, tried: mongoose.trusted({ $gt: 0 }) }),
  ]);
  const hasNewCategory = Boolean(
    await Course.exists({
      status: 'published',
      categoryId: mongoose.trusted({ $nin: knownCategories }),
      ...onlyStudentCourses(),
    }),
  );
  // Шахматы предлагаем только тем, кто уже решал задачи или учит шахматы
  const hasChess = Boolean(isChessPlayer) || courses.some((item) => item.hasChess);
  const context = { courses, streak, hasNewCategory, knownCategories, hasChess };
  let possible = DAILY_TEMPLATES.map((item) => makeDailyQuest(item, context)).filter(Boolean);

  const recentIds = recent.flatMap(({ quests }) => quests.map(({ template }) => template));
  // Вчерашние виды заданий сегодня не берём
  const yesterday = recent[0]?.quests.map(baseOf) ?? [];
  const recentKinds = DAILY_TEMPLATES.filter((item) => yesterday.includes(baseOf(item))).map(({ kind }) => kind);
  const quests = [];
  for (const difficulty of level.difficulties) {
    const quest = pickTemplate(possible, { difficulty, recentIds, recentKinds });
    if (quest) {
      quests.push({
        ...toQuest(quest),
        text: baseOf(quest),
        reward: QUEST_REWARDS[quest.difficulty],
      });
      possible = possible.filter((item) => baseOf(item) !== baseOf(quest)); // все три — про разное
    }
  }
  return quests;
}

// Разделы курсов, которые ученик уже начинал, даже если потом убрал из списка
async function findKnownCategories(userId) {
  const ids = await Progress.distinct('courseId', { userId });
  return Course.distinct('categoryId', { _id: mongoose.trusted({ $in: ids }) });
}

async function chooseCourseQuest(userId, courseId, recent) {
  const [[item], level] = await Promise.all([loadCourses(userId, courseId), getLevel(userId)]);
  if (!item) {
    return []; // курс ещё не открыт
  }
  const category = await Category.findById(item.course.categoryId).select('slug');
  const filter = (templates) => templates.filter((template) => isPossible(template, item));
  const own = filter(getCourseTemplates(category?.slug));
  const quest = pickTemplate(own.length > 0 ? own : filter(getCourseTemplates()), {
    difficulty: level.course,
    recentIds: recent.flatMap(({ quests }) => quests.map(({ template }) => template)),
    recentKinds: recent[0]?.quests.map(({ kind }) => kind) ?? [],
  });
  return quest ? [{ ...toQuest(quest), courseId, reward: COURSE_QUEST_REWARD }] : [];
}

function toQuest({ id, ...quest }) {
  return { text: quest.kind, ...quest, template: id };
}

// ——— Набор на день ———

// Набор этого дня, а если его ещё нет — новый. Обновление страницы ничего не меняет.
// Часовой пояс присылает браузер, поэтому ему не верим до конца: пока текущий набор не кончился,
// новый не создаём, а два набора на одну дату не даст создать индекс
async function getSet(userId, courseId, timeZone) {
  const now = new Date();
  const today = localDay(now, timeZone);
  const recent = await QuestSet.find({ userId, courseId }).sort({ day: -1 }).limit(NO_REPEAT_DAYS);
  const [last] = recent;

  if (last && last.endsAt > now) {
    return last;
  }
  if (last && last.day >= today) {
    // Ученик уехал на запад: по его часам тот же день ещё идёт
    last.endsAt = startOfLocalDay(addDays(last.day, 1), timeZone);
    return last.save();
  }

  const midnight = startOfLocalDay(today, timeZone);
  const quests = courseId
    ? await chooseCourseQuest(userId, courseId, recent)
    : await chooseDailyQuests(userId, today, recent);
  if (quests.length === 0) {
    return null;
  }
  try {
    return await QuestSet.create({
      userId,
      courseId,
      day: today,
      // Одно занятие не должно попасть в два дня
      startsAt: last && last.endsAt > midnight ? last.endsAt : midnight,
      endsAt: startOfLocalDay(addDays(today, 1), timeZone),
      quests,
      bonus: courseId ? 0 : ALL_QUESTS_BONUS,
    });
  } catch (error) {
    if (isDuplicateKey(error, 'userId')) {
      return QuestSet.findOne({ userId, courseId, day: today }); // вторая вкладка успела первой
    }
    throw error;
  }
}

// Что ученик сделал за день этого набора: занятия из журнала, повторённые слова,
// решённые задачи, в том числе шахматные, и засчитан ли день в серию
async function findStudy(set) {
  const inDay = mongoose.trusted({ $gte: set.startsAt, $lt: set.endsAt });
  const [events, { isCounted }, reviewed, solved, chessSolved] = await Promise.all([
    StudyEvent.find({ userId: set.userId, at: inDay }),
    getStreakOn(set.userId, set.day),
    WordCard.find({ userId: set.userId, reviewedAt: inDay }).select('courseId'),
    PracticeAnswer.find({ userId: set.userId, at: inDay }).select('courseId'),
    ChessAttempt.countDocuments({ userId: set.userId, isSolved: true, at: inDay }),
  ]);
  return { events, isDayCounted: isCounted, reviewed, solved, chessSolved };
}

function hasUnpaid(set, study) {
  const isReady = (quest) => !quest.rewardedAt && countQuest(quest, study) >= quest.target;
  return set.quests.some(isReady);
}

// Начисляет алмазы за выполненные задания. Два одновременных запроса меняют одну запись,
// поэтому база пропустит только один, а второй повторит транзакцию и увидит rewardedAt.
// Уникальный key в истории алмазов — вторая защита
async function payRewards(set, study) {
  if (!hasUnpaid(set, study)) {
    return set;
  }
  return runInTransaction(async (session) => {
    const { userId } = set;
    const fresh = await QuestSet.findById(set._id).session(session);
    const now = new Date();
    for (const quest of fresh.quests) {
      if (!quest.rewardedAt && countQuest(quest, study) >= quest.target) {
        quest.rewardedAt = now;
        await changeDiamonds(
          {
            userId,
            amount: quest.reward,
            reason: fresh.courseId ? 'courseQuest' : 'quest',
            sourceId: quest._id,
            key: `quest:${quest._id}`,
          },
          session,
        );
      }
    }
    if (fresh.bonus > 0 && !fresh.bonusAt && fresh.quests.every(({ rewardedAt }) => rewardedAt)) {
      fresh.bonusAt = now;
      await changeDiamonds(
        { userId, amount: fresh.bonus, reason: 'questBonus', sourceId: fresh._id, key: `quest-bonus:${fresh._id}` },
        session,
      );
    }
    return fresh.save({ session });
  });
}

// Вызывать после каждого занятия: награда придёт, даже если ученик сразу закроет сайт.
// Ошибка здесь не должна испортить сам тест: награду начислит следующее открытие заданий.
// Вчерашние наборы тоже смотрим: тест могли сдать за секунду до полуночи
export async function payQuests(userId) {
  try {
    const sets = await QuestSet.find({
      userId,
      endsAt: mongoose.trusted({ $gt: new Date(Date.now() - DAY_MS) }),
    });
    for (const set of sets) {
      await payRewards(set, await findStudy(set));
    }
  } catch (error) {
    console.error('Не удалось начислить награду за задания:', error.message);
  }
}

// ——— Что видит ученик ———

async function toResponse(set, study) {
  const idsOf = (field) => set.quests.map((quest) => quest[field]).filter(Boolean);
  const [courses, categories] = await Promise.all([
    Course.find({ _id: mongoose.trusted({ $in: idsOf('courseId') }) }).select('title'),
    Category.find({ _id: mongoose.trusted({ $in: idsOf('categoryId') }) }).select('name'),
  ]);
  return {
    quests: set.quests.map((quest) => ({
      _id: quest._id,
      text: quest.text,
      target: quest.target,
      done: quest.rewardedAt ? quest.target : Math.min(quest.target, countQuest(quest, study)),
      reward: quest.reward,
      isDone: Boolean(quest.rewardedAt),
      // Где выполнять. null: в любом курсе
      place:
        courses.find(({ _id }) => _id.equals(quest.courseId))?.title ??
        categories.find(({ _id }) => _id.equals(quest.categoryId))?.name ??
        null,
    })),
    bonus: { amount: set.bonus, isDone: Boolean(set.bonusAt) },
    nextAt: set.endsAt,
  };
}

// Что видит гость: три задания для примера. Награды настоящие, из настроек
export function getExampleQuests() {
  return ['lessons-1', 'correct-15', 'perfect-2'].map((id) => {
    const { kind, target, difficulty } = DAILY_TEMPLATES.find((template) => template.id === id);
    const reward = QUEST_REWARDS[difficulty];
    return { _id: id, text: kind, target, done: 0, reward, isDone: false, place: null };
  });
}

async function openSet(userId, courseId, timeZone) {
  const set = await getSet(userId, courseId, timeZone);
  if (!set) {
    return null;
  }
  const study = await findStudy(set);
  return toResponse(await payRewards(set, study), study);
}

export function getDailyQuests(userId, timeZone) {
  return openSet(userId, null, timeZone);
}

// null: в курсе пока нечего предложить, например, нет уроков
export async function getCourseQuest(userId, courseId, timeZone) {
  await getCourseProgress(userId, courseId); // проверяет, что курс начат
  return openSet(userId, new mongoose.Types.ObjectId(courseId), timeZone);
}
