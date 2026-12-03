import React, { useMemo } from 'react';

/**
 * Renders a block of static HTML exactly once.
 *
 * React 19 compares `dangerouslySetInnerHTML` by object identity, not by the
 * `__html` string, and rewrites `innerHTML` whenever the object changes. An
 * inline `dangerouslySetInnerHTML={{ __html: markup }}` is a new object on
 * every render, so any re-render of the page (the router becoming ready right
 * after hydration is enough) replaced the whole markup. Anything attached to
 * the old nodes was lost with them: the <SlotPortal> forms rendered into a
 * detached copy of their slot and never appeared, and listeners added by
 * ConsultBehaviors went with it.
 *
 * `memo` skips re-renders while `html` is unchanged, and `useMemo` keeps the
 * same object if it does re-render, so the markup is only written when the
 * HTML itself changes.
 */
const StaticHtml: React.FC<{ html: string }> = ({ html }) => {
  const markup = useMemo(() => ({ __html: html }), [html]);
  return <div suppressHydrationWarning dangerouslySetInnerHTML={markup} />;
};

export default React.memo(StaticHtml);
