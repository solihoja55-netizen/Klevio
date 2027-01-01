import { listMyAssignments } from './assignmentService.js';
import { hasDailyPuzzle, isPuzzleSolved, PUZZLE_REWARD } from './puzzleService.js';
import { getDailyQuests } from './questService.js';
import { getDailyReward } from './rewardService.js';

// Задания дня, ежедневная награда, задача дня и сколько домашних работ ждут ученика.
// Нужно меню и странице «Задания дня»
export async function getMyTasks(userId, timeZone) {
  const [quests, daily, hasPuzzle, isSolved, assignments] = await Promise.all([
    getDailyQuests(userId, timeZone),
    getDailyReward(userId),
    hasDailyPuzzle(),
    isPuzzleSolved(userId, new Date()),
    listMyAssignments(userId),
  ]);

  return {
    quests, // null: сегодня предложить нечего
    daily: { isDone: !daily.available, amount: daily.amount },
    puzzle: hasPuzzle ? { isDone: isSolved, amount: PUZZLE_REWARD } : null, // null: задачи ещё не загрузили
    homework: assignments.filter(({ isWaiting }) => isWaiting).length,
  };
}
