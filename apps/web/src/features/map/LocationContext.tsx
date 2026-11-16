import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { UserPosition } from './filters';
import { requestBrowserPosition, type LocationResult } from './geolocation';

type LocationContextValue = {
  /** The user's position, or `null` until it was granted. Memory only. */
  position: UserPosition | null;
  pending: boolean;
  /** Triggers the browser's permission dialog. Call it only after the explanation dialog. */
  locate: () => Promise<LocationResult>;
  /** Selected distance filter (meters) or `null`. Memory only: it is useless without the position. */
  radiusMeters: number | null;
  setRadiusMeters: (radius: number | null) => void;
};

const LocationContext = createContext<LocationContextValue | null>(null);

/**
 * Keeps the position and the distance filter in memory for the running session, so they survive
 * navigation between map and detail pages. NEVER written to localStorage or the URL
 * (SRS 4.4.1: the exact position is not stored).
 */
export function LocationProvider({ children }: { children: ReactNode }) {
  const [position, setPosition] = useState<UserPosition | null>(null);
  const [pending, setPending] = useState(false);
  const [radiusMeters, setRadiusMeters] = useState<number | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const locate = useCallback(async (): Promise<LocationResult> => {
    setPending(true);
    const result = await requestBrowserPosition();
    if (mounted.current) {
      setPending(false);
      if (result.ok) setPosition(result.position);
    }
    return result;
  }, []);

  const value = useMemo(
    () => ({ position, pending, locate, radiusMeters, setRadiusMeters }),
    [position, pending, locate, radiusMeters],
  );
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useUserLocation(): LocationContextValue {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useUserLocation must be used inside <LocationProvider>');
  return context;
}
