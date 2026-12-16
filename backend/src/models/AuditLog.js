import mongoose from 'mongoose';

const { Schema } = mongoose;

// Журнал действий админов. Записи только добавляются
const auditLogSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true }, // например, course.update
    // Название храним копией: объект могут удалить, а запись должна остаться понятной
    target: {
      type: { type: String, required: true },
      id: { type: Schema.Types.ObjectId, required: true },
      name: { type: String, default: '' },
    },
    // Только названия полей, без значений: так в журнал не попадёт ничего секретного
    fields: [String],
    details: { type: String, default: '' }, // например, user → admin
  },
  {
    id: false,
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: { versionKey: false },
  },
);

auditLogSchema.index({ createdAt: -1, _id: -1 });

function forbidChange() {
  throw new Error('Записи Audit Log нельзя изменять или удалять');
}

// Защита от ошибки в нашем коде: изменить или удалить запись через модель не получится
auditLogSchema.pre(
  ['updateOne', 'updateMany', 'replaceOne', 'findOneAndUpdate', 'findOneAndReplace'],
  forbidChange,
);
auditLogSchema.pre(['deleteOne', 'deleteMany', 'findOneAndDelete'], forbidChange);
auditLogSchema.pre('save', function onlyNew() {
  if (!this.isNew) {
    forbidChange();
  }
});

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
