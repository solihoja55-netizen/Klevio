import mongoose from 'mongoose';
import {
  LEAGUE_DOWN_PERCENT,
  LEAGUE_GROUP_SIZE,
  LEAGUE_IGNORED_REASONS,
  LEAGUE_REWARD_MIN_SIZE,
  LEAGUE_REWARDS,
  LEAGUE_UP_PERCENT,
  LEAGUES,
} from '../config/leagues.js';
import { ChessAttempt } from '../models/ChessAttempt.js';
import { ChessGame } from '../models/ChessGame.js';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { LeagueGroup } from '../models/LeagueGroup.js';
import { LeagueMember } from '../models/LeagueMember.js';
import { PracticeAnswer } from '../models/PracticeAnswer.js';
import { StudyEvent } from '../models/StudyEvent.js';
import { User } from '../models/User.js';
import { WordCard } from '../models/WordCard.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { findLeague, getWeek, moveLeague, rankMembers, weekOf } from '../utils/league.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { addDays } from '../utils/timeZone.js';
import { changeDiamonds } from './diamondService.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';

const MAX_TRIES = 5;

function inList(list) {
  return mongoose.trusted({ $in: list });
}

// ——— Очки и места ———

// Сколько алмазов каждый заработал за неделю и когда получил последние.
// Берём из истории по датам, поэтому неважно, когда считать: сразу после недели или через месяц
async function countPoints(userIds, { startsAt, endsAt }) {
  const sums = await DiamondTransaction.aggregate([
    {
      $match: {
        userId: { $in: userIds },
        createdAt: { $gte: startsAt, $lt: endsAt },
        amount: { $gt: 0 },
        reason: { $nin: LEAGUE_IGNORED_REASONS },
      },
    },
    { $group: { _id: '$userId', points: { $sum: '$amount' }, reachedAt: { $max: '$createdAt' } } },
  ]);
  return new Map(sums.map((sum) => [String(sum._id), sum]));
}

// Таблица группы. Тех, кто вышел из лиг или стал админом, в ней нет.
// fields — что ещё взять у ученика
async function buildTable(group, fields = '') {
  const members = await LeagueMember.find({ groupId: group._id });
  const userIds = members.map(({ userId }) => userId);
  const query = User.find({
    _id: inList(userIds),
    role: 'user',
    isLeagueHidden: mongoose.trusted({ $ne: true }),
  }).select(`_id ${fields}`);
  const users = await (fields ? query.populate(EQUIPPED_ITEMS) : query);
  const sums = await countPoints(userIds, weekOf(group.week));

  const byId = new Map(users.map((user) => [user.id, user]));
  const visible = members.filter(({ userId }) => byId.has(String(userId)));
  const rows = visible.map(({ _id, userId, joinedAt }) => {
    const sum = sums.get(String(userId));
    return {
      memberId: _id,
      userId,
      user: byId.get(String(userId)),
      points: sum?.points ?? 0,
      reachedAt: sum?.reachedAt ?? joinedAt,
    };
  });
  return {
    rows: rankMembers(rows, group.league),
    hiddenIds: members.filter((member) => !visible.includes(member)).map(({ _id }) => _id),
  };
}

// ——— Итоги недели ———

// Группы прошлых недель, которые ещё не посчитаны. Старые первыми
export async function findOldGroups() {
  return LeagueGroup.find({
    closedAt: null,
    week: mongoose.trusted({ $lt: getWeek().key }),
  }).sort({ week: 1, league: 1, number: 1 });
}

// Что будет, если закрыть группу. Ничего не записывает
export async function planGroup(group) {
  return buildTable(group);
}

// Закрывает группу: места, новые лиги и награды сохраняются вместе или не сохраняются совсем.
// Отметка closedAt в той же транзакции, поэтому повтор и второй такой же запрос ничего не изменят.
// Возвращает null, если группа уже закрыта
export async function closeGroup(groupId) {
  return runInTransaction(async (session) => {
    const group = await LeagueGroup.findOneAndUpdate(
      { _id: groupId, closedAt: null, week: mongoose.trusted({ $lt: getWeek().key }) },
      { closedAt: new Date() },
      { session },
    );
    if (!group) {
      return null;
    }

    const { rows, hiddenIds } = await buildTable(group);
    await LeagueMember.updateMany({ _id: inList(hiddenIds) }, { result: 'hidden' }, { session });
    if (rows.length === 0) {
      return rows;
    }
    const results = rows.map((row) => ({ ...row, newLeague: moveLeague(group.league, row.result) }));
    await LeagueMember.bulkWrite(
      results.map(({ memberId, place, points, result, reward, newLeague }) => ({
        updateOne: {
          filter: { _id: memberId },
          update: { $set: { place, points, result, reward, newLeague } },
        },
      })),
      { session },
    );
    await User.bulkWrite(
      results.map(({ userId, newLeague }) => ({
        updateOne: { filter: { _id: userId }, update: { $set: { league: newLeague } } },
      })),
      { session },
    );
    for (const { userId, reward } of results.filter((row) => row.reward > 0)) {
      await changeDiamonds(
        { userId, amount: reward, reason: 'league', key: `league:${group.week}:${userId}` },
        session,
      );
    }
    return results;
  });
}

// Прошлые группы самого ученика: без них неизвестно, в какой он теперь лиге
async function closeOwnGroups(userId) {
  const members = await LeagueMember.find({
    userId,
    result: null,
    week: mongoose.trusted({ $lt: getWeek().key }),
  }).sort({ week: 1 });
  for (const { groupId } of members) {
    await closeGroup(groupId);
  }
}

