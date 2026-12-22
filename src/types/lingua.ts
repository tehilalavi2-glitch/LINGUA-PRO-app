export type NavRoute =
  | 'home'
  | 'vocabulary'
  | 'grammar'
  | 'listening'
  | 'speaking'
  | 'reading'
  | 'writing'
  | 'exams'
  | 'progress'
  | 'settings';

export type Difficulty = 'Beginner' | 'Elementary' | 'Intermediate' | 'Advanced';

export type VocabStatus =
  | 'New'
  | 'Learning'
  | 'Needs review'
  | 'Almost mastered'
  | 'Mastered';

export type GrammarExerciseType =
  | 'multiple-choice'
  | 'fill-blank'
  | 'sentence-order'
  | 'correct-mistake'
  | 'choose-verb'
  | 'affirmative-to-negative'
  | 'statement-to-question'
  | 'wh-question';

export interface VocabularyItem {
  id: string;
  word: string;
  definition: string;
  example: string;
  topic: string;
  difficulty: Difficulty;
  dateAdded: number;
  isCustom?: boolean;
  extraPractice?: boolean;
  audioLabel?: string;
}

export interface VocabularyProgress {
  wordId: string;
  status: VocabStatus;
  correctCount: number;
  incorrectCount: number;
  consecutiveCorrect: number;
  lastPracticed: number | null;
  nextReviewAt: number;
}

export interface GrammarExample {
  label: string;
  sentence: string;
  note?: string;
}

export interface GrammarMistake {
  wrong: string;
  right: string;
  explanation: string;
}

export interface Exercise {
  id: string;
  topicId: string;
  stage: 'guided' | 'independent' | 'mini-test';
  type: GrammarExerciseType;
  prompt: string;
  hint?: string;
  options?: string[];
  words?: string[]; // for sentence-order
  acceptedAnswers: string[];
  correctAnswer: string;
  incorrectPart?: string;
  explanation: string;
  difficulty: Difficulty;
}

export interface GrammarTopic {
  id: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  summary: string;
  explanation: string[];
  positiveExamples: GrammarExample[];
  negativeExamples: GrammarExample[];
  questionExamples: GrammarExample[];
  commonMistakes: GrammarMistake[];
  exercises: Exercise[];
}

export interface ExerciseAttempt {
  id: string;
  topicId: string;
  exerciseId: string;
  type: GrammarExerciseType;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  timestamp: number;
  module: 'grammar' | 'vocabulary' | 'exam' | 'writing';
}

export interface ComprehensionQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ListeningLesson {
  id: string;
  title: string;
  format: 'Audio Lesson' | 'Short Story' | 'Dialogue' | 'Vocabulary Pronunciation';
  difficulty: Difficulty;
  durationLabel: string;
  summary: string;
  transcript: string;
  keyWords: string[];
  questions: ComprehensionQuestion[];
}

export interface ReadingPassage {
  id: string;
  title: string;
  format:
    | 'Short Story'
    | 'Dialogue'
    | 'Everyday Conversation'
    | 'Educational Passage'
    | 'Informational Text'
    | 'Longer Passage';
  difficulty: Difficulty;
  estimatedMinutes: number;
  body: string[];
  vocabulary: { word: string; meaning: string }[];
  questions: ComprehensionQuestion[];
}

export interface WritingPrompt {
  id: string;
  mode:
    | 'Build a sentence'
    | 'Complete a sentence'
    | 'Correct a sentence'
    | 'Write from a prompt'
    | 'Write a short paragraph'
    | 'Rearrange sentence parts'
    | 'Practice punctuation'
    | 'Grammar in context';
  title: string;
  instruction: string;
  starter?: string;
  parts?: string[];
  suggestedAnswer?: string;
  relatedGrammarTopicId?: string;
  difficulty: Difficulty;
}

export interface WritingDraft {
  id: string;
  promptId?: string;
  title: string;
  mode: string;
  content: string;
  updatedAt: number;
  createdAt: number;
  issueCount: number;
}

export interface AudioRecording {
  id: string;
  mode: SpeakingMode;
  promptText: string;
  createdAt: number;
  durationSec: number;
  mimeType: string;
  selfScore: number; // 1–5 manual self-assessment
  note?: string;
  saved: boolean;
}

