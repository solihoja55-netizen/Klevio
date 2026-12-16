import mongoose from 'mongoose';

const { Schema } = mongoose;

const noteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true, index: true },
    text: { type: String, required: true },
  },
  { timestamps: true },
);

// Одна заметка на урок у каждого пользователя
noteSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const Note = mongoose.model('Note', noteSchema);
