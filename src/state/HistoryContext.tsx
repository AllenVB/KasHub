import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { parseHistory, type History, type Workout } from '../domain/workout';

const STORAGE_KEY = 'kashub.history.v1';
/** Keeps storage small; older sessions no longer affect recovery or "last time". */
const MAX_WORKOUTS = 300;

interface HistoryState {
  history: History;
  ready: boolean;
  error: string | null;
  save: (workout: Workout) => void;
  remove: (id: string) => void;
}

const HistoryContext = createContext<HistoryState | null>(null);

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<History>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        if (json) setHistory(parseHistory(json));
      })
      .catch(() => setError('Antrenman geçmişi okunamadı.'))
      .finally(() => setReady(true));
  }, []);

  // Only user actions are written back; loading, or failing to load, never writes by itself.
  useEffect(() => {
    if (!dirty.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(history))
      .then(() => setError(null))
      .catch(() => setError('Antrenman kaydedilemedi.'));
  }, [history]);

  const save = useCallback((workout: Workout) => {
    dirty.current = true;
    setHistory((current) => [...current, workout].slice(-MAX_WORKOUTS));
  }, []);

  const remove = useCallback((id: string) => {
    dirty.current = true;
    setHistory((current) => current.filter((w) => w.id !== id));
  }, []);

  const value = useMemo(() => ({ history, ready, error, save, remove }), [history, ready, error, save, remove]);
  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function useHistory(): HistoryState {
  const state = useContext(HistoryContext);
  if (!state) throw new Error('useHistory must be used inside HistoryProvider');
  return state;
}
