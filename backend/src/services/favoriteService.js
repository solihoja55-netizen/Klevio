import mongoose from 'mongoose';
import { Course } from '../models/Course.js';
import { User } from '../models/User.js';
import { findVisibleCourse, notHidden } from './courseService.js';

// Порядок: последние добавленные первыми. Скрытых курсов в списке нет
export async function listFavorites(user) {
  const courses = await Course.find({
    _id: mongoose.trusted({ $in: user.favorites }),
    status: notHidden(),
  });

  return user.favorites
    .map((id) => courses.find((course) => course._id.equals(id)))
    .filter(Boolean)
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
