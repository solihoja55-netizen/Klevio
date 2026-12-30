// Запуск из папки backend: npm run delete-unconfirmed
// Удаляет учеников, которые неделю не подтверждали почту и ни разу не занимались.
// Без --yes только показывает план: npm run delete-unconfirmed -- --yes
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { UNCONFIRMED_DAYS } from '../config/emailRules.js';
import { deleteAccount, findUnconfirmed } from '../services/unconfirmedService.js';

// ann@mail.com → a***@mail.com: полные адреса в консоль не выводим
function maskEmail(email) {
  return email.replace(/^(.).*@/, '$1***@');
}

try {
  const isDryRun = !process.argv.includes('--yes');
  await connectDB();
  console.log(`База: ${mongoose.connection.name}`);

  const users = await findUnconfirmed();
  console.log(`Не подтвердили почту за ${UNCONFIRMED_DAYS} дней и не занимались: ${users.length}`);
  let deleted = 0;
  for (const user of users) {
    const day = user.emailUnconfirmedSince.toISOString().slice(0, 10);
    console.log(`- ${user.name}, ${maskEmail(user.email)}, с ${day}`);
    if (!isDryRun && (await deleteAccount(user._id))) {
      deleted += 1;
    }
  }
  console.log(isDryRun ? '\nЭто план, ничего не удалено. Удалить: добавьте -- --yes' : `\nУдалено: ${deleted}`);
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
