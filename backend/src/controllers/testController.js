import * as testService from '../services/testService.js';

export async function list(req, res) {
  const { tests, meta } = await testService.listTests(req.validQuery);
  res.json({ data: tests, meta });
}

export async function getOne(req, res) {
  res.json({ data: await testService.getTest(req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ data: await testService.createTest(req.body) });
}

export async function update(req, res) {
  res.json({ data: await testService.updateTest(req.params.id, req.body) });
}

export async function remove(req, res) {
  await testService.deleteTest(req.params.id);
  res.status(204).end();
}
