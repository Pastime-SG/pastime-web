import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../../../../util/testHelpers';
import { isLiveSite } from '../../../../../util/liveSite';
import { subscribeToNewsletter } from './mailchimp';

import NewsletterSignup from './NewsletterSignup';

jest.mock('./mailchimp', () => ({ subscribeToNewsletter: jest.fn() }));
jest.mock('../../../../../util/liveSite', () => ({ isLiveSite: jest.fn() }));

const { screen, userEvent, waitFor } = testingLibrary;

const fillAndSubmit = async () => {
  await userEvent.type(screen.getByLabelText('NewsletterSignup.firstNameLabel'), 'Ann');
  await userEvent.type(screen.getByLabelText('NewsletterSignup.emailLabel'), 'ann@yopmail.com');
  await userEvent.click(screen.getByRole('button', { name: 'NewsletterSignup.submit' }));
};

describe('NewsletterSignup', () => {
  beforeEach(() => jest.clearAllMocks());

  it("doesn't send signups outside the Live site", async () => {
    isLiveSite.mockReturnValue(false);
    render(<NewsletterSignup />);
    await fillAndSubmit();
    expect(subscribeToNewsletter).not.toHaveBeenCalled();
    expect(screen.getByText('FeatureUnavailable.message')).toBeInTheDocument();
  });

  it('sends signups on the Live site', async () => {
    subscribeToNewsletter.mockResolvedValue('success');
    isLiveSite.mockReturnValue(true);
    render(<NewsletterSignup />);
    await fillAndSubmit();
    expect(subscribeToNewsletter).toHaveBeenCalledWith({
      email: 'ann@yopmail.com',
      firstName: 'Ann',
    });
    await waitFor(() => expect(screen.getByText('NewsletterSignup.success')).toBeInTheDocument());
  });
});
