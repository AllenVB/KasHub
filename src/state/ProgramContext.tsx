import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { emptyProgram, parseProgram, type Program } from '../domain/program';

const STORAGE_KEY = 'kashub.program.v1';

interface ProgramState {
  program: Program;
  ready: boolean;
  error: string | null;
  change: (update: (current: Program) => Program) => void;
}

const ProgramContext = createContext<ProgramState | null>(null);

export function ProgramProvider({ children }: { children: ReactNode }) {
  const [program, setProgram] = useState<Program>(emptyProgram);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        if (json) setProgram(parseProgram(json));
      })
      .catch(() => setError('Kayıtlı program okunamadı.'))
      .finally(() => setReady(true));
  }, []);

  // Only user edits are written back; loading, or failing to load, never writes by itself.
  useEffect(() => {
    if (!dirty.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(program))
      .then(() => setError(null))
      .catch(() => setError('Program kaydedilemedi.'));
  }, [program]);

  const change = useCallback((update: (current: Program) => Program) => {
    dirty.current = true;
    setProgram(update);
  }, []);

  const value = useMemo(() => ({ program, ready, error, change }), [program, ready, error, change]);

  return <ProgramContext.Provider value={value}>{children}</ProgramContext.Provider>;
}

export function useProgram(): ProgramState {
  const state = useContext(ProgramContext);
  if (!state) throw new Error('useProgram must be used inside ProgramProvider');
  return state;
}
