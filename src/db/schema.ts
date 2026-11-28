import { pgTable, text, serial, timestamp, integer, boolean, jsonb, doublePrecision } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  role: text("role").default("student"), // student, teacher, parent
  grade: text("grade").default("Class 10"), // Class 9, Class 10 (SSC), Class 11, Class 12 (HSC)
  institution: text("institution").default("Dhaka Residential Model College"),
  xp: integer("xp").default(250),
  streakDays: integer("streak_days").default(3),
  level: text("level").default("Young Researcher"),
  language: text("language").default("bn"), // bn or en
  parentEmail: text("parent_email"),
  teacherCode: text("teacher_code"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const experiments = pgTable("experiments", {
  id: text("id").primaryKey(), // pendulum, ohms_law, titration, flame_test, projectile, optics
  titleBn: text("title_bn").notNull(),
  titleEn: text("title_en").notNull(),
  subject: text("subject").notNull(), // physics, chemistry
  curriculum: text("curriculum").notNull(), // NCTB Class 9-10 (SSC), NCTB Class 11-12 (HSC)
  difficulty: text("difficulty").default("Standard"),
  nctbChapter: text("nctb_chapter").notNull(),
  descriptionBn: text("description_bn").notNull(),
  descriptionEn: text("description_en").notNull(),
  xpReward: integer("xp_reward").default(100),
  apparatus: jsonb("apparatus").$type<string[]>(),
  formula: text("formula"),
});

export const observationLogs = pgTable("observation_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  experimentId: text("experiment_id").notNull(),
  experimentTitle: text("experiment_title").notNull(),
  subject: text("subject").notNull(),
  notes: text("notes"),
  readings: jsonb("readings").$type<Array<Record<string, unknown>>>().notNull(),
  calculatedResult: text("calculated_result"),
  standardValue: text("standard_value"),
  percentageError: doublePrecision("percentage_error"),
  verified: boolean("verified").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const badges = pgTable("badges", {
  id: text("id").primaryKey(),
  nameBn: text("name_bn").notNull(),
  nameEn: text("name_en").notNull(),
  descriptionBn: text("description_bn").notNull(),
  descriptionEn: text("description_en").notNull(),
  category: text("category").notNull(), // physics, chemistry, safety, streak
  icon: text("icon").notNull(),
  xpBonus: integer("xp_bonus").default(150),
});

export const userBadges = pgTable("user_badges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  badgeId: text("badge_id").references(() => badges.id),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

export const weeklyReports = pgTable("weekly_reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  weekNumber: integer("week_number").notNull(),
  year: integer("year").notNull(),
  experimentsCompleted: integer("experiments_completed").default(0),
  conceptsMastered: jsonb("concepts_mastered").$type<string[]>(),
  safetyHabitsScore: integer("safety_habits_score").default(95),
  xpGained: integer("xp_gained").default(0),
  teacherFeedback: text("teacher_feedback"),
  summaryTextBn: text("summary_text_bn"),
  summaryTextEn: text("summary_text_en"),
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});
