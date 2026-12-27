// Запуск из папки backend: node --env-file-if-exists=.env src/scripts/updateScienceCategories.js
// Превращает раздел «Школьные предметы» в «Естественные науки» и обновляет курсы
// в разделах school, science, math и world. Запускать можно много раз: копий не будет.
// Курс, в котором есть уроки или ученики, не удаляется: скрипт только напишет о нём
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { createCourse, deleteCourse } from '../services/courseService.js';
import { AppError } from '../utils/AppError.js';
import { GENERAL_COURSES } from './generalCourses.js';

const SCHOOL = { name: 'Естественные науки', icon: '🧪' };

// slug раздела → [старое название, новое название]
const RENAMED = {
  science: [
    ['Подготовка к экзаменам', 'Как готовиться к экзаменам'],
    ['Право', 'Основы права'],
  ],
};

// slug раздела → курсы, которых больше нет в списке
const REMOVED = {
  school: [
    'История',
    'География',
    'Информатика',
    'Литература',
    'Русский язык',
    'Узбекский язык',
    'Физика',
    'Химия',
    'Биология',
  ],
  science: ['Астрономия'],
  math: ['Логика'],
};

// slug раздела → курсы, которые нужно создать, если их ещё нет
const ADDED = {
  school: GENERAL_COURSES.school,
  world: GENERAL_COURSES.world.filter(([title]) => title === 'Материки'),
};

const report = { created: [], renamed: [], removed: [], kept: [] };

async function getCategories() {
  const categories = {};
  for (const slug of ['school', 'science', 'math', 'world']) {
    categories[slug] = await Category.findOne({ slug });
    if (!categories[slug]) {
      throw new Error(`Нет раздела ${slug}. Сначала выполните npm run seed`);
    }
  }
  return categories;
}

async function renameCategory(category) {
  if (category.name === SCHOOL.name && category.icon === SCHOOL.icon) {
    return;
  }
  report.renamed.push(`раздел «${category.name}» → «${SCHOOL.name}» ${SCHOOL.icon}`);
  await category.set(SCHOOL).save();
}

async function renameCourses(slug, categoryId) {
  for (const [oldTitle, title] of RENAMED[slug] ?? []) {
    const course = await Course.findOne({ categoryId, title: oldTitle });
    if (!course) {
      continue;
    }
    if (await Course.exists({ categoryId, title })) {
      report.kept.push(`${slug}: «${oldTitle}» — курс «${title}» уже есть, не переименован`);
      continue;
    }
    await course.set({ title }).save();
    report.renamed.push(`${slug}: «${oldTitle}» → «${title}»`);
  }
}

// deleteCourse сам проверяет, что в курсе нет уроков (и архивных тоже) и учеников
async function removeCourses(slug, categoryId) {
  for (const title of REMOVED[slug] ?? []) {
    for (const { _id } of await Course.find({ categoryId, title })) {
      try {
        await deleteCourse(_id);
        report.removed.push(`${slug}: «${title}»`);
      } catch (error) {
        if (!(error instanceof AppError)) {
          throw error;
        }
        const lessons = await Lesson.countDocuments({ courseId: _id });
        report.kept.push(`${slug}: «${title}» — ${error.message} (уроков: ${lessons})`);
      }
    }
  }
}

async function addCourses(slug, categoryId) {
  for (const [title, icon, subject = null] of ADDED[slug] ?? []) {
    if (!(await Course.exists({ categoryId, title }))) {
      await createCourse({ categoryId, title, icon, subject, level: 'beginner', status: 'soon' });
      report.created.push(`${slug}: «${title}»`);
    }
  }
}

function printList(title, items) {
  console.log(`${title}: ${items.length}`);
  for (const item of items) {
    console.log(`- ${item}`);
  }
}

try {
  await connectDB();
  console.log(`База: ${mongoose.connection.name}`);

  const categories = await getCategories();
  await renameCategory(categories.school);
  for (const [slug, { _id }] of Object.entries(categories)) {
    await renameCourses(slug, _id);
    await removeCourses(slug, _id);
    await addCourses(slug, _id);
  }
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  // Печатаем и после ошибки: видно, что успело измениться
  printList('Переименовано', report.renamed);
  printList('Создано', report.created);
  printList('Удалено', report.removed);
  printList('Не тронуто, решите сами', report.kept);
  await mongoose.disconnect();
}
