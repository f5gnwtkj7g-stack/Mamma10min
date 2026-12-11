// Logica delle settimane con timer: ogni settimana resta visibile per
// "week_duration_days" giorni, poi si oscura e si sblocca la successiva.
import PIANO from '../data/programma.json';

export const TOTAL_WEEKS = PIANO.length * 4; // 4 mesi x 4 settimane

export function dayNumber(startDate) {
  if (!startDate) return 0;
  const ms = new Date().setHours(0, 0, 0, 0) - new Date(startDate).setHours(0, 0, 0, 0);
  return Math.floor(ms / 86400000) + 1; // giorno 1 = giorno di inizio
}

export function weekStatus(n, day, dur, pastMode) {
  const start = (n - 1) * dur + 1;
  const end = n * dur;
  if (day > end) return { status: pastMode === 'keep' ? 'completata' : 'oscurata', daysLeft: 0 };
  if (day >= start) return { status: 'visibile', daysLeft: end - day + 1, progress: (day - start + 1) / dur };
  return { status: 'in_arrivo', daysUntil: start - day };
}

export function currentWeek(profile) {
  const dur = Number(profile?.week_duration_days || 7);
  const day = dayNumber(profile?.start_date);
  if (day <= 0) return { week: 0, dur, day };
  return { week: Math.min(Math.ceil(day / dur), TOTAL_WEEKS), dur, day };
}

export function monthOfWeek(week) { return PIANO[Math.max(0, Math.min(PIANO.length - 1, Math.ceil(week / 4) - 1))]; }

export function weeksFor(profile) {
  const { dur, day } = currentWeek(profile);
  return Array.from({ length: TOTAL_WEEKS }, (_, i) => ({ n: i + 1, month: Math.ceil((i + 1) / 4), ...weekStatus(i + 1, day, dur, profile?.past_mode) }));
}

export function totalMinutes(workout) {
  return workout.blocks.reduce((t, b) => t + (parseInt(b.dur, 10) || 0), 0);
}

export function prettyDetail(d) { return /^\d+$/.test(d || '') ? d + ' ripetizioni' : d; }

export { PIANO };
