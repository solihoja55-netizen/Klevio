import mongoose from 'mongoose';
import { Assignment } from '../models/Assignment.js';
import { ChessStepSession } from '../models/ChessStepSession.js';
import { Lesson } from '../models/Lesson.js';
import { Note } from '../models/Note.js';
import { Progress } from '../models/Progress.js';
import { Submission } from '../models/Submission.js';
import { Test } from '../models/Test.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { User } from '../models/User.js';
import { getLessonHash } from '../utils/lessonTexts.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { findFileCourse, insertLessons } from './lessonImportService.js';
import { keepReady } from './readinessService.js';

// Импорт создаёт урок, тест и задания сразу. Если тест менялся позже, это сделал админ
const IMPORT_MS = 5 * 60 * 1000;

function inList(ids) {
  return mongoose.trusted({ $in: ids });
}

// Уроки курса по порядку, вместе с тестами, заданиями и отпечатком текста
async function loadLessons(courseId) {
  const lessons = await Lesson.find({ courseId }).sort({ order: 1, _id: 1 });
  const ofLessons = { lessonId: inList(lessons.map(({ _id }) => _id)) };
  const tests = await Test.find(ofLessons);
  const assignments = await Assignment.find(ofLessons).sort({ _id: 1 });

  return lessons.map((lesson) => {
    const test = tests.find(({ lessonId }) => lessonId.equals(lesson._id)) ?? null;
    const own = assignments.filter(({ lessonId }) => lessonId.equals(lesson._id));
    return {
      lesson,
      test,
      assignments: own,
      hash: getLessonHash(lesson.toJSON(), test?.toJSON(), own),
    };
  });
}

// Менял ли урок админ. У урока из файла записан отпечаток, с ним и сравниваем.
// У уроков, загруженных раньше, отпечатка нет: смотрим на версию и время изменений
function isEdited({ lesson, test, assignments, hash }) {
  if (lesson.importHash) {
    return lesson.importHash !== hash;
  }
  const limit = lesson.createdAt.getTime() + IMPORT_MS;
  return (
    lesson.version > 1 ||
    !test ||
    [test, ...assignments].some(({ updatedAt }) => updatedAt.getTime() > limit)
  );
}

// Уроки, с которыми ученики уже что-то делали: прошли, начали с них курс, начинали тест,
// сдали работу, написали заметку или добавили в избранное. Такой урок удалять нельзя
async function findUsedLessons(items) {
  const ids = items.map(({ lesson }) => lesson._id);
  const assignments = items.flatMap((item) => item.assignments);
  const submitted = await Submission.distinct('assignmentId', {
    assignmentId: inList(assignments.map(({ _id }) => _id)),
  });

  const used = [
    ...(await Progress.distinct('completedLessons', { completedLessons: inList(ids) })),
    ...(await Progress.distinct('startLesson', { startLesson: inList(ids) })),
    ...(await TestAttempt.distinct('lessonId', { lessonId: inList(ids) })),
    ...(await ChessStepSession.distinct('lessonId', { lessonId: inList(ids) })),
    ...(await Note.distinct('lessonId', { lessonId: inList(ids) })),
    ...(await User.distinct('favoriteLessons', { favoriteLessons: inList(ids) })),
    ...assignments
      .filter(({ _id }) => submitted.some((id) => id.equals(_id)))
      .map(({ lessonId }) => lessonId),
  ];
  return new Set(used.map(String));
}

// Что делать с уроком, который есть и в файле, и в базе
function chooseAction(item, source, force) {
  if (item.hash === getLessonHash(source, source.test, source.assignments)) {
    return item.lesson.isArchived ? 'update' : 'same';
  }
  return isEdited(item) && !force ? 'skip' : 'update';
}

// План для --by-order и --append: первый урок файла — первый урок курса и так далее,
// название может быть новым. Архивные уроки не считаем и не трогаем.
// append: уроки, которых в курсе ещё нет, встают в конец, после всех прежних.
// null — сопоставлять нельзя: число уроков разное, а с append — в файле их меньше, чем в курсе
async function makeOrderPlan(course, file, force, append) {
  const all = await loadLessons(course._id);
  const items = all.filter(({ lesson }) => !lesson.isArchived);
  const extra = file.lessons.length - items.length;
  if (extra < 0 || (extra > 0 && !append)) {
    return null;
  }

  const lastOrder = Math.floor(all.at(-1)?.lesson.order ?? 0); // у архивного урока бывает номер 30.5
  return file.lessons.map((source, i) => {
    const item = items[i];
    if (!item) {
      return { source, title: source.title, order: lastOrder + 1 + i - items.length, action: 'add' };
    }
    return {
      source,
      item,
      title: source.title,
      oldTitle: item.lesson.title,
      order: item.lesson.order,
      action: chooseAction(item, source, force),
    };
  });
}

