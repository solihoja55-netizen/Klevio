// Запуск из папки backend: npm run import-puzzles
// Загружает шахматные задачи из content/chess-puzzles.csv (открытая база Lichess, лицензия CC0).
// Без --yes только показывает план: npm run import-puzzles -- --yes
// Повторный запуск ничего не сломает: одинаковые задачи скрипт пропускает, лишние не удаляет
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { planImport, readPuzzleFile, savePuzzles } from '../services/chessImportService.js';

try {
  const isDryRun = !process.argv.includes('--yes');
  const { puzzles, problems } = readPuzzleFile();
  if (problems.length > 0) {
    throw new Error(`файл не прошёл проверку\n${problems.join('\n')}`);
  }

  await connectDB();
  console.log(`База: ${mongoose.connection.name}`);
  const plan = await planImport(puzzles);
  console.log(`Задач в файле: ${puzzles.length}, из них для задачи дня: ${puzzles.filter(({ isDaily }) => isDaily).length}`);
  console.log(`Добавить: ${plan.added.length}, обновить: ${plan.updated.length}, без изменений: ${plan.same}`);
  console.log(`Есть в базе, но не в файле (не трогаем): ${plan.extra}`);

  if (!isDryRun) {
    await savePuzzles(plan);
  }
  console.log(
    isDryRun ? '\nЭто план, ничего не записано. Записать: добавьте -- --yes' : '\nЗадачи записаны',
  );
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
