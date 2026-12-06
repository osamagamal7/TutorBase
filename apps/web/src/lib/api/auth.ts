import {
  LoginInputSchema,
  RegisterInputSchema,
  SettingsInputSchema,
  TutorProfileSchema,
  UserSchema,
} from '@tutorbase/shared';

import type { ApiClient } from './client';
import { db, requireUser } from './db';
import { apiError } from './errors';
import { readInput } from './parse';
import { run } from './delay';

const TutorProfileInputSchema = TutorProfileSchema.pick({
  bio: true,
  meeting_link: true,
  session_minutes: true,
});

function findByEmail(email: string) {
  return db.users.find((user) => user.email === email);
}

export const authApi: Pick<
  ApiClient,
  | 'register'
  | 'login'
  | 'logout'
  | 'me'
  | 'updateMe'
  | 'myCourses'
  | 'tutorProfile'
  | 'updateTutorProfile'
> = {
  register(input) {
    return run(() => {
      const parsed = readInput(RegisterInputSchema, input);
      if (findByEmail(parsed.email)) {
        throw apiError('EMAIL_IN_USE', 'Email already in use');
      }
      const timezone =
        typeof window === 'undefined'
          ? 'UTC'
          : Intl.DateTimeFormat().resolvedOptions().timeZone;
      const user = UserSchema.parse({
        id: crypto.randomUUID(),
        email: parsed.email,
        name: parsed.name,
        role: parsed.role,
        locale: 'en',
        timezone,
      });
      db.users.push(user);
      db.passwords.set(user.email, parsed.password);
      if (user.role === 'tutor') {
        db.profiles.push(
          TutorProfileSchema.parse({
            user_id: user.id,
            bio: '',
            meeting_link: '',
            session_minutes: 60,
          }),
        );
      }
      db.currentUserId = user.id;
      return { ...user };
    });
  },

  login(input) {
    return run(() => {
      const parsed = readInput(LoginInputSchema, input);
      const user = findByEmail(parsed.email);
      const password = user ? db.passwords.get(user.email) : undefined;
      if (!user || password !== parsed.password) {
        throw apiError('INVALID_CREDENTIALS', 'Email or password is incorrect');
      }
      db.currentUserId = user.id;
      return { ...user };
    });
  },

  logout() {
    return run(() => {
      db.currentUserId = null;
    });
  },

  me() {
    return run(() => ({ ...requireUser() }));
  },

  updateMe(input) {
    return run(() => {
      const user = requireUser();
      const parsed = readInput(SettingsInputSchema, input);
      user.name = parsed.name;
      user.locale = parsed.locale;
      user.timezone = parsed.timezone;
      return { ...user };
    });
  },

  myCourses() {
    return run(() => {
      const user = requireUser();
      const courses =
        user.role === 'tutor'
          ? db.courses.filter((course) => course.tutor_id === user.id)
          : db.courses.filter((course) =>
              db.enrollments.some(
                (enrollment) =>
                  enrollment.course_id === course.id &&
                  enrollment.student_id === user.id,
              ),
            );
      return courses.map((course) => ({
        ...course,
        student_count: db.enrollments.filter(
          (enrollment) => enrollment.course_id === course.id,
        ).length,
        material_count: db.materials.filter(
          (material) => material.course_id === course.id,
        ).length,
      }));
    });
  },

  tutorProfile() {
    return run(() => {
      const user = requireUser();
      if (user.role !== 'tutor') {
        throw apiError('FORBIDDEN', 'Only tutors have a tutor profile');
      }
      const profile = db.profiles.find((item) => item.user_id === user.id);
      if (!profile) throw apiError('NOT_FOUND', 'Tutor profile not found');
      return { ...profile };
    });
  },

  updateTutorProfile(input) {
    return run(() => {
      const user = requireUser();
      if (user.role !== 'tutor') {
        throw apiError('FORBIDDEN', 'Only tutors have a tutor profile');
      }
      const parsed = readInput(TutorProfileInputSchema, input);
      const profile = db.profiles.find((item) => item.user_id === user.id);
      if (!profile) throw apiError('NOT_FOUND', 'Tutor profile not found');
      profile.bio = parsed.bio;
      profile.meeting_link = parsed.meeting_link;
      profile.session_minutes = parsed.session_minutes;
      return { ...profile };
    });
  },
};
