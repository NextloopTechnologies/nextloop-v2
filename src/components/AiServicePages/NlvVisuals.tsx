import React from 'react';

/** Shared line icons used on the AI service pages. */
export const NlvSprite: React.FC = () => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    width='0'
    height='0'
    style={{ position: 'absolute' }}
    aria-hidden='true'
    id='nlv-sprite'
  >
    <symbol id='nlv-database' viewBox='0 0 24 24'>
      <ellipse cx='12' cy='5.5' rx='7.5' ry='2.8' />
      <path d='M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8' />
    </symbol>
    <symbol id='nlv-unlock' viewBox='0 0 24 24'>
      <rect x='5' y='10.5' width='14' height='10' rx='2' />
      <path d='M8 10.5V8a4 4 0 0 1 7.6-1.7' />
    </symbol>
    <symbol id='nlv-lock' viewBox='0 0 24 24'>
      <rect x='5' y='10.5' width='14' height='10' rx='2' />
      <path d='M8 10.5V8a4 4 0 0 1 8 0v2.5' />
    </symbol>
    <symbol id='nlv-target' viewBox='0 0 24 24'>
      <circle cx='12' cy='12' r='8.5' />
      <circle cx='12' cy='12' r='4.5' />
      <circle cx='12' cy='12' r='1' fill='currentColor' />
    </symbol>
    <symbol id='nlv-chip' viewBox='0 0 24 24'>
      <rect x='6' y='6' width='12' height='12' rx='2' />
      <path d='M9.5 9.5h5v5h-5zM9 2.5v3M15 2.5v3M9 18.5v3M15 18.5v3M2.5 9h3M2.5 15h3M18.5 9h3M18.5 15h3' />
    </symbol>
    <symbol id='nlv-cloud' viewBox='0 0 24 24'>
      <path d='M7 18.5a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.3a4.6 4.6 0 0 1-.5 10.2z' />
    </symbol>
    <symbol id='nlv-shield' viewBox='0 0 24 24'>
      <path d='M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6z' />
      <path d='M8.7 12l2.3 2.3 4.3-4.6' />
    </symbol>
    <symbol id='nlv-scale' viewBox='0 0 24 24'>
      <path d='M12 3v18M7 21h10M4 7h16M6.5 7L3.5 13a3 3 0 0 0 6 0zM17.5 7l-3 6a3 3 0 0 0 6 0z' />
    </symbol>
    <symbol id='nlv-heart' viewBox='0 0 24 24'>
      <path d='M12 20s-8-4.7-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.3 12 20 12 20z' />
      <path d='M7 12h2.5l1.5-2.5 2 4 1.5-1.5H17' />
    </symbol>
    <symbol id='nlv-building' viewBox='0 0 24 24'>
      <path d='M3 21h18M5 21V5l8-2v18M13 8h6v13' />
      <path d='M8 8h2M8 12h2M8 16h2M16 12h0M16 16h0' />
    </symbol>
    <symbol id='nlv-drop' viewBox='0 0 24 24'>
      <path d='M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z' />
    </symbol>
    <symbol id='nlv-gear' viewBox='0 0 24 24'>
      <circle cx='12' cy='12' r='3' />
      <path d='M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1' />
    </symbol>
    <symbol id='nlv-cap' viewBox='0 0 24 24'>
      <path d='M2.5 9L12 4.5 21.5 9 12 13.5z' />
      <path d='M6.5 11v5c1.5 1.5 3.5 2.3 5.5 2.3s4-.8 5.5-2.3v-5M21.5 9v5' />
    </symbol>
    <symbol id='nlv-filesearch' viewBox='0 0 24 24'>
      <path d='M13 3H6v18h6M13 3l5 5v3M13 3v5h5' />
      <circle cx='16' cy='16' r='3' />
      <path d='M18.2 18.2l2.3 2.3' />
    </symbol>
    <symbol id='nlv-plug' viewBox='0 0 24 24'>
      <path d='M9 2.5v5M15 2.5v5M6 7.5h12v3a6 6 0 0 1-12 0zM12 16.5v5' />
    </symbol>
    <symbol id='nlv-users' viewBox='0 0 24 24'>
      <circle cx='9' cy='8' r='3.5' />
      <path d='M2.5 20c.5-3.6 3-5.6 6.5-5.6s6 2 6.5 5.6' />
      <path d='M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.6c2 .6 3.2 2.4 3.5 5.4' />
    </symbol>
    <symbol id='nlv-server' viewBox='0 0 24 24'>
      <rect x='3.5' y='4' width='17' height='7' rx='1.5' />
      <rect x='3.5' y='13' width='17' height='7' rx='1.5' />
      <path d='M7 7.5h.01M7 16.5h.01M11 7.5h5M11 16.5h5' />
    </symbol>
    <symbol id='nlv-eyeoff' viewBox='0 0 24 24'>
      <path d='M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c5.5 0 9 7 9 7a16 16 0 0 1-2.6 3.4M6.6 6.6C4.2 8.2 3 12 3 12s3.5 7 9 7a9 9 0 0 0 4.4-1.1' />
      <path d='M9.9 9.9a3 3 0 0 0 4.2 4.2' />
    </symbol>
    <symbol id='nlv-key' viewBox='0 0 24 24'>
      <circle cx='8' cy='15' r='4.5' />
      <path d='M11.2 11.8L20 3M16.5 6.5l2.5 2.5M14 9l2 2' />
    </symbol>
    <symbol id='nlv-docscan' viewBox='0 0 24 24'>
      <path d='M3 7V4a1 1 0 0 1 1-1h3M17 3h3a1 1 0 0 1 1 1v3M21 17v3a1 1 0 0 1-1 1h-3M7 21H4a1 1 0 0 1-1-1v-3' />
      <path d='M8 8h8M8 12h8M8 16h5' />
    </symbol>
    <symbol id='nlv-bot' viewBox='0 0 24 24'>
      <rect x='4' y='8' width='16' height='12' rx='3' />
      <path d='M12 4v4M9 13.5h.01M15 13.5h.01M9.5 17h5M2 13v3M22 13v3' />
      <circle cx='12' cy='3.5' r='1' />
    </symbol>
    <symbol id='nlv-compass' viewBox='0 0 24 24'>
      <circle cx='12' cy='12' r='9' />
      <path d='M15.5 8.5l-2 5-5 2 2-5z' />
    </symbol>
    <symbol id='nlv-flow' viewBox='0 0 24 24'>
      <rect x='3' y='3' width='6' height='6' rx='1.5' />
      <rect x='15' y='15' width='6' height='6' rx='1.5' />
      <path d='M6 9v3a3 3 0 0 0 3 3h6M12 12.5L15 15l-3 2.5' />
    </symbol>
    <symbol id='nlv-briefcase' viewBox='0 0 24 24'>
      <rect x='3' y='7' width='18' height='13' rx='2' />
      <path d='M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2M3 12.5h18' />
    </symbol>
    <symbol id='nlv-flask' viewBox='0 0 24 24'>
      <path d='M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10' />
    </symbol>
    <symbol id='nlv-rocket' viewBox='0 0 24 24'>
      <path d='M12 15l-3-3c1.5-5 5-8.5 11-9-.5 6-4 9.5-8 12z' />
      <path d='M9 12H5l2.5-3.5H11M12 15v4l3.5-2.5V13M6 16c-1.5.5-2.5 2.5-2.5 4.5 2 0 4-1 4.5-2.5' />
    </symbol>
    <symbol id='nlv-globe' viewBox='0 0 24 24'>
      <rect x='2.5' y='4' width='19' height='16' rx='2' />
      <path d='M2.5 8.5h19M6 6.3h.01M8.5 6.3h.01' />
      <path d='M7 13l2 2-2 2M12 17h5' />
    </symbol>
    <symbol id='nlv-sparkles' viewBox='0 0 24 24'>
      <path d='M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8zM18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9z' />
    </symbol>
    <symbol id='nlv-refresh' viewBox='0 0 24 24'>
      <path d='M20 11a8 8 0 0 0-14.6-4.5M4 4v3h3M4 13a8 8 0 0 0 14.6 4.5M20 20v-3h-3' />
    </symbol>
    <symbol id='nlv-search' viewBox='0 0 24 24'>
      <circle cx='10.5' cy='10.5' r='6.5' />
      <path d='M15.5 15.5l5 5' />
    </symbol>
    <symbol id='nlv-doc' viewBox='0 0 24 24'>
      <path d='M6 3h8l4 4v14H6z' />
      <path d='M14 3v4h4M9 12h6M9 16h6' />
    </symbol>
    <symbol id='nlv-chat' viewBox='0 0 24 24'>
      <path d='M4 5h16v11H9l-5 4z' />
      <path d='M8 9.5h8M8 12.5h5' />
    </symbol>
    <symbol id='nlv-chart' viewBox='0 0 24 24'>
      <path d='M3 3v18h18' />
      <path d='M7 15l4-4 3 3 6-6M16 8h4v4' />
    </symbol>
    <symbol id='nlv-code' viewBox='0 0 24 24'>
      <path d='M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16' />
    </symbol>
    <symbol id='nlv-shuffle' viewBox='0 0 24 24'>
      <path d='M3 7h4c4 0 6 10 10 10h4M3 17h4c1.6 0 2.8-1.6 3.8-3.6M13.2 9.6C14.2 7.6 15.4 7 17 7h4M18 4l3 3-3 3M18 14l3 3-3 3' />
    </symbol>
    <symbol id='nlv-gauge' viewBox='0 0 24 24'>
      <path d='M4 18a9 9 0 1 1 16 0' />
      <path d='M12 14l4-5' />
      <circle cx='12' cy='14' r='1.2' fill='currentColor' />
    </symbol>
    <symbol id='nlv-monitor' viewBox='0 0 24 24'>
      <rect x='2.5' y='4' width='19' height='13' rx='2' />
      <path d='M8 21h8M12 17v4' />
    </symbol>
    <symbol id='nlv-terminal' viewBox='0 0 24 24'>
      <rect x='2.5' y='4' width='19' height='16' rx='2' />
      <path d='M6.5 9l3 3-3 3M12 15h5' />
    </symbol>
    <symbol id='nlv-handshake' viewBox='0 0 24 24'>
      <path d='M2.5 11l4-4 4 1.5L13 6.5 21.5 11l-3 3-6.5-4.5-2.5 2a1.8 1.8 0 0 1-2.5-2.5' />
      <path d='M5 13.5l4.5 4.5a1.5 1.5 0 0 0 2-2l1.5 1.5a1.5 1.5 0 0 0 2-2l.5.5a1.5 1.5 0 0 0 2-2' />
    </symbol>
    <symbol id='nlv-award' viewBox='0 0 24 24'>
      <circle cx='12' cy='9' r='5.5' />
      <path d='M8.5 13.3L7 21l5-2.5 5 2.5-1.5-7.7' />
    </symbol>
    <symbol id='nlv-headset' viewBox='0 0 24 24'>
      <path d='M4 14a8 8 0 0 1 16 0v3a2 2 0 0 1-2 2h-1v-6h3M4 14v3a2 2 0 0 0 2 2h1v-6H4' />
    </symbol>
    <symbol id='nlv-utensils' viewBox='0 0 24 24'>
      <path d='M6 3v7a2 2 0 0 0 4 0V3M8 3v18M17 21V3c-2.2 1-3.5 3.5-3.5 7v3H17' />
    </symbol>
    <symbol id='nlv-card' viewBox='0 0 24 24'>
      <rect x='2.5' y='5' width='19' height='14' rx='2' />
      <path d='M2.5 10h19M6.5 15h4' />
    </symbol>
    <symbol id='nlv-factory' viewBox='0 0 24 24'>
      <path d='M3 21V10l5 3V10l5 3V10l5 3V3h3v18zM7 17h2M12 17h2' />
    </symbol>
  </svg>
);

export const NlvIcon: React.FC<{
  name: string;
  size?: 'sm' | 'md';
  tone?: 'orange' | 'red';
  inline?: boolean;
}> = ({ name, size = 'md', tone = 'orange', inline = false }) => (
  <span
    className={`nlv-ico${size === 'sm' ? ' nlv-sm' : ''}${
      tone === 'red' ? ' nlv-red' : ''
    }${inline ? ' nlv-inline' : ''}`}
    aria-hidden='true'
  >
    <svg className='nlv-i' aria-hidden='true'>
      <use href={`#${name}`} />
    </svg>
  </span>
);

export const NlvBadge: React.FC<{ name: string }> = ({ name }) => (
  <i className='nlv-badge' aria-hidden='true'>
    <svg className='nlv-i' aria-hidden='true'>
      <use href={`#${name}`} />
    </svg>
  </i>
);

export const NlvHeroBg: React.FC<{ markup: string }> = ({ markup }) => (
  <>
    <div
      className='nlv-bg'
      aria-hidden='true'
      dangerouslySetInnerHTML={{ __html: markup }}
    />
    <div className='nlv-ov' aria-hidden='true' />
  </>
);
