import { audited } from '../services/auditService.js';
import * as testService from '../services/testService.js';

export async function list(req, res) {
  const { tests, meta } = await testService.listTests(req.validQuery);
  res.json({ data: tests, meta });
}

export async function getOne(req, res) {
  res.json({ data: await testService.getTest(req.params.id) });
}

export async function create(req, res) {
  const test = await audited({ admin: req.user, action: 'test.create', body: req.body }, () =>
    testService.createTest(req.body),
  );
  res.status(201).json({ data: test });
}

export async function update(req, res) {
  const test = await audited({ admin: req.user, action: 'test.update', body: req.body }, () =>
    testService.updateTest(req.params.id, req.body),
  );
  res.json({ data: test });
}

export async function remove(req, res) {
  await audited({ admin: req.user, action: 'test.delete' }, () =>
    testService.deleteTest(req.params.id),
  );
  res.status(204).end();
}
