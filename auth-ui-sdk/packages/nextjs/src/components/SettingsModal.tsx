/**
 * Next.js SettingsModal Component  
 * SSR-compatible settings modal with account management features
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../providers/AuthProvider.js';
import { 
  useStyles, 
  defaultTheme, 
  type SimpleTheme
} from 'oneauth-shared';
import type { User } from 'oneauth-shared';
import { PasswordStrengthIndicator } from './PasswordStrengthIndicator.js';

export interface SettingsModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback when modal closes */
  onClose: () => void;
  /** Theme configuration */
  theme?: SimpleTheme;
  /** App name to display */
  appName?: string;
  /** Initial tab to show */
  initialTab?: 'profile' | 'security';
  /** Show/hide security tab */
  showSecurityTab?: boolean;
}

type TabType = 'profile' | 'security';

/**
 * NextJS-specific SettingsModal component for account management
 */
export function SettingsModal({
  isOpen,
  onClose,
  theme = defaultTheme,
  appName = "OneAuth App",
  initialTab = "profile",
  showSecurityTab = true
}: SettingsModalProps) {
  const { user, client, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  const styles = useStyles({
    overlay: {
      position: 'fixed' as const,
      top: '0',
      left: '0',
      right: '0',
      bottom: '0',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: '9999',
      opacity: isOpen ? '1' : '0',
      visibility: isOpen ? 'visible' as const : 'hidden' as const,
      transition: 'all 0.2s ease',
    },
    modal: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      width: '90vw',
      maxWidth: '900px',
      height: '80vh',
      maxHeight: '700px',
      display: 'flex',
      overflow: 'hidden',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      transform: isOpen ? 'scale(1)' : 'scale(0.95)',
      transition: 'transform 0.2s ease',
      position: 'relative' as const,
    },
    sidebar: {
      width: '280px',
      backgroundColor: '#f9fafb',
      borderRight: '1px solid #e5e7eb',
      display: 'flex',
      flexDirection: 'column' as const,
      padding: '32px 0 24px 0',
    },
    sidebarTitle: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#111827',
      margin: '0 0 8px 32px',
      lineHeight: '1.2',
    },
    sidebarSubtitle: {
      fontSize: '14px',
      color: '#6b7280',
      margin: '0 0 32px 32px',
      lineHeight: '1.4',
    },
    tabList: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '4px',
      padding: '0 16px',
    },
    tab: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 16px',
      borderRadius: '8px',
      border: 'none',
      background: 'none',
      color: '#6b7280',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      textAlign: 'left' as const,
      width: '100%',
      transition: 'all 0.15s ease',
      ':hover': {
        backgroundColor: '#e5e7eb',
        color: '#374151',
      },
    },
    activeTab: {
      backgroundColor: '#e5e7eb',
      color: '#111827',
      fontWeight: '600',
    },
    tabIcon: {
      width: '20px',
      height: '20px',
      flexShrink: '0' as const,
    },
    content: {
      flex: '1',
      display: 'flex',
      flexDirection: 'column' as const,
      overflow: 'hidden',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '24px 32px 0 32px',
      borderBottom: '1px solid #f3f4f6',
      paddingBottom: '24px',
      marginBottom: '32px',
    },
    title: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#111827',
      margin: '0',
    },
    closeButton: {
      width: '32px',
      height: '32px',
      borderRadius: '6px',
      border: 'none',
      backgroundColor: '#f3f4f6',
      color: '#6b7280',
      fontSize: '18px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.15s ease',
      ':hover': {
        backgroundColor: '#e5e7eb',
        color: '#374151',
      },
    },
    scrollContent: {
      flex: '1',
      overflowY: 'auto' as const,
      padding: '0 32px 32px 32px',
    },
    profileSection: {
      marginBottom: '32px',
    },
    profileHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      marginBottom: '24px',
    },
    avatar: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      backgroundColor: '#3b82f6',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '24px',
      fontWeight: '600',
      color: '#ffffff',
      flexShrink: '0' as const,
    },
    avatarImage: {
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      objectFit: 'cover' as const,
    },
    profileInfo: {
      flex: '1',
    },
    profileName: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#111827',
      margin: '0 0 4px 0',
    },
    profileEmail: {
      fontSize: '14px',
      color: '#6b7280',
      margin: '0',
    },
    updateButton: {
      padding: '8px 16px',
      backgroundColor: '#3b82f6',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.15s ease',
      ':hover': {
        backgroundColor: '#2563eb',
      },
      ':disabled': {
        backgroundColor: '#9ca3af',
        cursor: 'not-allowed',
      },
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#111827',
      margin: '0 0 16px 0',
    },
    inputGroup: {
      marginBottom: '24px',
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '6px',
    },
    input: {
      width: '100%',
      padding: '12px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: '#ffffff',
      boxSizing: 'border-box' as const,
      transition: 'border-color 0.15s ease',
      ':focus': {
        outline: 'none',
        borderColor: '#3b82f6',
        boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
      },
    },
    emailItem: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 0',
      borderBottom: '1px solid #f3f4f6',
    },
    emailInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    primaryBadge: {
      backgroundColor: '#dcfdf7',
      color: '#065f46',
      fontSize: '12px',
      fontWeight: '500',
      padding: '2px 8px',
      borderRadius: '12px',
    },
    addButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '12px 0',
      border: 'none',
      background: 'none',
      color: '#3b82f6',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'color 0.15s ease',
      ':hover': {
        color: '#2563eb',
      },
    },
    connectedAccount: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 0',
      borderBottom: '1px solid #f3f4f6',
    },
    providerIcon: {
      width: '24px',
      height: '24px',
      borderRadius: '4px',
    },
    successMessage: {
      backgroundColor: '#dcfdf7',
      color: '#065f46',
      padding: '12px',
      borderRadius: '8px',
      fontSize: '14px',
      marginBottom: '16px',
    },
    errorMessage: {
      backgroundColor: '#fef2f2',
      color: '#dc2626',
      padding: '12px',
      borderRadius: '8px',
      fontSize: '14px',
      marginBottom: '16px',
    },
    footer: {
      padding: '16px 32px',
      borderTop: '1px solid #f3f4f6',
      textAlign: 'center' as const,
      fontSize: '12px',
      color: '#9ca3af',
    },
  }, theme);


  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Handle focus management
  useEffect(() => {
    if (!isOpen || !modalRef.current) return;

    const focusableElements = modalRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement?.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement?.focus();
            e.preventDefault();
          }
        }
      }
    };

    firstElement?.focus();
    document.addEventListener('keydown', handleTabKey);
    return () => document.removeEventListener('keydown', handleTabKey);
  }, [isOpen, activeTab]);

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



  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) return;
    if (newPassword !== confirmPassword) {
      setPasswordMessage('New passwords do not match.');
      return;
    }
    
    setIsChangingPassword(true);
    setPasswordMessage('');
    
    try {
      const response = await fetch(`${client.config.apiUrl}/users/update-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await client.getAuthToken()}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update password');
      }
      
      setPasswordMessage('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordMessage(''), 3000);
    } catch (error) {
      console.error('Failed to update password:', error);
      setPasswordMessage('Failed to update password. Please check your current password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!isOpen || !user) return null;

  const renderProfileTab = () => (
    <div>
      <div className={styles.profileSection}>
        <div className={styles.profileHeader}>
          <div className={styles.avatar}>
            {user.imageUrl ? (
              <img
                src={user.imageUrl}
                alt={user.fullName || user.email || 'User'}
                className={styles.avatarImage}
              />
            ) : (
              getInitials(user.fullName, user.email)
            )}
          </div>
          <div className={styles.profileInfo}>
            <h3 className={styles.profileName}>
              {user.fullName || user.email?.split('@')[0] || 'User'}
            </h3>
            <p className={styles.profileEmail}>
              {user.email}
            </p>
          </div>
        </div>
      </div>

      <div className={styles.sectionTitle}>Personal Information</div>
      <div className={styles.inputGroup}>
        <label className={styles.label}>
          Full Name
        </label>
        <input
          type="text"
          value={user.fullName || ''}
          className={styles.input}
          disabled
          style={{ backgroundColor: '#f9fafb', color: '#6b7280' }}
        />
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label}>
          Email Address
        </label>
        <input
          type="email"
          value={user.email || ''}
          className={styles.input}
          disabled
          style={{ backgroundColor: '#f9fafb', color: '#6b7280' }}
        />  
        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
          Your email address cannot be changed
        </p>
      </div>

    </div>
  );

  const renderSecurityTab = () => {
    const isPasswordBased = user?.passwordBased;
    
    return (
      <div>
        {passwordMessage && (
          <div className={passwordMessage.includes('successfully') ? styles.successMessage : styles.errorMessage}>
            {passwordMessage}
          </div>
        )}
        
        {isPasswordBased ? (
          <>
            <div className={styles.sectionTitle}>Password Management</div>
            <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '16px' }}>
              Update your account password to keep your account secure.
            </p>
            
            <div className={styles.inputGroup}>
              <label className={styles.label}>Current Password</label>
              <input
                type="password"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={styles.input}
              />
            </div>
            
            <div className={styles.inputGroup}>
              <label className={styles.label}>New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={styles.input}
              />
              <PasswordStrengthIndicator 
                password={newPassword} 
                showText={true}
              />
            </div>
            
            <div className={styles.inputGroup}>
              <label className={styles.label}>Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={styles.input}
              />
            </div>
            
            <button 
              className={styles.updateButton}
              onClick={handleChangePassword}
              disabled={isChangingPassword || !currentPassword || !newPassword || !confirmPassword}
            >
              {isChangingPassword ? 'Updating...' : 'Change Password'}
            </button>
          </>
        ) : (
          <>
            <div className={styles.sectionTitle}>Account Security</div>
            <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '16px' }}>
              Your account is secured through {user?.registeredProviderName} authentication.
            </p>
            
            <div style={{
              backgroundColor: '#f3f4f6',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <svg width="20" height="20" fill="white" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '14px', color: '#111827' }}>Secured via {user?.registeredProviderName}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Password management is handled by your authentication provider</div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  const modalContent = (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} ref={modalRef}>
        {/* Sidebar */}
        <div className={styles.sidebar}>
          <h2 className={styles.sidebarTitle}>Account</h2>
          <p className={styles.sidebarSubtitle}>Manage your account info.</p>
          
          <nav className={styles.tabList}>
            <button
              className={`${styles.tab} ${activeTab === 'profile' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <svg className={styles.tabIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Profile
            </button>
            
            {showSecurityTab && (
              <button
                className={`${styles.tab} ${activeTab === 'security' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('security')}
              >
                <svg className={styles.tabIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                Security
              </button>
            )}
          </nav>
        </div>

        {/* Main Content */}
        <div className={styles.content}>
          <div className={styles.header}>
            <h3 className={styles.title}>
              {activeTab === 'profile' ? 'Profile details' : 'Security settings'}
            </h3>
            <button className={styles.closeButton} onClick={onClose} aria-label="Close">
              ×
            </button>
          </div>
          
          <div className={styles.scrollContent}>
            {activeTab === 'profile' ? renderProfileTab() : renderSecurityTab()}
          </div>
          
          <div className={styles.footer}>
            Secured by <strong>OneAuth</strong>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
}

SettingsModal.displayName = 'SettingsModal';