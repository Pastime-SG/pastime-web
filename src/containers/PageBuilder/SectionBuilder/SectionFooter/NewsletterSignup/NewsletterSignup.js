import React, { useState } from 'react';
import classNames from 'classnames';

import { useConfiguration } from '../../../../../context/configurationContext';
import { FormattedMessage, useIntl } from '../../../../../util/reactIntl';
import { isLiveSite } from '../../../../../util/liveSite';

import { PrimaryButton } from '../../../../../components';

import { subscribeToNewsletter } from './mailchimp';
import css from './NewsletterSignup.module.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RESULT_MESSAGE_IDS = {
  unavailable: 'FeatureUnavailable.message',
  success: 'NewsletterSignup.success',
  'already-subscribed': 'NewsletterSignup.alreadySubscribed',
  error: 'NewsletterSignup.error',
};

/**
 * Newsletter signup in the footer: first name and email, sent to Pastime's Mailchimp audience.
 * Only the Live site sends signups: elsewhere (dev, local) the form is shown, but submitting it
 * says the feature isn't available, so that test data stays out of the client's audience.
 *
 * @component
 * @param {Object} props
 * @param {string} [props.className]
 * @returns {JSX.Element}
 */
const NewsletterSignup = props => {
  const { className } = props;
  const intl = useIntl();
  const config = useConfiguration();
  const isLive = isLiveSite(config.marketplaceRootURL);
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [validationError, setValidationError] = useState(null);
  const [inProgress, setInProgress] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = e => {
    e.preventDefault();
    if (inProgress) {
      return;
    }
    const trimmedName = firstName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedName) {
      setValidationError('NewsletterSignup.firstNameRequired');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setValidationError('NewsletterSignup.invalidEmail');
      return;
    }
    setValidationError(null);
    if (!isLive) {
      setResult('unavailable');
      return;
    }
    setResult(null);
    setInProgress(true);
    subscribeToNewsletter({ email: trimmedEmail, firstName: trimmedName }).then(r => {
      setInProgress(false);
      setResult(r);
      if (r === 'success') {
        setFirstName('');
        setEmail('');
      }
    });
  };

  const messageId = validationError || (result ? RESULT_MESSAGE_IDS[result] : null);
  const isError = !!validationError || result === 'error' || result === 'unavailable';

  return (
    <div className={classNames(css.root, className)}>
      <h2 className={css.title}>
        <FormattedMessage id="NewsletterSignup.title" />
      </h2>
      <form className={css.form} onSubmit={handleSubmit} noValidate>
        <label className={css.field}>
          <span className={css.label}>
            <FormattedMessage id="NewsletterSignup.firstNameLabel" />
          </span>
          <input
            className={css.input}
            type="text"
            name="FNAME"
            autoComplete="given-name"
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
            maxLength={100}
          />
        </label>
        <label className={css.field}>
          <span className={css.label}>
            <FormattedMessage id="NewsletterSignup.emailLabel" />
          </span>
          <input
            className={css.input}
            type="email"
            name="EMAIL"
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            maxLength={254}
          />
        </label>
        <PrimaryButton className={css.submit} type="submit" inProgress={inProgress}>
          {intl.formatMessage({ id: 'NewsletterSignup.submit' })}
        </PrimaryButton>
      </form>
      <p
        className={classNames(css.message, { [css.error]: isError })}
        role={isError ? 'alert' : 'status'}
      >
        {messageId ? <FormattedMessage id={messageId} /> : null}
      </p>
    </div>
  );
};

export default NewsletterSignup;