// Сравнивает файл с базой по названиям уроков. Ничего не записывает
async function makePlan(course, file, force) {
  const items = await loadLessons(course._id);
  const left = new Set(items);

  const steps = file.lessons.map((source, i) => {
    // Урок с тем же названием — тот же урок. Из двух одинаковых берём тот, что не в архиве
    const same = [...left].filter(({ lesson }) => lesson.title === source.title);
    const item = same.find(({ lesson }) => !lesson.isArchived) ?? same[0];
    left.delete(item);

    const step = { source, item, title: source.title, order: i + 1 };
    return { ...step, action: item ? chooseAction(item, source, force) : 'add' };
  });

  const used = await findUsedLessons([...left]);
  for (const item of left) {
    // Архивный урок стоит перед тем же соседом, что и раньше: по этому месту видно,
    // докуда дошёл ученик, который его прошёл
    const next = items
      .slice(items.indexOf(item) + 1)
      .map((other) => steps.find((step) => step.source && step.item === other))
      .find(Boolean);
    const isKept = used.has(item.lesson.id) || (isEdited(item) && !force);
    steps.push({
      item,
      title: item.lesson.title,
      order: (next?.order ?? file.lessons.length + 1) - 0.5,
      action: (!isKept && 'remove') || (item.lesson.isArchived ? 'archived' : 'archive'),
    });
  }
  return steps;
}

// У изменённого урока весь перевод говорит о старом тексте, даже если тест остался прежним
async function saveOutdated(doc) {
  for (const translation of doc.translations?.values() ?? []) {
    translation.isOutdated = true;
  }
  await doc.save();
}

// Задания сопоставляем по номеру. Лишнее удаляем, если его никто не сдавал
async function updateAssignments(lessonId, existing, sources) {
  for (const [i, source] of sources.entries()) {
    const assignment = existing[i];
    if (!assignment) {
      await Assignment.create({ ...source, lessonId });
      continue;
    }
    // Оценка уже стоит — максимум не меняем, иначе могла бы получиться оценка 90 из 50
    const isGraded = await Submission.exists({ assignmentId: assignment._id, status: 'graded' });
    const { maxScore, ...texts } = source;
    await saveOutdated(assignment.set(isGraded ? texts : { ...texts, maxScore }));
  }
  for (const assignment of existing.slice(sources.length)) {
    if (!(await Submission.exists({ assignmentId: assignment._id }))) {
      await assignment.deleteOne();
    }
  }
}

// _id урока, теста и заданий остаются прежними, поэтому прогресс, попытки и работы не теряются
async function updateLesson({ item, source, order }) {
  const { lesson } = item;
  const { test, assignments, ...fields } = source;
  const empty = { content: '', images: [], words: [], visual: null, chessPosition: null, steps: undefined, section: undefined };

  lesson.set({ ...empty, ...fields, order, isArchived: false, version: lesson.version + 1 });
  await saveOutdated(lesson);
  if (item.test) {
    await saveOutdated(item.test.set(test));
  } else {
    await Test.create({ ...test, lessonId: lesson._id });
  }
  await updateAssignments(lesson._id, item.assignments, assignments);
}

// Место урока и отметка об архиве. Сам урок не изменился, поэтому version не растёт
async function placeLesson({ _id }, fields) {
  await Lesson.updateOne({ _id }, fields, { timestamps: false });
}

async function applyPlan(course, steps) {
  const added = steps.filter(({ action }) => action === 'add');
  if (added.length > 0) {
    await insertLessons(course._id, added);
  }

  for (const step of steps) {
    const { action, item, order } = step;
    if (action === 'update') {
      await updateLesson(step);
    } else if (action === 'same' || action === 'skip') {
      await placeLesson(item.lesson, { order, isArchived: false });
    } else if (action === 'archive' || action === 'archived') {
      await placeLesson(item.lesson, { order, isArchived: true });
    } else if (action === 'remove') {
      await Assignment.deleteMany({ lessonId: item.lesson._id });
      await Test.deleteOne({ lessonId: item.lesson._id });
      await Lesson.deleteOne({ _id: item.lesson._id });
    }
  }

  // Запоминаем, какими уроки пришли из файла: так в следующий раз увидим правки админа
  const fromFile = steps.filter(({ action }) => action === 'update' || action === 'same');
  const ids = fromFile.map(({ item }) => item.lesson.id);
  for (const { lesson, hash } of await loadLessons(course._id)) {
    if (ids.includes(lesson.id) && lesson.importHash !== hash) {
      await placeLesson(lesson, { importHash: hash });
    }
  }
}

// Приводит курс к файлу. isDryRun — только показать план. force — заменить и правки админа.
// byOrder — сопоставить уроки по номеру, а не по названию. append — то же, но новые уроки добавить в конец.
// steps: null — число уроков не подходит, запись не идёт.
// План и запись в одной транзакции: между ними никто ничего не изменит
export async function updateLessons(file, { isDryRun, force, byOrder = false, append = false }) {
  const { description } = file.course;

  return runInTransaction(async () => {
    const course = await findFileCourse(file.course);
    const steps =
      byOrder || append
        ? await makeOrderPlan(course, file, force, append)
        : await makePlan(course, file, force);
    if (!steps) {
      return { title: course.title, steps: null };
    }
    // Своё описание курса без --force не заменяем
    const isNewDescription = course.description !== description;
    const canReplace = force || !course.description.trim();

    if (!isDryRun) {
      await keepReady(course._id, async () => {
        if (isNewDescription && canReplace) {
          await course.set({ description }).save();
        }
        await applyPlan(course, steps);
      });
    }
    return {
      title: course.title,
      steps: steps.map(({ action, title, oldTitle, order }) => ({ action, title, oldTitle, order })),
      description: (!isNewDescription && 'same') || (canReplace ? 'update' : 'skip'),
    };
  });
}
