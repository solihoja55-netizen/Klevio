'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { api } from '@/lib/api';
import { ActivityChart } from './ActivityChart';
import styles from './Admin.module.css';
import { HeroIcon } from './HeroIcon';
import { HoursMap } from './HoursMap';
import overviewStyles from './OverviewView.module.css';
import { Ring } from './Ring';

const PERIODS = [7, 30, 90];

// Часовой пояс браузера: +05:00
function getTimeZone() {
  const minutes = -new Date().getTimezoneOffset();
  const hours = String(Math.floor(Math.abs(minutes) / 60)).padStart(2, '0');
  const rest = String(Math.abs(minutes) % 60).padStart(2, '0');
  return `${minutes < 0 ? '-' : '+'}${hours}:${rest}`;
}

function getPath(days) {
  return `/admin/stats?${new URLSearchParams({ days, tz: getTimeZone() })}`;
}

export function OverviewView() {
  const { ui, fill } = useLocale();
  const t = ui.admin.overview;
  const { user } = useAdmin();
  const state = useApi(getPath(PERIODS[0]));
  useEveryMinute(state.refresh); // чтобы число «Сейчас онлайн» не устаревало

  return (
    <>
      <div className={styles.head}>
        <h1>{fill(t.hello, { name: user.name })}</h1>
      </div>
      <PageState state={state}>
        {(data) => (
          <>
            <Cards data={data} />
            <div className={overviewStyles.wide}>
              <Activity first={data.activity} />
              <Categories categories={data.categories} />
            </div>
            <div className={overviewStyles.three}>
              <Waiting count={data.waitingSubmissions} />
              <Recent actions={data.recent} />
              <Quality tests={data.tests} />
            </div>
            <section className={styles.panel}>
              <h2>{t.hours}</h2>
              {data.hours.length > 0 ? (
                <HoursMap hours={data.hours} />
              ) : (
                <p className={styles.soft}>{t.noActivity}</p>
              )}
            </section>
            <p className={styles.soft}>{t.note}</p>
          </>
        )}
      </PageState>
    </>
  );
}

function Cards({ data: { students, activity, courses, lessons, diamonds } }) {
  const { ui, fill, formatNumber } = useLocale();
  const t = ui.admin.overview;
  const today = activity.at(-1).students;
  const yesterday = activity.at(-2).students;
  const cards = [
    ['students', students.total, { count: students.week }, '#2556c9', 'book'],
    ['online', students.online, {}, '#a3305f', 'atom'],
    ['active', today, { count: yesterday }, '#137a55', 'bulb'],
    ['courses', courses.total, { count: courses.published }, '#6a35c9', 'globe'],
    ['lessons', lessons.total, { count: lessons.withTest }, '#a84a14', 'robot'],
    ['diamonds', diamonds.total, { count: diamonds.week }, '#0d6d8c', 'pig'],
  ];

  return (
    <ul className={overviewStyles.cards}>
      {cards.map(([name, value, values, background, hero]) => (
        <li key={name} style={{ background }}>
          {t.cards[name].title}
          <b>{formatNumber(value)}</b>
          <small>{fill(t.cards[name].note, values)}</small>
          <Character hero={hero} decorative />
        </li>
      ))}
    </ul>
  );
}

// Первые 7 дней уже пришли вместе со страницей, другие периоды загружаем по нажатию
function Activity({ first }) {
  const { ui, plural, getErrorText } = useLocale();
  const t = ui.admin.overview;
  const [days, setDays] = useState(PERIODS[0]);
  const [activity, setActivity] = useState(first);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (days === PERIODS[0]) {
      setActivity(first);
      return undefined;
    }
    let isActual = true; // пока ждали ответ, могли выбрать другой период
    api('GET', getPath(days)).then(
      ({ data }) => isActual && setActivity(data.activity),
      (problem) => isActual && setError(problem),
    );
    return () => {
      isActual = false;
    };
  }, [days, first]);

  return (
    <section className={styles.panel}>
      <div className={overviewStyles.panelHead}>
        <h2>{t.activity}</h2>
        <div className={overviewStyles.periods} role="group" aria-label={t.period}>
          {PERIODS.map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={count === days}
              onClick={() => {
                setError(null);
                setDays(count);
              }}
            >
              {plural(count, t.days)}
            </button>
          ))}
        </div>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {getErrorText(error)}
        </p>
      )}
      <div className={activity.length === days ? undefined : overviewStyles.old}>
        <ActivityChart activity={activity} />
      </div>
    </section>
  );
}

function Categories({ categories }) {
  const { ui, plural, getName, formatPercent } = useLocale();
  const t = ui.admin.overview;
  const total = categories.reduce((sum, { count }) => sum + count, 0);

  return (
    <section className={styles.panel}>
      <h2>{t.categories}</h2>
      {total === 0 && <p className={styles.soft}>{t.noCategories}</p>}
      <ul className={overviewStyles.shares}>
        {categories.map(({ _id, name, slug, count }) => {
          const hero = getCategoryHero(slug);
          return (
            <li key={_id}>
              <span className={overviewStyles.hero} style={HERO_THEMES[hero]}>
                <Character hero={hero} decorative />
              </span>
              <span>{getName(name)}</span>
              <span className={overviewStyles.track}>
                <i style={{ width: `${(count / total) * 100}%` }} />
              </span>
              <b>{formatPercent(Math.round((count / total) * 100))}</b>
            </li>
          );
        })}
      </ul>
      {total > 0 && <p className={styles.soft}>{plural(total, t.starts)}</p>}
    </section>
  );
}

function Waiting({ count }) {
  const { ui, formatNumber } = useLocale();
  const t = ui.admin.overview;
  return (
    <section className={styles.panel}>
      <h2>{count > 0 ? t.attention : t.calm}</h2>
      {count > 0 ? (
        <Link href="/admin/submissions" className={overviewStyles.line}>
          <HeroIcon hero="queen" />
          <span className={styles.itemText}>
            <strong>{t.waiting}</strong>
          </span>
          <span className={`${styles.tag} ${styles.warm}`}>{formatNumber(count)}</span>
        </Link>
      ) : (
        <div className={overviewStyles.winner}>
          <Character hero="queen" state="win" decorative />
        </div>
      )}
    </section>
  );
}

function Recent({ actions }) {
  const { ui, fill, getName, formatDateTime } = useLocale();
  const t = ui.admin.overview;
  return (
    <section className={styles.panel}>
      <h2>{t.recent}</h2>
      {actions.length === 0 && <p className={styles.soft}>{t.noActions}</p>}
      <ul className={styles.list}>
        {actions.map(({ _id, type, user, title, at }) => (
          <li key={_id} className={overviewStyles.line}>
            <HeroIcon hero={user.hero} />
            <span className={styles.itemText}>
              <strong>{user.name}</strong>
              {fill(t.actions[type], { title: getName(title) })}
              <span>{formatDateTime(at)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Quality({ tests: { finishedAttempts, passedAttempts, averageResult } }) {
  const { ui, plural } = useLocale();
  const t = ui.admin.overview;
  const passed =
    finishedAttempts > 0 ? Math.round((passedAttempts / finishedAttempts) * 100) : null;

  return (
    <section className={styles.panel}>
      <h2>{t.quality}</h2>
      <div className={overviewStyles.rings}>
        <Ring percent={averageResult} text={t.correct} color="#2f9e63" />
        <Ring percent={passed} text={t.passed} />
      </div>
      <p className={styles.soft}>
        {finishedAttempts > 0 ? plural(finishedAttempts, t.attempts) : t.noAttempts}
      </p>
    </section>
  );
}
