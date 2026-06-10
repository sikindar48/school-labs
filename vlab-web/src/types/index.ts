export type Subject = 'physics' | 'chemistry' | 'mathematics';

export interface Experiment {
  id: string;
  title: string;
  subject: Subject;
  gradeLevel: string;
  description: string;
  imageUrl?: string;
  curriculumRef?: string[];
}

export interface SimulationResult {
  experimentId: string;
  score: number;
  answers: Record<string, string | number>;
  timeTaken: number;
  submittedAt: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string>;
  };
}
