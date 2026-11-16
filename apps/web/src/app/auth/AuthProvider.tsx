import { createContext, useContext, type ReactNode } from 'react';
import type { UserRole } from '@gameradar/shared';

export type AuthUser = { id: string; nickname: string; role: UserRole };

export type AuthState = {
  status: 'guest' | 'authenticated';
  user: AuthUser | null;
};

const GUEST_STATE: AuthState = { status: 'guest', user: null };

/** Exported so tests (and later the auth task) can provide a different state. */
export const AuthContext = createContext<AuthState>(GUEST_STATE);

/**
 * PLATZHALTER - wird in Task Auth ersetzt.
 * Delivers a guest state only: no login, no token handling, no refresh yet.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  return <AuthContext.Provider value={GUEST_STATE}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
