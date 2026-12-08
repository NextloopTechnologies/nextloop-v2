import React from 'react';

/**
 * A value that still needs a real number or asset from the Nextloop team.
 * Deliberately loud so it cannot ship unnoticed: dashed border, the word TODO.
 * Content stores these as text starting "TODO", see isTodo().
 */
const Todo: React.FC<{
  children?: React.ReactNode;
  tone?: 'light' | 'dark';
}> = ({ children = 'TODO', tone = 'light' }) => (
  <span
    className={`inline-block rounded-md border-2 border-dashed px-2 py-0.5 text-sm font-semibold uppercase tracking-wide ${
      tone === 'dark'
        ? 'border-orange-400 text-orange-300'
        : 'border-orange-700 text-orange-800'
    }`}
  >
    {children}
  </span>
);

export default Todo;
