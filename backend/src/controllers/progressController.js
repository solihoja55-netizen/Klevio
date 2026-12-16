import * as progressService from '../services/progressService.js';

export async function enroll(req, res) {
  const { progress, created } = await progressService.enroll(req.user._id, req.params.id);
  res.status(created ? 201 : 200).json({ data: progress });
}
