import mongoose from 'mongoose';
import { TestAttempt } from '../models/TestAttempt.js';
import { startOfDay } from '../utils/day.js';
import { listMyAssignments } from './assignmentService.js';
import { isPuzzleSolved, PUZZLE_REWARD } from './puzzleService.js';
import { getDailyReward } from './rewardService.js';

// Три задания дня и сколько домашних работ ждут ученика. Нужно меню и странице «Задания дня»
export async function getMyTasks(userId) {
  const now = new Date();
  const [daily, passedToday, isSolved, assignments] = await Promise.all([
    getDailyReward(userId),
    TestAttempt.exists({
      userId,
      status: 'passed',
      finishedAt: mongoose.trusted({ $gte: startOfDay(now) }),
    }),
    isPuzzleSolved(userId, now),
    listMyAssignments(userId),
  ]);

  return {
    daily: { isDone: !daily.available, amount: daily.amount },
    test: { isDone: Boolean(passedToday) },
    puzzle: { isDone: isSolved, amount: PUZZLE_REWARD },
    homework: assignments.filter(({ isWaiting }) => isWaiting).length,
    nextAt: daily.nextAt,
  };
}
