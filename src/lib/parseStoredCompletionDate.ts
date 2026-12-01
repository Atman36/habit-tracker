import { isValid, parseISO } from 'date-fns';

export function parseStoredCompletionDate(value: unknown): Date | null {
  if (typeof value !== 'string') return null;
  const date = parseISO(value);
  return isValid(date) ? date : null;
}
