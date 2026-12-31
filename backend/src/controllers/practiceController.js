import * as practiceService from '../services/practiceService.js';

// req.lesson уже загрузил middleware requireLessonAccess
export async function openPractice(req, res) {
  res.json({ data: await practiceService.openPractice(req.user._id, req.lesson) });
}

export async function answerPractice(req, res) {
  res.json({ data: await practiceService.answerPractice(req.user._id, req.lesson, req.body) });
}
