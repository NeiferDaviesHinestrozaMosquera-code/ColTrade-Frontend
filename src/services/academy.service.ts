import apiClient from '@/lib/axios';

export interface QuizQuestion {
  id: string;
  lessonId: string;
  question: string;
  options: string[];
  correctIdx: number;
  explanation?: string;
  order: number;
}

export interface AcademyLesson {
  id: string;
  moduleId: string;
  title: string;
  content: string;
  videoUrl?: string;
  order: number;
  durationMin?: number;
  isActive: boolean;
  completed?: boolean;
  score?: number;
  quizQuestions?: QuizQuestion[];
  module?: { id: string; title: string };
  progress?: { completed: boolean; score: number | null };
}

export interface AcademyModule {
  id: string;
  title: string;
  description?: string;
  order: number;
  imageUrl?: string;
  isActive: boolean;
  progressPercentage: number;
  lessons: AcademyLesson[];
}

export interface GlobalProgress {
  percentage: number;
  completed: number;
  total: number;
}

export const getAcademyModules = async (): Promise<AcademyModule[]> => {
  const response = await apiClient.get<AcademyModule[]>('/academy/modules');
  return response.data;
};

export const getAcademyLesson = async (id: string): Promise<AcademyLesson> => {
  const response = await apiClient.get<AcademyLesson>(`/academy/lessons/${id}`);
  return response.data;
};

export const submitQuiz = async (
  lessonId: string,
  answers: { questionId: string; selectedOption: string }[]
) => {
  const response = await apiClient.post(`/academy/lessons/${lessonId}/submit`, {
    answers,
  });
  return response.data;
};

export const getGlobalProgress = async (): Promise<GlobalProgress> => {
  const response = await apiClient.get<GlobalProgress>('/academy/progress');
  return response.data;
};
