import { useEffect, useRef, useState } from 'react';
import { User, Store, AtSign, KeyRound, Globe, LogIn, UserPlus } from 'lucide-react';
import type { AuthUser } from '../types';

export type AccountView =
  | { type: 'signin' }
  | { type: 'register' }
  | { type: 'register-vendor' }
  | { type: 'my-profile' }
  | { type: 'change-login-name' }
  | { type: 'change-password' }
  | { type: 'wip'; title: string };

interface UserProfileMenuProps {
  authUser: AuthUser | null;
  buttonClassName: string;
  onSelectView: (view: AccountView) => void;
  onLogout: () => void;
}

export function UserProfileMenu({
  authUser,
  buttonClassName,
  onSelectView,
  onLogout,
}: UserProfileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleItemClick = (view: AccountView) => {
    setIsOpen(false);
    onSelectView(view);
  };

  return (
    <div className="profile-menu-wrap" ref={containerRef}>
      <button
        type="button"
        className={buttonClassName}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="User profile"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        title="User profile"
      >
        <User size={20} strokeWidth={2} />
      </button>

      {isOpen && (
        <div className="profile-dropdown" role="menu" aria-label="Account menu">
          <div className="profile-dropdown__header">
            <div className="profile-dropdown__avatar" aria-hidden="true">
              <User size={18} strokeWidth={2} />
            </div>
            <div className="profile-dropdown__user">
              <span className="profile-dropdown__name">
                {authUser ? authUser.username : 'Guest'}
              </span>
              <span className="profile-dropdown__email">
                {authUser ? authUser.email : 'Sign in to your account'}
              </span>
            </div>
            {authUser && <span className="profile-dropdown__badge">{authUser.role}</span>}
          </div>

          <div className="profile-dropdown__list">
            {!authUser && (
              <>
                <button
                  type="button"
                  role="menuitem"
                  className="profile-dropdown__item"
                  onClick={() => handleItemClick({ type: 'signin' })}
                >
                  <LogIn size={16} strokeWidth={1.9} />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="profile-dropdown__item"
                  onClick={() => handleItemClick({ type: 'register' })}
                >
                  <UserPlus size={16} strokeWidth={1.9} />
                  <span>Register</span>
                </button>
              </>
            )}

            {authUser && (
              <>
                <button
                  type="button"
                  role="menuitem"
                  className="profile-dropdown__item"
                  onClick={() => handleItemClick({ type: 'my-profile' })}
                >
                  <User size={16} strokeWidth={1.9} />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="profile-dropdown__item"
                  onClick={() => handleItemClick({ type: 'wip', title: 'My Orders' })}
                >
                  <Store size={16} strokeWidth={1.9} />
                  <span>My Orders</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="profile-dropdown__item"
                  onClick={() => handleItemClick({ type: 'change-login-name' })}
                >
                  <AtSign size={16} strokeWidth={1.9} />
                  <span>Change Login Name</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="profile-dropdown__item"
                  onClick={() => handleItemClick({ type: 'change-password' })}
                >
                  <KeyRound size={16} strokeWidth={1.9} />
                  <span>Change Password</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="profile-dropdown__item"
                  onClick={() => handleItemClick({ type: 'register-vendor' })}
                >
                  <Store size={16} strokeWidth={1.9} />
                  <span>Register as Vendor</span>
                </button>
              </>
            )}

            <button
              type="button"
              role="menuitem"
              className="profile-dropdown__item profile-dropdown__item--split"
              onClick={() => handleItemClick({ type: 'wip', title: 'Language' })}
            >
              <span className="profile-dropdown__item-left">
                <Globe size={16} strokeWidth={1.9} />
                <span>Language</span>
              </span>
              <span className="profile-dropdown__lang-pill">English 🇺🇸</span>
            </button>
          </div>

          {authUser && (
            <div className="profile-dropdown__footer">
              <button
                type="button"
                className="profile-dropdown__logout"
                onClick={() => {
                  setIsOpen(false);
                  onLogout();
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
