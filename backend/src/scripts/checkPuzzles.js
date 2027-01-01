// Проверяет файл шахматных задач: npm run check-puzzles. К базе не подключается.
import { readPuzzleFile } from '../services/chessImportService.js';

const { puzzles, problems } = readPuzzleFile();

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  const daily = puzzles.filter(({ isDaily }) => isDaily).length;
  console.log(`Проверено задач: ${puzzles.length}, из них для задачи дня: ${daily}. Все решения по правилам`);
}
