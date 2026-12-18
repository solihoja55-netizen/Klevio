import mongoose from 'mongoose';

const { Schema } = mongoose;

const lessonSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true },
    content: { type: String, default: '' }, // текст урока в Markdown
    // _id: false — картинкам и словам отдельные id не нужны
    images: [new Schema({ url: String, alt: String }, { _id: false })],
    words: [new Schema({ word: String, translation: String }, { _id: false })],
    chessPosition: { type: String, default: null }, // расстановка фигур в формате FEN
    order: { type: Number, required: true }, // номер урока в курсе
    // Растёт при каждом сохранении. По нему видно, что урок не изменили в другой вкладке
    version: { type: Number, default: 1 },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

// Уроки всегда ищем по курсу и сортируем по номеру
lessonSchema.index({ courseId: 1, order: 1 });

export const Lesson = mongoose.model('Lesson', lessonSchema);
