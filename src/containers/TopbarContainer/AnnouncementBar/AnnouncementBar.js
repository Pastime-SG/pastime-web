import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import classNames from 'classnames';

import { useIntl } from '../../../util/reactIntl';

import css from './AnnouncementBar.module.css';

// Announcements are set in Console > Content > Marketplace texts: AnnouncementBar.message1 to
// AnnouncementBar.message5, each with an optional AnnouncementBar.link1 to AnnouncementBar.link5
// (a path on the site such as /s?pub_categoryLevel1=pottery, or a full https:// address).
// Empty messages are left out; without any, the bar isn't shown.
const MAX_ANNOUNCEMENTS = 5;
const ROTATE_MS = 5000;

const textOf = (messages, key) => {
  const value = messages?.[key];
  return typeof value === 'string' ? value.trim() : '';
};

// Only paths on the site and http(s) addresses are used as links
const linkOf = (messages, key) => {
  const value = textOf(messages, key);
  if (value.startsWith('/') && !value.startsWith('//')) {
    return { internal: true, href: value };
  }
  return /^https?:\/\//i.test(value) ? { internal: false, href: value } : null;
};

/**
 * The announcements from the marketplace texts, in order.
 *
 * @param {Object} messages The marketplace texts (intl.messages)
 * @returns {Array<{ id: number, text: string, link: Object|null }>}
 */
export const getAnnouncements = messages =>
  Array.from({ length: MAX_ANNOUNCEMENTS }, (_, i) => i + 1)
    .map(n => ({
      id: n,
      text: textOf(messages, `AnnouncementBar.message${n}`),
      link: linkOf(messages, `AnnouncementBar.link${n}`),
    }))
    .filter(a => a.text);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

const AnnouncementContent = ({ announcement }) => {
  const { text, link } = announcement;
  if (!link) {
    return <span className={css.text}>{text}</span>;
  }
  return link.internal ? (
    <Link className={css.link} to={link.href}>
      {text}
    </Link>
  ) : (
    <a className={css.link} href={link.href} rel="noopener noreferrer">
      {text}
    </a>
  );
};

/**
 * A slim bar above the top bar with the marketplace's announcements. With more than one, they
 * change every few seconds (not while hovered or focused, nor with reduced motion) and have
 * previous / next buttons.
 *
 * @component
 * @returns {JSX.Element|null}
 */
const AnnouncementBar = () => {
  const intl = useIntl();
  const announcements = getAnnouncements(intl.messages);
  const count = announcements.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (count < 2 || paused || prefersReducedMotion()) {
      return undefined;
    }
    const timer = setInterval(() => setIndex(i => (i + 1) % count), ROTATE_MS);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (count === 0) {
    return null;
  }

  const current = announcements[index % count];
  const showArrows = count > 1;
  const move = step => setIndex(i => (i + step + count) % count);

  return (
    <div
      className={css.root}
      role="region"
      aria-label={intl.formatMessage({ id: 'AnnouncementBar.label' })}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {showArrows ? (
        <button
          type="button"
          className={css.arrow}
          onClick={() => move(-1)}
          aria-label={intl.formatMessage({ id: 'AnnouncementBar.previous' })}
        >
          ‹
        </button>
      ) : null}
      <p className={css.message} aria-live={paused ? 'polite' : 'off'}>
        <span key={current.id} className={classNames(css.slide, { [css.fade]: showArrows })}>
          <AnnouncementContent announcement={current} />
        </span>
      </p>
      {showArrows ? (
        <button
          type="button"
          className={css.arrow}
          onClick={() => move(1)}
          aria-label={intl.formatMessage({ id: 'AnnouncementBar.next' })}
        >
          ›
        </button>
      ) : null}
    </div>
  );
};

export default AnnouncementBar;
