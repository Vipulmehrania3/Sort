export type SubjectName = 'Physics' | 'Chemistry' | 'Botany' | 'Zoology' | 'Unsorted';

export interface Note {
  id: string;
  title: string;
  fileData: string; // Base64 string
  fileType: 'image' | 'pdf';
  subject: SubjectName;
  chapter: string;
  summary?: string;
  extractedText?: string;
  status: 'processing' | 'done' | 'error';
  timestamp: number;
}

export interface SyllabusStructure {
  [key: string]: string[]; // Subject -> Array of Chapters
}

export interface AIAnalysisResult {
  subject: SubjectName;
  chapter: string;
  summary: string;
  extractedText: string;
  confidence: number;
}