'use client';

import { useEffect, useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { UserAvatar } from '@/components/character/UserAvatar';
import { Earned } from '@/components/top/Earned';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { getLeagueName } from './getLeagueName';
import { LeagueIcon } from './LeagueIcon';
import styles from './LeagueView.module.css';

const MINUTE_MS = 60 * 1000;
const ZONES = ['up', 'stay', 'down'];

export function LeagueView() {
  const { ui } = useLocale();
  const { league } = useCabinet();
  const { refresh } = league;

  // Кабинет уже загрузил лигу, но очки соседей могли измениться
  useEffect(() => {
    if (league.data) {
      refresh();
    }
  }, [refresh]);

  return (
    <>
      <h1>{ui.cabinet.nav.league}</h1>
      <PageState state={league}>{(data) => <League data={data} onNewWeek={refresh} />}</PageState>
    </>
  );
}

function League({ data, onNewWeek }) {
  const { ui } = useLocale();
  const t = ui.league;
  if (data.status === 'staff') {
    return <EmptyState title={t.staff} />;
  }
  if (data.status === 'hidden') {
    return (
      <EmptyState title={t.hidden}>
        <Button href="/learn/profile">{ui.cabinet.top.toProfile}</Button>
      </EmptyState>
    );
  }
  return (
    <div className={styles.page}>
      <Ladder leagues={data.leagues} current={data.league} />
      <p className={styles.lead}>{t.lead}</p>
      {data.lastWeek && <LastWeek result={data.lastWeek} leagues={data.leagues} />}
      <TimeLeft until={data.endsAt} onEnd={onNewWeek} />
      {data.status === 'active' ? (
        <Table rows={data.rows} />
      ) : (
        <EmptyState title={t.waitingTitle} text={t.waitingText}>
          <Button href="/learn">{ui.cabinet.nav.learn}</Button>
        </EmptyState>
      )}
      <Rules rules={data.rules} />
    </div>
  );
}

// Все лиги по порядку, своя крупнее. Те, что выше, пока бледные
function Ladder({ leagues, current }) {
  const { ui, fill } = useLocale();
  const index = leagues.findIndex(({ key }) => key === current);
  return (
    <>
      <ol className={styles.ladder}>
        {leagues.map((league, i) => (
          <li
            key={league.key}
            className={i > index ? styles.ahead : undefined}
            aria-current={i === index ? 'step' : undefined}
          >
            <LeagueIcon color={league.color} />
            <span className="visually-hidden">{getLeagueName(league, ui)}</span>
          </li>
        ))}
      </ol>
      <h2 className={styles.current}>
        {fill(ui.league.current, { name: getLeagueName(leagues[index], ui) })}
      </h2>
    </>
  );
}

const RESULT_TEXTS = { up: 'lastUp', stay: 'lastStay', down: 'lastDown' };

function LastWeek({ result, leagues }) {
  const { ui, fill, plural } = useLocale();
  const t = ui.league;
  const league = leagues.find(({ key }) => key === result.league);
  return (
    <div className={`${styles.last} ${styles[result.result]}`}>
      <b>{fill(t.last, { place: result.place })}</b>
      {league && <p>{fill(t[RESULT_TEXTS[result.result]], { name: getLeagueName(league, ui) })}</p>}
      {result.reward > 0 && (
        <p>{fill(ui.practice.reward, { diamonds: plural(result.reward, ui.diamondCount) })}</p>
      )}
    </div>
  );
}

// «До конца недели: 2 дн. 5 ч», в последний день — часы и минуты
function TimeLeft({ until, onEnd }) {
  const { ui, fill } = useLocale();
  const t = ui.league;
  const [now, setNow] = useState(Date.now);
  useEveryMinute(() => {
    setNow(Date.now());
    if (Date.now() >= Date.parse(until)) {
      onEnd();
    }
  });

  const minutes = Math.max(0, Math.ceil((Date.parse(until) - now) / MINUTE_MS));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  return (
    <p className={styles.left}>
      {days > 0
        ? fill(t.leftDays, { days, hours: hours % 24 })
        : fill(t.leftHours, { hours, minutes: minutes % 60 })}
    </p>
  );
}

function Table({ rows }) {
  const { ui, fill } = useLocale();
  const t = ui.league;
  const me = rows.find(({ isMe }) => isMe);
  return (
    <>
      {me && <p className={styles.mine}>{fill(ui.cabinet.top.mine, { place: me.place })}</p>}
      {/* Зоны подписаны словами: одного цвета мало, его различают не все */}
      {ZONES.map((zone) => {
        const own = rows.filter(({ result }) => result === zone);
        return (
          own.length > 0 && (
            <section key={zone} className={`${styles.zone} ${styles[zone]}`}>
              <h3>{t[zone]}</h3>
              <ol className={styles.list}>
                {own.map((row) => (
                  <Row key={row.place} row={row} />
                ))}
              </ol>
            </section>
          )
        );
      })}
    </>
  );
}

function Row({ row }) {
  const { ui, fill, formatNumber } = useLocale();
  return (
    <li className={`${styles.row} ${row.isMe ? styles.me : ''}`} value={row.place}>
      <b className={styles.place}>{formatNumber(row.place)}</b>
      <span className={styles.avatar}>
        <UserAvatar hero={row.hero} equipped={row.equipped} />
      </span>
      <span className={styles.name}>
        {/* bdi: арабское имя не сдвигает остальную строку */}
        <bdi>{row.isMe ? fill(ui.cabinet.top.you, { name: row.name }) : row.name}</bdi>
      </span>
      <b className={styles.points}>
        <Earned count={row.points} />
      </b>
    </li>
  );
}

function Rules({ rules }) {
  const { ui, fill, plural, formatPercent } = useLocale();
  const t = ui.league;
  const up = formatPercent(rules.upPercent);
  const down = formatPercent(rules.downPercent);
  return (
    <div className={styles.rules}>
      <p>{fill(t.rules, { up, down })}</p>
      <ul>
        {rules.rewards.map((reward, i) => (
          <li key={i}>
            {fill(t.prize, { place: i + 1, diamonds: plural(reward, ui.diamondCount) })}
          </li>
        ))}
      </ul>
      <p>{fill(t.prizeMin, { count: rules.minSize })}</p>
      <p>{t.week}</p>
    </div>
  );
}
