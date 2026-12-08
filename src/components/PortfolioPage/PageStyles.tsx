import React from 'react';

/*
 * globals.css snaps the page to every <section>. On these long pages that
 * opens a phone scrolled past the site header (the hero is the first snap
 * point) and pulls the reader toward section centres while reading, so the
 * portfolio pages turn it off, as the AI consultancy and hospital pages do.
 */
const CSS = `
html {
  scroll-snap-type: none;
}
`;

/**
 * Page-wide rules for the portfolio pages. Rendered by both, so the rules
 * exist only while one of them is open, and server-rendered, so they apply
 * before the browser picks its first scroll position.
 */
const PortfolioPageStyles: React.FC = () => (
  <style dangerouslySetInnerHTML={{ __html: CSS }} />
);

export default PortfolioPageStyles;
