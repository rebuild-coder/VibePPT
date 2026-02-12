import mongoose, { Schema, Document } from 'mongoose';

// Project Interface
export interface IProject extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  type: 'idea' | 'outline' | 'description';
  status: string;
  theme?: string;
  purpose?: string;
  audience?: string;
  duration?: number;
  pageRange?: string;
  outline: {
    page: number;
    title: string;
    coreInfo: string;
    points: string[];
    confirmed: boolean;
  }[];
  pages: {
    page: number;
    title: string;
    description: string;
    layout: string;
    style: string;
    imageSuggestion: string;
    script?: {
      opening: string;
      content: string;
      pauses: string[];
      closing: string;
    };
    materials: string[];
    status: string;
  }[];
  exportConfig?: {
    theme: string;
    includeScript: boolean;
    includeNotes: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Project Schema
const ProjectSchema = new Schema<IProject>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['idea', 'outline', 'description'],
    default: 'idea',
  },
  status: {
    type: String,
    enum: [
      'draft',
      'generating',
      'coach_mode',
      'structure_mode',
      'script_mode',
      'editing',
      'exporting',
      'completed',
      'failed',
    ],
    default: 'draft',
  },
  theme: String,
  purpose: String,
  audience: String,
  duration: Number,
  pageRange: String,
  outline: [
    {
      page: Number,
      title: String,
      coreInfo: String,
      points: [String],
      confirmed: { type: Boolean, default: false },
    },
  ],
  pages: [
    {
      page: Number,
      title: String,
      description: String,
      layout: String,
      style: String,
      imageSuggestion: String,
      script: {
        opening: String,
        content: String,
        pauses: [String],
        closing: String,
      },
      materials: [String],
      status: { type: String, default: 'pending' },
    },
  ],
  exportConfig: {
    theme: String,
    includeScript: Boolean,
    includeNotes: Boolean,
  },
}, {
  timestamps: true,
});

// Indexes
ProjectSchema.index({ userId: 1, createdAt: -1 });
ProjectSchema.index({ status: 1 });

// Export
export const Project = mongoose.model<IProject>('Project', ProjectSchema);
