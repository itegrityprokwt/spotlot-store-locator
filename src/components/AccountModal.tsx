import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Upload, Wrench } from 'lucide-react';
import type { AuthUser } from '../types';
import type { AccountView } from './UserProfileMenu';

interface AccountModalProps {
  view: AccountView;
  authUser: AuthUser | null;
  onAuthSuccess: (user: AuthUser) => void;
  onVendorSuccess: (shopName: string) => void;
  onSwitchView: (view: AccountView) => void;
  onUpdateUsername: (nextName: string) => void;
  onClose: () => void;
}

export function AccountModal({
  view,
  authUser,
  onAuthSuccess,
  onVendorSuccess,
  onSwitchView,
  onUpdateUsername,
  onClose,
}: AccountModalProps) {
  const currentName = authUser?.username || 'test123';

  const [identifier, setIdentifier] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  useEffect(() => {
    const handlePageShow = () => {
      setIsSubmitting(false);
      setIsGoogleSubmitting(false);
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const [newUsername, setNewUsername] = useState(currentName);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [vendorEmail, setVendorEmail] = useState(authUser?.email || '');
  const [mobileNo, setMobileNo] = useState('');
  const [branchType, setBranchType] = useState('Main Branch');
  const [ibanNumber, setIbanNumber] = useState('');
  const [commercialDocName, setCommercialDocName] = useState('');
  const [vendorAddress, setVendorAddress] = useState('');
  const ibanFileRef = useRef<HTMLInputElement | null>(null);
  const commercialFileRef = useRef<HTMLInputElement | null>(null);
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
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password: authPassword,
        }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: 'error', text: data?.error || 'Sign in failed.' });
        return;
      }
      onAuthSuccess(data.user as AuthUser);
      onClose();
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setFeedback({
          kind: 'error',
          text: 'Network is slow and the request timed out. Please try again.',
        });
      } else {
        setFeedback({ kind: 'error', text: 'Network error. Please try again.' });
      }
    } finally {
      window.clearTimeout(timeoutId);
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
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: regUsername.trim(),
          email: regEmail.trim(),
          password: authPassword,
        }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: 'error', text: data?.error || 'Registration failed.' });
        return;
      }
      onAuthSuccess(data.user as AuthUser);
      onClose();
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setFeedback({
          kind: 'error',
          text: 'Network is slow and the request timed out. Please try again.',
        });
      } else {
        setFeedback({ kind: 'error', text: 'Network error. Please try again.' });
      }
    } finally {
      window.clearTimeout(timeoutId);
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

  const handleVendorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !companyName.trim() ||
      !vendorEmail.trim() ||
      !mobileNo.trim() ||
      !branchType.trim() ||
      !vendorAddress.trim()
    ) {
      setFeedback({
        kind: 'error',
        text: 'Please fill in Company Name, Email, Mobile No, Branch, and Address.',
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/vendor/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: authUser?.id || null,
          companyName: companyName.trim(),
          shopName: companyName.trim(),
          email: vendorEmail.trim(),
          mobileNo: mobileNo.trim(),
          branchType: branchType.trim(),
          ibanNumber: ibanNumber.trim(),
          commercialRegistrationDoc: commercialDocName,
          address: vendorAddress.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: 'error', text: data?.error || 'Vendor registration failed.' });
        return;
      }
      onVendorSuccess(companyName.trim());
      onClose();
    } catch {
      setFeedback({ kind: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleContinue = async () => {
    if (isGoogleSubmitting || isSubmitting) return;
    setIsGoogleSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/auth/google?check=1');
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.enabled) {
        setFeedback({
          kind: 'error',
          text:
            data?.error ||
            'Google Sign-In is not enabled in Supabase yet. Please register or sign in with your email and password.',
        });
        setIsGoogleSubmitting(false);
        return;
      }
      const redirectTo = window.location.origin;
      window.location.href = `/api/auth/google?redirectTo=${encodeURIComponent(redirectTo)}`;
    } catch {
      setFeedback({
        kind: 'error',
        text: 'Could not reach Google Sign-In. Please try again.',
      });
      setIsGoogleSubmitting(false);
    }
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
          <form className="account-card account-card--auth" onSubmit={handleSignInSubmit}>
            <div className="account-card__logo-wrap">
              <img
                src="/spotlot-logo.png"
                alt="SpotLot"
                className="account-card__logo"
              />
            </div>
            <h2 className="account-card__title">Welcome back</h2>
            <p className="account-card__subtitle">Sign in to your SpotLot account</p>

            <button
              type="button"
              className="account-google-btn"
              onClick={handleGoogleContinue}
              disabled={isGoogleSubmitting || isSubmitting}
            >
              {isGoogleSubmitting ? (
                <>
                  <Loader2 size={16} className="aman-spin" />
                  <span>Connecting to Google…</span>
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="account-divider">
              <span>or</span>
            </div>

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
              <div className="account-password-wrap">
                <input
                  id="signin-password"
                  type={showAuthPassword ? 'text' : 'password'}
                  className="account-field__input account-password-wrap__input"
                  value={authPassword}
                  onChange={(e) => {
                    setAuthPassword(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  className="account-password-toggle"
                  onClick={() => setShowAuthPassword((prev) => !prev)}
                  aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                  title={showAuthPassword ? 'Hide password' : 'Show password'}
                >
                  {showAuthPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {feedback && (
              <p className={`account-feedback account-feedback--${feedback.kind}`}>
                {feedback.text}
              </p>
            )}

            <button type="submit" className="account-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="aman-spin" />
                  <span>Signing In…</span>
                </>
              ) : (
                'Sign In'
              )}
            </button>

            <button
              type="button"
              className="account-google-btn"
              disabled={isSubmitting}
              onClick={() => {
                setIdentifier('demo@spotlot.com');
                setAuthPassword('demo1234');
                setFeedback(null);
                onAuthSuccess({
                  id: 'demo-user',
                  username: 'demo',
                  email: 'demo@spotlot.com',
                  role: 'Vendor',
                });
                onClose();
              }}
            >
              <span>Demo User Login (demo@spotlot.com / demo1234)</span>
            </button>

            <p className="account-switch-text">
              Don’t have an account?{' '}
              <button
                type="button"
                className="account-switch-link"
                onClick={() => {
                  setFeedback(null);
                  setAuthPassword('');
                  setShowAuthPassword(false);
                  setIsSubmitting(false);
                  setIsGoogleSubmitting(false);
                  onSwitchView({ type: 'register' });
                }}
              >
                Register
              </button>
            </p>
          </form>
        )}

        {view.type === 'register' && (
          <form className="account-card account-card--auth" onSubmit={handleRegisterSubmit}>
            <div className="account-card__logo-wrap">
              <img
                src="/spotlot-logo.png"
                alt="SpotLot"
                className="account-card__logo"
              />
            </div>
            <h2 className="account-card__title">Create your account</h2>
            <p className="account-card__subtitle">Register a new SpotLot account</p>

            <button
              type="button"
              className="account-google-btn"
              onClick={handleGoogleContinue}
              disabled={isGoogleSubmitting || isSubmitting}
            >
              {isGoogleSubmitting ? (
                <>
                  <Loader2 size={16} className="aman-spin" />
                  <span>Connecting to Google…</span>
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="account-divider">
              <span>or</span>
            </div>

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
              <div className="account-password-wrap">
                <input
                  id="reg-password"
                  type={showAuthPassword ? 'text' : 'password'}
                  className="account-field__input account-password-wrap__input"
                  value={authPassword}
                  onChange={(e) => {
                    setAuthPassword(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  className="account-password-toggle"
                  onClick={() => setShowAuthPassword((prev) => !prev)}
                  aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                  title={showAuthPassword ? 'Hide password' : 'Show password'}
                >
                  {showAuthPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {feedback && (
              <p className={`account-feedback account-feedback--${feedback.kind}`}>
                {feedback.text}
              </p>
            )}

            <button type="submit" className="account-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="aman-spin" />
                  <span>Creating Account…</span>
                </>
              ) : (
                'Register'
              )}
            </button>

            <p className="account-switch-text">
              Already have an account?{' '}
              <button
                type="button"
                className="account-switch-link"
                onClick={() => {
                  setFeedback(null);
                  setAuthPassword('');
                  setShowAuthPassword(false);
                  setIsSubmitting(false);
                  setIsGoogleSubmitting(false);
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
              <div className="account-password-wrap">
                <input
                  id="current-password"
                  type={showCurrentPassword ? 'text' : 'password'}
                  className="account-field__input account-password-wrap__input"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Enter current password"
                />
                <button
                  type="button"
                  className="account-password-toggle"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                >
                  {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="account-field">
              <label className="account-field__label" htmlFor="new-password">
                New Password
              </label>
              <div className="account-password-wrap">
                <input
                  id="new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  className="account-field__input account-password-wrap__input"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  className="account-password-toggle"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                >
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="account-field">
              <label className="account-field__label" htmlFor="confirm-password">
                Confirm New Password
              </label>
              <div className="account-password-wrap">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="account-field__input account-password-wrap__input"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Confirm New Password"
                />
                <button
                  type="button"
                  className="account-password-toggle"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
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

        {view.type === 'register-vendor' && authUser?.role === 'Vendor' && (
          <div className="vendor-approved-card">
            <h2 className="vendor-approved-card__title">Vendor Registration</h2>
            <p className="vendor-approved-card__text">
              Your vendor account has been approved.
            </p>
          </div>
        )}

        {view.type === 'register-vendor' && authUser?.role !== 'Vendor' && (
          <form className="account-card account-card--wide" onSubmit={handleVendorSubmit}>
            <h2 className="account-card__title">Register as Vendor</h2>
            <p className="account-card__subtitle">
              Complete the form below to register your store
            </p>

            <div className="vendor-form-grid">
              <div className="account-field">
                <label className="account-field__label" htmlFor="vendor-company-name">
                  Company Name
                </label>
                <input
                  id="vendor-company-name"
                  type="text"
                  className="account-field__input"
                  value={companyName}
                  onChange={(e) => {
                    setCompanyName(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Company Name"
                />
              </div>

              <div className="account-field">
                <label className="account-field__label" htmlFor="vendor-email">
                  Email
                </label>
                <input
                  id="vendor-email"
                  type="email"
                  className="account-field__input"
                  value={vendorEmail}
                  onChange={(e) => {
                    setVendorEmail(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Email"
                />
              </div>

              <div className="account-field">
                <label className="account-field__label" htmlFor="vendor-mobile">
                  Mobile No
                </label>
                <input
                  id="vendor-mobile"
                  type="tel"
                  className="account-field__input"
                  value={mobileNo}
                  onChange={(e) => {
                    setMobileNo(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Mobile No"
                />
              </div>

              <div className="account-field">
                <label className="account-field__label" htmlFor="vendor-branch-type">
                  Branch
                </label>
                <input
                  id="vendor-branch-type"
                  type="text"
                  className="account-field__input"
                  value={branchType}
                  onChange={(e) => {
                    setBranchType(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Main Branch"
                />
              </div>

              <div className="account-field">
                <label className="account-field__label" htmlFor="vendor-iban">
                  IBAN Number
                </label>
                <div className="vendor-upload-row">
                  <input
                    id="vendor-iban"
                    type="text"
                    className="account-field__input vendor-upload-row__input"
                    value={ibanNumber}
                    onChange={(e) => setIbanNumber(e.target.value)}
                    placeholder="IBAN Number"
                  />
                  <input
                    ref={ibanFileRef}
                    type="file"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && !ibanNumber) {
                        setIbanNumber(file.name);
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="vendor-upload-btn"
                    onClick={() => ibanFileRef.current?.click()}
                    aria-label="Upload IBAN document"
                    title="Upload IBAN document"
                  >
                    <Upload size={16} />
                  </button>
                </div>
              </div>

              <div className="account-field">
                <label className="account-field__label" htmlFor="vendor-cr">
                  Commercial Registration
                </label>
                <div className="vendor-upload-row">
                  <input
                    id="vendor-cr"
                    type="text"
                    className="account-field__input account-field__input--readonly vendor-upload-row__input"
                    value={commercialDocName}
                    placeholder="Commercial Registration Docu"
                    readOnly
                  />
                  <input
                    ref={commercialFileRef}
                    type="file"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setCommercialDocName(file.name);
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="vendor-upload-btn"
                    onClick={() => commercialFileRef.current?.click()}
                    aria-label="Upload commercial registration document"
                    title="Upload commercial registration"
                  >
                    <Upload size={16} />
                  </button>
                </div>
              </div>
            </div>

            <div className="account-field">
              <label className="account-field__label" htmlFor="vendor-address">
                Address
              </label>
              <textarea
                id="vendor-address"
                className="account-field__textarea"
                value={vendorAddress}
                onChange={(e) => {
                  setVendorAddress(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Address"
                rows={3}
              />
            </div>

            {feedback && (
              <p className={`account-feedback account-feedback--${feedback.kind}`}>
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              className="account-submit-btn account-submit-btn--green"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Registering Vendor…' : 'Register Vendor'}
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
