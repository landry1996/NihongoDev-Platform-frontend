// Auth
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { firstName: string; lastName: string; email: string; password: string; japaneseLevel: string; objective?: string; }
export interface AuthResponse { accessToken: string; refreshToken: string; user: UserDto; }
export interface UserDto { id: string; firstName: string; lastName: string; email: string; role: string; japaneseLevel: string; objective?: string; avatarUrl?: string; }

// Lessons
export interface LessonDto { id: string; title: string; description: string; content: string; type: string; level: string; published: boolean; orderIndex: number; }

// Vocabulary
export interface VocabularyDto { id: string; word: string; reading: string; meaningFr: string; meaningEn: string; category: string; level: string; exampleSentence?: string; }
export interface VocabularyMasteryDto { vocabularyId: string; masteryLevel: string; correctCount: number; nextReviewAt: string; }

// Quiz
export interface QuizDto { id: string; title: string; description: string; lessonId?: string; published: boolean; questionCount: number; }
export interface QuizAttemptDto { id: string; quizId: string; status: string; currentQuestionIndex: number; score: number; streak: number; mode: string; startedAt: string; }
export interface AnswerResultDto { correct: boolean; score: number; streak: number; correctAnswer?: string; explanation?: string; }
export interface QuizResultDto { attemptId: string; quizTitle: string; totalQuestions: number; correctAnswers: number; percentage: number; passed: boolean; maxStreak: number; totalScore: number; }

// Interview
export interface InterviewSessionDto { id: string; interviewType: string; difficulty: string; status: string; currentPhase: string; questionsCount: number; answeredCount: number; overallScore?: number; }
export interface InterviewQuestionDto { id: string; questionText: string; phase: string; questionNumber: number; totalQuestions: number; }
export interface InterviewAnswerResultDto { questionId: string; technicalScore: number; languageScore: number; culturalScore: number; structureScore: number; overallScore: number; feedback: InterviewFeedbackDto; }
export interface InterviewFeedbackDto { strengths: string[]; improvements: string[]; grammarNotes: string[]; vocabularySuggestions: string[]; }

// Correction
export interface CorrectionSessionDto { id: string; originalText: string; correctedText: string; context: string; score: CorrectionScoreDto; annotations: AnnotationDto[]; }
export interface CorrectionScoreDto { grammar: number; vocabulary: number; politeness: number; clarity: number; naturalness: number; professional: number; overall: number; }
export interface AnnotationDto { startIndex: number; endIndex: number; original: string; suggestion: string; category: string; severity: string; explanation: string; }

// Progress
export interface UserProgressDto { userId: string; totalXp: number; level: string; globalScore: number; currentStreak: number; longestStreak: number; lessonsCompleted: number; quizzesCompleted: number; }
export interface ModuleProgressDto { moduleType: string; averageScore: number; bestScore: number; completionPercentage: number; status: string; activitiesCount: number; }
export interface UserStatisticsDto { averageScore7d: number; averageScore30d: number; averageScoreAllTime: number; velocity: number; consistency: number; trend: string; }
export interface LearningActivityDto { id: string; activityType: string; score?: number; xpEarned: number; occurredAt: string; metadata?: string; }

// Notifications
export interface NotificationDto { id: string; userId: string; type: string; channel: string; title: string; message: string; read: boolean; emailSent: boolean; createdAt: string; readAt?: string; }

// CV Generator
export interface CvProfileDto { id: string; fullName: string; currentRole?: string; targetRole: string; yearsOfExperience: number; targetCompanyType: string; techStack: string[]; certifications: string[]; notableProjects: string[]; motivationJapan?: string; japaneseLevel?: string; }
export interface GeneratedPitchDto { id: string; pitchType: string; content: string; generatedAt: string; }
export interface WorkExperienceDto { company: string; role: string; durationMonths: number; highlights: string[]; }
