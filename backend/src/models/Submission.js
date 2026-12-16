import mongoose from 'mongoose';

const { Schema } = mongoose;

const submissionSchema = new Schema(
  {
    assignmentId: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, default: '' },
    url: { type: String, default: null },
    status: { type: String, enum: ['submitted', 'returned', 'graded'], default: 'submitted' },
    score: { type: Number, default: null },
    feedback: { type: String, default: '' },
    // Растёт при каждом изменении. По нему видно, что админ оценивает свежую работу
    version: { type: Number, default: 1 },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

// Одна работа на задание от одного ученика
submissionSchema.index({ assignmentId: 1, userId: 1 }, { unique: true });
// Для очереди на проверку
submissionSchema.index({ status: 1, updatedAt: 1 });

export const Submission = mongoose.model('Submission', submissionSchema);
