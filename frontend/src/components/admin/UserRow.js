import Link from 'next/link';
import { UserAvatar } from '@/components/character/UserAvatar';
import { Diamond } from '@/components/ui/Diamond';
import { useLocale } from '@/context/LocaleContext';
import { formatDuration } from '@/lib/presence';
import styles from './Admin.module.css';
import { Presence } from './Presence';

// Строка с учеником, ведёт в его карточку. diamonds — какое число показать
export function UserRow({ user, place, diamonds = user.diamonds.balance }) {
  const locale = useLocale();
  const { ui, fill, formatNumber, formatLocation } = locale;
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
            {fill(ui.admin.presence.todayTime, { time: formatDuration(user.activity.today, locale) })}
          </span>
        )}
        <span>{user.email ?? (formatLocation(user) || ui.admin.users.noLocation)}</span>
      </span>
      {user.block && (
        <span className={`${styles.tag} ${styles.bad}`}>{ui.admin.users.blocked}</span>
      )}
      <span className={styles.tag}>
        {formatNumber(diamonds)} <Diamond />
        <span className="visually-hidden">{ui.header.diamonds}</span>
      </span>
    </Link>
  );
}
