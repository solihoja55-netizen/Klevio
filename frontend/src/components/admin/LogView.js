'use client';

import { PageState } from '@/components/cabinet/PageState';
import { EmptyState } from '@/components/ui/EmptyState';
import { MoreButton } from '@/components/ui/MoreButton';
import { useLocale } from '@/context/LocaleContext';
import { usePages } from '@/hooks/usePages';
import styles from './Admin.module.css';

export function LogView() {
  const { ui, getName, formatDateTime } = useLocale();
  const t = ui.admin.log;
  const state = usePages('/admin/audit-logs?limit=20');

  return (
    <>
      <div className={styles.head}>
        <h1>{ui.admin.nav.log}</h1>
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
                      <span>{[getName(target.name), details].filter(Boolean).join(' · ')}</span>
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
