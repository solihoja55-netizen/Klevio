import { PageState } from '@/components/cabinet/PageState';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { AchievementBadge } from './AchievementBadge';
import styles from './BestAchievements.module.css';
import { getTitle } from './getTitle';

const MAX = 5;
const METALS = ['gold', 'silver', 'bronze'];

// Лучшие значки: сначала золото, потом серебро и бронза, среди одинаковых — новые
function chooseBest(items) {
  return items
    .filter(({ receivedAt }) => receivedAt)
    .sort(
      (a, b) =>
        METALS.indexOf(a.metal) - METALS.indexOf(b.metal) ||
        Date.parse(b.receivedAt) - Date.parse(a.receivedAt) ||
        b.target - a.target,
    )
    .slice(0, MAX);
}

export function BestAchievements() {
  const locale = useLocale();
  const t = locale.ui.achievements;
  const state = useApi('/users/me/achievements');
  return (
    <PageState state={state}>
      {(items) => {
        const best = chooseBest(items);
        return (
          <>
            {best.length === 0 ? (
              <p>{t.empty}</p>
            ) : (
              <ul className={styles.list}>
                {best.map((item) => (
                  <li key={item.key}>
                    <AchievementBadge item={item} />
                    {/* Коротко: число уже есть на значке. Условие целиком — для программ чтения экрана */}
                    <span aria-hidden="true">{t.groups[item.kind]}</span>
                    <span className="visually-hidden">{getTitle(item, locale)}</span>
                  </li>
                ))}
              </ul>
            )}
            <Button href="/learn/achievements" variant="plain">
              {t.all}
            </Button>
          </>
        );
      }}
    </PageState>
  );
}
