import {
  customType,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  index,
  check,
  integer,
  unique,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

const citext = customType<{ data: string }>({
  dataType() {
    return 'citext';
  },
});

export const userRoleEnum = pgEnum('user_role', ['student', 'tutor', 'admin']);

export const courseSubjectEnum = pgEnum('course_subject', [
  'Languages',
  'Mathematics',
  'Science',
  'Programming',
  'Music',
  'Exam preparation',
  'Other',
]);
export const courseLevelEnum = pgEnum('course_level', [
  'Beginner',
  'Intermediate',
  'Advanced',
]);
export const publishStatusEnum = pgEnum('publish_status', [
  'draft',
  'published',
]);

const createdAt = timestamp('created_at', { withTimezone: true })
  .defaultNow()
  .notNull();

const updatedAt = timestamp('updated_at', { withTimezone: true })
  .defaultNow()
  .notNull();

export const users = pgTable('users', {
  id: uuid().defaultRandom().primaryKey(),
  email: citext().notNull().unique(),
  password_hash: text().notNull(),
  name: text().notNull(),
  role: userRoleEnum().notNull(),
  locale: text().notNull(),
  timezone: text().notNull(),
  created_at: createdAt,
  updated_at: updatedAt,
});

export const sessions = pgTable(
  'sessions',
  {
    id: text().primaryKey(),
    user_id: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expires_at: timestamp('expires_at', { withTimezone: true }).notNull(),
    created_at: createdAt,
  },
  (table) => [index('sessions_user_id_idx').on(table.user_id)],
);

export const tutorProfiles = pgTable(
  'tutor_profiles',
  {
    user_id: uuid()
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    bio: text().notNull().default(''),
    meeting_link: text().notNull().default(''),
    session_minutes: integer().notNull(),
    created_at: createdAt,
    updated_at: updatedAt,
  },
  (table) => [
    check(
      'tutor_profiles_session_minutes_check',
      sql`${table.session_minutes} IN (30, 45, 60)`,
    ),
  ],
);

export const courses = pgTable(
  'courses',
  {
    id: uuid().defaultRandom().primaryKey(),
    tutor_id: uuid()
      .notNull()
      .references(() => users.id),
    title: text().notNull(),
    slug: text().notNull().unique(),
    description: text().notNull(),
    subject: courseSubjectEnum().notNull(),
    level: courseLevelEnum().notNull(),
    language: text().notNull(),
    status: publishStatusEnum().notNull().default('draft'),
    published_at: timestamp('published_at', { withTimezone: true }),
    created_at: createdAt,
    updated_at: updatedAt,
  },
  (table) => [
    index('courses_tutor_id_idx').on(table.tutor_id),
    index('courses_status_subject_level_idx').on(
      table.status,
      table.subject,
      table.level,
    ),
    index('courses_search_idx').using(
      'gin',
      sql`to_tsvector('simple', ${table.title} || ' ' || ${table.description})`,
    ),
    check(
      'courses_published_at_check',
      sql`(
          (${table.status} = 'draft' AND ${table.published_at} IS NULL)
          OR (${table.status} = 'published' AND ${table.published_at} IS NOT NULL)
        )`,
    ),
  ],
);

export const enrollments = pgTable(
  'enrollments',
  {
    id: uuid().defaultRandom().primaryKey(),
    course_id: uuid()
      .notNull()
      .references(() => courses.id),
    student_id: uuid()
      .notNull()
      .references(() => users.id),
    created_at: createdAt,
  },
  (table) => [
    unique('enrollments_course_id_student_id_key').on(
      table.course_id,
      table.student_id,
    ),
    index('enrollments_student_id_idx').on(table.student_id),
  ],
);
