'use client';

import { PageState } from '@/components/cabinet/PageState';
import { UserAvatar } from '@/components/character/UserAvatar';
import { BackLink } from '@/components/course/BackLink';
import { DiamondHistory } from '@/components/profile/DiamondHistory';
import { Button } from '@/components/ui/Button';
import { Diamond } from '@/components/ui/Diamond';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import { formatDuration } from '@/lib/presence';
import styles from './Admin.module.css';
import { BlockFields } from './BlockFields';
import { useConfirm } from './ConfirmDialog';
import { DiamondForm } from './DiamondForm';
import { Presence } from './Presence';
import { Ring } from './Ring';
import userStyles from './UserView.module.css';

export function UserView({ id }) {
  const { ui, formatNumber } = useLocale();
  const t = ui.admin.user;
  const state = useApi(`/admin/users/${id}`);
  const { isSuper } = useAdmin();
  usePageTitle(state.data?.name);
  useEveryMinute(state.refresh);

  return (
    <>
      <BackLink href="/admin/users" text={t.all} />
      <PageState state={state}>
        {(user) => (
          <>
            <UserHead user={user} onChange={state.refresh} />
            {user.block && <BlockNotice block={user.block} />}
            <TimeOnSite activity={user.activity} />
            <div className={styles.two}>
              <section className={styles.panel}>
                <h2>{t.diamonds}</h2>
                <dl className={userStyles.numbers}>
                  <div>
                    <dt>{t.balance}</dt>
                    <dd>
                      {formatNumber(user.diamonds.balance)} <Diamond />
                    </dd>
                  </div>
                  <div>
                    <dt>{t.earned}</dt>
                    <dd>
                      {formatNumber(user.diamonds.earned)} <Diamond />
                    </dd>
                  </div>
                </dl>
                {isSuper && user.role === 'user' && (
                  <DiamondForm user={user} onChange={state.refresh} />
                )}
              </section>
              <Study user={user} />
            </div>
            <section className={styles.panel}>
              <h2>{t.history}</h2>
              {/* key: после правки баланса история загружается заново */}
              <DiamondHistory
                key={user.diamonds.balance}
                path={`/admin/users/${id}/diamonds`}
                emptyText={t.noHistory}
              />
            </section>
          </>
        )}
      </PageState>
    </>
  );
}

function TimeOnSite({ activity }) {
  const locale = useLocale();
  const { ui, fill, formatClock } = locale;
  const t = ui.admin.user;
  return (
    <section className={styles.panel}>
      <h2>{t.onSite}</h2>
      <p>
        <Presence activity={activity} />
      </p>
      <dl className={`${userStyles.numbers} ${userStyles.time}`}>
        {Object.entries(t.time).map(([name, text]) => (
          <div key={name}>
            <dt>{text}</dt>
            <dd>{formatDuration(activity[name], locale)}</dd>
          </div>
        ))}
      </dl>
      {/* Дни на сервере считаются по UTC, показываем это время по часам админа */}
      <p className={styles.soft}>
        {fill(t.dayStart, { time: formatClock(new Date().setUTCHours(0, 0, 0, 0)) })}
      </p>
    </section>
  );
}

function UserHead({ user, onChange }) {
  const { ui, fill, formatDate, formatLocation } = useLocale();
  const t = ui.admin.user;
  const { isSuper, showToast } = useAdmin();
  const { ask, dialog } = useConfirm();
  const canBlock = user.role === 'user' || (isSuper && user.role === 'admin');

  function askBlock() {
    ask({
      title: fill(t.blockTitle, { name: user.name }),
      text: t.blockText,
      confirmText: t.block,
      async onConfirm({ reason, days }) {
        await api('PUT', `/admin/users/${user._id}/block`, {
          reason,
          days: days === 'forever' ? null : Number(days),
        });
        await onChange();
        showToast(t.blockDone);
      },
      children: <BlockFields />,
    });
  }

  function askUnblock() {
    ask({
      title: fill(t.unblockTitle, { name: user.name }),
      text: t.unblockText,
      confirmText: t.unblock,
      async onConfirm() {
        await api('DELETE', `/admin/users/${user._id}/block`);
        await onChange();
        showToast(t.unblockDone);
      },
    });
  }

  return (
    <div className={styles.head}>
      <div className={userStyles.person}>
        <span className={userStyles.avatar}>
          <UserAvatar hero={user.hero} equipped={user.equipped} />
        </span>
        <div>
          <h1>{user.name}</h1>
          <p className={styles.soft}>
            {[
              user.role !== 'user' && ui.admin.roles[user.role],
              formatLocation(user) || ui.admin.users.noLocation,
              user.email,
              fill(t.since, { date: formatDate(user.createdAt) }),
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </div>
      {canBlock &&
        (user.block ? (
          <Button variant="plain" onClick={askUnblock}>
            {t.unblock}
          </Button>
        ) : (
          <Button variant="danger" onClick={askBlock}>
            {t.block}
          </Button>
        ))}
      {dialog}
    </div>
  );
}

function BlockNotice({ block }) {
  const { ui, fill, formatDateTime } = useLocale();
  const t = ui.admin.user;
  return (
    <div className={userStyles.block}>
      <strong>
        {block.until
          ? fill(t.blockedUntil, { date: formatDateTime(block.until) })
          : t.blockedForever}
      </strong>
      <p>{fill(t.blockReason, { reason: block.reason })}</p>
      <p>{fill(t.blockedBy, { name: block.by, date: formatDateTime(block.at) })}</p>
    </div>
  );
}

function Study({ user: { stats, courses } }) {
  const { ui, fill, plural, getName } = useLocale();
  const t = ui.admin.user;
  const { finishedAttempts, passedAttempts, averageResult } = stats;

  return (
    <section className={styles.panel}>
      <h2>{t.study}</h2>
      <div className={userStyles.rings}>
        <Ring percent={averageResult} text={ui.admin.overview.correct} color="#2f9e63" />
        <Ring
          percent={
            finishedAttempts > 0 ? Math.round((passedAttempts / finishedAttempts) * 100) : null
          }
          text={ui.admin.overview.passed}
        />
      </div>
      <p>
        {plural(stats.completedLessons, t.lessons)}, {plural(finishedAttempts, t.attempts)}
      </p>
      {courses.length === 0 && <p className={styles.soft}>{t.noCourses}</p>}
      <ul className={userStyles.courses}>
        {courses.map(({ _id, title, percent, completed, total }) => (
          <li key={_id}>
            <strong>{getName(title)}</strong>
            <span className={styles.soft}>{fill(t.progress, { completed, total })}</span>
            <ProgressBar percent={percent} label={getName(title)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
