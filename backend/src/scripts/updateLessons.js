// Запуск: npm run update-lessons -- english-a0
// Приводит уроки курса к файлу из backend/content и сохраняет прогресс учеников.
// Без --yes только показывает план. --force заменяет и уроки, изменённые в админ-панели.
// Группы english-all, spanish-all, french-all, german-all и russian-all обновляют все файлы языка,
// каждый курс в своей транзакции
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { updateLessons } from '../services/lessonUpdateService.js';
import { lessonFileSchema } from '../validators/lessonFileValidator.js';
import { chooseFiles, readLessonFile } from './lessonFiles.js';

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
      console.log(`    ${isInFile ? `${step.order}. ` : ''}${step.title}`);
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
  const unknown = flags.find((flag) => !['--yes', '--force'].includes(flag));
  if (unknown) {
    throw new Error(`Нет такого ключа: ${unknown}. Есть --yes и --force`);
  }
  const isDryRun = !flags.includes('--yes');

  // Сначала проверяем все файлы и только потом подключаемся к базе
  const files = [];
  for (const file of chooseFiles(name)) {
    files.push(await readLessonFile(file, lessonFileSchema));
  }

  await connectDB();
  for (const file of files) {
    printPlan(await updateLessons(file, { isDryRun, force: flags.includes('--force') }));
  }
  console.log(
    isDryRun
      ? `\nЭто только план, в базе ничего не изменено. Записать: npm run update-lessons -- ${args.join(' ')} --yes`
      : '\nГотово, всё записано',
  );
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