export type SpeakingMode =
  | 'Repeat the sentence'
  | 'Read aloud'
  | 'Answer a displayed question'
  | 'Practice difficult words'
  | 'Speak for one minute'
  | 'Repeat a corrected sentence';

export interface SpeakingPrompt {
  id: string;
  mode: SpeakingMode;
  prompt: string;
  modelAnswer?: string;
  tip: string;
  difficulty: Difficulty;
}

export interface ExamConfig {
  id: string;
  type: 'Vocabulary' | 'Grammar' | 'Reading' | 'Listening' | 'Mixed' | 'Custom';
  topics: string[];
  difficulty: Difficulty | 'All';
  questionCount: number;
  timeLimitMinutes: number;
}

export interface ExamQuestionItem {
  id: string;
  source: 'Vocabulary' | 'Grammar' | 'Reading' | 'Listening';
  topicLabel: string;
  prompt: string;
  context?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface ExamResult {
  id: string;
  examType: ExamConfig['type'];
  difficulty: Difficulty | 'All';
  startedAt: number;
  completedAt: number;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  weakTopics: string[];
  answers: {
    questionId: string;
    prompt: string;
    topicLabel: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
  }[];
  timeUsedSeconds: number;
}

export interface StudySession {
  id: string;
  dateKey: string; // YYYY-MM-DD
  module: NavRoute;
  title: string;
  durationSeconds: number;
  itemsCompleted: number;
  scorePercent?: number;
  timestamp: number;
}

export interface LearningGoal {
  dailyVocabTarget: number;
  dailyGrammarTarget: number;
  dailyListeningTarget: number;
  dailyReadingTarget: number;
  dailyMinutesTarget: number;
  reminderEnabled: boolean;
  reminderTime: string; // HH:MM
}

export interface UserSettings {
  learnerName: string;
  soundEnabled: boolean;
  speechRate: number;
  textSize: 'compact' | 'normal' | 'large';
  readingLineHeight: 'snug' | 'normal' | 'relaxed';
  compactMode: boolean; // optimized for Oilsky M303 Pro 4" screen
  level: Difficulty;
}

export interface ReadingProgress {
  passageId: string;
  completed: boolean;
  favorite: boolean;
  bestScore?: number;
  highlightedWords: string[];
  completedAt?: number;
}

export interface ListeningProgress {
  lessonId: string;
  completed: boolean;
  bestScore?: number;
  completedAt?: number;
  playCount: number;
}

export interface GrammarTopicProgress {
  topicId: string;
  guidedCompleted: boolean;
  independentCompleted: boolean;
  miniTestBestScore?: number;
  completed: boolean;
  errorCount: number;
  correctCount: number;
  lastPracticed?: number;
}

export interface LinguaDatabase {
  schemaVersion: number;
  vocabulary: VocabularyItem[];
  customCategories: string[];
  vocabProgress: Record<string, VocabularyProgress>;
  grammarProgress: Record<string, GrammarTopicProgress>;
  exerciseAttempts: ExerciseAttempt[];
  readingProgress: Record<string, ReadingProgress>;
  listeningProgress: Record<string, ListeningProgress>;
  writingDrafts: WritingDraft[];
  examResults: ExamResult[];
  recordingsMeta: AudioRecording[];
  studySessions: StudySession[];
  settings: UserSettings;
  goals: LearningGoal;
}

export interface SmartRecommendation {
  title: string;
  reason: string;
  route: NavRoute;
  targetId?: string;
  actionLabel: string;
  priorityLabel: string;
}

export interface GrammarCheckIssue {
  ruleId: string;
  category:
    | 'Do / Does'
    | 'Subject-verb agreement'
    | 'Missing auxiliary'
    | 'Present Simple'
    | 'Word order'
    | 'Punctuation'
    | 'Articles';
  originalSnippet: string;
  suggestion: string;
  explanation: string;
  relatedGrammarTopicId: string;
}

export interface GrammarCheckResult {
  original: string;
  corrected: string;
  issues: GrammarCheckIssue[];
}
