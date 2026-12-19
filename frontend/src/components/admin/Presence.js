import { useLocale } from '@/context/LocaleContext';
import { formatPresence } from '@/lib/presence';
import styles from './Presence.module.css';

// «Онлайн» с зелёной точкой или когда человек был на сайте
export function Presence({ activity }) {
  const locale = useLocale();
  return (
    <span className={activity.isOnline ? styles.online : undefined}>{formatPresence(activity, locale)}</span>
  );
}
