'use client';

import { PageState } from '@/components/cabinet/PageState';
import { EmptyState } from '@/components/ui/EmptyState';
import { MoreButton } from '@/components/ui/MoreButton';
import { usePages } from '@/hooks/usePages';
import { formatDateTime } from '@/lib/dates';
import ru from '@/locales/ru.json';
import styles from './Admin.module.css';

const t = ru.admin.log;

export function LogView() {
  const state = usePages('/admin/audit-logs?limit=20');

  return (
    <>
      <div className={styles.head}>
        <h1>{ru.admin.nav.log}</h1>
      </div>
      <p className={styles.soft}>{t.text}</p>
      <PageState state={state}>
        {(logs) =>
          logs.length === 0 ? (
            <EmptyState title={t.empty} />
          ) : (
            <>
              <ul className={styles.list}>
                {logs.map(({ _id, adminId: admin, action, target, details, createdAt }) => (
                  <li key={_id} className={styles.item}>
                    <span className={styles.itemText}>
                      <strong>
                        {admin?.name ?? t.noAdmin}: {t.actions[action] ?? action}
                      </strong>
                      <span>{[target.name, details].filter(Boolean).join(' · ')}</span>
                    </span>
                    <time className={styles.soft} dateTime={createdAt}>
                      {formatDateTime(createdAt)}
                    </time>
                  </li>
                ))}
              </ul>
              <MoreButton {...state.more} />
            </>
          )
        }
      </PageState>
    </>
  );
}
