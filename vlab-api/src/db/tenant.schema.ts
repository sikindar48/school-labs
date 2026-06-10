import { sqliteTable, text, integer, index, real } from 'drizzle-orm/sqlite-core';

/**
 * PER-TENANT DATABASE SCHEMA
 * Each school gets its own Turso database with these tables
 * Complete isolation: one school cannot access another's data
 */

// ============================================================================
// USERS
// ============================================================================

export const teachers = sqliteTable(
  'teachers',
  {
    teacherId: text('teacher_id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => ({
    emailIdx: index('idx_teacher_email').on(table.email),
    activeIdx: index('idx_teacher_active').on(table.isActive),
  })
);

export const students = sqliteTable(
  'students',
  {
    studentId: text('student_id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    grade: text('grade').notNull(), // '9', '10', '11', '12'
    classSection: text('class_section').notNull(), // '9-A', '10-B', etc
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => ({
    emailIdx: index('idx_student_email').on(table.email),
    classIdx: index('idx_student_class').on(table.classSection),
    gradeIdx: index('idx_student_grade').on(table.grade),
    activeIdx: index('idx_student_active').on(table.isActive),
  })
);

// ============================================================================
// EXPERIMENTS
// ============================================================================

export const experiments = sqliteTable(
  'experiments',
  {
    experimentId: text('experiment_id').primaryKey(),
    title: text('title').notNull(),
    subject: text('subject', { enum: ['physics', 'chemistry', 'mathematics'] }).notNull(),
    gradeLevel: text('grade_level').notNull(), // '9', '10', '11', '12'
    curriculumRef: text('curriculum_ref'), // JSON array: ['NCERT-10-Ch12', 'AP-Board-10']
    description: text('description').notNull(),
    imageUrl: text('image_url'),
    isEnabled: integer('is_enabled', { mode: 'boolean' }).default(true),
    configJson: text('config_json'), // Simulation config as JSON
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => ({
    subjectIdx: index('idx_exp_subject').on(table.subject),
    gradeIdx: index('idx_exp_grade').on(table.gradeLevel),
    enabledIdx: index('idx_exp_enabled').on(table.isEnabled),
  })
);

export const assessmentQuestions = sqliteTable(
  'assessment_questions',
  {
    questionId: text('question_id').primaryKey(),
    experimentId: text('experiment_id').notNull().references(() => experiments.experimentId, {
      onDelete: 'cascade',
    }),
    type: text('type', { enum: ['mcq', 'numeric', 'fill_blank', 'multiple_select'] }).notNull(),
    question: text('question').notNull(),
    optionsJson: text('options_json'), // JSON array for MCQ options
    correctAnswer: text('correct_answer').notNull(), // JSON (could be string, number, or array)
    tolerance: real('tolerance'), // For numeric answers (e.g., 0.1)
    points: integer('points').default(1),
    explanation: text('explanation'),
    order: integer('order').notNull().default(0),
  },
  (table) => ({
    expIdx: index('idx_aq_experiment').on(table.experimentId),
  })
);

// ============================================================================
// ASSIGNMENTS
// ============================================================================

export const assignments = sqliteTable(
  'assignments',
  {
    assignmentId: text('assignment_id').primaryKey(),
    teacherId: text('teacher_id').notNull().references(() => teachers.teacherId, {
      onDelete: 'restrict',
    }),
    experimentId: text('experiment_id').notNull().references(() => experiments.experimentId, {
      onDelete: 'restrict',
    }),
    classSection: text('class_section').notNull(), // '9-A'
    dueDate: integer('due_date', { mode: 'timestamp' }).notNull(),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => ({
    teacherIdx: index('idx_assign_teacher').on(table.teacherId),
    classSectionIdx: index('idx_assign_class').on(table.classSection),
    experimentIdx: index('idx_assign_experiment').on(table.experimentId),
    dueDateIdx: index('idx_assign_duedate').on(table.dueDate),
  })
);

// ============================================================================
// RESULTS & SUBMISSIONS
// ============================================================================

export const results = sqliteTable(
  'results',
  {
    resultId: text('result_id').primaryKey(),
    studentId: text('student_id').notNull().references(() => students.studentId, {
      onDelete: 'restrict',
    }),
    experimentId: text('experiment_id').notNull().references(() => experiments.experimentId, {
      onDelete: 'restrict',
    }),
    assignmentId: text('assignment_id').references(() => assignments.assignmentId, {
      onDelete: 'set null',
    }),
    score: real('score').notNull(), // 0.0 - 100.0
    observationData: text('observation_data'), // JSON
    answersJson: text('answers_json'), // JSON array of answers
    timeTakenSeconds: integer('time_taken_seconds'),
    completedAt: integer('completed_at', { mode: 'timestamp' }).notNull(),
    submittedAt: integer('submitted_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => ({
    studentIdx: index('idx_result_student').on(table.studentId),
    experimentIdx: index('idx_result_experiment').on(table.experimentId),
    assignmentIdx: index('idx_result_assignment').on(table.assignmentId),
    submittedIdx: index('idx_result_submitted').on(table.submittedAt),
  })
);

// ============================================================================
// AUTH & SESSIONS
// ============================================================================

export const tokenBlacklist = sqliteTable(
  'token_blacklist',
  {
    id: text('id').primaryKey(),
    jti: text('jti').notNull().unique(), // JWT ID
    userId: text('user_id').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => ({
    expiresIdx: index('idx_blacklist_expires').on(table.expiresAt),
  })
);

export const passwordResetOtp = sqliteTable(
  'password_reset_otp',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull(),
    otpHash: text('otp_hash').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
    usedAt: integer('used_at', { mode: 'timestamp' }),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => ({
    emailIdx: index('idx_otp_email').on(table.email),
    expiresIdx: index('idx_otp_expires').on(table.expiresAt),
  })
);

// ============================================================================
// SCHOOL SETTINGS
// ============================================================================

export const schoolSettings = sqliteTable('school_settings', {
  id: text('id').primaryKey(),
  schoolName: text('school_name'),
  academicYear: text('academic_year'),
  activeGrades: text('active_grades'), // JSON array: ['9', '10', '11', '12']
  activeSections: text('active_sections'), // JSON array: ['A', 'B', 'C']
  logoUrl: text('logo_url'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});
