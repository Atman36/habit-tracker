import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { format, startOfDay, subDays, addDays } from 'date-fns';
import { LanguageProvider } from '../components/LanguageProvider';
import { StatsOverview } from '../components/StatsOverview';
import { translations } from './translations';
import type { Habit, HabitCompletion } from './types';

test('statistics count valid completed dates while ignoring malformed dates', () => {
  const today = startOfDay(new Date());
  const date = (day: Date) => format(day, 'yyyy-MM-dd');
  const completions = [
    { date: date(subDays(today, 29)), status: 'completed' },
    { date: date(today), status: 'completed' },
    { date: date(subDays(today, 30)), status: 'completed' },
    { date: date(addDays(today, 1)), status: 'completed' },
    { date: date(subDays(today, 1)), status: 'failed' },
    { date: 'not-a-date', status: 'completed' },
    { status: 'completed' },
    { date: null, status: 'completed' },
    { date: 42, status: 'completed' },
    { status: 'skipped' },
  ] as unknown as HabitCompletion[];
  const habit: Habit = {
    id: 'one', name: 'Read', icon: 'Book', goal: 'Read', frequency: 'daily',
    type: 'positive', createdAt: date(subDays(today, 60)), streak: 0, completions,
  };
  const sibling: Habit = {
    ...habit, id: 'two', completions: [{ date: date(subDays(today, 1)), status: 'completed' }],
  };

  // The node:test tsx loader uses the classic JSX runtime for imported components.
  const previousReact = Object.getOwnPropertyDescriptor(globalThis, 'React');
  Object.defineProperty(globalThis, 'React', { value: React, configurable: true });
  try {
    const html = renderToStaticMarkup(React.createElement(LanguageProvider, null,
      React.createElement(StatsOverview, { habits: [habit, sibling] })));
    const label = translations.en.stats.cards.completedThisMonth;
    const displayedCount = html.match(new RegExp(`<p\\b[^>]*>(\\d+)</p>\\s*<p\\b[^>]*>${label}</p>`))?.[1];
    assert.equal(displayedCount, '3');
  } finally {
    if (previousReact) Object.defineProperty(globalThis, 'React', previousReact);
    else Reflect.deleteProperty(globalThis, 'React');
  }
});
