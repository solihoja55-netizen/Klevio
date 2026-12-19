import * as assignmentService from '../services/assignmentService.js';
import { audited } from '../services/auditService.js';

export async function list(req, res) {
  const { assignments, meta } = await assignmentService.listAssignments(req.validQuery);
  res.json({ data: assignments, meta });
}

export async function getOne(req, res) {
  res.json({ data: await assignmentService.getAssignment(req.params.id) });
}

export async function create(req, res) {
  const assignment = await audited(
    { admin: req.user, action: 'assignment.create', body: req.body },
    () => assignmentService.createAssignment(req.body),
  );
  res.status(201).json({ data: assignment });
}

export async function update(req, res) {
  const assignment = await audited(
    { admin: req.user, action: 'assignment.update', body: req.body },
    () => assignmentService.updateAssignment(req.params.id, req.body),
  );
  res.json({ data: assignment });
}

export async function remove(req, res) {
  await audited({ admin: req.user, action: 'assignment.delete' }, () =>
    assignmentService.deleteAssignment(req.params.id),
  );
  res.status(204).end();
}

export async function listMyAssignments(req, res) {
  const assignments = await assignmentService.listMyAssignments(req.user._id, req.locale);
  res.json({ data: assignments, meta: { total: assignments.length } });
}
