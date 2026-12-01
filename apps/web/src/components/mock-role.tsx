'use client';

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

export type MockRole = 'tutor' | 'student';

const STORAGE_KEY = 'tutorbase.mockRole';
const listeners = new Set<() => void>();

function isMockRole(value: string | null): value is MockRole {
  return value === 'tutor' || value === 'student';
}

function readRole(): MockRole {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return isMockRole(stored) ? stored : 'tutor';
}

function getServerRole(): MockRole {
  return 'tutor';
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

const MockRoleContext = createContext<{
  role: MockRole;
  setRole: (role: MockRole) => void;
} | null>(null);

function setRole(next: MockRole) {
  window.localStorage.setItem(STORAGE_KEY, next);
  emit();
}

export function MockRoleProvider({ children }: { children: ReactNode }) {
  const role = useSyncExternalStore(subscribe, readRole, getServerRole);

  return (
    <MockRoleContext.Provider value={{ role, setRole }}>
      {children}
    </MockRoleContext.Provider>
  );
}

export function useMockRole() {
  const value = useContext(MockRoleContext);
  if (!value) {
    throw new Error('useMockRole must be used inside MockRoleProvider');
  }
  return value;
}
