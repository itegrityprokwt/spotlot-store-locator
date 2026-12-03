import { useState } from 'react';
import { ArrowLeft, Wrench } from 'lucide-react';
import type { AccountView } from './UserProfileMenu';

interface AccountModalProps {
  view: AccountView;
  username: string;
  onUpdateUsername: (nextName: string) => void;
  onClose: () => void;
}

export function AccountModal({
  view,
  username,
  onUpdateUsername,
  onClose,
}: AccountModalProps) {
  const [newUsername, setNewUsername] = useState(username);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );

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
                value={username}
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
