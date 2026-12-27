// Запуск: npm run seed
// Создаёт разделы, курсы и товары магазина. Запускать можно много раз: копий не будет.
// В том, что уже есть, меняет только три вещи: добавляет курсу значок и предмет, если их нет,
// и заменяет старого героя knight на queen
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { ShopItem } from '../models/ShopItem.js';
import { User } from '../models/User.js';
import { createCourse } from '../services/courseService.js';
import { TRACK_CODES, TRACK_LEVELS, TRACKS } from '../utils/courseOptions.js';
import { GENERAL_COURSES } from './generalCourses.js';

const categories = [
  { slug: 'languages', name: 'Языки', icon: '🌐' },
  { slug: 'school', name: 'Естественные науки', icon: '🧪' },
  { slug: 'science', name: 'Науки и экзамены', icon: '🔬' },
  { slug: 'math', name: 'Математика', icon: '📐' },
  { slug: 'chess', name: 'Шахматы', icon: '♟️' },
  { slug: 'it', name: 'IT', icon: '💻' },
  { slug: 'thinking', name: 'Развитие мышления', icon: '🧠' },
  { slug: 'world', name: 'Знания о мире', icon: '🌍' },
  { slug: 'business', name: 'Бизнес и финансы', icon: '💼' },
  { slug: 'design', name: 'Дизайн и творчество', icon: '🎨' },
];

// image — код оформления, сам вид задаст CSS на фронтенде
const shopItems = [
  { type: 'frame', image: 'frame-bronze', name: 'Бронзовая рамка', price: 6 },
  { type: 'frame', image: 'frame-silver', name: 'Серебряная рамка', price: 12 },
  { type: 'frame', image: 'frame-gold', name: 'Золотая рамка', price: 20 },
  { type: 'frame', image: 'frame-diamond', name: 'Алмазная рамка', price: 30 },
  { type: 'background', image: 'background-sky', name: 'Фон «Небо»', price: 10 },
  { type: 'background', image: 'background-space', name: 'Фон «Космос»', price: 25 },
  { type: 'badge', image: 'badge-star', name: 'Значок «Звезда»', price: 8 },
  { type: 'badge', image: 'badge-crown', name: 'Значок «Корона»', price: 15 },
  { type: 'hat', image: 'hat-party', name: 'Колпак', price: 4 },
  { type: 'hat', image: 'hat-cap', name: 'Кепка', price: 6 },
  { type: 'hat', image: 'hat-top', name: 'Цилиндр', price: 10 },
  { type: 'hat', image: 'hat-phones', name: 'Наушники', price: 12 },
  { type: 'hat', image: 'hat-grad', name: 'Шапка выпускника', price: 15 },
  { type: 'hat', image: 'hat-crown', name: 'Корона', price: 30 },
  { type: 'eyes', image: 'eyes-round', name: 'Круглые очки', price: 7 },
  { type: 'eyes', image: 'eyes-sun', name: 'Тёмные очки', price: 8 },
  { type: 'neck', image: 'neck-bow', name: 'Бабочка', price: 5 },
  { type: 'neck', image: 'neck-medal', name: 'Медаль', price: 9 },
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

// У шахмат ученик видит только один курс, поэтому уровня в его названии нет
function getTrackTitle(track, level) {
  const { name } = TRACKS[track];
  return track === 'chess' && level === 'A0' ? name : `${name} ${level}`;
}

// Для каждого направления создаём 6 курсов: от A0 до C1
async function seedTrackCourses() {
  const languages = await Category.findOne({ slug: 'languages' });
  const chess = await Category.findOne({ slug: 'chess' });
  let created = 0;

  for (const track of TRACK_CODES) {
    for (const level of TRACK_LEVELS) {
      if (!(await Course.exists({ track, level }))) {
        // Через сервис: он сам поставит страну и флаг
        await createCourse({
          categoryId: track === 'chess' ? chess._id : languages._id,
          title: getTrackTitle(track, level),
          track,
          level,
          status: 'soon',
        });
        created += 1;
      }
    }
  }

  const total = TRACK_CODES.length * TRACK_LEVELS.length;
  console.log(`Языки и шахматы: создано ${created}, уже было ${total - created}`);
}

// Курсы остальных разделов. Узнаём их по разделу и названию
async function seedGeneralCourses() {
  let created = 0;
  let total = 0;

  for (const [slug, courses] of Object.entries(GENERAL_COURSES)) {
    const { _id: categoryId } = await Category.findOne({ slug });
    total += courses.length;

    for (const [title, icon, subject = null] of courses) {
      if (await Course.exists({ categoryId, title })) {
        // Значок и предмет, которые выбрал админ, не меняем
        await Course.updateOne({ categoryId, title, icon: null }, { icon });
        if (subject) {
          await Course.updateOne({ categoryId, title, subject: null }, { subject });
        }
      } else {
        await createCourse({ categoryId, title, icon, subject, level: 'beginner', status: 'soon' });
        created += 1;
      }
    }
  }

  console.log(`Остальные курсы: создано ${created}, уже было ${total - created}`);
}

async function seedShopItems() {
  let created = 0;

  for (const item of shopItems) {
    if (!(await ShopItem.exists({ image: item.image }))) {
      await ShopItem.create(item);
      created += 1;
    }
  }

  console.log(`Товары: создано ${created}, уже было ${shopItems.length - created}`);
}

// Раньше шахматным героем был конь, теперь ферзь
async function replaceKnight() {
  const { modifiedCount } = await User.updateMany({ hero: 'knight' }, { hero: 'queen' });
  console.log(`Герой knight заменён на queen: ${modifiedCount}`);
}

try {
  await connectDB();
  await seedCategories();
  await seedTrackCourses();
  await seedGeneralCourses();
  await seedShopItems();
  await replaceKnight();
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  // Без отключения от базы скрипт не завершится
  await mongoose.disconnect();
}
