import mongoose from 'mongoose';

const { Schema } = mongoose;

// Запись появляется, когда пользователь начинает курс
const progressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    // Только отметки. Процент не храним, его считает progressService
    completedLessons: [{ type: Schema.Types.ObjectId, ref: 'Lesson' }],
    // Урок, с которого ученик решил начать (course.startPoints). null — выбора не было.
    // Уроки до него открыты, но не пройдены
    startLesson: { type: Schema.Types.ObjectId, ref: 'Lesson', default: null },
    startedAt: { type: Date, default: Date.now },
    // Когда ученик убрал курс из своего списка. null — курс в списке.
    // Запись не удаляем: начнёт курс снова — прогресс вернётся
    removedAt: { type: Date, default: null },
  },
  { collection: 'progress' }, // иначе Mongoose назовёт коллекцию progresses
);

// Один пользователь начинает курс один раз
progressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export const Progress = mongoose.model('Progress', progressSchema);
