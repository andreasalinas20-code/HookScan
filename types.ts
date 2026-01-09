
export interface AnalysisResult {
  textDensityScore: number; // 1-10
  textDensityFeedback: string;
  hookScore: number; // 1-10
  hookPresence: boolean;
  hookDescription: string;
  improvements: string[];
  overallRecommendation: string;
  engagementTips: string[];
}

export interface VideoFile {
  file: File;
  previewUrl: string;
}
