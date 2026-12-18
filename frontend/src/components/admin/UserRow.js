import Link from 'next/link';
import { UserAvatar } from '@/components/character/UserAvatar';
import { Diamond } from '@/components/ui/Diamond';
import ru from '@/locales/ru.json';
import styles from './Admin.module.css';

// Строка с учеником, ведёт в его карточку. diamonds — какое число показать
export function UserRow({ user, place, diamonds = user.diamonds.balance }) {
  return (
    <Link href={`/admin/users/${user._id}`} className={styles.item}>
      <span className={styles.avatar}>
        <UserAvatar hero={user.hero} equipped={user.equipped} />
      </span>
      <span className={styles.itemText}>
        <strong>{place ? `${place}. ${user.name}` : user.name}</strong>
        <span>{user.email ?? (user.location || ru.admin.users.noLocation)}</span>
      </span>
      {user.block && (
        <span className={`${styles.tag} ${styles.bad}`}>{ru.admin.users.blocked}</span>
      )}
      <span className={styles.tag}>
        {diamonds} <Diamond />
        <span className="visually-hidden">{ru.header.diamonds}</span>
      </span>
    </Link>
  );
}
