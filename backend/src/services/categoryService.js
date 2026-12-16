import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';

function categoryNotFound() {
  return new AppError(404, 'CATEGORY_NOT_FOUND', 'Раздел не найден');
}

// Сохраняет раздел и переводит ошибку базы о повторе slug в понятную
async function saveCategory(category) {
  try {
    return await category.save();
  } catch (error) {
    if (isDuplicateKey(error, 'slug')) {
      throw new AppError(409, 'SLUG_TAKEN', 'Раздел с таким slug уже есть');
    }
    throw error;
  }
}

export async function listCategories() {
  return Category.find().sort({ order: 1, name: 1 });
}

export async function getCategory(id) {
  const category = await Category.findById(id);
  if (!category) {
    throw categoryNotFound();
  }
  return category;
}

export async function createCategory(data) {
  return saveCategory(new Category(data));
}

export async function updateCategory(id, data) {
  const category = await getCategory(id);
  return saveCategory(category.set(data));
}

export async function deleteCategory(id) {
  const category = await getCategory(id);

  // Иначе курсы остались бы без раздела
  if (await Course.exists({ categoryId: id })) {
    throw new AppError(409, 'CATEGORY_NOT_EMPTY', 'В разделе есть курсы, удалить его нельзя');
  }

  await category.deleteOne();
  return category;
}
