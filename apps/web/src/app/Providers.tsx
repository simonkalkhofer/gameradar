import { useState, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { LocationProvider } from '../features/map/LocationContext';
import { AuthProvider } from './auth/AuthProvider';
import { createQueryClient } from './queryClient';
import { ThemeProvider } from './ThemeProvider';

/** All app-wide providers (shared by the real app and by tests). */
export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <LocationProvider>{children}</LocationProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
