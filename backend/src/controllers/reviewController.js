import * as reviewService from '../services/reviewService.js';

export async function getReview(req, res) {
  res.json({ data: await reviewService.getReview(req.user._id, req.params.id, req.locale) });
}

export async function startReview(req, res) {
  const { review, created } = await reviewService.startReview(
    req.user._id,
    req.params.id,
    req.locale,
  );
  res.status(created ? 201 : 200).json({ data: review });
}

export async function answerReview(req, res) {
  res.json({ data: await reviewService.answerReview(req.user._id, req.params.id, req.body) });
}
