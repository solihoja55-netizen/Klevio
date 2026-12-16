// Запуск: npm run seed
// Создаёт разделы и курсы. Что уже есть в базе, не трогает, поэтому запускать можно много раз
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { createCourse } from '../services/courseService.js';
import { TRACK_CODES, TRACK_LEVELS, TRACKS } from '../utils/courseOptions.js';

const categories = [
  { slug: 'languages', name: 'Языки', icon: '🌐' },
  { slug: 'school', name: 'Школьные предметы', icon: '🎒' },
  { slug: 'science', name: 'Науки и экзамены', icon: '🔬' },
  { slug: 'math', name: 'Математика', icon: '📐' },
  { slug: 'chess', name: 'Шахматы', icon: '♟️' },
  { slug: 'it', name: 'IT', icon: '💻' },
  { slug: 'thinking', name: 'Развитие мышления', icon: '🧠' },
  { slug: 'world', name: 'Знания о мире', icon: '🌍' },
  { slug: 'business', name: 'Бизнес и финансы', icon: '💼' },
  { slug: 'design', name: 'Дизайн и творчество', icon: '🎨' },
];

async function seedCategories() {
  let created = 0;

  for (const [index, category] of categories.entries()) {
    if (!(await Category.exists({ slug: category.slug }))) {
      await Category.create({ ...category, order: index + 1 });
      created += 1;
    }
  }

  console.log(`Разделы: создано ${created}, уже было ${categories.length - created}`);
}

// Для каждого направления создаём 6 курсов: от A0 до C1
async function seedCourses() {
  const languages = await Category.findOne({ slug: 'languages' });
  const chess = await Category.findOne({ slug: 'chess' });
  let created = 0;

  for (const track of TRACK_CODES) {
    for (const level of TRACK_LEVELS) {
      if (!(await Course.exists({ track, level }))) {
        // Через сервис: он сам поставит страну и флаг
        await createCourse({
          categoryId: track === 'chess' ? chess._id : languages._id,
          title: `${TRACKS[track].name} ${level}`,
          track,
          level,
          status: 'soon',
        });
        created += 1;
      }
    }
  }

  const total = TRACK_CODES.length * TRACK_LEVELS.length;
  console.log(`Курсы: создано ${created}, уже было ${total - created}`);
}

try {
  await connectDB();
  await seedCategories();
  await seedCourses();
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  // Без отключения от базы скрипт не завершится
  await mongoose.disconnect();
}
