import mongoose from 'mongoose';

const { Schema } = mongoose;

const categorySchema = new Schema(
  {
    name: { type: String, required: true },
    // Короткое имя латиницей для адреса: /courses?category=math
    slug: { type: String, required: true, unique: true },
    icon: { type: String, default: null },
    order: { type: Number, default: 0 }, // место в списке, меньшие идут первыми
  },
  { toJSON: { versionKey: false } },
);

export const Category = mongoose.model('Category', categorySchema);
