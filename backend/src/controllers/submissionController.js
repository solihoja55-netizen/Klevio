import { audited } from '../services/auditService.js';
import * as submissionService from '../services/submissionService.js';

export async function submit(req, res) {
  res.json({ data: await submissionService.submitWork(req.user._id, req.params.id, req.body) });
}

export async function list(req, res) {
  const { submissions, meta } = await submissionService.listSubmissions(req.validQuery);
  res.json({ data: submissions, meta });
}

export async function review(req, res) {
  const { submission } = await audited(
    {
      admin: req.user,
      action: 'submission.review',
      body: req.body,
      describe: ({ submission: { status, score }, assignment }) =>
        status === 'graded' ? `graded: ${score} из ${assignment.maxScore}` : status,
    },
    async () => {
      const result = await submissionService.reviewSubmission(req.params.id, req.body);
      // _id и title нужны журналу
      return { ...result, _id: result.submission._id, title: result.assignment.title };
    },
  );
  res.json({ data: submission });
}
