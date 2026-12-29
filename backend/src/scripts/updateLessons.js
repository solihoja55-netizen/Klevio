// Запуск: npm run update-lessons -- english-a0
// Приводит уроки курса к файлу из backend/content и сохраняет прогресс учеников.
// Без --yes только показывает план. --force заменяет и уроки, изменённые в админ-панели.
// --by-order сопоставляет уроки по номеру, а не по названию: нужен, если в файле изменились названия.
// Число уроков в файле и в курсе должно совпадать, иначе курс не меняется.
// --append тоже сопоставляет по номеру, а уроки, которых в курсе ещё нет, добавляет в конец:
// нужен, когда курс вырос, например с 30 уроков до 60
// Группы english-all, spanish-all, french-all, german-all и russian-all обновляют все файлы языка,
// каждый курс в своей транзакции.
// Обычные курсы: arithmetic, math-all (весь раздел) и courses-all (все)
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { updateLessons } from '../services/lessonUpdateService.js';
import { chooseFiles, readCourseFile } from './lessonFiles.js';

const GROUPS = [
  { action: 'add', text: '+ добавить' },
  { action: 'update', text: '~ обновить' },
  { action: 'archive', text: '□ в архив (с ними занимались ученики или их правил админ)' },
  { action: 'archived', text: '□ уже в архиве' },
  { action: 'remove', text: '- удалить (никто не проходил)' },
  { action: 'skip', text: '! не трогать текст: изменены в админ-панели (заменить: --force)' },
];

function printPlan({ title, steps, description }) {
  console.log(`\n${title}`);
  for (const { action, text } of GROUPS) {
    const found = steps.filter((step) => step.action === action);
    if (found.length > 0) {
      console.log(`${text}: ${found.length}`);
    }
    for (const step of found) {
      const isInFile = Number.isInteger(step.order); // у архивных и удалённых номера нет
      const isRenamed = step.oldTitle && step.oldTitle !== step.title;
      const was = isRenamed ? ` (было: ${step.oldTitle})` : '';
      console.log(`    ${isInFile ? `${step.order}. ` : ''}${step.title}${was}`);
    }
  }
  console.log(`= без изменений: ${steps.filter(({ action }) => action === 'same').length}`);
  if (description === 'update') {
    console.log('~ обновить описание курса');
  } else if (description === 'skip') {
    console.log('! описание курса не такое, как в файле. Оставляем прежнее (заменить: --force)');
  }
}

try {
  const args = process.argv.slice(2);
  const flags = args.filter((arg) => arg.startsWith('--'));
  const [name] = args.filter((arg) => !arg.startsWith('--'));
  const unknown = flags.find((flag) => !['--yes', '--force', '--by-order', '--append'].includes(flag));
  if (unknown) {
    throw new Error(`Нет такого ключа: ${unknown}. Есть --yes, --force, --by-order и --append`);
  }
  const isDryRun = !flags.includes('--yes');
  const options = {
    isDryRun,
    force: flags.includes('--force'),
    byOrder: flags.includes('--by-order'),
    append: flags.includes('--append'),
  };

  // Сначала проверяем все файлы и только потом подключаемся к базе
  const files = [];
  for (const file of chooseFiles(name)) {
    files.push(await readCourseFile(file));
  }

  await connectDB();
  for (const file of files) {
    const plan = await updateLessons(file, options);
    if (!plan.steps) {
      const reason = options.append
        ? 'в файле меньше уроков, чем в курсе'
        : 'в курсе и в файле разное число уроков';
      console.log(`\n${plan.title}: ${reason}, ничего не изменено`);
      continue;
    }
    printPlan(plan);
    if (!isDryRun) {
      const count = (name) => plan.steps.filter(({ action }) => action === name).length;
      console.log(`${plan.title}: обновлено уроков: ${count('update')}, добавлено: ${count('add')}`);
    }
  }
  console.log(
    isDryRun
      ? `\nЭто только план, в базе ничего не изменено. Записать: npm run update-lessons -- ${args.join(' ')} --yes`
      : '\nГотово',
  );
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
