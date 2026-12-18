import Link from 'next/link';
import { UserAvatar } from '@/components/character/UserAvatar';
import { Diamond } from '@/components/ui/Diamond';
import { formatDuration } from '@/lib/presence';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './Admin.module.css';
import { Presence } from './Presence';

// Строка с учеником, ведёт в его карточку. diamonds — какое число показать
export function UserRow({ user, place, diamonds = user.diamonds.balance }) {
  return (
    <Link href={`/admin/users/${user._id}`} className={styles.item}>
      <span className={styles.avatar}>
        <UserAvatar hero={user.hero} equipped={user.equipped} />
      </span>
      <span className={styles.itemText}>
        <strong>{place ? `${place}. ${user.name}` : user.name}</strong>
        {user.activity && (
          <span>
            <Presence activity={user.activity} />
            {' · '}
            {fill(ru.admin.presence.todayTime, { time: formatDuration(user.activity.today) })}
          </span>
        )}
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
