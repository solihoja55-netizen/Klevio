// Запуск из папки backend: npm run fill-word-decks
// Кладёт в колоду повторения слова уроков, которые ученики прошли раньше.
// Без --yes только показывает план: npm run fill-word-decks -- --yes
// Повторный запуск ничего не сломает: слова, которые уже в колоде, не меняются
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { REVIEW_WORDS } from '../config/review.js';
import { Course } from '../models/Course.js';
import { Lesson, notArchived } from '../models/Lesson.js';
import { Progress } from '../models/Progress.js';
import { User } from '../models/User.js';
import { WordCard } from '../models/WordCard.js';
import { findNewWords, getStudentDay } from '../services/wordDeckService.js';
import { addDays } from '../utils/timeZone.js';

// Новые карточки одного ученика в одном курсе. Слова идут по порядку уроков, по 20 на день:
// иначе в первый же день пришлось бы повторять сразу сотни
async function makeCards({ userId, courseId, completedLessons }, lessons) {
  const today = await getStudentDay(userId, new Date());
  const cards = new Map();
  for (const lesson of lessons.filter(({ _id }) => completedLessons.some((id) => id.equals(_id)))) {
    for (const word of await findNewWords(userId, lesson)) {
      if (!cards.has(word)) {
        const dueDay = addDays(today, Math.floor(cards.size / REVIEW_WORDS));
        cards.set(word, { userId, courseId, lessonId: lesson._id, word, dueDay });
      }
    }
  }
  return [...cards.values()];
}

try {
  const isDryRun = !process.argv.includes('--yes');
  await connectDB();
  console.log(`База: ${mongoose.connection.name}\n`);

  let total = 0;
  for (const course of await Course.find().select('title').sort({ title: 1 })) {
    const lessons = await Lesson.find({
      courseId: course._id,
      'words.0': mongoose.trusted({ $exists: true }),
      ...notArchived(),
    })
      .select('courseId words.word')
      .sort({ order: 1, _id: 1 });
    const progresses = await Progress.find({
      courseId: course._id,
      completedLessons: mongoose.trusted({ $in: lessons.map(({ _id }) => _id) }),
    });

    let students = 0;
    let words = 0;
    for (const progress of progresses) {
      if (!(await User.exists({ _id: progress.userId }))) {
        continue;
      }
      const cards = await makeCards(progress, lessons);
      if (cards.length > 0 && !isDryRun) {
        await WordCard.insertMany(cards);
      }
      students += cards.length > 0 ? 1 : 0;
      words += cards.length;
    }
    if (words > 0) {
      console.log(`${course.title}: учеников ${students}, слов ${words}`);
    }
    total += words;
  }
  console.log(
    isDryRun
      ? `\nЭто план, ничего не записано. Слов к добавлению: ${total}. Записать: добавьте -- --yes`
      : `\nДобавлено слов: ${total}`,
  );
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
