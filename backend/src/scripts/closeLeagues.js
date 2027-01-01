// Запуск из папки backend: npm run close-leagues
// Подводит итоги прошлых недель в лигах. Обычно это делает сам сайт, когда кто-то заходит в кабинет
// на новой неделе, а скрипт нужен, если хочется посчитать сразу.
// Без --yes только показывает план: npm run close-leagues -- --yes
// Повторный запуск ничего не сломает: закрытые группы скрипт пропускает
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { closeGroup, findOldGroups, planGroup } from '../services/leagueService.js';
import { findLeague } from '../utils/league.js';

try {
  const isDryRun = !process.argv.includes('--yes');
  await connectDB();
  console.log(`База: ${mongoose.connection.name}\n`);

  // Группы закрываются по порядку недель
  const groups = await findOldGroups();
  let closed = 0;
  let diamonds = 0;
  for (const group of groups) {
    const rows = isDryRun ? (await planGroup(group)).rows : await closeGroup(group._id);
    if (!rows) {
      continue; // в эту же минуту её закрыл сайт
    }
    const count = (result) => rows.filter((row) => row.result === result).length;
    const sum = rows.reduce((total, { reward }) => total + reward, 0);
    closed += 1;
    diamonds += sum;
    console.log(
      `${group.week} · ${findLeague(group.league).name} №${group.number}: учеников ${rows.length}, ` +
        `вверх ${count('up')}, вниз ${count('down')}, алмазов ${sum}`,
    );
  }

  console.log(`\nГрупп: ${closed}. Алмазов: ${diamonds}`);
  console.log(
    isDryRun ? 'Это план, ничего не записано. Записать: добавьте -- --yes' : 'Итоги записаны',
  );
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
