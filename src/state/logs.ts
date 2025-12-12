import { useMemo } from 'react';
import { MoodLog, MoodStats } from '../types';
import { storageKeys, useAsyncStorageState } from '../utils/storage';

export function useMoodLogs() {
  const [logs, setLogs, hydrated] = useAsyncStorageState<MoodLog[]>(storageKeys.moodLogs, []);

  const addLog = (entry: MoodLog) => {
    setLogs((prev) => [entry, ...prev].slice(0, 200));
  };

  const stats = useMemo<MoodStats>(() => {
    if (!logs.length) return { averageDelta: 0, streak: 0, total: 0 };
    const deltas = logs
      .map((l) => (typeof l.post === 'number' && typeof l.pre === 'number' ? l.post - l.pre : null))
      .filter((n): n is number => n !== null);
    const averageDelta = deltas.length
      ? Math.round((deltas.reduce((a, b) => a + b, 0) / deltas.length) * 10) / 10
      : 0;
    const days = new Set(
      logs.map((l) => {
        const d = new Date(l.end || l.start || Date.now());
        return d.toISOString().slice(0, 10);
      })
    );
    const streak = computeStreak(days);
    return { averageDelta, streak, total: logs.length };
  }, [logs]);

  return { logs, addLog, hydrated, stats };
}

function computeStreak(daySet: Set<string>) {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i += 1) {
    const check = new Date(today);
    check.setDate(today.getDate() - i);
    const key = check.toISOString().slice(0, 10);
    if (daySet.has(key)) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}





