import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../../util/testHelpers';

import AnnouncementBar, { getAnnouncements } from './AnnouncementBar';

const { screen, userEvent } = testingLibrary;

describe('AnnouncementBar', () => {
  it('takes the filled messages in order, with safe links only', () => {
    const announcements = getAnnouncements({
      'AnnouncementBar.message1': 'Christmas workshops are open',
      'AnnouncementBar.link1': '/s?pub_seasonal=christmas',
      'AnnouncementBar.message2': '  ',
      'AnnouncementBar.message3': 'Follow us',
      'AnnouncementBar.link3': 'https://instagram.com/pastime',
      'AnnouncementBar.message4': 'No link',
      'AnnouncementBar.link4': 'javascript:alert(1)',
    });
    expect(announcements.map(a => a.text)).toEqual([
      'Christmas workshops are open',
      'Follow us',
      'No link',
    ]);
    expect(announcements[0].link).toEqual({ internal: true, href: '/s?pub_seasonal=christmas' });
    expect(announcements[1].link).toEqual({
      internal: false,
      href: 'https://instagram.com/pastime',
    });
    expect(announcements[2].link).toBeNull();
  });

  it('is not shown without messages', () => {
    const { container } = render(<AnnouncementBar />, {
      messages: { 'AnnouncementBar.message1': '' },
    });
    expect(container).toBeEmptyDOMElement();
  });

  it('shows one message without arrows', () => {
    render(<AnnouncementBar />, {
      messages: { 'AnnouncementBar.message1': 'Christmas workshops are open' },
    });
    expect(screen.getByText('Christmas workshops are open')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('moves between messages with the arrows', async () => {
    render(<AnnouncementBar />, {
      messages: {
        'AnnouncementBar.message1': 'First',
        'AnnouncementBar.message2': 'Second',
      },
    });
    expect(screen.getByText('First')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'AnnouncementBar.next' }));
    expect(screen.getByText('Second')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'AnnouncementBar.previous' }));
    expect(screen.getByText('First')).toBeInTheDocument();
  });
});
