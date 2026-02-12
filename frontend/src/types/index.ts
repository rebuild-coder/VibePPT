// Project Types
export interface Project {
  id: string;
  name: string;
  type: 'idea' | 'outline' | 'description';
  status: ProjectStatus;
  theme?: string;
  purpose?: string;
  audience?: string;
  duration?: number;
  pageRange?: string;
  outline: OutlineItem[];
  pages: Page[];
  exportConfig?: ExportConfig;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = 
  | 'draft'
  | 'generating'
  | 'coach_mode'
  | 'structure_mode'
  | 'script_mode'
  | 'editing'
  | 'exporting'
  | 'completed'
  | 'failed';

// Outline Types
export interface OutlineItem {
  page: number;
  title: string;
  coreInfo: string;
  points: string[];
  confirmed: boolean;
}

// Page Types
export interface Page {
  id: string;
  page: number;
  title: string;
  description: string;
  layout: string;
  style: string;
  imageSuggestion: string;
  script?: Script;
  materials: string[];
  status: PageStatus;
}

export type PageStatus = 'pending' | 'generating' | 'completed';

export interface Script {
  opening: string;
  content: string;
  pauses: string[];
  closing: string;
}

// Export Types
export interface ExportConfig {
  theme: string;
  includeScript: boolean;
  includeNotes: boolean;
  imageQuality?: 'high' | 'medium' | 'low';
  aspectRatio?: '16:9' | '4:3';
}

// Material Types
export interface Material {
  id: string;
  type: MaterialType;
  url: string;
  width?: number;
  height?: number;
  size?: number;
  createdAt: string;
}

export type MaterialType = 'image' | 'icon' | 'chart' | 'background';

// AI Types
export interface AIQuestion {
  id: number;
  question: string;
  placeholder?: string;
}

export interface AIResponse {
  success: boolean;
  data: {
    text?: string;
    outline?: OutlineItem[];
    questions?: AIQuestion[];
    images?: Material[];
    result?: string;
    usage?: {
      promptTokens: number;
      completionTokens: number;
    };
  };
  error?: {
    code: string;
    message: string;
  };
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
  error?: {
    code: string;
    message: string;
    details?: {
      reason: string;
      retryable: boolean;
    };
  };
}

// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

// File Types
export interface UploadedFile {
  id: string;
  filename: string;
  type: string;
  size: number;
  url: string;
}

// Form Types
export interface CreateProjectForm {
  name: string;
  type: 'idea' | 'outline' | 'description';
  content?: string;
}

export interface GenerateOutlineForm {
  theme: string;
  purpose: string;
  audience: string;
  duration: number;
  pageRange: string;
}

export interface ExportForm {
  theme?: string;
  format?: 'pptx' | 'pdf';
  options?: {
    includeScript?: boolean;
    includeNotes?: boolean;
    imageQuality?: 'high' | 'medium' | 'low';
    aspectRatio?: '16:9' | '4:3';
  };
}
