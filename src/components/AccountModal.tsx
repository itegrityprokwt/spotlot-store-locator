import { useState } from 'react';
import { ArrowLeft, Wrench } from 'lucide-react';
import type { AuthUser } from '../types';
import type { AccountView } from './UserProfileMenu';

interface AccountModalProps {
  view: AccountView;
  authUser: AuthUser | null;
  onAuthSuccess: (user: AuthUser) => void;
  onSwitchView: (view: AccountView) => void;
  onUpdateUsername: (nextName: string) => void;
  onClose: () => void;
}

export function AccountModal({
  view,
  authUser,
  onAuthSuccess,
  onSwitchView,
  onUpdateUsername,
  onClose,
}: AccountModalProps) {
  const currentName = authUser?.username || 'test123';

  const [identifier, setIdentifier] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newUsername, setNewUsername] = useState(currentName);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !authPassword) {
      setFeedback({ kind: 'error', text: 'Please enter your email/username and password.' });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password: authPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: 'error', text: data?.error || 'Sign in failed.' });
        return;
      }
      onAuthSuccess(data.user as AuthUser);
      onClose();
    } catch {
      setFeedback({ kind: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername.trim() || !regEmail.trim() || !authPassword) {
      setFeedback({ kind: 'error', text: 'Please fill in username, email, and password.' });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: regUsername.trim(),
          email: regEmail.trim(),
          password: authPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: 'error', text: data?.error || 'Registration failed.' });
        return;
      }
      onAuthSuccess(data.user as AuthUser);
      onClose();
    } catch {
      setFeedback({ kind: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUsernameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newUsername.trim();
    if (!trimmed) {
      setFeedback({ kind: 'error', text: 'Please enter a new user name.' });
      return;
    }
    onUpdateUsername(trimmed);
    setFeedback({ kind: 'success', text: 'User name updated successfully.' });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      setFeedback({ kind: 'error', text: 'Please fill in all password fields.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ kind: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setFeedback({ kind: 'success', text: 'Password updated successfully.' });
  };

  return (
    <div className="account-overlay" role="dialog" aria-modal="true">
      <div className="account-overlay__top">
        <button
          type="button"
          className="account-overlay__back"
          onClick={onClose}
          aria-label="Back"
        >
          <ArrowLeft size={18} strokeWidth={2} />
          <span>Back</span>
        </button>
      </div>

      <div className="account-overlay__body">
        {view.type === 'signin' && (
          <form className="account-card" onSubmit={handleSignInSubmit}>
            <h2 className="account-card__title">Sign In</h2>
            <p className="account-card__subtitle">Sign in to your SpotLot account</p>

            <div className="account-field">
              <label className="account-field__label" htmlFor="signin-identifier">
                Email or User Name
              </label>
              <input
                id="signin-identifier"
                type="text"
                className="account-field__input"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Enter email or username"
              />
            </div>

            <div className="account-field">
              <label className="account-field__label" htmlFor="signin-password">
                Password
              </label>
              <input
                id="signin-password"
                type="password"
                className="account-field__input"
                value={authPassword}
                onChange={(e) => {
                  setAuthPassword(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Enter password"
              />
            </div>

            {feedback && (
              <p className={`account-feedback account-feedback--${feedback.kind}`}>
                {feedback.text}
              </p>
            )}

            <button type="submit" className="account-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Signing In…' : 'Sign In'}
            </button>

            <p className="account-switch-text">
              Don’t have an account?{' '}
              <button
                type="button"
                className="account-switch-link"
                onClick={() => {
                  setFeedback(null);
                  setAuthPassword('');
                  onSwitchView({ type: 'register' });
                }}
              >
                Register
              </button>
            </p>
          </form>
        )}

        {view.type === 'register' && (
          <form className="account-card" onSubmit={handleRegisterSubmit}>
            <h2 className="account-card__title">Create Account</h2>
            <p className="account-card__subtitle">Register a new SpotLot account</p>

            <div className="account-field">
              <label className="account-field__label" htmlFor="reg-username">
                User Name
              </label>
              <input
                id="reg-username"
                type="text"
                className="account-field__input"
                value={regUsername}
                onChange={(e) => {
                  setRegUsername(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Choose a username"
              />
            </div>

            <div className="account-field">
              <label className="account-field__label" htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                className="account-field__input"
                value={regEmail}
                onChange={(e) => {
                  setRegEmail(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Enter email address"
              />
            </div>

            <div className="account-field">
              <label className="account-field__label" htmlFor="reg-password">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                className="account-field__input"
                value={authPassword}
                onChange={(e) => {
                  setAuthPassword(e.target.value);
                  setFeedback(null);
                }}
                placeholder="At least 6 characters"
              />
            </div>

            {feedback && (
              <p className={`account-feedback account-feedback--${feedback.kind}`}>
                {feedback.text}
              </p>
            )}

            <button type="submit" className="account-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Creating Account…' : 'Register'}
            </button>

            <p className="account-switch-text">
              Already have an account?{' '}
              <button
                type="button"
                className="account-switch-link"
                onClick={() => {
                  setFeedback(null);
                  setAuthPassword('');
                  onSwitchView({ type: 'signin' });
                }}
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        {view.type === 'change-login-name' && (
          <form className="account-card" onSubmit={handleUsernameSubmit}>
            <h2 className="account-card__title">Change User Name</h2>
            <p className="account-card__subtitle">
              Update your username used throughout the application
            </p>

            <div className="account-field">
              <label className="account-field__label" htmlFor="current-username">
                Current User Name
              </label>
              <input
                id="current-username"
                type="text"
                className="account-field__input account-field__input--readonly"
                value={currentName}
                readOnly
              />
            </div>

            <div className="account-field">
              <label className="account-field__label" htmlFor="new-username">
                New User Name
              </label>
              <input
                id="new-username"
                type="text"
                className="account-field__input"
                value={newUsername}
                onChange={(e) => {
                  setNewUsername(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Enter new username"
              />
            </div>

            {feedback && (
              <p className={`account-feedback account-feedback--${feedback.kind}`}>
                {feedback.text}
              </p>
            )}

            <button type="submit" className="account-submit-btn">
              Update User Name
            </button>
          </form>
        )}

        {view.type === 'change-password' && (
          <form className="account-card" onSubmit={handlePasswordSubmit}>
            <h2 className="account-card__title">Change Password</h2>
            <p className="account-card__subtitle">
              Update your account password securely.
            </p>

            <div className="account-field">
              <label className="account-field__label" htmlFor="current-password">
                Current Password
              </label>
              <input
                id="current-password"
                type="password"
                className="account-field__input"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Enter current password"
              />
            </div>

            <div className="account-field">
              <label className="account-field__label" htmlFor="new-password">
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                className="account-field__input"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Enter new password"
              />
            </div>

            <div className="account-field">
              <label className="account-field__label" htmlFor="confirm-password">
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                className="account-field__input"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Confirm New Password"
              />
            </div>

            {feedback && (
              <p className={`account-feedback account-feedback--${feedback.kind}`}>
                {feedback.text}
              </p>
            )}

            <button type="submit" className="account-submit-btn">
              Update Password
            </button>
          </form>
        )}

        {view.type === 'wip' && (
          <div className="account-card account-card--wip">
            <div className="account-wip-icon" aria-hidden="true">
              <Wrench size={26} strokeWidth={1.9} />
            </div>
            <h2 className="account-card__title">{view.title}</h2>
            <p className="account-card__subtitle">
              Work in progress. This feature will be available soon.
            </p>
            <button type="button" className="account-submit-btn" onClick={onClose}>
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
