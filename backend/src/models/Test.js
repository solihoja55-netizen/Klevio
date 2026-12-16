import mongoose from 'mongoose';

const { Schema } = mongoose;

const questionSchema = new Schema(
  {
    text: { type: String, required: true },
    options: { type: [String], required: true },
    correct: { type: Number, required: true }, // номер правильного варианта, считая с 0
    explanation: { type: String, default: '' },
  },
  { _id: false },
);

const testSchema = new Schema(
  {
    // unique: у урока только один тест
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true, unique: true },
    timeLimit: { type: Number, required: true }, // в секундах
    questions: { type: [questionSchema], required: true },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

export const Test = mongoose.model('Test', testSchema);
