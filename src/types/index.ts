export type Language = "bn" | "en";

export interface StudentProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  grade: string;
  institution: string;
  xp: number;
  streakDays: number;
  level: string;
  language: Language;
  parentEmail?: string | null;
  teacherCode?: string | null;
}

export interface ExperimentItem {
  id: string;
  titleBn: string;
  titleEn: string;
  subject: "physics" | "chemistry" | "biology";
  curriculum: string;
  difficulty: string;
  nctbChapter: string;
  descriptionBn: string;
  descriptionEn: string;
  xpReward: number;
  apparatus?: string[];
  formula?: string;
}

export interface ObservationLog {
  id: number;
  userId: number;
  experimentId: string;
  experimentTitle: string;
  subject: string;
  notes: string;
  readings: Array<Record<string, unknown>>;
  calculatedResult: string;
  standardValue: string;
  percentageError: number;
  verified: boolean;
  createdAt: string;
}

export interface BadgeItem {
  id: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
  category: string;
  icon: string;
  xpBonus: number;
  unlocked?: boolean;
  unlockedAt?: string;
}

export interface SafeMistakeAlert {
  id: string;
  titleBn: string;
  titleEn: string;
  causeBn: string;
  causeEn: string;
  scienceExplanationBn: string;
  scienceExplanationEn: string;
  safeTipBn: string;
  safeTipEn: string;
  badgeAwarded?: string;
  xpBonus: number;
}
