/**
 * Next.js UserButton Component
 * SSR-compatible user button with dropdown menu
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../providers/AuthProvider.js';
import { useRouter } from 'next/navigation';
import { useStyles, defaultTheme, type SimpleTheme } from 'oneauth-shared';
import type { UserButtonProps as BaseUserButtonProps } from 'oneauth-shared';
import { SettingsModal } from './SettingsModal.js';

export interface NextUserButtonProps extends BaseUserButtonProps {
  /** Use Next.js router for navigation */
  useNextRouter?: boolean;
  /** Redirect path after logout */
  afterSignOutUrl?: string;
  theme?: SimpleTheme;
  className?: string;
  showEmail?: boolean;
  showAvatar?: boolean;
  avatarSize?: number;
  dropdownPosition?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
  onProfileClick?: () => void;
  onSettingsClick?: () => void;
}

/**
 * The `<UserButton>` component displays the current user's avatar and provides a dropdown menu with user actions.
 * Optimized for Next.js with SSR support.
 */
export function UserButton({
  theme = defaultTheme,
  className = '',
  showEmail = true,
  showAvatar = true,
  avatarSize = 32,
  dropdownPosition = 'bottom-right',
  onProfileClick,
  onSettingsClick,
  userName,
  onLogout,
  useNextRouter = true,
  afterSignOutUrl,
}: NextUserButtonProps) {
  const { user, logout, isAuthenticated } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const styles = useStyles({
    button: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: `${avatarSize}px`,
      height: `${avatarSize}px`,
      marginBottom: `5px`,
      border: 'none',
      borderRadius: '50%',
      backgroundColor: '#3b82f6',
      color: '#ffffff',
      cursor: 'pointer',
      transition: 'all 0.15s ease',
      position: 'relative',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      ':hover': {
        transform: 'scale(1.05)',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      },
    },
    avatarText: {
      fontSize: `${Math.floor(avatarSize / 2.2)}px`,
      fontWeight: '600',
      color: '#ffffff',
      textTransform: 'uppercase',
    },
    avatarImage: {
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      objectFit: 'cover',
    },
    dropdown: {
      position: 'absolute',
      // top: dropdownPosition.includes('top') ? 'auto' : 'calc(100% + 8px)',
      // bottom: dropdownPosition.includes('top') ? 'calc(100% + 8px)' : 'auto',
      left: dropdownPosition.includes('left') ? '0' : 'auto',
      right: dropdownPosition.includes('right') ? '0' : 'auto',
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      minWidth: '280px',
      zIndex: '1000',
      opacity: isOpen ? '1' : '0',
      visibility: isOpen ? 'visible' : 'hidden',
      transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(-8px) scale(0.95)',
      transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
      overflow: 'hidden',
      transformOrigin: dropdownPosition.includes('right') ? 'top right' : 'top left',
    },
    dropdownHeader: {
      padding: '16px',
      borderBottom: '1px solid #f3f4f6',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    dropdownAvatar: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      backgroundColor: '#3b82f6',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      flexShrink: '0',
    },
    dropdownUserInfo: {
      display: 'flex',
      flexDirection: 'column',
      minWidth: '0',
      flex: '1',
    },
    dropdownUserName: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#111827',
      lineHeight: '1.25',
      margin: '0',
    },
    dropdownUserEmail: {
      fontSize: '12px',
      color: '#6b7280',
      lineHeight: '1.25',
      margin: '4px 0 0 0',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    dropdownItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 16px',
      border: 'none',
      background: 'none',
      color: '#374151',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      width: '100%',
      textAlign: 'left',
      transition: 'background-color 0.15s ease',
      ':hover': {
        backgroundColor: '#f9fafb',
      },
    },
    dropdownItemIcon: {
      width: '16px',
      height: '16px',
      color: '#6b7280',
      flexShrink: '0',
    },
    dropdownFooter: {
      padding: '12px 16px',
      borderTop: '1px solid #f3f4f6',
      textAlign: 'center',
      fontSize: '12px',
      color: '#9ca3af',
    },
    container: {
      position: 'relative',
      display: 'inline-block',
    },
  }, theme);

  // Don't render if user is not authenticated
  if (!isAuthenticated || !user) {
    return null;
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        buttonRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const getInitials = (name?: string, email?: string) => {
    if (name) {
      return name
        .split(' ')
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    if (email) {
      return email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const handleSignOut = async () => {
    setIsOpen(false);
    try {
      if (onLogout) {
        onLogout();
      } else {
        await logout();
        
        if (afterSignOutUrl) {
          if (useNextRouter && router) {
            router.push(afterSignOutUrl);
          } else if (typeof window !== 'undefined') {
            window.location.href = afterSignOutUrl;
          }
        }
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const displayName = userName || user.name || user.email || 'User';

  return (
    <div className={styles.container}>
      <button
        ref={buttonRef}
        className={`${styles.button} ${className}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {user.picture ? (
          <img
            src={user.picture}
            alt={displayName}
            className={styles.avatarImage}
          />
        ) : (
          <span className={styles.avatarText}>
            {getInitials(user.name, user.email)}
          </span>
        )}
      </button>

      <div ref={dropdownRef} className={styles.dropdown}>
        {/* User Info Header */}
        <div className={styles.dropdownHeader}>
          <div className={styles.dropdownAvatar}>
            {user.picture ? (
              <img
                src={user.picture}
                alt={displayName}
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              getInitials(user.name, user.email)
            )}
          </div>
          <div className={styles.dropdownUserInfo}>
            <h3 className={styles.dropdownUserName}>
              {user.name || user.email?.split('@')[0] || 'User'}
            </h3>
            {showEmail && user.email && (
              <p className={styles.dropdownUserEmail}>
                {user.email}
              </p>
            )}
          </div>
        </div>

        {/* Menu Items */}
        <div>
          <button 
            className={styles.dropdownItem} 
            onClick={onSettingsClick || (() => {
              setIsOpen(false);
              setIsSettingsOpen(true);
            })}
          >
            <svg className={styles.dropdownItemIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </button>

          <button className={styles.dropdownItem} onClick={handleSignOut}>
            <svg className={styles.dropdownItemIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign out
          </button>
        </div>

        {/* Footer */}
        <div className={styles.dropdownFooter}>
          Secured by <strong>OneAuth</strong>
        </div>
      </div>
      
      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
      />
    </div>
  );
}

UserButton.displayName = 'UserButton';