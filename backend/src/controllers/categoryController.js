import { audited } from '../services/auditService.js';
import * as categoryService from '../services/categoryService.js';

// Разделов мало, поэтому отдаём все сразу, без страниц
export async function list(req, res) {
  const categories = await categoryService.listCategories();
  res.json({ data: categories, meta: { total: categories.length } });
}

// Для админа: скрытые курсы тоже посчитаны
export async function adminList(req, res) {
  const categories = await categoryService.listCategories({ withHidden: true });
  res.json({ data: categories, meta: { total: categories.length } });
}

export async function getOne(req, res) {
  res.json({ data: await categoryService.getCategory(req.params.id) });
}

export async function create(req, res) {
  const category = await audited({ admin: req.user, action: 'category.create', body: req.body }, () =>
    categoryService.createCategory(req.body),
  );
  res.status(201).json({ data: category });
}

export async function update(req, res) {
  const category = await audited({ admin: req.user, action: 'category.update', body: req.body }, () =>
    categoryService.updateCategory(req.params.id, req.body),
  );
  res.json({ data: category });
}

export async function move(req, res) {
  const category = await audited({ admin: req.user, action: 'category.move' }, () =>
    categoryService.moveCategory(req.params.id, req.body.position),
  );
  res.json({ data: category });
}

export async function remove(req, res) {
  await audited({ admin: req.user, action: 'category.delete' }, () =>
    categoryService.deleteCategory(req.params.id),
  );
  res.status(204).end();
}
