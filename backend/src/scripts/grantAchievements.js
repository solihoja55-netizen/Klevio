// Запуск из папки backend: npm run grant-achievements
// Выдаёт значки ученикам, которые занимались до появления достижений. Алмазы за прошлое не начисляет.
// Без --yes только показывает план: npm run grant-achievements -- --yes
// Повторный запуск ничего не сломает: проверенных учеников скрипт пропускает
import mongoose from 'mongoose';
import { ACHIEVEMENTS } from '../config/achievements.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { countAchievements } from '../services/achievementCounts.js';
import { ALL_KINDS, findMissing, syncAchievements } from '../services/achievementService.js';

try {
  const isDryRun = !process.argv.includes('--yes');
  await connectDB();
  console.log(`База: ${mongoose.connection.name}\n`);

  const users = await User.find({ achievementsSince: null }).select('_id');
  const totals = new Map(); // значок → сколько учеников его получат
  let students = 0;
  for (const { _id } of users) {
    const missing = isDryRun
      ? await findMissing(_id, await countAchievements(_id, ALL_KINDS))
      : (await syncAchievements(_id)).added;
    students += missing.length > 0 ? 1 : 0;
    for (const { key } of missing) {
      totals.set(key, (totals.get(key) ?? 0) + 1);
    }
  }

  for (const { key } of ACHIEVEMENTS.filter((item) => totals.has(item.key))) {
    console.log(`${key}: учеников ${totals.get(key)}`);
  }
  const badges = [...totals.values()].reduce((sum, count) => sum + count, 0);
  console.log(`\nПроверено учеников: ${users.length}. Со значками: ${students}. Алмазов: 0`);
  console.log(
    isDryRun
      ? `Это план, ничего не записано. Значков к выдаче: ${badges}. Записать: добавьте -- --yes`
      : `Выдано значков: ${badges}`,
  );
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