// Планировщика на бесплатном хостинге нет, поэтому итоги подводит первый, кто пришёл на новой неделе.
// Ждать чужие группы ему не нужно, считаем их в фоне
function closeOtherGroups() {
  findOldGroups()
    .then(async (groups) => {
      for (const { _id } of groups) {
        await closeGroup(_id);
      }
    })
    .catch((error) => console.error('Не удалось подвести итоги лиг:', error.message));
}

// ——— Группа на эту неделю ———

// Занимался ли ученик на этой неделе: урок, тест, задача, повторение слов
// или шахматы: решённая задача, победа над компьютером
async function hasStudied(userId, { startsAt }) {
  const since = mongoose.trusted({ $gte: startsAt });
  const found = await Promise.all([
    StudyEvent.exists({ userId, at: since }),
    PracticeAnswer.exists({ userId, at: since }),
    WordCard.exists({ userId, reviewedAt: since }),
    ChessAttempt.exists({ userId, isSolved: true, at: since }),
    ChessGame.exists({ userId, outcome: 'win', opponentId: null, at: since }),
  ]);
  return found.some(Boolean);
}

// Занимает место в первой свободной группе или открывает новую.
// Место и запись ученика сохраняются вместе, поэтому больше LEAGUE_GROUP_SIZE человек не станет
async function takePlace(userId, week, league) {
  return runInTransaction(async (session) => {
    let group = await LeagueGroup.findOneAndUpdate(
      { week, league, count: mongoose.trusted({ $lt: LEAGUE_GROUP_SIZE }) },
      { $inc: { count: 1 } },
      { session, sort: { number: 1 } },
    );
    if (!group) {
      const last = await LeagueGroup.findOne({ week, league }).sort({ number: -1 }).session(session);
      const number = (last?.number ?? 0) + 1;
      [group] = await LeagueGroup.create([{ week, league, number, count: 1 }], { session });
    }
    const [member] = await LeagueMember.create(
      [{ userId, week, groupId: group._id, joinedAt: new Date() }],
      { session },
    );
    return member;
  });
}

// Ставит ученика в группу, если он занимался на этой неделе. Возвращает его место в группе или null.
// Вызывается после каждого занятия, поэтому сначала самая частая проверка: он уже в группе
export async function joinLeague(userId) {
  const week = getWeek();
  const joined = await LeagueMember.findOne({ userId, week: week.key });
  if (joined) {
    return joined;
  }
  const user = await User.findById(userId).select('role isLeagueHidden');
  if (user.role !== 'user' || user.isLeagueHidden || !(await hasStudied(userId, week))) {
    return null;
  }

  await closeOwnGroups(userId);
  for (let i = 1; ; i += 1) {
    const { league } = await User.findById(userId).select('league');
    try {
      return await takePlace(userId, week.key, findLeague(league).key);
    } catch (error) {
      // В другой вкладке его уже поставили в группу
      if (isDuplicateKey(error, 'userId')) {
        return LeagueMember.findOne({ userId, week: week.key });
      }
      // Такую же группу только что создал другой ученик: пробуем занять место в ней
      if (!isDuplicateKey(error, 'number') || i === MAX_TRIES) {
        throw error;
      }
    }
  }
}

// ——— Что видит ученик ———

// Только имя, герой с вещами и очки. Ни id, ни почты, ни страны
function toRow({ user, userId, place, points, result }, myId) {
  return {
    place,
    name: user.name,
    avatar: user.avatar,
    hero: user.hero,
    equipped: user.equipped,
    points,
    result, // что будет, если неделя закончится сейчас: up, stay или down
    isMe: userId.equals(myId),
  };
}

async function getLastWeek(userId, week) {
  const last = await LeagueMember.findOne({
    userId,
    week: addDays(week.key, -7),
    result: inList(['up', 'stay', 'down']),
  });
  return last && { place: last.place, result: last.result, reward: last.reward, league: last.newLeague };
}

// status: staff — админ, hidden — вышел из лиг, waiting — на этой неделе не занимался, active — в группе
export async function getLeague({ _id: userId, role, isLeagueHidden }) {
  if (role !== 'user') {
    return { status: 'staff' };
  }
  await closeOwnGroups(userId);
  closeOtherGroups();

  const week = getWeek();
  const member = isLeagueHidden ? null : await joinLeague(userId);
  const [{ league }, lastWeek, group] = await Promise.all([
    User.findById(userId).select('league'),
    isLeagueHidden ? null : getLastWeek(userId, week),
    member && LeagueGroup.findById(member.groupId),
  ]);
  const table = group && (await buildTable(group, 'name avatar hero equipped'));

  let status = 'waiting';
  if (isLeagueHidden) {
    status = 'hidden';
  } else if (table) {
    status = 'active';
  }
  return {
    status,
    league: findLeague(league).key,
    leagues: LEAGUES,
    rules: {
      upPercent: LEAGUE_UP_PERCENT,
      downPercent: LEAGUE_DOWN_PERCENT,
      rewards: LEAGUE_REWARDS,
      minSize: LEAGUE_REWARD_MIN_SIZE,
    },
    endsAt: week.endsAt,
    lastWeek,
    rows: table?.rows.map((row) => toRow(row, userId)) ?? [],
  };
}
