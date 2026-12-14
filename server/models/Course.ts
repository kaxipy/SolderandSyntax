import mongoose, { Schema, Document } from 'mongoose';

export interface ICourse extends Document {
  titleEn: string;
  titleKa: string;
  descriptionEn: string;
  descriptionKa: string;
  status: 'AVAILABLE' | 'COMING_SOON';
  priceGel: number;
  durationEn: string;
  durationKa: string;
  lessonsCount: number;
  projectsCount: number;
  category: string;
  instructorName: string;
  instructorRoleEn: string;
  instructorRoleKa: string;
  curriculum: {
    titleEn: string;
    titleKa: string;
    topicsEn: string[];
    topicsKa: string[];
    durationWeeks: number;
  }[];
  createdAt: Date;
}

const CurriculumModuleSchema = new Schema(
  {
    titleEn: { type: String, required: true },
    titleKa: { type: String, required: true },
    topicsEn: [{ type: String }],
    topicsKa: [{ type: String }],
    durationWeeks: { type: Number, required: true },
  },
  { _id: false }
);

const CourseSchema = new Schema<ICourse>(
  {
    titleEn: { type: String, required: true, trim: true },
    titleKa: { type: String, required: true, trim: true },
    descriptionEn: { type: String, required: true },
    descriptionKa: { type: String, required: true },
    status: { type: String, enum: ['AVAILABLE', 'COMING_SOON'], default: 'AVAILABLE' },
    priceGel: { type: Number, required: true, min: 0 },
    durationEn: { type: String, required: true },
    durationKa: { type: String, required: true },
    lessonsCount: { type: Number, required: true, min: 0 },
    projectsCount: { type: Number, required: true, min: 0 },
    category: { type: String, required: true },
    instructorName: { type: String, required: true },
    instructorRoleEn: { type: String, required: true },
    instructorRoleKa: { type: String, required: true },
    curriculum: [CurriculumModuleSchema],
  },
  { timestamps: true }
);

export const CourseModel = mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
