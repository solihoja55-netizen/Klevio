import * as categoryService from '../services/categoryService.js';

// Разделов мало, поэтому отдаём все сразу, без страниц
export async function list(req, res) {
  const categories = await categoryService.listCategories();
  res.json({ data: categories, meta: { total: categories.length } });
}

export async function getOne(req, res) {
  res.json({ data: await categoryService.getCategory(req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ data: await categoryService.createCategory(req.body) });
}

export async function update(req, res) {
  res.json({ data: await categoryService.updateCategory(req.params.id, req.body) });
}

export async function remove(req, res) {
  await categoryService.deleteCategory(req.params.id);
  res.status(204).end();
}
