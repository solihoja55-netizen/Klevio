import mongoose from 'mongoose';
import { UNCONFIRMED_DAYS } from '../config/emailRules.js';
import { Achievement } from '../models/Achievement.js';
import { ActivityDay } from '../models/ActivityDay.js';
import { ChessAttempt } from '../models/ChessAttempt.js';
import { ChessGame } from '../models/ChessGame.js';
import { ChessMatch } from '../models/ChessMatch.js';
import { ChessProfile } from '../models/ChessProfile.js';
import { ChessStepSession } from '../models/ChessStepSession.js';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { EmailCode } from '../models/EmailCode.js';
import { LeagueMember } from '../models/LeagueMember.js';
import { Note } from '../models/Note.js';
import { PasswordReset } from '../models/PasswordReset.js';
import { PracticeAnswer } from '../models/PracticeAnswer.js';
import { PracticeSession } from '../models/PracticeSession.js';
import { Progress } from '../models/Progress.js';
import { Purchase } from '../models/Purchase.js';
import { QuestSet } from '../models/QuestSet.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { ReviewSession } from '../models/ReviewSession.js';
import { StudyEvent } from '../models/StudyEvent.js';
import { Submission } from '../models/Submission.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { TrainerRecord } from '../models/TrainerRecord.js';
import { TrainerSession } from '../models/TrainerSession.js';
import { User } from '../models/User.js';
import { WordCard } from '../models/WordCard.js';
import { runInTransaction } from '../utils/runInTransaction.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// Есть хотя бы одна такая запись — аккаунт не трогаем
const WORK = [StudyEvent, TestAttempt, Submission, Purchase, Note, ChessAttempt, ChessGame, ChessStepSession];
// Остальное без ученика не нужно и удаляется вместе с ним
const EXTRA = [
  Achievement,
  ActivityDay,
  ChessProfile,
  DiamondTransaction,
  EmailCode,
  LeagueMember,
  PasswordReset,
  Progress,
  QuestSet,
  RefreshToken,
  ReviewSession,
  TrainerRecord,
  TrainerSession,
  PracticeSession,
  PracticeAnswer,
  WordCard,
];

function unconfirmed() {
  return {
    role: 'user',
    // У подтверждённых и у старых учеников здесь пусто, под условие они не подходят
    emailUnconfirmedSince: mongoose.trusted({
      $lte: new Date(Date.now() - UNCONFIRMED_DAYS * DAY_MS),
    }),
  };
}

async function hasWork(userId) {
  for (const model of WORK) {
    if (await model.exists({ userId })) {
      return true;
    }
  }
  // Решал задачи в тренажёре
  if (await PracticeSession.exists({ userId, last: mongoose.trusted({ $ne: null }) })) {
    return true;
  }
  // Позвал друга сыграть или уже играет с ним
  const sides = [{ creatorId: userId }, { 'players.w': userId }, { 'players.b': userId }];
  if (await ChessMatch.exists({ $or: sides })) {
    return true;
  }
  // Уроки, пройденные до появления журнала учёбы
  return Boolean(await Progress.exists({ userId, 'completedLessons.0': mongoose.trusted({ $exists: true }) }));
}

export async function findUnconfirmed() {
  const users = await User.find(unconfirmed())
    .select('name email emailUnconfirmedSince')
    .sort({ emailUnconfirmedSince: 1 });
  const found = [];
  for (const user of users) {
    if (!(await hasWork(user._id))) {
      found.push(user);
    }
  }
  return found;
}

// Проверяем ещё раз: пока шёл список, ученик мог подтвердить почту или пройти урок
export async function deleteAccount(userId) {
  return runInTransaction(async (session) => {
    if (await hasWork(userId)) {
      return false;
    }
    const { deletedCount } = await User.deleteOne({ _id: userId, ...unconfirmed() }, { session });
    if (deletedCount === 0) {
      return false;
    }
    for (const model of EXTRA) {
      await model.deleteMany({ userId }, { session });
    }
    return true;
  });
}
