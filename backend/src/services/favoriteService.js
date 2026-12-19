import mongoose from 'mongoose';
import { Course } from '../models/Course.js';
import { User } from '../models/User.js';
import { translate } from '../utils/translations.js';
import { findVisibleCourse, visibleToStudents } from './courseService.js';
import { listOpenLessons } from './progressService.js';

// Порядок: последние добавленные первыми. Скрытых курсов в списке нет
export async function listFavorites(user, locale) {
  const courses = await Course.find({
    _id: mongoose.trusted({ $in: user.favorites }),
    ...visibleToStudents(),
  });

  return user.favorites
    .map((id) => courses.find((course) => course._id.equals(id)))
    .filter(Boolean)
    .map((course) => translate(course, locale))
    .reverse();
}

export async function addFavorite(userId, courseId) {
  await findVisibleCourse(courseId);
  // $addToSet не добавит курс второй раз
  await User.updateOne({ _id: userId }, { $addToSet: { favorites: courseId } });
}

export async function removeFavorite(userId, courseId) {
  await User.updateOne({ _id: userId }, { $pull: { favorites: courseId } });
}

// Избранные уроки, последние добавленные первыми. Закрытых сейчас уроков в списке нет
export async function listFavoriteLessons(user, locale) {
  const open = await listOpenLessons(user._id, { locale });

  return user.favoriteLessons
    .map((id) => open.find(({ lesson }) => lesson._id.equals(id)))
    .filter(Boolean)
    .map(({ lesson, course }) => ({ _id: lesson._id, title: lesson.title, course }))
    .reverse();
}

export async function addFavoriteLesson(userId, lessonId) {
  await User.updateOne({ _id: userId }, { $addToSet: { favoriteLessons: lessonId } });
}

export async function removeFavoriteLesson(userId, lessonId) {
  await User.updateOne({ _id: userId }, { $pull: { favoriteLessons: lessonId } });
}
